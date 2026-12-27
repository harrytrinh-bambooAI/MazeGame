// K-223: "Về làng" cả đội chỉ vào LÀNG CHUNG khi mọi bạn trong nhóm có cờ `vlg` (máy mình không tự nhận hello của mình).
import { describe, expect, it } from 'vitest';
import { initialRoom, type Member, type RoomView } from '@/net/room';
import { canShareVillage } from './nextRound';

const sum = {} as NonNullable<Member['sum']>;
const mem = (seat: number, f?: string[]): Member => ({ seat, away: false, ready: false, hero: { cls: 'guardian', g: 'm', lv: 5 }, sum, ...(f ? { f } : {}) }) as Member;
const room = (members: Member[]): RoomView => ({ ...initialRoom(), phase: 'lobby', me: 0, host: 0, members });

describe('canShareVillage', () => {
  it('mọi bạn có cờ vlg (mình không cần) → làng chung', () => {
    expect(canShareVillage(room([mem(0), mem(1, ['mid', 'vlg'])]))).toBe(true);
  });
  it('có máy cũ (không cờ) → giữ về làng riêng', () => {
    expect(canShareVillage(room([mem(0), mem(1, ['mid', 'vlg']), mem(2)]))).toBe(false);
  });
  it('một mình → không', () => {
    expect(canShareVillage(room([mem(0)]))).toBe(false);
  });
});
