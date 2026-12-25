import { describe, expect, it } from 'vitest';
import { VOICE_SIG_KEY, VoicePack, voiceMegabytes, voiceSignature, type CachesLike } from './voiceOffline';

const base = 'http://x/audio/voice/';
const mk = (files: string[], opt: { cacheName?: string; fail?: (u: string) => boolean } = {}) => {
  const store = new Map<string, Response>();
  const stores = new Map<string, Map<string, Response>>([[opt.cacheName ?? 'mca-v1', store]]);
  const caches: CachesLike = {
    keys: async () => [...stores.keys()],
    open: async (n) => {
      const m = stores.get(n)!;
      return { keys: async () => [...m.keys()].map((url) => ({ url })), put: async (u, r) => void m.set(u, r), delete: async (u) => m.delete(u) };
    },
  };
  const ls = new Map<string, string>();
  const fetched: string[] = [];
  let inflight = 0;
  let peak = 0;
  const deps = {
    caches,
    fetch: async (u: string) => {
      inflight++;
      peak = Math.max(peak, inflight);
      await new Promise((r) => setTimeout(r, 1));
      inflight--;
      if (opt.fail?.(u)) throw new TypeError('offline');
      fetched.push(u);
      return new Response('mp3');
    },
    fetchManifest: async () => ({ files: Object.fromEntries(files.map((f, i) => [`câu ${i}`, f])) }),
    store: { getItem: (k: string) => ls.get(k) ?? null, setItem: (k: string, v: string) => void ls.set(k, v), removeItem: (k: string) => void ls.delete(k) },
    urlOf: (f: string) => base + f,
  };
  return { pack: new VoicePack(deps), store, fetched, ls, peak: () => peak, deps };
};
const files = Array.from({ length: 20 }, (_, i) => `f${i}.mp3`);

describe('voiceOffline', () => {
  it('chưa tải: idle 0/20; tải xong: ready, mọi tệp vào cache SW, song song ≤ 6', async () => {
    const t = mk(files);
    await t.pack.refresh();
    expect(t.pack.state).toEqual({ phase: 'idle', done: 0, total: 20 });
    await t.pack.download();
    expect(t.pack.state).toEqual({ phase: 'ready', done: 20, total: 20 });
    expect(t.store.size).toBe(20);
    expect(t.peak()).toBeLessThanOrEqual(6);
    expect(t.peak()).toBeGreaterThan(1);
    expect(t.ls.get(VOICE_SIG_KEY)).toBe(voiceSignature(files));
  });

  it('rớt mạng: paused giữa chừng; bấm lại chỉ tải phần còn thiếu', async () => {
    let down = true;
    const t = mk(files, { fail: (u) => down && Number(/f(\d+)/.exec(u)![1]) >= 8 });
    await t.pack.refresh();
    await t.pack.download();
    expect(t.pack.state.phase).toBe('paused');
    const got = t.pack.state.done;
    expect(got).toBeGreaterThanOrEqual(8);
    expect(got).toBeLessThan(20);
    down = false;
    t.fetched.length = 0;
    await t.pack.download();
    expect(t.pack.state).toEqual({ phase: 'ready', done: 20, total: 20 });
    expect(t.fetched.length).toBe(20 - got); // không tải lại tệp đã có
  });

  it('refresh sau khi đã có đủ: ready ngay, không tải gì', async () => {
    const t = mk(files);
    await t.pack.refresh();
    await t.pack.download();
    const t2 = new VoicePack(t.deps);
    await t2.refresh();
    expect(t2.state.phase).toBe('ready');
  });

  it('xoá: mất tệp giọng, về idle, bỏ chữ ký', async () => {
    const t = mk(files);
    await t.pack.refresh();
    await t.pack.download();
    t.store.set('http://x/audio/voice/manifest.json', new Response('{}'));
    await t.pack.remove();
    expect(t.pack.state).toEqual({ phase: 'idle', done: 0, total: 20 });
    expect([...t.store.keys()]).toEqual(['http://x/audio/voice/manifest.json']);
    expect(t.ls.has(VOICE_SIG_KEY)).toBe(false);
  });

  it('manifest đổi (giọng mới): stale; tải lại xong thì dọn tệp cũ', async () => {
    const t = mk(files);
    await t.pack.refresh();
    await t.pack.download();
    const nf = [...files.slice(0, 10), ...Array.from({ length: 5 }, (_, i) => `n${i}.mp3`)];
    const t2 = mk(nf);
    // dùng cùng cache + chữ ký cũ
    const p = new VoicePack({ ...t2.deps, caches: t.deps.caches, store: t.deps.store });
    await p.refresh();
    expect(p.state.phase).toBe('stale');
    expect(p.state.done).toBe(10);
    await p.download();
    expect(p.state).toEqual({ phase: 'ready', done: 15, total: 15 });
    expect(t.store.size).toBe(15); // 10 giữ + 5 mới, 10 cũ bị dọn
  });

  it('không có cache SW (bản dev): unavailable; mc ước lượng dung lượng', async () => {
    const t = mk(files, { cacheName: 'khac' });
    await t.pack.refresh();
    expect(t.pack.state.phase).toBe('unavailable');
    expect(voiceMegabytes(663)).toBe(14);
  });
});
