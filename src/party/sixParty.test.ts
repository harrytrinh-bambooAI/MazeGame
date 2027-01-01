// TECH-101 T4 (K-260101-64): ván 4, 5, 6 bé bằng bot qua chủ phòng + khách trên relay giả. AC-101-2-1, 7-1 (đo cỡ tin).
// Mặc định 1 phút trò chơi mỗi lượt; chạy tới hết màn: `SIX_TICKS=54000` (Đầm cần ~10 phút máy rảnh). `SIX_LOG=1` in tin lớn nhất và giờ mỗi bước.
import { createHash } from 'node:crypto';
import { loadavg } from 'node:os';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { MAX_WIRE_BYTES, wireBytes } from '@/net/connection';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { Bot } from '@/sim/bot';
import { resolveLevel } from '@/sim/resolveLevel';
import { World } from '@/sim/world';
import { PartyContext } from './context';
import { partyInfoFromSession, partyWorldCap } from './link';
import { baseOf, seatFromBase, seatFromSummary } from './summary';

const content = getContent();
const CLASSES = ['guardian', 'ranger', 'mage', 'guardian', 'ranger', 'mage'] as const;
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
const REGIONS: Record<string, number> = { forest: 10, crystal_mine: 20, mist_swamp: 30 };
const OPTS = { creepLive: true, classKit: true, foeRespawn: true, castRefund: true };
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};
const sumOf = (i: number, lv: number) => {
  const cls = CLASSES[i]!;
  const g = referenceHeroGear(content, cls, lv);
  return SeatSummary.parse({ stats: referenceHeroStats(content, cls, lv), weapon: WEAPON[cls], shield: cls === 'guardian', pet: null, skills: {}, gear: { rangedDamage: g.rangedDamage, skillCost: g.skillCost, cdr: g.cdr, manaRegen: g.manaRegen, specials: g.specials }, potionPct: 0.35 });
};

