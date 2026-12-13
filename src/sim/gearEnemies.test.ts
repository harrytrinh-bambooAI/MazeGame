// Lô 5 (Docs/qa/AUTOMATION-PLAN.md) · quái Thành Cổ Bánh Răng theo AC-M4GEAR-09/11/12/13 (Docs/product/stories/AC-M4.md v1.02).
// Tên quái trong AC → code: Khiên Bánh Răng = linh_khien (Lính Khiên Thành Lũy), Thợ Vặn Ốc = tho_van_oc,
// Đội Trưởng Dây Cót = tinh anh linh_cot (hành vi saw). Lính Chốt Búa chưa có trong code → ca cận chiến dùng linh_cot thay.
// Lệch AC / thiếu tính năng → it.fails + "BUG?" (không sửa game). Tệp riêng (không chen enemyAttacks.test.ts) để khỏi đụng Lô 3.
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { bossArena } from './bossArenas';
import { Enemy } from './enemy';
import { Grid, Tile } from './grid';
import type { SimEvent } from './types';
import { World } from './world';

const content = getContent();
const STILL = { mx: 0, my: 0, attack: false, interact: false };
const TILE = 64;

/** Phòng boss Thành Cổ bỏ boss → sân thử quái; bé máu rất nhiều để không ngã giữa ca. */
function yard(): World {
  const lvl = content.regionById.get('gear_citadel')!.levelRange![1];
  const a = bossArena('gear_citadel', lvl)!;
  a.level.spawns = a.level.spawns.filter((s) => s.kind !== 'boss');
  const w = new World(a.level, content, { seed: 'y5', heroStats: baseStats(content.classes.get('guardian')!, content.progression, lvl) });
  w.enemies.length = 0;
  w.hero.hp = w.hero.maxHp = 1e7;
  return w;
}

function spawnNear(w: World, id: string, dx: number, dy = 0): Enemy {
  const h = w.hero;
  const hx = Grid.tileOf(h.pos.x);
  const hy = Grid.tileOf(h.pos.y);
  let best: [number, number] = [hx + dx, hy + dy];
  let bestD = Infinity;
  for (let y = 0; y < w.grid.h; y++)
    for (let x = 0; x < w.grid.w; x++) {
      if (w.grid.isSolid(x, y) || (x === hx && y === hy) || !w.grid.lineOfSight(h.pos.x, h.pos.y, x * TILE + 32, y * TILE + 32)) continue;
      const d = Math.hypot(x - hx - dx, y - hy - dy);
      if (d < bestD && w.enemies.every((o) => Grid.tileOf(o.pos.x) !== x || Grid.tileOf(o.pos.y) !== y)) [bestD, best] = [d, [x, y]];
    }
  const e = w.spawnEnemy(id, best[0], best[1]);
  e.aggro = true;
  return e;
}

/** Bước tới khi cond đúng (trần n khung); gom sự kiện. */
function stepUntil(w: World, cond: () => boolean, n: number, log: SimEvent[] = []): boolean {
  for (let i = 0; i < n; i++) {
    if (cond()) return true;
    w.step(STILL);
    log.push(...w.drainEvents());
  }
  return cond();
}

const angle = (a: { x: number; y: number }, b: { x: number; y: number }) => (Math.acos(Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y))) * 180) / Math.PI;

/** Hàng ngang ≥ len ô nền liền nhau trong sân (để đặt quái thẳng hàng rồi chèn tường). */
function openRow(w: World, len: number): [number, number] {
  for (let y = 1; y < w.grid.h - 1; y++)
    for (let x = 1; x + len < w.grid.w; x++) {
      let ok = true;
      for (let i = 0; i < len && ok; i++) ok = !w.grid.isSolid(x + i, y) && !w.grid.isSolid(x + i, y - 1) && !w.grid.isSolid(x + i, y + 1);
      if (ok) return [x, y];
    }
  throw new Error('không có hàng trống');
}

/** Tinh anh linh_cot (Đội Trưởng Dây Cót) sát bé. */
function captain(w: World): Enemy {
  const def = content.enemies.get('linh_cot')!;
  const e = new Enemy(99, 'elite', def, w.level.level, { x: w.hero.pos.x + TILE, y: w.hero.pos.y }, true);
  w.grid.resolve(e.pos, e.radius);
  e.aggro = true;
  w.enemies.push(e);
  return e;
}

