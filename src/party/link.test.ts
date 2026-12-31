// Ván chơi chung headless: một host (World chuẩn) + hai client (World phản chiếu) qua relay giả trong bộ nhớ (src/net/fake.ts).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { skillsFor } from '@/domain/character/skills';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { LanSession } from '@/net/session';
import { SeatSummary } from '@/net/protocol';
import { parseAsciiLevel } from '@/sim/level';
import { resolveLevel } from '@/sim/resolveLevel';
import type { HeroInput, SimEvent } from '@/sim/types';
import { World } from '@/sim/world';
import { PartyContext } from './context';
import { ClientLink, HostLink, partyInfoFromSession } from './link';
import { baseOf, seatFromBase, seatFromSummary } from './summary';

const content = getContent();
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};
const CLASSES = ['guardian', 'ranger', 'mage'] as const;
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
const LEVEL = 'gen:forest:link1';
const LV = 10;

function summaryOf(cls: (typeof CLASSES)[number]): SeatSummary {
  const sk = skillsFor(content, cls, LV);
  const gear = referenceHeroGear(content, cls, LV);
  return SeatSummary.parse({
    stats: referenceHeroStats(content, cls, LV),
    weapon: WEAPON[cls],
    shield: cls === 'guardian',
    pet: null,
    skills: Object.fromEntries(Object.entries(sk).map(([k, s]) => [k, { id: s.id, classId: s.classId, name: s.name, key: s.key, unlock: s.unlock, manaCost: s.manaCost, cooldownMs: s.cooldownMs, castMs: s.castMs, behavior: s.behavior, params: s.params, desc: s.desc }])),
    gear: { rangedDamage: gear.rangedDamage, skillCost: gear.skillCost, cdr: gear.cdr, manaRegen: gear.manaRegen, specials: gear.specials },
    potionPct: 0.35,
  });
}

const idle: HeroInput = { mx: 0, my: 0, attack: false, interact: false };

interface Rig {
  net: FakeNetwork;
  sessions: LanSession[];
  host: HostLink;
  clients: ClientLink[];
  hostWorld: World;
  mirrors: World[];
  now: { t: number };
  events: SimEvent[][];
  hostEvents: SimEvent[];
  hist: { t: number; pos: { x: number; y: number }[] }[];
  /** Một bước sim ở host + một khung hình ở mỗi client. */
  tick(opts?: { host?: HeroInput; clients?: (HeroInput | null)[]; revive?: boolean[]; stall?: boolean }): Promise<void>;
}

const ARENA = ['#'.repeat(40), ...Array.from({ length: 14 }, (_, i) => (i === 6 ? '#.....P' + '.'.repeat(26) + '#' : '#' + '.'.repeat(38) + '#')), '#'.repeat(40)];

async function rig(open = false): Promise<Rig> {
  const net = new FakeNetwork();
  const now = { t: 1000 };
  const sums = CLASSES.map(summaryOf);
  const profile = (i: number) => ({ cls: CLASSES[i]!, g: 'm' as const, n: ['Bơ', 'Sữa', 'Kem'][i]!, lv: LV });
  const sessions = CLASSES.map((_, i) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: profile(i), summary: sums[i], pingMs: 1000, graceMs: 20_000 }));
  sessions[0]!.create();
  await flush();
  for (const s of sessions.slice(1)) {
    s.join(sessions[0]!.room.code!);
    await flush();
    s.setReady(true);
    await flush();
  }
  const members = sessions[0]!.room.members;
  expect(members.every((m) => m.sum)).toBe(true); // hồ sơ + tóm tắt của mọi bạn đã tới host
  const mk = () => (open ? parseAsciiLevel('t', 'forest', LV, ARENA) : resolveLevel(content, LEVEL, LV).level);
  const level = mk();
  const start = { level: LEVEL, lv: LV, seed: 'link-seed', seats: sums.map(baseOf) };
  expect(sessions[0]!.start(start)).toBe(true);
  await flush();
  const infos = sessions.map((s) => partyInfoFromSession(s)!);
  expect(infos.every((i) => i && i.start.seed === 'link-seed')).toBe(true);
  const hostSums = infos[0]!.party.map((ls) => sessions[0]!.room.members.find((m) => m.seat === ls)!.sum);
  const hostWorld = new World(level, content, { seed: start.seed, party: hostSums.map((s) => seatFromSummary(s!)) });
  const clock = { now: () => now.t };
  const host = new HostLink(sessions[0]!, infos[0]!, hostSums, clock);
  host.attach(hostWorld);
  const mirrors: World[] = [];
  const clients: ClientLink[] = [];
  for (const i of [1, 2]) {
    const m = new World(mk(), content, { seed: start.seed, party: start.seats.map(seatFromBase) });
    const c = new ClientLink(sessions[i]!, infos[i]!, clock);
    c.attach(m);
    mirrors.push(m);
    clients.push(c);
  }
  await flush();
  const events: SimEvent[][] = [[], []];
  const hostEvents: SimEvent[] = [];
  const hist: Rig['hist'] = [];
  const r: Rig = {
    net,
    sessions,
    host,
    clients,
    hostWorld,
    mirrors,
    now,
    events,
    hostEvents,
    hist,
    async tick(o = {}) {
      now.t += 1000 / 60;
      if (!host.paused && !o.stall) {
        hostWorld.step(host.inputs(o.host ?? idle));
        hostEvents.push(...hostWorld.drainEvents());
        host.afterStep();
        hist.push({ t: hostWorld.time, pos: hostWorld.heroes.map((h) => ({ x: h.pos.x, y: h.pos.y })) });
      }
      if (hostWorld.tick % 3 === 0 || o.stall) await flush();
      clients.forEach((c, i) => {
        events[i]!.push(...c.frame(1000 / 60));
        const inp = o.clients?.[i];
        if (inp !== undefined && inp !== null) c.push(inp, !!o.revive?.[i]);
        else c.push(idle, !!o.revive?.[i]);
      });
    },
  };
  return r;
}

const histAt = (r: Rig, t: number) => {
  const h = r.hist;
  let lo = 0;
  for (let i = 0; i < h.length; i++) if (h[i]!.t <= t) lo = i;
  const a = h[lo]!;
  const b = h[Math.min(lo + 1, h.length - 1)]!;
  const k = b.t > a.t ? (t - a.t) / (b.t - a.t) : 0;
  return a.pos.map((p, i) => ({ x: p.x + (b.pos[i]!.x - p.x) * k, y: p.y + (b.pos[i]!.y - p.y) * k }));
};

