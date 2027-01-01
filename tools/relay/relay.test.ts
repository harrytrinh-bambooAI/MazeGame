// Unit relay Internet: đồng hồ giả (`now`) + WebSocket thật (client `ws`, để đặt Origin và Fly-Client-IP). Xem Docs/platform/INTERNET-PLAY.md §5.3.
// @ts-ignore: không có @types/ws
import WS from 'ws';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { isGuessable, newCode } from './core.mjs';
import { startRelayServer, type RelayServer } from './relay-server.mjs';
import { startLanServer, type LanServer } from '../lan-server.mjs';

type Msg = Record<string, any>;
const ORIGIN = 'https://me-cung-anh-sang.vercel.app';

class Client {
  ws: any;
  inbox: Msg[] = [];
  closed: { code: number } | null = null;
  private waiters: (() => void)[] = [];
  constructor(
    port: number,
    readonly ip = '1.1.1.1',
    origin: string | null = ORIGIN,
    private ver = 4,
  ) {
    this.ws = new WS(`ws://127.0.0.1:${port}/lan`, { headers: { ...(origin ? { Origin: origin } : {}), 'Fly-Client-IP': ip } });
    this.ws.on('message', (d: Buffer) => {
      this.inbox.push(JSON.parse(d.toString()));
      this.waiters.splice(0).forEach((w) => w());
    });
    this.ws.on('close', (code: number) => {
      this.closed = { code };
      this.waiters.splice(0).forEach((w) => w());
    });
    this.ws.on('error', () => {
      this.closed ??= { code: -1 };
      this.waiters.splice(0).forEach((w) => w());
    });
  }
  opened() {
    return new Promise<this>((ok, fail) => {
      this.ws.once('open', () => ok(this));
      this.ws.once('error', () => fail(new Error('ws error')));
    });
  }
  send(m: Msg) {
    const v = (m.t === 'create' || m.t === 'join' || m.t === 'rejoin') && !('v' in m) ? { ...m, v: this.ver } : m;
    this.ws.send(JSON.stringify(v));
  }
  async next(pred: (m: Msg) => boolean = () => true, ms = 2000): Promise<Msg> {
    const end = Date.now() + ms;
    for (;;) {
      const i = this.inbox.findIndex(pred);
      if (i >= 0) return this.inbox.splice(i, 1)[0]!;
      const left = end - Date.now();
      if (left <= 0) throw new Error(`timeout; inbox=${JSON.stringify(this.inbox)}`);
      await new Promise<void>((ok) => {
        const t = setTimeout(ok, left);
        this.waiters.push(() => (clearTimeout(t), ok()));
      });
    }
  }
  t(type: string) {
    return this.next((m) => m.t === type);
  }
  async noMsg(type: string, ms = 120) {
    await new Promise((r) => setTimeout(r, ms));
    expect(this.inbox.find((m) => m.t === type)).toBeUndefined();
  }
  async waitClosed(ms = 2000) {
    const end = Date.now() + ms;
    while (!this.closed && Date.now() < end) await new Promise((r) => setTimeout(r, 10));
    expect(this.closed).not.toBeNull();
  }
}

let clock = 1_000_000;
let srv: RelayServer;
const clients: Client[] = [];
const connect = async (ip = '1.1.1.1', ver = 4) => {
  const c = await new Client(srv.port, ip, ORIGIN, ver).opened();
  clients.push(c);
  return c;
};
async function makeRoom(n = 1, ip = '2.2.2.2') {
  const host = await connect(ip);
  host.send({ t: 'create' });
  const created = await host.t('created');
  const members = [host];
  for (let i = 1; i < n; i++) {
    const c = await connect(ip);
    c.send({ t: 'join', code: created.code });
    await c.t('joined');
    members.push(c);
  }
  return { code: created.code as string, members, created };
}
const tick = async (ms: number) => {
  clock += ms;
  srv.core.sweep();
  await new Promise((r) => setTimeout(r, 20));
};

