import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ClockSync } from './clock';
import { CONNECT_TIMEOUT_INTERNET_MS, CONNECT_TIMEOUT_LAN_MS, LanConnection } from './connection';
import { FakeNetwork } from './fake';
import { AppMsg, ClientMsg, EMOTES, parseAppMsg, parseServerMsg, ServerMsg } from './protocol';
import { canStart, initialRoom, reduceRoom, type RoomView } from './room';
import { LanSession, readSavedSeat, SAVED_SEAT_KEY, type SeatStorage } from './session';

const flush = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};
const mem = (): SeatStorage & { data: Map<string, string> } => {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
};
const hero = (cls: string, n?: string) => ({ cls, g: 'm' as const, ...(n ? { n } : {}), lv: 2 });

describe('protocol', () => {
  it('chấp nhận tin hợp lệ, từ chối tin sai dạng', () => {
    expect(ClientMsg.safeParse({ t: 'join', code: '4827' }).success).toBe(true);
    expect(ClientMsg.safeParse({ t: 'join', code: '48a7' }).success).toBe(false);
    expect(ClientMsg.safeParse({ t: 'join', code: '482' }).success).toBe(false);
    expect(ClientMsg.safeParse({ t: 'rejoin', code: '4827', seat: 3, token: 'x' }).success).toBe(false);
    expect(ClientMsg.safeParse({ t: 'm', to: '*', d: { k: 'ready', on: true } }).success).toBe(true);
    expect(ClientMsg.safeParse({ t: 'm', d: { k: 'chat', text: 'hi' } }).success).toBe(false); // không có chat tự do
    expect(AppMsg.safeParse({ k: 'hello', hero: { cls: 'guardian', g: 'f', n: 'x'.repeat(13), lv: 1 } }).success).toBe(false);
    expect(AppMsg.safeParse({ k: 'emote', e: EMOTES.length }).success).toBe(false);
    expect(AppMsg.safeParse({ k: 'start', party: [0] }).success).toBe(false);
    expect(AppMsg.safeParse({ k: 'in', tick: 5, mx: 1, my: -1, f: 3 }).success).toBe(true);
  });
  it('parseServerMsg an toàn với rác', () => {
    expect(parseServerMsg('{oops')).toBeNull();
    expect(parseServerMsg(42)).toBeNull();
    expect(parseServerMsg(JSON.stringify({ t: 'err', c: 'full' }))).toEqual({ t: 'err', c: 'full' });
    expect(parseServerMsg(JSON.stringify({ t: 'err', c: 'weird' }))).toBeNull();
    expect(parseAppMsg({ k: 'nope' })).toBeNull();
    expect(ServerMsg.safeParse({ t: 'rooms', rooms: [{ code: '4827', host: null, n: 1, max: 3, full: false }] }).success).toBe(true);
  });
});

describe('ClockSync', () => {
  it('đối xứng: offset = giờ chủ − (giờ máy + RTT/2)', () => {
    const c = new ClockSync();
    c.addSample(1000, 5050, 1100); // rtt 100, offset 5050 − 1050 = 4000
    expect(c.rtt).toBe(100);
    expect(c.offset).toBe(4000);
  });
  it('chọn mẫu RTT thấp nhất, làm mượt RTT', () => {
    const c = new ClockSync();
    c.addSample(0, 1000 + 200, 400); // rtt 400, offset 1000
    c.addSample(1000, 2000 + 10 + 1000, 1020); // rtt 20, offset 3010 − 1010 = 2000
    expect(c.offset).toBe(2000);
    expect(c.rtt).toBeCloseTo(400 * 0.7 + 20 * 0.3);
  });
  it('chỉ giữ 8 mẫu gần nhất', () => {
    const c = new ClockSync(2);
    c.addSample(0, 10, 2); // rtt 2
    c.addSample(100, 500, 300); // rtt 200
    c.addSample(400, 900, 800); // rtt 400 → mẫu rtt 2 đã rớt
    expect(c.offset).toBe(500 - 200); // mẫu rtt 200: 500 − (100 + 100)
  });
});

