// K-260101-498 (AC-101-6-12): relay thật giữ tin kết ván thắng cho bạn đang đứt khi đội trưởng rời. Nói chuyện bằng tin thô để giả được cả máy cũ.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { parseAppMsg } from '../../src/net/protocol';
import { createRelayCore } from './core.mjs';

type Msg = Record<string, any>;
const GRACE = 150_000;
const RW = [{ n: 2, e: { type: 'bossDefeated', spawnId: 'boss' } }];
const END = { k: 'end', why: 'win', rw: RW, hg: 'g-1' };

function setup() {
  const core = createRelayCore({ mode: 'lan' });
  const open = () => {
    const got: Msg[] = [];
    const raw: string[] = [];
    const h: Record<string, (...a: unknown[]) => void> = {};
    const ws = {
      readyState: 1,
      on: (e: string, f: (...a: unknown[]) => void) => void (h[e] = f),
      send: (d: string) => (raw.push(d), got.push(JSON.parse(d) as Msg)),
      close: () => ((ws.readyState = 3), h['close']?.()),
      terminate: () => ws.close(),
      ping: () => h['pong']?.(),
    };
    core.accept(ws, {});
    return {
      got,
      raw,
      send: (m: Msg) => h['message']?.(Buffer.from(JSON.stringify(m)), false),
      drop: () => ws.close(),
      ends: () => got.filter((m) => m['t'] === 'm' && m['d']?.k === 'end'),
      of: (t: string) => got.filter((m) => m['t'] === t),
    };
  };
  /** Chủ phòng + `n` bạn đã vào ván; `rseat` = máy bạn là bản nhận được tin gửi bù. */
  const match = (n = 1, rseat = true) => {
    const host = open();
    host.send({ t: 'create', v: 4 });
    const code = host.of('created')[0]!['code'] as string;
    const guests = Array.from({ length: n }, () => {
      const g = open();
      g.send({ t: 'join', v: 4, code });
      g.send({ t: 'm', to: 'all', d: { k: 'hello', x: rseat ? ['rseat'] : [] } });
      const j = g.of('joined')[0]!;
      return { ...g, seat: j['seat'] as number, token: j['token'] as string };
    });
    host.send({ t: 'lock', on: true, party: [0, ...guests.map((g) => g.seat)] });
    return { host, code, guests };
  };
  const rejoin = (code: string, g: { seat: number; token: string }) => {
    const again = open();
    again.send({ t: 'rejoin', v: 4, code, seat: g.seat, token: g.token });
    return again;
  };
  const win = (host: ReturnType<typeof open>, d: Msg = END) => {
    host.send({ t: 'm', to: 'all', d });
    host.send({ t: 'lock', on: false });
  };
  return { open, match, rejoin, win };
}