beforeEach(async () => {
  clock = 1_000_000;
  srv = await startRelayServer({ port: 0, host: '127.0.0.1', allowedOrigins: [ORIGIN], now: () => clock, graceMs: 60_000_000, machineId: 'm-test' });
});
afterEach(async () => {
  for (const c of clients.splice(0)) c.ws.terminate();
  await srv.close();
});

describe('Unit relay · mã phòng', () => {
  it('mã 6 số đúng dạng và không dễ đoán', async () => {
    for (let i = 0; i < 40; i++) {
      const c = await connect(`10.0.0.${i % 5}`);
      c.send({ t: 'create' });
      const { code } = await c.t('created');
      expect(code).toMatch(/^[1-9][0-9]{5}$/);
      expect(isGuessable(code)).toBe(false);
      c.ws.terminate();
    }
  });
  it('isGuessable 6 số: giống nhau, dãy, lặp 2/3, đối xứng; 4 số giữ nguyên', () => {
    for (const bad of ['111111', '123456', '987654', '121212', '123123', '123321', '456654']) expect(isGuessable(bad), bad).toBe(true);
    for (const ok of ['482719', '135792', '902817']) expect(isGuessable(ok), ok).toBe(false);
    for (const bad of ['1111', '1234', '1212', '1221']) expect(isGuessable(bad), bad).toBe(true);
    expect(newCode(new Map(), { len: 6 })).toMatch(/^[0-9]{6}$/);
  });
  it('mã 4 số bị từ chối ở internet (bad)', async () => {
    const c = await connect();
    c.send({ t: 'join', code: '4827' });
    expect((await c.t('err')).c).toBe('bad');
  });
});

