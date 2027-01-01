// K-251231-969: chủ phòng rớt, nối lại làm khách rồi lên làm chủ lần nữa — máu quái và trạng thái riêng của chủ phải đúng như chưa từng đổi.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RAW_CONTENT, buildContent } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { resolveLevel } from '@/sim/resolveLevel';
import { getSkill } from '@/sim/skills';
import type { HeroInput } from '@/sim/types';
import { World } from '@/sim/world';
import { PartyContext } from './context';
import { partyInfoFromSession } from './link';
import { baseOf, seatFromBase, seatFromSummary } from './summary';

const content = buildContent(RAW_CONTENT);
const CLASSES = ['guardian', 'mage', 'ranger'] as const;
type Cls = (typeof CLASSES)[number] | 'beastmaster';
const NAMES = ['Bơ', 'Sữa', 'Kem'];
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand', beastmaster: 'whistle' } as const;
const idle: HeroInput = { mx: 0, my: 0, attack: false, interact: false };
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};

async function rig(level: string, lv: number, n: number, classes: readonly Cls[] = CLASSES) {
  const net = new FakeNetwork();
  net.hostGraceMs = 2000;
  const now = { t: 1000 };
  const clock = { now: () => now.t };
  const sums = classes.slice(0, n).map((c, i) =>
    SeatSummary.parse({
      stats: referenceHeroStats(content, c, lv),
      weapon: WEAPON[c],
      shield: i === 0,
      pet: null,
      skills: {},
      gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] },
      potionPct: 0.35,
      kit: kitCombat(content, c, lv),
    }),
  );
  const sessions = sums.map((summary, i) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: classes[i]!, g: 'm', n: NAMES[i]!, lv }, summary, pingMs: 1000, graceMs: 20_000, cls2: true, cls3: true, cls4: true }));
  sessions[0]!.create();
  await flush();
  for (const s of sessions.slice(1)) {
    s.join(sessions[0]!.room.code!);
    await flush();
    s.setReady(true);
    await flush();
  }
  const start = { level, lv, seed: 'rehost-seed', seats: sums.map(baseOf) };
  expect(sessions[0]!.start(start)).toBe(true);
  await flush();
  const ctx = sessions.map((s) => {
    const info = partyInfoFromSession(s)!;
    return new PartyContext(s, info, info.party.map((ls) => s.room.members.find((m) => m.seat === ls)?.sum), clock);
  });
  // Đúng tuỳ chọn như `MazeScene.makeWorld` ở ván chơi chung.
  const worlds = ctx.map((c) => {
    const party = start.seats.map((b, k) => (c.isHost ? seatFromSummary(c.sums[k]!) : seatFromBase(b)));
    const w = new World(resolveLevel(content, level, lv, undefined, n).level, content, { seed: start.seed, party, foeRespawn: true, classKit: true, creepLive: true, castRefund: true, buffDrops: true });
    if (c.host) c.host.attach(w);
    else c.client!.attach(w);
    return w;
  });
  await flush();
  const out = new Set<number>();
  const tick = async (count = 1) => {
    for (let t = 0; t < count; t++) {
      now.t += 50;
      ctx.forEach((c, i) => {
        if (out.has(i)) return;
        const h = c.host;
        if (h) {
          if (h.paused) return;
          worlds[i]!.step(h.inputs(idle));
          worlds[i]!.drainEvents();
          h.afterStep();
        } else if (c.client) {
          c.client.frame(50);
          c.client.push(idle, false);
        }
      });
      await flush();
    }
  };
  await tick(20);
  const sock = (i: number) => [...net.rooms.values()][0]!.members.get(sessions[i]!.room.me)!.sock!;
  /** Máy `i` mất mạng quá ân hạn chủ phòng, chưa nối lại. */
  const leave = async (i: number) => {
    net.down = true;
    sock(i).drop();
    await flush();
    out.add(i);
    await vi.advanceTimersByTimeAsync(2100);
    await tick(10);
  };
  const back = async () => {
    net.down = false;
    const gone = [...out];
    out.clear();
    await vi.advanceTimersByTimeAsync(4000);
    await flush();
    await tick(30);
    for (const i of gone) expect(ctx[i]!.session.connState).toBe('open');
  };
  const blip = async (i: number) => {
    await leave(i);
    await back();
  };
  const hostIdx = () => ctx.findIndex((c, i) => c.isHost && !out.has(i));
  return { ctx, worlds, tick, blip, leave, back, hostIdx };
}

const lvOf = (r: string) => content.regionById.get(r)!.levelRange![1];
/** Quái xa chỗ xuất phát (uid > 12, không bé nào đánh), đúng cách đo ở K-958: [số con, tổng máu, tổng máu tối đa] — đúng con số thanh máu bé thấy. */
const still = (w: World) => {
  const a = w.enemies.filter((e) => e.alive && e.uid > 12);
  return [a.length, a.reduce((s, e) => s + e.hp, 0), a.reduce((s, e) => s + e.maxHp, 0)];
};
const MAPS = [['Rừng', 'forest'], ['Lâu đài Nhật Nguyệt', 'sun_moon_castle']] as const;