describe('chơi chung 3 người · host + 2 client trên relay giả', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('client nhận ảnh đầy đủ, World phản chiếu theo sát host (nội suy trễ ~100 ms) và cạnh lên đánh/tương tác đến đúng một lần', async () => {
    const r = await rig();
    for (let i = 0; i < 20; i++) await r.tick();
    expect(r.clients.every((c) => c.ready)).toBe(true);
    // Client 1 đi sang phải, client 2 đi xuống; host đi trái. Client 1 bấm đánh MỘT lần (cạnh lên).
    let attackSent = false;
    for (let i = 0; i < 240; i++) {
      const c1: HeroInput = { mx: 1, my: 0, attack: !attackSent && i === 60, interact: false };
      if (i === 60) attackSent = true;
      await r.tick({ host: { ...idle, mx: -1 }, clients: [c1, { ...idle, my: 1 }] });
    }
    const h1 = r.hostWorld.heroes[1]!;
    const h2 = r.hostWorld.heroes[2]!;
    expect(h1.pos.x).toBeGreaterThan(r.hostWorld.heroes[0]!.pos.x);
    // đánh: đúng một sự kiện heroAttack của chỗ 1 (host nhận 1 cạnh lên, giữ tới khi sim dùng)
    expect(r.hostEvents.filter((e) => e.type === 'heroAttack' && e.seat === 1).length).toBe(1);
    // World phản chiếu: các bạn khác khớp host tại thời điểm hiển thị (trong 8 px); chính mình bám ảnh mới nhất (trong 60 px).
    r.clients.forEach((c, i) => {
      const m = r.mirrors[i]!;
      const expected = histAt(r, m.time);
      m.heroes.forEach((h, seat) => {
        const tol = seat === i + 1 ? 60 : 8;
        expect(Math.hypot(h.pos.x - expected[seat]!.x, h.pos.y - expected[seat]!.y), `client ${i + 1} thấy chỗ ${seat}`).toBeLessThan(tol);
      });
      expect(m.hero).toBe(m.heroes[i + 1]); // viewSeat = chỗ của mình
      expect(c.state()).toBe('ok');
    });
    // Sự kiện tới client (cho âm thanh/hiệu ứng): thấy cú đánh của chỗ 1 ở cả hai client
    for (const evs of r.events) expect(evs.some((e) => e.type === 'heroAttack' && e.seat === 1)).toBe(true);
    expect(h2.pos.y).toBeGreaterThan(h1.pos.y - 1e3);
    // băng thông thực của host
    const secs = r.hostWorld.time / 1000;
    console.log(`HOST ${Math.round(r.host.stats.bytes / secs / 1024 * 10) / 10} KB/s phát (1 tin '*' → relay nhân 2), max ${r.host.stats.maxBytes} B/tin, ${r.host.stats.snaps} tin, ${r.host.stats.fulls} ảnh đầy đủ`);
    expect(r.host.stats.maxBytes).toBeLessThan(15_000);
    expect(r.host.stats.oversize).toBe(0);
    // Không có bão `need`: ảnh đầy đủ gửi riêng một máy không được làm lỗ hổng số thứ tự ở máy kia.
    for (const c of r.clients) expect(c.stats.resyncs, 'xin ảnh đầy đủ lại quá nhiều').toBeLessThanOrEqual(2);
  });

  it('gói input cũ/trùng bị bỏ; cần thả (gói dừng) thì anh hùng đứng lại; gói im quá 400 ms cũng dừng', async () => {
    const r = await rig(true);
    for (let i = 0; i < 10; i++) await r.tick();
    for (let i = 0; i < 60; i++) await r.tick({ clients: [{ ...idle, mx: 1 }, null] });
    const x1 = r.hostWorld.heroes[1]!.pos.x;
    for (let i = 0; i < 40; i++) await r.tick({ clients: [{ ...idle, mx: 0 }, null] });
    const x2 = r.hostWorld.heroes[1]!.pos.x;
    expect(x2).toBeGreaterThan(x1);
    for (let i = 0; i < 30; i++) await r.tick();
    expect(Math.abs(r.hostWorld.heroes[1]!.pos.x - x2)).toBeLessThan(1);
    // gói giả tick cũ
    const before = r.host.stats.staleDropped;
    r.sessions[1]!.sendApp({ k: 'in', tick: 0, mx: 1, my: 0, f: 0 }, 0);
    await flush();
    expect(r.host.stats.staleDropped).toBe(before + 1);
    // client 1 "im lặng" (không gửi nữa) khi cần đang ở mx=1 → host dừng sau 400 ms
    for (let i = 0; i < 20; i++) await r.tick({ clients: [{ ...idle, mx: 1 }, null] });
    r.sessions[1]!.sendApp({ k: 'in', tick: 99999, mx: 1, my: 0, f: 0 }, 0);
    await flush();
    const xs = r.hostWorld.heroes[1]!.pos.x;
    r.clients[0]!.close(); // thôi gửi
    for (let i = 0; i < 90; i++) await r.tick();
    const moved = r.hostWorld.heroes[1]!.pos.x - xs;
    expect(moved).toBeLessThan(260 * 0.6); // ≤ ~0,4 s đi tiếp rồi dừng
  });

  it('ngã + cứu: client giữ nút cứu (cờ giữ theo mức) cạnh bạn ngã → bạn dậy; Giúp: host kiểm, trả helpOk, client giữ bình tới khi có helpOk', async () => {
    const r = await rig(true);
    for (let i = 0; i < 10; i++) await r.tick();
    const w = r.hostWorld;
    // Gom ba bé lại gần nhau, bé 2 ngã.
    for (const h of w.heroes) {
      h.pos = { x: w.heroes[0]!.pos.x + h.seat * 40, y: w.heroes[0]!.pos.y };
      h.prev = { ...h.pos };
    }
    w.heroes[2]!.hp = 1; // (bảo hiểm "không ai bị một phát" của đội: hạ máu trước rồi mới đánh)
    w.damageHero(1e9, { x: 0, y: 0 }, 0, w.heroes[2]!);
    expect(w.heroes[2]!.state).toBe('down');
    for (let i = 0; i < 30; i++) await r.tick();
    expect(r.mirrors[0]!.heroes[2]!.state).toBe('down'); // client thấy bạn ngã
    // client 1 (chỗ 1) giữ nút cứu 1,5 s+
    for (let i = 0; i < 140; i++) await r.tick({ clients: [{ ...idle }, null], revive: [true, false] });
    expect(w.heroes[2]!.state).not.toBe('down');
    expect(r.hostEvents.some((e) => e.type === 'heroRevived' && e.seat === 2 && e.by === 1)).toBe(true);
    for (let i = 0; i < 30; i++) await r.tick();
    expect(r.mirrors[1]!.heroes[2]!.state).not.toBe('down');
    // Giúp: bé 2 bị thương, chỗ 1 bấm Giúp
    w.heroes[2]!.hp = Math.round(w.heroes[2]!.maxHp * 0.3);
    const hp0 = w.heroes[2]!.hp;
    r.clients[0]!.help(2);
    for (let i = 0; i < 20; i++) await r.tick();
    const ok = r.events[0]!.find((e) => e.type === 'helpOk');
    expect(ok && ok.type === 'helpOk' && ok.from === 1 && ok.to === 2).toBe(true);
    expect(w.heroes[2]!.hp).toBeGreaterThan(hp0);
    expect(w.heroes[2]!.hp - hp0).toBeLessThanOrEqual(Math.round(w.heroes[2]!.maxHp * 0.35) + 1); // healPct = potionPct của người cho (0,35)
    // Giúp lần hai ngay → hồi chiêu → helpNo
    r.clients[0]!.help(2);
    for (let i = 0; i < 20; i++) await r.tick();
    expect(r.events[0]!.some((e) => e.type === 'helpNo' && e.reason === 'cooldown')).toBe(true);
  });

  it('client rớt mạng: host gỡ chỗ (bóng), nối lại bằng chỗ cũ → nhận ảnh đầy đủ và World phản chiếu khớp host', async () => {
    const r = await rig(true);
    for (let i = 0; i < 30; i++) await r.tick({ clients: [{ ...idle, mx: 1 }, null] });
    r.net.all[2]!.drop(); // client 1 (socket thứ 3 trong `all`: 0 = host, 1 = client 1 …)
    await flush();
    // thứ tự `all`: [host, c1, c2]; drop(2) = client 2? kiểm bằng trạng thái phòng
    const away = r.sessions[0]!.room.members.filter((m) => m.away).map((m) => m.seat);
    expect(away.length).toBe(1);
    const lost = away[0]!;
    expect(r.hostWorld.heroes[lost]!.removed).toBe(true);
    for (let i = 0; i < 120; i++) await r.tick();
    const resyncs0 = r.clients[lost - 1]!.stats.resyncs;
    // nối lại tự động (backoff) rồi xin ảnh đầy đủ
    for (let i = 0; i < 12; i++) {
      await vi.advanceTimersByTimeAsync(300);
      await flush();
      await r.tick();
    }
    for (let i = 0; i < 60; i++) await r.tick();
    expect(r.sessions[0]!.room.members.find((m) => m.seat === lost)?.away).toBe(false);
    expect(r.hostWorld.heroes[lost]!.removed).toBe(false);
    expect(r.clients[lost - 1]!.stats.resyncs).toBeGreaterThan(resyncs0);
    const m = r.mirrors[lost - 1]!;
    expect(r.clients[lost - 1]!.state()).toBe('ok');
    const expected = histAt(r, m.time);
    m.heroes.forEach((h, seat) => {
      if (seat === lost) return;
      expect(Math.hypot(h.pos.x - expected[seat]!.x, h.pos.y - expected[seat]!.y)).toBeLessThan(10);
    });
    expect(m.heroes[lost]!.removed).toBe(false);
  });

  it('host rớt mạng: host tạm dừng sim, client hiện 📡 (stalled); host nối lại → chạy tiếp; quá hạn → client nhận "đóng"', async () => {
    const r = await rig();
    for (let i = 0; i < 40; i++) await r.tick();
    const ends: string[] = [];
    r.clients[0]!.onEnd((w) => ends.push(w));
    r.net.all[0]!.drop();
    await flush();
    expect(r.host.paused).toBe(true);
    const t0 = r.hostWorld.tick;
    for (let i = 0; i < 100; i++) await r.tick();
    expect(r.hostWorld.tick).toBe(t0); // host không chạy sim khi mất relay
    expect(r.clients[0]!.state()).toBe('stalled');
    for (let i = 0; i < 12; i++) {
      await vi.advanceTimersByTimeAsync(300);
      await flush();
      await r.tick();
    }
    for (let i = 0; i < 40; i++) await r.tick();
    expect(r.host.paused).toBe(false);
    expect(r.hostWorld.tick).toBeGreaterThan(t0);
    expect(r.clients[0]!.state()).toBe('ok');
    expect(ends).toEqual([]);
    // Host bấm kết thúc → mọi client nhận `end`
    r.host.end('win');
    await flush();
    expect(ends).toEqual(['win']);
  });
});

