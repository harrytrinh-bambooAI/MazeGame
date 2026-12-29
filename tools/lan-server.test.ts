// Máy chủ LAN thật trên cổng ngẫu nhiên + WebSocket thật (client dựng sẵn của Node).
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { isGuessable, newCode, PROTOCOL_VERSION, startLanServer, type LanServer } from './lan-server.mjs';
import { PROTOCOL_VERSION as CLIENT_VERSION } from '../src/net/protocol';
import { PROTOCOL_FEATURES } from './relay/core.mjs';

type Msg = Record<string, any>;

class Client {
  ws: WebSocket;
  inbox: Msg[] = [];
  closed: { code: number } | null = null;
  private waiters: (() => void)[] = [];
  constructor(port: number) {
    this.ws = new WebSocket(`ws://127.0.0.1:${port}/lan`);
    this.ws.addEventListener('message', (e) => {
      this.inbox.push(JSON.parse(String(e.data)));
      this.waiters.splice(0).forEach((w) => w());
    });
    this.ws.addEventListener('close', (e) => {
      this.closed = { code: e.code };
      this.waiters.splice(0).forEach((w) => w());
    });
  }
  open() {
    return new Promise<this>((ok, fail) => {
      this.ws.addEventListener('open', () => ok(this), { once: true });
      this.ws.addEventListener('error', () => fail(new Error('ws error')), { once: true });
    });
  }
  /** create/join/rejoin tự kèm bản giao thức (như client thật); `raw` = gửi nguyên văn. */
  send(m: Msg, raw = false) {
    const v = !raw && (m.t === 'create' || m.t === 'join' || m.t === 'rejoin') && !('v' in m) ? { ...m, v: PROTOCOL_VERSION } : m;
    this.ws.send(JSON.stringify(v));
  }
  /** Chờ tin thỏa điều kiện (tính cả tin đã nhận, lấy ra khỏi hộp thư). */
  async next(pred: (m: Msg) => boolean = () => true, ms = 2000): Promise<Msg> {
    const end = Date.now() + ms;
    for (;;) {
      const i = this.inbox.findIndex(pred);
      if (i >= 0) return this.inbox.splice(i, 1)[0]!;
      const left = end - Date.now();
      if (left <= 0) throw new Error(`timeout; inbox=${JSON.stringify(this.inbox.map((m) => m.t))}`);
      await new Promise<void>((ok) => {
        const t = setTimeout(ok, left);
        this.waiters.push(() => (clearTimeout(t), ok()));
      });
    }
  }
  t(type: string, ms?: number) {
    return this.next((m) => m.t === type, ms);
  }
  async noMsg(type: string, ms = 150) {
    await new Promise((r) => setTimeout(r, ms));
    expect(this.inbox.find((m) => m.t === type)).toBeUndefined();
  }
  async waitClosed(ms = 2000) {
    const end = Date.now() + ms;
    while (!this.closed && Date.now() < end) await new Promise((r) => setTimeout(r, 10));
    expect(this.closed).not.toBeNull();
  }
  drop() {
    this.ws.close();
  }
}

let srv: LanServer;
const clients: Client[] = [];
const connect = async (port = srv.port) => {
  const c = await new Client(port).open();
  clients.push(c);
  return c;
};
const HERO = { cls: 'guardian', g: 'f', n: 'Sữa', lv: 3 };

async function makeRoom(n = 1) {
  const host = await connect();
  host.send({ t: 'create' });
  const created = await host.t('created');
  const members = [host];
  const joined: Msg[] = [created];
  for (let i = 1; i < n; i++) {
    const c = await connect();
    c.send({ t: 'join', code: created.code });
    joined.push(await c.t('joined'));
    members.push(c);
  }
  return { code: created.code as string, members, joined };
}

beforeEach(async () => {
  srv = await startLanServer({ port: 0, host: '127.0.0.1', graceMs: 300, listDebounceMs: 5 });
});
afterEach(async () => {
  for (const c of clients.splice(0)) c.ws.close();
  await srv.close();
});

