// K-251231-719 · T2 (REVIEW-DUOC-SI-C10): chơi chung không được làm mất hệ (`element`) của chiêu, đi qua tin `hello` thật.
import { getContent } from '@/content';
import { kitSkillsFor, kitWeaponOf } from '@/domain/character/classKit';
import { newCharacter } from '@/domain/character/character';
import { PROTOCOL_VERSION, SeatSummary, parseAppMsg } from '@/net/protocol';
import { buildSummary, seatFromSummary } from './summary';

const content = getContent();

describe.each(['alchemist', 'assassin'] as const)('hệ của chiêu qua mạng · %s', (cls) => {
  const char = { ...newCharacter(content, { name: 'Bơ', classId: cls, gender: 'male' }, 'c1', 1), level: 50 };
  const src = kitSkillsFor(content, cls, 50, char.flags, kitWeaponOf(content, char, new Map()));
  const keys = (Object.keys(src) as (keyof typeof src)[]).filter((k) => src[k]!.element);
  const hello = () => ({ k: 'hello', hero: { cls, g: 'm', lv: 50 }, sum: buildSummary(content, char, new Map()) });

  it('host dựng ghế từ tin thật: hệ giữ nguyên', () => {
    expect(keys.length).toBeGreaterThan(0);
    const msg = parseAppMsg(JSON.parse(JSON.stringify(hello())));
    if (msg?.k !== 'hello') throw new Error('hello hỏng');
    const skills = seatFromSummary(msg.sum!).skills!;
    for (const k of keys) expect(skills[k]!.element, k).toBe(src[k]!.element);
  });

  it('schema 0.9.6 (không có `element`) vẫn nhận tin, bỏ khoá lạ; PROTOCOL_VERSION giữ 6', () => {
    const s = SeatSummary.shape.skills.shape;
    const k096 = s.K.unwrap().omit({ element: true }).optional();
    const old = SeatSummary.extend({ skills: SeatSummary.shape.skills.extend({ K: k096, L: k096, SPACE: k096 }) });
    const got = old.parse(JSON.parse(JSON.stringify(hello().sum)));
    for (const k of keys) expect(got.skills[k]).not.toHaveProperty('element');
    expect(PROTOCOL_VERSION).toBe(6);
  });
});
