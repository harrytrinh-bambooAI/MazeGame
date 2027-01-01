// K-260101-10: bé vào giữa ván dựng đúng mê cung của chủ phòng (số người LÚC BẮT ĐẦU), giữ đúng sau đổi chủ, rời rồi vào lại, mất mạng rồi nối lại.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { App } from '@/app/App';
import { RAW_CONTENT, buildContent } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { PartyContext } from '@/party/context';
import * as link from '@/party/link';
import { baseOf, coopForParty, seatFromBase, seatFromSummary } from '@/party/summary';
import type { HeroInput } from '@/sim/types';
import type { World, WorldOptions } from '@/sim/world';
import { genArgsFor } from '@/game/mazeGen/asyncLevel';
import { resolveArgs } from '@/game/mazeGen/levelWire';

const content = buildContent(RAW_CONTENT);
const CLASSES = ['guardian', 'mage', 'ranger'] as const;
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
const LV = 40;
const REGIONS = ['forest', 'sun_moon_castle'];
const SEEDS = Array.from({ length: 10 }, (_, i) => `gen:${REGIONS[i % 2]}:late${i}`);
const idle: HeroInput = { mx: 0, my: 0, attack: false, interact: false };
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};

/** Băm màn: tường + mọi vật đặt trên màn (ô quái, rương, khoá, cửa, đích…) + hợp đồng. */
function levelHash(w: World): string {
  const l = w.level;
  const s = JSON.stringify([l.grid.w, l.grid.h, Array.from({ length: l.grid.w * l.grid.h }, (_, i) => (l.grid.isSolid(i % l.grid.w, Math.floor(i / l.grid.w)) ? 1 : 0)).join(''), l.spawns, l.quests]);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return `${l.grid.w}x${l.grid.h} ${l.spawns.length} ${(h >>> 0).toString(16)}`;
}

