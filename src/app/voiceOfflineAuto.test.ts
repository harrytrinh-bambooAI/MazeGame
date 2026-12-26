import { describe, expect, it, vi } from 'vitest';
import { VOICE_OPTOUT_KEY, VoicePack, type AutoEnv, type CachesLike } from './voiceOffline';
import { Speech, VOICE_START_MS, VoiceFiles, type AudioLike, type SynthLike, type UtteranceLike } from './speech';

const base = 'http://x/audio/voice/';
const files = Array.from({ length: 10 }, (_, i) => `f${i}.mp3`);
function mk(opt: { failFrom?: number } = {}) {
  const store = new Map<string, Response>();
  const caches: CachesLike = {
    keys: async () => ['mca-v1'],
    open: async () => ({ keys: async () => [...store.keys()].map((url) => ({ url })), put: async (u, r) => void store.set(u, r), delete: async (u) => store.delete(u) }),
  };
  const ls = new Map<string, string>();
  let calls = 0;
  let inflight = 0;
  let peak = 0;
  const pack = new VoicePack({
    caches,
    fetch: async () => {
      inflight++;
      peak = Math.max(peak, inflight);
      await new Promise((r) => setTimeout(r, 2));
      inflight--;
      if (opt.failFrom !== undefined && ++calls > opt.failFrom) throw new TypeError('offline');
      return new Response('mp3');
    },
    fetchManifest: async () => ({ files: Object.fromEntries(files.map((f, i) => [`câu ${i}`, f])) }),
    store: { getItem: (k) => ls.get(k) ?? null, setItem: (k, v) => void ls.set(k, v), removeItem: (k) => void ls.delete(k) },
    urlOf: (f) => base + f,
  });
  let net: ((on: boolean) => void) | null = null;
  let idle: (() => void) | null = null;
  let online = true;
  const env: AutoEnv = { online: () => online, onNet: (fn) => (net = fn), whenIdle: (fn) => (idle = fn), retryMs: 10, maxRetry: 3 };
  return { pack, store, ls, peak: () => peak, env, fire: () => idle!(), setNet: (on: boolean) => ((online = on), net!(on)) };
}
const settle = async (pack: VoicePack, ph: string) => {
  for (let i = 0; i < 200 && pack.state.phase !== ph; i++) await new Promise((r) => setTimeout(r, 5));
  expect(pack.state.phase).toBe(ph);
};

describe('tự tải nền (VOICE-OFF-01)', () => {
  it('chưa rảnh thì chưa tải; rảnh + có mạng thì tự tải đủ, 2 tệp một lúc, không cần bấm', async () => {
    const t = mk();
    t.pack.autoStart(t.env);
    await new Promise((r) => setTimeout(r, 20));
    expect(t.store.size).toBe(0);
    t.fire();
    await settle(t.pack, 'ready');
    expect(t.store.size).toBe(10);
    expect(t.peak()).toBeLessThanOrEqual(2);
    expect(t.pack.complete).toBe(true);
    expect(t.pack.isCached(base + 'f3.mp3')).toBe(true);
  });
  it('mất mạng giữa chừng → dừng (paused); có mạng lại → tiếp từ chỗ dở', async () => {
    const t = mk();
    t.pack.autoStart(t.env);
    t.fire();
    await new Promise((r) => setTimeout(r, 6));
    t.setNet(false);
    expect(t.pack.state.phase).toBe('paused');
    await new Promise((r) => setTimeout(r, 30));
    const n = t.store.size;
    expect(n).toBeLessThan(10);
    t.setNet(true);
    await settle(t.pack, 'ready');
    expect(t.store.size).toBe(10);
  });
  it('khởi động khi đang offline: không tải, nhưng vẫn đọc cache để biết tệp nào có', async () => {
    const t = mk();
    await t.store.set(base + 'f0.mp3', new Response('x'));
    t.pack.autoStart({ ...t.env, online: () => false });
    t.fire();
    await new Promise((r) => setTimeout(r, 20));
    expect(t.store.size).toBe(1);
    expect(t.pack.isCached(base + 'f0.mp3')).toBe(true);
    expect(t.pack.isCached(base + 'f1.mp3')).toBe(false);
  });
  it('bé đã xoá (🗑) thì không tự tải lại; bấm ⬇ tay thì xoá cờ', async () => {
    const t = mk();
    await t.pack.refresh();
    await t.pack.remove();
    expect(t.ls.get(VOICE_OPTOUT_KEY)).toBe('1');
    t.pack.autoStart(t.env);
    t.fire();
    await new Promise((r) => setTimeout(r, 20));
    expect(t.store.size).toBe(0);
    await t.pack.download();
    expect(t.ls.get(VOICE_OPTOUT_KEY)).toBeUndefined();
  });
  it('lỗi mạng giữa chừng: thử lại vài lần rồi thôi (không lặp vô hạn)', async () => {
    const t = mk({ failFrom: 2 });
    t.pack.autoStart(t.env);
    t.fire();
    await new Promise((r) => setTimeout(r, 150));
    expect(t.pack.state.phase).toBe('paused');
  });
});