describe('Lô 5 · quái Thành Cổ Bánh Răng', () => {
  it('TC-M4GEAR-09-2 · quái cận chiến Thành Cổ (linh_cot thay Lính Chốt Búa): sau cú đánh đứng yên (sơ hở) và đánh được', () => {
    const w = yard();
    const e = spawnNear(w, 'linh_cot', 1);
    const log: SimEvent[] = [];
    expect(stepUntil(w, () => e.state === 'recover', 60 * 8, log)).toBe(true);
    expect(log.some((ev) => ev.type === 'enemyAttack' && ev.uid === e.uid)).toBe(true);
    const at = { ...e.pos };
    for (let i = 0; i < 30; i++) w.step(STILL); // 0,5 s trong sơ hở 2 s
    expect(e.state).toBe('recover');
    expect(Math.hypot(e.pos.x - at.x, e.pos.y - at.y)).toBeLessThan(1);
    w.drainEvents();
    w.hitEnemy(e, 60, w.hero.pos, 0, 0);
    const hit = w.drainEvents().find((ev) => ev.type === 'enemyHit' && ev.uid === e.uid);
    expect(hit && hit.type === 'enemyHit' ? hit.damage : 0).toBeGreaterThan(0);
  });

  // BUG? AC-M4GEAR-09 nói Lính Chốt Búa (búa 4 khung, ô cam 2×2, búa cắm đất); code Thành Cổ chưa có quái này.
  it.fails('TC-M4GEAR-09-2 · BUG? có quái Lính Chốt Búa trong Thành Cổ', () => {
    const names = [...content.enemies.values()].filter((d) => d.regionId === 'gear_citadel').map((d) => d.name);
    expect(names).toContain('Lính Chốt Búa');
  });

  it('TC-M4GEAR-11-1 · Khiên Bánh Răng (linh_khien) chặn đòn phía trước, máu không đổi', () => {
    const w = yard();
    const k = spawnNear(w, 'linh_khien', 4);
    k.face(w.hero.pos.x - k.pos.x, w.hero.pos.y - k.pos.y);
    const hp = k.hp;
    w.drainEvents();
    w.hitEnemy(k, 80, w.hero.pos, 0, 0);
    const ev = w.drainEvents();
    expect(ev.some((x) => x.type === 'blocked' && x.uid === k.uid)).toBe(true);
    expect(k.hp).toBe(hp);
  });

  // BUG? AC-M4GEAR-11-1 "khiên quay theo Bé chậm": code xoay mặt tức thì (Enemy.face) → bé không vòng ra sau được.
  it.fails('TC-M4GEAR-11-1 · BUG? khiên quay chậm: 1 khung (16 ms) xoay < 45° khi bé chạy ra sau', () => {
    const w = yard();
    const k = spawnNear(w, 'linh_khien', 4);
    k.cooldownUntil = 1e12; // chỉ đuổi, không húc (khiên luôn giơ)
    for (let i = 0; i < 20; i++) w.step(STILL);
    const before = { ...k.facing };
    // Bé ra phía sau quái (xa hơn tầm húc 2,2 ô).
    const back = { x: k.pos.x - before.x * 4 * TILE, y: k.pos.y - before.y * 4 * TILE };
    w.grid.resolve(back, w.hero.radius);
    w.hero.pos = back;
    w.step(STILL);
    expect(angle(before, k.facing)).toBeLessThan(45);
  });

  it('TC-M4GEAR-11-2 · sau cú đập khiên: đánh từ sau gây sát thương > 0 (cửa sổ phản đòn)', () => {
    const w = yard();
    const k = spawnNear(w, 'linh_khien', 1.5);
    const log: SimEvent[] = [];
    expect(stepUntil(w, () => k.state === 'recover', 60 * 6, log)).toBe(true);
    expect(log.some((ev) => ev.type === 'enemyAttack' && ev.uid === k.uid)).toBe(true);
    expect(k.shieldOpenUntil).toBeGreaterThan(w.time);
    w.drainEvents();
    const behind = { x: k.pos.x - k.facing.x * 50, y: k.pos.y - k.facing.y * 50 };
    const hp = k.hp;
    w.hitEnemy(k, 80, behind, 0, 0);
    const hit = w.drainEvents().find((ev) => ev.type === 'enemyHit' && ev.uid === k.uid);
    expect(hit && hit.type === 'enemyHit' ? hit.damage : 0).toBeGreaterThan(0);
    expect(k.hp).toBeLessThan(hp);
  });

  it('TC-M4GEAR-12-2 · tường chắn giữa Thợ Vặn Ốc và đồng đội → tia đứt, ngừng hồi', () => {
    const w = yard();
    const [x0, y0] = openRow(w, 5);
    w.hero.pos = { x: (x0 + 2) * TILE + 32, y: (y0 + 1) * TILE + 32 };
    const k = w.spawnEnemy('linh_khien', x0, y0);
    const t = w.spawnEnemy('tho_van_oc', x0 + 4, y0);
    t.aggro = true;
    k.freezeUntil = 1e12; // đồng đội đứng yên
    k.hp = Math.round(k.maxHp * 0.3);
    const log: SimEvent[] = [];
    expect(stepUntil(w, () => t.linkUid === k.uid, 60 * 5, log)).toBe(true);
    // Dựng tường ở ô giữa hai quái (chặn tầm nhìn).
    const mx = Grid.tileOf((t.pos.x + k.pos.x) / 2);
    const my = Grid.tileOf((t.pos.y + k.pos.y) / 2);
    expect(mx === Grid.tileOf(k.pos.x) && my === Grid.tileOf(k.pos.y)).toBe(false);
    w.grid.set(mx, my, Tile.Wall);
    expect(w.grid.lineOfSight(t.pos.x, t.pos.y, k.pos.x, k.pos.y)).toBe(false);
    const cut: SimEvent[] = [];
    expect(stepUntil(w, () => t.linkUid === -1, 10, cut)).toBe(true);
    expect(cut.some((ev) => ev.type === 'enemyFx' && ev.uid === t.uid && ev.fx === 'repair_off')).toBe(true);
    const hp = k.hp;
    for (let i = 0; i < 60; i++) w.step(STILL);
    expect(k.hp).toBe(hp);
  });

  it('TC-M4GEAR-13-1 · tinh anh Đội Trưởng Dây Cót: vòng cam bán kính 2 ô rồi xoay cưa bán kính 2 ô', () => {
    const w = yard();
    const e = captain(w);
    const log: SimEvent[] = [];
    expect(stepUntil(w, () => e.state === 'attack', 60 * 6, log)).toBe(true);
    const tg = log.find((ev) => ev.type === 'telegraph' && ev.uid === e.uid);
    expect(tg && tg.type === 'telegraph' ? tg.shape : null).toMatchObject({ type: 'circle', radius: 2 * TILE });
    const saw = log.find((ev) => ev.type === 'enemyFx' && ev.uid === e.uid && ev.fx === 'saw');
    expect(saw && saw.type === 'enemyFx' ? saw.radius : 0).toBe(2 * TILE);
    expect(e.elite).toBe(true);
  });

  it('TC-M4GEAR-13-2 · sau xoay cưa: quá nhiệt, đứng phụt hơi (đứng yên, đánh được)', () => {
    const w = yard();
    const e = captain(w);
    const log: SimEvent[] = [];
    expect(stepUntil(w, () => e.state === 'recover', 60 * 8, log)).toBe(true);
    expect(log.some((ev) => ev.type === 'enemyFx' && ev.uid === e.uid && ev.fx === 'overheat')).toBe(true);
    const at = { ...e.pos };
    for (let i = 0; i < 30; i++) w.step(STILL);
    expect(e.state).toBe('recover');
    expect(Math.hypot(e.pos.x - at.x, e.pos.y - at.y)).toBeLessThan(1);
  });

  // BUG? AC-M4GEAR-13-2 "bị khống chế khi nạp thì ngắt đòn": code giữ đòn đã báo (world.hitEnemy/stun chỉ đóng băng),
  // hết choáng là cưa vẫn xoay.
  it.fails('TC-M4GEAR-13-2 · BUG? choáng lúc nạp cưa → ngắt đòn (không xoay cưa sau khi hết choáng)', () => {
    const w = yard();
    const e = captain(w);
    expect(stepUntil(w, () => e.state === 'telegraph', 60 * 4)).toBe(true);
    w.stunEnemy(e, 1500);
    const log: SimEvent[] = [];
    for (let i = 0; i < 60 * 2.5; i++) {
      w.step(STILL);
      log.push(...w.drainEvents());
    }
    expect(log.some((ev) => ev.type === 'enemyFx' && ev.uid === e.uid && ev.fx === 'saw')).toBe(false);
  });
});
