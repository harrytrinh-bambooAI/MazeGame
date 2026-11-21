import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { NO_INPUT } from './types';
import { World } from './world';

const content = getContent();
const heroStats = baseStats(content.classes.get('guardian')!, content.progression, 5);
const open = (n: number) => ['#'.repeat(n), ...Array.from({ length: n - 2 }, (_, i) => (i === 1 ? '#.P' + '.'.repeat(n - 4) + '#' : '#' + '.'.repeat(n - 2) + '#')), '#'.repeat(n)];

function mk(rows = open(14)) {
  const w = new World(parseAsciiLevel('t', 'forest', 1, rows), content, { seed: 'p', heroStats });
  w.enemies.length = 0;
  return w;
}
const shot = (w: World, dir: { x: number; y: number }, o: Partial<Parameters<World['fireHeroShot']>[1]> = {}) => {
  const n = Math.hypot(dir.x, dir.y);
  return w.fireHeroShot({ x: dir.x / n, y: dir.y / n }, { speed: 600, rangeTiles: 12, radius: 8, damageMul: 1, fx: 'arrow', pierce: 0, aoeRadius: 0, aoeMul: 0, ...o });
};
const run = (w: World, steps: number) => {
  for (let i = 0; i < steps; i++) w.step(NO_INPUT);
  return w.drainEvents();
};

describe('đạn anh hùng: hướng + va chạm', () => {
  it.each([
    ['phải', 1, 0],
    ['trái', -1, 0],
    ['xuống', 0, 1],
    ['lên', 0, -1],
    ['chéo ↘', 1, 1],
    ['chéo ↖', -1, -1],
  ])('bay đúng hướng %s: vận tốc song song hướng bắn', (_n, dx, dy) => {
    const w = mk();
    w.hero.pos = { x: 7 * TILE, y: 7 * TILE };
    const s = shot(w, { x: dx, y: dy });
    const l = Math.hypot(dx, dy);
    expect(s.vel.x / 600).toBeCloseTo(dx / l, 5);
    expect(s.vel.y / 600).toBeCloseTo(dy / l, 5);
    run(w, 6);
    const c = w.heroShots[0]!;
    expect(Math.atan2(c.pos.y - w.hero.pos.y, c.pos.x - w.hero.pos.x)).toBeCloseTo(Math.atan2(dy, dx), 1);
  });

  it('trúng quái nằm chéo, và đạn rất nhanh (3000 px/s) không xuyên qua quái', () => {
    for (const speed of [600, 3000]) {
      const w = mk();
      w.hero.pos = { x: 3 * TILE + 32, y: 3 * TILE + 32 };
      const e = w.spawnEnemy('moss_wolf', 8, 8);
      e.aggro = false;
      e.freezeUntil = 1e9; // đứng yên
      e.hp = e.maxHp = 100000;
      const hp0 = e.hp;
      shot(w, { x: 5, y: 5 }, { speed, radius: 4 });
      const ev = run(w, 120);
      expect(ev.some((x) => x.type === 'heroShotGone')).toBe(true);
      expect(e.hp).toBeLessThan(hp0);
    }
  });

  it('đạn nhanh không xuyên tường (kể cả mỏng, đi chéo)', () => {
    const rows = ['##########', '#P.......#', '#........#', '#...###..#', '#...###..#', '#........#', '#........#', '##########'];
    for (const speed of [600, 4000, 9000]) {
      const w = mk(rows);
      w.hero.pos = { x: 1.5 * TILE, y: 1.5 * TILE };
      // Quái nằm ngay sau khối tường trên đường chéo (ô 5,5): đạn xuyên cao để chắc chắn nếu lọt qua sẽ trúng.
      const e = w.spawnEnemy('moss_wolf', 5, 5);
      e.aggro = false;
      e.freezeUntil = 1e9;
      e.hp = e.maxHp = 100000;
      shot(w, { x: 1, y: 1 }, { speed, pierce: 5, radius: 6 });
      const ev = run(w, 90);
      expect(ev.some((x) => x.type === 'heroShotGone')).toBe(true);
      expect(e.hp).toBe(e.maxHp);
    }
  });
});

describe('đạn quái: hướng + va chạm anh hùng', () => {
  const heroHits = (dx: number, dy: number, speed: number) => {
    const w = mk();
    w.hero.pos = { x: 7 * TILE, y: 7 * TILE };
    const e = w.spawnEnemy('moss_wolf', 1, 1);
    e.pos = { x: 7 * TILE - dx * 4 * TILE, y: 7 * TILE - dy * 4 * TILE };
    const keep = { ...e.def.attack };
    Object.assign(e.def.attack, { projectileSpeed: speed, projectileRadius: 4, projectileRangeTiles: 8 });
    w.fireProjectile(e, { x: dx, y: dy });
    const p = w.projectiles[0]!;
    expect(Math.atan2(p.vel.y, p.vel.x)).toBeCloseTo(Math.atan2(dy, dx), 5);
    let hit = false;
    for (let i = 0; i < 90 && !hit; i++) {
      w.step(NO_INPUT);
      for (const ev of w.drainEvents()) if (ev.type === 'projectileGone' && ev.hitHero) hit = true;
    }
    Object.assign(e.def.attack, keep); // trả lại định nghĩa dùng chung
    return hit;
  };
  const s2 = Math.SQRT1_2;
  it.each([
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [s2, s2],
    [-s2, s2],
    [s2, -s2],
  ])('trúng anh hùng khi bay theo (%f, %f), kể cả tốc độ 2500 px/s', (dx, dy) => {
    expect(heroHits(dx, dy, 200)).toBe(true);
    expect(heroHits(dx, dy, 2500)).toBe(true);
  });
});