describe('Unit relay · danh sách phòng + mật khẩu (ROOM-LOCK-01)', () => {
  const HERO = { cls: 'guardian', g: 'f', n: 'Sữa', lv: 3 };
  const listOf = async (ip = '3.3.3.3'): Promise<Msg[]> => {
    const w = await connect(ip);
    w.send({ t: 'list' });
    const rooms = (await w.t('rooms')).rooms as Msg[];
    w.ws.terminate();
    return rooms;
  };
  async function lockedRoom(pin = '2468') {
    const host = await connect('2.2.2.2');
    host.send({ t: 'create', pin });
    const { code } = await host.t('created');
    return { host, code: code as string };
  }

  it('phòng Mở hiện trong danh sách Internet (nghề/tên/cấp/số người), không có lk, vào bằng bấm là được', async () => {
    const { code, members } = await makeRoom(1);
    members[0]!.send({ t: 'm', d: { k: 'hello', hero: HERO } });
    await new Promise((r) => setTimeout(r, 40));
    const cards = await listOf();
    expect(cards).toHaveLength(1);
    expect(cards[0]).toMatchObject({ code, n: 1, max: 3, full: false, host: HERO });
    expect(cards[0]!.lk).toBeUndefined();
    const j = await connect('4.4.4.4');
    j.send({ t: 'join', code, pin: '' });
    expect((await j.t('joined')).code).toBe(code);
  });

  it('phòng Khoá vẫn hiện với lk:true; danh sách không lộ mật khẩu', async () => {
    const { code } = await lockedRoom('2468');
    const cards = await listOf();
    expect(cards[0]).toMatchObject({ code, lk: true });
    expect(JSON.stringify(cards)).not.toContain('2468');
    expect(Object.keys(cards[0]!).sort()).toEqual(['code', 'full', 'host', 'lk', 'max', 'n']);
  });

  it('phòng Khoá: thiếu mật khẩu → pin (không tính lần sai); sai → pin; đúng → vào', async () => {
    const { code } = await lockedRoom('2468');
    const j = await connect('4.4.4.4');
    j.send({ t: 'join', code, pin: '' });
    expect((await j.t('err')).c).toBe('pin');
    j.send({ t: 'join', code, pin: '1111' });
    expect((await j.t('err')).c).toBe('pin');
    j.send({ t: 'join', code, pin: '2468' });
    expect((await j.t('joined')).code).toBe(code);
  });

  it('máy cũ (không gửi pin) không vào được phòng Khoá (bad)', async () => {
    const { code } = await lockedRoom('2468');
    const j = await connect('4.4.4.4');
    j.send({ t: 'join', code });
    expect((await j.t('err')).c).toBe('bad');
  });

  it('sai 5 lần → nghỉ 30 s (mật khẩu đúng cũng bị chặn), hết 30 s thì vào được; địa chỉ khác không bị', async () => {
    const { code } = await lockedRoom('2468');
    const bad = await connect('4.4.4.4');
    for (let i = 0; i < 4; i++) {
      bad.send({ t: 'join', code, pin: '0000' });
      expect((await bad.t('err')).c).toBe('pin');
    }
    bad.send({ t: 'join', code, pin: '0000' });
    expect(await bad.t('err')).toMatchObject({ c: 'wait', s: 30 });
    bad.send({ t: 'join', code, pin: '2468' });
    expect((await bad.t('err')).c).toBe('wait');
    const other = await connect('5.5.5.5');
    other.send({ t: 'join', code, pin: '2468' });
    expect((await other.t('joined')).code).toBe(code);
    await tick(31_000);
    bad.send({ t: 'join', code, pin: '2468' });
    expect((await bad.t('joined')).code).toBe(code);
  });

  it('rejoin bằng token không cần mật khẩu; mật khẩu không nằm ở created/joined/list', async () => {
    const { code, host } = await lockedRoom('2468');
    const j = await connect('4.4.4.4');
    j.send({ t: 'join', code, pin: '2468' });
    const joined = await j.t('joined');
    expect(JSON.stringify(joined)).not.toContain('2468');
    const re = await connect('6.6.6.6');
    re.send({ t: 'rejoin', code, seat: joined.seat, token: joined.token });
    expect((await re.t('joined')).seat).toBe(joined.seat);
    host.ws.terminate();
  });

  it('mật khẩu sai dạng khi tạo bị bỏ qua (phòng Mở)', async () => {
    const host = await connect('2.2.2.2');
    host.send({ t: 'create', pin: 'abcd' });
    await host.t('created');
    expect((await listOf())[0]!.lk).toBeUndefined();
  });

  it('danh sách Internet tối đa 20 thẻ, phòng còn chỗ lên trước', async () => {
    for (let i = 0; i < 24; i++) {
      const h = await connect(`9.9.${i}.1`);
      h.send({ t: 'create' });
      await h.t('created');
    }
    const cards = await listOf('8.8.8.8');
    expect(cards).toHaveLength(20);
  });
});

describe('Unit relay · khoá đoán mã theo địa chỉ', () => {
  it('sai 5 lần → lần 6 wait (kể cả kết nối mới, mã đúng); hết 60 s vào được', async () => {
    const { code } = await makeRoom(1);
    const g = await connect('9.9.9.9');
    for (let i = 0; i < 5; i++) {
      g.send({ t: 'join', code: '555556' });
      expect((await g.t('err')).c).toBe('nocode');
    }
    g.send({ t: 'join', code: '555556' });
    expect(await g.t('err')).toMatchObject({ c: 'wait', s: 60 });
    // kết nối mới cùng địa chỉ, mã ĐÚNG vẫn bị từ chối
    const g2 = await connect('9.9.9.9');
    g2.send({ t: 'join', code });
    expect((await g2.t('err')).c).toBe('wait');
    // địa chỉ khác không bị ảnh hưởng
    const other = await connect('8.8.8.8');
    other.send({ t: 'join', code });
    await other.t('joined');
    await tick(59_000);
    g2.send({ t: 'join', code });
    expect(await g2.t('err')).toMatchObject({ c: 'wait', s: 1 });
    await tick(1_500);
    g2.send({ t: 'join', code });
    expect(await g2.t('joined')).toMatchObject({ code });
  });
  it('đúng một lần giữa chừng đặt lại bộ đếm sai', async () => {
    const { code } = await makeRoom(1);
    const g = await connect('7.7.7.7');
    for (let i = 0; i < 4; i++) {
      g.send({ t: 'join', code: '555556' });
      await g.t('err');
    }
    g.send({ t: 'join', code });
    await g.t('joined');
    const g2 = await connect('7.7.7.7');
    for (let i = 0; i < 4; i++) {
      g2.send({ t: 'join', code: '555556' });
      expect((await g2.t('err')).c).toBe('nocode');
    }
  });
});

