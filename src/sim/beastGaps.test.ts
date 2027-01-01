// K-260101-11 (K993 mục 3: BT-1, 3, 7, 9, 12): chiêu và dữ liệu THẬT của Người Gọi Thú; số theo US-099 / TC-099.
import { describe, expect, it } from 'vitest';
import { getContent, type SkillDef } from '@/content';
import { kitPool } from '@/domain/character/classKit';
import { baseStats } from '@/domain/character/stats';
import type { Enemy } from './enemy';
import { TILE } from './grid';
import type { HeroWeapon } from './hero';
import { parseAsciiLevel } from './level';
import { getSkill } from './skills';
import { NO_INPUT, type SimEvent } from './types';
import { STEP_MS, World } from './world';

const content = getContent();
const WS = ['whistle', 'beaststaff', 'vinewhip'] as const;
const stats = baseStats(content.classes.get('beastmaster')!, content.progression, 50);
const BIG = Array.from({ length: 31 }, (_, y) => (y === 0 || y === 30 ? '#'.repeat(31) : '#' + Array.from({ length: 29 }, (_, x) => (y === 15 && x === 14 ? 'P' : '.')).join('') + '#'));
const ms = (t: number) => Math.ceil(t / STEP_MS);

const mk = (weapon: HeroWeapon, o: { n?: 2 | 3; atk?: number; elements?: boolean } = {}) => {
  const s = { ...stats, ...(o.atk ? { atk: o.atk } : {}) };
  const w = new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed: 's', classKit: true, ...(o.elements ? { elements: true } : {}), ...(o.n ? { party: Array.from({ length: o.n }, () => ({ stats: s })) } : { heroStats: s }) });
  w.enemies.length = 0;
  w.rng.next = () => 0.5;
  for (const h of w.heroes) {
    h.weapon = weapon;
    h.manaRegen = 0;
    h.pos = { x: h.pos.x + 2 * TILE, y: h.pos.y }; // rời ô P (dấu an toàn)
    h.setFacing(1, 0);
  }
  return w;
};
const real = (base: string, weapon: string, lv = 50): SkillDef => {
  const id = base === 'intro' ? 'wolf_call_intro' : `kit_beastmaster_${base}${weapon === 'whistle' ? '' : `_${weapon}`}`;
  const s = base === 'intro' ? content.skills.get(id) : kitPool(content, 'beastmaster', lv, weapon).find((x) => x.id === id);
  expect(s, id).toBeDefined();
  return { ...s!, key: 'K' } as SkillDef;
};
const step = (w: World, n = 1, input: Partial<typeof NO_INPUT> = NO_INPUT) => {
  const ev: SimEvent[] = [];
  for (let i = 0; i < n; i++) {
    const full = { ...NO_INPUT, ...input };
    w.step(w.heroes.length > 1 ? w.heroes.map(() => full) : full);
    ev.push(...w.drainEvents());
  }
  return ev;
};
function foe(w: World, dx: number, dy = 0): Enemy {
  const h = w.heroes[0]!;
  const e = w.spawnEnemy('moss_wolf', Math.floor((h.pos.x + dx) / TILE), Math.floor((h.pos.y + dy) / TILE));
  Object.assign(e, { def: { ...e.def, speed: 0, chaseSpeed: 0, sightTiles: 0.01 } });
  e.pos.x = e.prev.x = h.pos.x + dx;
  e.pos.y = e.prev.y = h.pos.y + dy;
  e.home = { ...e.pos };
  e.hp = e.maxHp = 1e7;
  e.defense = 0;
  return e;
}
const lost = (e: Enemy) => e.maxHp - e.hp;

/** [chiêu, cấp, vũ khí, tầm ô, mana, hồi ms] */
const RUSH = [
  ['intro', 5, 'whistle', 6, 12, 4500],
  ['intro', 5, 'beaststaff', 6, 12, 4500],
  ['intro', 5, 'vinewhip', 6, 12, 4500],
  ['sinhvat_10', 50, 'whistle', 7, 16, 5000],
  ['sinhvat_10', 50, 'beaststaff', 7, 18, 5500],
  ['sinhvat_10', 50, 'vinewhip', 7, 18, 5400],
] as const;

