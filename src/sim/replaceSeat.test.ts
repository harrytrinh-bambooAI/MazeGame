// TECH-101 G1 (K-260101-105, PD-821, PD-933): bé mới vào đúng chỗ bé đã rời hẳn, không giữ gì của bé cũ.
import { describe, expect, it } from 'vitest';
import { getContent, type ClassId } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { skillsFor } from '@/domain/character/skills';
import { bossArena } from './bossArenas';
import { Engines } from './engines';
import type { HeroWeapon } from './hero';
import { MINECART_ID, type MineCartInstance } from './mechanisms/minecart';
import { resolveLevel } from './resolveLevel';
import { mergeSnap, emptyFrame, NetMirror, promoteMirror } from './netSnapshot';
import { TILE } from './grid';
import { NO_INPUT, type HeroInput } from './types';
import { World, type PartySeat, type WorldOptions } from './world';

const content = getContent();
const KIT: Record<ClassId, HeroWeapon> = { guardian: 'sword', ranger: 'bow', mage: 'wand', assassin: 'dagger', alchemist: 'bubbler', beastmaster: 'whistle' };
const CLASSES = Object.keys(KIT) as ClassId[];
const seatOf = (cls: ClassId, pet: string | null = null): PartySeat => ({ stats: baseStats(content.classes.get(cls)!, content.progression, 40), weapon: KIT[cls], hasShield: cls === 'guardian', skills: skillsFor(content, cls, 40), petId: pet });
const PET = [...content.petById.keys()][0]!;
const level = () => bossArena('forest', 20)!.level;
const mk = (seats: PartySeat[], o: Partial<WorldOptions> = {}) =>
  new World(level(), content, { seed: 'g1', party: seats, partyCap: 6, creepLive: true, classKit: true, partyEase: true, coopQuests: true, buffDrops: true, ...o });
const party = (n: number) => Array.from({ length: n }, (_, i) => seatOf(CLASSES[i % 6]!, PET));
const idle = (w: World, n = 1) => {
  for (let k = 0; k < n; k++) w.step(w.heroes.map(() => NO_INPUT));
};
const mob = (w: World, at: { x: number; y: number }) => {
  const def = [...content.enemies.values()].find((d) => d.regionId === 'forest')!;
  return w.spawnEnemy(def.id, Math.floor(at.x / TILE), Math.floor(at.y / TILE));
};

/** Nhét đủ mọi thứ một bé có thể để lại trong World dưới chỗ `i`. */
function dirty(w: World, i: number) {
  const h = w.heroes[i]!;
  const at = { ...h.pos };
  const t = w.time + 60_000;
  Object.assign(h, { mana: 1, hp: 3, cooldownUntil: { K: t, L: t, SPACE: t }, stealthUntil: t, veilUntil: t, shadowUntil: t, starShieldUntil: t, itemShieldUntil: t, gearShield: 50, gearShieldUntil: t, helpCdUntil: t, whistleHits: 2, clawStreak: 2, lastSafeId: 'x' });
  h.addAlchBuff(`${i}:x`, 'damage', 0.2, t, w.time);
  h.buffUntil.damage = t;
  w.beasts.push({ id: 900 + i, kind: 'bear', form: 0, seat: i, x: at.x, y: at.y, r: 60, from: w.time, until: t, every: 500, nextAt: w.time + 500, dmg: 5, pull: 0, rootMs: 0, markMul: 0, rooted: new Set(), fx: 'slash' });
  w.strikes.push({ at: t, x: at.x, y: at.y, r: 40, dmg: 10, fx: 'slash', seat: i });
  w.roots.push({ id: 700 + i, x: at.x, y: at.y, r: 30, until: t, ms: 500, seat: i });
  w.barriers.push({ id: 800 + i, a: at, b: at, until: t, fx: 'anchor', ownerSeat: i, blocksMove: false, blocksHits: true, half: 8 });
  w.slowZones.push({ x: at.x, y: at.y, r: 40, until: t, mul: 0.5, seat: i });
  w.heroShots.push({ id: 950 + i, ownerSeat: i, pos: { ...at }, prev: { ...at }, vel: { x: 1, y: 0 }, radius: 4, damage: 1, rangeLeft: 999, pierceLeft: 0, hit: new Set(), fx: 'arrow', aoeRadius: 0, aoeDamage: 0, stunMs: 0, healPct: 0, bounceLeft: 0, bounceDamage: 0, bounceRange: 0, pierceMul: 1 });
  const e = mob(w, at);
  Object.assign(e, { targetSeat: i, hitMask: 1 << i, poisonStacks: 2, poisonSeat: i, poisonDmg: 3, poisonUntil: t, poisonNextAt: t });
  const b = w.boss!;
  b.targetSeat = i;
  b.healedMask |= 1 << i;
  (b as unknown as { dealt: number[] }).dealt[i] = 123;
  Object.assign(b, { poisonStacks: 2, poisonSeat: i, poisonDmg: 3, poisonUntil: t, poisonNextAt: t });
  w.usedSafes.add(i === 0 ? 'safe1' : `safe1#${i}`);
  for (const q of w.quests) (q.vals ??= {})[`p${i}`] = w.time + 1;
  const o = w.heroes[(i + 1) % w.heroes.length]!;
  o.reviveBy = i;
  o.reviveMs = 400;
}