describe('Unit relay · hết hạn phòng và mã', () => {
  it('không ai nối 10 phút → đóng, mã cũ trả nocode', async () => {
    const { code, members } = await makeRoom(2);
    members[1]!.ws.terminate();
    members[0]!.ws.terminate();
    await new Promise((r) => setTimeout(r, 100));
    await tick(599_000);
    expect(srv.rooms.has(code)).toBe(true);
    await tick(2_000);
    expect(srv.rooms.has(code)).toBe(false);
    const g = await connect('4.4.4.4');
    g.send({ t: 'join', code });
    expect((await g.t('err')).c).toBe('nocode');
  });
  it('có người nối thì không đóng vì rảnh', async () => {
    const { code } = await makeRoom(1);
    await tick(700_000);
    expect(srv.rooms.has(code)).toBe(true);
  });
  it('3 giờ: sảnh → đóng (closed why time); không nhận bé mới', async () => {
    const { code, members } = await makeRoom(1);
    await tick(10_700_000);
    expect(srv.rooms.has(code)).toBe(true);
    await tick(200_000);
    expect(srv.rooms.has(code)).toBe(false);
    expect(await members[0]!.t('closed')).toMatchObject({ why: 'time' });
  });
  it('3 giờ khi đang chơi: chưa đóng, không nhận mới; đóng khi lock off', async () => {
    const { code, members } = await makeRoom(2);
    const [h] = members as [Client, Client];
    h.send({ t: 'lock', on: true, party: [0, 1] });
    await new Promise((r) => setTimeout(r, 30));
    await tick(10_900_000);
    expect(srv.rooms.has(code)).toBe(true);
    const g = await connect('5.5.5.5');
    g.send({ t: 'join', code });
    expect((await g.t('err')).c).toBe('nocode');
    h.send({ t: 'lock', on: false });
    expect(await h.t('closed')).toMatchObject({ why: 'time' });
    expect(srv.rooms.has(code)).toBe(false);
  });
  it('mã đã đóng không cấp lại trong 24 giờ', async () => {
    const closed = new Set<string>();
    for (let i = 0; i < 5; i++) {
      const c = await connect(`6.6.6.${i}`);
      c.send({ t: 'create' });
      closed.add((await c.t('created')).code);
      c.send({ t: 'bye' });
      await c.waitClosed();
    }
    const recent = (srv.core as any).recentCodesForTest;
    expect(recent).toBeUndefined(); // không lộ nội bộ; kiểm qua newCode với cooldown
    const m = new Map([...closed].map((c) => [c, clock]));
    for (let i = 0; i < 300; i++) expect(closed.has(newCode(new Map(), { len: 6, recent: m, now: () => clock, cooldownMs: 86_400_000 })!)).toBe(false);
    // sau 24 giờ cấp lại được
    const later = new Map([...closed].map((c) => [c, clock - 86_400_001]));
    expect(newCode(new Map(), { len: 6, recent: later, now: () => clock, cooldownMs: 86_400_000 })).toMatch(/^[0-9]{6}$/);
  });
  it('mã vừa đóng không được cấp lại ở relay (6 mã ngẫu nhiên không trùng mã đã đóng trong 24 giờ)', async () => {
    const seen = new Set<string>();
    const close = async (ip: string) => {
      const c = await connect(ip);
      c.send({ t: 'create' });
      const { code } = await c.t('created');
      c.send({ t: 'bye' });
      await c.waitClosed();
      return code;
    };
    seen.add(await close('1.2.3.4'));
    // ép tạo mã trùng: cho phòng mới xin nhiều lần, không bao giờ trúng mã đã đóng
    for (let i = 0; i < 25; i++) {
      const code = await close(`1.2.4.${i}`);
      expect(seen.has(code)).toBe(false);
      seen.add(code);
    }
  });
});

