import { describe, expect, it } from 'vitest';
import { Speech, chunkText, pickVoice, shouldAutoRead, type SynthLike, type UtteranceLike, type VoiceLike } from './speech';

function fake(voices: VoiceLike[]) {
  const spoken: UtteranceLike[] = [];
  const f = { spoken, cancels: 0, voices, fire: [] as (() => void)[] };
  const synth: SynthLike = {
    speak: (u) => void spoken.push(u),
    cancel: () => void f.cancels++,
    getVoices: () => f.voices,
    addEventListener: (_t, fn) => void f.fire.push(fn),
  };
  const make = (text: string): UtteranceLike => ({ text, lang: '', rate: 1, voice: null, onend: null, onerror: null });
  return { f, sp: new Speech(synth, make) };
}

describe('speech · chọn giọng', () => {
  it('chỉ nhận giọng vi*, ưu tiên vi-VN, không nhận giọng khác', () => {
    expect(pickVoice([{ lang: 'en-US' }, { lang: 'fr-FR' }])).toBeNull();
    expect(pickVoice([{ lang: 'vi' }, { lang: 'vi-VN', name: 'x' }])?.name).toBe('x');
    expect(pickVoice([{ lang: 'vi_VN' }])).not.toBeNull();
    expect(pickVoice([{ lang: 'vil-XX' }])).toBeNull();
  });
  it('shouldAutoRead cần: bật + có giọng + đã chạm', () => {
    const ok = { readAloud: true, status: 'ready' as const, unlocked: true };
    expect(shouldAutoRead(ok)).toBe(true);
    expect(shouldAutoRead({ ...ok, readAloud: false })).toBe(false);
    expect(shouldAutoRead({ ...ok, status: 'no-voice' })).toBe(false);
    expect(shouldAutoRead({ ...ok, unlocked: false })).toBe(false);
  });
  it('chunkText giữ nguyên chữ, cắt ở dấu câu', () => {
    const t = 'Câu một dài dài. '.repeat(30).trim();
    const parts = chunkText(t, 100);
    expect(parts.length).toBeGreaterThan(3);
    expect(parts.every((p) => p.length <= 100)).toBe(true);
    expect(parts.join(' ')).toBe(t);
    expect(chunkText('  ')).toEqual([]);
  });
});

describe('speech · Speech', () => {
  it('có giọng Việt: speak đặt lang vi-VN, rate 0.9, cancel trước mỗi câu', () => {
    const { f, sp } = fake([{ lang: 'vi-VN' }]);
    expect(sp.status).toBe('ready');
    expect(sp.speak('Xin chào')).toBe(true);
    expect(f.cancels).toBe(1);
    expect(f.spoken[0]).toMatchObject({ text: 'Xin chào', lang: 'vi-VN', rate: 0.9 });
    sp.speak('Câu khác');
    expect(f.cancels).toBe(2);
    expect(sp.text).toBe('Câu khác');
    f.spoken[1]!.onend!();
    expect(sp.speaking).toBe(false);
  });
  it('onend của câu cũ (đã bị hủy) không tắt câu mới', () => {
    const { f, sp } = fake([{ lang: 'vi-VN' }]);
    sp.speak('a');
    const old = f.spoken[0]!;
    sp.speak('b');
    old.onend!();
    expect(sp.speaking).toBe(true);
  });
  it('không có giọng Việt: không nói, trạng thái no-voice; giọng về sau (voiceschanged) thì ready', () => {
    const { f, sp } = fake([{ lang: 'en-US' }]);
    expect(sp.status).toBe('no-voice');
    expect(sp.speak('x')).toBe(false);
    expect(f.spoken).toHaveLength(0);
    f.voices = [{ lang: 'vi-VN' }];
    f.fire.forEach((fn) => fn());
    expect(sp.status).toBe('ready');
  });
  it('stop hủy và không ném lỗi khi synth hỏng; không hỗ trợ thì unsupported', () => {
    const sp = new Speech(
      { speak() { throw new Error('x'); }, cancel() { throw new Error('y'); }, getVoices: () => [{ lang: 'vi-VN' }] },
      (text) => ({ text, lang: '', rate: 1, voice: null, onend: null, onerror: null }),
    );
    expect(sp.speak('a')).toBe(false);
    expect(() => sp.stop()).not.toThrow();
    expect(new Speech(null, () => null).status).toBe('unsupported');
  });
  it('onChange báo khi bắt đầu/dừng (dùng để giảm nhạc)', () => {
    const { sp } = fake([{ lang: 'vi-VN' }]);
    const log: boolean[] = [];
    sp.onChange(() => log.push(sp.speaking));
    sp.speak('a');
    sp.stop();
    expect(log).toEqual([true, false]);
  });
});
