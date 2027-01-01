// GT-3 (TECH-099 §5.2, US-099 mục 4): đòn thường của Còi Thú, Trượng Bạn Thú, Roi Dây Leo. Số đọc từ content.
import { describe, expect, it } from 'vitest';
import { getContent, WeaponType } from '@/content';
import { baseStats } from '@/domain/character/stats';
import type { Enemy } from './enemy';
import { TILE } from './grid';
import { RANGED_WEAPONS, MELEE_WEAPONS, type HeroWeapon } from './hero';
import { parseAsciiLevel } from './level';
import { NO_INPUT, type SimEvent } from './types';
import { STEP_MS, World } from './world';

const content = getContent();
const cfg = content.combat;
const stats = baseStats(content.classes.get('beastmaster')!, content.progression, 5);
const BIG = ['###################', '#.................#', '#.................#', '#.................#', '#...P.............#', '#.................#', '#.................#', '#.................#', '###################'];
const ms = (t: number) => Math.ceil(t / STEP_MS);

const mk = (weapon: HeroWeapon) => {
  const w = new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed: 's', heroStats: stats });
  w.enemies.length = 0;
  w.hero.weapon = weapon;
  w.hero.setFacing(1, 0);
  return w;
};
const step = (w: World, n = 1, attack = false) => {
  const ev: SimEvent[] = [];
  for (let i = 0; i < n; i++) {
    w.step(attack ? { ...NO_INPUT, attack: true } : NO_INPUT);
    ev.push(...w.drainEvents());
  }
  return ev;
};
/** Bấm một lần rồi chờ đòn bay tới. */
const attackOnce = (w: World) => [...step(w, 1, true), ...step(w, ms(1100))];
/** Quái đứng yên tại (dx, dy) px so với bé, máu rất lớn, giáp 0. */
function foe(w: World, dx: number, dy: number, still = true): Enemy {
  const h = w.hero;
  const e = w.spawnEnemy('moss_wolf', Math.floor((h.pos.x + dx) / TILE), Math.floor((h.pos.y + dy) / TILE));
  if (still) Object.assign(e, { def: { ...e.def, speed: 0, chaseSpeed: 0, sightTiles: 0.01 } });
  e.pos.x = h.pos.x + dx;
  e.pos.y = h.pos.y + dy;
  e.prev.x = e.pos.x;
  e.prev.y = e.pos.y;
  e.home = { ...e.pos };
  e.hp = e.maxHp = 1e7;
  e.defense = 0;
  return e;
}
/** Đặt lại chỗ đứng (đòn đẩy lùi làm quái xa dần qua nhiều đòn). */
const put = (w: World, e: Enemy, dx: number, dy = 0) => {
  e.pos.x = e.prev.x = w.hero.pos.x + dx;
  e.pos.y = e.prev.y = w.hero.pos.y + dy;
};
const lost = (e: Enemy) => e.maxHp - e.hp;
const pups = (ev: SimEvent[]) => ev.filter((e) => e.type === 'heroShot' && e.fx === 'beast_pup').length;
const enemyHits = (ev: SimEvent[]) => ev.filter((e) => e.type === 'enemyHit') as Extract<SimEvent, { type: 'enemyHit' }>[];

describe('kiểu vũ khí', () => {
  it('mọi WeaponType thuộc đúng một nhóm: bắn hoặc cận chiến', () => {
    const all = [...RANGED_WEAPONS, ...MELEE_WEAPONS] as string[];
    expect([...all].sort()).toEqual([...WeaponType.options].sort());
    expect(MELEE_WEAPONS).toContain('vinewhip');
  });
  it('dữ liệu của Kane nạp được đủ trường', () => {
    expect(cfg.ranged.whistle).toMatchObject({ rangeTiles: 5, damageMul: 1.2, beastEvery: 3, beastMul: 0.9 });
    expect(cfg.ranged.beaststaff).toMatchObject({ rangeTiles: 5, aoeRadius: 64, aoeMul: 1, damageMul: 2.9 });
    expect(cfg.vinewhip).toMatchObject({ range: 192, arcDeg: 100, windupMs: 400, recoverMs: 450, damageMul: 3.1, rootMs: 500 });
  });
});

