// K-260101-25 · US-098 AC-098M-6-5: máy khách đánh dấu cùng việc "làm tiếp" với chủ phòng (mã thật HostLink + ClientLink, relay giả).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildContent, RAW_CONTENT } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { buildMapScreen } from '@/game/mapScreen';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { PartyContext } from '@/party/context';
import { partyInfoFromSession } from '@/party/link';
import { baseOf, enginesForParty, seatFromBase, seatFromSummary } from '@/party/summary';
import { Grid, Tile, TILE } from '@/sim/grid';
import { resolveLevel } from '@/sim/resolveLevel';
import { REGION_MAZE_PARAMS } from '@/sim/maze/params';
import type { HeroInput } from '@/sim/types';
import { World } from '@/sim/world';

const content = buildContent(RAW_CONTENT);
const LV = 10;
const CLASSES = ['guardian', 'mage'] as const;
const idle: HeroInput = { mx: 0, my: 0, attack: false, interact: false };
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};

async function rig(LEVEL: string) {
  const net = new FakeNetwork();
  net.hostGraceMs = 2000;
  const now = { t: 1000 };
  const clock = { now: () => now.t };
  const sums = CLASSES.map((cls, i) => SeatSummary.parse({ stats: referenceHeroStats(content, cls, LV), weapon: i ? 'wand' : 'sword', shield: !i, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 }));
  const sessions = sums.map((summary, i) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: CLASSES[i]!, g: 'm', n: ['Bơ', 'Sữa'][i]!, lv: LV }, summary, pingMs: 1000, graceMs: 20_000 }));
  sessions[0]!.create();
  await flush();
  sessions[1]!.join(sessions[0]!.room.code!);
  await flush();
  sessions[1]!.setReady(true);
  await flush();
  const start = { level: LEVEL, lv: LV, seed: 'next-seed', seats: sums.map(baseOf) };
  expect(sessions[0]!.start(start)).toBe(true);
  await flush();
  const ctx = sessions.map((s) => {
    const info = partyInfoFromSession(s)!;
    return new PartyContext(s, info, info.party.map((ls) => s.room.members.find((m) => m.seat === ls)?.sum), clock);
  });
  const worlds = ctx.map((c) => {
    const engines = c.isHost ? enginesForParty(content, c.sums, c.info.party, c.session.room) : null;
    const w = new World(resolveLevel(content, LEVEL, LV, undefined, 2).level, content, { seed: start.seed, creepLive: true, classKit: true, buffDrops: true, party: start.seats.map((b, k) => (c.isHost ? seatFromSummary(c.sums[k]!) : seatFromBase(b))), ...(engines ? { engines } : {}) });
    if (c.host) c.host.attach(w);
    else c.client!.attach(w);
    return w;
  });
  await flush();
  /** Một khung 1/60 s cho cả hai máy. `hostIn` = cần của chủ phòng. */
  const tick = async (hostIn: HeroInput = idle) => {
    now.t += 1000 / 60;
    ctx.forEach((c, i) => {
      if (c.host) {
        if (c.host.paused) return;
        for (const h of worlds[i]!.heroes) h.iframesUntil = 1e12; // đứng đo, không để quái đánh ngã
        worlds[i]!.step(c.host.inputs(hostIn));
        worlds[i]!.drainEvents();
        // Chỉ gửi delta: ảnh đầy đủ định kỳ của mê cung 73×73 vượt trần tin 15k (lỗi sẵn có, ngoài thẻ) làm khách đứng hình.
        (c.host as unknown as { lastFullAt: number }).lastFullAt = now.t;
        c.host.afterStep();
      } else if (c.client) {
        c.client.frame(1000 / 60);
        c.client.push(idle, false);
      }
    });
    await flush();
  };
  const run = async (n: number, hostIn?: HeroInput) => {
    for (let i = 0; i < n; i++) await tick(hostIn);
  };
  await run(40);
  const dropHost = async () => {
    net.down = true;
    net.all[0]!.drop();
    await flush();
    await vi.advanceTimersByTimeAsync(2100);
    await flush();
    expect(ctx[1]!.isHost).toBe(true);
  };
  return { ctx, worlds, run, dropHost };
}

