// K-260101-143 (Ben N-2): bạn nối lại trong 15 giây chờ, ngay trước khi phòng đổi chủ — chủ mới phải trả anh hùng cho bạn.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RAW_CONTENT, buildContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { resolveLevel } from '@/sim/resolveLevel';
import type { HeroInput } from '@/sim/types';
import { World } from '@/sim/world';
import { PartyContext } from './context';
import { partyInfoFromSession } from './link';
import { baseOf, seatFromBase, seatFromSummary } from './summary';

const content = buildContent(RAW_CONTENT);
const CLASSES = ['guardian', 'mage', 'ranger'] as const;
const WEAPON = { guardian: 'sword', mage: 'wand', ranger: 'bow' } as const;
const idle: HeroInput = { mx: 0, my: 0, attack: false, interact: false };
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};

/** Ba bé; `offline` = máy đang mất mạng (nối lại không được), mỗi máy riêng. */
async function rig() {
  const net = new FakeNetwork();
  const offline = new Set<number>();
  const clock = { now: () => Date.now() };
  const Base = net.WebSocketCtor as unknown as new (url: string) => { readyState: number; onclose: ((e: unknown) => void) | null };
  const sums = CLASSES.map((c) =>
    SeatSummary.parse({ stats: referenceHeroStats(content, c, 20), weapon: WEAPON[c], shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 }),
  );
  const sessions = sums.map((summary, i) => {
    class Sock extends Base {
      constructor(url: string) {
        super(url);
        if (!offline.has(i)) return;
        this.readyState = 3;
        queueMicrotask(() => this.onclose?.({}));
      }
    }
    return new LanSession({ url: 'ws://x/lan', WebSocketCtor: Sock as never, hero: { cls: CLASSES[i]!, g: 'm', n: `B${i}`, lv: 20 }, summary, pingMs: 1000, graceMs: 120_000 });
  });
  sessions[0]!.create();
  await flush();
  for (const s of sessions.slice(1)) {
    s.join(sessions[0]!.room.code!);
    await flush();
    s.setReady(true);
    await flush();
  }
  const start = { level: 'gen:forest:sz0', lv: 20, seed: 'rejoin-stall', seats: sums.map(baseOf) };
  expect(sessions[0]!.start(start)).toBe(true);
  await flush();
  const ctx = sessions.map((s) => {
    const info = partyInfoFromSession(s)!;
    return new PartyContext(s, info, info.party.map((ls) => s.room.members.find((m) => m.seat === ls)?.sum), clock);
  });
  const worlds = ctx.map((c) => {
    const party = start.seats.map((b, k) => (c.isHost ? seatFromSummary(c.sums[k]!) : seatFromBase(b)));
    const w = new World(resolveLevel(content, start.level, 20, undefined, 3).level, content, { seed: start.seed, party, foeRespawn: true, creepLive: true });
    if (c.host) c.host.attach(w);
    else c.client!.attach(w);
    return w;
  });
  await flush();
  const moves: HeroInput[] = [idle, idle, idle];
  const tick = async (count: number) => {
    for (let t = 0; t < count; t++) {
      await vi.advanceTimersByTimeAsync(50);
      ctx.forEach((c, i) => {
        if (offline.has(i)) return;
        const h = c.host;
        if (h) {
          if (h.paused) return;
          worlds[i]!.godMode = true;
          worlds[i]!.step(h.inputs(moves[i]!));
          worlds[i]!.drainEvents();
          h.afterStep();
        } else if (c.client) {
          c.client.frame(50);
          c.client.push(moves[i]!, false);
        }
      });
      await flush();
    }
  };
  const drop = async (i: number) => {
    offline.add(i);
    [...net.sockets].find((s) => s.seat === sessions[i]!.room.me)!.drop();
    await flush();
  };
  const back = (i: number) => offline.delete(i);
  await tick(10);
  return { ctx, worlds, moves, tick, drop, back };
}

describe('K-260101-143 N-2: nối lại ngay trước khi đổi chủ', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('bạn về trong 15 giây chờ, chủ cũ vẫn vắng → chủ mới trả anh hùng, bạn đi được', async () => {
    const r = await rig();
    await r.drop(2);
    await r.tick(20);
    expect(r.worlds[0]!.heroes[2]!.removed).toBe(true);
    await r.drop(0);
    r.back(2);
    await r.tick(400); // 20 s: C nối lại, rồi relay chuyển chủ cho B
    expect(r.ctx[1]!.isHost).toBe(true);
    expect(r.worlds[1]!.heroes[2]!.removed).toBeFalsy();
    expect(r.worlds[2]!.heroes[2]!.removed).toBeFalsy();
    expect(r.worlds[1]!.heroes[0]!.removed).toBe(true); // chủ cũ còn vắng: vẫn gỡ
    const x = r.worlds[1]!.heroes[2]!.pos.x;
    const y = r.worlds[1]!.heroes[2]!.pos.y;
    for (const [mx, my] of [[1, 0], [0, 1], [-1, 0], [0, -1]] as const) {
      r.moves[2] = { ...idle, mx, my };
      await r.tick(10);
      const p = r.worlds[1]!.heroes[2]!.pos;
      if (p.x !== x || p.y !== y) return;
    }
    throw new Error('anh hùng bạn nối lại đứng yên');
  });
});