describe('BT-1 · thú chớp bằng chiêu thật (AC-099-2-1, 2-4)', () => {
  it.each(RUSH)('%s cấp %i %s: nhả sau castMs 300 ms, sói xuất phát từ chỗ bé, tới quái gần nhất rồi tan', (base, lv, weapon) => {
    const s = real(base, weapon, lv);
    expect(s.castMs).toBe(300);
    const w = mk(weapon);
    w.hero.skills = { K: s };
    const near = foe(w, -150, 60);
    foe(w, 250, 0);
    const from = { ...w.hero.pos };
    let cast = -1;
    let shot = -1;
    let off = -1;
    const hit: number[] = [];
    for (let i = 0; i < 150; i++) {
      const ev = step(w, 1, i === 0 ? { ...NO_INPUT, skill: 'K' } : NO_INPUT);
      if (cast < 0 && ev.some((e) => e.type === 'skillCast')) cast = w.time;
      if (shot < 0 && w.heroShots.length) {
        shot = w.time;
        off = Math.hypot(w.heroShots[0]!.prev.x - from.x, w.heroShots[0]!.prev.y - from.y);
      }
      for (const e of ev) if (e.type === 'enemyHit') hit.push(e.uid);
    }
    expect(shot - cast).toBeGreaterThanOrEqual(300 - STEP_MS);
    expect(shot - cast).toBeLessThanOrEqual(400);
    expect(off).toBeLessThanOrEqual(TILE / 2);
    expect(hit).toEqual([near.uid]);
    expect(w.heroShots).toHaveLength(0);
  });

  it.each(RUSH)('%s cấp %i %s: không quái, 4 hướng: tầm %i ô, mana %i, hồi %i ms', (base, lv, weapon, tiles, mana, cd) => {
    for (const [fx, fy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const w = mk(weapon);
      w.hero.skills = { K: real(base, weapon, lv) };
      w.hero.setFacing(fx, fy);
      const m0 = w.hero.mana;
      step(w, 1, { ...NO_INPUT, skill: 'K' });
      expect(w.hero.cooldownUntil.K! - w.time).toBeCloseTo(cd, -2);
      let a: { x: number; y: number } | undefined;
      let b = { x: 0, y: 0 };
      for (let i = 0; i < 150; i++) {
        step(w);
        const p = w.heroShots[0];
        if (!p) continue;
        a ??= { ...p.prev };
        b = { ...p.pos };
        expect([Math.sign(p.vel.x), Math.sign(p.vel.y)]).toEqual([fx, fy]);
      }
      const flown = Math.hypot(b.x - a!.x, b.y - a!.y) / TILE;
      expect(flown, `hướng ${fx},${fy}`).toBeGreaterThan(tiles - 0.25);
      expect(flown, `hướng ${fx},${fy}`).toBeLessThanOrEqual(tiles);
      expect(m0 - w.hero.mana).toBe(mana);
      expect(w.heroShots).toHaveLength(0);
    }
  });
});

describe('BT-1 · vật thú: hết hạn và chủ ngã (AC-099-2-4, 2-7)', () => {
  const KINDS = [['sinhvat_20', 'bird', 8000], ['sinhvat_30', 'bear', 5000], ['thucvat_30', 'treant', 3000], ['thucvat_50', 'lifetree', 6000], ['thucvat_40', 'grove', 5000]] as const;
  it.each(KINDS.flatMap((k) => WS.map((w) => [...k, w] as const)))('%s %s %i ms · %s: tới hạn thì tan, 2 s sau không còn đòn / trói / kéo / hồi', (base, kind, dur, weapon) => {
    const w = mk(weapon);
    w.hero.skills = { K: real(base, weapon) };
    step(w, 1, { ...NO_INPUT, skill: 'K' });
    step(w, ms(400));
    const b = w.beasts[0]!;
    expect([b.kind, Math.round(b.until - b.from)]).toEqual([kind, dur]);
    const until = b.until;
    while (w.time < until - 2 * STEP_MS) step(w);
    expect(w.beasts).toHaveLength(1);
    while (w.time < until) step(w);
    expect(w.beasts).toHaveLength(0);
    step(w, ms(400)); // đòn đã hẹn trước khi hết hạn (nếu có) kịp rơi
    const e = foe(w, b.x - w.hero.pos.x + 100, b.y - w.hero.pos.y); // cách bé đủ xa để không bị đẩy vì đứng chồng
    w.hero.hp = 10;
    const at = { ...e.pos };
    const ev = step(w, ms(2000));
    expect(ev.filter((x) => x.type === 'enemyHit' || x.type === 'enemyStunned')).toEqual([]);
    expect([e.pos.x, e.pos.y, w.hero.hp]).toEqual([at.x, at.y, 10]);
  });

  it.each(WS)('%s: gấu đang kéo thì chủ ngã: 1 tick sau hết thú, quái không trôi thêm', (weapon) => {
    const w = mk(weapon, { n: 2 });
    step(w);
    const h = w.heroes[0]!;
    getSkill('beast_call').release(w, real('sinhvat_30', weapon), h);
    const b = w.beasts[0]!;
    const e = foe(w, b.x - h.pos.x + 100, b.y - h.pos.y);
    const x0 = e.pos.x;
    step(w, ms(900));
    expect(e.pos.x).toBeLessThan(x0 - 10);
    h.setState('down', w.time);
    h.hp = 0;
    h.downAt = w.time;
    h.downedUntil = w.time + 60_000;
    step(w);
    expect(w.beasts).toHaveLength(0);
    step(w, ms(300)); // hết đà của nhịp kéo cuối
    const x1 = e.pos.x;
    step(w, ms(1500));
    expect(e.pos.x).toBe(x1);
  });
});

describe('BT-3 · số thật ATK 100 (AC-099-3-2, 3-3)', () => {
  it.each([[undefined, 200], ['am', 250], ['doc', 160]] as const)('Gọi Sói dạng a lên quái hệ %s = %i', (element, want) => {
    const w = mk('whistle', { atk: 100, elements: true });
    w.hero.skills = { K: real('sinhvat_10', 'whistle') };
    const e = foe(w, 150);
    Object.assign(e, { def: { ...e.def, element } });
    step(w, 1, { ...NO_INPUT, skill: 'K' });
    step(w, ms(1500));
    expect(lost(e)).toBe(want);
  });
});

describe('BT-7 · dấu chim (AC-099-5-6)', () => {
  it.each(WS)('%s: 2 bé gọi chim, chưa mua nút: đòn 100 vẫn 100', (weapon) => {
    const w = mk(weapon, { n: 2 });
    const e = foe(w, 100);
    for (const h of w.heroes) getSkill('beast_call').release(w, real('sinhvat_20', weapon), h);
    step(w);
    expect(w.beasts.filter((b) => b.kind === 'bird')).toHaveLength(2);
    for (const seat of [0, 1]) {
      const hp = e.hp;
      w.hitEnemy(e, 100, w.heroes[seat]!.pos, 0, 0, { seat });
      expect(hp - e.hp).toBe(100);
    }
  });
});

describe('BT-9 · đòn cuối của ghế 0 (AC-099-6-3)', () => {
  it.each(['sinhvat_10', 'sinhvat_50'])('%s: 2 bé, ghế 0 gọi thú hạ quái → công của ghế 0', (base) => {
    const w = mk('whistle', { n: 2 });
    const e = foe(w, 150);
    e.hp = 1;
    w.heroes[1]!.pos = { ...w.heroes[0]!.pos };
    const s = real(base, 'whistle');
    getSkill(s.behavior).release(w, s, w.heroes[0]!);
    expect(step(w, ms(1500)).find((x) => x.type === 'enemyDefeated')).toMatchObject({ uid: e.uid, seat: 0 });
  });
});

describe('BT-12 · co-op 3 bé, đủ 6 loại thú (AC-099-10-10)', () => {
  it.each(WS)('%s: 10 chiêu thật, bé khác không đổi chỗ, máu, trạng thái, không bị đẩy', (weapon) => {
    const w = mk(weapon, { n: 3 });
    step(w);
    w.heroes.forEach((h, i) => {
      h.pos.y += (i - 1) * 50;
      h.hp = h.maxHp;
    });
    foe(w, 150);
    const others = () => JSON.stringify(w.heroes.slice(1).map((h) => [h.pos, h.hp, h.state, h.knock.until]));
    const before = others();
    const kinds = new Set<string>();
    for (const base of ['sinhvat_20', 'sinhvat_30', 'sinhvat_50', 'thucvat_30', 'thucvat_50', 'thucvat_40', 'sinhvat_40', 'thucvat_10', 'thucvat_20', 'sinhvat_10']) {
      const s = real(base, weapon);
      getSkill(s.behavior).release(w, s, w.heroes[0]!);
      for (const b of w.beasts) kinds.add(b.kind);
      for (let i = 0; i < ms(900); i++) {
        step(w);
        expect(others(), base).toBe(before);
      }
    }
    expect([...kinds].sort()).toEqual(['bear', 'bird', 'grove', 'lifetree', 'tiger', 'treant']);
  });
});
