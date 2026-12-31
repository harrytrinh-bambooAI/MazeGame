// K-251231-590 · L2 Song Đoản Đao chỉ nhát đầu là đòn hiểm; M4 hướng quái = hướng về mục tiêu; Tiêu Nhanh / Tiêu Nảy chạy trong sim; L3 gói `st`.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { kitCombat } from '@/domain/character/classKit';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { NO_INPUT } from './types';
import { STEP_MS, World, type PartySeat } from './world';
import type { Enemy } from './enemy';

const content = getContent();
const stats = baseStats(content.classes.get('guardian')!, content.progression, 5);
const BIG = ['#########################', '#.......................#', '#.......................#', '#.......................#', '#.........P.............#', '#.......................#', '#.......................#', '#.......................#', '#########################'];
const seat: PartySeat = { stats: { ...stats, mana: 9999 } };
const mk = (n: 1 | 2 = 1) => new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed: 's', ...(n > 1 ? { party: [seat, seat] } : { heroStats: { ...stats, mana: 9999 } }) });
function foe(w: World, dx: number, dy: number): Enemy {
  const h = w.heroes[0]!;
  const e = w.spawnEnemy('moss_wolf', Math.floor((h.pos.x + dx) / TILE), Math.floor((h.pos.y + dy) / TILE));
  e.pos = { x: h.pos.x + dx, y: h.pos.y + dy };
  e.prev = { ...e.pos };
  e.home = { ...e.pos };
  e.hp = 1e9;
  e.defense = 0;
  e.cooldownUntil = 1e9;
  e.freezeUntil = 1e9;
  return e;
}
const swingHits = (w: World, e: Enemy) => {
  const hits: number[] = [];
  let hp = e.hp;
  for (let i = 0; i < Math.ceil(900 / STEP_MS); i++) {
    w.step({ ...NO_INPUT, ...(i === 0 ? { attack: true } : {}) } as typeof NO_INPUT);
    if (e.hp < hp) hits.push(hp - e.hp);
    hp = e.hp;
  }
  w.drainEvents();
  return hits;
};

describe('K-590 L2 · Song Đoản Đao: chỉ nhát đầu tính đòn hiểm', () => {
  it('đánh từ sau lưng quái: nhát 1 ×2,5, nhát 2 và 3 thường (~×1)', () => {
    const w = mk();
    w.hero.weapon = 'dagger';
    w.hero.backstabMul = 2.5;
    w.hero.setFacing(1, 0);
    const e = foe(w, 40, 0);
    e.facing = { x: 1, y: 0 }; // quái nhìn ra xa bé → bé ở sau lưng
    w.step(NO_INPUT);
    const h = swingHits(w, e);
    expect(h).toHaveLength(3);
    expect(h[0]! / h[1]!).toBeGreaterThan(2.5 * 0.9 / 1.1 - 0.01);
    expect(h[1]! / h[2]!).toBeLessThan(1.25);
    expect(h[1]! / h[2]!).toBeGreaterThan(0.8);
    expect(h[0]!).toBeGreaterThan(h[2]! * 2);
  });
});

describe('K-590 M4 · hướng quái khi tính đòn hiểm', () => {
  it('quái có mục tiêu → nhìn về mục tiêu (bé đứng trước mặt = ×1 dù facing quay đi); không mục tiêu → dùng facing (×2,5)', () => {
    const w = mk(2);
    w.step([NO_INPUT, NO_INPUT]);
    const h = w.heroes[0]!;
    h.backstabMul = 2.5;
    const e = foe(w, 60, 0);
    e.facing = { x: 1, y: 0 }; // facing quay đi: bé ở sau lưng theo facing
    expect(w.backstabFor(0, e)).toBe(2.5);
    e.aggro = true;
    e.targetSeat = 0;
    e.targetUntil = w.time + 5000; // đang nhắm chính bé này → nhìn về bé → bé ở trước mặt
    expect(w.lookDirOf(e).x).toBeCloseTo(-1, 5);
    expect(w.backstabFor(0, e)).toBe(1);
    e.targetUntil = w.time - 1; // hết dính → quay lại facing
    expect(w.backstabFor(0, e)).toBe(2.5);
    e.aggro = false;
    e.targetUntil = w.time + 5000;
    expect(w.lookDirOf(e)).toBe(e.facing);
  });
  it('chưa từng đi / không mục tiêu: nhìn xuống (facing mặc định); n=1 không đụng rng', () => {
    const w = mk();
    const e = foe(w, 0, 60);
    expect(e.facing).toEqual({ x: 0, y: 1 });
    let calls = 0;
    const o = w.rng.next.bind(w.rng);
    w.rng.next = () => (calls++, o());
    w.heroes[0]!.backstabMul = 2.5;
    w.backstabFor(0, e);
    expect(calls).toBe(0);
  });
});

describe('K-590 vk2.1 / vk2.3 trong sim: phi tiêu đánh thường', () => {
  const shot = (k: Partial<ReturnType<typeof kitCombat>> & object) => {
    const w = mk();
    w.hero.weapon = 'shuriken';
    w.hero.applyKit({ ...kitCombat(content, 'assassin', 50)!, ...k });
    w.hero.setFacing(1, 0);
    w.step(NO_INPUT);
    for (let i = 0; i < 20 && w.heroShots.length === 0; i++) w.step({ ...NO_INPUT, ...(i === 0 ? { attack: true } : {}) } as typeof NO_INPUT);
    return w.heroShots[0]!;
  };
  it('Tiêu Nhanh +5 % tốc đạn: |vx| tăng đúng ×1,05; không nút → như cũ', () => {
    const a = shot({});
    const b = shot({ projSpeed: 0.05 });
    expect(Math.hypot(b.vel.x, b.vel.y) / Math.hypot(a.vel.x, a.vel.y)).toBeCloseTo(1.05, 4);
  });
  it('Tiêu Nảy: bounceLeft +1 (1 → 2)', () => {
    expect(shot({}).bounceLeft).toBe(1);
    expect(shot({ bounceAdd: 1 }).bounceLeft).toBe(2);
  });
});