describe('mã phòng', () => {
  it('loại mã dễ đoán', () => {
    for (const bad of ['0000', '1111', '1234', '4321', '2345', '9876', '1212', '1221', '7878']) expect(isGuessable(bad), bad).toBe(true);
    for (const ok of ['4827', '1357', '2468', '9013']) expect(isGuessable(ok), ok).toBe(false);
  });
  it('4 chữ số 1000–9999, không dễ đoán, không trùng phòng đang có', () => {
    const rooms = new Map<string, unknown>();
    for (let i = 0; i < 3000; i++) {
      const c = newCode(rooms)!;
      expect(c).toMatch(/^[1-9]\d{3}$/);
      expect(isGuessable(c)).toBe(false);
      expect(rooms.has(c)).toBe(false);
      rooms.set(c, 1);
    }
    expect(rooms.size).toBe(3000);
  });
  it('hết mã thì trả null (không treo)', () => {
    const rooms = new Map<string, unknown>();
    for (let n = 1000; n < 10000; n++) rooms.set(String(n), 1);
    expect(newCode(rooms)).toBeNull();
  });
});

describe('phòng và chuyển tin', () => {
  it('tạo, vào (3 người), người thứ 4 bị "full", tin chuyển đúng người', async () => {
    const { code, members, joined } = await makeRoom(3);
    expect(code).toMatch(/^\d{4}$/);
    expect(joined.map((j) => j.seat)).toEqual([0, 1, 2]);
    expect(joined[2]!.members).toHaveLength(3);
    const [h, a, b] = members as [Client, Client, Client];
    await h.t('join');
    await h.t('join');
    const late = await connect();
    late.send({ t: 'join', code });
    expect((await late.t('err')).c).toBe('full');
    // gửi tới tất cả / tới một người
    a.send({ t: 'm', to: '*', d: { k: 'ready', on: true } });
    expect((await h.t('m')).from).toBe(1);
    expect((await b.t('m')).d).toEqual({ k: 'ready', on: true });
    h.send({ t: 'm', to: 2, d: { k: 'emote', e: 1 } });
    expect((await b.t('m')).from).toBe(0);
    await a.noMsg('m');
  });
  it('mã sai/không tồn tại/định dạng xấu', async () => {
    const c = await connect();
    c.send({ t: 'join', code: '9999' });
    expect((await c.t('err')).c).toBe('nocode');
    c.send({ t: 'join', code: 'abcd' });
    expect((await c.t('err')).c).toBe('bad');
    c.send({ t: 'wat' });
    expect((await c.t('err')).c).toBe('bad');
  });
  it('3 người: người thứ 3 vào rồi rời giữa sảnh, chỗ được trả lại', async () => {
    const { code, members } = await makeRoom(3);
    const [h, a, b] = members as [Client, Client, Client];
    await h.t('join');
    await h.t('join');
    b.send({ t: 'bye' });
    expect((await h.t('leave')).seat).toBe(2);
    expect((await a.t('leave')).seat).toBe(2);
    const again = await connect();
    again.send({ t: 'join', code });
    expect((await again.t('joined')).seat).toBe(2);
  });
  it('kick (HOTFIX 0.7.3): chỉ chủ phòng mời được; bạn bị mời nhận closed why kick, cả phòng nhận leave, chỗ được trả lại', async () => {
    const { code, members } = await makeRoom(3);
    const [h, a, b] = members as [Client, Client, Client];
    await h.t('join');
    await h.t('join');
    a.send({ t: 'kick', seat: 2 }); // khách không có quyền
    await b.noMsg('closed');
    h.send({ t: 'kick', seat: 0 }); // không tự đá mình
    h.send({ t: 'kick', seat: 2 });
    expect((await b.t('closed')).why).toBe('kick');
    await b.waitClosed();
    expect((await h.t('leave')).seat).toBe(2);
    expect((await a.t('leave')).seat).toBe(2);
    const again = await connect();
    again.send({ t: 'join', code });
    expect((await again.t('joined')).seat).toBe(2);
  });
  it('host bye ở sảnh khi còn 2 bạn: chuyển host cho chỗ nhỏ nhất, phòng KHÔNG đóng', async () => {
    const { code, members } = await makeRoom(3);
    const [h, a, b] = members as [Client, Client, Client];
    h.send({ t: 'bye' });
    expect(await a.next((m) => m.t === 'host')).toMatchObject({ seat: 1 });
    expect(await b.next((m) => m.t === 'host')).toMatchObject({ seat: 1 });
    expect(a.inbox.some((m) => m.t === 'hostLeft' || m.t === 'closed')).toBe(false);
    expect(srv.rooms.has(code)).toBe(true);
  });
  it('host bye khi phòng chỉ có host: đóng phòng', async () => {
    const { code, members } = await makeRoom(1);
    members[0]!.send({ t: 'bye' });
    await members[0]!.waitClosed();
    expect(srv.rooms.has(code)).toBe(false);
  });
  it('giới hạn tốc độ theo phòng và cỡ tin tối đa', async () => {
    await srv.close();
    srv = await startLanServer({ port: 0, host: '127.0.0.1', rateBurst: 5, rateRefill: 1, listDebounceMs: 5 });
    const { members } = await makeRoom(2);
    const [h, a] = members as [Client, Client];
    await h.t('join');
    for (let i = 0; i < 20; i++) a.send({ t: 'm', to: 0, d: { k: 'ready', on: true } });
    expect((await a.t('err')).c).toBe('rate');
    const got = h.inbox.filter((m) => m.t === 'm').length;
    await new Promise((r) => setTimeout(r, 100));
    expect(h.inbox.filter((m) => m.t === 'm').length).toBeLessThanOrEqual(5 + got);
    a.send({ t: 'm', to: 0, d: { k: 'x', pad: 'x'.repeat(20_000) } });
    await a.waitClosed();
  });
  it('ping trả giờ máy chủ', async () => {
    const c = await connect();
    const t0 = Date.now();
    c.send({ t: 'ping', c: 42 });
    const p = await c.t('pong');
    expect(p.c).toBe(42);
    expect(Math.abs(p.s - t0)).toBeLessThan(1000);
  });
});

