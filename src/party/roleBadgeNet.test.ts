// K-260101-265 · US-103H-2: huy hiệu vai qua rớt mạng, đổi đội trưởng, rời hẳn — giao thức thật qua máy chuyển tiếp giả.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { wireBytes } from '@/net/connection';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { resolveLevel } from '@/sim/resolveLevel';
import type { HeroInput } from '@/sim/types';
import type { World, WorldOptions } from '@/sim/world';
import { PartyContext } from './context';
import { buildPartyWorld, partyInfoFromSession } from './link';
import { roleBadges, teamRoles } from './roleBadge';
import { baseOf, seatFromBase, seatFromSummary } from './summary';

const content = getContent();
const CLASSES = ['guardian', 'mage', 'ranger'] as const;
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
const idle: HeroInput = { mx: 0, my: 0, attack: false, interact: false };
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};

async function rig(n: 2 | 3, lv = 5) {
  const net = new FakeNetwork();
  net.hostGraceMs = 2000;
  const now = { t: 1000 };
  const clock = { now: () => now.t };
  const levelId = 'gen:forest:k265net1|s=coop_forest';
  const sums = CLASSES.map((c, i) =>
    SeatSummary.parse({ stats: referenceHeroStats(content, c, lv), weapon: WEAPON[c], shield: i === 0, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35, kit: kitCombat(content, c, lv) }),
  );
  const sessions = sums.map((summary, i) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: CLASSES[i]!, g: 'm', n: ['Bơ', 'Sữa', 'Kem'][i]!, lv }, summary, pingMs: 1000, graceMs: 20_000, cls2: true, cls3: true, cls4: true }));
  /** Byte thật của mọi tin mọi máy gửi (kèm phong bì). */
  const sizes: number[] = [];
  for (const s of sessions) {
    const orig = s.sendApp.bind(s);
    s.sendApp = (d, to) => (sizes.push(wireBytes(JSON.stringify({ t: 'm', d, to, v: 7 }))), orig(d, to));
  }
  sessions[0]!.create();
  await flush();
  for (const s of sessions.slice(1, n)) {
    s.join(sessions[0]!.room.code!);
    await flush();
    s.setReady(true);
    await flush();
  }
  expect(sessions[0]!.start({ level: levelId, lv, seed: 'huy-hieu', seats: sums.slice(0, n).map(baseOf) })).toBe(true);
  await flush();
  const ctx: PartyContext[] = [];
  const worlds: World[] = [];
  /** Như `createPartyContext` + `MazeScene.makeWorld`. */
  for (let i = 0; i < n; i++) {
    const s = sessions[i]!;
    const info = partyInfoFromSession(s)!;
    const c = new PartyContext(s, info, info.party.map((ls) => s.room.members.find((m) => m.seat === ls)?.sum), clock);
    const seats = info.start.seats.map((b, k) => (c.isHost ? seatFromSummary(c.sums[k]!) : seatFromBase(b)));
    const level = resolveLevel(content, levelId, lv, undefined, n).level;
    const opts: WorldOptions = { seed: info.start.seed, party: seats, foeRespawn: true, classKit: true, creepLive: true, castRefund: true, buffDrops: true, coopQuests: true };
    ctx[i] = c;
    worlds[i] = buildPartyWorld(level, content, opts, info.baseN, (w) => (c.host ? c.host.attach(w) : c.client!.attach(w)));
  }
  await flush();
  const out = new Set<number>();
  /** World đang chạy của máy `i` (khách: World phản chiếu). */
  const now_ = (i: number): World => ctx[i]!.host?.attached ?? (ctx[i]!.client as unknown as { mirror: { w: World } }).mirror.w;
  const tick = async (count = 1) => {
    for (let t = 0; t < count; t++) {
      now.t += 50;
      for (const [i, c] of ctx.entries()) {
        if (out.has(i)) continue;
        const h = c.host;
        if (h) {
          if (h.paused) continue;
          const w = now_(i);
          for (const hero of w.heroes) hero.iframesUntil = 1e12;
          w.step(h.inputs(idle));
          w.drainEvents();
          h.afterStep();
        } else if (c.client) {
          c.client.frame(50);
          c.client.push(idle, false);
        }
      }
      await flush();
    }
  };
  /** Chủ phòng đứng yên, chỉ phát nốt ảnh: khách bắt kịp đúng trạng thái trước khi đổi chủ. */
  const settle = async () => {
    for (let t = 0; t < 12; t++) {
      now.t += 50;
      for (const [i, c] of ctx.entries()) if (!out.has(i)) c.host ? c.host.afterStep() : c.client?.frame(50);
      await flush();
    }
  };
  await tick(20);
  const sock = (i: number) => [...net.rooms.values()][0]!.members.get(sessions[i]!.room.me)!.sock!;
  const hostIdx = () => ctx.findIndex((c, i) => c.isHost && !out.has(i));
  const host = () => now_(hostIdx());
  const drop = async (i: number) => {
    net.down = true;
    sock(i).drop();
    await flush();
    out.add(i);
  };
  /** Máy `i` mất mạng quá ân hạn chủ phòng. */
  const leave = async (i: number) => {
    await drop(i);
    await vi.advanceTimersByTimeAsync(2100);
    net.down = false;
    // Đổi vai xong mới đọc: không bước sim nào trong lúc chờ.
    for (let t = 0; t < 20 && hostIdx() < 0; t++) {
      await vi.advanceTimersByTimeAsync(100);
      await flush();
    }
    expect(hostIdx()).toBeGreaterThanOrEqual(0);
  };
  const back = async () => {
    net.down = false;
    const gone = [...out];
    out.clear();
    await vi.advanceTimersByTimeAsync(4000);
    await flush();
    await tick(40);
    for (const i of gone) expect(ctx[i]!.session.connState).toBe('open');
  };
  return { net, ctx, sizes, tick, settle, leave, drop, back, host, hostIdx, world: now_ };
}
type Rig = Awaited<ReturnType<typeof rig>>;