describe('room state machine', () => {
  const apply = (v: RoomView, ...evs: Parameters<typeof reduceRoom>[1][]) => evs.reduce(reduceRoom, v);
  const server = (msg: ServerMsg) => ({ type: 'server' as const, msg });
  const m = (from: number, d: unknown) => server({ t: 'm', from, d } as ServerMsg);

  it('host: tạo → bạn vào → hello/ready → canStart chỉ khi đủ ≥ 2 và tất cả sẵn sàng', () => {
    let v = apply(initialRoom(), server({ t: 'created', v: 1, code: '4827', seat: 0, token: 't', max: 3 }), { type: 'localHello', hero: hero('ranger') });
    expect(canStart(v)).toBe(false);
    v = apply(v, server({ t: 'join', seat: 1 }), m(1, { k: 'hello', hero: hero('guardian') }));
    expect(canStart(v)).toBe(false); // bạn chưa sẵn sàng
    v = apply(v, m(1, { k: 'ready', on: true }));
    expect(canStart(v)).toBe(true);
    v = apply(v, server({ t: 'away', seat: 1, on: true }));
    expect(canStart(v)).toBe(false); // mất sóng thì chưa bắt đầu
  });
  it('người thứ 3 vào/rời giữa sảnh: sẵn sàng được đặt lại khi có người rời', () => {
    let v = apply(initialRoom(), server({ t: 'created', v: 1, code: '4827', seat: 0, token: 't', max: 3 }), server({ t: 'join', seat: 1 }), m(1, { k: 'ready', on: true }), server({ t: 'join', seat: 2 }));
    expect(v.members.map((x) => x.seat)).toEqual([0, 1, 2]);
    v = apply(v, server({ t: 'join', seat: 2 })); // trùng → bỏ qua
    expect(v.members).toHaveLength(3);
    v = apply(v, server({ t: 'leave', seat: 2 }));
    expect(v.members.map((x) => x.seat)).toEqual([0, 1]);
    expect(v.members.every((x) => !x.ready)).toBe(true);
  });
  it('bạn nhận start chỉ từ host; host rời → closed; "closed other"', () => {
    let v = apply(initialRoom(), server({ t: 'joined', v: 1, code: '4827', seat: 1, token: 't', host: 0, members: [{ seat: 0, away: false }, { seat: 1, away: false }], locked: false, max: 3 }));
    v = apply(v, m(2, { k: 'start', party: [0, 1] }));
    expect(v.phase).toBe('lobby'); // không phải host
    v = apply(v, m(0, { k: 'start', party: [0, 1] }));
    expect(v.phase).toBe('started');
    expect(v.party).toEqual([0, 1]);
    expect(apply(v, server({ t: 'hostLeft' })).closeReason).toBe('host');
    expect(apply(v, server({ t: 'closed', why: 'other' })).closeReason).toBe('other');
  });
  it('chuyển quyền chủ phòng (tin host): đổi host, sau đó chỉ nghe start từ host mới; phòng đã đóng thì bỏ qua', () => {
    let v = apply(initialRoom(), server({ t: 'joined', v: 1, code: '4827', seat: 1, token: 't', host: 0, members: [{ seat: 0, away: false }, { seat: 1, away: false }, { seat: 2, away: false }], locked: false, max: 3 }), m(0, { k: 'start', party: [0, 1, 2] }));
    expect(parseServerMsg(JSON.stringify({ t: 'host', seat: 1 }))).toEqual({ t: 'host', seat: 1 });
    expect(parseServerMsg(JSON.stringify({ t: 'host', seat: 7 }))).toBeNull();
    v = apply(v, server({ t: 'away', seat: 0, on: true }), server({ t: 'host', seat: 1 }));
    expect(v.host).toBe(1);
    expect(v.phase).toBe('started');
    expect(v.party).toEqual([0, 1, 2]);
    const closed = apply(v, server({ t: 'closed', why: 'host' }));
    expect(apply(closed, server({ t: 'host', seat: 2 }))).toBe(closed);
  });
  it('rejoin vào phòng đã khóa → phase started', () => {
    const v = apply(initialRoom(), server({ t: 'joined', v: 1, code: '4827', seat: 2, token: 't', host: 0, members: [{ seat: 0, away: false }, { seat: 2, away: false }], locked: true, max: 3 }));
    expect(v.phase).toBe('started');
  });
  it('tin lạ/sai dạng không đổi trạng thái', () => {
    const v = apply(initialRoom(), server({ t: 'created', v: 1, code: '4827', seat: 0, token: 't', max: 3 }));
    expect(apply(v, m(1, { k: 'hello', hero: { cls: '' } }))).toBe(v);
  });
});

