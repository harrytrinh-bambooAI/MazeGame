// Lô 5 (Docs/qa/AUTOMATION-PLAN.md) · quái Thành Cổ Bánh Răng theo AC-M4GEAR-09/11/12/13 (Docs/product/stories/AC-M4.md v1.02).
// Tên quái trong AC → code: Khiên Bánh Răng = linh_khien (Lính Khiên Thành Lũy), Thợ Vặn Ốc = tho_van_oc,
// Đội Trưởng Dây Cót = tinh anh linh_cot (hành vi saw), Lính Chốt Búa = linh_chot_bua (hammer, S4-a), Pháo Thủ Đinh Tán = phao_banh_rang.
// S4-a (Mason): các ca BUG? Lô 5 đã sửa → it; thêm ca bám AC-M4GEAR-09/10/11/13/14 (nhịp lệch bẫy PD-422).
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { bossArena } from './bossArenas';
import { Enemy } from './enemy';
import { HAMMER_FRAMES, TRAP_OFFBEAT_MS, nearestTrapBeat } from './enemies/gear';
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

  // BUG-L5-04 đã sửa (S4-a): Lính Chốt Búa có trong Thành Cổ.
  it('TC-M4GEAR-09-2 · có quái Lính Chốt Búa trong Thành Cổ', () => {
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

  // BUG-L5-05 đã sửa (S4-a): khiên quay chậm (SHIELD_TURN_DEG_S).
  it('TC-M4GEAR-11-1 · khiên quay chậm: 1 khung (16 ms) xoay < 45° khi bé chạy ra sau', () => {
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

  // BUG-L5-06 đã sửa (S4-a): Đội Trưởng bị choáng lúc nạp → ngắt đòn.
  it('TC-M4GEAR-13-2 · choáng lúc nạp cưa → ngắt đòn (không xoay cưa sau khi hết choáng)', () => {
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
    expect(log.some((ev) => ev.type === 'enemyFx' && ev.uid === e.uid && ev.fx === 'saw_break')).toBe(true);
    expect(w.dangers.some((d) => d.owner === e)).toBe(false);
  });
});

describe('S4-a · quái Thành Cổ theo AC (US-M4GEAR-09/10/11/13/14)', () => {
  it('TC-M4GEAR-09-1 · Lính Chốt Búa áp sát: giơ búa 4 khung ≥ 0,9 s, ô cam 2×2 trước mặt, van vai phụt hơi', () => {
    const w = yard();
    const e = spawnNear(w, 'linh_chot_bua', 1);
    const log: SimEvent[] = [];
    expect(stepUntil(w, () => e.state === 'telegraph', 60 * 6, log)).toBe(true);
    const tg = log.find((ev) => ev.type === 'telegraph' && ev.uid === e.uid);
    expect(tg && tg.type === 'telegraph' ? tg.shape : null).toMatchObject({ type: 'lane', length: 2 * TILE, width: 2 * TILE });
    expect(tg && tg.type === 'telegraph' ? tg.durationMs : 0).toBeGreaterThanOrEqual(900);
    const raise = log.find((ev) => ev.type === 'enemyFx' && ev.uid === e.uid && ev.fx === 'hammer_raise');
    expect(raise && raise.type === 'enemyFx' ? raise.ms : 0).toBeGreaterThanOrEqual(900);
    expect(HAMMER_FRAMES).toBe(4);
    expect(log.some((ev) => ev.type === 'enemyFx' && ev.uid === e.uid && ev.fx === 'shoulder_steam')).toBe(true);
    // Ô 2×2 theo hướng chính (trục), không chéo.
    expect(Math.abs(e.attackDir.x) + Math.abs(e.attackDir.y)).toBe(1);
  });

  it('TC-M4GEAR-09-2 · Lính Chốt Búa sau cú đập: búa cắm đất, đứng yên ≥ 1 s, đánh được', () => {
    const w = yard();
    const e = spawnNear(w, 'linh_chot_bua', 1);
    const log: SimEvent[] = [];
    expect(stepUntil(w, () => e.state === 'recover', 60 * 8, log)).toBe(true);
    expect(log.some((ev) => ev.type === 'enemyAttack' && ev.uid === e.uid)).toBe(true);
    expect(log.some((ev) => ev.type === 'enemyFx' && ev.uid === e.uid && ev.fx === 'hammer_stuck')).toBe(true);
    const at = { ...e.pos };
    for (let i = 0; i < 60; i++) w.step(STILL);
    expect(e.state).toBe('recover');
    expect(Math.hypot(e.pos.x - at.x, e.pos.y - at.y)).toBeLessThan(1);
    w.drainEvents();
    w.hitEnemy(e, 60, w.hero.pos, 0, 0);
    const hit = w.drainEvents().find((ev) => ev.type === 'enemyHit' && ev.uid === e.uid);
    expect(hit && hit.type === 'enemyHit' ? hit.damage : 0).toBeGreaterThan(0);
  });

  it('TC-M4GEAR-10-1 · Pháo Thủ Đinh Tán cách Bé ≥ 3 ô: tia ngắm đỏ 1 hàng ≥ 1,0 s (PD-440) rồi bắn 3 đinh tán bay chậm', () => {
    const w = yard();
    const [x0, y0] = openRow(w, 6);
    w.hero.pos = { x: x0 * TILE + 32, y: y0 * TILE + 32 };
    const e = w.spawnEnemy('phao_banh_rang', x0 + 5, y0);
    e.aggro = true;
    const log: SimEvent[] = [];
    expect(stepUntil(w, () => e.state === 'telegraph', 60 * 6, log)).toBe(true);
    expect(Math.hypot(e.pos.x - w.hero.pos.x, e.pos.y - w.hero.pos.y)).toBeGreaterThanOrEqual(3 * TILE);
    const aim = log.find((ev) => ev.type === 'enemyFx' && ev.uid === e.uid && ev.fx === 'rivet_aim');
    expect(aim && aim.type === 'enemyFx' ? aim.ms : 0).toBeGreaterThanOrEqual(1000);
    const tg = log.find((ev) => ev.type === 'telegraph' && ev.uid === e.uid);
    expect(tg && tg.type === 'telegraph' ? tg.shape.type : null).toBe('lane');
    const before = w.projectiles.length;
    const fired: SimEvent[] = [];
    expect(stepUntil(w, () => e.state === 'recover', 60 * 3, fired)).toBe(true);
    expect(fired.filter((ev) => ev.type === 'projectileFired').length).toBe(3);
    expect(w.projectiles.length - before).toBeGreaterThan(0);
    expect(e.def.attack.projectileSpeed!).toBeLessThanOrEqual(200); // bay chậm (bé 1 bước ngang né được)
  });

  it('TC-M4GEAR-11-1 · Khiên Bánh Răng không húc khi Bé ở sau lưng (chỉ húc trong nón trước mặt)', () => {
    const w = yard();
    const k = spawnNear(w, 'linh_khien', 4);
    for (let i = 0; i < 20; i++) w.step(STILL);
    const back = { x: k.pos.x - k.facing.x * 1.5 * TILE, y: k.pos.y - k.facing.y * 1.5 * TILE };
    w.grid.resolve(back, w.hero.radius);
    w.hero.pos = back;
    const log: SimEvent[] = [];
    for (let i = 0; i < 6; i++) {
      w.step(STILL);
      log.push(...w.drainEvents());
    }
    expect(log.some((ev) => ev.type === 'telegraph' && ev.uid === k.uid)).toBe(false);
  });

  it('TC-M4GEAR-11-2 · sau cú đập khiên: van hơi sau lưng sáng cam suốt cửa sổ phản đòn', () => {
    const w = yard();
    const k = spawnNear(w, 'linh_khien', 1.5);
    const log: SimEvent[] = [];
    expect(stepUntil(w, () => k.state === 'recover', 60 * 6, log)).toBe(true);
    const v = log.find((ev) => ev.type === 'enemyFx' && ev.uid === k.uid && ev.fx === 'valve_glow');
    expect(v && v.type === 'enemyFx' ? v.ms : 0).toBe(k.def.shield!.openMs);
  });

  it('TC-M4GEAR-13-1 · Đội Trưởng Dây Cót: chìa quay nhanh dần, mở giáp ngực suốt lúc nạp (bán kính 2 ô)', () => {
    const w = yard();
    const e = captain(w);
    const log: SimEvent[] = [];
    expect(stepUntil(w, () => e.state === 'telegraph', 60 * 6, log)).toBe(true);
    const open = log.find((ev) => ev.type === 'enemyFx' && ev.uid === e.uid && ev.fx === 'chest_open');
    expect(open && open.type === 'enemyFx' ? [open.radius, open.ms! >= 900] : null).toEqual([2 * TILE, true]);
  });

  it('TC-M4GEAR-14-1 · bẫy và đòn quái không trùng nhịp: quái bắt đầu báo lệch lần báo của bẫy gần Bé ≥ 1,0 s (PD-422)', () => {
    for (const [id, phase] of [['linh_cot', 0], ['linh_chot_bua', 400], ['linh_khien', 800], ['phao_banh_rang', 0]] as const) {
      const w = yard();
      const hx = Grid.tileOf(w.hero.pos.x);
      const hy = Grid.tileOf(w.hero.pos.y);
      // Gai sàn cạnh Bé (thấy được).
      let spot: [number, number] | null = null;
      for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, -1]] as const)
        if (!spot && !w.grid.isSolid(hx + dx, hy + dy) && w.grid.lineOfSight(w.hero.pos.x, w.hero.pos.y, (hx + dx) * TILE + 32, (hy + dy) * TILE + 32)) spot = [hx + dx, hy + dy];
      expect(spot).not.toBeNull();
      w.traps.push({ spawn: { id: 'tspike', kind: 'spike', tx: spot![0], ty: spot![1], phaseMs: phase }, phase: 'hidden' } as (typeof w.traps)[number]);
      const beat = nearestTrapBeat(w, w.hero.pos)!;
      expect(beat).toMatchObject({ phase });
      const e = spawnNear(w, id, id === 'phao_banh_rang' ? 4 : 1);
      const starts: number[] = [];
      for (let i = 0; i < 60 * 20; i++) {
        w.step(STILL);
        for (const ev of w.drainEvents()) if (ev.type === 'telegraph' && ev.uid === e.uid) starts.push(w.time);
      }
      expect(starts.length, id).toBeGreaterThanOrEqual(3);
      for (const t of new Set(starts)) {
        const local = (t + beat.phase) % beat.cycle;
        const d = Math.abs(local - beat.warnAt);
        expect(Math.min(d, beat.cycle - d), `${id} @${t}`).toBeGreaterThanOrEqual(TRAP_OFFBEAT_MS - 20);
      }
    }
  });
});
