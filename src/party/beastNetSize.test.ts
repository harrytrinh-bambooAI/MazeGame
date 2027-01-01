// GT-4 · AC-099-9-7: đội 3 Người Gọi Thú ở màn đông quái nhất, đủ 4 vật thú + thú chớp. Mọi tin dưới trần relay 16.384 byte, `bt` không bị chia hay bỏ.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent, type SkillDef } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { MAX_WIRE_BYTES, wireBytes } from '@/net/connection';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary, type AppMsg } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { resolveLevel } from '@/sim/resolveLevel';
import { getSkill } from '@/sim/skills';
import { NO_INPUT } from '@/sim/types';
import { World } from '@/sim/world';
import { PartyContext } from './context';
import { partyInfoFromSession } from './link';
import { baseOf, seatFromBase, seatFromSummary } from './summary';

const content = getContent();
const LV = content.regionById.get('sun_moon_castle')!.levelRange![1];
const LEVEL = 'gen:sun_moon_castle:sz0'; // màn nhiều quái nhất (như K-915)
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};
const sum = SeatSummary.parse({ stats: referenceHeroStats(content, 'beastmaster', LV), weapon: 'whistle', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });
const skill = (behavior: string, params: Record<string, number | string>) => ({ id: 'kit_beastmaster_sinhvat_40', key: 'K', behavior, castMs: 0, params }) as unknown as SkillDef;
const call = (w: World, seat: number, summon: string) => getSkill('beast_call').release(w, skill('beast_call', { summon, durationMs: 6000, radius: 160, aheadTiles: 1, intervalMs: 500, damageMul: 0.5 }), w.heroes[seat]!);
const rush = (w: World, seat: number) => getSkill('beast_rush').release(w, skill('beast_rush', { damageMul: 1, projectileSpeed: 640, rangeTiles: 7, radius: 10, count: 8 }), w.heroes[seat]!);

async function rig() {
  const net = new FakeNetwork();
  const now = { t: 1000 };
  const ss = ['Bơ', 'Sữa', 'Kem'].map((n) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: 'beastmaster', g: 'm', n, lv: LV }, summary: sum, pingMs: 1000, graceMs: 20_000, cls4: true }));
  ss[0]!.create();
  await flush();
  for (const s of ss.slice(1)) {
    s.join(ss[0]!.room.code!);
    await flush();
    s.setReady(true);
    await flush();
  }
  const seats = [sum, sum, sum].map(baseOf);
  expect(ss[0]!.start({ level: LEVEL, lv: LV, seed: 's', seats })).toBe(true);
  await flush();
  const sent: { size: number; d: AppMsg }[] = [];
  const orig = ss[0]!.sendApp.bind(ss[0]);
  ss[0]!.sendApp = (d, to) => (sent.push({ size: wireBytes(JSON.stringify({ t: 'm', d, to, v: 7 })), d }), orig(d, to));
  const level = resolveLevel(content, LEVEL, LV, undefined, 3).level;
  const ctx = ss.slice(0, 2).map((s) => new PartyContext(s, partyInfoFromSession(s)!, [sum, sum, sum], { now: () => now.t }));
  const opts = { seed: 's', creepLive: true, classKit: true, foeRespawn: true };
  const host = new World(level, content, { ...opts, party: [sum, sum, sum].map(seatFromSummary) });
  const guest = new World(level, content, { ...opts, party: seats.map(seatFromBase) });
  ctx[0]!.host!.attach(host);
  ctx[1]!.client!.attach(guest);
  await flush();
  /** Chủ phòng chạy sim thật 60 nhịp/giây, phát ảnh; các bé được giữ đứng. */
  const run = async (ms: number, each?: (k: number) => void) => {
    for (let k = 0; k * (1000 / 60) < ms; k++) {
      now.t += 1000 / 60;
      each?.(k);
      for (const h of host.heroes) h.hp = h.maxHp;
      host.step(host.heroes.map(() => NO_INPUT));
      ctx[0]!.host!.afterStep();
      if (k % 3 === 0) {
        await flush();
        ctx[1]!.client!.frame(50);
      }
    }
    await flush();
    ctx[1]!.client!.frame(500);
  };
  return { host, guest, ctx, sent, run };
}
const ids = (w: World) => w.beasts.map((b) => `${b.id}:${b.kind}:${b.seat}`);
const snaps = (sent: { size: number; d: AppMsg }[]) => sent.map((x) => x.d).filter((d): d is Extract<AppMsg, { k: 'snap' }> => d.k === 'snap');
const btBytes = (sent: { size: number; d: AppMsg }[]) => Math.max(0, ...snaps(sent).map((d) => wireBytes(JSON.stringify((d.d as { bt?: unknown }).bt ?? ''))));