// ------------------------------------------------------------------------------------------ chuyển quyền chủ phòng

interface CRig {
  net: FakeNetwork;
  sessions: LanSession[];
  ctx: PartyContext[];
  worlds: World[];
  now: { t: number };
  ends: string[][];
  roles: string[][];
  tick(inputs?: (HeroInput | null)[]): Promise<void>;
}

/** Ba máy như MazeScene: mỗi máy một PartyContext + World (host: chuẩn; client: phản chiếu); `attachClients` = false để client chưa có ảnh nào. */
async function ctxRig(attachClients: boolean | number[] = true): Promise<CRig> {
  const net = new FakeNetwork();
  net.hostGraceMs = 2000;
  const now = { t: 1000 };
  const clock = { now: () => now.t };
  const sums = CLASSES.map(summaryOf);
  const profile = (i: number) => ({ cls: CLASSES[i]!, g: 'm' as const, n: ['Bơ', 'Sữa', 'Kem'][i]!, lv: LV });
  const sessions = CLASSES.map((_, i) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: profile(i), summary: sums[i], pingMs: 1000, graceMs: 20_000 }));
  sessions[0]!.create();
  await flush();
  for (const s of sessions.slice(1)) {
    s.join(sessions[0]!.room.code!);
    await flush();
    s.setReady(true);
    await flush();
  }
  const start = { level: LEVEL, lv: LV, seed: 'mig-seed', seats: sums.map(baseOf) };
  expect(sessions[0]!.start(start)).toBe(true);
  await flush();
  const ctx = sessions.map((s) => {
    const info = partyInfoFromSession(s)!;
    return new PartyContext(s, info, info.party.map((ls) => s.room.members.find((m) => m.seat === ls)?.sum), clock);
  });
  const worlds = ctx.map((c, i) => {
    const w = new World(resolveLevel(content, LEVEL, LV).level, content, { seed: start.seed, party: start.seats.map((b, k) => (c.isHost && c.sums[k] ? seatFromSummary(c.sums[k]!) : seatFromBase(b))) });
    if (c.host) c.host.attach(w);
    else if (attachClients === true || (Array.isArray(attachClients) && attachClients.includes(i))) c.client!.attach(w);
    return w;
  });
  await flush();
  const ends: string[][] = [[], [], []];
  const roles: string[][] = [[], [], []];
  ctx.forEach((c, i) => {
    c.onEnd((w) => ends[i]!.push(w));
    c.onRole((r, ok) => roles[i]!.push(`${r}${ok ? '' : '!'}`));
  });
  return {
    net,
    sessions,
    ctx,
    worlds,
    now,
    ends,
    roles,
    async tick(inputs = []) {
      now.t += 1000 / 60;
      ctx.forEach((c, i) => {
        const inp = inputs[i] ?? idle;
        const h = c.host;
        if (h) {
          if (h.paused) return;
          worlds[i]!.step(h.inputs(inp));
          worlds[i]!.drainEvents();
          h.afterStep();
        } else {
          c.client!.frame(1000 / 60);
          c.client!.push(inp, false);
        }
      });
      await flush();
    },
  };
}

