// TECH-101 3.5: «Đi tiếp» dựng chỗ từ ĐÚNG nhóm `hostGroup` (phòng đông hơn trần ván thì không lệch người).
import { describe, expect, it } from 'vitest';
import { hostGroup, initialRoom, type RoomView } from '@/net/room';
import { buildNextStart } from './nextRound';

const sum = (weapon: string) => ({ stats: {}, weapon, shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] } });
const room = (max: number, queue: number[]) =>
  ({ ...initialRoom, phase: 'lobby', me: 0, host: 0, max, queue, picks: { 0: { r: 'forest' } }, members: [0, 1, 2, 3, 4].map((seat) => ({ seat, hero: { cls: 'mage', g: 'm', n: `b${seat}`, lv: 2 }, sum: sum(`w${seat}`), away: false, f: [] })) }) as unknown as RoomView;

describe('buildNextStart theo nhóm vào ván', () => {
  it('5 bé trong phòng: chỗ gửi đi đúng là nhóm hostGroup, đúng thứ tự', () => {
    const r = room(6, [4, 3, 2, 1]);
    const group = hostGroup(r, true)!;
    expect(group.length).toBeLessThan(5);
    expect(buildNextStart(r, 'gen:forest:x', 3, 's')!.seats.map((s) => s.weapon)).toEqual(group.map((s) => `w${s}`));
  });
});
