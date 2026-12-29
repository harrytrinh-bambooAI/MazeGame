// B-K-251229-319 · US-091-15: host tính cỗ máy cho mọi ghế, máy khách là World phản chiếu (AC-1, 15-3, 15-4, 15-6), máy cũ tắt cả ván.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildContent, getContent, RAW_CONTENT } from '@/content';
import { skillsFor } from '@/domain/character/skills';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { engineLoadoutOf } from '@/sim/engines/lanes';
import { Engines } from '@/sim/engines';
import { FakeNetwork } from '@/net/fake';
import { LanSession } from '@/net/session';
import { SeatSummary } from '@/net/protocol';
import { Enemy } from '@/sim/enemy';
import { parseAsciiLevel } from '@/sim/level';
import type { HeroInput, SimEvent } from '@/sim/types';
import { World } from '@/sim/world';
import { ClientLink, HostLink, partyInfoFromSession } from './link';
import { baseOf, enginesForParty, seatFromBase, seatFromSummary } from './summary';

const live = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: true } });
const off = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: false } });
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};
const CLASSES = ['guardian', 'mage', 'ranger'] as const;
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
const LV = 10;
const ARENA = ['#'.repeat(60), ...Array.from({ length: 14 }, (_, i) => (i === 6 ? '#.....P' + '.'.repeat(46) + '#' : '#' + '.'.repeat(58) + '#')), '#'.repeat(60)];
const idle: HeroInput = { mx: 0, my: 0, attack: false, interact: false };
const level = () => parseAsciiLevel('t', 'forest', LV, ARENA);

/** `withEng[i]` = máy i có cờ `eng` (kèm loadout nếu `cls` có Lối); false = giả lập máy cũ (tóm tắt không có `eng`). */
function summaryOf(cls: (typeof CLASSES)[number], withEng: boolean): SeatSummary {
  const sk = skillsFor(live, cls, LV);
  const gear = referenceHeroGear(live, cls, LV);
  return SeatSummary.parse({
    stats: referenceHeroStats(live, cls, LV),
    weapon: WEAPON[cls],
    shield: cls === 'guardian',
    pet: null,
    skills: Object.fromEntries(Object.entries(sk).map(([k, s]) => [k, { id: s.id, classId: s.classId, name: s.name, key: s.key, unlock: s.unlock, manaCost: s.manaCost, cooldownMs: s.cooldownMs, castMs: s.castMs, behavior: s.behavior, params: s.params, desc: s.desc }])),
    gear: { rangedDamage: gear.rangedDamage, skillCost: gear.skillCost, cdr: gear.cdr, manaRegen: gear.manaRegen, specials: gear.specials },
    potionPct: 0.35,
    ...(withEng ? { eng: engineLoadoutOf(live, cls, {}) } : {}),
  });
}

async function rig(withEng: boolean[], content = live, startN = 3) {
  const net = new FakeNetwork();
  const now = { t: 1000 };
  const clock = { now: () => now.t };
  const sums = CLASSES.map((c, i) => summaryOf(c, withEng[i]!));
  const sessions = CLASSES.map((_, i) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: CLASSES[i]!, g: 'm', n: ['Bơ', 'Sữa', 'Kem'][i]!, lv: LV }, summary: sums[i], pingMs: 1000, graceMs: 20_000 }));
  sessions[0]!.create();
  await flush();
  for (const s of sessions.slice(1, startN)) {
    s.join(sessions[0]!.room.code!);
    await flush();
    s.setReady(true);
    await flush();
  }
  const start = { level: 'gen:forest:eng1', lv: LV, seed: 'eng-seed', seats: sums.slice(0, startN).map(baseOf) };
  expect(sessions[0]!.start(start)).toBe(true);
  await flush();
  const infos = sessions.slice(0, startN).map((s) => partyInfoFromSession(s)!);
  const hostSums = infos[0]!.party.map((ls) => sessions[0]!.room.members.find((m) => m.seat === ls)!.sum);
  const engines = enginesForParty(content, hostSums, infos[0]!.party, sessions[0]!.room);
  const hostWorld = new World(level(), content, { seed: start.seed, party: hostSums.map((s) => seatFromSummary(s!)), ...(engines ? { engines } : {}) });
  const host = new HostLink(sessions[0]!, infos[0]!, hostSums, clock);
  host.attach(hostWorld);
  const mirrors: World[] = [];
  const clients: ClientLink[] = [];
  for (const i of [1, 2].filter((x) => x < startN)) {
    const m = new World(level(), content, { seed: start.seed, party: start.seats.map(seatFromBase) });
    const c = new ClientLink(sessions[i]!, infos[i]!, clock);
    c.attach(m);
    mirrors.push(m);
    clients.push(c);
  }
  await flush();
  const events: SimEvent[][] = clients.map(() => []);
  const tick = async () => {
    now.t += 1000 / 60;
    hostWorld.step(host.inputs(idle));
    hostWorld.drainEvents();
    host.afterStep();
    if (hostWorld.tick % 3 === 0) await flush();
    clients.forEach((c, i) => {
      events[i]!.push(...c.frame(1000 / 60));
      c.push(idle, false);
    });
  };
  return { net, sessions, sums, infos, hostWorld, host, mirrors, clients, events, tick, engines, now, clock, start };
}