describe('chuyển quyền chủ phòng (PartyContext + relay giả)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('host rớt quá ân hạn → client chỗ nhỏ nhất thành host, đội chơi tiếp từ trạng thái gần nhất; host cũ nối lại → làm client', async () => {
    const r = await ctxRig();
    for (let i = 0; i < 90; i++) await r.tick([{ ...idle, mx: 1 }, { ...idle, my: 1 }, null]);
    const hostW = r.worlds[0]!;
    const before = { t: hostW.time, pos: hostW.heroes.map((h) => ({ ...h.pos })), hp: hostW.heroes.map((h) => h.hp) };
    // Host mất Wi-Fi (không nối lại được) → cả đội chờ.
    r.net.down = true;
    r.net.all[0]!.drop();
    await flush();
    for (let i = 0; i < 30; i++) await r.tick();
    expect(r.ctx[0]!.host!.paused).toBe(true);
    expect(r.ctx[1]!.isHost).toBe(false);
    // Quá ân hạn của host (2 s ở test) → relay chọn chỗ 1.
    await vi.advanceTimersByTimeAsync(2100);
    await flush();
    expect(r.sessions[1]!.room.host).toBe(1);
    expect(r.ctx[1]!.isHost).toBe(true);
    expect(r.roles[1]).toEqual(['host']);
    expect(r.ctx[2]!.isHost).toBe(false);
    const nw = r.worlds[1]!;
    // World mới tiếp tục từ ảnh gần nhất (không về đầu màn): thời gian, vị trí, máu như lúc host rớt (trong một ảnh 50 ms).
    expect(nw.time).toBeGreaterThan(before.t - 200);
    nw.heroes.forEach((h, i) => {
      expect(Math.hypot(h.pos.x - before.pos[i]!.x, h.pos.y - before.pos[i]!.y)).toBeLessThan(40);
    });
    expect(nw.heroes[0]!.removed).toBe(true); // host cũ thành bóng (rớt mạng)
    // Đội chơi tiếp: host mới chạy sim, Kem (client) đi sang phải và thấy mình/host mới khớp.
    const t1 = nw.time;
    const x2 = nw.heroes[2]!.pos.x;
    for (let i = 0; i < 120; i++) await r.tick([null, { ...idle, mx: -1 }, { ...idle, mx: 1 }]);
    expect(nw.time).toBeGreaterThan(t1 + 1500);
    expect(nw.heroes[2]!.pos.x).toBeGreaterThan(x2 + 20);
    expect(r.ctx[2]!.link.state()).toBe('ok');
    const m2 = r.worlds[2]!;
    expect(Math.abs(m2.time - nw.time)).toBeLessThan(250);
    expect(Math.hypot(m2.heroes[1]!.pos.x - nw.heroes[1]!.pos.x, m2.heroes[1]!.pos.y - nw.heroes[1]!.pos.y)).toBeLessThan(40);
    expect(r.ends.flat()).toEqual([]);
    // Host cũ có mạng lại → nối lại bằng token chỗ → làm client, nhận ảnh đầy đủ từ host mới.
    r.net.down = false;
    for (let i = 0; i < 12; i++) {
      await vi.advanceTimersByTimeAsync(300);
      await r.tick();
    }
    for (let i = 0; i < 40; i++) await r.tick();
    expect(r.sessions[0]!.room.host).toBe(1);
    expect(r.ctx[0]!.isHost).toBe(false);
    expect(r.roles[0]).toEqual(['client']);
    expect(nw.heroes[0]!.removed).toBe(false);
    const m0 = r.worlds[0]!;
    expect(r.ctx[0]!.link.state()).toBe('ok');
    expect(Math.abs(m0.time - nw.time)).toBeLessThan(250);
    expect(Math.hypot(m0.heroes[2]!.pos.x - nw.heroes[2]!.pos.x, m0.heroes[2]!.pos.y - nw.heroes[2]!.pos.y)).toBeLessThan(40);
    // Host cũ (giờ là client) điều khiển được anh hùng của mình qua host mới.
    const x0 = nw.heroes[0]!.pos.x;
    for (let i = 0; i < 60; i++) await r.tick([{ ...idle, mx: 1 }, null, null]);
    expect(Math.abs(nw.heroes[0]!.pos.x - x0)).toBeGreaterThan(10);
    // Host mới kết thúc màn → mọi máy nhận `end`.
    r.ctx[1]!.host!.end('win');
    await flush();
    expect(r.ends).toEqual([['win'], ['win'], ['win']]);
  });

  it('không máy nào dựng lại được (chưa có ảnh) → cả hai từ chối → relay đóng phòng → cả đội nghỉ', async () => {
    const r = await ctxRig(false);
    for (let i = 0; i < 30; i++) await r.tick();
    r.net.down = true;
    r.net.all[0]!.drop();
    await flush();
    await vi.advanceTimersByTimeAsync(2100);
    await flush();
    expect(r.roles[1]).toEqual(['host!']);
    expect(r.roles[2]).toEqual(['host!']);
    expect(r.ends[1]).toEqual(['closed']);
    expect(r.ends[2]).toEqual(['closed']);
  });

  it('máy được chọn không dựng được (vừa tự nối lại, ảnh có thể cũ) → decline → chỗ kế tiếp lên host, không tua lùi', async () => {
    const r = await ctxRig();
    for (let i = 0; i < 90; i++) await r.tick([null, { ...idle, mx: 1 }, null]);
    // Host mất mạng; ngay sau đó chỗ 1 cũng rớt rồi tự nối lại → xin ảnh đầy đủ mà không ai trả → đang chờ (ảnh đang giữ là ảnh cũ).
    r.net.all[0]!.drop();
    await flush();
    r.net.down = true;
    await vi.advanceTimersByTimeAsync(1); // host thử nối lại thất bại
    r.net.down = false;
    r.ctx[0]!.session.conn.stop(); // host tắt hẳn (không nối lại nữa) — nhưng không gửi bye vì socket đã đứt
    r.net.all[1]!.drop();
    await flush();
    await vi.advanceTimersByTimeAsync(500);
    await flush();
    expect(r.sessions[1]!.connState).toBe('open');
    expect(r.ctx[1]!.client!.canTakeOver).toBe(false);
    await vi.advanceTimersByTimeAsync(2000);
    await flush();
    expect(r.roles[1]).toEqual(['host!']);
    expect(r.roles[2]).toEqual(['host']);
    expect(r.sessions[1]!.room.host).toBe(2);
    expect(r.ctx[1]!.isHost).toBe(false);
    for (let i = 0; i < 60; i++) await r.tick();
    expect(r.ctx[1]!.link.state()).toBe('ok');
    const w2 = r.worlds[2]!;
    expect(Math.hypot(r.worlds[1]!.heroes[2]!.pos.x - w2.heroes[2]!.pos.x, r.worlds[1]!.heroes[2]!.pos.y - w2.heroes[2]!.pos.y)).toBeLessThan(40);
    expect(r.ends.flat()).toEqual([]);
  });

  it('host cũ nối lại trước khi hết ân hạn chủ phòng → vẫn là host, không ai đổi vai', async () => {
    const r = await ctxRig();
    for (let i = 0; i < 30; i++) await r.tick();
    r.net.down = true;
    r.net.all[0]!.drop();
    await flush();
    await vi.advanceTimersByTimeAsync(1000);
    r.net.down = false;
    await vi.advanceTimersByTimeAsync(400); // lần thử ở ~1,2 s, trong ân hạn 2 s
    await flush();
    await vi.advanceTimersByTimeAsync(3000);
    await flush();
    for (let i = 0; i < 30; i++) await r.tick();
    expect(r.sessions.map((s) => s.room.host)).toEqual([0, 0, 0]);
    expect(r.ctx.map((c) => c.isHost)).toEqual([true, false, false]);
    expect(r.roles.flat()).toEqual([]);
    expect(r.ctx[0]!.host!.paused).toBe(false);
  });

  it('chuyển quyền lần 2: host mới cũng rớt → host cũ (đang là client, có ảnh) lên host lại; đội chơi tiếp', async () => {
    const r = await ctxRig();
    for (let i = 0; i < 60; i++) await r.tick();
    r.net.down = true;
    r.net.all[0]!.drop();
    await flush();
    await vi.advanceTimersByTimeAsync(2100);
    await flush();
    expect(r.ctx[1]!.isHost).toBe(true);
    r.net.down = false;
    for (let i = 0; i < 12; i++) {
      await vi.advanceTimersByTimeAsync(300);
      await r.tick();
    }
    for (let i = 0; i < 40; i++) await r.tick();
    expect(r.ctx[0]!.isHost).toBe(false);
    expect(r.ctx[0]!.link.state()).toBe('ok');
    // Host mới (chỗ 1) rớt hẳn → chỗ 0 (nhỏ nhất còn nối) lên host lần nữa.
    r.net.down = true;
    const sock1 = [...r.net.all].reverse().find((x) => x.seat === 1 && x.readyState === 1)!;
    sock1.drop();
    await flush();
    await vi.advanceTimersByTimeAsync(2100);
    await flush();
    expect(r.sessions[0]!.room.host).toBe(0);
    expect(r.ctx[0]!.isHost).toBe(true);
    expect(r.roles[0]).toEqual(['client', 'host']);
    const w0 = r.worlds[0]!;
    const t0 = w0.time;
    const x2 = w0.heroes[2]!.pos.x;
    for (let i = 0; i < 90; i++) await r.tick([null, null, { ...idle, mx: 1 }]);
    expect(w0.time).toBeGreaterThan(t0 + 1000);
    expect(w0.heroes[2]!.pos.x).toBeGreaterThan(x2 + 10);
    expect(w0.heroes[1]!.removed).toBe(true);
    expect(r.ends.flat()).toEqual([]);
  });
});