describe('danh sách phòng trực tiếp', () => {
  it('đẩy cập nhật: tạo, host giới thiệu, thêm người, đầy, bắt đầu (biến mất), đóng', async () => {
    const watcher = await connect();
    watcher.send({ t: 'list' });
    expect((await watcher.t('rooms')).rooms).toEqual([]);
    const host = await connect();
    host.send({ t: 'create' });
    const { code } = await host.t('created');
    let r = (await watcher.next((m) => m.t === 'rooms' && m.rooms.length === 1)).rooms[0];
    expect(r).toMatchObject({ code, n: 1, max: 3, full: false, host: null });
    host.send({ t: 'm', d: { k: 'hello', hero: HERO } });
    r = (await watcher.next((m) => m.t === 'rooms' && m.rooms[0]?.host)).rooms[0];
    expect(r.host).toEqual(HERO);
    const a = await connect();
    a.send({ t: 'join', code });
    await a.t('joined');
    expect((await watcher.next((m) => m.t === 'rooms' && m.rooms[0]?.n === 2)).rooms[0].full).toBe(false);
    const b = await connect();
    b.send({ t: 'join', code });
    await b.t('joined');
    expect((await watcher.next((m) => m.t === 'rooms' && m.rooms[0]?.n === 3)).rooms[0].full).toBe(true);
    host.send({ t: 'lock', on: true });
    expect((await watcher.next((m) => m.t === 'rooms' && m.rooms.length === 0)).rooms).toEqual([]);
    host.send({ t: 'bye' });
    expect((await b.t('host')).seat).toBe(1);
  });
  it('không lộ gì ngoài biểu tượng nghề + tên host; thành viên trong phòng không nhận danh sách', async () => {
    const { members } = await makeRoom(1);
    const host = members[0]!;
    host.send({ t: 'm', d: { k: 'hello', hero: { ...HERO, extra: 'secret', n: 'ABCDEFGHIJKLMNOP' } } });
    const w = await connect();
    w.send({ t: 'list' });
    const r = (await w.next((m) => m.t === 'rooms' && m.rooms[0]?.host)).rooms[0];
    expect(Object.keys(r.host).sort()).toEqual(['cls', 'g', 'lv', 'n']);
    expect(r.host.n).toHaveLength(12);
    await host.noMsg('rooms');
  });
  it('phòng đóng/trống thì biến mất khỏi danh sách', async () => {
    const w = await connect();
    w.send({ t: 'list' });
    await w.t('rooms');
    const { members } = await makeRoom(1);
    await w.next((m) => m.t === 'rooms' && m.rooms.length === 1);
    members[0]!.send({ t: 'bye' });
    expect((await w.next((m) => m.t === 'rooms' && m.rooms.length === 0)).rooms).toEqual([]);
  });
});