describe('Còi Thú (AC-099-4-3, 4-4)', () => {
  it('sóng còi tầm 5 ô; nút Còi Vang +10 % tầm', () => {
    const far = (range: number) => {
      const w = mk('whistle');
      w.hero.shotRange = range;
      const e = foe(w, 385, 0);
      attackOnce(w);
      return lost(e);
    };
    expect(far(0)).toBe(0);
    expect(far(0.1)).toBeGreaterThan(0);
  });

  it('2 đòn trúng và 1 đòn trượt chưa gọi thú; đòn trúng thứ ba gọi đúng 1 con cắn đúng mục tiêu, đếm về 0', () => {
    const w = mk('whistle');
    const e = foe(w, 3 * TILE, 0);
    const first = [...attackOnce(w), ...(put(w, e, 3 * TILE), attackOnce(w))];
    w.hero.setFacing(-1, 0);
    const miss = attackOnce(w);
    w.hero.setFacing(1, 0);
    expect(pups([...first, ...miss])).toBe(0);
    expect(w.hero.whistleHits).toBe(2);
    put(w, e, 3 * TILE);
    const third = attackOnce(w);
    expect(pups(third)).toBe(1);
    const dmg = enemyHits(third).map((h) => h.damage);
    expect(dmg).toHaveLength(2); // sóng còi + thú nhỏ
    expect(dmg[1]! / dmg[0]!).toBeLessThan(0.95); // 0,9 so với 1,2 (dao động sát thương ±10 %)
    expect(w.hero.whistleHits).toBe(0); // đòn của thú không được đếm
    expect(w.heroShots).toHaveLength(0);
  });

  it('thú nhỏ sát thương atk × 0,9, nhanh theo nút Còi Gấp', () => {
    const w = mk('whistle');
    w.hero.projSpeed = 0.06;
    foe(w, 3 * TILE, 0);
    w.hero.whistleHits = 2;
    step(w, 1, true);
    for (let i = 0; i < 60 && !w.heroShots.some((s) => s.fx === 'beast_pup'); i++) step(w);
    const pup = w.heroShots.find((s) => s.fx === 'beast_pup')!;
    expect(pup.damage).toBe(Math.round(w.hero.atk * 0.9));
    expect(Math.hypot(pup.vel.x, pup.vel.y)).toBeCloseTo(480 * 1.06);
  });

  it('đổi vũ khí hoặc ngã: bộ đếm về 0', () => {
    const w = mk('whistle');
    w.hero.whistleHits = 2;
    w.hero.weapon = 'vinewhip';
    step(w);
    expect(w.hero.whistleHits).toBe(0);
    w.hero.weapon = 'whistle';
    w.hero.whistleHits = 2;
    w.hero.hp = 1;
    w.damageHero(1e6, { x: w.hero.pos.x + 10, y: w.hero.pos.y }, 0, w.hero);
    expect(w.hero.state).toBe('down');
    expect(w.hero.whistleHits).toBe(0);
  });
});

describe('Trượng Bạn Thú (AC-099-4-5, 4-6, 8-9)', () => {
  const blast = (radius: number) => {
    const w = mk('beaststaff');
    w.hero.shotRadius = radius;
    const target = foe(w, 3 * TILE, 0);
    const near = foe(w, 3 * TILE + 20, 55);
    const edge = foe(w, 3 * TILE, -105);
    return { ev: attackOnce(w), target, near, edge };
  };
  it('nổ vùng: mỗi quái trong bán kính nhận đúng 1 đòn; ngoài bán kính không', () => {
    const { ev, target, near, edge } = blast(0);
    const count = (e: Enemy) => enemyHits(ev).filter((h) => h.uid === e.uid).length;
    expect([count(target), count(near), count(edge)]).toEqual([1, 1, 0]);
  });
  it('Chỉ Rộng: bán kính +0,5 ô', () => {
    expect(lost(blast(TILE / 2).edge)).toBeGreaterThan(0);
  });
  it('giữ đánh 6 s: ít đòn hơn Còi Thú', () => {
    const count = (weapon: HeroWeapon) => step(mk(weapon), ms(6000), true).filter((e) => e.type === 'heroAttack').length;
    expect(count('beaststaff')).toBeLessThan(count('whistle'));
    expect(count('beaststaff')).toBeLessThanOrEqual(8);
  });
});