// ------------------------------------------------------------------------------------------ US-PARTY-18: ẩn trang + Wi-Fi giật

describe('US-PARTY-18 · chủ phòng ẩn trang / đóng băng + Wi-Fi giật', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('chủ phòng ẩn trang: cả đội "chờ chủ phòng" (wait), sim dừng; socket bị cắt lúc nghỉ quá ân hạn chủ phòng vẫn KHÔNG chuyển quyền; quay lại → chạy tiếp đúng chỗ', async () => {
    const r = await ctxRig();
    for (let i = 0; i < 60; i++) await r.tick([{ ...idle, mx: 1 }, null, null]);
    const w0 = r.worlds[0]!;
    const before = { tick: w0.tick, time: w0.time, pos: w0.heroes.map((h) => ({ ...h.pos })) };
    r.sessions[0]!.setPaused(true);
    await flush();
    for (let i = 0; i < 30; i++) await r.tick([{ ...idle, mx: 1 }, null, null]);
    expect(r.ctx[0]!.host!.paused).toBe(true);
    expect(w0.tick).toBe(before.tick); // sim host đứng yên khi ẩn trang
    expect(r.ctx[1]!.link.state()).toBe('wait');
    expect(r.ctx[2]!.link.state()).toBe('wait');
    // iOS cắt socket của trang nền; máy không nối lại được trong lúc đóng băng.
    r.net.down = true;
    r.net.all[0]!.drop();
    await flush();
    await vi.advanceTimersByTimeAsync(5000); // > hostGraceMs 2 s
    await flush();
    expect(r.sessions[1]!.room.host).toBe(0);
    expect(r.roles.flat()).toEqual([]);
    expect(r.ctx[1]!.link.state()).toBe('wait');
    // Quay lại: hiện trang + có mạng → nối lại bằng token, báo hết nghỉ.
    r.net.down = false;
    r.sessions[0]!.setPaused(false);
    for (let i = 0; i < 12; i++) {
      await vi.advanceTimersByTimeAsync(300);
      await r.tick();
    }
    for (let i = 0; i < 40; i++) await r.tick();
    expect(r.sessions[0]!.connState).toBe('open');
    expect(r.ctx.map((c) => c.isHost)).toEqual([true, false, false]);
    expect(r.ctx[0]!.host!.paused).toBe(false);
    expect(r.ctx[1]!.link.state()).toBe('ok');
    expect(r.ctx[2]!.link.state()).toBe('ok');
    expect(w0.tick).toBeGreaterThan(before.tick);
    expect(w0.time).toBeLessThan(before.time + 1500); // không mất/tua tiến độ: chỉ chạy ~52 bước sau khi quay lại
    expect(Math.hypot(w0.heroes[1]!.pos.x - before.pos[1]!.x, w0.heroes[1]!.pos.y - before.pos[1]!.y)).toBeLessThan(40);
    // Client khớp host sau ảnh đầy đủ lúc quay lại.
    for (const i of [1, 2]) expect(Math.abs(r.worlds[i]!.time - w0.time)).toBeLessThan(400);
    expect(r.ends.flat()).toEqual([]);
  });

  it('chủ phòng nghỉ quá thời gian giữ chỗ → relay đóng phòng → cả đội nghỉ (kể cả khi socket chủ phòng vẫn mở)', async () => {
    const r = await ctxRig();
    r.net.graceMs = 6000;
    for (let i = 0; i < 30; i++) await r.tick();
    r.sessions[0]!.setPaused(true);
    await flush();
    await vi.advanceTimersByTimeAsync(5000);
    await flush();
    expect(r.ends.flat()).toEqual([]);
    await vi.advanceTimersByTimeAsync(1500);
    await flush();
    expect(r.ends[1]).toEqual(['closed']);
    expect(r.ends[2]).toEqual(['closed']);
    expect(r.sessions[1]!.room.closeReason).toBe('host');
  });

  it('client nối lại giữa lúc chủ phòng nghỉ: thấy ngay "chờ chủ phòng" (members.p)', async () => {
    const r = await ctxRig();
    for (let i = 0; i < 30; i++) await r.tick();
    r.sessions[0]!.setPaused(true);
    await flush();
    const s2 = [...r.net.all].reverse().find((x) => x.seat === 2 && x.readyState === 1)!;
    s2.drop();
    await flush();
    for (let i = 0; i < 6; i++) await vi.advanceTimersByTimeAsync(300);
    await flush();
    expect(r.sessions[2]!.connState).toBe('open');
    expect(r.ctx[2]!.link.state()).toBe('wait');
  });

  it('không nhân đôi đầu vào: lúc chờ chủ phòng client không gửi gì; cú đánh trước khi nghỉ được dùng đúng một lần, không dồn lại sau khi quay lại', async () => {
    const r = await rig();
    for (let i = 0; i < 30; i++) await r.tick();
    const attacks: number[] = [];
    const orig = r.host.inputs.bind(r.host);
    vi.spyOn(r.host, 'inputs').mockImplementation((l) => {
      const out = orig(l);
      if (out[1]!.attack) attacks.push(r.hostWorld.tick);
      return out;
    });
    await r.tick({ clients: [{ ...idle, attack: true }, null] });
    for (let i = 0; i < 10; i++) await r.tick();
    expect(attacks.length).toBe(1);
    r.sessions[0]!.setPaused(true);
    await flush();
    const in0 = r.host.stats.inputsIn;
    for (let i = 0; i < 60; i++) await r.tick({ clients: [{ ...idle, attack: i % 2 === 0 }, null] });
    expect(r.clients[0]!.state()).toBe('wait');
    expect(r.host.stats.inputsIn).toBe(in0); // không gói nào trong lúc chờ
    r.sessions[0]!.setPaused(false);
    await flush();
    for (let i = 0; i < 30; i++) await r.tick();
    expect(attacks.length).toBe(1);
    expect(r.clients[0]!.state()).toBe('ok');
  });

  it('Wi-Fi treo (socket "chết im", trình duyệt chưa báo close): client tự phát hiện trong ~3,5 nhịp ping, nối lại bằng token, ảnh đầy đủ đè, khớp host', async () => {
    const r = await rig();
    for (let i = 0; i < 40; i++) await r.tick({ clients: [{ ...idle, mx: 1 }, null] });
    const sock = [...r.net.all].reverse().find((x) => x.seat === 1 && x.readyState === 1)!;
    sock.blackhole();
    await flush();
    const conn = r.sessions[1]!.conn;
    for (let i = 0; i < 10 && conn.deadDrops === 0; i++) {
      await vi.advanceTimersByTimeAsync(500);
      await r.tick();
    }
    expect(conn.deadDrops).toBe(1);
    for (let i = 0; i < 8; i++) {
      await vi.advanceTimersByTimeAsync(300);
      await r.tick();
    }
    for (let i = 0; i < 60; i++) await r.tick();
    expect(conn.state).toBe('open');
    expect(r.clients[0]!.state()).toBe('ok');
    expect(r.hostWorld.heroes[1]!.removed).toBe(false);
    const m = r.mirrors[0]!;
    const expected = histAt(r, m.time);
    m.heroes.forEach((h, seat) => expect(Math.hypot(h.pos.x - expected[seat]!.x, h.pos.y - expected[seat]!.y)).toBeLessThan(10));
  });

  it('nối lại mà Wi-Fi treo (mở kết nối không xong): hết 5 s thì bỏ, thử lại; có mạng → vào lại đúng chỗ', async () => {
    const r = await rig();
    for (let i = 0; i < 30; i++) await r.tick();
    r.net.hang = true;
    const s1 = [...r.net.all].reverse().find((x) => x.seat === 1 && x.readyState === 1)!;
    s1.drop();
    await flush();
    await vi.advanceTimersByTimeAsync(12_000);
    expect(r.sessions[1]!.conn.state).toBe('reconnecting');
    expect(r.sessions[1]!.conn.deadDrops).toBeGreaterThanOrEqual(1);
    r.net.hang = false;
    await vi.advanceTimersByTimeAsync(9000);
    for (let i = 0; i < 40; i++) await r.tick();
    expect(r.sessions[1]!.conn.state).toBe('open');
    expect(r.clients[0]!.state()).toBe('ok');
    expect(r.sessions[1]!.room.me).toBe(1);
  });

  it('kick(): trang hiện lại / có mạng lại → bỏ thời gian lùi, nối lại ngay', async () => {
    const r = await rig();
    for (let i = 0; i < 20; i++) await r.tick();
    r.net.down = true;
    const s1 = [...r.net.all].reverse().find((x) => x.seat === 1 && x.readyState === 1)!;
    s1.drop();
    await flush();
    for (let i = 0; i < 4; i++) await vi.advanceTimersByTimeAsync(1000); // lùi tới 3 s
    r.net.down = false;
    r.sessions[1]!.kick();
    await flush();
    expect(r.sessions[1]!.conn.state).toBe('open');
  });
});