describe('đã bắt đầu, giữ chỗ, nối lại', () => {
  async function started() {
    const room = await makeRoom(3);
    const [h, a, b] = room.members as [Client, Client, Client];
    await h.t('join');
    await h.t('join');
    h.send({ t: 'lock', on: true });
    await new Promise((r) => setTimeout(r, 30));
    return { ...room, h, a, b };
  }
  it('vào phòng đang khoá còn chỗ: v4 vào dạng chờ (joined.locked), v3 nhận "started"', async () => {
    const { code, a, h } = await started();
    a.send({ t: 'bye' }); // có chỗ trống nhưng phòng đã khóa
    await h.next((m) => m.t === 'leave');
    const old = await connect();
    old.send({ t: 'join', code }); // máy v3: như cũ
    expect((await old.t('err')).c).toBe('started');
    const late = await connect();
    late.send({ t: 'join', code, v: 4 }); // máy v4: vào dạng chờ
    const j = await late.t('joined');
    expect(j).toMatchObject({ seat: 1, locked: true, v: 4, party: [0, 2] });
    expect(await h.t('join')).toMatchObject({ seat: 1 });
  });
  it('rớt mạng → các bạn thấy "away"; nối lại bằng mã bí mật → trả đúng chỗ', async () => {
    const { code, joined, h, a, b } = await started();
    b.drop();
    expect(await h.next((m) => m.t === 'away')).toMatchObject({ seat: 2, on: true });
    const token = joined[2]!.token;
    const b2 = await connect();
    b2.send({ t: 'rejoin', code, seat: 2, token });
    const j = await b2.t('joined');
    expect(j).toMatchObject({ seat: 2, locked: true, host: 0 });
    expect(j.members.every((m: Msg) => !m.away)).toBe(true);
    expect(await h.next((m) => m.t === 'away')).toMatchObject({ seat: 2, on: false });
    await a.t('away');
    // tin tới được máy mới
    h.send({ t: 'm', to: 2, d: { k: 'need' } });
    expect((await b2.t('m')).from).toBe(0);
  });
  it('chỗ giữ: người lạ không chiếm được; sai mã bí mật bị từ chối', async () => {
    const { code, joined, a, b } = await started();
    b.drop();
    await a.t('away');
    const x = await connect();
    x.send({ t: 'join', code });
    expect((await x.t('err')).c).toBe('started'); // máy v3: phòng đã khoá
    x.send({ t: 'rejoin', code, seat: 2, token: 'deadbeef' });
    expect((await x.t('err')).c).toBe('nocode');
    x.send({ t: 'rejoin', code, seat: 1, token: joined[2]!.token }); // mã của chỗ khác
    expect((await x.t('err')).c).toBe('nocode');
  });
  it('hết ân hạn: chỗ được trả, các bạn nhận "leave"; mã cũ không còn dùng được', async () => {
    const { code, joined, h, b } = await started();
    b.drop();
    expect((await h.next((m) => m.t === 'leave', 1500)).seat).toBe(2);
    const b2 = await connect();
    b2.send({ t: 'rejoin', code, seat: 2, token: joined[2]!.token });
    expect((await b2.t('err')).c).toBe('nocode');
  });
  it('hai kết nối cùng một chỗ: máy mới thắng, máy cũ nhận closed "other"', async () => {
    const { code, joined, h, b } = await started();
    const b2 = await connect();
    b2.send({ t: 'rejoin', code, seat: 2, token: joined[2]!.token });
    await b2.t('joined');
    expect((await b.t('closed')).why).toBe('other');
    await b.waitClosed();
    // máy cũ đóng không làm máy mới mất chỗ
    await new Promise((r) => setTimeout(r, 450));
    h.send({ t: 'm', to: 2, d: { k: 'need' } });
    expect((await b2.t('m')).from).toBe(0);
  });
  it('host rớt mạng: đội chờ trong ân hạn; nối lại được; quá hạn thì hostLeft + đóng', async () => {
    const { code, joined, h, a, b } = await started();
    h.drop();
    expect(await a.next((m) => m.t === 'away')).toMatchObject({ seat: 0, on: true });
    const h2 = await connect();
    h2.send({ t: 'rejoin', code, seat: 0, token: joined[0]!.token });
    expect((await h2.t('joined')).host).toBe(0);
    await a.next((m) => m.t === 'away' && !m.on);
    h2.drop();
    // IN-57: còn bạn nối → chuyển quyền đội trưởng cho chỗ nhỏ nhất (không giải tán đội).
    expect((await a.t('host', 1500)).seat).toBe(1);
    expect(srv.rooms.has(code)).toBe(true);
    a.drop();
    b.drop();
    await new Promise((r) => setTimeout(r, 800));
    expect(srv.rooms.has(code)).toBe(false); // hết người nối quá ân hạn mới đóng
  });
  it('chuyển quyền chủ phòng: host rớt giữa ván quá hostGraceMs → chỗ nhỏ nhất còn nối làm host; host cũ vào lại làm thành viên', async () => {
    await srv.close();
    srv = await startLanServer({ port: 0, host: '127.0.0.1', graceMs: 1500, hostGraceMs: 150, listDebounceMs: 5 });
    const { code, joined, h, a, b } = await started();
    h.drop();
    expect(await a.next((m) => m.t === 'away')).toMatchObject({ seat: 0, on: true });
    expect(await a.t('host', 1500)).toMatchObject({ seat: 1 });
    expect(await b.t('host', 1500)).toMatchObject({ seat: 1 });
    expect(srv.rooms.has(code)).toBe(true);
    // host mới nhận tin của các bạn; khóa phòng là quyền của host mới
    b.send({ t: 'm', to: 1, d: { k: 'need' } });
    expect((await a.t('m')).from).toBe(2);
    // host cũ nối lại bằng token cũ → vào như thành viên (host = 1)
    const h2 = await connect();
    h2.send({ t: 'rejoin', code, seat: 0, token: joined[0]!.token });
    expect(await h2.t('joined')).toMatchObject({ seat: 0, host: 1, locked: true });
    expect(await a.next((m) => m.t === 'away' && !m.on)).toMatchObject({ seat: 0 });
    // host mới rớt → lại chuyển cho chỗ nhỏ nhất còn nối (chỗ 0)
    a.drop();
    expect(await h2.t('host', 1500)).toMatchObject({ seat: 0 });
  });
  it('chuyển quyền: không còn ai nối thì đóng phòng như cũ (hostLeft)', async () => {
    await srv.close();
    srv = await startLanServer({ port: 0, host: '127.0.0.1', graceMs: 1500, hostGraceMs: 150, listDebounceMs: 5 });
    const { code, joined, h, a, b } = await started();
    a.drop();
    b.drop();
    await new Promise((r) => setTimeout(r, 50));
    h.drop();
    await new Promise((r) => setTimeout(r, 400));
    expect(srv.rooms.has(code)).toBe(false);
    const late = await connect();
    late.send({ t: 'rejoin', code, seat: 1, token: joined[1]!.token });
    expect((await late.t('err')).c).toBe('nocode');
  });
  it('ở sảnh (chưa bắt đầu) đội trưởng rớt quá ân hạn: chuyển quyền cho bạn còn nối (IN-57); hết người nối thì đóng', async () => {
    await srv.close();
    srv = await startLanServer({ port: 0, host: '127.0.0.1', graceMs: 300, hostGraceMs: 100, listDebounceMs: 5 });
    const { code, members } = await makeRoom(2);
    members[0]!.drop();
    expect((await members[1]!.t('host', 1500)).seat).toBe(1);
    expect(srv.rooms.has(code)).toBe(true);
    members[1]!.drop();
    await new Promise((r) => setTimeout(r, 700));
    expect(srv.rooms.has(code)).toBe(false);
  });
  it('bản giao thức: relay nhận bản của client (v3 cũ hoặc v4); máy bản cũ (không gửi v) nhận "bad", bản khác nhận "ver", không vào được phòng', async () => {
    expect([PROTOCOL_VERSION, PROTOCOL_FEATURES, 5, 6, 7]).toContain(CLIENT_VERSION); // relay nhận 3..7
    expect(PROTOCOL_VERSION).toBeGreaterThanOrEqual(2);
    const old = await connect();
    old.send({ t: 'create' }, true);
    expect((await old.t('err')).c).toBe('bad');
    const other = await connect();
    other.send({ t: 'create', v: PROTOCOL_VERSION + 5 }); // 8 = tương lai (0.9.2b: relay nhận tới 7)
    expect((await other.t('err')).c).toBe('ver');
    const { code } = await makeRoom(1);
    old.send({ t: 'join', code }, true);
    expect((await old.t('err')).c).toBe('bad');
    expect(srv.rooms.size).toBe(1);
  });
  it('host bye giữa ván: chuyển host cho bạn còn nối (không đóng phòng)', async () => {
    await srv.close();
    srv = await startLanServer({ port: 0, host: '127.0.0.1', graceMs: 1500, hostGraceMs: 150, listDebounceMs: 5 });
    const { code, h, a, b } = await started();
    h.send({ t: 'bye' });
    expect(await a.next((m) => m.t === 'host')).toMatchObject({ seat: 1 });
    expect(await b.next((m) => m.t === 'host')).toMatchObject({ seat: 1 });
    expect(a.inbox.some((m) => m.t === 'hostLeft')).toBe(false);
    expect(srv.rooms.has(code)).toBe(true);
  });
  it('decline: máy được chọn không dựng lại được → relay chọn chỗ kế tiếp; không còn ai → hostLeft + đóng', async () => {
    await srv.close();
    srv = await startLanServer({ port: 0, host: '127.0.0.1', graceMs: 1500, hostGraceMs: 150, listDebounceMs: 5 });
    const { code, h, a, b } = await started();
    h.drop();
    expect(await a.t('host', 1500)).toMatchObject({ seat: 1 });
    b.send({ t: 'decline' }); // không phải host: bỏ qua
    await b.noMsg('hostLeft');
    a.send({ t: 'decline' });
    expect(await b.next((m) => m.t === 'host' && m.seat === 2)).toMatchObject({ seat: 2 });
    expect(await a.next((m) => m.t === 'host' && m.seat === 2)).toMatchObject({ seat: 2 });
    b.send({ t: 'decline' });
    await a.t('hostLeft', 1500);
    expect((await b.t('closed')).why).toBe('host');
    expect(srv.rooms.has(code)).toBe(false);
  });
  it('US-PARTY-18 pause: chủ phòng ẩn trang → các bạn nhận pause; socket rớt lúc nghỉ KHÔNG chuyển quyền; nối lại thấy p; quay lại → hết nghỉ', async () => {
    await srv.close();
    srv = await startLanServer({ port: 0, host: '127.0.0.1', graceMs: 1500, hostGraceMs: 150, listDebounceMs: 5 });
    const { code, joined, h, a, b } = await started();
    h.send({ t: 'pause', on: true });
    expect(await a.t('pause')).toMatchObject({ seat: 0, on: true });
    expect(await b.t('pause')).toMatchObject({ seat: 0, on: true });
    h.drop();
    expect(await a.next((m) => m.t === 'away')).toMatchObject({ seat: 0, on: true });
    await a.noMsg('host', 500); // > hostGraceMs 150: vẫn chờ đúng máy chủ phòng
    const h2 = await connect();
    h2.send({ t: 'rejoin', code, seat: 0, token: joined[0]!.token });
    const j = await h2.t('joined');
    expect(j).toMatchObject({ seat: 0, host: 0, locked: true });
    expect(j.members.find((m: Msg) => m.seat === 0).p).toBe(true);
    h2.send({ t: 'pause', on: false });
    expect(await a.next((m) => m.t === 'pause' && !m.on)).toMatchObject({ seat: 0 });
    await new Promise((r) => setTimeout(r, 1700)); // quá graceMs kể từ lúc nghỉ, nhưng đã quay lại → phòng còn
    expect(srv.rooms.has(code)).toBe(true);
  });

  it('US-PARTY-18 pause: chủ phòng nghỉ quá graceMs (socket vẫn mở) → hostLeft + đóng phòng ("đội nghỉ")', async () => {
    await srv.close();
    srv = await startLanServer({ port: 0, host: '127.0.0.1', graceMs: 400, hostGraceMs: 150, listDebounceMs: 5 });
    const { code, h, a } = await started();
    h.send({ t: 'pause', on: true });
    expect(await a.t('pause')).toMatchObject({ seat: 0, on: true });
    expect(await a.t('hostLeft', 1500)).toBeTruthy();
    expect(await h.next((m) => m.t === 'closed')).toMatchObject({ why: 'host' });
    expect(srv.rooms.has(code)).toBe(false);
  });

  it('US-PARTY-18 pause: thành viên thường nghỉ chỉ được báo cho các bạn, không có hẹn giờ đóng phòng', async () => {
    await srv.close();
    srv = await startLanServer({ port: 0, host: '127.0.0.1', graceMs: 300, hostGraceMs: 150, listDebounceMs: 5 });
    const { code, h, a } = await started();
    a.send({ t: 'pause', on: true });
    expect(await h.t('pause')).toMatchObject({ seat: 1, on: true });
    await new Promise((r) => setTimeout(r, 500));
    expect(srv.rooms.has(code)).toBe(true);
  });

  it('host cũ nối lại đúng lúc sắp hết ân hạn chủ phòng: vẫn là host, không có tin host', async () => {
    await srv.close();
    srv = await startLanServer({ port: 0, host: '127.0.0.1', graceMs: 1500, hostGraceMs: 300, listDebounceMs: 5 });
    const { code, joined, h, a } = await started();
    h.drop();
    await a.next((m) => m.t === 'away');
    await new Promise((r) => setTimeout(r, 250));
    const h2 = await connect();
    h2.send({ t: 'rejoin', code, seat: 0, token: joined[0]!.token });
    const j = await h2.t('joined');
    // Thứ tự giữa rejoin và hẹn giờ chuyển quyền: nếu tới trước thì vẫn host; nếu tới sau thì đã thành thành viên — không bao giờ có 2 host.
    await new Promise((r) => setTimeout(r, 200));
    const hostMsgs = a.inbox.filter((m) => m.t === 'host');
    if (j.host === 0) expect(hostMsgs).toEqual([]);
    else expect(hostMsgs.map((m) => m.seat)).toEqual([j.host]);
  });
  it('phòng trống hết ân hạn thì biến mất', async () => {
    const { code, members } = await makeRoom(1);
    members[0]!.drop();
    await new Promise((r) => setTimeout(r, 500));
    expect(srv.rooms.has(code)).toBe(false);
  });
});

