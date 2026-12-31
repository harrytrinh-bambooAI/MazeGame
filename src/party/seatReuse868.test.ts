// K-251231-868: bé rời HẲN, bé mới nhận lại đúng số ghế phòng → anh hùng cũ phải nằm yên, không nhận gì của bé mới. Mất mạng trong hạn thì về đúng nhân vật.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { skillsFor } from '@/domain/character/skills';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { LanSession } from '@/net/session';
import { SeatSummary } from '@/net/protocol';
import { parseAsciiLevel } from '@/sim/level';
import type { HeroInput } from '@/sim/types';
import { World } from '@/sim/world';
import { PartyContext } from '@/party/context';
import { partyInfoFromSession } from '@/party/link';
import { baseOf, seatFromBase, seatFromSummary } from '@/party/summary';

const content = getContent();
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};
const CLASSES = ['guardian', 'ranger', 'mage'] as const;
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
const LV = 10;
const ARENA = ['#'.repeat(40), ...Array.from({ length: 14 }, (_, i) => (i === 6 ? '#.....P' + '.'.repeat(26) + '#' : '#' + '.'.repeat(38) + '#')), '#'.repeat(40)];
const idle: HeroInput = { mx: 0, my: 0, attack: false, interact: false };
const level = () => parseAsciiLevel('t', 'forest', LV, ARENA);

function summaryOf(cls: (typeof CLASSES)[number]): SeatSummary {
  const sk = skillsFor(content, cls, LV);
  const gear = referenceHeroGear(content, cls, LV);
  return SeatSummary.parse({
    stats: referenceHeroStats(content, cls, LV),
    weapon: WEAPON[cls],
    shield: cls === 'guardian',
    pet: null,
    skills: Object.fromEntries(Object.entries(sk).map(([k, s]) => [k, { id: s.id, classId: s.classId, name: s.name, key: s.key, unlock: s.unlock, manaCost: s.manaCost, cooldownMs: s.cooldownMs, castMs: s.castMs, behavior: s.behavior, params: s.params, desc: s.desc }])),
    gear: { rangedDamage: gear.rangedDamage, skillCost: gear.skillCost, cdr: gear.cdr, manaRegen: gear.manaRegen, specials: gear.specials },
    potionPct: 0.35,
  });
}

/** 3 máy; `n` bé đầu vào ván (mỗi máy một PartyContext: bé 0 chủ phòng), máy còn lại để vào sau. */
async function setup(n: 2 | 3 = 2) {
  const net = new FakeNetwork();
  const now = { t: 1000 };
  const clock = { now: () => now.t };
  const sums = CLASSES.map(summaryOf);
  const sessions = CLASSES.map((_, i) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: CLASSES[i]!, g: 'm', n: ['Bơ', 'Sữa', 'Kem'][i]!, lv: LV }, summary: sums[i], pingMs: 1000, graceMs: 20_000 }));
  sessions[0]!.create();
  await flush();
  for (let i = 1; i < n; i++) {
    sessions[i]!.join(sessions[0]!.room.code!);
    await flush();
    sessions[i]!.setReady(true);
    await flush();
  }
  const start = { level: 'gen:forest:mid1', lv: LV, seed: 'mid-seed', seats: sums.slice(0, n).map(baseOf) };
  expect(sessions[0]!.start(start)).toBe(true);
  await flush();
  const worlds: World[] = [];
  const ctxs: PartyContext[] = [];
  for (let i = 0; i < n; i++) {
    const info = partyInfoFromSession(sessions[i]!)!;
    const ctx = new PartyContext(sessions[i]!, info, sums.slice(0, n), clock);
    const w = new World(level(), content, { seed: start.seed, party: i === 0 ? sums.slice(0, n).map(seatFromSummary) : start.seats.map(seatFromBase) });
    if (ctx.host) ctx.host.attach(w);
    else ctx.client!.attach(w);
    worlds.push(w);
    ctxs.push(ctx);
    await flush();
  }
  const host = ctxs[0]!.host!;
  const world = worlds[0]!;
  const tick = async (k = 20) => {
    for (let j = 0; j < k; j++) {
      now.t += 1000 / 60;
      world.step(host.inputs(idle));
      world.drainEvents();
      host.afterStep();
      if (world.tick % 3 === 0) await flush();
      for (const c of ctxs.slice(1)) c.client?.frame(1000 / 60);
    }
  };
  await tick();
  /** Máy `i` rớt mạng quá hạn relay giữ chỗ (không tự nối lại). */
  const lose = async (i: number) => {
    sessions[i]!.conn.setGraceMs(0);
    const sock = net.all[i]!;
    net.down = true;
    sock.drop();
    await vi.advanceTimersByTimeAsync(200_000);
    net.down = false;
    await flush();
    await tick();
  };
  /** Máy `i` (chưa trong phòng) vào phòng đang chơi. */
  const join = async (i: number) => {
    sessions[i]!.join(sessions[0]!.room.code!);
    await flush();
    await tick();
  };
  return { net, sessions, sums, ctxs, worlds, host, world, tick, lose, join };
}