describe('US-PARTY-19 emote + Thẻ Đội qua PartyContext', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('emote hiện ở mọi máy trên đầu chỗ của bé gửi; gửi lại trong 2 s bị chặn; hết 2 s thì tắt', async () => {
    const r = await ctxRig();
    expect(r.ctx[1]!.sendEmote(6)).toBe(true);
    await flush();
    for (const c of r.ctx) expect(c.emotes.at(1, r.now.t)?.e).toBe(6);
    expect(r.ctx[0]!.emotes.at(0, r.now.t)).toBeNull();
    // Bấm dồn: máy gửi chặn trong 2 s, không gửi gì lên mạng.
    r.now.t += 500;
    expect(r.ctx[1]!.sendEmote(2)).toBe(false);
    await flush();
    for (const c of r.ctx) expect(c.emotes.at(1, r.now.t)?.e).toBe(6);
    // Máy lạ gửi thẳng qua phiên (bỏ qua giới hạn) → máy nhận vẫn bỏ emote dồn < 1,5 s.
    r.sessions[1]!.emote(3);
    await flush();
    expect(r.ctx[0]!.emotes.at(1, r.now.t)?.e).toBe(6);
    expect(r.ctx[0]!.emotes.dropped).toBe(1);
    r.now.t += 1600;
    expect(r.ctx[0]!.emotes.at(1, r.now.t)).toBeNull();
    expect(r.ctx[1]!.sendEmote(2)).toBe(true);
    await flush();
    expect(r.ctx[2]!.emotes.at(1, r.now.t)?.e).toBe(2);
  });

  it('Thẻ Đội: hồ sơ 3 bé + số liệu đếm theo chỗ từ sự kiện sim', async () => {
    const r = await ctxRig();
    const t = r.ctx[2]!.tally;
    t.note({ type: 'heroRevived', seat: 0, by: 2, hp: 10, x: 0, y: 0 });
    t.note({ type: 'heroRevived', seat: 1, by: -1, hp: 10, x: 0, y: 0 });
    t.note({ type: 'helpOk', from: 1, to: 0, heal: 5 });
    t.note({ type: 'keyTaken', spawnId: 'k', seat: 0 });
    t.note({ type: 'keyTaken', spawnId: 'k2', seat: 0 });
    const card = r.ctx[2]!.teamCard();
    expect(card.heroes.map((h) => [h.cls, h.n, h.revives, h.helps, h.keys])).toEqual([
      [CLASSES[0], 'Bơ', 0, 0, 2],
      [CLASSES[1], 'Sữa', 0, 1, 0],
      [CLASSES[2], 'Kem', 1, 0, 0],
    ]);
    expect(card.totals).toMatchObject({ revives: 1, helps: 1, keys: 2 });
  });

  it('NET-LAG-02 P1-a: host im (mạng kẹt) thì bạn được đoán trước đúng ≤ 100 ms theo vận tốc rồi đứng yên, không trôi tiếp', async () => {
    const r = await rig(true);
    for (let i = 0; i < 30; i++) await r.tick();
    for (let i = 0; i < 60; i++) await r.tick({ host: { ...idle, mx: 1 } }); // host chạy đều sang phải (chưa chạm tường)
    const n = r.hist.length;
    const v = (r.hist[n - 1]!.pos[0]!.x - r.hist[n - 4]!.pos[0]!.x) / 50; // px/ms của host
    expect(v).toBeGreaterThan(0.05);
    const m = r.mirrors[0]!;
    const xs: number[] = [];
    for (let i = 0; i < 60; i++) {
      await r.tick({ stall: true });
      xs.push(m.heroes[0]!.pos.x);
    }
    // sau 1 s kẹt: renderT = ảnh mới nhất + 100 ms → vị trí = host tại ảnh đó + v × 100
    const newestT = m.time - 100;
    const base = histAt(r, newestT)[0]!.x;
    expect(Math.abs(m.heroes[0]!.pos.x - (base + v * 100))).toBeLessThan(2);
    // không đứng hình trước đó: có chuyển động vượt vị trí ảnh cuối
    expect(Math.max(...xs)).toBeLessThanOrEqual(base + v * 100 + 2);
    // dừng hẳn
    const tail = xs.slice(-20);
    expect(Math.max(...tail) - Math.min(...tail)).toBeLessThan(0.01);
  });

  it('NET-LAG-02 P1-a: ảnh về trễ/dồn (jitter giả) → độ trễ nội suy co lên tối đa 200 ms, êm lại thì co về 100 ms', async () => {
    const r = await rig(true);
    const c = r.clients[0]!;
    for (let i = 0; i < 40; i++) await r.tick();
    expect(c.interpMs).toBe(100);
    // mạng giật: host im 300 ms rồi ảnh dồn về, lặp vài lần
    for (let k = 0; k < 4; k++) {
      for (let i = 0; i < 18; i++) await r.tick({ stall: true });
      for (let i = 0; i < 12; i++) await r.tick({ host: { ...idle, mx: 1 } });
    }
    expect(c.interpMs).toBeGreaterThan(100);
    expect(c.interpMs).toBeLessThanOrEqual(200);
    for (let i = 0; i < 1500; i++) await r.tick();
    expect(c.interpMs).toBe(100);
  });

  /** Chèn độ trễ một chiều `ms` (giờ giả của rig) cho mọi tin ứng dụng giữa các máy; trả hàm xả hàng đợi tới hạn. */
  const addLag = (r: Rig, ms: number) => {
    const q: { at: number; fn: () => void }[] = [];
    for (const s of r.sessions) {
      const orig = s.sendApp.bind(s);
      (s as unknown as { sendApp: typeof s.sendApp }).sendApp = (d, to) => {
        q.push({ at: r.now.t + ms, fn: () => void orig(d, to) });
        return true;
      };
    }
    return async () => {
      for (let i = 0; i < q.length; ) {
        if (q[i]!.at <= r.now.t) q.splice(i, 1)[0]!.fn();
        else i++;
      }
      await flush();
    };
  };

  /** Số khung (16,7 ms) từ lúc bấm đi trái tới lúc bé của MÌNH dịch ≥ 3 px trên màn, với độ trễ một chiều 110 ms (RTT 220). */
  const framesToMove = async (predict: boolean) => {
    const r = await rig(true);
    r.clients[0]!.predictSelf = predict;
    const pump = addLag(r, 110);
    for (let i = 0; i < 90; i++) {
      await pump();
      await r.tick();
    }
    const me = r.mirrors[0]!.heroes[1]!;
    const x0 = me.pos.x;
    for (let f = 1; f <= 120; f++) {
      await pump();
      await r.tick({ clients: [{ ...idle, mx: -1 }, null] });
      if (Math.abs(me.pos.x - x0) >= 3) return f;
    }
    return 999;
  };

  it('NET-LAG-02 P1-b: độ trễ từ bấm tới thấy bé đi (RTT giả 220 ms): có tự đoán ≤ 3 khung, không có ≥ 12 khung', async () => {
    const off = await framesToMove(false);
    const on = await framesToMove(true);
    process.stdout.write(`\n[NET-LAG-02 đo] bấm→thấy đi: không đoán ${off} khung (${Math.round(off * 16.7)} ms) · tự đoán ${on} khung (${Math.round(on * 16.7)} ms)\n`);
    expect(off).toBeGreaterThanOrEqual(12);
    expect(on).toBeLessThanOrEqual(3);
  });

  /** S97-13 D10: chạy phải 100 khung rồi thả cần, buff gắn ở HOST, máy khách chỉ biết qua ảnh thật. Trả về quãng còn trượt sau khi thả. */
  const slideAfterStop = async (oneWayMs: number, buff: 'alch' | 'item' | null) => {
    const r = await rig(true);
    r.clients[0]!.predictSelf = true;
    const pump = addLag(r, oneWayMs);
    const step = async (mx: number) => {
      await pump();
      await r.tick({ clients: [{ ...idle, mx }, null] });
    };
    const hh = r.hostWorld.heroes[1]!;
    if (buff === 'alch') hh.addAlchBuff('0:t', 'speed', 0.25, r.hostWorld.time + 1e6, r.hostWorld.time);
    if (buff === 'item') {
      hh.buffLive = true; // vật bổ trợ 👟 nhặt trên map (K-393)
      hh.buffUntil['speed'] = r.hostWorld.time + 1e6;
    }
    for (let i = 0; i < 90; i++) await step(0);
    const me = r.mirrors[0]!.heroes[1]!;
    const x0 = me.pos.x;
    for (let f = 0; f < 100; f++) await step(1);
    const stopAt = me.pos.x;
    const lead = stopAt - r.hostWorld.heroes[1]!.pos.x;
    for (let f = 0; f < 150; f++) await step(0);
    expect(Math.abs(me.pos.x - r.hostWorld.heroes[1]!.pos.x)).toBeLessThan(2);
    return { slide: Math.abs(me.pos.x - stopAt), ran: stopAt - x0, lead };
  };

  it.each([
    [80, 'alch'],
    [220, 'alch'],
    [80, 'item'],
    [220, 'item'],
  ] as const)('S97-13 D10 / K-727: buff Chạy Nhanh ở HOST qua ảnh thật, RTT %i ms, nguồn %s: máy khách đoán đúng tốc độ, không giật khi thả cần', async (rtt, src) => {
    const plain = await slideAfterStop(rtt / 2, null);
    const fast = await slideAfterStop(rtt / 2, src);
    process.stdout.write(`\n[D10 đo] RTT ${rtt} ${src}: không buff trượt ${plain.slide.toFixed(1)} px dẫn ${plain.lead.toFixed(1)} · có buff trượt ${fast.slide.toFixed(1)} px dẫn ${fast.lead.toFixed(1)}\n`);
    expect(fast.ran).toBeGreaterThan(plain.ran * 1.15);
    expect(fast.slide).toBeLessThanOrEqual(plain.slide + 2);
    expect(fast.lead).toBeGreaterThan(0);
  });

  /** K-746: máy KHÁCH dùng Giày Gió (đúng đường `useBoots` của link), chủ phòng áp, khách biết qua ảnh thật. */
  const slideAfterBoots = async (oneWayMs: number, boots: boolean) => {
    const r = await rig(true);
    r.clients[0]!.predictSelf = true;
    r.hostWorld.heroes.forEach((h) => (h.buffLive = true)); // MazeScene bật buffDrops ở mọi màn chơi
    const pump = addLag(r, oneWayMs);
    const step = async (mx: number) => {
      await pump();
      await r.tick({ clients: [{ ...idle, mx }, null] });
    };
    for (let i = 0; i < 90; i++) await step(0);
    const me = r.mirrors[0]!.heroes[1]!;
    const host = r.hostWorld.heroes[1]!;
    expect(me.boots, 'ảnh của chủ phòng cho khách biết nó hiểu Giày Gió').not.toBeNull();
    if (boots) {
      r.clients[0]!.useBoots();
      for (let i = 0; i < 30; i++) await step(0);
      expect(host.runSpeed(1, r.hostWorld.time)).toBeCloseTo(host.speed * 1.15, 6);
      expect(me.runSpeed(1, r.mirrors[0]!.time)).toBeCloseTo(me.speed * 1.15, 6);
    }
    const x0 = me.pos.x;
    for (let i = 0; i < 40; i++) await step(1);
    const lead = me.pos.x - host.pos.x;
    for (let i = 0; i < 30; i++) await step(1);
    const stopAt = me.pos.x;
    for (let i = 0; i < 40; i++) await step(0);
    return { slide: Math.abs(me.pos.x - stopAt), ran: stopAt - x0, lead };
  };

  it.each([80, 220])('K-746: khách dùng Giày Gió, RTT %i ms: chủ phòng áp, khách đoán đúng tốc, trượt ≤ 6 px', async (rtt) => {
    const plain = await slideAfterBoots(rtt / 2, false);
    const fast = await slideAfterBoots(rtt / 2, true);
    process.stdout.write(`\n[K-746 đo] RTT ${rtt}: không giày trượt ${plain.slide.toFixed(1)} px · có giày trượt ${fast.slide.toFixed(1)} px\n`);
    expect(fast.ran).toBeGreaterThan(plain.ran * 1.1);
    expect(fast.slide).toBeLessThanOrEqual(6);
  });

  it('K-753: khách dùng Khiên bong bóng → chủ phòng áp, khách thấy qua ảnh', async () => {
    const r = await rig(true);
    for (let i = 0; i < 10; i++) await r.tick();
    r.clients[0]!.useShield();
    for (let i = 0; i < 30; i++) await r.tick();
    const host = r.hostWorld.heroes[1]!;
    expect(host.gearShield).toBe(Math.round(host.maxHp * 0.3));
    expect(r.mirrors[0]!.heroes[1]!.gearShield).toBe(host.gearShield);
    expect(r.hostWorld.heroes[0]!.gearShield).toBe(0);
  });

  it('NET-LAG-02 P1-b: đi tới tường rồi dừng với RTT 220 ms: không xuyên tường, dẫn trước host khi đang đi, dừng thì khớp host (không trôi)', async () => {
    const r = await rig(true);
    r.clients[0]!.predictSelf = true;
    const pump = addLag(r, 110);
    for (let i = 0; i < 90; i++) {
      await pump();
      await r.tick();
    }
    const me = r.mirrors[0]!.heroes[1]!;
    const host = r.hostWorld.heroes[1]!;
    const minX = 64 + me.radius - 0.01; // ô tường cột 0 (TILE = 64)
    let lead = 0;
    for (let f = 0; f < 240; f++) {
      await pump();
      await r.tick({ clients: [{ ...idle, mx: -1 }, null] });
      expect(me.pos.x).toBeGreaterThanOrEqual(minX);
      lead = Math.max(lead, host.pos.x - me.pos.x);
    }
    expect(lead).toBeGreaterThan(20); // máy khách thấy mình đi trước vị trí host (host trễ cỡ nửa RTT)
    for (let f = 0; f < 150; f++) {
      await pump();
      await r.tick();
    }
    expect(Math.abs(me.pos.x - host.pos.x)).toBeLessThan(2);
    expect(Math.abs(me.pos.y - host.pos.y)).toBeLessThan(2);
  });

  it('NL2-R1: chạy + đánh liên tục với RTT 220 ms: vị trí vẽ của mình không bao giờ lùi quá 2 px theo hướng chạy', async () => {
    const r = await rig(true);
    r.clients[0]!.predictSelf = true;
    const pump = addLag(r, 110);
    for (let i = 0; i < 90; i++) {
      await pump();
      await r.tick();
    }
    const me = r.mirrors[0]!.heroes[1]!;
    let prev = me.pos.x;
    let worst = 0;
    let attacked = 0;
    for (let f = 0; f < 150; f++) {
      await pump();
      await r.tick({ clients: [{ ...idle, mx: 1, attack: f % 25 === 0 }, null] });
      worst = Math.max(worst, prev - me.pos.x);
      prev = me.pos.x;
      if (r.hostWorld.heroes[1]!.state === 'attack') attacked++;
    }
    expect(attacked).toBeGreaterThan(5); // host có vào trạng thái đánh khi đang chạy
    expect(worst).toBeLessThanOrEqual(2);
  });
});

