// K-260101-81 (TECH-102 C9, PD-927, AC-102-7-6 / 8-4) · Ván một ghế: máy chủ giữ phòng đủ 150 giây. Phòng thường, phòng ≥ 2 ghế: như cũ.
// `core.mjs` thật + `LanSession` thật. Ván một ghế chưa vào được từ sảnh (thẻ C8) nên chủ phòng gửi thẳng tin khoá một ghế.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { IN_GAME_RECONNECT_MS } from '../../src/party/context';
import { watchPageLifecycle } from '../../src/party/lifecycle';
import { SAVED_SEAT_KEY, type LanSession } from '../../src/net/session';
import { coreNet, memory } from './coreBridge';

beforeEach(() => vi.useFakeTimers({ now: 1_000_000 }));
afterEach(() => vi.useRealTimers());
const tick = () => vi.advanceTimersByTimeAsync(100);
const pass = (s: number) => vi.advanceTimersByTimeAsync(s * 1000);

/** `n` bé vào phòng; chủ khoá ván với `party`. */
async function match(n: number, party: number[]) {
  const net = coreNet();
  const store = memory();
  const h = net.make(0, { storage: store });
  h.setAutoCount(false);
  h.create();
  await tick();
  const guests: LanSession[] = [];
  for (let i = 1; i < n; i++) {
    const g = net.make(i);
    g.join(h.room.code!);
    await tick();
    guests.push(g);
  }
  h.conn.send({ t: 'lock', on: true, party, r: 'forest' });
  await tick();
  h.conn.setGraceMs(IN_GAME_RECONNECT_MS); // như PartyContext khi vào ván
  const rooms = net.core.rooms as Map<string, any>;
  /** Chủ mất mạng hẳn; trả hàm "có mạng lại" (như sự kiện `online`). */
  const lose = () => {
    h.line.down = true;
    net.drop(h);
    return async () => {
      h.line.down = false;
      h.kick();
      await pass(1);
    };
  };
  return { net, h, guests, rooms, code: h.room.code!, lose, store };
}

describe('ván một ghế: mất mạng', () => {
  it.each([14, 16, 149])('%i giây rồi có lại → nối đúng ghế, chạy tiếp', async (s) => {
    const { h, rooms, code, lose } = await match(1, [0]);
    const back = lose();
    await pass(s);
    expect(rooms.has(code)).toBe(true);
    await back();
    expect(h.room).toMatchObject({ phase: 'started', me: 0, code });
    expect(rooms.get(code).members.get(0).ws).toBeTruthy();
  });
  it('151 giây → phòng đóng, ván kết thúc (phiên `closed`: màn chơi về Làng)', async () => {
    const { h, rooms, code, lose } = await match(1, [0]);
    const back = lose();
    await pass(151);
    expect(rooms.has(code)).toBe(false);
    await back();
    await pass(10);
    expect(h.room.phase).toBe('closed');
  });
});

describe('hành vi cũ giữ nguyên (đóng / đổi chủ sau 15 giây)', () => {
  it('phòng thường còn một bé vì bạn đã rời → vẫn đóng sau 15 giây', async () => {
    const { guests, rooms, code, lose } = await match(2, [0, 1]);
    guests[0]!.leave();
    await tick();
    lose();
    await pass(14);
    expect(rooms.has(code)).toBe(true);
    await pass(2);
    expect(rooms.has(code)).toBe(false);
  });
  it('phòng từ 2 ghế: chủ rớt 16 giây → bạn làm chủ', async () => {
    const { guests, lose } = await match(2, [0, 1]);
    lose();
    await pass(16);
    expect(guests[0]!.room.host).toBe(1);
  });
  it('ván một ghế nhưng đã có bạn trong phòng → vẫn chuyển chủ sau 15 giây', async () => {
    const { guests, lose } = await match(2, [0]);
    lose();
    await pass(16);
    expect(guests[0]!.room.host).toBe(1);
  });
  it('khoá lại ≥ 2 ghế (bạn được đưa vào) rồi bạn rời → như phòng thường', async () => {
    const { h, guests, rooms, code, lose } = await match(2, [0]);
    h.conn.send({ t: 'lock', on: true, party: [0, 1], r: 'forest' });
    await tick();
    guests[0]!.leave();
    await tick();
    lose();
    await pass(16);
    expect(rooms.has(code)).toBe(false);
  });
});

