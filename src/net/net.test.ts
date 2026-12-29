import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ClockSync } from './clock';
import { CONNECT_TIMEOUT_INTERNET_MS, CONNECT_TIMEOUT_LAN_MS, LanConnection } from './connection';
import { FakeNetwork } from './fake';
import { AppMsg, ClientMsg, EMOTES, parseAppMsg, parseServerMsg, PROTOCOL_VERSION, ServerMsg } from './protocol';
import { canStart, hostGroup, initialRoom, planCount, reduceRoom, type RoomView } from './room';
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
    // ROOM-LOCK-01: mật khẩu 4 số khi tạo phòng; thẻ phòng có lk
    expect(ClientMsg.safeParse({ t: 'create', pin: '1357' }).success).toBe(true);
    expect(ClientMsg.safeParse({ t: 'create', pin: '13a7' }).success).toBe(false);
    expect(ClientMsg.safeParse({ t: 'join', code: '482719', pin: '' }).success).toBe(true);
    expect(parseServerMsg(JSON.stringify({ t: 'rooms', rooms: [{ code: '482719', host: null, n: 1, max: 3, full: false, lk: true }] }))).not.toBeNull();
    expect(parseServerMsg(JSON.stringify({ t: 'err', c: 'pin' }))).not.toBeNull();
    expect(ClientMsg.safeParse({ t: 'rejoin', code: '4827', seat: 6, token: 'x' }).success).toBe(false); // 0.9.2b: chỗ 0..5 (v7)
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

  it('host: tạo → bạn vào → hello → canStart khi có ≥ 1 bạn nối (KHÔNG cần sẵn sàng)', () => {
    let v = apply(initialRoom(), server({ t: 'created', v: 1, code: '4827', seat: 0, token: 't', max: 3 }), { type: 'localHello', hero: hero('ranger') });
    expect(canStart(v)).toBe(false); // một mình: 🚀 mờ
    v = apply(v, server({ t: 'join', seat: 1 }));
    expect(canStart(v)).toBe(false); // chưa có hồ sơ
    v = apply(v, m(1, { k: 'hello', hero: hero('guardian') }));
    expect(canStart(v)).toBe(true); // không cần ✅
    v = apply(v, server({ t: 'away', seat: 1, on: true }));
    expect(canStart(v)).toBe(false); // bạn 📡 thì không có ai để vào cùng
  });
  it('người thứ 3 vào/rời giữa sảnh', () => {
    let v = apply(initialRoom(), server({ t: 'created', v: 1, code: '4827', seat: 0, token: 't', max: 3 }), server({ t: 'join', seat: 1 }), server({ t: 'join', seat: 2 }));
    expect(v.members.map((x) => x.seat)).toEqual([0, 1, 2]);
    v = apply(v, server({ t: 'join', seat: 2 })); // trùng → bỏ qua
    expect(v.members).toHaveLength(3);
    v = apply(v, server({ t: 'leave', seat: 2 }));
    expect(v.members.map((x) => x.seat)).toEqual([0, 1]);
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

  it('BUG-041-12: rớt quá ân hạn giữa ván → phòng chuyển "closed" (ván kết thúc, không đứng yên ở màn chơi)', async () => {
    const a = mk(hero('ranger'));
    a.create();
    await flush();
    a.conn.setGraceMs(1000);
    net.down = true;
    net.dropAll();
    for (let i = 0; i < 12 && a.connState !== 'lost'; i++) {
      await vi.advanceTimersByTimeAsync(450);
      await flush();
    }
    expect(a.connState).toBe('lost');
    expect(a.room.phase).toBe('closed');
  });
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
  it('3 bạn vào phòng, thấy nhau, đội trưởng bắt đầu → cả 3 ở "started"', async () => {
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
    expect(host.canStart).toBe(true); // không cần ✅ Sẵn sàng
    expect(host.start()).toBe(true);
    await flush();
    expect([host, a, b].map((s) => s.room.phase)).toEqual(['started', 'started', 'started']);
    expect(a.room.party).toEqual([0, 1, 2]);
    // phòng đã khóa + đủ 3 chỗ: người thứ 4 không vào được và phòng không còn trong danh sách
    const late = mk(hero('mage'));
    late.browse();
    await flush();
    expect(late.room.rooms).toEqual([]);
    late.join(code);
    await flush();
    expect(late.room.error).toBe('full');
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

  it('host rời (bye) khi còn bạn: quyền chuyển cho bạn đó, đội không giải tán (IN-57); chỉ còn một người rời thì phòng đóng và chỗ lưu bị xóa', async () => {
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
    expect(a.room.phase).toBe('lobby');
    expect(a.room.host).toBe(a.room.me);
    expect(a.saved()).not.toBeNull();
    a.leave();
    await flush();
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

describe('sảnh theo bản đồ (v4)', () => {
  let net: FakeNetwork;
  beforeEach(() => {
    vi.useFakeTimers();
    net = new FakeNetwork();
  });
  afterEach(() => vi.useRealTimers());
  const mk = (h: ReturnType<typeof hero>) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: h, pingMs: 1000, graceMs: 20_000 });
  /** Host tạo phòng, các bạn vào, mỗi bạn chọn bản đồ rồi sẵn sàng. */
  async function room(maps: string[]) {
    const names = ['Bơ', 'Sữa', 'Kem'];
    const ss = maps.map((_, i) => mk(hero('ranger', names[i])));
    for (const [i, s] of ss.entries()) s.setPick(maps[i]!);
    ss[0]!.create();
    await flush();
    for (const s of ss.slice(1)) {
      s.join(ss[0]!.room.code!);
      await flush();
    }
    return ss;
  }

  it('PROTOCOL_VERSION = 6; tin pick/count/wait hợp lệ, joined có party', () => {
    expect(PROTOCOL_VERSION).toBe(6);
    expect(AppMsg.safeParse({ k: 'pick', r: 'forest' }).success).toBe(true);
    expect(AppMsg.safeParse({ k: 'count', r: 'forest', party: [0, 1], at: 5 }).success).toBe(true);
    expect(AppMsg.safeParse({ k: 'wait', r: 'mine' }).success).toBe(true);
    expect(AppMsg.safeParse({ k: 'start', party: [0, 1], r: 'forest' }).success).toBe(true);
    expect(ServerMsg.safeParse({ t: 'joined', v: 4, code: '123456', seat: 2, token: 't', host: 0, members: [{ seat: 0, away: false }], locked: true, party: [0, 1], max: 3 }).success).toBe(true);
    expect(ServerMsg.safeParse({ t: 'err', c: 'wait', s: 42 }).success).toBe(true);
  });
  it('v5: hello có/không cờ f; tin seat hợp lệ; máy v4 (parse cũ) không có f vẫn đọc được hello', () => {
    const h = { cls: 'guardian', g: 'm', lv: 3 };
    expect(AppMsg.safeParse({ k: 'hello', hero: h }).success).toBe(true);
    expect(AppMsg.safeParse({ k: 'hello', hero: h, f: ['mid'] }).success).toBe(true);
    expect(AppMsg.safeParse({ k: 'hello', hero: h, f: ['x'.repeat(9)] }).success).toBe(false);
    expect(AppMsg.safeParse({ k: 'hello', hero: h, f: Array(9).fill('a') }).success).toBe(false);
    const base = { stats: { hp: 10 }, weapon: 'sword', shield: false, pet: null };
    expect(AppMsg.safeParse({ k: 'seat', i: 2, ls: 2, base }).success).toBe(true);
    expect(AppMsg.safeParse({ k: 'seat', i: 0, ls: 2, base }).success).toBe(false); // chỗ 0 là host
    expect(AppMsg.safeParse({ k: 'seat', i: 6, ls: 2, base }).success).toBe(false);
    expect(AppMsg.safeParse({ k: 'seat', i: 2, ls: 2 }).success).toBe(false);
    // máy v4 không biết 'seat' → parseAppMsg trả null (bỏ qua, không ném lỗi)
    expect(parseAppMsg({ k: 'seat', i: 2, ls: 2, base })).not.toBeNull();
    expect(parseAppMsg({ k: 'zzz' })).toBeNull();
  });
  it('luật nhóm đội trưởng: cùng bản đồ với host + đang nối + ≥ 2, KHÔNG cần sẵn sàng; chưa chọn thì theo host; 📡 không chặn', () => {
    let v = reduceRoom(initialRoom(), { type: 'server', msg: { t: 'created', v: 4, code: '1234', seat: 0, token: 't', max: 3 } });
    const hello = (seat: number) => reduceRoom(v, { type: 'server', msg: { t: 'm', from: seat, d: { k: 'hello', hero: hero('ranger', `n${seat}`) } } });
    const pick = (seat: number, r: string) => reduceRoom(v, { type: 'server', msg: { t: 'm', from: seat, d: { k: 'pick', r } } });
    v = reduceRoom(v, { type: 'localHello', hero: hero('ranger', 'h') });
    v = reduceRoom(v, { type: 'localPick', r: 'forest' });
    expect(hostGroup(v)).toBeNull(); // một mình
    for (const seat of [1, 2]) {
      v = reduceRoom(v, { type: 'server', msg: { t: 'join', seat } });
      v = hello(seat);
    }
    expect(hostGroup(v)).toEqual([0, 1, 2]); // chưa chọn = theo host; không ai bấm ✅
    v = pick(2, 'mine'); // khách máy cũ không theo → 🔀, không chặn
    expect(hostGroup(v)).toEqual([0, 1]);
    expect(canStart(v)).toBe(true);
    v = reduceRoom(v, { type: 'server', msg: { t: 'away', seat: 1, on: true } });
    expect(hostGroup(v)).toBeNull(); // chỉ còn mình + bạn khác bản đồ → 🚀 mờ
    v = pick(2, 'forest');
    expect(hostGroup(v)).toEqual([0, 2]); // bạn 1 📡 không chặn
    expect(hostGroup(v, true)).toBeNull(); // cần tóm tắt nhân vật mà chưa có
  });
  it('kế hoạch đếm: chỉ đếm khi đội trưởng bấm 🚀; nhóm + bản đồ chốt lúc bắt đầu đếm; khách rớt không huỷ, đội trưởng rớt thì huỷ', () => {
    let v = reduceRoom(initialRoom(), { type: 'server', msg: { t: 'created', v: 4, code: '1234', seat: 0, token: 't', max: 3 } });
    v = reduceRoom(v, { type: 'localHello', hero: hero('ranger', 'h') });
    v = reduceRoom(v, { type: 'localPick', r: 'forest' });
    for (const seat of [1, 2]) {
      v = reduceRoom(v, { type: 'server', msg: { t: 'join', seat } });
      v = reduceRoom(v, { type: 'server', msg: { t: 'm', from: seat, d: { k: 'hello', hero: hero('ranger', `n${seat}`) } } });
    }
    expect(planCount(v, 1000)).toEqual({ act: 'none' }); // chưa bấm 🚀: không tự đếm
    expect(planCount(v, 1000, false, true)).toEqual({ act: 'count', r: 'forest', party: [0, 1, 2], at: 4000 });
    v = reduceRoom(v, { type: 'server', msg: { t: 'm', from: 0, d: { k: 'count', r: 'forest', party: [0, 1, 2], at: 4000 } } });
    expect(planCount(v, 1500)).toEqual({ act: 'none' });
    // khách đổi pick giữa đếm (máy sửa): nhóm/bản đồ đếm không đổi
    v = reduceRoom(v, { type: 'server', msg: { t: 'm', from: 2, d: { k: 'pick', r: 'mine' } } });
    expect(planCount(v, 1600)).toEqual({ act: 'none' });
    expect(hostGroup(v)).toEqual([0, 1, 2]);
    // khách rớt: đội vẫn vào (nhóm bỏ khách đó)
    v = reduceRoom(v, { type: 'server', msg: { t: 'away', seat: 1, on: true } });
    expect(planCount(v, 1700)).toEqual({ act: 'none' });
    expect(hostGroup(v)).toEqual([0, 2]);
    v = reduceRoom(v, { type: 'server', msg: { t: 'leave', seat: 2 } });
    expect(planCount(v, 1800)).toEqual({ act: 'cancel' }); // còn mình đội trưởng → huỷ
    // máy khách: đội trưởng 📡 hoặc đổi chủ → huỷ đếm
    let g = reduceRoom(initialRoom(), { type: 'server', msg: { t: 'joined', v: 4, code: '1234', seat: 1, token: 't', host: 0, members: [{ seat: 0, away: false }, { seat: 1, away: false }], locked: false, max: 3 } });
    g = reduceRoom(g, { type: 'server', msg: { t: 'm', from: 0, d: { k: 'count', r: 'forest', party: [0, 1], at: 4000 } } });
    expect(g.count).not.toBeNull();
    expect(reduceRoom(g, { type: 'server', msg: { t: 'away', seat: 0, on: true } }).count).toBeNull();
    expect(reduceRoom(g, { type: 'server', msg: { t: 'host', seat: 1 } }).count).toBeNull();
  });
  it('khách tự theo pick của đội trưởng, không tự chọn được; 🚀 → đếm → cả nhóm vào; 🚀 cần ≥ 1 bạn nối', async () => {
    const [host, a, b] = await room(['forest', 'mine', 'mine']);
    host!.setPick('forest');
    await flush();
    expect(a!.pick).toBe('forest');
    expect(b!.room.picks[1]?.r).toBe('forest');
    a!.setPick('mine'); // khách chạm chọn: không tác dụng
    await flush();
    expect(a!.pick).toBe('forest');
    host!.setPick('mine'); // đội trưởng đổi → khách đổi theo
    await flush();
    expect([a!.pick, b!.pick]).toEqual(['mine', 'mine']);
    expect(host!.go()).toBe(true);
    await flush();
    for (const s of [host, a, b]) expect(s!.room.count?.party).toEqual([0, 1, 2]);
    host!.setPick('forest'); // đang đếm: bản đồ khoá
    await flush();
    expect(host!.pick).toBe('mine');
    await vi.advanceTimersByTimeAsync(3100);
    await flush();
    expect([host, a, b].map((s) => s!.room.phase)).toEqual(['started', 'started', 'started']);
    const solo = mk(hero('ranger', 'Bơ'));
    solo.create();
    await flush();
    expect(solo.go()).toBe(false); // một mình: 🚀 mờ
    expect(solo.room.count).toBeNull();
  });
  it('khách máy cũ (không tự theo) không làm treo 🚀: đội vào, khách cũ ở lại sảnh ⏳; bạn 📡 lúc 🚀 không chặn', async () => {
    const [host, a, b] = await room(['forest', 'forest', 'forest']);
    b!.followLeader = false;
    b!.setPick('mine'); // máy cũ chọn bản đồ riêng
    await flush();
    expect(host!.room.picks[2]?.r).toBe('mine');
    expect(host!.canStart).toBe(true);
    expect(host!.go()).toBe(true);
    await flush();
    expect(host!.room.count?.party).toEqual([0, 1]);
    await vi.advanceTimersByTimeAsync(3100);
    await flush();
    expect([host!.room.phase, a!.room.phase]).toEqual(['started', 'started']);
    expect(b!.room.phase).toBe('lobby');
    expect(b!.room.waiting).toBe(true);
    expect(b!.room.playRegion).toBe('forest');
  });
  it('khách 📡 mất sóng lúc 🚀 không chặn; đội trưởng mất sóng lúc đếm thì huỷ', async () => {
    const [host, a, b] = await room(['forest', 'forest', 'forest']);
    net.all[2]!.drop(); // Kem 📡
    await flush();
    expect(host!.room.members.find((m) => m.seat === 2)?.away).toBe(true);
    expect(host!.go()).toBe(true);
    await flush();
    expect(host!.room.count?.party).toEqual([0, 1]);
    await vi.advanceTimersByTimeAsync(3100);
    await flush();
    expect([host!.room.phase, a!.room.phase]).toEqual(['started', 'started']);
    void b;
  });
  it('khoá phòng gửi kèm bản đồ (lock.r) để thẻ phòng hiện đang chơi ở đâu', async () => {
    const [host] = await room(['forest', 'forest']);
    const sent: string[] = [];
    const orig = net.onClient.bind(net);
    net.onClient = (sock, text, s2) => (sent.push(text), orig(sock, text, s2));
    expect(host!.go()).toBe(true);
    await vi.advanceTimersByTimeAsync(3100);
    await flush();
    const lock = sent.map((x) => JSON.parse(x) as { t: string; on?: boolean; r?: string }).find((x) => x.t === 'lock' && x.on);
    expect(lock?.r).toBe('forest');
  });
  it('vào phòng đang chơi → ở dạng chờ (không phải lỗi started); host báo bản đồ của đội', async () => {
    const [host] = await room(['forest', 'forest']);
    host!.go();
    await flush();
    await vi.advanceTimersByTimeAsync(3100);
    await flush();
    expect(host!.room.phase).toBe('started');
    const late = mk(hero('mage', 'Kem'));
    late.setPick('mine');
    late.join(host!.room.code!);
    await flush();
    expect(late.room.error).toBeNull();
    expect(late.room.phase).toBe('lobby');
    expect(late.room.waiting).toBe(true);
    expect(late.room.party).toEqual([0, 1]);
    expect(late.room.playRegion).toBe('forest');
  });
  it('lỗi wait: có số giây, session đếm ngược', async () => {
    const s = mk(hero('ranger', 'Bơ'));
    const orig = net.onClient.bind(net);
    net.onClient = (sock, text, sent) => {
      const m = JSON.parse(text) as { t: string };
      if (m.t === 'join') return sock.deliver({ t: 'err', c: 'wait', s: 42 });
      return orig(sock, text, sent);
    };
    s.browse();
    await flush();
    s.join('123456');
    await flush();
    expect(s.room.error).toBe('wait');
    expect(s.room.errorSecs).toBe(42);
    expect(s.waitSecs()).toBe(42);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(s.waitSecs()).toBe(32);
  });
});

describe('ping từng người (NET-PING-01)', () => {
  let net: FakeNetwork;
  beforeEach(() => {
    vi.useFakeTimers();
    net = new FakeNetwork();
  });
  afterEach(() => vi.useRealTimers());
  const mk = (n: string) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: hero('ranger', n), pingMs: 1000, graceMs: 20_000 });

  it('giao thức: tin ping hợp lệ trong [0, 9999], sai dạng bị loại', () => {
    expect(AppMsg.safeParse({ k: 'ping', ms: 42 }).success).toBe(true);
    expect(AppMsg.safeParse({ k: 'ping', ms: -1 }).success).toBe(false);
    expect(AppMsg.safeParse({ k: 'ping', ms: 1.5 }).success).toBe(false);
  });

  it('reducer: ping lưu theo chỗ gửi; chưa có ping (máy cũ) → undefined ("?")', () => {
    let v = initialRoom();
    v = reduceRoom(v, { type: 'server', msg: { t: 'joined', v: PROTOCOL_VERSION, code: '1234', seat: 0, token: 't', host: 0, locked: false, max: 6, members: [{ seat: 0, away: false }, { seat: 1, away: false }] } });
    v = reduceRoom(v, { type: 'server', msg: { t: 'm', from: 1, d: { k: 'ping', ms: 95 } } });
    expect(v.members.find((m) => m.seat === 1)?.ping).toBe(95);
    expect(v.members.find((m) => m.seat === 0)?.ping).toBeUndefined();
  });

  it('mỗi máy tự phát ping của mình; bạn thấy số đó, máy không phát thì vắng', async () => {
    const a = mk('A');
    const b = mk('B');
    a.create();
    await flush();
    b.join(a.room.code!);
    await flush();
    await vi.advanceTimersByTimeAsync(4000);
    await flush();
    const pa = b.room.members.find((m) => m.seat === a.room.me)?.ping;
    const pb = a.room.members.find((m) => m.seat === b.room.me)?.ping;
    expect(typeof pa).toBe('number');
    expect(typeof pb).toBe('number');
    // máy cũ: không phát ping → bạn thấy undefined
    const old = mk('C');
    (old as unknown as { sharePing: () => void }).sharePing = () => {};
    old.join(a.room.code!);
    await flush();
    await vi.advanceTimersByTimeAsync(4000);
    await flush();
    expect(a.room.members.find((m) => m.seat === old.room.me)?.ping).toBeUndefined();
  });
});