describe('relay giữ kết quả thắng khi đội trưởng rời', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it.each(['bấm rời', 'đóng app'] as const)('đội trưởng %s: bạn về nhận một tin `end` có `g`, đủ sổ thưởng, rồi lên chủ', (how) => {
    const r = setup();
    const { host, code, guests } = r.match();
    const g = guests[0]!;
    g.drop();
    r.win(host);
    if (how === 'bấm rời') host.send({ t: 'bye' });
    else host.drop();
    const back = r.rejoin(code, g);
    expect(back.ends()).toEqual([{ t: 'm', from: 0, d: { k: 'end', why: 'win', rw: RW, g: 'g-1' } }]);
    const order = back.got.map((m) => m['t']);
    expect(order.indexOf('joined')).toBeLessThan(order.indexOf('m'));
    if (how === 'bấm rời') expect(back.of('host')).toEqual([{ t: 'host', seat: g.seat }]);
  });

  it('phòng không chủ: không hiện ở danh sách, người lạ vào bị từ chối; quá hạn ghế thì đóng và không phát nữa', () => {
    const r = setup();
    const { host, code, guests } = r.match();
    const g = guests[0]!;
    g.drop();
    r.win(host);
    host.send({ t: 'bye' });
    const other = r.open();
    other.send({ t: 'list', v: 4 });
    other.send({ t: 'join', v: 4, code });
    expect([other.of('rooms').at(-1)!['rooms'], other.of('err')]).toEqual([[], [{ t: 'err', c: 'nocode' }]]);
    vi.advanceTimersByTime(GRACE + 1000);
    expect(r.rejoin(code, g).of('err')).toEqual([{ t: 'err', c: 'nocode' }]);
  });

  it('đội trưởng vắng còn giữ chỗ quá hạn của tin: không phát tin quá hạn', () => {
    const r = setup();
    const { host, code, guests } = r.match();
    const g = guests[0]!;
    r.win(host);
    vi.advanceTimersByTime(GRACE - 1000);
    g.drop();
    host.drop();
    vi.advanceTimersByTime(2000);
    expect(r.rejoin(code, g).ends()).toEqual([]);
  });

  it('đội trưởng ở lại: relay không tự phát gì (chủ phòng gửi bù như trước)', () => {
    const r = setup();
    const { host, code, guests } = r.match();
    guests[0]!.drop();
    r.win(host);
    expect(r.rejoin(code, guests[0]!).ends()).toEqual([]);
  });

  it.each([
    ['chủ phòng máy cũ (không `hg`)', { k: 'end', why: 'win', rw: RW }, true],
    ['bạn máy cũ (không cờ `rseat`)', END, false],
    ['ván nghỉ, không thắng', { ...END, why: 'quit' }, true],
  ])('%s → như trước: đóng phòng, bạn về gặp «không còn phòng»', (_n, d, rseat) => {
    const r = setup();
    const { host, code, guests } = r.match(1, rseat);
    guests[0]!.drop();
    r.win(host, d);
    host.send({ t: 'bye' });
    expect(r.rejoin(code, guests[0]!).of('err')).toEqual([{ t: 'err', c: 'nocode' }]);
  });

  it('ghế đã có bé khác ngồi: bé mới không nhận kết quả của bé cũ', () => {
    const r = setup();
    const { host, code, guests } = r.match();
    r.win(host);
    guests[0]!.send({ t: 'bye' });
    const next = r.open();
    next.send({ t: 'join', v: 4, code });
    const j = next.of('joined')[0]!;
    expect(j['seat']).toBe(guests[0]!.seat);
    next.send({ t: 'm', to: 'all', d: { k: 'hello', x: ['rseat'] } });
    next.drop();
    host.drop();
    expect(r.rejoin(code, { seat: j['seat'], token: j['token'] }).ends()).toEqual([]);
  });

  it('ván mới bắt đầu thì bỏ kết quả ván trước; tin `end` của máy không phải chủ phòng không được giữ', () => {
    const r = setup();
    const { host, code, guests } = r.match(2);
    const [a, b] = guests as [(typeof guests)[0], (typeof guests)[0]];
    r.win(host);
    host.send({ t: 'lock', on: true, party: [0, a.seat, b.seat] });
    b.send({ t: 'm', to: 'all', d: END });
    a.drop();
    host.drop();
    expect(r.rejoin(code, a).ends()).toEqual([]);
  });

  it('tin gửi bù không dài hơn tin gốc (trần 16 KB); máy nhận, cũ lẫn mới, bỏ khoá `hg`', () => {
    const r = setup();
    const { host, code, guests } = r.match();
    guests[0]!.drop();
    r.win(host);
    host.drop();
    const back = r.rejoin(code, guests[0]!);
    const replay = back.raw.find((s) => s.includes('"end"'))!;
    expect(replay.length).toBeLessThanOrEqual(JSON.stringify({ t: 'm', from: 0, d: END }).length);
    expect(parseAppMsg(END)).toEqual({ k: 'end', why: 'win', rw: RW });
  });
});
