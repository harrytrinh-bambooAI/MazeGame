// US-102 M7 (AC-102A-4-4, 4-5): số bé tối thiểu / tối đa của trò đang chọn quyết định nhóm vào ván.
import { describe, expect, it } from 'vitest';
import { canStart, hostGroup, initialRoom, planCount, seatSlot, type RoomView } from './room';
import { G6_FLAG, RSEAT_FLAG } from './protocol';

const room = (n: number, over: Partial<RoomView> = {}): RoomView => ({
  ...initialRoom(),
  phase: 'lobby',
  code: '1234',
  me: 0,
  host: 0,
  max: 6,
  cap: 6,
  picks: { 0: { r: 'forest' } },
  members: Array.from({ length: n }, (_, seat) => ({ seat, hero: { cls: 'guardian', g: 'm', lv: 1 }, ready: false, away: false, f: [G6_FLAG, RSEAT_FLAG, 'p6'] })) as RoomView['members'],
  ...over,
});

describe('nhóm vào ván theo trò', () => {
  it('không đưa luật trò: y như trước (một mình không bắt đầu, phòng 6 cả tổ vào)', () => {
    expect(canStart(room(1))).toBe(false);
    expect(hostGroup(room(6))).toEqual([0, 1, 2, 3, 4, 5]);
  });
  it('trò tối thiểu 1: đội trưởng một mình bắt đầu được', () => {
    const rules = { free: { min: 1, max: 3 } };
    expect(hostGroup(room(1, { rules }))).toEqual([0]);
    expect(canStart(room(1, { rules }))).toBe(true);
    expect(planCount(room(1, { rules }), 0, false, true)).toMatchObject({ act: 'count', party: [0] });
  });
  it('trò tối đa 3 trong phòng 4 và 6 bé: ván không quá 3, đội trưởng luôn vào', () => {
    const rules = { free: { min: 2, max: 3 } };
    for (const n of [4, 6]) expect(hostGroup(room(n, { rules }))).toEqual([0, 1, 2]);
    expect(hostGroup(room(6, { rules, queue: [4, 5] }))).toEqual([0, 4, 5]);
  });
  it('vào giữa ván cũng không quá số bé tối đa của trò', () => {
    const playing = room(4, { phase: 'started', party: [0, 1, 2], playRegion: 'forest' });
    expect(seatSlot(playing, new Set(), 3)).toBe(3);
    expect(seatSlot({ ...playing, rules: { free: { min: 2, max: 3 } } }, new Set(), 3)).toBeNull();
  });
});