describe('Unit relay · Origin, giới hạn kết nối, healthz', () => {
  it('Origin sai hoặc thiếu bị huỷ; đúng thì vào', async () => {
    const bad = new Client(srv.port, '1.1.1.9', 'https://evil.example');
    await expect(bad.opened()).rejects.toThrow();
    const none = new Client(srv.port, '1.1.1.9', null);
    await expect(none.opened()).rejects.toThrow();
    const ok = await connect('1.1.1.9');
    ok.send({ t: 'create' });
    await ok.t('created');
  });
  it('9 kết nối cùng địa chỉ → cái thứ 9 bị đóng 1008 busy', async () => {
    const list: Client[] = [];
    for (let i = 0; i < 8; i++) list.push(await connect('11.11.11.11'));
    const ninth = await connect('11.11.11.11');
    expect((await ninth.t('err')).c).toBe('busy');
    await ninth.waitClosed();
    expect(ninth.closed!.code).toBe(1008);
    // đóng bớt một cái → vào lại được
    list[0]!.ws.terminate();
    await new Promise((r) => setTimeout(r, 80));
    const again = await connect('11.11.11.11');
    again.send({ t: 'create' });
    await again.t('created');
  });
  it('/healthz trả 200 ok + machine id; đường khác 404', async () => {
    const r = await fetch(`http://127.0.0.1:${srv.port}/healthz`);
    expect(r.status).toBe(200);
    expect(await r.text()).toBe('ok');
    expect(r.headers.get('x-machine-id')).toBe('m-test');
    expect((await fetch(`http://127.0.0.1:${srv.port}/`)).status).toBe(404);
  });
});