/** Mọi thứ World đang nhớ về chỗ `i` (ngoài anh hùng) — sau khi thay phải rỗng. */
function traces(w: World, i: number) {
  const b = w.boss!;
  return {
    beasts: w.beasts.filter((x) => x.seat === i).length,
    strikes: w.strikes.filter((x) => x.seat === i).length,
    roots: w.roots.filter((x) => x.seat === i).length,
    barriers: w.barriers.filter((x) => x.ownerSeat === i).length,
    zones: w.slowZones.filter((x) => x.seat === i).length,
    shots: w.heroShots.filter((x) => x.ownerSeat === i).length,
    target: w.enemies.filter((e) => e.targetSeat === i).length + (b.targetSeat === i ? 1 : 0),
    hitMask: w.enemies.filter((e) => e.hitMask & (1 << i)).length,
    poison: w.enemies.filter((e) => e.poisonStacks > 0 && e.poisonSeat === i).length + (b.poisonStacks > 0 && b.poisonSeat === i ? 1 : 0),
    healed: b.healedMask & (1 << i),
    dealt: (b as unknown as { dealt: number[] }).dealt[i] ?? 0,
    safes: [...w.usedSafes].filter((k) => (i === 0 ? !k.includes('#') : k.endsWith(`#${i}`))).length,
    presses: w.quests.filter((q) => q.vals?.[`p${i}`] !== undefined).length,
    reviving: w.heroes.filter((h) => h.reviveBy === i).length,
  };
}
const CLEAN = { beasts: 0, strikes: 0, roots: 0, barriers: 0, zones: 0, shots: 0, target: 0, hitMask: 0, poison: 0, healed: 0, dealt: 0, safes: 0, presses: 0, reviving: 0 };
const heroJson = (w: World, i: number) => JSON.parse(JSON.stringify(w.heroes[i])) as Record<string, unknown>;

describe.each([3, 6])('ván %i bé: ghế thay = ghế vào mới hoàn toàn', (n) => {
  it.each(CLASSES)('bé mới nghề %s không thừa hưởng gì, cả khi cờ nhẹ đi bật hoặc tắt', (cls) => {
    for (const partyEase of [true, false]) {
      const kid = seatOf(cls, PET);
      const fresh = mk(party(n - 1), { partyEase });
      const w = mk(party(n), { partyEase });
      idle(fresh, 30);
      idle(w, 30);
      dirty(w, n - 1);
      w.retireSeat(n - 1);
      w.replaceSeat(n - 1, kid);
      fresh.addSeat(kid);
      expect(heroJson(w, n - 1)).toEqual(heroJson(fresh, n - 1));
      expect(traces(w, n - 1)).toEqual(CLEAN);
      expect(w.pets.map((p) => [p.ownerSeat, p.kind])).toEqual(fresh.pets.map((p) => [p.ownerSeat, p.kind]));
      expect([w.partyN, w.powerN, w.scale]).toEqual([n, n, fresh.scale]);
      expect(w.creep).toEqual(fresh.creep);
      idle(w, 120); // chạy tiếp không lỗi, không "sống lại" thứ gì của bé cũ
      expect(w.beasts.filter((b) => b.id === 900 + n - 1)).toEqual([]);
    }
  });
});

