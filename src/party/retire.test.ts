// TECH-101 T5 (K-260101-98): relay giả giữ ghế 150 s → `leave` → chủ phòng `World.retireSeat`. Vắng 149 s chưa đổi; đổi chủ vẫn đếm đúng (AC-101-6-3).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { resolveLevel } from '@/sim/resolveLevel';
import { NO_INPUT } from '@/sim/types';
import { World } from '@/sim/world';
import { PartyContext } from './context';
import { partyInfoFromSession } from './link';
import { baseOf, seatFromBase, seatFromSummary } from './summary';

const content = getContent();
const OPTS = { creepLive: true, classKit: true, partyCap: 6, partyEase: true };
const LEVEL = 'gen:forest:t5';
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};

async function room(n: number) {
  const net = new FakeNetwork();
  const clock = { now: () => Date.now() };
  const g = referenceHeroGear(content, 'guardian', 10);
  const sums = [...Array(n).keys()].map(() => SeatSummary.parse({ stats: referenceHeroStats(content, 'guardian', 10), weapon: 'sword', shield: true, pet: null, skills: {}, gear: { rangedDamage: g.rangedDamage, skillCost: g.skillCost, cdr: g.cdr, manaRegen: g.manaRegen, specials: g.specials }, potionPct: 0.35 }));
  const ss = sums.map((sum, i) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: 'guardian', g: 'm', n: `B${i}`, lv: 10 }, summary: sum, cap: 6, pingMs: 1000, graceMs: 20_000 }));
  ss[0]!.create();
  await flush();
  for (const s of ss.slice(1)) {
    s.join(ss[0]!.room.code!);
    await flush();
    s.setReady(true);
    await flush();
  }
  const seats = sums.map(baseOf);
  expect(ss[0]!.start({ level: LEVEL, lv: 10, seed: 't5', seats })).toBe(true);
  await flush();
  const level = () => resolveLevel(content, LEVEL, 10, undefined, n).level;
  const ctx = ss.map((s) => new PartyContext(s, partyInfoFromSession(s)!, sums, clock));
  const host = new World(level(), content, { seed: 't5', ...OPTS, party: sums.map(seatFromSummary) });
  ctx[0]!.host!.attach(host);
  ss.slice(1).forEach((_, i) => ctx[i + 1]!.client!.attach(new World(level(), content, { seed: 't5', ...OPTS, party: seats.map(seatFromBase) })));
  await flush();
  /** Máy `i` mất mạng hẳn (không gửi `bye`, không nối lại). */
  const lose = async (i: number) => {
    const sock = net.all[i]!;
    sock.drop(); // cắt socket TRƯỚC: `stop()` trên socket còn mở sẽ gửi `bye` (mất chỗ ngay)
    (ss[i] as unknown as { conn: { stop(): void } }).conn.stop();
    await flush();
  };
  const wait = async (ms: number) => {
    await vi.advanceTimersByTimeAsync(ms);
    await flush();
  };
  return { ss, ctx, host, lose, wait };
}
const mob = (w: World) => {
  const e = w.spawnEnemy([...content.enemies.values()].find((d) => d.regionId === 'forest')!.id, 2, 2);
  return [e.maxHp, e.atk];
};

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe('ghế vắng / rời hẳn qua phòng (AC-101-6-3)', () => {
  it.each([[6, 4], [6, 2], [6, 1], [4, 3], [3, 1], [2, 1]] as const)('%i → %i: vắng 149 giây chưa đổi, quá 150 giây thì đổi', async (n, m) => {
    const r = await room(n);
    for (let i = n - 1; i >= m; i--) await r.lose(i);
    await r.wait(149_000);
    expect(r.host.heroes.filter((h) => h.removed)).toHaveLength(n - m);
    expect([r.host.partyN, r.host.powerN]).toEqual([n, n]);
    await r.wait(2_000);
    expect([r.host.partyN, r.host.powerN]).toEqual([n, m]);
  });

  it('bấm rời (bye) thì đổi ngay', async () => {
    const r = await room(4);
    r.ss[3]!.leave();
    await flush();
    expect(r.host.powerN).toBe(3);
  });

  it.each([4, 6])('đội %i: một bé rời hẳn rồi chủ mất mạng → chủ mới đếm đúng, quái mới và quái cũ sinh sau khi rời giữ nguyên số', async (n) => {
    const r = await room(n);
    await r.lose(n - 1);
    await r.wait(151_000);
    const later = mob(r.host);
    const tick = async () => {
      for (let k = 0; k < 20; k++) {
        r.host.step(r.ctx[0]!.host!.inputs(NO_INPUT));
        r.ctx[0]!.host!.afterStep();
        await r.wait(1000 / 60);
        for (let i = 1; i < n - 1; i++) r.ctx[i]!.client!.frame(1000 / 60);
      }
    };
    await tick();
    r.ctx[1]!.client!.requestFull();
    await tick();
    await r.lose(0);
    await r.wait(20_000);
    expect(r.ctx[1]!.host).toBeTruthy();
    const next = r.ctx[1]!.host!.attached!;
    // chủ cũ còn trong 150 giây: vẫn được tính
    expect([next.partyN, next.powerN]).toEqual([n, n - 1]);
    const kept = next.enemies.at(-1)!;
    expect([kept.maxHp, kept.atk]).toEqual(later);
    expect(mob(next)).toEqual(later);
    await r.wait(140_000);
    expect(next.powerN).toBe(n - 2);
  });
});
