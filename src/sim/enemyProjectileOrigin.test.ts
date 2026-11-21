import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { NO_INPUT } from './types';
import { World } from './world';

const content = getContent();
const heroStats = baseStats(content.classes.get('guardian')!, content.progression, 5);
const rows = (n: number) => ['#'.repeat(n), ...Array.from({ length: n - 2 }, (_, i) => (i === 1 ? '#.P' + '.'.repeat(n - 4) + '#' : '#' + '.'.repeat(n - 2) + '#')), '#'.repeat(n)];
const mk = (r = rows(16)) => {
  const w = new World(parseAsciiLevel('t', 'forest', 1, r), content, { seed: 'o', heroStats });
  w.enemies.length = 0;
  return w;
};
const d = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

describe('điểm xuất phát đạn quái', () => {
  const s2 = Math.SQRT1_2;
  it.each([
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [s2, s2],
    [-s2, -s2],
  ])('fireProjectile: đạn nằm ở mép trước thân quái theo hướng (%f, %f), đoạn quét bắt đầu từ tâm', (dx, dy) => {
    const w = mk();
    const e = w.spawnEnemy('leaf_beetle', 8, 8);
    w.fireProjectile(e, { x: dx, y: dy });
    const p = w.projectiles[0]!;
    expect(p.pos.x).toBeCloseTo(e.pos.x + dx * e.radius, 6);
    expect(p.pos.y).toBeCloseTo(e.pos.y + dy * e.radius, 6);
    expect(d(p.pos, e.pos)).toBeCloseTo(e.radius, 6);
    expect(p.prev).toEqual({ x: e.pos.x, y: e.pos.y });
    expect(p.ownerUid).toBe(e.uid);
    // vận tốc cùng hướng với vector từ tâm quái tới điểm xuất phát
    expect(Math.atan2(p.vel.y, p.vel.x)).toBeCloseTo(Math.atan2(p.pos.y - e.pos.y, p.pos.x - e.pos.x), 6);
  });

  it.each([
    ['leaf_beetle', 'shooter'],
    ['tinh_the', 'fan'],
    ['phao_banh_rang', 'rivet'],
  ])('%s (%s): mọi đạn vừa bắn đều xuất phát tại thân quái, không ở xa hay ở sau lưng', (id) => {
    const w = mk();
    w.hero.pos = { x: 11 * TILE, y: 8 * TILE };
    const e = w.spawnEnemy(id, 5, 8);
    let checked = 0;
    for (let i = 0; i < 600 && checked < 3; i++) {
      const before = new Set(w.projectiles.map((p) => p.id));
      w.step(NO_INPUT);
      w.drainEvents();
      for (const p of w.projectiles) {
        if (before.has(p.id)) continue;
        const speed = Math.hypot(p.vel.x, p.vel.y);
        // Đạn mới sinh trong bước này đã bay ≤ 1 bước; tâm quái cũng có thể nhích ≤ 1 bước.
        const slack = (speed + e.def.speed) / 60 + 1;
        expect(d(p.pos, e.pos), `${id} đạn #${p.id}`).toBeLessThanOrEqual(e.radius + slack);
        // prev = điểm sinh (mép thân) nếu đạn đã bay 1 bước, hoặc tâm quái nếu chưa
        expect(d(p.prev, e.pos)).toBeLessThanOrEqual(e.radius + slack);
        // hướng bay hướng về phía anh hùng (nửa mặt phẳng trước), không bắn ngược
        const toHero = { x: w.hero.pos.x - e.pos.x, y: w.hero.pos.y - e.pos.y };
        expect(p.vel.x * toHero.x + p.vel.y * toHero.y).toBeGreaterThan(0);
        checked++;
      }
    }
    expect(checked, `${id} có bắn đạn`).toBeGreaterThan(0);
  });

  it('quái đứng sát tường bắn vào tường: đạn biến mất ngay, không lọt sang phía bên kia', () => {
    const w = mk();
    w.hero.pos = { x: 8 * TILE, y: 8 * TILE };
    const e = w.spawnEnemy('leaf_beetle', 8, 1);
    e.pos = { x: 8 * TILE + TILE / 2, y: TILE + e.radius + 0.5 }; // sát tường trên
    w.fireProjectile(e, { x: 0, y: -1 });
    for (let i = 0; i < 30; i++) w.step(NO_INPUT);
    expect(w.projectiles.length).toBe(0);
    expect(w.hero.hp).toBe(w.hero.maxHp);
  });
});