describe('thay chỗ ở các thời điểm khó', () => {
  it('thay ghế 0: đứng cạnh đội, pet vẫn xếp theo thứ tự ghế', () => {
    const w = mk(party(3));
    idle(w, 10);
    w.heroes[1]!.checkpoint = { x: w.heroes[1]!.checkpoint.x + TILE, y: w.heroes[1]!.checkpoint.y };
    dirty(w, 0);
    w.retireSeat(0);
    w.replaceSeat(0, seatOf('mage', PET));
    expect(w.heroes[0]!.checkpoint.x).toBeCloseTo(w.heroes[1]!.checkpoint.x, -2);
    expect(traces(w, 0)).toEqual(CLEAN);
    expect(w.pets.map((p) => p.ownerSeat)).toEqual([0, 1, 2]);
  });

  it('bé cũ không có pet / bé mới không có pet', () => {
    const w = mk(party(3));
    w.retireSeat(1);
    w.replaceSeat(1, seatOf('mage'));
    expect(w.pets.map((p) => p.ownerSeat)).toEqual([0, 2]);
    w.retireSeat(1);
    w.replaceSeat(1, seatOf('mage', PET));
    expect(w.pets.map((p) => p.ownerSeat)).toEqual([0, 1, 2]);
  });

  it('lúc bé cũ đang ngã và cả đội còn lại cũng ngã: bé mới đứng, ván không đặt lại', () => {
    const w = mk(party(3));
    for (const h of w.heroes) (h.hp = 1), w.damageHero(1e9, { x: h.pos.x + 8, y: h.pos.y }, 0, h);
    expect(w.heroes.map((h) => h.state)).toEqual(['down', 'down', 'down']);
    w.retireSeat(2);
    w.replaceSeat(2, seatOf('ranger'));
    const h = w.heroes[2]!;
    expect([h.state, h.hp, h.removed]).toEqual(['idle', h.maxHp, false]);
    idle(w, 5);
    expect(w.heroes[2]!.state).toBe('idle');
  });

  it('lúc đang đánh trùm: máu trùm, trạng thái trùm giữ nguyên; bé mới ngã thì trùm được hồi như bé mới', () => {
    const w = mk(party(3));
    const b = w.boss!;
    for (const h of w.heroes) h.pos = { x: b.pos.x - 3 * TILE, y: b.pos.y };
    idle(w, 60);
    expect(b.state).not.toBe('dormant');
    b.hp = Math.round(b.maxHp * 0.8);
    const before = [b.hp, b.maxHp, b.state, b.phase];
    dirty(w, 2);
    w.retireSeat(2);
    w.replaceSeat(2, seatOf('assassin'));
    expect([b.hp, b.maxHp, b.state, b.phase]).toEqual(before);
    expect(traces(w, 2)).toEqual(CLEAN);
  });

  it('chìa của đội không mất theo bé cũ', () => {
    const w = mk(party(3));
    w.heroes[2]!.keys = 2;
    w.retireSeat(2);
    w.replaceSeat(2, seatOf('mage'));
    expect(w.partyKeys).toBe(2);
    const solo = mk(party(3));
    solo.retireSeat(0);
    solo.retireSeat(1);
    solo.heroes[2]!.keys = 1;
    solo.retireSeat(2);
    solo.replaceSeat(2, seatOf('mage'));
    expect(solo.partyKeys).toBe(1);
  });

  it('cỗ máy: hàng đợi, lớp tích, lane của bé cũ bị bỏ; chỗ khác giữ', () => {
    const en = new Engines({ lanes: [null, { kind: 'stack', params: {} } as never, null] });
    (en.queues[1] ??= []).push({ seat: 1, kind: 'stack', uid: 1, x: 0, y: 0, depth: 0, power: 1 });
    en.layers[0] = 4;
    en.layers[1] = 5;
    en.stacks.set(9, [2, 3]);
    en.forgetSeat(1);
    expect([en.queues[1], en.layers, en.stacks.get(9), en.lanes[1]]).toEqual([[], [4, 0], [2, 0], null]);
  });

  it('xe mỏ đang chở bé cũ: bé mới không bị kéo theo', () => {
    const seed = Array.from({ length: 40 }, (_, k) => `m${k}`).find((m) => resolveLevel(content, `gen:crystal_mine:${m}`, 11).level.spawns.some((x) => x.kind === 'mcart'))!;
    const w = new World(resolveLevel(content, `gen:crystal_mine:${seed}`, 11).level, content, { seed: 's', party: party(3) });
    const cart = (w.mechs.find((m) => m.id === MINECART_ID)!.inst as MineCartInstance).carts[0]!;
    cart.riding = [0, 2];
    w.retireSeat(2);
    w.replaceSeat(2, seatOf('mage'));
    expect(cart.riding).toEqual([0]);
  });

  it('ghế không có hoặc thiếu chỉ số: ném lỗi', () => {
    const w = mk(party(3));
    expect(() => w.replaceSeat(3, seatOf('mage'))).toThrow();
    expect(() => w.replaceSeat(1, {} as PartySeat)).toThrow();
  });

  it('đổi chủ phòng sau khi thay: chủ mới không dựng lại gì của bé cũ', () => {
    const seats = party(3);
    const host = mk(seats);
    host.netSnapshot();
    const guest = mk(seats);
    const mirror = new NetMirror(guest);
    let frame = emptyFrame();
    const sync = () => {
      frame = mergeSnap(frame, JSON.parse(JSON.stringify(host.netSnapshot())) as Record<string, unknown>);
      mirror.apply(frame, null, 0, frame.t);
    };
    idle(host, 10);
    dirty(host, 2);
    sync();
    host.retireSeat(2);
    const kid = seatOf('mage');
    host.replaceSeat(2, kid);
    guest.replaceSeat(2, kid);
    idle(host, 1);
    sync();
    const next = promoteMirror(mirror, frame, [seats[0], seats[1], kid], 'x', null);
    const h = next.heroes[2]!;
    expect([h.alchBuff, h.itemShieldUntil, h.stealthUntil, h.veilUntil, h.shadowUntil]).toEqual([[], 0, 0, 0, 0]);
  });
});