async function rig(levelId: string) {
  const net = new FakeNetwork();
  net.hostGraceMs = 2000;
  const now = { t: 1000 };
  const clock = { now: () => now.t };
  const sums = CLASSES.map((c, i) =>
    SeatSummary.parse({ stats: referenceHeroStats(content, c, LV), weapon: WEAPON[c], shield: i === 0, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35, kit: kitCombat(content, c, LV) }),
  );
  const newSession = (i: number) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: CLASSES[i]!, g: 'm', n: ['Bơ', 'Sữa', 'Kem'][i]!, lv: LV }, summary: sums[i]!, pingMs: 1000, graceMs: 20_000, cls2: true, cls3: true, cls4: true, coop: true });
  const sessions = [0, 1, 2].map(newSession);
  sessions[0]!.create();
  await flush();
  sessions[1]!.join(sessions[0]!.room.code!);
  await flush();
  sessions[1]!.setReady(true);
  await flush();
  expect(sessions[0]!.start({ level: levelId, lv: LV, seed: 'late-seed', seats: sums.slice(0, 2).map(baseOf) })).toBe(true);
  await flush();
  const ctx: PartyContext[] = [];
  const worlds: World[] = [];
  /** Như `createPartyContext` + `MazeScene.makeWorld`; tham số dựng màn lấy từ `genArgsFor` thật. */
  const enter = (i: number) => {
    const s = sessions[i]!;
    const info = link.partyInfoFromSession(s)!;
    const c = new PartyContext(s, info, info.party.map((ls) => s.room.members.find((m) => m.seat === ls)?.sum), clock);
    const seats = info.start.seats.map((b, k) => (c.isHost ? seatFromSummary(c.sums[k]!) : seatFromBase(b)));
    const app = { party: c, service: { view: () => ({ character: { level: LV } }) } } as unknown as App;
    const level = resolveArgs(content, genArgsFor(app, 'x', levelId)!).level;
    // Mã nền chưa có `partyCoop` — giữ lại để chạy được bài đỏ.
    const coopFn = (link as Record<string, unknown>)['partyCoop'] as typeof link.partyCoop | undefined;
    const coop = coopFn ? coopFn(info, s.room, s.coop) : coopForParty(info.party, s.room, s.coop);
    const opts: WorldOptions = { seed: info.start.seed, party: seats, foeRespawn: true, classKit: true, creepLive: true, castRefund: true, buffDrops: true, ...(coop ? { coopQuests: true } : {}) };
    ctx[i] = c;
    worlds[i] = link.buildPartyWorld(level, content, opts, info.baseN, (w) => (c.host ? c.host.attach(w) : c.client!.attach(w)));
  };
  enter(0);
  enter(1);
  await flush();
  const out = new Set<number>();
  const tick = async (count = 1) => {
    for (let t = 0; t < count; t++) {
      now.t += 50;
      for (const [i, c] of ctx.entries()) {
        if (!c || out.has(i)) continue;
        const w = worlds[i]!;
        if (c.host) {
          if (c.host.paused) continue;
          for (const hero of w.heroes) hero.iframesUntil = 1e12;
          w.step(c.host.inputs(idle));
          w.drainEvents();
          c.host.afterStep();
        } else if (c.client) {
          c.client.frame(50);
          c.client.push(idle, false);
        }
      }
      await flush();
    }
  };
  await tick(10);
  const sock = (i: number) => [...net.rooms.values()][0]!.members.get(sessions[i]!.room.me)!.sock!;
  const drop = async (i: number) => {
    net.down = true;
    sock(i).drop();
    await flush();
    out.add(i);
    await vi.advanceTimersByTimeAsync(2100);
    net.down = false;
    await tick(10);
  };
  const back = async () => {
    const gone = [...out];
    out.clear();
    await vi.advanceTimersByTimeAsync(4000);
    await flush();
    await tick(30);
    for (const i of gone) expect(ctx[i]!.session.connState).toBe('open');
  };
  const hostIdx = () => ctx.findIndex((c, i) => c?.isHost && !out.has(i));
  /** Bé ở máy `i` vào giữa ván, đúng đường của `partyInvite`. */
  const midjoin = async (i = 2) => {
    sessions[i]!.join(sessions[hostIdx()]!.room.code!);
    await flush();
    const h = ctx[hostIdx()]!;
    const m = h.session.room.members.find((x) => x.seat === sessions[i]!.room.me)!;
    expect(h.host!.addMember(m.seat, seatFromSummary(m.sum!), baseOf(m.sum!), m.sum)).toBe(true);
    await flush();
    enter(i);
    await tick(30);
  };
  /** Bé ở máy `i` rời hẳn phòng. */
  const quit = async (i: number) => {
    ctx[i]!.close();
    delete ctx[i];
    await flush();
    await tick(10);
  };
  /** Mọi máy đang chơi: cùng màn với chủ phòng đầu, cùng rương / khoá trên bản đồ, cùng cờ hợp đồng đội. */
  const same = (expected: string) => {
    const h = worlds[hostIdx()]!;
    for (const [i, c] of ctx.entries()) {
      if (!c || out.has(i)) continue;
      const w = worlds[i]!;
      expect(levelHash(w), `màn máy ${i}`).toBe(expected);
      expect(w.chests.map((x) => [x.spawn.id, x.spawn.tx, x.spawn.ty]), `rương máy ${i}`).toEqual(h.chests.map((x) => [x.spawn.id, x.spawn.tx, x.spawn.ty]));
      expect(w.coopQuests, `hợp đồng đội máy ${i}`).toBe(h.coopQuests);
      expect(w.partyN, `số ghế máy ${i}`).toBe(h.partyN);
      expect(w.boss?.maxHp, `máu trùm máy ${i}`).toBe(h.boss?.maxHp);
    }
  };
  return { ctx, worlds, sessions, midjoin, quit, drop, back, same, hash: () => levelHash(worlds[0]!) };
}

describe('K-260101-10: bé vào giữa ván dựng đúng màn của chủ phòng', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it.each(SEEDS)('%s: 2 bé lên 3', async (id) => {
    const r = await rig(id);
    const h = r.hash();
    await r.midjoin();
    r.same(h);
  });

  it.each(SEEDS.slice(0, 2))('%s: vào giữa rồi đổi chủ hai lần (bé vào sau lên làm chủ), nối lại', async (id) => {
    const r = await rig(id);
    const h = r.hash();
    await r.midjoin();
    await r.drop(0);
    r.same(h);
    await r.drop(1);
    expect(r.ctx[2]!.isHost).toBe(true);
    r.same(h);
    await r.back();
    r.same(h);
  });

  it.each(SEEDS.slice(0, 2))('%s: rời hẳn rồi vào lại', async (id) => {
    const r = await rig(id);
    const h = r.hash();
    await r.quit(1);
    await r.midjoin(1);
    r.same(h);
  });

  it.each(['forest_01', 'boss:sun_moon_castle'])('%s (màn làm tay / trận trùm): vào giữa, đổi chủ', async (id) => {
    const r = await rig(id);
    const h = r.hash();
    await r.midjoin();
    r.same(h);
    await r.drop(0);
    r.same(h);
  });
});
