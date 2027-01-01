// K-260101-39 C-2 (cuối tệp) + B-1: hai / ba bé cùng tải lại trang giữa ván — quyền chủ phải dừng ở bé đang có ván.
// Relay THẬT (`tools/relay/core.mjs`) chạy trong tiến trình, đồng hồ giả; chủ phòng + máy khách là LanSession / PartyContext / World thật.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import type { WebSocketCtor, WebSocketLike } from '@/net/connection';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { type PartyContext, createPartyContext } from '@/party/context';
import { watchPageLifecycle } from '@/party/lifecycle';
import { baseOf, seatFromBase, seatFromSummary } from '@/party/summary';
import { parseAsciiLevel } from '@/sim/level';
import { resolveLevel } from '@/sim/resolveLevel';
import { World } from '@/sim/world';
import { createRelayCore, type RelayCore } from '../../tools/relay/core.mjs';

const content = getContent();
const ARENA = ['#'.repeat(40), ...Array.from({ length: 14 }, (_, i) => (i === 6 ? '#.....P' + '.'.repeat(26) + '#' : '#' + '.'.repeat(38) + '#')), '#'.repeat(40)];
const sum = SeatSummary.parse({ stats: referenceHeroStats(content, 'mage', 10), weapon: 'wand', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });
const store = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
};
const idle = { mx: 0, my: 0, attack: false, interact: false };

type Fn = (...a: unknown[]) => void;
/** Nối một "WebSocket" phía máy vào relay thật: tin đi hai chiều qua microtask. */
function socketTo(core: RelayCore): WebSocketCtor {
  return class implements WebSocketLike {
    readyState = 0;
    onopen: WebSocketLike['onopen'] = null;
    onmessage: WebSocketLike['onmessage'] = null;
    onclose: WebSocketLike['onclose'] = null;
    onerror: WebSocketLike['onerror'] = null;
    private on: Record<string, Fn> = {};
    private server = {
      readyState: 1,
      ctx: undefined as unknown,
      on: (e: string, fn: Fn) => void (this.on[e] = fn),
      send: (data: string) => queueMicrotask(() => this.onmessage?.({ data })),
      ping: () => queueMicrotask(() => this.on['pong']?.()),
      close: () => this.end(),
      terminate: () => this.end(),
    };
    constructor() {
      queueMicrotask(() => {
        if (this.readyState !== 0) return;
        this.readyState = 1;
        core.accept(this.server);
        this.onopen?.({});
      });
    }
    private end() {
      if (this.server.readyState !== 1) return;
      this.server.readyState = this.readyState = 3;
      queueMicrotask(() => {
        this.on['close']?.();
        this.onclose?.({});
      });
    }
    send(data: string) {
      queueMicrotask(() => this.server.readyState === 1 && this.on['message']?.(data, false));
    }
    // Như WebSocket thật: tin đã `send` trước `close` vẫn tới relay (vd. `decline` rồi vắng mặt).
    close() {
      this.readyState = 2;
      queueMicrotask(() => this.end());
    }
    /** Đứt mạng / trang chết: relay biết, máy không còn nghe gì. */
    drop() {
      this.onclose = this.onmessage = null;
      this.close();
    }
  };
}

let core: RelayCore;
beforeEach(() => {
  vi.useFakeTimers();
  core = createRelayCore({});
});
afterEach(() => {
  core.close();
  vi.useRealTimers();
});

interface Room {
  host: number;
  members: Map<number, unknown>;
}
const room = () => [...core.rooms.values()][0] as Room & { hostSeat: number };

/** `old` = app 0.9.6: không tự nhường chủ, tải lại thì báo tạm nghỉ (chưa phân biệt `pagehide`). */
function page(storage: ReturnType<typeof store>, i: number, old = false) {
  const s = new LanSession({ url: 'ws://x/lan', WebSocketCtor: socketTo(core), hero: { cls: 'mage', g: 'm', n: ['Bơ', 'Sữa', 'Kem'][i]!, lv: 10 }, summary: sum, storage, now: () => Date.now(), wallNow: () => Date.now(), pingMs: 1000 });
  if (old) (s as unknown as { handOver: () => void }).handOver = () => {};
  const doc = new EventTarget();
  const win = new EventTarget();
  const st = { hidden: false };
  const off = old ? () => {} : watchPageLifecycle(s, doc as never, win as never, () => st.hidden);
  const p = {
    s,
    ctx: null as PartyContext | null,
    w: null as World | null,
    unload() {
      if (old) s.setPaused(true);
      else {
        win.dispatchEvent(Object.assign(new Event('pagehide'), { persisted: false }));
        st.hidden = true;
        doc.dispatchEvent(new Event('visibilitychange'));
      }
      const conn = s.conn as unknown as { ws: { drop(): void } | null };
      const ws = conn.ws;
      off();
      // Tin cuối (pause) đi trước khi socket đứt.
      conn.ws = null;
      s.conn.stop();
      queueMicrotask(() => ws?.drop());
    },
  };
  return p;
}
type Page = ReturnType<typeof page>;