// ------------------------------------------------------------------ 200 chuỗi vào / rời

const rand = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const plain = (_k: string, v: unknown) => (v instanceof Set ? [...v] : v);
/** Mã trạng thái của máy chạy sim. */
const state = (w: World) =>
  JSON.stringify(
    [
      w.tick, w.heroes, w.beasts, w.strikes, w.roots, w.barriers, w.slowZones, w.heroShots, w.quests, [...w.usedSafes], w.creep, w.partyN, w.powerN,
      w.pets.map((p) => [p.ownerSeat, p.kind, p.pos]),
      w.enemies.map((e) => [e.uid, e.pos, e.hp, e.maxHp, e.state, e.targetSeat, e.hitMask, e.poisonStacks, e.poisonSeat]),
      w.boss && [w.boss.pos, w.boss.hp, w.boss.state, w.boss.healedMask, w.boss.targetSeat, (w.boss as unknown as { dealt: number[] }).dealt],
    ],
    plain,
  );
/** Bản ghi anh hùng như một máy khách đang nhớ, bỏ các mốc đã qua. */
function seen(rec: Record<string, unknown> | undefined, t: number) {
  const r: Record<string, unknown> = { ...rec };
  const live = (v: unknown) => (v as number[]).some((x) => x > t);
  if (r['st'] && !live(r['st'])) delete r['st'];
  if (r['ab'] && !live((r['ab'] as number[]).slice(0, 3))) delete r['ab'];
  if (!(Number(r['sdu']) > t)) delete r['sdu'];
  if (!(Number(r['isu']) > t)) delete r['isu'];
  const abs = (JSON.parse(String(r['abs'] ?? '[]')) as number[][]).filter((b) => b[3]! > t);
  if (abs.length) r['abs'] = JSON.stringify(abs);
  else delete r['abs'];
  return r;
}

