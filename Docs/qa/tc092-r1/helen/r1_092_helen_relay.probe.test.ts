// Helen · TC-092 R1 · 11-11 (xoay vòng hàng chờ PD-541, mô phỏng 200 ván trên relay thật) + X-11 (tổ 1..6 bé: ai vào ván, ai chờ ⏳; máy v6; bé thứ 7) + 11-2/11-3 (đếm ở tầng relay).
// Relay LOCAL thật (startLanServer, WebSocket thật). CHỈ ĐO, không đổi mã sản phẩm. Chạy: node node_modules/vitest/vitest.mjs run --root <worktree> --config Docs/qa/tc092-r1/helen/vitest.helen.config.ts r1_092_helen_relay --reporter=verbose
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { startLanServer, type LanServer } from '../../../../tools/lan-server.mjs';
import { PROTOCOL_VERSION as V6 } from '../../../../src/net/protocol';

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
const rm = () => [...srv.rooms.values()][0] as { party: Set<number> | null; queue: number[]; members: Map<number, unknown> };
const game = async (all: Client[], host = 0) => {
  all[host]!.send({ t: 'lock', on: true });
  await settle(30);
  const got = [...rm().party!].sort((a, b) => a - b);
  all[host]!.send({ t: 'lock', on: false });
  await settle(30);
  return got;
};

describe('11-11 · xoay vòng hàng chờ', () => {
  it('(a)(b) 6 bé: 3 ván đầu = {0,1,2},{0,3,4},{0,5,1}; 200 ván: mỗi bé thường 80/200, chênh ≤ 1, không chờ > 2 ván liền', async () => {
    const { all } = await room([V7, V7, V7, V7, V7, V7]);
    const games: number[][] = [];
    for (let g = 0; g < 200; g++) games.push(await game(all));
    console.log('R11 3 ván đầu', JSON.stringify(games.slice(0, 3)));
    expect(games.slice(0, 3)).toEqual([[0, 1, 2], [0, 3, 4], [0, 1, 5]]);
    const cnt = [0, 0, 0, 0, 0, 0];
    let maxWait = 0;
    const wait = [0, 0, 0, 0, 0, 0];
    for (const p of games) for (let s = 0; s < 6; s++) { if (p.includes(s)) { cnt[s]!++; wait[s] = 0; } else { wait[s]!++; if (s > 0) maxWait = Math.max(maxWait, wait[s]!); } }
    const normal = cnt.slice(1);
    console.log('R11 số ván mỗi bé', JSON.stringify(cnt), 'chênh lớn nhất', Math.max(...normal) - Math.min(...normal), 'chờ liền dài nhất', maxWait);
    expect(Math.max(...games.map((p) => p.length))).toBeLessThanOrEqual(3);
    expect(cnt[0]).toBe(200);
    for (const c of normal) expect(c).toBe(80);
    expect(Math.max(...normal) - Math.min(...normal)).toBeLessThanOrEqual(1);
    expect(maxWait).toBeLessThanOrEqual(2);
  }, 120_000);
  it('(d) vào giữa chừng xếp cuối hàng; rời bị bỏ; đổi chủ: chủ cũ cuối hàng; tổ ≤ 3: tất cả vào, hàng không đổi', async () => {
    const { code, all } = await room([V7, V7, V7, V7, V7]);
    expect(await game(all)).toEqual([0, 1, 2]);
    const late = await connect(V7);
    late.send({ t: 'join', code, pin: '' });
    const j = await late.t('joined');
    all.push(late);
    expect(j.seat).toBe(5);
    expect(rm().queue.at(-1)).toBe(5);
    all[3]!.send({ t: 'bye' });
    await settle(50);
    expect(rm().queue).not.toContain(3);
    const before = [...rm().queue];
    const pty = await game(all);
    expect(pty).toContain(0);
    expect(pty.length).toBe(3);
    console.log('R11d hàng trước', JSON.stringify(before), 'ván', JSON.stringify(pty), 'hàng sau', JSON.stringify(rm().queue));
    // tổ ≤ 3
    const s3 = await room([V7, V7, V7]);
    const q0 = JSON.stringify([...([...srv.rooms.values()][1] as { queue: number[] }).queue]);
    s3.all[0]!.send({ t: 'lock', on: true });
    await settle(40);
    expect([...([...srv.rooms.values()][1] as { party: Set<number> }).party].sort()).toEqual([0, 1, 2]);
    expect(JSON.stringify([...([...srv.rooms.values()][1] as { queue: number[] }).queue])).toBe(q0);
  });
  it('(d2) chủ phòng rớt mạng giữa ván quá hostGraceMs (còn trong phòng): bé nhỏ nhất làm chủ, chủ cũ xuống CUỐI hàng', async () => {
    await srv.close();
    srv = await startLanServer({ port: 0, host: '127.0.0.1', hostGraceMs: 400 });
    const { all } = await room([V7, V7, V7, V7, V7, V7]);
    all[0]!.send({ t: 'lock', on: true });
    await settle(40);
    const q0 = [...rm().queue];
    all[0]!.ws.close();
    await all[1]!.t('host', 4000);
    const q1 = [...rm().queue];
    console.log('R11d2 hàng trước', JSON.stringify(q0), 'sau đổi chủ', JSON.stringify(q1));
    expect(q1.at(-1)).toBe(0);
    expect(q1).not.toContain(1);
  });
  it('(e) hàng chỉ ở bộ nhớ relay: không tin nào tới máy mang trường queue/hàng', async () => {
    const { all } = await room([V7, V7, V7, V7, V7, V7]);
    for (let g = 0; g < 5; g++) await game(all);
    const dump = JSON.stringify(all.flatMap((c) => c.seen));
    expect(/queue|"hang"|hàng/i.test(dump)).toBe(false);
    console.log('R11e tổng tin nhận', all.reduce((a, c) => a + c.seen.length, 0));
  });
});

