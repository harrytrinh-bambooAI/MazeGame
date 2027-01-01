// K-251231-990: bé vào giữa trận trùm, rớt mạng, đổi chủ — máu / máu tối đa / pha của trùm giữ đúng trên mọi máy; chủ cũ xuống khách bỏ vạch báo; bé nối lại thấy đúng máu.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RAW_CONTENT, buildContent } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { resolveLevel } from '@/sim/resolveLevel';
import type { HeroInput } from '@/sim/types';
import { World, type WorldOptions } from '@/sim/world';
import { PartyContext } from './context';
import * as link from './link';
import { baseOf, seatFromBase, seatFromSummary } from './summary';

const content = buildContent(RAW_CONTENT);
const CLASSES = ['guardian', 'mage', 'ranger'] as const;
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
const LV = 40;
const BOSS = 'boss:sun_moon_castle';
const idle: HeroInput = { mx: 0, my: 0, attack: false, interact: false };
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};

async function rig(n: 2 | 3, levelId = BOSS) {
  const net = new FakeNetwork();
  net.hostGraceMs = 2000;
  const now = { t: 1000 };
  const clock = { now: () => now.t };
  const sums = CLASSES.map((c, i) =>
    SeatSummary.parse({ stats: referenceHeroStats(content, c, LV), weapon: WEAPON[c], shield: i === 0, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35, kit: kitCombat(content, c, LV) }),
  );
  const sessions = sums.map((summary, i) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: CLASSES[i]!, g: 'm', n: ['Bơ', 'Sữa', 'Kem'][i]!, lv: LV }, summary, pingMs: 1000, graceMs: 20_000, cls2: true, cls3: true, cls4: true }));
  sessions[0]!.create();
  await flush();
  for (const s of sessions.slice(1, n)) {
    s.join(sessions[0]!.room.code!);
    await flush();
    s.setReady(true);
    await flush();
  }
  const start = { level: levelId, lv: LV, seed: 'rehost-seed', seats: sums.slice(0, n).map(baseOf) };
  expect(sessions[0]!.start(start)).toBe(true);
  await flush();
  const ctx: PartyContext[] = [];
  const worlds: World[] = [];
  /** Như `createPartyContext` + `MazeScene.makeWorld`. */
  const enter = (i: number) => {
    const s = sessions[i]!;
    const info = link.partyInfoFromSession(s)!;
    const c = new PartyContext(s, info, info.party.map((ls) => s.room.members.find((m) => m.seat === ls)?.sum), clock);
    const seats = info.start.seats.map((b, k) => (c.isHost ? seatFromSummary(c.sums[k]!) : seatFromBase(b)));
    const level = resolveLevel(content, levelId, LV, undefined, info.start.seats.length).level;
    const opts: WorldOptions = { seed: info.start.seed, party: seats, foeRespawn: true, classKit: true, creepLive: true, castRefund: true, buffDrops: true };
    const attach = (w: World) => (c.host ? c.host.attach(w) : c.client!.attach(w));
    // Mã nền (chưa có `buildPartyWorld`) dựng thẳng đủ ghế — giữ lại để chạy được bài đỏ.
    const build = (link as Record<string, unknown>)['buildPartyWorld'] as typeof link.buildPartyWorld | undefined;
    const w = build ? build(level, content, opts, info.baseN, attach) : new World(level, content, opts);
    if (!build) attach(w);
    ctx[i] = c;
    worlds[i] = w;
  };
  for (let i = 0; i < n; i++) enter(i);
  await flush();
  const out = new Set<number>();
  const tick = async (count = 1) => {
    for (let t = 0; t < count; t++) {
      now.t += 50;
      for (const [i, c] of ctx.entries()) {
        if (out.has(i)) continue;
        const w = worlds[i]!;
        const h = c.host;
        if (h) {
          if (h.paused) continue;
          for (const hero of w.heroes) hero.iframesUntil = 1e12; // trùm không hạ được ai: máu trùm chỉ đổi khi bài đổi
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
  await tick(20);
  const sock = (i: number) => [...net.rooms.values()][0]!.members.get(sessions[i]!.room.me)!.sock!;
  /** Máy `i` mất mạng quá ân hạn chủ phòng, chưa nối lại. */
  const leave = async (i: number) => {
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
    await tick(40);
    for (const i of gone) expect(ctx[i]!.session.connState).toBe('open');
  };
  const hostIdx = () => ctx.findIndex((c, i) => c.isHost && !out.has(i));
  /** Bé thứ ba vào giữa ván, đúng đường của `partyInvite`. */
  const midjoin = async () => {
    sessions[2]!.join(sessions[0]!.room.code!);
    await flush();
    const h = ctx[hostIdx()]!;
    const m = h.session.room.members.find((x) => x.seat === sessions[2]!.room.me)!;
    expect(h.host!.addMember(m.seat, seatFromSummary(m.sum!), baseOf(m.sum!), m.sum)).toBe(true);
    await flush();
    enter(2);
    await tick(40);
  };
  const boss = (i: number) => ({ maxHp: worlds[i]!.boss!.maxHp, hp: worlds[i]!.boss!.hp, phase: worlds[i]!.boss!.phase });
  return { ctx, worlds, tick, leave, back, hostIdx, midjoin, boss };
}
type Rig = Awaited<ReturnType<typeof rig>>;

/** Đặt trùm vào đúng tình huống trên máy chủ phòng. */
async function fight(r: Rig, when: 'before' | 'mid' | 'phase') {
  const w = r.worlds[r.hostIdx()]!;
  const b = w.boss!;
  if (when === 'before') return;
  b.set('idle', w.time);
  if (when === 'mid') b.hp = Math.round(b.maxHp * 0.8);
  else {
    b.hp = Math.round(b.maxHp * 0.5) + 10; // mốc đổi pha đầu của mọi trùm ≥ 0,5
    b.hp = Math.min(b.hp, Math.round(b.maxHp * b.spec.phases[0]!) + 10);
    b.applyDamage(w, 50, 0);
    expect(b.phase).toBe(2);
  }
  await r.tick(6);
}

describe('K-251231-990: trùm qua đổi chủ', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const same = (r: Rig, want: ReturnType<Rig['boss']>, tag: string) => {
    r.ctx.forEach((_, i) => {
      const got = r.boss(i);
      expect([got.maxHp, got.phase], `${tag} · máy ${i}`).toEqual([want.maxHp, want.phase]);
      expect(Math.abs(got.hp - want.hp), `${tag} · máu máy ${i}: ${got.hp} / ${want.hp}`).toBeLessThanOrEqual(1);
    });
  };
  /** Đổi chủ: chủ hiện tại rớt rồi nối lại làm khách. */
  const swap = async (r: Rig, want: ReturnType<Rig['boss']>, tag: string) => {
    const old = r.hostIdx();
    await r.leave(old);
    expect(r.hostIdx(), tag).not.toBe(-1);
    await r.back();
    expect(r.hostIdx(), tag).not.toBe(old);
    same(r, want, tag);
  };

  for (const n of [2, 3] as const) {
    for (const when of ['before', 'mid', 'phase'] as const) {
      it(`${n} bé từ đầu · ${when}: đổi chủ 1 và 2 lần`, async () => {
        const r = await rig(n);
        await fight(r, when);
        const want = r.boss(0);
        same(r, want, 'trước đổi');
        await swap(r, want, 'đổi 1');
        await swap(r, want, 'đổi 2');
      });
    }
  }
  for (const when of ['before', 'mid', 'phase'] as const) {
    it(`bé thứ ba vào lúc ${when}: thấy đúng ngay, đổi chủ 1 và 2 lần`, async () => {
      const r = await rig(2);
      await fight(r, when);
      const want = r.boss(0);
      await r.midjoin();
      same(r, want, 'vừa vào');
      await swap(r, want, 'đổi 1');
      await swap(r, want, 'đổi 2');
    });
  }
  it('bé vào sau lên làm chủ (hai bé đầu cùng rớt lần lượt): trùm giữ nguyên', async () => {
    const r = await rig(2);
    await fight(r, 'mid');
    const want = r.boss(0);
    await r.midjoin();
    await r.leave(0);
    await r.leave(1);
    expect(r.hostIdx()).toBe(2);
    await r.back();
    same(r, want, 'chủ là bé vào sau');
    await swap(r, want, 'đổi tiếp');
  });

  it('B2: chủ cũ xuống khách bỏ vạch báo, tường, vùng chậm', async () => {
    const r = await rig(2);
    const w = r.worlds[0]!;
    await r.leave(0);
    const lists = () => [w.dangers, w.barriers, w.slowZones, w.roots, w.heroSlowZones] as unknown[][];
    for (const l of lists()) l.push({ x: 0, y: 0, r: 8, until: 1e12, at: 1e12 });
    await r.back();
    expect(r.ctx[0]!.isHost).toBe(false);
    expect(lists().map((l) => l.length)).toEqual([0, 0, 0, 0, 0]);
  });

  it('B3: bé nối lại được hồi đầy ngay sau đó → mọi máy thấy đúng máu, không chờ ảnh đầy đủ định kỳ', async () => {
    const r = await rig(3);
    for (const h of r.worlds[0]!.heroes) h.hp = h.maxHp;
    await r.tick(12);
    await r.leave(2);
    await r.back();
    for (const [i, w] of r.worlds.entries()) expect(w.heroes[2]!.hp, `máy ${i}`).toBe(r.worlds[0]!.heroes[2]!.hp);
    // Ảnh đầy đủ riêng mang nửa máu rồi chủ hồi đầy trước ảnh delta kế.
    const full = r.worlds[0]!.heroes[2]!.maxHp;
    r.worlds[0]!.heroes[2]!.hp = full; // số đã phát cho cả đội là đầy máu
    await r.tick(8);
    r.worlds[0]!.heroes[2]!.hp = Math.round(full / 2);
    (r.ctx[0]!.host as unknown as { sendFull(s: number): void }).sendFull(2);
    r.worlds[0]!.heroes[2]!.hp = full;
    await r.tick(8);
    for (const [i, w] of r.worlds.entries()) expect(w.heroes[2]!.hp, `máy ${i}`).toBe(full);
  });

  for (const who of [0, 2]) {
    it(`B3: máy ${who} rớt rồi nối lại ở mê cung → mọi máy thấy máu của bé đó như nhau`, async () => {
      const r = await rig(3, 'gen:forest:sz0');
      await r.leave(who);
      await r.back();
      const hp = r.worlds[r.hostIdx()]!.heroes[who]!;
      console.log('HP', who, r.worlds.map((w) => w.heroes[who]!.hp), hp.maxHp);
      for (const [i, w] of r.worlds.entries()) expect(w.heroes[who]!.hp, `máy ${i}`).toBe(hp.hp);
    });
  }
});