let pages: (Page | null)[];
let stores: ReturnType<typeof store>[];
let olds: boolean[];

/** Bài C-2 cần mê cung có quái; bài B-1 dùng sân trống. */
let maze = false;
/** Vào ván khi đã nhận lệnh Bắt đầu (như màn hình thật). */
function enter() {
  for (const p of pages) {
    if (!p || p.ctx || p.s.room.phase !== 'started' || !p.s.room.startInfo) continue;
    const ctx = createPartyContext(p.s)!;
    const level = maze ? resolveLevel(content, 'gen:forest:mid1', 10, undefined, 3).level : parseAsciiLevel('t', 'forest', 10, ARENA);
    const seats = ctx.info.start.seats;
    const w = new World(level, content, { seed: ctx.info.start.seed, party: ctx.isHost ? ctx.sums.map((x) => seatFromSummary(x!)) : seats.map(seatFromBase) });
    if (ctx.host) ctx.host.attach(w);
    else ctx.client!.attach(w);
    p.ctx = ctx;
    p.w = w;
  }
}
async function run(ms: number) {
  for (let t = 0; t < ms; t += 100) {
    await vi.advanceTimersByTimeAsync(100);
    enter();
    for (const p of pages) {
      const c = p?.ctx;
      if (!c || p!.s.connState !== 'open') continue;
      if (c.host) {
        if (c.host.paused || !c.host.attached) continue;
        const w = c.host.attached;
        for (let i = 0; i < 6; i++) {
          w.step(c.host.inputs(idle));
          w.drainEvents();
          c.host.afterStep();
        }
      } else {
        c.client!.frame(100);
        c.client!.push(idle, false);
      }
    }
  }
}

async function playing(old: number[] = []) {
  stores = [store(), store(), store()];
  olds = [0, 1, 2].map((i) => old.includes(i));
  pages = stores.map((st, i) => page(st, i, olds[i]));
  pages[0]!.s.create();
  await vi.advanceTimersByTimeAsync(10);
  for (const p of pages.slice(1)) {
    p!.s.join(pages[0]!.s.room.code!);
    await vi.advanceTimersByTimeAsync(10);
  }
  expect(pages[0]!.s.start({ level: 'gen:forest:mid1', lv: 10, seed: 'pp', seats: pages.map(() => baseOf(sum)) })).toBe(true);
  await run(1000);
  expect(pages.every((p) => p!.ctx)).toBe(true);
}

/** Lịch tải lại: [bé, đóng trang ở giây thứ mấy]. Trang mới lên sau `load` giây rồi bấm «Về đội». */
async function reloads(plan: [number, number][], load = 1) {
  const ev = plan.flatMap(([i, at]) => [
    { t: at * 1000, i, up: false },
    { t: (at + load) * 1000, i, up: true },
  ]);
  ev.sort((a, b) => a.t - b.t);
  let now = 0;
  for (const e of ev) {
    await run(e.t - now);
    now = e.t;
    if (!e.up) {
      pages[e.i]?.unload();
      pages[e.i] = null;
    } else {
      pages[e.i] = page(stores[e.i]!, e.i, olds[e.i]);
      pages[e.i]!.s.rejoinSaved();
    }
  }
}

/** Quyền chủ đứng yên ở một bé có ván, cả ba vào ván, ván chạy. */
async function settlesOn(seat: number) {
  await run(60_000);
  const hosts = new Set<number>();
  for (let i = 0; i < 24; i++) {
    await run(5000);
    hosts.add(room()?.hostSeat ?? -1);
  }
  expect([...hosts]).toEqual([seat]);
  for (const p of pages) expect(p!.s.room).toMatchObject({ phase: 'started', host: seat });
  expect(pages.every((p) => p!.ctx)).toBe(true);
  const h = pages[seat]!.ctx!;
  expect(h.isHost).toBe(true);
  expect(h.host!.paused).toBe(false);
  const tick = h.host!.attached!.tick;
  await run(1000);
  expect(h.host!.attached!.tick).toBeGreaterThan(tick);
  for (const p of pages) if (p!.ctx!.client) expect(p!.ctx!.client.state()).toBe('ok');
}