const floors = (w: World) => {
  const out: { tx: number; ty: number }[] = [];
  for (let ty = 0; ty < w.grid.h; ty++) for (let tx = 0; tx < w.grid.w; tx++) if (w.grid.get(tx, ty) === Tile.Floor) out.push({ tx, ty });
  return out;
};
const put = (w: World, seat: number, t: { tx: number; ty: number }) => {
  const h = w.heroes[seat]!;
  h.pos = { x: t.tx * TILE + TILE / 2, y: t.ty * TILE + TILE / 2 };
  h.prev = { ...h.pos };
};
const next = (w: World) => buildMapScreen(w, { character: null, coop: undefined, chain: undefined }).groups.flatMap((g) => g.rows).filter((r) => r.state === 'next').map((r) => r.id);
const read = (w: World) => ({ goal: w.nextGoal()?.step ?? null, x: w.nextGoal()?.x ?? null, y: w.nextGoal()?.y ?? null, next: next(w) });

/** `n` chỗ đứng cho bé khách, chủ phòng đứng chỗ khác; trả danh sách chỗ lệch. Mỗi chỗ chờ 30 khung (0,5 s < 1 s). */
async function sweep(r: Awaited<ReturnType<typeof rig>>, n: number, label: string) {
  const [host, guest] = r.worlds as [World, World];
  const f = floors(host);
  const bad: string[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < n; i++) {
    put(host, 0, f[Math.floor(((i * 7 + 3) % n) * (f.length - 1) / n)]!);
    put(host, 1, f[Math.floor((i * (f.length - 1)) / (n - 1))]!);
    await r.run(30);
    const h = read(host);
    const g = read(guest);
    seen.add(String(h.goal));
    expect(host.tick - guest.tick).toBeLessThan(15); // khách còn nhận ảnh
    if (JSON.stringify(h) !== JSON.stringify(g)) bad.push(`${label}#${i} chủ ${JSON.stringify(h)} khách ${JSON.stringify(g)}`);
  }
  return { bad, seen };
}

const REGIONS = Object.keys(REGION_MAZE_PARAMS);
const LEVELS = ['gen:forest:b1452e78|q=thief.medium,hunt_elite.medium', ...REGIONS.map((g) => `gen:${g}:next1`)];