/** Quái đứng yên, máu lớn, quanh một điểm xa các bé. */
function crowd(w: World, n = 12) {
  w.enemies.length = 0;
  const proto = [...getContent().enemies.values()][0]!;
  for (let i = 0; i < n; i++) {
    const e = new Enemy(100 + i, `s${i}`, proto, 1, { x: 700 + (i % 4) * 40, y: 400 + Math.floor(i / 4) * 40 });
    e.hp = e.maxHp = 1e7;
    e.defense = 0;
    e.freezeUntil = 1e12;
    w.enemies.push(e);
  }
}

describe('US-091-15 · host tính cho mọi ghế, khách phản chiếu', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('AC-1: mọi máy có cờ → host có lanes theo loadout từng ghế; khách không có Engines', async () => {
    const r = await rig([true, true, true]);
    expect(r.sessions[0]!.room.members.filter((m) => m.seat !== 0).every((m) => m.f?.includes('eng'))).toBe(true);
    expect(r.engines).not.toBeNull();
    const w = r.hostWorld.engines!;
    expect(w.lanes.map((l) => l?.kind)).toEqual(['stack', 'spread', undefined].map((k, i) => (i === 2 ? (engineLoadoutOf(live, 'ranger', {})?.kind ?? undefined) : k)));
    CLASSES.forEach((c, i) => expect(w.lanes[i]).toEqual((({ kind, params }) => ({ kind, params }))(engineLoadoutOf(live, c, {})!)));
    expect(r.mirrors.every((m) => m.engines === null)).toBe(true);
  });

  it('AC-3 + AC-1: đòn trúng ở host → khách nhận ≤ 1 sự kiện `eng` / ảnh / bé, vẽ từ sự kiện, KHÔNG chạy lại cỗ máy', async () => {
    const r = await rig([true, true, true]);
    const spy = vi.spyOn(Engines.prototype, 'tick');
    const onHit = vi.spyOn(Engines.prototype, 'onHit');
    crowd(r.hostWorld);
    for (let t = 0; t < 200; t++) {
      if (t % 20 === 5) for (let s = 0; s < 3; s++) r.hostWorld.hitEnemy(r.hostWorld.enemies[(t + s) % 12]!, 100, { x: 600, y: 400 }, 0, 0, { seat: s });
      await r.tick();
    }
    const hostCalls = spy.mock.calls.length;
    expect(hostCalls).toBeGreaterThan(0);
    expect(onHit).toHaveBeenCalled();
    // Mọi lần gọi đều trên đúng Engines của host (khách không dựng Engines nào).
    for (const inst of [...spy.mock.contexts, ...onHit.mock.contexts]) expect(inst).toBe(r.hostWorld.engines);
    for (const ev of r.events) {
      const eng = ev.filter((e) => (e as { type: string }).type === 'eng') as unknown as { s: number; k: string; n: number; p: number[] }[];
      expect(eng.length).toBeGreaterThan(0);
      expect(eng.every((e) => e.p.length <= 16 && e.n >= 1)).toBe(true);
      expect(new Set(eng.map((e) => e.s)).size).toBeGreaterThan(1); // thấy cỗ máy của nhiều ghế (mình và bạn)
      expect(ev.some((e) => e.type === 'enemyHit' && (e as { eng?: boolean }).eng)).toBe(false);
    }
  });

  it('B-320: tổng `n` khách nhận cho ghế của mình = số đòn cỗ máy host ghi cho ghế đó (⭐ khách không mất khi gộp)', async () => {
    const r = await rig([true, true, true]);
    const drain = vi.spyOn(r.hostWorld, 'drainEvents');
    crowd(r.hostWorld);
    for (let t = 0; t < 200; t++) {
      if (t % 20 === 5) for (let s = 0; s < 3; s++) r.hostWorld.hitEnemy(r.hostWorld.enemies[(t + s) % 12]!, 100, { x: 600, y: 400 }, 0, 0, { seat: s });
      await r.tick();
    }
    for (let t = 0; t < 120; t++) await r.tick(); // xả hết ảnh còn đệm ở khách
    const hostHits = [0, 0, 0];
    for (const res of drain.mock.results) for (const e of res.value as SimEvent[]) if (e.type === 'enemyHit' && e.eng) hostHits[e.seat ?? 0]!++;
    for (const [ci, seat] of [[0, 1], [1, 2]] as const) {
      let n = 0;
      for (const e of r.events[ci]!) if (e.type === 'eng' && e.s === seat) n += e.n;
      expect(hostHits[seat]).toBeGreaterThan(0);
      expect(n).toBe(hostHits[seat]);
    }
  });

  it('AC-4: một máy thiếu cờ `eng` (v6) → cỗ máy tắt cho cả ván, không treo, không có sự kiện `eng`', async () => {
    const r = await rig([true, true, false]);
    expect(r.engines).toBeNull();
    expect(r.hostWorld.engines).toBeNull();
    crowd(r.hostWorld);
    for (let t = 0; t < 120; t++) {
      if (t % 20 === 5) r.hostWorld.hitEnemy(r.hostWorld.enemies[t % 12]!, 100, { x: 600, y: 400 }, 0, 0, { seat: 1 });
      await r.tick();
    }
    expect(r.events.flat().some((e) => (e as { type: string }).type === 'eng')).toBe(false);
    expect(r.hostWorld.heroes).toHaveLength(3);
  });

  it('AC-4: cờ TALENT_LIVE tắt → không dựng cỗ máy dù mọi máy có cờ; hello như cũ', async () => {
    const r = await rig([false, false, false], off);
    expect(r.engines).toBeNull();
    expect(r.sessions[0]!.room.members.some((m) => m.f?.includes('eng'))).toBe(false);
  });

  it('AC-4: máy cũ vào GIỮA ván → tắt cho cả ván (mọi lane null)', async () => {
    const r = await rig([true, true, false], live, 2);
    const en = r.hostWorld.engines!;
    expect(en.lanes.filter((l) => l)).toHaveLength(2);
    r.sessions[2]!.join(r.sessions[0]!.room.code!);
    await flush();
    const m = r.sessions[0]!.room.members.find((x) => x.seat === 2)!;
    expect(m.f).not.toContain('eng');
    expect(r.host.addMember(2, seatFromSummary(m.sum!), baseOf(m.sum!), m.sum)).toBe(true);
    expect(r.hostWorld.heroes).toHaveLength(3);
    expect(en.lanes.every((l) => l === null)).toBe(true);
    crowd(r.hostWorld);
    for (let t = 0; t < 60; t++) {
      if (t % 20 === 5) r.hostWorld.hitEnemy(r.hostWorld.enemies[t % 12]!, 100, { x: 600, y: 400 }, 0, 0, { seat: 0 });
      await r.tick();
    }
    expect(r.events.flat().some((e) => (e as { type: string }).type === 'eng')).toBe(false);
  });

  it('máy MỚI vào giữa ván (có cờ + loadout) → chỗ đó có Lối của mình', async () => {
    const r = await rig([true, true, true], live, 2);
    const en = r.hostWorld.engines!;
    r.sessions[2]!.join(r.sessions[0]!.room.code!);
    await flush();
    const m = r.sessions[0]!.room.members.find((x) => x.seat === 2)!;
    expect(m.f).toContain('eng');
    expect(r.host.addMember(2, seatFromSummary(m.sum!), baseOf(m.sum!), m.sum)).toBe(true);
    const l = engineLoadoutOf(live, 'ranger', {})!;
    expect(en.lanes[2]).toEqual({ kind: l.kind, params: l.params });
    expect(en.lanes.filter((x) => x)).toHaveLength(3);
  });

  it('AC-6: khách tải lại (hello mới) → lanes của host giữ nguyên, ⭐/tầng khớp loadout', async () => {
    const r = await rig([true, true, true]);
    const before = JSON.stringify(r.hostWorld.engines!.lanes);
    r.sessions[1]!.setHero({ cls: 'mage', g: 'm', n: 'Sữa', lv: LV }, r.sums[1]);
    await flush();
    for (let t = 0; t < 30; t++) await r.tick();
    expect(JSON.stringify(r.hostWorld.engines!.lanes)).toBe(before);
    const m = r.sessions[0]!.room.members.find((x) => x.seat === 1)!;
    expect(m.f).toContain('eng');
    expect(m.sum!.eng).toEqual(r.sums[1]!.eng);
  });
});

describe('BUG-T091-2 · fold: engRun → trường `a` (số kích hoạt) của sự kiện eng, khách đếm ⭐ theo đó', () => {
  it('gộp engRun theo ghế vào `a`; ghế chỉ có engRun (nhảy không mục tiêu) vẫn có eng n=0', async () => {
    const { foldEngEvents } = await import('./eng');
    const out = foldEngEvents(
      [
        { type: 'enemyHit', eng: true, seat: 1, x: 64, y: 64 },
        { type: 'enemyHit', eng: true, seat: 1, x: 128, y: 64 },
        { type: 'engRun', seat: 1 },
        { type: 'engRun', seat: 2 },
        { type: 'engRun', seat: 2 },
      ],
      () => 'stack',
    );
    expect(out.some((e) => e['type'] === 'engRun')).toBe(false);
    expect(out.find((e) => e['type'] === 'eng' && e['s'] === 1)).toMatchObject({ n: 2, a: 1 });
    expect(out.find((e) => e['type'] === 'eng' && e['s'] === 2)).toMatchObject({ n: 0, a: 2 });
  });
});
