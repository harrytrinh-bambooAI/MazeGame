// K-260101-428: giọng đọc không nêu tên phím — câu đưa cho giọng theo bảng của Mia, chữ trên màn giữ nguyên.
import { describe, expect, it } from 'vitest';
// @ts-expect-error tệp .mjs không có kiểu
import { collectTexts } from './tts-gen.mjs';
import { Speech, VoiceFiles, type AudioLike, type UtteranceLike } from '../src/app/speech';
import table from '../src/app/voiceKeys.json';

const KEY = /(^|[^\p{L}\p{N}])(E|J|K|L|H|U|M|G|F|Tab|Esc|Space|W A S D)(?![\p{L}\p{N}])|[Pp]hím/u;
const rows = Object.entries(table as Record<string, string>);
const [OLD, NEW] = rows[0]!;

const rig = async (files: Record<string, string>) => {
  const played: string[] = [];
  const said: string[] = [];
  const vf = new VoiceFiles(
    async () => ({ files }),
    (url) => ({ play: () => (played.push(url), Promise.resolve()), pause() {}, volume: 1, onended: null, onerror: null, onplaying: null }) as unknown as AudioLike,
    (f) => f,
  );
  const synth = { speak: (u: { text: string }) => void said.push(u.text), cancel() {}, getVoices: () => [{ lang: 'vi-VN', name: 'v', localService: true }], speaking: false, pending: false };
  const sp = new Speech(synth as never, (t) => ({ text: t }) as unknown as UtteranceLike, vf);
  await sp.loadFiles();
  sp.noteGesture();
  return { sp, played, said };
};

describe('bảng câu giọng', () => {
  it('39 câu, câu mới không còn tên phím', () => {
    expect(rows).toHaveLength(39);
    expect(rows.filter(([, n]) => KEY.test(n))).toEqual([]);
  });
  it('tools/tts-gen gom câu mới, không gom câu cũ', async () => {
    const texts: Map<string, string> = await collectTexts();
    expect(rows.filter(([, n]) => !texts.has(n)).map(([o]) => o)).toEqual([]);
    expect(rows.filter(([o]) => texts.has(o)).map(([o]) => o)).toEqual([]);
  });
  it('có tệp câu mới thì phát tệp mới', async () => {
    const { sp, played } = await rig({ [OLD]: 'cu.mp3', [NEW]: 'moi.mp3' });
    expect(sp.speak(OLD)).toBe(true);
    expect(played).toEqual(['moi.mp3']);
    expect(sp.text).toBe(OLD);
  });
  it('chỉ có tệp câu mới (sau khi tạo giọng), không có giọng máy: vẫn báo nghe được câu', async () => {
    const vf = new VoiceFiles(async () => ({ files: { [NEW]: 'moi.mp3' } }), () => null, (f) => f);
    const sp = new Speech(null, () => null, vf);
    await sp.loadFiles();
    expect(sp.canSay(OLD)).toBe(true);
  });
  it('chưa có tệp mới thì lùi về tệp đang có; không có tệp nào thì máy đọc câu mới', async () => {
    const a = await rig({ [OLD]: 'cu.mp3' });
    expect(a.sp.speak(OLD)).toBe(true);
    expect(a.played).toEqual(['cu.mp3']);
    const b = await rig({});
    expect(b.sp.speak(OLD)).toBe(true);
    await new Promise((r) => setTimeout(r, 300));
    expect(b.said.join(' ')).toBe(NEW);
  });
});