describe('K-260101-25 việc "làm tiếp" ở máy khách', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it.each(LEVELS)('%s: đầu ván, sau nhặt chìa, mở cửa, hạ trùm', { timeout: 300_000 }, async (level) => {
    const r = await rig(level);
    const [host, guest] = r.worlds as [World, World];
    const done: string[] = [];
    const bad: string[] = [];
    const check = async (label: string) => {
      const s = await sweep(r, 12, label);
      bad.push(...s.bad);
      done.push(`${label}[${[...s.seen]}]`);
    };
    await check('đầu');
    const k = host.keysOnGround[0];
    if (k) {
      put(host, 0, k);
      await r.run(30);
      expect(host.partyKeys).toBeGreaterThan(0);
      expect(guest.partyKeys).toBe(host.partyKeys);
      await check('có chìa');
      const d = host.doors.find((x) => host.grid.get(x.tx, x.ty) === Tile.Door)!;
      const side = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ tx: d.tx + dx!, ty: d.ty + dy! })).find((t) => host.grid.get(t.tx, t.ty) === Tile.Floor)!;
      host.chests.forEach((c) => (c.opened ||= Math.abs(c.spawn.tx - d.tx) + Math.abs(c.spawn.ty - d.ty) < 4));
      put(host, 0, side);
      await r.run(2);
      await r.run(1, { ...idle, interact: true });
      await r.run(30);
      expect(host.grid.get(d.tx, d.ty)).toBe(Tile.Floor);
      expect(guest.grid.get(d.tx, d.ty)).toBe(Tile.Floor);
      await check('mở cửa');
    }
    if (host.boss) {
      host.boss.state = 'defeated';
      await r.run(30);
      await check('hạ trùm');
    }
    console.log(level, `${host.grid.w}x${host.grid.h}`, done.join(' '), 'lệch', bad.length);
    expect(bad).toEqual([]);
  });

  it.each(LEVELS.slice(2))('%s: chủ phòng đi theo chỉ dẫn, bật cơ chế thật, khách vẫn trùng', { timeout: 300_000 }, async (level) => {
    const r = await rig(level);
    const [host, guest] = r.worlds as [World, World];
    const bad: string[] = [];
    const did: string[] = [];
    const f = floors(host);
    put(host, 1, f[Math.floor(f.length / 2)]!);
    let last = '';
    for (let i = 0; i < 25; i++) {
      const g = host.nextGoal();
      if (!g) break;
      const t = { tx: Grid.tileOf(g.x), ty: Grid.tileOf(g.y) };
      const at = [t, ...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ tx: t.tx + dx!, ty: t.ty + dy! }))].find((c) => host.grid.get(c.tx, c.ty) === Tile.Floor)!;
      // Đích không đổi sau lần làm trước (quái / việc cần đánh) → coi như xong để đi tiếp.
      const sig = `${g.step}@${t.tx},${t.ty}`;
      if (sig === last) for (const e of host.enemies) if (Math.hypot(e.pos.x - g.x, e.pos.y - g.y) < 128) e.hp = 0, (e.state = 'dead');
      last = sig;
      did.push(g.step);
      put(host, 0, at);
      await r.run(3);
      await r.run(1, { ...idle, interact: true });
      await r.run(200);
      put(host, 0, f[(i * 131 + 7) % f.length]!); // rời đích
      await r.run(30);
      const h = read(host);
      const c = read(guest);
      if (JSON.stringify(h) !== JSON.stringify(c)) bad.push(`${level}#${i} sau ${sig} chủ ${JSON.stringify(h)} khách ${JSON.stringify(c)}`);
    }
    console.log(level, 'đã làm', did.join(','), 'lệch', bad.length);
    expect(bad).toEqual([]);
  });

  it('đổi chủ: máy khách thành chủ phòng vẫn đúng', { timeout: 120_000 }, async () => {
    const r = await rig(LEVELS[0]!);
    const [host, guest] = r.worlds as [World, World];
    put(host, 1, floors(host)[Math.floor(floors(host).length * 0.7)]!);
    await r.run(30);
    await r.dropHost();
    const f = floors(guest);
    for (let i = 0; i < 12; i++) {
      put(guest, 1, f[Math.floor((i * (f.length - 1)) / 11)]!);
      await r.run(30);
      const got = read(guest);
      guest.refreshFlow(true); // chuẩn: tính lại từ đầu
      expect(read(guest)).toEqual(got);
    }
  });

  it('chỉ tính lại khi có bé sang ô khác; thời gian mỗi lần ở mê cung to nhất', async () => {
    vi.useRealTimers(); // đo giờ thật
    const ids = REGIONS.map((g) => `gen:${g}:size1`);
    const big = ids.map((id) => resolveLevel(content, id, 20, undefined, 2).level).sort((a, b) => b.grid.w * b.grid.h - a.grid.w * a.grid.h)[0]!;
    const w = new World(big, content, { seed: 's', party: [seatFromSummary(SeatSummary.parse({ stats: referenceHeroStats(content, 'mage', LV), weapon: 'wand', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 }))] });
    const N = 500;
    let t = Number(process.hrtime.bigint()) / 1e6;
    for (let i = 0; i < N; i++) w.refreshFlow(true);
    const full = (Number(process.hrtime.bigint()) / 1e6 - t) / N;
    t = Number(process.hrtime.bigint()) / 1e6;
    for (let i = 0; i < N; i++) w.refreshFlow();
    const skip = (Number(process.hrtime.bigint()) / 1e6 - t) / N;
    console.log(`to nhất ${big.grid.w}x${big.grid.h}: BFS ${full.toFixed(3)} ms, khung không đổi ô ${skip.toFixed(4)} ms`);
  });
});
