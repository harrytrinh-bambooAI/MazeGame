// HOTFIX 0.7.8: chế độ đội (pick.m) + tiến độ cốt truyện từng bạn (tin `sp`) đi qua máy trạng thái phòng.
import { initialRoom, reduceRoom, type RoomView } from './room';

const joined = (): RoomView => {
  let v = reduceRoom(initialRoom(), { type: 'connecting' });
  v = reduceRoom(v, { type: 'server', msg: { t: 'joined', code: '1234', seat: 0, host: 0, locked: false, members: [{ seat: 0 }, { seat: 1 }, { seat: 2 }] } as never });
  return v;
};

describe('phòng · chế độ Cốt truyện', () => {
  it('pick mang chế độ; đổi chế độ bỏ sẵn sàng', () => {
    let v = joined();
    v = reduceRoom(v, { type: 'localPick', r: 'forest', m: 'f' });
    v = reduceRoom(v, { type: 'localReady', on: true });
    v = reduceRoom(v, { type: 'localPick', r: 'forest', m: 's' });
    expect(v.picks[0]).toEqual({ r: 'forest', m: 's' });
    expect(v.members.find((m) => m.seat === 0)!.ready).toBe(false);
  });
  it('tin sp của từng bạn được ghi; bạn rời phòng thì bỏ', () => {
    let v = joined();
    v = reduceRoom(v, { type: 'localStory', n: 1 });
    v = reduceRoom(v, { type: 'server', msg: { t: 'm', from: 1, d: { k: 'sp', n: 4 } } as never });
    v = reduceRoom(v, { type: 'server', msg: { t: 'm', from: 2, d: { k: 'sp', n: 6 } } as never });
    expect(v.story).toEqual({ 0: 1, 1: 4, 2: 6 });
    v = reduceRoom(v, { type: 'server', msg: { t: 'leave', seat: 1 } as never });
    expect(v.story).toEqual({ 0: 1, 2: 6 });
  });
});