describe('K-251231-969 đổi chủ hai lần', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it.each(MAPS)('%s · ba bé: chủ rớt hai lần, chủ đầu lên lại → quái đứng yên còn đầy máu trên cả ba máy', async (_name, region) => {
    const r = await rig(`gen:${region}:sz0`, lvOf(region), 3);
    const before = still(r.worlds[0]!);
    expect(before[1]).toBe(before[2]);
    await r.blip(0);
    expect(r.hostIdx()).toBe(1);
    const seen = (i: number) => still(r.worlds[i]!);
    expect(seen(1)).toEqual(before);
    expect(seen(0)).toEqual(before); // chủ cũ, giờ là khách
    await r.blip(1);
    expect(r.hostIdx()).toBe(0);
    expect(seen(0)).toEqual(before);
    expect(seen(1)).toEqual(before);
    expect(seen(2)).toEqual(before);
  });

  it.each(['forest', 'sun_moon_castle'])('giữa trận trùm %s · máu trùm đã bị đánh giữ đúng qua hai lần đổi chủ, trên cả ba máy', async (region) => {
    const r = await rig(`boss:${region}`, lvOf(region), 3);
    const boss = (i: number) => [r.worlds[i]!.boss!.hp, r.worlds[i]!.boss!.maxHp];
    const max = r.worlds[0]!.boss!.maxHp;
    r.worlds[0]!.boss!.hp = max - 100;
    await r.tick(20);
    await r.blip(0);
    expect(r.hostIdx()).toBe(1);
    const seen = boss(1);
    expect(seen[1]).toBe(max);
    expect([boss(0), boss(2)]).toEqual([seen, seen]);
    await r.blip(1);
    expect(r.hostIdx()).toBe(0);
    expect([boss(0), boss(1), boss(2)]).toEqual([seen, seen, seen]);
  });

  it('ba bé thay nhau làm chủ (0 → 1 → 2 → 0) · máu quái và trùm đúng trên cả ba máy', async () => {
    const r = await rig('gen:sun_moon_castle:sz0', lvOf('sun_moon_castle'), 3);
    const before = still(r.worlds[0]!);
    const all = () => [0, 1, 2].map((i) => still(r.worlds[i]!));
    await r.leave(0);
    expect(r.hostIdx()).toBe(1);
    await r.leave(1);
    expect(r.hostIdx()).toBe(2);
    await r.back();
    expect(all()).toEqual([before, before, before]);
    await r.blip(2);
    expect(r.hostIdx()).toBe(0);
    expect(all()).toEqual([before, before, before]);
  });

  it('có thú của bé Gọi Thú · đổi chủ hai lần: máu quái đúng, không còn vật thú sót ở chủ cũ', async () => {
    const r = await rig('gen:forest:sz0', lvOf('forest'), 3, ['guardian', 'mage', 'beastmaster']);
    const w = r.worlds[0]!;
    const before = still(w);
    getSkill('beast_call').release(w, { id: 'kit_beastmaster_sinhvat_40', key: 'K', behavior: 'beast_call', castMs: 0, params: { summon: 'bird', durationMs: 60_000, radius: 160, aheadTiles: 1, intervalMs: 500, damageMul: 0.5 } } as never, w.heroes[2]!);
    expect(w.beasts.length).toBeGreaterThan(0);
    await r.tick(2);
    await r.blip(0);
    await r.blip(1);
    expect(r.hostIdx()).toBe(0);
    expect(w.beasts).toEqual([]);
    expect([0, 1, 2].map((i) => still(r.worlds[i]!))).toEqual([before, before, before]);
  });

  it('đòn hẹn giờ và vùng hiệu ứng của lần làm chủ trước không nổ lại khi lên chủ lần nữa', async () => {
    const r = await rig('gen:forest:sz0', lvOf('forest'), 2);
    const w = r.worlds[0]!;
    const hp = () => w.enemies.map((e) => [e.uid, e.hp]);
    const before = hp();
    const at = w.time + 250;
    const far = { x: -1e6, y: -1e6 };
    // Chủ phòng rớt đúng lúc chiêu đang chờ nổ (mưa sao 250 ms). Bán kính phủ cả màn để nổ lại là thấy ngay; vùng đặt xa, hạn dài.
    w.strikes.push({ at, x: 0, y: 0, r: 1e7, dmg: 100, fx: 'star', seat: 0 });
    w.slowZones.push({ ...far, r: 1, until: at + 600_000, mul: 0.5 });
    w.roots.push({ id: 1, ...far, r: 1, until: at + 600_000, ms: 1000 });
    w.barriers.push({ id: 2, a: far, b: far, until: at + 600_000, fx: 'ice', ownerSeat: 0, blocksMove: false, blocksHits: false, half: 1 });
    w.heroSlowZones.push({ ...far, r: 1, until: at + 600_000, mul: 0.5 });
    await r.blip(0);
    await r.blip(1);
    expect(r.hostIdx()).toBe(0);
    expect(hp()).toEqual(before);
    expect([w.strikes, w.slowZones, w.roots, w.barriers, w.heroSlowZones]).toEqual([[], [], [], [], []]);
  });
});