describe('phát giọng không treo (VOICE-OFF-01)', () => {
  const synthOf = (): SynthLike & { spoken: UtteranceLike[] } => {
    const spoken: UtteranceLike[] = [];
    return { spoken, speak: (u) => void spoken.push(u), cancel: () => {}, getVoices: () => [{ lang: 'vi-VN', localService: false }] };
  };
  const mkU = (t: string): UtteranceLike => ({ text: t, lang: '', rate: 1, voice: null, onend: null, onerror: null });
  const fileSpeech = (opt: { online: boolean; complete: boolean; audio?: AudioLike }) => {
    const vf = new VoiceFiles(async () => ({ files: { 'xin chào': 'a.mp3' } }), () => opt.audio ?? null, (f) => base + f);
    const sp = new Speech(synthOf(), mkU, vf, { online: () => opt.online, packComplete: () => opt.complete });
    return { sp, vf };
  };

  it('offline + bộ giọng chưa đủ → suspended, speak trả false NGAY, không phát gì, không "đang đọc"', async () => {
    const { sp, vf } = fileSpeech({ online: false, complete: false });
    await vf.load();
    expect(sp.suspended).toBe(true);
    expect(sp.speak('xin chào')).toBe(false);
    expect(sp.speaking).toBe(false);
  });
  it('offline nhưng đủ bộ → không suspended; có mạng → không suspended', async () => {
    expect(fileSpeech({ online: false, complete: true }).sp.suspended).toBe(false);
    expect(fileSpeech({ online: true, complete: false }).sp.suspended).toBe(false);
  });
  it('tệp giọng treo (không bao giờ playing/ended): sau ≤ 1,5 s thả "đang đọc", không promise treo', async () => {
    vi.useFakeTimers();
    try {
      const audio: AudioLike = { volume: 1, onended: null, onerror: null, onplaying: null, play: () => new Promise<void>(() => {}), pause: vi.fn() };
      const vf = new VoiceFiles(async () => ({ files: { 'xin chào': 'a.mp3' } }), () => audio, (f) => base + f);
      const sp = new Speech(null, mkU, vf);
      await vf.load();
      expect(sp.speak('xin chào')).toBe(true);
      expect(sp.speaking).toBe(true);
      vi.advanceTimersByTime(VOICE_START_MS + 10);
      expect(sp.speaking).toBe(false);
      expect(audio.pause).toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });
  it('tệp phát được (playing) trong hạn thì không bị cắt', async () => {
    vi.useFakeTimers();
    try {
      const audio: AudioLike = { volume: 1, onended: null, onerror: null, onplaying: null, play: () => Promise.resolve(), pause: vi.fn() };
      const vf = new VoiceFiles(async () => ({ files: { 'xin chào': 'a.mp3' } }), () => audio, (f) => base + f);
      const sp = new Speech(null, mkU, vf);
      await vf.load();
      sp.speak('xin chào');
      audio.onplaying?.();
      vi.advanceTimersByTime(VOICE_START_MS * 3);
      expect(sp.speaking).toBe(true);
      audio.onended?.();
      expect(sp.speaking).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });
  it('offline + giọng máy cần mạng → bỏ câu, không treo', () => {
    const sp = new Speech(synthOf(), mkU, null, { online: () => false, packComplete: () => true });
    expect(sp.speak('chào bé')).toBe(false);
    expect(sp.speaking).toBe(false);
  });
  it('giọng máy không lên tiếng (kẹt): sau ≤ 2 s thả "đang đọc"', () => {
    vi.useFakeTimers();
    try {
      const sp = new Speech(synthOf(), mkU, null, { online: () => true, packComplete: () => false });
      expect(sp.speak('chào bé')).toBe(true);
      expect(sp.speaking).toBe(true);
      vi.advanceTimersByTime(VOICE_START_MS + 600);
      expect(sp.speaking).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });
});