describe('hai bé cùng tải lại, bé thứ ba còn ván', () => {
  for (const d of [0, 1, 5, 14, 16])
    for (const [ten, a, b] of [
      ['chủ trước', 0, 1],
      ['khách trước', 1, 0],
    ] as const)
      // Khách tải lại trước và đã vào lại (có ván) rồi chủ mới tải lại thì chính khách đó là bé còn ván, chỗ nhỏ nhất.
      it(`lệch ${d} s, ${ten}: chủ dừng ở bé còn ván`, { timeout: 120_000 }, async () => {
        await playing();
        await reloads([
          [a, 0],
          [b, d],
        ]);
        await settlesOn(a === 1 && d > 1 ? 1 : 2);
      });

  it('trang mới lên chậm (10 s), cùng lúc', { timeout: 120_000 }, async () => {
    await playing();
    await reloads(
      [
        [0, 0],
        [1, 0],
      ],
      10,
    );
    await settlesOn(2);
  });

  it('bé thứ ba dùng app 0.9.6 còn ván: chủ dừng ở bé đó', { timeout: 120_000 }, async () => {
    await playing([2]);
    await reloads([
      [0, 0],
      [1, 0],
    ]);
    await settlesOn(2);
  });
});

describe('ba bé cùng tải lại (không ai còn ván)', () => {
  for (const [d1, d2] of [
    [0, 0],
    [1, 5],
    [5, 10],
  ] as const)
    it(`lệch ${d1} s / ${d2} s: đội nghỉ, không treo, không ai còn chỗ lưu`, { timeout: 120_000 }, async () => {
      await playing();
      await reloads([
        [0, 0],
        [1, d1],
        [2, d2],
      ]);
      await run(90_000);
      expect(core.rooms.size).toBe(0);
      for (const [i, p] of pages.entries()) {
        expect(p!.s.room.phase).not.toBe('started');
        expect(p!.s.room.phase).not.toBe('connecting');
        expect(stores[i]!.getItem('mca.lan.seat.v1') ?? p!.s.saved()).toBeNull();
      }
    });
});

// C-2: ảnh đầy đủ riêng cho MỘT máy (`need`) xen giữa hai ảnh phát sóng không được làm máy nào mất tin "hết trạng thái".
const FAR = 1e9;
const TIMED: [string, (w: World) => void, (w: World) => void, (w: World) => boolean][] = [
  ['ẩn thân', (w) => (w.heroes[0]!.stealthUntil = FAR), (w) => (w.heroes[0]!.stealthUntil = 0), (w) => w.heroes[0]!.stealthUntil > 0],
  ['bóng', (w) => (w.heroes[0]!.shadowUntil = FAR), (w) => (w.heroes[0]!.shadowUntil = 0), (w) => w.heroes[0]!.shadowUntil > 0],
  ['buff Dược Sĩ', (w) => (w.heroes[0]!.alchBuff = [{ src: 'a', kind: 'damage', amt: 0.1, until: FAR }]), (w) => (w.heroes[0]!.alchBuff = []), (w) => w.heroes[0]!.alchBuff.some((b) => b.until > 0)],
  ['độc trên quái', (w) => ((w.enemies[0]!.poisonStacks = 1), (w.enemies[0]!.poisonUntil = FAR)), (w) => ((w.enemies[0]!.poisonStacks = 0), (w.enemies[0]!.poisonUntil = 0)), (w) => w.enemies[0]!.poisonUntil > 0],
  ['chậm trên quái', (w) => (w.enemies[0]!.slowUntil = FAR), (w) => (w.enemies[0]!.slowUntil = 0), (w) => w.enemies[0]!.slowUntil > 0],
];

describe('ảnh đầy đủ riêng không làm mất tin "hết trạng thái"', () => {
  beforeEach(() => void (maze = true));
  afterEach(() => void (maze = false));
  const need = async () => {
    pages[1]!.s.sendApp({ k: 'need' }, 0);
    await vi.advanceTimersByTimeAsync(0);
  };

  for (const [ten, on, off, has] of TIMED) {
    it(`${ten}: đã phát sóng rồi hết, một máy xin ảnh đúng lúc đó → cả hai máy khách đều thấy hết`, async () => {
      await playing();
      const host = pages[0]!.w!;
      on(host);
      await run(500);
      expect([has(pages[1]!.w!), has(pages[2]!.w!)]).toEqual([true, true]);
      off(host);
      await need();
      await run(500);
      expect([has(pages[1]!.w!), has(pages[2]!.w!)]).toEqual([false, false]);
    });

    it(`${ten}: máy xin thấy trạng thái trước lần phát sóng, rồi hết ngay → máy đó vẫn nhận tin hết`, async () => {
      await playing();
      const host = pages[0]!.w!;
      on(host);
      await need();
      off(host);
      await run(500);
      expect([has(pages[1]!.w!), has(pages[2]!.w!)]).toEqual([false, false]);
    });
  }
});
