// GT-4 (TECH-099 §3): Người Gọi Thú đi qua mạng — vũ khí, thú trong ảnh (`bt`), đổi chủ phòng, cỡ tin.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import type { ItemRecord } from '@/domain/records';
import { SeatBase } from '@/net/protocol';
import { emptyFrame, mergeSnap, NetMirror } from '@/sim/netSnapshot';
import { resolveLevel } from '@/sim/resolveLevel';
import { STEP_MS, World } from '@/sim/world';
import { baseOf, buildSummary, seatFromBase, seatFromSummary, weaponOf } from './summary';

const content = getContent();
const WEAPONS = ['whistle', 'beaststaff', 'vinewhip'] as const;
const beast = (weapon: string) => {
  const items = new Map([['w', { id: 'w', templateId: `guide_${weapon}` } as ItemRecord]]);
  return { char: { classId: 'beastmaster' as const, equipment: { weapon: 'w' } as never }, items };
};
const sumFor = (weapon: string) =>
  buildSummary(content, { id: 'c', name: 'Be', classId: 'beastmaster', gender: 'f', level: 10, petId: null, flags: {}, equipment: beast(weapon).char.equipment } as never, beast(weapon).items);
const LV = 10;
const level = () => resolveLevel(content, 'gen:forest:a', LV, undefined, 3).level;

describe('vũ khí Người Gọi Thú trên dây', () => {
  it.each(WEAPONS)('%s: tóm tắt giữ đúng vũ khí và lọt qua khuôn tin', (weapon) => {
    expect(weaponOf(content, beast(weapon).char, beast(weapon).items).weapon).toBe(weapon);
    const s = sumFor(weapon);
    expect(s.weapon).toBe(weapon);
    expect(SeatBase.parse(baseOf(s)).weapon).toBe(weapon);
  });
  it('Gọi Thú chưa cầm gì: mặc định là Còi', () => {
    expect(weaponOf(content, { classId: 'beastmaster', equipment: {} as never }, new Map()).weapon).toBe('whistle');
  });
  it('ba bé ba vũ khí: máy khách thấy đúng vũ khí của từng bé qua ảnh', () => {
    const sums = WEAPONS.map(sumFor);
    const opts = { seed: 's', classKit: true };
    const host = new World(level(), content, { ...opts, party: sums.map(seatFromSummary) });
    const guest = new World(level(), content, { ...opts, party: sums.map((s) => seatFromBase({ ...baseOf(s), weapon: 'sword' })) });
    const mirror = new NetMirror(guest);
    mirror.apply(mergeSnap(emptyFrame(), JSON.parse(JSON.stringify(host.netFull()))), null, 0, STEP_MS);
    expect(guest.heroes.map((h) => h.weapon)).toEqual([...WEAPONS]);
  });
});
