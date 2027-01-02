// K-260101-470: ai được kết ván làng chung, và máy nhận tin thì mở sảnh của phòng.
import { describe, expect, it, vi } from 'vitest';
import { App } from './App';

const mk = (levelId: string, party: unknown) => {
  const state: Record<string, unknown> = { levelId };
  const a: any = Object.assign(Object.create(App.prototype), { party, store: { get: () => state, set: (p: object) => Object.assign(state, p) } });
  return { a, state };
};

describe('endVillageForLobby', () => {
  it('đội trưởng ở làng chung: kết ván «quit»', () => {
    const end = vi.fn();
    expect(mk('village', { host: { end } }).a.endVillageForLobby()).toBe(true);
    expect(end).toHaveBeenCalledWith('quit');
  });

  it.each([
    ['khách ở làng chung', 'village', { host: null }],
    ['chơi một mình', 'village', null],
    ['đội trưởng đang trong ván', 'gen:forest:a', { host: { end: vi.fn() } }],
  ])('%s: không đụng (giữ hành vi cũ)', (_n, level, party) => {
    expect(mk(level, party).a.endVillageForLobby()).toBe(false);
    expect((party as any)?.host?.end ?? vi.fn()).not.toHaveBeenCalled();
  });
});

describe('villageToLobby', () => {
  const rig = (kept: object | null) => {
    const { a, state } = mk('village', null);
    const order: string[] = [];
    a.closeVillageOverlays = () => order.push('đóng bảng');
    a.enterVillage = async () => (order.push('làng riêng'), (a.lobbySess = kept));
    a.openJourneys = () => order.push('hành trình');
    return { a, state, order };
  };

  it('còn phòng: đóng bảng → làng riêng → Hành trình mở thẳng sảnh, nhớ phòng này đi từ làng chung', async () => {
    const room = {};
    const { a, state, order } = rig(room);
    expect(await a.villageToLobby('c')).toBe(true);
    expect(order).toEqual(['đóng bảng', 'làng riêng', 'hành trình']);
    expect(state['partyAutoOpen']).toBe(true);
    expect(a.villageRoom).toBe(room);
  });

  it('không còn phòng: chỉ về làng riêng', async () => {
    const { a, order } = rig(null);
    expect(await a.villageToLobby('c')).toBe(false);
    expect(order).toEqual(['đóng bảng', 'làng riêng']);
  });
});