/** Điều máy `i` sẽ vẽ nếu thắng lúc này (như `MazeScene.runFacts` + `App.completeLevel`). */
const badges = (r: Rig, i: number) => roleBadges(teamRoles(r.world(i)), r.ctx[i]!.teamCard(), r.ctx[i]!.mySeat).map((b) => `${b.seat}:${b.role}`);
const ALL = ['0:hold_door', '1:light', '2:hold_door'];

describe('huy hiệu vai qua mạng', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('AC-103H-2-2 · khách vắng rồi nối lại: máy nào cũng đủ 3 ô, vai như lúc đầu', async () => {
    const r = await rig(3);
    for (const i of [0, 1, 2]) expect(badges(r, i)).toEqual(ALL);
    await r.drop(2);
    await r.tick(10);
    expect([badges(r, 0), badges(r, 1)]).toEqual([ALL, ALL]);
    await r.back();
    expect(badges(r, 2)).toEqual(ALL);
  });

  it('AC-103H-2-6 · đổi đội trưởng giữa ván: huy hiệu mỗi ghế như trước, hai máy giống nhau', async () => {
    const r = await rig(3);
    await r.settle();
    await r.leave(0);
    await r.tick(20);
    expect(r.hostIdx()).not.toBe(0);
    expect([badges(r, 1), badges(r, 2)]).toEqual([ALL, ALL]);
  });

  it('AC-103H-2-3 · khách rời hẳn: không ô của bé đó ở mọi máy, bé còn lại không đổi vai', async () => {
    const r = await rig(3);
    r.ctx[1]!.session.leave();
    await flush();
    await r.tick(10);
    expect([badges(r, 0), badges(r, 2)]).toEqual([['0:hold_door', '2:hold_door'], ['0:hold_door', '2:hold_door']]);
  });
});
