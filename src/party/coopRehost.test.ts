// TECH-103 thẻ N2: đổi đội trưởng không quên bạn đang vắng (giao thức thật qua máy chuyển tiếp giả, nhiệm vụ Hai Đèn).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { resolveLevel } from '@/sim/resolveLevel';
import { NO_INPUT } from '@/sim/types';
import type { World, WorldOptions } from '@/sim/world';
import { PartyContext } from './context';
import { buildPartyWorld, partyCoop, partyInfoFromSession } from './link';
import { baseOf, seatFromBase, seatFromSummary } from './summary';

const content = getContent();
const CLASSES = ['guardian', 'mage', 'ranger'] as const;
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
const LEVEL = 'gen:forest:abc12345|s=coop_forest';
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};

async function rig() {
  const net = new FakeNetwork();
  net.hostGraceMs = 2000;
  const now = { t: 1000 };
  const clock = { now: () => now.t };
  const lv = 5;
  const sums = CLASSES.map((c, i) =>
    SeatSummary.parse({ stats: referenceHeroStats(content, c, lv), weapon: WEAPON[c], shield: i === 0, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35, kit: kitCombat(content, c, lv) }),
  );
  const sessions = sums.map((summary, i) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: CLASSES[i]!, g: 'm', n: ['Bơ', 'Sữa', 'Kem'][i]!, lv }, summary, pingMs: 1000, graceMs: 150_000, coop: true }));
  sessions[0]!.create();
  await flush();
  for (const s of sessions.slice(1)) {
    s.join(sessions[0]!.room.code!);
    await flush();
    s.setReady(true);
    await flush();
  }
  expect(sessions[0]!.start({ level: LEVEL, lv, seed: 'hai-den', seats: sums.map(baseOf) })).toBe(true);
  await flush();
  const ctx: PartyContext[] = [];
  const worlds: World[] = [];
  for (let i = 0; i < sessions.length; i++) {
    const s = sessions[i]!;
    const info = partyInfoFromSession(s)!;
    const c = new PartyContext(s, info, info.party.map((ls) => s.room.members.find((m) => m.seat === ls)?.sum), clock);
    const seats = info.start.seats.map((b, k) => (c.isHost ? seatFromSummary(c.sums[k]!) : seatFromBase(b)));
    const level = resolveLevel(content, LEVEL, lv, undefined, seats.length).level;
    const opts: WorldOptions = { seed: info.start.seed, party: seats, foeRespawn: true, classKit: true, creepLive: true, ...(partyCoop(info, s.room, s.coop) ? { coopQuests: true } : {}) };
    ctx[i] = c;
    worlds[i] = buildPartyWorld(level, content, opts, info.baseN, (w) => (c.host ? c.host.attach(w) : c.client!.attach(w)));
  }
  await flush();
  const out = new Set<number>();
  const world = (i: number): World => ctx[i]!.host?.attached ?? (ctx[i]!.client as unknown as { mirror: { w: World } }).mirror.w;
  const tick = async (count: number) => {
    for (let t = 0; t < count; t++) {
      now.t += 50;
      for (const [i, c] of ctx.entries()) {
        if (out.has(i)) continue;
        const h = c.host;
        if (h) {
          if (h.paused) continue;
          const w = world(i);
          for (const hero of w.heroes) hero.iframesUntil = 1e12;
          for (let s = 0; s < 3; s++) {
            w.step(h.inputs(NO_INPUT));
            w.drainEvents();
            h.afterStep();
          }
        } else if (c.client) {
          c.client.frame(50);
          c.client.push(NO_INPUT, false);
        }
      }
      await flush();
    }
  };
  const drop = async (i: number) => {
    net.down = true;
    [...net.rooms.values()][0]!.members.get(sessions[i]!.room.me)!.sock!.drop();
    await flush();
    out.add(i);
  };
  await tick(20);
  return { ctx, tick, drop, world, out };
}

/** Bé `seat` đứng cạnh từng vật của nhiệm vụ rồi bấm (chạy thẳng trên World chủ). Trả tiến độ từng bước. */
function tryAll(w: World, seat: number) {
  const h = w.heroes[seat]!;
  for (const s of w.level.spawns.filter((x) => x.questId && x.kind === 'beacon')) {
    h.pos = { x: s.tx * 64 + 32, y: s.ty * 64 + 32 };
    h.prev = { ...h.pos };
    w.step(w.heroes.map((_, i) => ({ ...NO_INPUT, interact: i === seat })));
  }
  return w.quests.map((q) => `${q.progress}/${q.target}`);
}

describe('N2: đổi đội trưởng khi bạn vừa vắng', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  for (const [name, firstMs] of [['vắng 1 s', 1000], ['vắng 3 s', 3000], ['vắng 7 s (đã hạ một người)', 7000]] as const)
    it(`bạn ${name} rồi đội trưởng rớt: bé còn lại vẫn làm xong được`, async () => {
      const r = await rig();
      await r.drop(1);
      await r.tick(Math.round(firstMs / 50));
      await r.drop(0);
      await vi.advanceTimersByTimeAsync(2100);
      await flush();
      await r.tick(5);
      expect(r.ctx[2]!.isHost).toBe(true);
      const w = r.world(2);
      expect(w.heroes.map((h) => h.removed)).toEqual([true, true, false]);
      await r.tick(110); // 3 bước sim/nhịp → ~5,5 s thời gian ván
      expect(tryAll(w, 2)).toEqual(['1/1', '3/3']);
    });

  it('bạn vắng còn về kịp sau khi đổi chủ: vẫn chờ, chưa hạ một người ngay', async () => {
    const r = await rig();
    await r.drop(1);
    await r.tick(10);
    await r.drop(0);
    await vi.advanceTimersByTimeAsync(2100);
    await flush();
    await r.tick(5);
    expect(r.world(2).quests.map((q) => q.vals?.['solo'] ?? 0)).toEqual([0, 0]);
  });

  it('chủ mới xoá dấu gạt dở p0..p5, giữ dấu «một người»', async () => {
    const r = await rig();
    r.world(0).quests[0]!.vals = { p0: 5, p1: 9 };
    r.world(0).quests[1]!.vals = { solo: 1 };
    await r.tick(5);
    await r.drop(0);
    await vi.advanceTimersByTimeAsync(2100);
    await flush();
    expect(r.ctx.findIndex((c, i) => c.isHost && i > 0)).toBeGreaterThan(0);
    const w = r.world(r.ctx.findIndex((c, i) => c.isHost && i > 0));
    expect(w.quests[0]!.vals ?? {}).toEqual({});
    expect(w.quests[1]!.vals).toEqual({ solo: 1 });
  });
});