describe('Unit relay · giao thức v3/v4', () => {
  async function playing(ver = 4) {
    const room = await makeRoom(3);
    const [h, a, b] = room.members as [Client, Client, Client];
    await h.t('join');
    await h.t('join');
    h.send({ t: 'lock', on: true, party: [0, 1] }); // b (chỗ 2) chờ
    await new Promise((r) => setTimeout(r, 30));
    return { ...room, h, a, b, ver };
  }
  it('to:"*" khi khoá chỉ tới nhóm; to:"all" tới cả bé chờ', async () => {
    const { h, a, b } = await playing();
    h.send({ t: 'm', d: { k: 'snap' } });
    expect((await a.t('m')).d.k).toBe('snap');
    await b.noMsg('m');
    h.send({ t: 'm', to: 'all', d: { k: 'wait' } });
    expect((await a.t('m')).d.k).toBe('wait');
    expect((await b.t('m')).d.k).toBe('wait');
    h.send({ t: 'm', to: 2, d: { k: 'direct' } });
    expect((await b.t('m')).d.k).toBe('direct');
  });
  it('join khi phòng khoá còn chỗ → joined.locked + party (v4); lock off → mọi người về sảnh', async () => {
    const { code, h, a } = await playing();
    a.send({ t: 'bye' });
    await h.next((m) => m.t === 'leave');
    const late = await connect('3.3.3.3');
    late.send({ t: 'join', code });
    expect(await late.t('joined')).toMatchObject({ seat: 1, locked: true, party: [0] });
    h.send({ t: 'm', d: { k: 'snap' } });
    await late.noMsg('m');
    h.send({ t: 'lock', on: false });
    await new Promise((r) => setTimeout(r, 30));
    h.send({ t: 'm', d: { k: 'lobby' } });
    expect((await late.t('m')).d.k).toBe('lobby');
  });
  it('v3 vẫn được nhận; v3 vào phòng khoá nhận "started", to:"all" không có tác dụng; v5 nhận "ver"', async () => {
    const host = await connect('2.2.2.2', 3);
    host.send({ t: 'create' });
    const created = await host.t('created');
    expect(created.v).toBe(3);
    host.send({ t: 'lock', on: true, party: [0] }); // v3: bỏ qua party
    await new Promise((r) => setTimeout(r, 30));
    const old = await connect('3.3.3.3', 3);
    old.send({ t: 'join', code: created.code });
    expect((await old.t('err')).c).toBe('started');
    const nu = await connect('3.3.3.4', 4);
    nu.send({ t: 'join', code: created.code });
    const j = await nu.t('joined');
    expect(j).toMatchObject({ locked: true, v: 4, party: [0] });
    host.send({ t: 'm', to: 'all', d: { k: 'x' } });
    await nu.noMsg('m');
    const v5 = await connect('3.3.3.6', 5);
    v5.send({ t: 'join', code: created.code });
    expect(await v5.t('joined')).toMatchObject({ locked: true, v: 5, party: [0] }); // v5 vào dạng chờ như v4
    v5.send({ t: 'm', to: 'all', d: { k: 'x' } });
    await nu.t('m'); // to:'all' bật cho v5 (người nhận v4 thấy)
    const future = await connect('3.3.3.5', 8); // 0.9.2b: relay nhận tới v7
    future.send({ t: 'join', code: created.code });
    expect((await future.t('err')).c).toBe('ver');
  });
  it('SOC-2: máy v5 và v6 cùng phòng — tin mới (iAsk/iCard/tPut) tới nguyên vẹn, relay không đọc `d`; 40 tin tPut/tTake trong 10 s không chạm giới hạn tốc độ', async () => {
    const a = await connect('4.4.4.1', 6);
    a.send({ t: 'create' });
    const { code, v } = await a.t('created');
    expect(v).toBe(6); // v6 được nhận
    const b = await connect('4.4.4.2', 5);
    b.send({ t: 'join', code });
    await b.t('joined');
    const item = { id: 'sword_1', rarity: 'rare', lv: 4, lines: [{ s: 'atk', v: 3 }] };
    a.send({ t: 'm', to: 1, d: { k: 'iAsk' } });
    expect((await b.t('m')).d).toEqual({ k: 'iAsk' });
    b.send({ t: 'm', to: 0, d: { k: 'iCard', c: { cls: 'guardian', g: 'm', lv: 3, pw: 10, st: { hp: 1 }, eq: [item] } } });
    expect((await a.t('m')).d.k).toBe('iCard');
    for (let i = 0; i < 20; i++) {
      a.send({ t: 'm', to: 1, d: { k: 'tPut', id: 'R-1', item } });
      a.send({ t: 'm', to: 1, d: { k: 'tTake', id: 'R-1', key: `sword_1:${i}` } });
    }
    await new Promise((r) => setTimeout(r, 100));
    let got = 0;
    for (;;) {
      try {
        await b.next((m) => m.t === 'm', 200);
        got++;
      } catch {
        break;
      }
    }
    expect(got).toBe(40);
  });
  it('v3: host gửi lock không party → nhóm = mọi người đang có mặt (tin "*" vẫn tới đủ)', async () => {
    const host = await connect('2.2.2.2', 3);
    host.send({ t: 'create' });
    const { code } = await host.t('created');
    const g = await connect('2.2.2.3', 3);
    g.send({ t: 'join', code });
    await g.t('joined');
    host.send({ t: 'lock', on: true });
    await new Promise((r) => setTimeout(r, 30));
    host.send({ t: 'm', d: { k: 'snap' } });
    expect((await g.t('m')).d.k).toBe('snap');
  });
});

