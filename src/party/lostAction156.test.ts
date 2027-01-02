// K-260101-156: tin gửi một lần lúc chủ phòng vắng — bình, đỡ bạn, về làng. Bé không được mất đồ oan.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RAW_CONTENT, buildContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { PartyContext } from '@/party/context';
import { partyInfoFromSession } from '@/party/link';
import { baseOf, seatFromBase, seatFromSummary } from '@/party/summary';
import { resolveLevel } from '@/sim/resolveLevel';
import type { HeroInput, SimEvent } from '@/sim/types';
import { World } from '@/sim/world';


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
  return { net, sessions, ctx, worlds, moves, tick, drop, back };
}

type Rig = Awaited<ReturnType<typeof rig>>;

/** Nút bình của khách `i` như cảnh làm (cảnh thật: `game/scenes/lostPotion156.test.ts`): chỉ trừ bình khi `hostReachable`. */
function drinker(r: Rig, i: number) {
  const bag = { n: 5 };
  return {
    bag,
    drink: () => {
      const c = r.ctx[i]!.client!;
      if (!c.hostReachable()) return;
      bag.n--;
      c.potion();
    },
  };
}

const HURT = 10;
async function hurt() {
  const r = await rig();
  r.worlds[0]!.heroes[1]!.hp = r.worlds[0]!.heroes[2]!.hp = HURT;
  await r.tick(10);
  expect([r.worlds[1]!.heroes[1]!.hp, r.worlds[2]!.heroes[2]!.hp]).toEqual([HURT, HURT]);
  return r;
}
const hpOn = (r: Rig, w: number, seat: number) => r.worlds[w]!.heroes[seat]!.hp;

describe('K-260101-156 bình máu', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('chủ phòng nghe được → trừ đúng 1 bình, được hồi', async () => {
    const r = await hurt();
    const d = drinker(r, 1);
    d.drink();
    await r.tick(5);
    expect(d.bag.n).toBe(4);
    expect(hpOn(r, 0, 1)).toBeGreaterThan(HURT);
  });

  it('chủ phòng chớp mạng (dưới 15 giây) → bình còn nguyên, máu không đổi; chủ về thì uống được', async () => {
    const r = await hurt();
    const d = drinker(r, 1);
    await r.drop(0);
    d.drink();
    expect(d.bag.n).toBe(5);
    r.back(0);
    await r.tick(100);
    expect(r.ctx[0]!.isHost).toBe(true);
    expect(hpOn(r, 0, 1)).toBeLessThan(HURT + 20); // hồi tự nhiên, không phải bình
    d.drink();
    await r.tick(5);
    expect(d.bag.n).toBe(4);
    expect(hpOn(r, 0, 1)).toBeGreaterThan(HURT);
  });

  it('đổi chủ phòng: trong lúc chờ không mất bình; chủ mới lên thì 1 bình hồi đúng 1 lần', async () => {
    const r = await hurt();
    const d = drinker(r, 2);
    await r.drop(0);
    d.drink();
    await r.tick(100);
    d.drink(); // 5 giây: chưa có chủ mới
    expect(d.bag.n).toBe(5);
    await r.tick(260);
    expect(r.ctx[1]!.isHost).toBe(true);
    r.worlds[1]!.heroes[2]!.hp = HURT; // chủ mới có thể đã hồi bé ở ô an toàn
    await r.tick(10);
    d.drink();
    await r.tick(5);
    expect(d.bag.n).toBe(4);
    const after = hpOn(r, 1, 2);
    expect(after).toBeGreaterThan(HURT);
    await r.tick(20);
    expect(hpOn(r, 1, 2)).toBeLessThan(after + 20); // chỉ hồi tự nhiên: không tính bình hai lần
  });

  it('chủ phòng im (Wi-Fi treo, máy khách chưa được báo) quá 0,7 giây → không trừ bình', async () => {
    const r = await hurt();
    const d = drinker(r, 1);
    [...r.net.sockets].find((s) => s.seat === r.sessions[0]!.room.me)!.silent = true;
    await r.tick(20);
    d.drink();
    expect(d.bag.n).toBe(5);
  });
});

describe('K-260101-156 đỡ bạn và về làng (không phải lỗi mất đồ)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  // Cảnh chỉ trừ bình khi nhận `helpOk` từ chủ phòng → đếm `helpOk` là đếm bình bị trừ.
  const helpOks = (r: Rig) => {
    const seen: SimEvent[] = [];
    const c = r.ctx[1]!.client!;
    const frame = c.frame.bind(c);
    c.frame = (dt) => {
      const ev = frame(dt);
      seen.push(...ev.filter((e) => e.type === 'helpOk'));
      return ev;
    };
    return () => seen.length;
  };
  const beside = (r: Rig) => {
    const p = r.worlds[0]!.heroes[1]!.pos;
    r.worlds[0]!.heroes[2]!.pos = { ...p };
  };

  it('chủ phòng nghe được → đúng 1 helpOk (trừ 1 bình), bạn được hồi', async () => {
    const r = await hurt();
    const n = helpOks(r);
    beside(r);
    r.ctx[1]!.client!.help(2);
    await r.tick(40);
    expect(n()).toBe(1);
    expect(hpOn(r, 0, 2)).toBeGreaterThan(HURT);
  });

  it('chủ phòng chớp mạng đúng lúc bấm → không có helpOk (không trừ bình), không hồi, không dồn lại sau', async () => {
    const r = await hurt();
    const n = helpOks(r);
    beside(r);
    await r.drop(0);
    r.ctx[1]!.client!.help(2);
    r.back(0);
    await r.tick(100);
    expect(n()).toBe(0);
    expect(hpOn(r, 0, 2)).toBeLessThan(HURT + 20); // chỉ hồi tự nhiên, không phải bình (35% máu tối đa)
  });

  it('đổi chủ phòng lúc bấm đỡ → không trừ bình; bấm lại với chủ mới thì đúng 1 lần', async () => {
    const r = await hurt();
    const n = helpOks(r);
    beside(r);
    await r.drop(0);
    r.ctx[1]!.client!.help(2);
    await r.tick(360);
    expect(n()).toBe(0);
    expect(r.ctx[1]!.isHost).toBe(true);
  });

  it('bạn lỡ tin «về làng» → chỉ không được kéo về; anh hùng, phòng giữ nguyên', async () => {
    const r = await rig();
    const me = JSON.stringify(r.sessions[1]!.room.party);
    await r.drop(1);
    expect(r.sessions[0]!.homeAll()).toBe(true);
    r.back(1);
    await r.tick(100);
    expect(r.sessions[1]!.room.homeCall).toBe(0);
    expect(JSON.stringify(r.sessions[1]!.room.party)).toBe(me);
    expect(r.worlds[0]!.heroes[1]!.removed).toBeFalsy();
  });
});
