// AC-103E-2-6 (V1 một lần mỗi hồ sơ), câu lần đầu nổ phản ứng (US-103-PHAN-UNG-HE mục 2, 4) và nút nhấp sáng khi sắp ghép được phản ứng.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { FIRST_LINES, MEDIC_LINE, REACTION_NAMES, sayFirst, WHEEL_LINE } from './elementVoice';

const app = (o: { charId?: string | null; readAloud?: boolean; muted?: boolean; seen?: string[] } = {}) => {
  let st: any = { charId: 'charId' in o ? o.charId : 'a', settings: { readAloud: o.readAloud ?? true, muted: !!o.muted, tutorialSeenBy: { a: o.seen ?? ['move'], b: [] } } };
  return { store: { get: () => st }, updateSettings: (p: object) => (st = { ...st, settings: { ...st.settings, ...p } }), seen: () => st.settings.tutorialSeenBy, switchTo: (id: string) => (st = { ...st, charId: id }) };
};
const voice = (o: Partial<{ unlocked: boolean; speaking: boolean; can: boolean }> = {}) => ({ unlocked: o.unlocked ?? true, speaking: !!o.speaking, canSay: () => o.can ?? true, speak: vi.fn() });

describe('câu lần đầu', () => {
  it('V1 phát đúng một lần mỗi hồ sơ; hồ sơ khác nghe riêng; câu phản ứng tính riêng', () => {
    const a = app();
    const v = voice();
    for (let i = 0; i < 3; i++) sayFirst(a as any, 'he', v);
    expect(v.speak.mock.calls).toEqual([['Mũi tên lên là đánh mạnh đó!']]);
    sayFirst(a as any, 'react', v);
    sayFirst(a as any, 'react', v);
    expect(v.speak.mock.calls.at(-1)).toEqual(['Hai màu gặp nhau, nổ vui chưa!']);
    expect(v.speak).toHaveBeenCalledTimes(2);
    expect(a.seen()['a']).toEqual(['move', 'voice:he', 'voice:react']); // trường sẵn có, giữ nguyên mục cũ
    a.switchTo('b');
    sayFirst(a as any, 'he', v);
    expect(v.speak).toHaveBeenCalledTimes(3);
  });

  it('chưa đọc được thì không tính là đã nghe, lần sau đọc', () => {
    const cases = [{ a: app({ readAloud: false }) }, { a: app({ muted: true }) }, { a: app({ charId: null }) }, { v: voice({ unlocked: false }) }, { v: voice({ speaking: true }) }, { v: voice({ can: false }) }];
    for (const c of cases) {
      const a = c.a ?? app();
      const v = c.v ?? voice();
      expect(sayFirst(a as any, 'he', v)).toBe(false);
      expect(v.speak).not.toHaveBeenCalled();
      expect(a.seen()['a']).toEqual(['move']);
    }
  });

  it('mọi câu đã có tệp giọng (không đòi thu mới)', () => {
    const manifest = readFileSync('public/audio/voice/manifest.json', 'utf8');
    for (const line of [WHEEL_LINE, MEDIC_LINE, ...Object.values(REACTION_NAMES), FIRST_LINES.he.line, FIRST_LINES.react.line]) expect(manifest).toContain(JSON.stringify(line));
  });
});
