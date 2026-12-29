// 0.9.2b (K-251229-353) · Relay: tổ 6 bé (US-092-11, PD-538/540). Relay LOCAL (startLanServer, WebSocket thật), không Fly.
// AC-092-11-1..4, 11-6, 11-7 (phía relay) + tương thích v6 ↔ v7 + rớt mạng 5 giây (PD-529).
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { startLanServer, type LanServer } from '../lan-server.mjs';
import { PROTOCOL_VERSION as V6 } from '../../src/net/protocol';

type Msg = Record<string, any>;
const V7 = 7;

class Client {
  ws: WebSocket;
  inbox: Msg[] = [];
  seen: Msg[] = [];
  private waiters: (() => void)[] = [];
  constructor(port: number, readonly ver: number) {
    this.ws = new WebSocket(`ws://127.0.0.1:${port}/lan`);
    this.ws.addEventListener('message', (e) => {
      const m = JSON.parse(String(e.data));
      this.inbox.push(m);
      this.seen.push(m);
      this.waiters.splice(0).forEach((w) => w());
    });
  }
  open() {
    return new Promise<this>((ok, fail) => {
      this.ws.addEventListener('open', () => ok(this), { once: true });
      this.ws.addEventListener('error', () => fail(new Error('ws error')), { once: true });
    });
  }
  send(m: Msg) {
    const v = (m.t === 'create' || m.t === 'join' || m.t === 'rejoin' || (m.t === 'list' && this.ver >= V7)) && !('v' in m) ? { ...m, v: this.ver } : m;
    this.ws.send(JSON.stringify(v));
  }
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
  appMsg(k: string, ms?: number) {
    return this.next((m) => m.t === 'm' && m.d?.k === k, ms);
  }
  async noApp(k: string, ms = 150) {
    await new Promise((r) => setTimeout(r, ms));
    expect(this.inbox.find((m) => m.t === 'm' && m.d?.k === k)).toBeUndefined();
  }
}

let srv: LanServer;
const clients: Client[] = [];
const connect = async (ver: number) => {
  const c = await new Client(srv.port, ver).open();
  clients.push(c);
  return c;
};
/** Phòng do máy đầu tạo (xin 6 nếu `max6`) rồi các máy còn lại vào theo `vers`. */
async function room(vers: number[], max6 = true) {
  const host = await connect(vers[0]!);
  host.send({ t: 'create', ...(max6 ? { max: 6 } : {}) });
  const created = await host.t('created');
  const all = [host];
  for (const v of vers.slice(1)) {
    const c = await connect(v);
    c.send({ t: 'join', code: created.code, pin: '' });
    await c.t('joined');
    all.push(c);
  }
  return { code: created.code as string, created, all };
}
const roomOf = (i = 0) => [...srv.rooms.values()][i] as { party: Set<number> | null };
const settle = (ms = 80) => new Promise((r) => setTimeout(r, ms));

beforeEach(async () => {
  srv = await startLanServer({ port: 0, host: '127.0.0.1' });
});
afterEach(async () => {
  for (const c of clients.splice(0)) c.ws.close();
  await srv.close();
});

describe('Relay tổ 6 · sức chứa theo phòng (AC-092-11-1/2)', () => {
  it('máy v6 (cờ party6 tắt) tạo phòng: max 3, bé thứ 4 bị `full` (y như 0.9.1)', async () => {
    const { code, created, all } = await room([V6, V6, V6]);
    expect(created.max).toBe(3);
    const d = await connect(V6);
    d.send({ t: 'join', code });
    expect((await d.t('err')).c).toBe('full');
    expect(all).toHaveLength(3);
  });
  it('máy v7 không xin `max` → vẫn 3; máy v6 gửi `max: 6` → bỏ qua, vẫn 3', async () => {
    expect((await room([V7], false)).created.max).toBe(3);
    const h = await connect(V6);
    h.send({ t: 'create', max: 6 });
    expect((await h.t('created')).max).toBe(3);
  });
  it('chủ phòng v7 xin 6, mọi máy v7: nhận 6 bé, bé thứ 7 bị `full`', async () => {
    const { code, created, all } = await room([V7, V7, V7, V7, V7, V7]);
    expect(created.max).toBe(6);
    expect(all).toHaveLength(6);
    const seven = await connect(V7);
    seven.send({ t: 'join', code, pin: '' });
    expect((await seven.t('err')).c).toBe('full');
    const j = all[5]!.seen.find((m) => m.t === 'joined')!;
    expect(j.seat).toBe(5);
    expect(j.max).toBe(6);
    expect(j.members).toHaveLength(6);
  });
});