describe('K-839 · gói phím tới trễ khi đang đỡ bạn dậy (giờ mô phỏng)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const FRAME = 1000 / 60;

  /** Ba bé đứng sát, bé 2 ngã. `lag(ms)` = đường gửi phím của máy khách chỗ 1 đứng `ms`, rồi dồn đủ gói, đúng thứ tự. */
  async function fallen() {
    const r = await rig(true);
    for (let i = 0; i < 10; i++) await r.tick();
    const w = r.hostWorld;
    for (const h of w.heroes) {
      h.pos = { x: w.heroes[0]!.pos.x + h.seat * 40, y: w.heroes[0]!.pos.y };
      h.prev = { ...h.pos };
    }
    const kid = w.heroes[2]!;
    kid.hp = 1;
    w.damageHero(1e9, { x: 0, y: 0 }, 0, kid);
    for (let i = 0; i < 30; i++) await r.tick();
    const session = r.sessions[1]!;
    const send = session.sendApp.bind(session);
    const queue: Parameters<typeof send>[] = [];
    let until = 0;
    let drop = 0;
    session.sendApp = (...a: Parameters<typeof send>) => {
      if (a[0].k === 'in' && drop > 0) return drop-- > 0;
      if (r.now.t < until) return queue.push(a) > 0;
      while (queue.length) send(...queue.shift()!);
      return send(...a);
    };
    const lag = (ms: number) => void (until = r.now.t + ms);
    const lose = () => void (drop = 1);
    return { r, w, kid, lag, lose };
  }

  /** Giữ đỡ tới khi bạn dậy (tối đa `max` ms); `at` = làm trễ / mất gói sau 0,5 s. Trả thời gian và lần tiến độ bị tụt. */
  async function hold(f: Awaited<ReturnType<typeof fallen>>, who: 'host' | 'client', at: () => void, max = 8000) {
    let lost = 0;
    let prev = 0;
    for (let n = 0; n * FRAME < max; n++) {
      if (n === 30) at();
      await f.r.tick(who === 'host' ? { host: { ...idle, revive: true }, clients: [{ ...idle }, null] } : { clients: [{ ...idle }, null], revive: [true, false] });
      if (f.kid.state !== 'down') return { ms: Math.round((n + 1) * FRAME), lost: Math.round(lost) };
      lost += Math.max(0, prev - f.kid.reviveMs);
      prev = f.kid.reviveMs;
    }
    return { ms: Infinity, lost: Math.round(lost) };
  }

  it.each([0, 300, 500, 1000, 2000])('máy khách đỡ, gói trễ %i ms: không mất tiến độ đã đỡ', async (gap) => {
    const f = await fallen();
    const out = await hold(f, 'client', () => f.lag(gap));
    console.log(`K839 khách trễ ${gap} ms → dậy sau ${out.ms} ms, mất ${out.lost} ms tiến độ`);
    expect(out.lost).toBe(0);
    expect(out.ms).toBeLessThan(1500 + gap + 200);
  });

  it('máy khách đỡ, mất 1 gói: không mất tiến độ', async () => {
    const f = await fallen();
    const out = await hold(f, 'client', f.lose);
    expect(out.lost).toBe(0);
    expect(out.ms).toBeLessThan(1700);
  });

  it.each([300, 500, 1000, 2000])('chủ phòng đỡ, gói máy khách trễ %i ms: không ảnh hưởng', async (gap) => {
    const f = await fallen();
    const out = await hold(f, 'host', () => f.lag(gap));
    expect(out).toEqual({ ms: expect.any(Number), lost: 0 });
    expect(out.ms).toBeLessThan(1700);
  });

  it('mạng khựng 0,6 s cứ mỗi giây (lỗi Helen gặp): bạn vẫn dậy', async () => {
    const f = await fallen();
    let n = 0;
    let ms = Infinity;
    for (; n * FRAME < 10_000; n++) {
      if (n % 60 === 0) f.lag(600);
      await f.r.tick({ clients: [{ ...idle }, null], revive: [true, false] });
      if (f.kid.state !== 'down') {
        ms = Math.round((n + 1) * FRAME);
        break;
      }
    }
    console.log(`K839 khựng 600 ms mỗi giây → dậy sau ${ms} ms`);
    expect(ms).toBeLessThan(6000);
  });

  it('gói im hẳn khi đang đỡ: tiến độ đứng, bạn KHÔNG tự dậy; quá 3 s thì tính lại từ đầu; cần gạt vẫn dừng sau 400 ms', async () => {
    const f = await fallen();
    for (let i = 0; i < 30; i++) await f.r.tick({ clients: [{ ...idle }, null], revive: [true, false] });
    f.lag(1e9);
    for (let i = 0; i < 60; i++) await f.r.tick({ clients: [{ ...idle, mx: 1 }, null], revive: [true, false] });
    const frozen = f.kid.reviveMs;
    expect(f.kid.state).toBe('down');
    expect(frozen).toBeGreaterThan(0);
    expect(frozen).toBeLessThan(1000); // chỉ cộng trong 400 ms đầu
    for (let i = 0; i < 60; i++) await f.r.tick();
    expect(f.kid.reviveMs).toBe(frozen);
    for (let i = 0; i < 120; i++) await f.r.tick();
    expect(f.kid.state).toBe('down');
    expect(f.kid.reviveMs).toBe(0);
  });

  it('nhả nút trong lúc gói trễ: gói tới thì bỏ tiến độ, bạn không dậy', async () => {
    const f = await fallen();
    for (let i = 0; i < 30; i++) await f.r.tick({ clients: [{ ...idle }, null], revive: [true, false] });
    f.lag(1000);
    for (let i = 0; i < 100; i++) await f.r.tick();
    expect(f.kid.state).toBe('down');
    expect(f.kid.reviveMs).toBe(0);
  });
});