describe('200 chuỗi vào / rời ngẫu nhiên: mọi máy cùng mã trạng thái ở mọi nhịp', () => {
  const count = { leave: 0, away: 0, back: 0, replace: 0, replaceDown: 0, ticks: 0 };
  it.each(Array.from({ length: 8 }, (_, k) => k))('lô %i (25 chuỗi)', (batch) => {
    for (let s = batch * 25; s < batch * 25 + 25; s++) {
      const R = rand(s + 1);
      const pick = <T>(a: readonly T[]) => a[Math.floor(R() * a.length)]!;
      const n = s % 2 ? 6 : 3;
      const kid = () => seatOf(pick(CLASSES), R() < 0.5 ? PET : null);
      const seats = Array.from({ length: n }, kid);
      const opts = { seed: `r${s}`, partyEase: s % 4 < 2 };
      const a = mk(seats, opts);
      const b = mk(seats, opts);
      a.netSnapshot();
      const guest = mk(seats, opts);
      const mirror = new NetMirror(guest);
      let frame = emptyFrame();
      const all = [a, b];
      const boss = a.boss!.pos;
      for (const w of [...all, guest]) for (const h of w.heroes) h.pos = { x: boss.x - (3 + (h.seat % 3)) * TILE, y: boss.y + ((h.seat % 5) - 2) * TILE * 0.6 };
      for (const w of all) for (let k = 0; k < 3; k++) mob(w, { x: boss.x - 5 * TILE, y: boss.y + (k - 1) * TILE });
      frame = mergeSnap(frame, JSON.parse(JSON.stringify(a.netFull())) as Record<string, unknown>);
      let inputs: HeroInput[] = [];
      for (let tick = 0; tick < 150; tick++) {
        const i = Math.floor(R() * n);
        const roll = R();
        const h = a.heroes[i]!;
        if (roll < 0.04 && !h.removed) {
          count.leave++;
          for (const w of all) w.retireSeat(i);
        } else if (roll < 0.06 && !h.removed) {
          count.away++;
          for (const w of all) w.removeSeat(i);
        } else if (roll < 0.08 && h.removed) {
          count.back++;
          for (const w of all) w.rejoinSeat(i);
        } else if (roll < 0.16 && h.removed) {
          count.replace++;
          if (h.state === 'down') count.replaceDown++;
          const seat = kid();
          for (const w of [...all, guest]) w.replaceSeat(i, seat);
          expect(traces(a, i), `chuỗi ${s} nhịp ${tick}`).toEqual(CLEAN);
        } else if (roll < 0.19 && h.state !== 'down') {
          for (const w of all) (w.heroes[i]!.hp = 1), w.damageHero(1e9, { x: w.heroes[i]!.pos.x + 8, y: w.heroes[i]!.pos.y }, 0, w.heroes[i]!);
        }
        if (tick % 10 === 0)
          inputs = Array.from({ length: n }, () => ({ mx: pick([-1, 0, 0, 1]), my: pick([-1, 0, 0, 1]), attack: R() < 0.6, interact: R() < 0.1, skill: pick([null, 'K', 'L', 'SPACE'] as const), revive: R() < 0.1 }));
        for (const w of all) w.step(inputs);
        count.ticks++;
        expect(state(b) === state(a), `chuỗi ${s} nhịp ${tick}: hai máy chạy sim lệch nhau`).toBe(true);
        if (tick % 3 === 2) {
          frame = mergeSnap(frame, JSON.parse(JSON.stringify(a.netSnapshot())) as Record<string, unknown>);
          mirror.apply(frame, null, 0, frame.t);
          const full = JSON.parse(JSON.stringify(a.netFull())) as { h: Record<string, Record<string, unknown>> };
          for (let k = 0; k < n; k++) expect(seen(frame.h[k], a.time), `chuỗi ${s} nhịp ${tick} ghế ${k}`).toEqual(seen(full.h[k], a.time));
          const look = (w: World) => [w.heroes.map((x) => [x.seat, Math.round(x.hp), x.keys, x.removed, x.state, x.weapon]), w.pets.map((p) => [p.ownerSeat, p.kind]), w.beasts.length];
          expect(look(guest), `chuỗi ${s} nhịp ${tick}: máy khách`).toEqual(look(a));
        }
      }
    }
  });

  it('chuỗi thật sự có đủ loại sự kiện', () => {
    console.log(JSON.stringify(count));
    expect(count.leave).toBeGreaterThan(300);
    expect(count.replace).toBeGreaterThan(300);
    expect(count.replaceDown).toBeGreaterThan(10);
    expect(count.back).toBeGreaterThan(20);
  });
});