describe('chỗ đã lưu (nút «↩ Về đội»)', () => {
  /** Đặt máy ở trạng thái đang chơi với `party` rồi ghi chỗ như khi có tin từ máy chủ. */
  const play = (s: LanSession, party: number[]) => {
    s.room = { ...s.room, phase: 'started', party };
    (s as unknown as { persist(): void }).persist();
  };
  it('ván một mình → không lưu; có bạn vào phòng → lưu lại', async () => {
    const { net, h, code, store } = await match(1, [0]);
    play(h, [0]);
    expect(store.getItem(SAVED_SEAT_KEY)).toBeNull();
    const friend = net.make(1);
    friend.join(code);
    await tick();
    expect(store.getItem(SAVED_SEAT_KEY)).not.toBeNull();
  });
  it('ván ≥ 2 ghế còn một bé (bạn đã rời) → vẫn lưu như cũ', async () => {
    const { h, store } = await match(1, [0]);
    play(h, [0, 1]);
    expect(store.getItem(SAVED_SEAT_KEY)).not.toBeNull();
  });
});


describe('bạn ghé phòng đúng lúc bé một mình mất mạng (R-3)', () => {
  const visit = async () => {
    const m = await match(1, [0]);
    const friend = m.net.make(1);
    friend.join(m.code);
    await tick();
    return { ...m, friend };
  };
  it('bạn rời sau khi bé rớt → phòng còn đủ 150 giây, bé vào lại', async () => {
    const { friend, h, rooms, code, lose } = await visit();
    const back = lose();
    await pass(5);
    friend.leave();
    await pass(15);
    expect(rooms.has(code)).toBe(true);
    await back();
    expect(h.room).toMatchObject({ phase: 'started', me: 0, code });
  });
  it('bạn rớt trước, bé rớt sau → phòng còn đủ 150 giây, quá thì đóng', async () => {
    const { net, friend, rooms, code, lose } = await visit();
    friend.line.down = true;
    net.drop(friend);
    await pass(2);
    lose();
    await pass(20);
    expect(rooms.has(code)).toBe(true);
    await pass(135);
    expect(rooms.has(code)).toBe(false);
  });
});

describe('trang đóng hẳn khi chơi một mình (R-2)', () => {
  /** Chủ khoá ván rồi tải lại / đóng tab: `pagehide` không vào bfcache. */
  const closePage = async (h: LanSession, party: number[]) => {
    h.room = { ...h.room, phase: 'started', party };
    const on: Record<string, (ev: unknown) => void> = {};
    const target = { addEventListener: (t: string, f: (ev: unknown) => void) => void (on[t] = f), removeEventListener: () => {} };
    watchPageLifecycle(h, target, target, () => false);
    on['pagehide']!({ persisted: false });
    await tick();
  };
  it('một mình → trả phòng ngay, không để phòng ma', async () => {
    const { h, rooms, code } = await match(1, [0]);
    await closePage(h, [0]);
    expect(rooms.has(code)).toBe(false);
  });
  it('có bạn đang chờ trong phòng → giữ như cũ', async () => {
    const { h, rooms, code } = await match(2, [0]);
    await closePage(h, [0]);
    expect(rooms.get(code).members.size).toBe(2);
    expect(rooms.get(code).hostSeat).toBe(0);
  });
  it('ván đội còn một bé (bạn đã rời) → giữ chỗ như cũ', async () => {
    const { h, rooms, code } = await match(1, [0]);
    await closePage(h, [0, 1]);
    expect(rooms.get(code).members.size).toBe(1);
  });
});