describe('Unit relay · chủ phòng mới (K-876)', () => {
  it('bé đang chờ (ngoài nhóm) có số ghế nhỏ hơn vẫn không được chọn khi còn bé đang chơi', async () => {
    const { code, members } = await makeRoom(3);
    const [host, b, c] = members as [Client, Client, Client];
    host.send({ t: 'lock', on: true, party: [0, 1, 2] });
    await c.t('lock').catch(() => {});
    b.send({ t: 'bye' });
    await c.t('leave');
    const waiting = await connect('2.2.2.2');
    waiting.send({ t: 'join', code });
    expect(await waiting.t('joined')).toMatchObject({ seat: 1, locked: true });
    host.send({ t: 'bye' });
    expect(await c.t('host')).toMatchObject({ seat: 2 });
  });

  it('không còn bé đang chơi nào nối → bé đang chờ vẫn làm chủ (phòng không đóng)', async () => {
    const { members } = await makeRoom(2);
    const [host, b] = members as [Client, Client];
    host.send({ t: 'lock', on: true, party: [0] });
    host.send({ t: 'bye' });
    expect(await b.t('host')).toMatchObject({ seat: 1 });
  });
});

describe('LAN không đổi', () => {
  let lan: LanServer;
  afterEach(async () => lan?.close());
  it('lan: mã 4 số, list có phòng, /lan/ping 204', async () => {
    lan = await startLanServer({ port: 0, host: '127.0.0.1', dist: '.', listDebounceMs: 5 });
    expect((await fetch(`http://127.0.0.1:${lan.port}/lan/ping`)).status).toBe(204);
    const c = await new Client(lan.port, '1.1.1.1', null, 3).opened();
    clients.push(c);
    c.send({ t: 'create' });
    expect((await c.t('created')).code).toMatch(/^[1-9][0-9]{3}$/);
  });

  it('thẻ phòng: lock.r → thẻ có r/p; máy v4 cũ không gửi r thì thẻ như cũ (không r/p)', async () => {
    lan = await startLanServer({ port: 0, host: '127.0.0.1', dist: '.', listDebounceMs: 5 });
    const host = await new Client(lan.port, '1.1.1.1', null, 4).opened();
    const old = await new Client(lan.port, '2.2.2.2', null, 4).opened();
    clients.push(host, old);
    host.send({ t: 'create' });
    const code = (await host.t('created')).code;
    const watcher = await new Client(lan.port, '3.3.3.3', null, 4).opened();
    clients.push(watcher);
    const card = async (): Promise<Msg | undefined> => {
      await new Promise((r) => setTimeout(r, 60));
      watcher.inbox.length = 0;
      watcher.send({ t: 'list' });
      return (await watcher.t('rooms')).rooms.find((r: Msg) => r.code === code);
    };
    const before = await card();
    expect(before).toMatchObject({ code, n: 1 });
    expect(before?.r).toBeUndefined();
    // máy v4 cũ nối bình thường
    old.send({ t: 'join', code, v: 4 });
    expect((await old.t('joined')).code).toBe(code);
    // khoá KHÔNG kèm r: phòng biến mất như cũ
    host.send({ t: 'lock', on: true });
    expect(await card()).toBeUndefined();
    // mở khoá rồi khoá kèm r → thẻ có r + p
    host.send({ t: 'lock', on: false });
    host.send({ t: 'lock', on: true, r: 'forest' });
    expect(await card()).toMatchObject({ code, n: 2, r: 'forest', p: true });
    // r sai dạng bị bỏ qua
    host.send({ t: 'lock', on: true, r: 'x y<' });
    expect(await card()).toBeUndefined();
  });
});