describe('LanConnection + fake relay', () => {
  let net: FakeNetwork;
  beforeEach(() => {
    vi.useFakeTimers();
    net = new FakeNetwork();
  });
  afterEach(() => vi.useRealTimers());

  const mk = (o: { graceMs?: number } = {}) => {
    let t = 0;
    const c = new LanConnection({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, now: () => t, pingMs: 1000, graceMs: o.graceMs ?? 20_000, backoffMs: 100, backoffMaxMs: 400 });
    const events: string[] = [];
    c.on((e) => events.push(e.type === 'msg' ? `msg:${e.msg.t}` : e.type === 'state' ? `state:${e.state}` : e.type));
    return { c, events, tick: (ms: number) => (t += ms) };
  };

  it('create → created; ping/pong đo RTT và độ lệch', async () => {
    const { c, events } = mk();
    c.start({ t: 'create' });
    await flush();
    expect(events).toContain('msg:created');
    expect(c.state).toBe('open');
    expect(c.clock.has).toBe(true);
    expect(c.serverNow()).toBe(net.serverTime); // now()=0, offset = s − (0+0)
  });
  it('mất kết nối trong phòng → nối lại bằng rejoin giữ nguyên chỗ', async () => {
    const { c, events } = mk();
    c.start({ t: 'create' });
    await flush();
    net.dropAll();
    expect(c.state).toBe('reconnecting');
    await vi.advanceTimersByTimeAsync(150);
    await flush();
    expect(c.state).toBe('open');
    expect(events.filter((e) => e === 'msg:joined')).toHaveLength(1);
    expect(c.credentials?.seat).toBe(0);
  });
  it('Wi-Fi mất lâu hơn ân hạn → failed grace', async () => {
    const { c, events, tick } = mk({ graceMs: 1000 });
    c.start({ t: 'create' });
    await flush();
    net.down = true;
    net.dropAll();
    for (let i = 0; i < 8 && c.state !== 'lost'; i++) {
      tick(400);
      await vi.advanceTimersByTimeAsync(450);
      await flush();
    }
    expect(c.state).toBe('lost');
    expect(events).toContain('failed');
  });
  it('xem sảnh: hỏng 2 lần rồi có máy chủ → vẫn nối được (chưa failed)', async () => {
    const { c, events } = mk();
    net.down = true;
    c.start({ t: 'list' });
    await flush();
    await vi.advanceTimersByTimeAsync(150);
    expect(events).not.toContain('failed');
    net.down = false;
    await vi.advanceTimersByTimeAsync(1500);
    await flush();
    expect(c.state).toBe('open');
    expect(events).not.toContain('failed');
  });
  it('xem sảnh: hỏng 3 lần liên tiếp (PD-474) → dừng, state idle, failed connect, không thử mãi', async () => {
    const { c, events } = mk();
    net.down = true;
    c.start({ t: 'list' });
    await flush();
    await vi.advanceTimersByTimeAsync(5000);
    await flush();
    expect(events.filter((e) => e === 'failed')).toHaveLength(1);
    expect(c.state).toBe('idle');
    await vi.advanceTimersByTimeAsync(10_000);
    expect(events.filter((e) => e === 'failed')).toHaveLength(1);
    expect(c.state).toBe('idle');
  });
  it('connectTimeoutMs: LAN 5 s, relay Internet (wss://) 8 s; maxConnectTries mặc định 3', () => {
    expect(CONNECT_TIMEOUT_LAN_MS).toBe(5000);
    expect(CONNECT_TIMEOUT_INTERNET_MS).toBe(8000);
    const c = new LanConnection({ url: 'wss://relay.example/ws', WebSocketCtor: net.WebSocketCtor as never });
    const o = (c as unknown as { o: { connectTimeoutMs: number; maxConnectTries: number } }).o;
    expect(o.connectTimeoutMs).toBe(8000);
    expect(o.maxConnectTries).toBe(3);
    const l = (new LanConnection({ url: 'ws://192.168.1.5:4275', WebSocketCtor: net.WebSocketCtor as never }) as unknown as { o: { connectTimeoutMs: number } }).o;
    expect(l.connectTimeoutMs).toBe(5000);
  });
  it('tạo/join lỗi ngay lần nối đầu (không có máy chủ) → failed connect', async () => {
    const { c, events } = mk();
    net.down = true;
    c.start({ t: 'create' });
    await flush();
    expect(events).toContain('failed');
  });
});