const snapshot = (w: World, seat: number) => {
  const h = w.heroes[seat]!;
  return { removed: h.removed, weapon: h.weapon, maxHp: h.maxHp, atk: h.atk, hp: h.hp };
};

describe('K-868 — bé mới nhận lại số ghế phòng', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('mất mạng quá hạn: bé mới lấy ghế 1 → anh hùng cũ vẫn nằm yên, giữ nghề / vũ khí / hồ sơ', async () => {
    const r = await setup();
    await r.lose(1);
    const before = snapshot(r.world, 1);
    expect(before.removed).toBe(true);
    await r.join(2);
    expect(r.sessions[2]!.room.me).toBe(1); // đúng kịch bản: trùng số ghế
    expect(snapshot(r.world, 1)).toEqual(before);
    expect(r.ctxs[0]!.info.profiles[1]?.cls).toBe('ranger');
  });

  it('bé mới (đang chờ) rớt rồi nối lại cũng không dựng anh hùng của bé đã bấm rời', async () => {
    const r = await setup();
    r.sessions[1]!.leave();
    await flush();
    await r.tick();
    await r.join(2);
    r.net.all.at(-1)!.drop();
    await flush();
    await vi.advanceTimersByTimeAsync(5000);
    await flush();
    await r.tick();
    expect(r.sessions[0]!.room.members.find((m) => m.seat === 1)?.away).toBe(false);
    expect(r.world.heroes[1]!.removed).toBe(true);
  });

  it('emote / ping của bé mới không gắn lên anh hùng cũ', async () => {
    const r = await setup();
    await r.lose(1);
    await r.join(2);
    r.sessions[2]!.emote(1);
    await flush();
    expect(r.ctxs[0]!.emotes.at(1, 1000 / 60)).toBeNull();
    expect(r.ctxs[0]!.pingOf(1)).toBeUndefined();
  });

  it('đổi chủ phòng sau khi số ghế bị dùng lại: chủ mới không dựng anh hùng cũ theo bé mới', async () => {
    const r = await setup(3);
    await r.lose(2);
    // Bé mới (nghề Khiên, khác Pháp Sư cũ) nhận lại ghế 2.
    const s3 = new LanSession({ url: 'ws://x/lan', WebSocketCtor: r.net.WebSocketCtor, hero: { cls: 'guardian', g: 'm', n: 'Mới', lv: LV }, summary: r.sums[0], pingMs: 1000, graceMs: 20_000 });
    s3.join(r.sessions[0]!.room.code!);
    await flush();
    await r.tick();
    expect(s3.room.me).toBe(2);
    const atk = r.worlds[1]!.heroes[2]!.atk;
    r.sessions[0]!.leave();
    await flush();
    const c = r.ctxs[1]!;
    expect(c.isHost).toBe(true);
    const w = c.host!.attached!;
    expect(w.heroes.map((h) => h.removed)).toEqual([true, false, true]);
    expect(w.heroes[2]!.atk).toBe(atk);
    expect(w.heroes[2]!.weapon).toBe('wand');
    expect(c.sums[2]).toEqual(r.sums[2]);
  });

  it('mất mạng TRONG hạn: bé quay lại đúng nhân vật, đồ, hồ sơ; hai bé rời hẳn thì cả hai nằm yên', async () => {
    const r = await setup(3);
    const before = snapshot(r.world, 1);
    r.net.all[1]!.drop();
    await flush();
    expect(r.world.heroes[1]!.removed).toBe(true);
    await vi.advanceTimersByTimeAsync(5000);
    await flush();
    await r.tick();
    expect(snapshot(r.world, 1)).toMatchObject({ removed: false, weapon: before.weapon, maxHp: before.maxHp, atk: before.atk });
    expect(r.ctxs[0]!.info.party).toEqual([0, 1, 2]);
    expect(r.ctxs[0]!.info.profiles[1]?.cls).toBe('ranger');
    r.sessions[1]!.leave();
    r.sessions[2]!.leave();
    await flush();
    await r.tick();
    expect(r.world.heroes.map((h) => h.removed)).toEqual([false, true, true]);
  });
});
