// K-251231-733: khách lên làm chủ phòng giữa ván phải giữ cỗ máy + Giáp (dựng lại bằng `enginesForParty`, cùng luật tin cậy máy cũ).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildContent, RAW_CONTENT, type Content } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { engineLoadoutOf, laneOfLoadout } from '@/sim/engines/lanes';
import { resolveLevel } from '@/sim/resolveLevel';
import type { HeroInput } from '@/sim/types';
import { World } from '@/sim/world';
import { PartyContext } from './context';
import { partyInfoFromSession } from './link';
import { baseOf, enginesForParty, seatFromBase, seatFromSummary } from './summary';

const mk = (t4Live: boolean) => buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live } });
const LV = 10;
const LEVEL = 'gen:forest:promo1';
const CLASSES = ['guardian', 'mage', 'ranger'] as const;
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
const idle: HeroInput = { mx: 0, my: 0, attack: false, interact: false };
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};

/** `withEng` false = máy cũ (tóm tắt không có `eng` → không có cờ ở hello). */
const summaryOf = (content: Content, i: number, withEng: boolean): SeatSummary =>
  SeatSummary.parse({
    stats: referenceHeroStats(content, CLASSES[i]!, LV),
    weapon: WEAPON[CLASSES[i]!],
    shield: i === 0,
    pet: null,
    skills: {},
    gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [{ id: 'periodic_shield', value: 0.5, cooldownMs: 8000 }] },
    potionPct: 0.35,
    ...(withEng ? { eng: engineLoadoutOf(content, CLASSES[i]!, {}) } : {}),
  });

/** Phòng `n` máy như MazeScene: host dựng World bằng `enginesForParty`, khách là World phản chiếu. */
async function rig(content: Content, n: number, old: number[] = []) {
  const net = new FakeNetwork();
  net.hostGraceMs = 2000;
  const now = { t: 1000 };
  const clock = { now: () => now.t };
  const sums = CLASSES.slice(0, n).map((_, i) => summaryOf(content, i, !old.includes(i)));
  const sessions = sums.map((summary, i) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: CLASSES[i]!, g: 'm', n: ['Bơ', 'Sữa', 'Kem'][i]!, lv: LV }, summary, pingMs: 1000, graceMs: 20_000 }));
  sessions[0]!.create();
  await flush();
  for (const s of sessions.slice(1)) {
    s.join(sessions[0]!.room.code!);
    await flush();
    s.setReady(true);
    await flush();
  }
  const start = { level: LEVEL, lv: LV, seed: 'promo-seed', seats: sums.map(baseOf) };
  expect(sessions[0]!.start(start)).toBe(true);
  await flush();
  const ctx = sessions.map((s) => {
    const info = partyInfoFromSession(s)!;
    return new PartyContext(s, info, info.party.map((ls) => s.room.members.find((m) => m.seat === ls)?.sum), clock);
  });
  const worlds = ctx.map((c) => {
    const engines = c.isHost ? enginesForParty(content, c.sums, c.info.party, c.session.room) : null;
    const w = new World(resolveLevel(content, LEVEL, LV).level, content, { seed: start.seed, creepLive: true, party: start.seats.map((b, k) => (c.isHost ? seatFromSummary(c.sums[k]!) : seatFromBase(b))), ...(engines ? { engines } : {}) });
    if (c.host) c.host.attach(w);
    else c.client!.attach(w);
    return w;
  });
  await flush();
  const tick = async () => {
    now.t += 1000 / 60;
    ctx.forEach((c, i) => {
      const h = c.host;
      if (h) {
        if (h.paused) return;
        worlds[i]!.step(h.inputs(idle));
        worlds[i]!.drainEvents();
        h.afterStep();
      } else if (c.client) {
        c.client.frame(1000 / 60);
        c.client.push(idle, false);
      }
    });
    await flush();
  };
  for (let i = 0; i < 40; i++) await tick();
  /** Chủ phòng rớt quá ân hạn → relay chọn chỗ 1. */
  const dropHost = async () => {
    net.down = true;
    net.all[0]!.drop();
    await flush();
    await vi.advanceTimersByTimeAsync(2100);
    await flush();
    expect(ctx[1]!.isHost).toBe(true);
  };
  return { sessions, ctx, worlds, sums, tick, dropHost };
}

describe('K-251231-733 đổi chủ phòng giữa ván giữ cỗ máy', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it.each([
    [2, true],
    [2, false],
    [3, true],
    [3, false],
  ])('%i bé, t4Live=%s: chủ mới dựng lại lane mọi ghế còn lại; Giáp theo cờ, thanh từ 0', async (n, t4) => {
    const content = mk(t4);
    const r = await rig(content, n);
    await r.dropHost();
    const w = r.worlds[1]!;
    expect(w.engines).not.toBeNull();
    for (let seat = 1; seat < n; seat++) expect(w.engines!.lanes[seat]).toEqual(laneOfLoadout(content, r.sums[seat]!.eng!));
    expect(!!w.engines!.armor).toBe(t4);
    if (t4) expect(w.engines!.armor!.size()).toBe(0);
    expect(w.heroes[1]!.gearShieldPct).toBe(content.combat.liveRules.gearShieldMax); // trần khiên đồ như chủ phòng đầu
  });

  it.each([2, 3])('%i bé, trong phòng có máy cũ → tắt cả ván như chủ phòng đầu', async (n) => {
    const r = await rig(mk(true), n, [n - 1]);
    expect(r.worlds[0]!.engines).toBeNull();
    await r.dropHost();
    expect(r.worlds[1]!.engines).toBeNull();
  });

  it('máy cũ đã rời phòng trước khi đổi chủ → vẫn tắt (không bật lại giữa ván)', async () => {
    const r = await rig(mk(true), 3, [2]);
    r.sessions[2]!.leave();
    await flush();
    for (let i = 0; i < 10; i++) await r.tick();
    expect(r.sessions[1]!.room.members.some((m) => m.seat === 2)).toBe(false);
    await r.dropHost();
    expect(r.worlds[1]!.engines).toBeNull();
  });
});