describe('GT-4 cỡ tin: 3 bé Gọi Thú, màn đông nhất', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  // Ván tự nhiên: không tin nào phải chia. Ca dồn cả trăm quái quanh đội (dựng ép): ảnh được chia như K-915, vẫn không bỏ phần nào.
  it.each([false, true])('gọi thú liên tục 60 giây (dồn quái %s): ≤ 4 thú, mọi tin dưới trần, không bỏ phần nào, bt thêm ≤ 2 KB', async (crowd) => {
    const r = await rig();
    const warn = vi.spyOn(console, 'warn');
    let most = 0;
    if (crowd) r.host.enemies.forEach((e, i) => {
      e.pos.x = r.host.heroes[0]!.pos.x + ((i % 12) - 6) * 24;
      e.pos.y = r.host.heroes[0]!.pos.y + ((Math.floor(i / 12) % 8) - 4) * 24;
      e.aggro = true;
    });
    await r.run(60_000, (k) => {
      if (k % 90 === 0) for (const s of [0, 1, 2]) call(r.host, s, ['tiger', 'bear', 'lifetree', 'treant', 'bird'][(k / 90 + s) % 5]!);
      if (k % 60 === 30) for (const s of [0, 1, 2]) rush(r.host, s);
      most = Math.max(most, r.host.beasts.length);
    });
    const max = Math.max(...r.sent.map((x) => x.size));
    console.log(`[GT-4] tin lớn nhất ${max} B · bt lớn nhất ${btBytes(r.sent)} B · tin phải chia ${r.ctx[0]!.host!.stats.oversize} · ${r.sent.length} tin`);
    expect(most).toBe(4);
    if (!crowd) expect(r.ctx[0]!.host!.stats.oversize).toBe(0);
    expect(max).toBeLessThanOrEqual(MAX_WIRE_BYTES);
    expect(btBytes(r.sent)).toBeLessThanOrEqual(2048);
    expect(warn).not.toHaveBeenCalled();
    expect(ids(r.guest)).toEqual(ids(r.host));
  }, 300_000);

  it('ca nặng nhất: mọi quái cùng đổi, 4 thú + 24 thú chớp: ảnh xin lại lọt, bt nguyên trong phần đầu', async () => {
    const r = await rig();
    await r.run(800); // khách chỉ được xin ảnh đầy đủ lại sau 500 ms
    r.host.enemies.forEach((e) => ((e.aggro = true), (e.hp -= 3), (e.pos.x += 7)));
    for (const [s, k] of [[0, 'tiger'], [0, 'bear'], [1, 'lifetree'], [2, 'bird']] as const) call(r.host, s, k);
    for (const s of [0, 1, 2]) rush(r.host, s);
    expect(r.host.beasts).toHaveLength(4);
    expect(r.host.heroShots.length).toBeGreaterThanOrEqual(24);
    r.sent.length = 0;
    const warn = vi.spyOn(console, 'warn');
    r.ctx[1]!.client!.requestFull();
    await r.run(1000);
    const full = snaps(r.sent).find((d) => d.full)!;
    expect((full.d as { bt: unknown[] }).bt).toHaveLength(4);
    expect((full.d as { hs: unknown[] }).hs.length).toBeGreaterThan(0);
    console.log(`[GT-4] ca nặng: tin lớn nhất ${Math.max(...r.sent.map((x) => x.size))} B · tin phải chia ${r.ctx[0]!.host!.stats.oversize} · bt ${btBytes(r.sent)} B`);
    expect(Math.max(...r.sent.map((x) => x.size))).toBeLessThanOrEqual(MAX_WIRE_BYTES);
    expect(warn).not.toHaveBeenCalled();
    expect(ids(r.guest)).toEqual(ids(r.host));
  }, 300_000);
});