describe('phục vụ dist', () => {
  it('MIME + cache như vercel.json, chặn thoát thư mục, Range', async () => {
    const dist = mkdtempSync(join(tmpdir(), 'lan-dist-'));
    mkdirSync(join(dist, 'build'));
    writeFileSync(join(dist, 'index.html'), '<!doctype html><title>x</title>');
    writeFileSync(join(dist, 'sw.js'), '//sw');
    writeFileSync(join(dist, 'build', 'a-1.js'), 'export{}');
    writeFileSync(join(dist, 'data.bin'), '0123456789');
    await srv.close();
    srv = await startLanServer({ port: 0, host: '127.0.0.1', dist });
    const get = (p: string, h: Record<string, string> = {}) => fetch(`http://127.0.0.1:${srv.port}${p}`, { headers: h });
    let r = await get('/');
    expect(r.headers.get('content-type')).toContain('text/html');
    expect(r.headers.get('cache-control')).toBe('no-cache');
    r = await get('/sw.js');
    expect(r.headers.get('cache-control')).toBe('no-cache');
    expect(r.headers.get('content-type')).toContain('text/javascript');
    r = await get('/build/a-1.js');
    expect(r.headers.get('cache-control')).toBe('public, max-age=31536000, immutable');
    r = await get('/data.bin');
    expect(r.headers.get('cache-control')).toBe('public, max-age=0, must-revalidate');
    expect(r.headers.get('x-content-type-options')).toBe('nosniff');
    r = await get('/data.bin', { Range: 'bytes=2-4' });
    expect(r.status).toBe(206);
    expect(await r.text()).toBe('234');
    r = await get('/%2e%2e/%2e%2e/etc/passwd');
    expect([403, 404]).toContain(r.status);
    r = await get('/nope.png');
    expect(r.status).toBe(404);
  });
});