describe('LanSession (3 người, fake relay)', () => {
  let net: FakeNetwork;
  beforeEach(() => {
    vi.useFakeTimers();
    net = new FakeNetwork();
  });
  afterEach(() => vi.useRealTimers());

  const mk = (h: ReturnType<typeof hero>, storage?: SeatStorage) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: h, storage, pingMs: 1000, graceMs: 20_000 });

  it('bản giao thức: máy chủ khác bản → rời ngay, báo "cần cập nhật" (ver); không chiếm chỗ', async () => {
    const s = mk(hero('ranger'));
    // Relay giả "bản cũ": trả created với v khác.
    const orig = net.onClient.bind(net);
    net.onClient = (sock, text, sent) => {
      const m = JSON.parse(text) as { t: string };
      if (m.t === 'create') return sock.deliver({ t: 'created', v: 1, code: '4827', seat: 0, token: 'x', max: 3 });
      return orig(sock, text, sent);
    };
    s.create();
    await flush();
    expect(s.room.error).toBe('ver');
    expect(s.room.phase).not.toBe('lobby');
    expect(s.connState).toBe('idle');
  });
  it('relay từ chối máy gửi sai bản giao thức (ver) và máy bản cũ không gửi v (bad)', async () => {
    const ws = new net.WebSocketCtor('ws://x/lan');
    const got: string[] = [];
    ws.onmessage = (e) => got.push(String(e.data));
    await flush();
    ws.send(JSON.stringify({ t: 'create', v: 99 }));
    ws.send(JSON.stringify({ t: 'create' }));
    await flush();
    expect(got.map((g) => JSON.parse(g).c)).toEqual(['ver', 'bad']);
    expect(net.rooms.size).toBe(0);
  });
  it('3 bạn vào phòng, thấy nhau, sẵn sàng, host bắt đầu → cả 3 ở "started"', async () => {
    const host = mk(hero('ranger', 'Bơ'));
    const a = mk(hero('guardian', 'Sữa'));
    const b = mk(hero('mage', 'Kem'));
    host.browse();
    await flush();
    host.create();
    await flush();
    const code = host.room.code!;
    expect(code).toMatch(/^\d{4}$/);
    a.browse();
    await flush();
    expect(a.room.rooms.map((r) => r.code)).toEqual([code]);
    a.join(code);
    b.join(code); // b chưa browse: vào thẳng bằng kết nối mới
    await flush();
    for (const s of [host, a, b]) expect(s.room.members.map((m) => m.hero?.n)).toEqual(['Bơ', 'Sữa', 'Kem']);
    a.setReady(true);
    await flush();
    expect(host.canStart).toBe(false);
    b.setReady(true);
    await flush();
    expect(host.canStart).toBe(true);
    expect(host.start()).toBe(true);
    await flush();
    expect([host, a, b].map((s) => s.room.phase)).toEqual(['started', 'started', 'started']);
    expect(a.room.party).toEqual([0, 1, 2]);
    // phòng đã khóa: người thứ 4 không vào được và phòng không còn trong danh sách
    const late = mk(hero('mage'));
    late.browse();
    await flush();
    expect(late.room.rooms).toEqual([]);
    late.join(code);
    await flush();
    expect(late.room.error).toBe('started');
    expect(late.room.phase).toBe('browsing');
  });

  it('rớt mạng giữa ván → các bạn thấy 📡 (away), nối lại, nhận lại hồ sơ; "Về đội" sau khi mở lại app', async () => {
    const store = mem();
    let wall = 1_000_000;
    const host = mk(hero('ranger', 'Bơ'));
    const a = new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: hero('guardian', 'Sữa'), storage: store, wallNow: () => wall });
    host.create();
    await flush();
    a.join(host.room.code!);
    await flush();
    a.setReady(true);
    await flush();
    host.start();
    await flush();
    expect(a.saved()?.seat).toBe(1);
    // app của a bị đóng hẳn (không gọi leave) → relay giữ chỗ
    net.all[1]!.drop();
    await flush();
    expect(host.room.members.find((m) => m.seat === 1)?.away).toBe(true);
    expect(host.canStart).toBe(false);
    // mở lại app: phiên mới đọc chỗ đã lưu
    wall += 60_000;
    const a2 = new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: hero('guardian', 'Sữa'), storage: store, wallNow: () => wall });
    expect(a2.saved()?.code).toBe(host.room.code);
    expect(a2.rejoinSaved()).toBe(true);
    await vi.advanceTimersByTimeAsync(200);
    await flush();
    expect(a2.room.phase).toBe('started');
    expect(a2.room.me).toBe(1);
    expect(a2.room.party).toEqual([0, 1]); // host gửi lại lệnh Bắt đầu để đồng bộ
    expect(host.room.members.find((m) => m.seat === 1)?.away).toBe(false);
    expect(a2.room.members.find((m) => m.seat === 0)?.hero?.n).toBe('Bơ');
  });

  it('chỗ đã lưu hết hạn thì không còn nút Về đội; ✖ bỏ chỗ', () => {
    const st = mem();
    st.setItem(SAVED_SEAT_KEY, JSON.stringify({ code: '4827', seat: 1, token: 't', at: 1000, roster: [] }));
    expect(readSavedSeat(st, 1000 + 149_000)).not.toBeNull();
    expect(readSavedSeat(st, 1000 + 151_000)).toBeNull();
    expect(st.data.has(SAVED_SEAT_KEY)).toBe(false);
    st.setItem(SAVED_SEAT_KEY, '{rác');
    expect(readSavedSeat(st, 5)).toBeNull();
  });

  it('host rời (bye) → các bạn thấy "closed host" và chỗ lưu bị xóa; vào từ máy khác → closed other', async () => {
    const store = mem();
    const host = mk(hero('ranger'));
    const a = mk(hero('guardian'), store);
    host.create();
    await flush();
    a.join(host.room.code!);
    await flush();
    expect(a.saved()).not.toBeNull();
    host.leave();
    await flush();
    expect(a.room.phase).toBe('closed');
    expect(a.room.closeReason).toBe('host');
    expect(a.saved()).toBeNull();
  });

  it('nối lại mà phòng đã hết → đội nghỉ (closed)', async () => {
    const host = mk(hero('ranger'));
    const a = mk(hero('guardian'));
    host.create();
    await flush();
    a.join(host.room.code!);
    await flush();
    net.down = true;
    net.dropAll();
    net.rooms.clear();
    net.down = false;
    await vi.advanceTimersByTimeAsync(1000);
    await flush();
    expect(a.room.phase).toBe('closed');
  });

  it('kết nối thứ hai cùng chỗ: máy cũ nhận "đã vào từ máy khác"', async () => {
    const store = mem();
    const host = mk(hero('ranger'));
    const a = mk(hero('guardian'), store);
    host.create();
    await flush();
    a.join(host.room.code!);
    await flush();
    const a2 = new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: hero('guardian'), storage: store });
    a2.rejoinSaved();
    await flush();
    expect(a.room.closeReason).toBe('other');
    expect(a2.room.phase).toBe('lobby');
  });
});