async function play(region: string, n: number, seed: string, ticks: number) {
  const lv = REGIONS[region]!;
  const levelId = `gen:${region}:${seed}`;
  const net = new FakeNetwork();
  const now = { t: 1000 };
  const clock = { now: () => now.t };
  const sums = [...Array(n).keys()].map((i) => sumOf(i, lv));
  const ss = sums.map((sum, i) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: CLASSES[i]!, g: 'm', n: `B${i}`, lv }, summary: sum, cap: 6, pingMs: 1000, graceMs: 20_000 }));
  ss[0]!.create();
  await flush();
  for (const s of ss.slice(1)) {
    s.join(ss[0]!.room.code!);
    await flush();
    s.setReady(true);
    await flush();
  }
  const seats = sums.map(baseOf);
  expect(ss[0]!.start({ level: levelId, lv, seed, seats })).toBe(true);
  await flush();
  const sizes: number[] = [];
  const orig = ss[0]!.sendApp.bind(ss[0]);
  ss[0]!.sendApp = (d, to) => (sizes.push(wireBytes(JSON.stringify({ t: 'm', d, to, v: 7 }))), orig(d, to));
  const level = () => resolveLevel(content, levelId, lv, undefined, n).level;
  const ctx = ss.map((s) => new PartyContext(s, partyInfoFromSession(s)!, sums, clock));
  const host = new World(level(), content, { seed, ...OPTS, partyCap: partyWorldCap(ss[0]!.room), party: sums.map(seatFromSummary) });
  expect(ss.map((s) => partyWorldCap(s.room))).toEqual(Array(n).fill(6));
  ctx[0]!.host!.attach(host);
  // Khách: ghế 2 và ghế cuối (đủ thấy ghế ≥ 3); các máy khác vẫn gửi phím.
  const watch = [1, n - 1];
  const mirrors = watch.map((i) => {
    const m = new World(level(), content, { seed, ...OPTS, partyCap: partyWorldCap(ss[i]!.room), party: seats.map(seatFromBase) });
    ctx[i]!.client!.attach(m);
    return m;
  });
  await flush();
  const bots = host.heroes.map((_, i) => new Bot(host, { chests: false }, i));
  const ms: number[] = [];
  const hash = createHash('sha256');
  let exit = false;
  let t = 0;
  for (t = 1; t <= ticks && !exit; t++) {
    now.t += 1000 / 60;
    const inp = bots.map((b) => b.input());
    for (let i = 1; i < n; i++) ctx[i]!.client!.push(inp[i]!, !!inp[i]!.revive);
    await flush();
    const inputs = ctx[0]!.host!.inputs(inp[0]!);
    const t0 = performance.now();
    host.step(inputs);
    ms.push(performance.now() - t0);
    exit = host.drainEvents().some((e) => e.type === 'exitReached') && host.allAtExit();
    ctx[0]!.host!.afterStep();
    await flush();
    for (const i of watch) ctx[i]!.client!.frame(1000 / 60);
    if (t % 300 === 0) hash.update(JSON.stringify([host.rng.state, host.heroes.map((h) => [h.pos, h.hp, h.state, h.keys]), host.enemies.map((e) => [e.uid, e.pos, e.hp])]));
  }
  // Chủ đứng yên, phát thêm ảnh; khách chạy hết hàng đợi nội suy rồi so.
  for (let k = 0; k < 60; k++) {
    now.t += 50;
    for (let i = 0; i < 3; i++) ctx[0]!.host!.afterStep();
    await flush();
    for (const i of watch) ctx[i]!.client!.frame(50);
  }
  ctx[watch[0]!]!.client!.requestFull();
  ctx[watch[1]!]!.client!.requestFull();
  for (let k = 0; k < 20; k++) {
    now.t += 50;
    await flush();
    for (let i = 0; i < 3; i++) ctx[0]!.host!.afterStep();
    await flush();
    for (const i of watch) ctx[i]!.client!.frame(50);
  }
  const view = (w: World) => ({
    h: w.heroes.map((h) => [h.seat, Math.round(h.hp), h.keys, h.state === 'down']),
    e: w.enemies.filter((e) => e.state !== 'dead').map((e) => [e.uid, Math.round(e.hp), Math.round(e.maxHp)]).sort((a, b) => Number(a[0]) - Number(b[0])),
  });
  ms.sort((a, b) => a - b);
  return { ticks: t - 1, exit, hash: hash.digest('hex'), host: view(host), mirrors: mirrors.map(view), seats: mirrors.map((m) => m.heroes.length), maxBytes: Math.max(...sizes), p50: ms[ms.length >> 1]!, p95: ms[Math.floor(ms.length * 0.95)]!, enemies: host.enemies.length };
}

const TICKS = Number(process.env['SIX_TICKS'] ?? 3600);
const ONLY = process.env['SIX_ONLY'];

describe.each(Object.keys(REGIONS).filter((r) => !ONLY || r === ONLY))('ván đội 4–6 bé bằng bot · %s', (region) => {
  it.each([4, 5, 6])('%i bé: không lỗi, cùng seed cùng kết quả, khách khớp chủ, tin dưới trần', async (n) => {
    const a = await play(region, n, 'six-bot', TICKS);
    if (process.env['SIX_LOG']) console.log(`SIX ${region} n=${n} ticks=${a.ticks} exit=${a.exit} quái=${a.enemies} tinMax=${a.maxBytes}B bước p50=${a.p50.toFixed(2)}ms p95=${a.p95.toFixed(2)}ms tải=${loadavg()[0]!.toFixed(1)}`);
    expect(a.seats).toEqual([n, n]);
    for (const m of a.mirrors) expect(m).toEqual(a.host);
    expect(a.maxBytes).toBeLessThanOrEqual(MAX_WIRE_BYTES);
    const b = await play(region, n, 'six-bot', TICKS);
    expect([b.ticks, b.hash]).toEqual([a.ticks, a.hash]);
  }, 1_800_000);
});