describe('Relay tổ 6 · máy cũ vào được, phòng khoá ở 3 (AC-092-11-3/4)', () => {
  it('máy v6 vào phòng 6 (đang < 3 bé): vào được như cũ, phòng khoá ở 3, bé v7 thứ 4 bị `full`', async () => {
    const { code, all } = await room([V7, V7]);
    const old = await connect(V6);
    old.send({ t: 'join', code });
    const j = await old.t('joined');
    expect(j.max).toBe(3);
    expect(j.seat).toBe(2);
    const v7 = await connect(V7);
    v7.send({ t: 'join', code, pin: '' });
    expect((await v7.t('err')).c).toBe('full');
    await all[0]!.t('join');
  });
  it('máy v6 vào khi đã có ghế ≥ 3 → `full` (máy cũ không bao giờ thấy ghế 3–5)', async () => {
    const { code } = await room([V7, V7, V7, V7]);
    const old = await connect(V6);
    old.send({ t: 'join', code });
    expect((await old.t('err')).c).toBe('full');
  });
  it('máy cũ không nhận tin nào mang ghế ≥ 3', async () => {
    const { code, all } = await room([V7, V7]);
    const old = await connect(V6);
    old.send({ t: 'join', code });
    await old.t('joined');
    const extra = await connect(V7);
    extra.send({ t: 'join', code, pin: '' });
    await extra.t('err');
    all[1]!.send({ t: 'm', to: 'all', d: { k: 'ping', ms: 5 } });
    await old.appMsg('ping');
    for (const m of old.seen) {
      for (const s of [m.seat, m.from, ...(m.members ?? []).map((x: Msg) => x.seat), ...(m.party ?? [])]) if (typeof s === 'number') expect(s).toBeLessThan(3);
    }
  });
  it('máy cũ (v6) rời → phòng 6 mở lại (mọi máy còn lại v7)', async () => {
    const { code, all } = await room([V7, V7]);
    const old = await connect(V6);
    old.send({ t: 'join', code });
    await old.t('joined');
    old.send({ t: 'bye' });
    await all[0]!.t('leave');
    const again = await connect(V7);
    again.send({ t: 'join', code, pin: '' });
    expect((await again.t('joined')).max).toBe(6);
  });
  it('relay nhận cả v3..v7 (R5): tạo được phòng; v8 bị `ver`', async () => {
    for (const v of [3, 4, 5, 6, 7]) {
      const c = await connect(v);
      c.send({ t: 'create' });
      expect((await c.t('created')).v).toBe(v);
      c.ws.close();
    }
    const c8 = await connect(8);
    c8.send({ t: 'create' });
    expect((await c8.t('err')).c).toBe('ver');
  });
  it('máy v6 ↔ v7 cùng phòng nhắn qua lại (theo ghế và to:all)', async () => {
    const { all } = await room([V7, V6]);
    all[0]!.send({ t: 'm', to: 1, d: { k: 'emote', e: 1 } });
    expect((await all[1]!.appMsg('emote')).from).toBe(0);
    all[1]!.send({ t: 'm', to: 'all', d: { k: 'ping', ms: 9 } });
    expect((await all[0]!.appMsg('ping')).from).toBe(1);
  });
});

describe('Relay tổ 6 · danh sách phòng', () => {
  it('máy cũ (list không `v`) thấy n ≤ 3, max 3, đầy; máy v7 thấy n = 6, max 6', async () => {
    await room([V7, V7, V7, V7, V7, V7]);
    const oldW = await connect(V6);
    oldW.send({ t: 'list' });
    expect((await oldW.t('rooms')).rooms[0]).toMatchObject({ n: 3, max: 3, full: true });
    const newW = await connect(V7);
    newW.send({ t: 'list' });
    expect((await newW.t('rooms')).rooms[0]).toMatchObject({ n: 6, max: 6, full: true });
  });
});

