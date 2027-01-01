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
const lost = (e: Enemy) => e.maxHp - e.hp;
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

