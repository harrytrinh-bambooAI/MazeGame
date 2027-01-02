// K-260101-53 (TECH-101 T2) · Một con số trần: mặc định 3, `?party=N` kẹp 3..6.
import { expect, it } from 'vitest';
import { initialRoom, type RoomView } from '@/net/room';
import { PARTY_CAP, partyCapFromQuery } from './cap';
import { partyWorldCap } from './link';

it('mặc định 3; `?party=N` kẹp 3..6, sai thì 3', () => {
  expect(PARTY_CAP).toBe(3);
  expect(['', '?party=4', '?party=6', '?party=9', '?party=2', '?party=x', '?party', '?party6'].map(partyCapFromQuery)).toEqual([3, 4, 6, 6, 3, 3, 3, 3]);
});

// TECH-101 v1.01 mục 3.1: trần ghế của World là trần LÚC TẠO phòng (`room.cap`), giống nhau ở mọi máy và không đổi khi máy cũ vào, rời.
it('trần ghế World = `room.cap`, vắng thì 3; không theo `room.max` hay cờ của từng bạn', () => {
  const old = { seat: 1, hero: null, ready: true, away: false };
  const room = (o: Partial<RoomView>): RoomView => ({ ...initialRoom(), me: 0, members: [old], ...o });
  expect(partyWorldCap(room({ cap: 6, max: 3 }))).toBe(6); // máy cũ vào làm `max` về 3
  expect(partyWorldCap(room({ cap: 4, max: 6 }))).toBe(4);
  expect(partyWorldCap(room({ max: 6 }))).toBe(3); // phòng `?party6` cũ / relay cũ
  expect(partyWorldCap(room({}))).toBe(3);
});
