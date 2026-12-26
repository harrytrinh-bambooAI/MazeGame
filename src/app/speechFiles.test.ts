// Lỗi "đọc to bị ngắt sau từ đầu tiên" + phát tệp giọng tạo sẵn + dự phòng giọng máy.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Speech, VoiceFiles, type AudioLike, type SynthLike, type UtteranceLike } from './speech';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

/** Synth giả mô phỏng lỗi Chrome/Safari: speak() ngay sau cancel() (cùng nhịp) bị cắt sau từ đầu; utterance bị GC thì không bao giờ báo onend. */
function chromeLike() {
  const f = { spoken: [] as UtteranceLike[], cut: [] as string[], completed: [] as string[], speaking: false, pending: false, justCancelled: false, timer: undefined as ReturnType<typeof setTimeout> | undefined, voices: [{ lang: 'vi-VN' }] };
  const synth: SynthLike = {
    get speaking() {
      return f.speaking;
    },
    get pending() {
      return f.pending;
    },
    cancel() {
      if (!f.speaking && !f.pending) return; // hủy khi rảnh thì vô hại
      clearTimeout(f.timer);
      f.speaking = false;
      f.pending = false;
      f.justCancelled = true;
      setTimeout(() => (f.justCancelled = false), 50);
    },
    speak(u) {
      f.spoken.push(u);
      f.speaking = true;
      if (f.justCancelled) f.cut.push(u.text); // đúng lỗi: bị ngắt
      else f.timer = setTimeout(() => (f.completed.push(u.text), (f.speaking = false), u.onend?.()), 1000);
    },
    getVoices: () => f.voices,
  };
  const make = (text: string): UtteranceLike => ({ text, lang: '', rate: 1, voice: null, onend: null, onerror: null });
  return { f, sp: new Speech(synth, make) };
}

describe('speech · lỗi ngắt sau từ đầu', () => {
  it('đổi câu khi đang nói: câu mới không được nói ngay sau cancel() (đợi qua nhịp) nên đọc hết', () => {
    const { f, sp } = chromeLike();
    sp.speak('Câu một.');
    vi.advanceTimersByTime(100);
    expect(f.speaking).toBe(true);
    sp.speak('Câu hai dài hơn nhiều.'); // như thẻ mới / effect dọn rồi đọc lại
    vi.advanceTimersByTime(3000);
    expect(f.cut).toEqual([]);
    expect(f.completed).toContain('Câu hai dài hơn nhiều.');
    expect(sp.speaking).toBe(false);
  });
  it('speak liên tiếp 3 lần trong cùng nhịp: chỉ câu cuối được nói', () => {
    const { f, sp } = chromeLike();
    sp.speak('A.');
    vi.advanceTimersByTime(10);
    sp.speak('B.');
    sp.speak('C.');
    vi.advanceTimersByTime(3000);
    expect(f.cut).toEqual([]);
    expect(f.completed).toEqual(['C.']);
  });
  it('stop() khi câu mới còn đang đợi thì không nói gì', () => {
    const { f, sp } = chromeLike();
    sp.speak('A.');
    vi.advanceTimersByTime(10);
    sp.speak('B.');
    sp.stop();
    vi.advanceTimersByTime(3000);
    expect(f.spoken.map((u) => u.text)).toEqual(['A.']);
  });
  it('giữ tham chiếu utterance đến khi đọc xong (tránh bị GC giữa chừng)', () => {
    const { f, sp } = chromeLike();
    sp.speak('Một câu.');
    expect(sp.liveCount).toBe(1);
    vi.advanceTimersByTime(1100);
    expect(f.completed).toEqual(['Một câu.']);
    expect(sp.liveCount).toBe(0);
  });
});

function fakeFiles(map: Record<string, string>, opts: { failPlay?: boolean } = {}) {
  const played: { url: string; volume: number; paused: boolean; a: AudioLike }[] = [];
  const files = new VoiceFiles(
    async () => ({ files: map }),
    (url) => {
      const a: AudioLike = { volume: 1, onended: null, onerror: null, play: () => (opts.failPlay ? Promise.reject(new Error('NotAllowed')) : Promise.resolve()), pause: () => void (rec.paused = true) };
      const rec = { url, volume: 1, paused: false, a };
      played.push(rec);
      return a;
    },
    (f) => `/v/${f}`,
  );
  return { files, played };
}
const noSynth = () => {
  const spoken: string[] = [];
  const synth: SynthLike = { speak: (u) => void spoken.push(u.text), cancel: () => {}, getVoices: () => [{ lang: 'vi-VN' }] };
  return { spoken, synth, make: (text: string): UtteranceLike => ({ text, lang: '', rate: 1, voice: null, onend: null, onerror: null }) };
};

describe('speech · tệp giọng tạo sẵn', () => {
  it('có tệp trong manifest: phát tệp (đúng âm lượng bus giọng), không dùng giọng máy; hết tệp thì xong', async () => {
    const { files, played } = fakeFiles({ 'Xin chào.': 'abc.mp3' });
    await files.load();
    const n = noSynth();
    const sp = new Speech(n.synth, n.make, files);
    sp.volume = 0.4;
    expect(sp.speak('  Xin   chào. ')).toBe(true); // chuẩn hóa khoảng trắng như lúc tạo
    expect(n.spoken).toEqual([]);
    expect(played[0]!.url).toBe('/v/abc.mp3');
    expect(played[0]!.a.volume).toBe(0.4);
    expect(sp.speaking).toBe(true);
    played[0]!.a.onended?.();
    expect(sp.speaking).toBe(false);
  });
  it('không có trong manifest: dự phòng giọng máy', async () => {
    const { files, played } = fakeFiles({ 'Câu khác.': 'x.mp3' });
    await files.load();
    const n = noSynth();
    const sp = new Speech(n.synth, n.make, files);
    sp.speak('Câu chưa tạo.');
    expect(played).toEqual([]);
    expect(n.spoken).toEqual(['Câu chưa tạo.']);
  });
  it('phát tệp lỗi (offline / bị chặn): dự phòng giọng máy, không ném lỗi', async () => {
    const { files } = fakeFiles({ 'Xin chào.': 'abc.mp3' }, { failPlay: true });
    await files.load();
    const n = noSynth();
    const sp = new Speech(n.synth, n.make, files);
    sp.speak('Xin chào.');
    await vi.advanceTimersByTimeAsync(10);
    expect(n.spoken).toEqual(['Xin chào.']);
  });
  it('manifest không tải được (offline lần đầu): giữ giọng máy', async () => {
    const files = new VoiceFiles(
      async () => {
        throw new Error('offline');
      },
      () => null,
      (f) => f,
    );
    await files.load();
    const n = noSynth();
    const sp = new Speech(n.synth, n.make, files);
    expect(sp.speak('Xin chào.')).toBe(true);
    expect(n.spoken).toEqual(['Xin chào.']);
  });
  it('stop() dừng tệp đang phát; không có giọng máy nhưng có tệp vẫn "ready"', async () => {
    const { files, played } = fakeFiles({ 'Xin chào.': 'abc.mp3' });
    await files.load();
    const sp = new Speech(null, () => null, files);
    expect(sp.status).toBe('ready');
    sp.speak('Xin chào.');
    sp.stop();
    expect(played[0]!.paused).toBe(true);
    expect(sp.speaking).toBe(false);
    // tệp cũ báo hết sau khi đã dừng thì không làm hỏng câu mới
    sp.speak('Xin chào.');
    played[0]!.a.onended?.();
    expect(sp.speaking).toBe(true);
  });
});