describe('Relay tổ 6 · ván chiến đấu ≤ 3, bé thừa chờ ⏳ (PD-538 đường A, AC-092-11-6/7)', () => {
  it('khoá với party 6 chỗ → chỉ 3 bé trong ván; snap `*` không tới bé chờ, `all` tới cả 6', async () => {
    const { all } = await room([V7, V7, V7, V7, V7, V7]);
    all[0]!.send({ t: 'lock', on: true, party: [0, 1, 2, 3, 4, 5] });
    await settle();
    expect([...roomOf().party!]).toEqual([0, 1, 2]);
    all[0]!.send({ t: 'm', to: '*', d: { k: 'snap', n: 1, d: {} } });
    await all[1]!.appMsg('snap');
    await all[2]!.appMsg('snap');
    for (const w of [3, 4, 5]) await all[w]!.noApp('snap');
    all[0]!.send({ t: 'm', to: 'all', d: { k: 'pick', r: 'forest' } });
    for (let i = 1; i < 6; i++) await all[i]!.appMsg('pick');
  });
  it('chủ phòng (chỗ 1 sau khi chỗ 0 rời) luôn trong party; party dư bị cắt còn 3', async () => {
    const { all } = await room([V7, V7, V7, V7, V7]);
    all[0]!.send({ t: 'bye' });
    await all[1]!.t('host');
    all[1]!.send({ t: 'lock', on: true, party: [4, 3, 2, 1, 0] });
    await settle();
    const p = roomOf().party!;
    expect(p.size).toBe(3);
    expect(p.has(1)).toBe(true);
    expect(p.has(0)).toBe(false);
  });
  it('lock không gửi party (6 bé) → mặc định cũng chỉ 3; phòng ≤ 3 giữ y như cũ', async () => {
    const six = await room([V7, V7, V7, V7, V7, V7]);
    six.all[0]!.send({ t: 'lock', on: true });
    await settle();
    expect(roomOf(0).party!.size).toBe(3);
    const three = await room([V6, V6, V6]);
    three.all[0]!.send({ t: 'lock', on: true });
    await settle();
    expect([...roomOf(1).party!]).toEqual([0, 1, 2]);
  });
  it('xoay vòng hàng chờ (PD-541): 3 ván đầu {0,1,2}, {0,3,4}, {0,5,1}; bé rời bỏ khỏi hàng; đổi chủ phòng chủ cũ xuống cuối', async () => {
    const { all } = await room([V7, V7, V7, V7, V7, V7]);
    const game = async (host: number, party?: number[]) => {
      all[host]!.send({ t: 'lock', on: true, ...(party ? { party } : {}) });
      await settle();
      const got = [...roomOf().party!].sort((a, b) => a - b);
      all[host]!.send({ t: 'lock', on: false });
      await settle();
      return got;
    };
    expect(await game(0)).toEqual([0, 1, 2]);
    expect(await game(0)).toEqual([0, 3, 4]);
    expect(await game(0, [0, 1, 2, 3, 4, 5])).toEqual([0, 1, 5]);
    all[2]!.send({ t: 'bye' });
    await settle();
    expect(await game(0)).toEqual([0, 3, 4]); // hàng sau 3 ván: 2,3,4,5,1 − 2 rời = 3,4,5,1
    all[0]!.send({ t: 'bye' });
    await all[1]!.t('host');
    expect(await game(1)).toEqual([1, 3, 5]); // hàng 5,1,3,4; chủ 0 rời, bé 1 lên chủ (ra khỏi hàng) → 5,3,4: lấy 5 và 3
  });
  it('bé vào phòng đang chơi (ghế 4) ở dạng chờ: joined.party = 3 bé trong ván', async () => {
    const { code, all } = await room([V7, V7, V7, V7]);
    all[0]!.send({ t: 'lock', on: true, party: [0, 1, 2] });
    await settle();
    const late = await connect(V7);
    late.send({ t: 'join', code, pin: '' });
    const j = await late.t('joined');
    expect(j.locked).toBe(true);
    expect(j.party).toEqual([0, 1, 2]);
    expect(j.seat).toBe(4);
  });
});

describe('Relay tổ 6 · rớt mạng 5 giây (PD-529)', () => {
  it('bé ghế 4 rớt 5 s: giữ chỗ, bạn nhận `away` (không `leave`); nối lại đúng ghế, phòng vẫn 6', async () => {
    const { code, all } = await room([V7, V7, V7, V7, V7, V7]);
    const token = all[4]!.seen.find((m) => m.t === 'joined')!.token;
    all[4]!.ws.close();
    expect((await all[0]!.next((m) => m.t === 'away' && m.seat === 4 && m.on === true)).seat).toBe(4);
    await new Promise((r) => setTimeout(r, 5100));
    expect(all[0]!.inbox.find((m) => m.t === 'leave')).toBeUndefined();
    const back = await connect(V7);
    back.send({ t: 'rejoin', code, seat: 4, token });
    const j = await back.t('joined');
    expect(j.seat).toBe(4);
    expect(j.max).toBe(6);
    expect(j.members).toHaveLength(6);
    await all[0]!.next((m) => m.t === 'away' && m.seat === 4 && m.on === false);
  }, 20_000);
});