describe('X-11 · tổ 1..6 bé + máy v6 + bé thứ 7', () => {
  for (const n of [2, 3, 4, 5, 6]) {
    it(`n = ${n}: ván ${Math.min(n, 3)} bé, ${Math.max(0, n - 3)} bé chờ ⏳, không lỗi`, async () => {
      const { all } = await room(Array.from({ length: n }, () => V7));
      const g = await game(all);
      console.log(`X11 n=${n} vào ván ${JSON.stringify(g)} chờ ${n - g.length}`);
      expect(g.length).toBe(Math.min(n, 3));
      expect(n - g.length).toBe(Math.max(0, n - 3));
      for (const c of all) expect(c.inbox.find((m) => m.t === 'err' || m.t === 'full')).toBeUndefined();
    });
  }
  it('bé thứ 7 bị từ chối (full) kèm thông báo; máy v6 vào phòng 6 khi < 3 bé: khoá ở 3, máy cũ vẫn vào', async () => {
    const six = await room([V7, V7, V7, V7, V7, V7]);
    const x = await connect(V7);
    x.send({ t: 'join', code: six.code, pin: '' });
    const r = await x.next((m) => m.t === 'joined' || m.t === 'err');
    console.log('X11 bé thứ 7 →', JSON.stringify(r));
    expect([r.t, r.c]).toEqual(['err', 'full']);
    const mix = await room([V7, V6]);
    expect(mix.created.max ?? 6).toBeDefined();
    const m3 = await connect(V7);
    m3.send({ t: 'join', code: mix.code, pin: '' });
    const j3 = await m3.t('joined');
    expect(j3.max).toBe(3);
    const m4 = await connect(V7);
    m4.send({ t: 'join', code: mix.code, pin: '' });
    const r4 = await m4.next((m) => m.t === 'joined' || m.t === 'err');
    console.log('X11 phòng có máy v6, bé v7 thứ 4 →', JSON.stringify(r4));
    expect([r4.t, r4.c]).toEqual(['err', 'full']);
  });
});
