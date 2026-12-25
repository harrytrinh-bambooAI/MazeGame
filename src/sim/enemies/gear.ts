// Vùng 4 · Thành Cổ Bánh Răng (M4-REGIONS §4.1): Lính Máy Dây Cót (saw; tinh anh = Đội Trưởng Dây Cót), Pháo Thủ Đinh Tán
// (rivet, code: Pháo Bánh Răng), Khiên Bánh Răng (gear_shield, code: Lính Khiên Thành Lũy), Lính Chốt Búa (hammer).
// Thợ Vặn Ốc (support/repair) ở `support.ts`. Khuôn dùng chung ở `./shared`: tệp này bọc khuôn (không sửa shared.ts).
// Mọi quái Thành Cổ bắt đầu báo trước lệch nhịp bẫy gần bé ≥ 1,0 s (US-M4GEAR-14, PD-422).
import { common, dashAttack, dist, moveToward, registerBehavior, type Behavior, type Enemy } from '../enemy';
import { TILE, type Vec } from '../grid';
import { HAZARD_ID, HAZARDS, type HazardInstance } from '../mechanisms/hazard';
import type { TelegraphShape } from '../types';
import { center, type World } from '../world';
import { aroundSelf, ready, recover, shooterLike, strike, tele, telegraph, warnE } from './shared';

// ---------------------------------------------------------------- nhịp bẫy (PD-422)

/** Lệch pha tối thiểu giữa lúc bẫy bắt đầu báo và lúc quái bắt đầu báo (PD-422). */
export const TRAP_OFFBEAT_MS = 1000;
/** Bẫy "trong vùng nhìn thấy" của bé: gần nhất, ≤ bấy nhiêu ô, thấy được. */
export const TRAP_SEE_TILES = 6;

/** Nhịp bẫy gần bé nhất (gai sàn hoặc búa piston đang chạy): chu kỳ, lúc báo trong chu kỳ, lệch pha. */
export function nearestTrapBeat(w: World, p: Vec): { cycle: number; warnAt: number; phase: number } | null {
  let best: { cycle: number; warnAt: number; phase: number } | null = null;
  let bestD = TRAP_SEE_TILES * TILE;
  const see = (q: Vec) => {
    const d = Math.hypot(q.x - p.x, q.y - p.y);
    return d <= bestD && w.grid.lineOfSight(p.x, p.y, q.x, q.y) ? d : -1;
  };
  const t = w.content.combat.trap;
  for (const trap of w.traps) {
    const d = see(center(trap.spawn));
    if (d < 0) continue;
    bestD = d;
    best = { cycle: t.hiddenMs + t.warnMs + t.activeMs + t.retractMs, warnAt: t.hiddenMs, phase: trap.spawn.phaseMs ?? 0 };
  }
  const hz = w.mechs.find((m) => m.id === HAZARD_ID)?.inst as HazardInstance | undefined;
  for (const h of hz?.list ?? []) {
    if (h.off) continue;
    const d = see(h.pos);
    if (d < 0) continue;
    const P = HAZARDS[h.kind] ?? HAZARDS['rockfall']!;
    bestD = d;
    best = { cycle: P.cycleMs, warnAt: P.cycleMs - 400 - P.warnMs, phase: h.phase };
  }
  return best;
}

/** Bắt đầu báo trước lúc `now` có trùng nhịp (lệch < 1,0 s) với lần báo của bẫy gần bé không. */
export function trapClash(w: World, heroPos: Vec, now = w.time): boolean {
  const b = nearestTrapBeat(w, heroPos);
  if (!b) return false;
  const local = (((now + b.phase) % b.cycle) + b.cycle) % b.cycle;
  const d = Math.abs(local - b.warnAt);
  return Math.min(d, b.cycle - d) < TRAP_OFFBEAT_MS;
}

/** Bọc khuôn dùng chung: khi sắp đủ tầm ra đòn mà trùng nhịp bẫy → hoãn đúng khung này (không đổi hồi chiêu thật). */
function offBeat(inner: Behavior): Behavior {
  return (e, w, dt) => {
    if (e.state === 'chase' || e.state === 'idle') {
      const h = w.targetOf(e);
      if (dist(e.pos, h.pos) <= (e.def.attack.triggerTiles + 0.5) * TILE && w.time >= e.cooldownUntil && trapClash(w, h.pos)) {
        const cd = e.cooldownUntil;
        e.cooldownUntil = w.time + 1;
        inner(e, w, dt);
        if (e.cooldownUntil === w.time + 1) e.cooldownUntil = cd;
        return;
      }
    }
    inner(e, w, dt);
  };
}

// ---------------------------------------------------------------- Lính Máy Dây Cót / tinh anh Đội Trưởng Dây Cót (US-M4GEAR-13)

const saw = offBeat(aroundSelf('saw'));
registerBehavior('saw', (e, w, dt) => {
  // AC-M4GEAR-13-2: Đội Trưởng bị khống chế (choáng/trói) lúc đang nạp → ngắt đòn, bỏ vòng cam, quá nhiệt đứng thở.
  if (e.elite && e.state === 'telegraph' && w.time < e.freezeUntil) {
    w.clearDangers(e);
    e.setState('recover', w.time, e.def.attack.recoverMs);
    w.emit({ type: 'enemyFx', uid: e.uid, fx: 'saw_break', x: e.pos.x, y: e.pos.y, ms: e.def.attack.recoverMs });
    return;
  }
  const was = e.state;
  saw(e, w, dt);
  // AC-M4GEAR-13-1: chìa quay nhanh dần rồi mở giáp ngực suốt lúc báo trước (vòng cam bán kính 2 ô do khuôn saw).
  if (e.elite && was !== 'telegraph' && e.state === 'telegraph') {
    w.emit({ type: 'enemyFx', uid: e.uid, fx: 'chest_open', x: e.pos.x, y: e.pos.y, radius: (e.def.attack.radiusTiles ?? 2) * TILE, ms: e.stateUntil - w.time });
  }
});

// ---------------------------------------------------------------- Pháo Thủ Đinh Tán (US-M4GEAR-10)

const rivet = offBeat(shooterLike('rivet'));
registerBehavior('rivet', (e, w, dt) => {
  const was = e.state;
  rivet(e, w, dt);
  // Tia ngắm đỏ thẳng 1 hàng suốt lúc nạp (game 1,0 s ≥ AC 0,8 s, sàn 0,9 s), rồi loạt 3 đinh tán bay chậm (khuôn rivet).
  if (was !== 'telegraph' && e.state === 'telegraph') {
    const len = (e.def.attack.projectileRangeTiles ?? 8) * TILE;
    w.emit({ type: 'enemyFx', uid: e.uid, fx: 'rivet_aim', x: e.pos.x, y: e.pos.y, x2: e.pos.x + e.attackDir.x * len, y2: e.pos.y + e.attackDir.y * len, dir: { ...e.attackDir }, ms: e.stateUntil - w.time });
  }
});

// ---------------------------------------------------------------- Khiên Bánh Răng (US-M4GEAR-11)

/** Khiên quay theo bé chậm (độ/giây) [cân bằng]: bé vòng ra sau kịp trước khi khiên quay lại. */
export const SHIELD_TURN_DEG_S = 90;
/** Chỉ húc khi bé nằm trong nón trước mặt (nửa góc, độ). */
export const SHIELD_CHARGE_DEG = 35;

const ang = (a: Vec, b: Vec) => Math.atan2(a.x * b.y - a.y * b.x, a.x * b.x + a.y * b.y);

registerBehavior('gear_shield', (e, w, dt) => {
  const f0 = { ...e.facing };
  const front = (p: Vec) => {
    const d = { x: p.x - e.pos.x, y: p.y - e.pos.y };
    const l = Math.hypot(d.x, d.y) || 1;
    return (d.x * e.facing.x + d.y * e.facing.y) / l >= Math.cos((SHIELD_CHARGE_DEG * Math.PI) / 180);
  };
  if (!common(e, w, dt)) {
    dashAttack(
      e,
      w,
      dt,
      () => {
        e.shieldOpenUntil = w.time + (e.def.shield?.openMs ?? 1500);
        // Van hơi sau lưng sáng cam suốt cửa sổ phản đòn.
        w.emit({ type: 'enemyFx', uid: e.uid, fx: 'valve_glow', x: e.pos.x - e.facing.x * e.radius, y: e.pos.y - e.facing.y * e.radius, dir: { ...e.facing }, ms: e.def.shield?.openMs ?? 1500 });
      },
      (h) => front(h) && !trapClash(w, h),
    );
  }
  // Quay chậm: ngoài lúc báo trước/lao, hướng mặt chỉ đổi tối đa SHIELD_TURN_DEG_S mỗi giây. Đang đuổi thì khiên
  // hướng về Bé (không theo bước đi của trường dòng chảy) — nếu không, Bé đứng sát trước khiên sẽ kẹt mãi.
  if (e.state === 'telegraph' || e.state === 'attack') return;
  const h = w.targetOf(e);
  const goal = e.aggro && e.alive && dist(e.pos, h.pos) > 1 ? { x: h.pos.x - e.pos.x, y: h.pos.y - e.pos.y } : e.facing;
  const gl = Math.hypot(goal.x, goal.y) || 1;
  const want = ang(f0, { x: goal.x / gl, y: goal.y / gl });
  const max = (SHIELD_TURN_DEG_S * Math.PI * dt) / 180000;
  if (Math.abs(want) <= max) return;
  const a = Math.sign(want) * max;
  e.face(f0.x * Math.cos(a) - f0.y * Math.sin(a), f0.x * Math.sin(a) + f0.y * Math.cos(a));
});

// ---------------------------------------------------------------- Lính Chốt Búa (US-M4GEAR-09)

/** Số khung giơ búa (AC-M4GEAR-09-1) — lớp hình chia đều `ms` của fx 'hammer_raise'. */
export const HAMMER_FRAMES = 4;

/** Ô cam 2×2 trước mặt theo hướng chính (lên/xuống/trái/phải) gần bé nhất. */
function hammerSquare(e: Enemy, to: Vec): { dir: Vec; shape: TelegraphShape } {
  const dx = to.x - e.pos.x;
  const dy = to.y - e.pos.y;
  const dir = Math.abs(dx) >= Math.abs(dy) ? { x: Math.sign(dx) || 1, y: 0 } : { x: 0, y: Math.sign(dy) || 1 };
  return { dir, shape: { type: 'lane', from: { ...e.pos }, dir, length: 2 * TILE, width: 2 * TILE } };
}

registerBehavior('hammer', (e, w, dt) => {
  if (common(e, w, dt)) return;
  const a = e.def.attack;
  if (e.state === 'telegraph') {
    if (w.time < e.stateUntil) return;
    const shape: TelegraphShape = { type: 'lane', from: e.attackOrigin, dir: e.attackDir, length: 2 * TILE, width: 2 * TILE };
    w.emit({ type: 'enemyAttack', uid: e.uid });
    const at = { x: e.attackOrigin.x + e.attackDir.x * TILE, y: e.attackOrigin.y + e.attackDir.y * TILE };
    w.emit({ type: 'enemyFx', uid: e.uid, fx: 'hammer_slam', x: at.x, y: at.y, dir: { ...e.attackDir }, radius: TILE, ms: 300 });
    e.attackHit = strike(e, w, shape, e.pos);
    // Búa cắm đất: đứng yên suốt recoverMs — sơ hở để Bé đánh.
    e.setState('recover', w.time, a.recoverMs);
    w.emit({ type: 'enemyFx', uid: e.uid, fx: 'hammer_stuck', x: at.x, y: at.y, dir: { ...e.attackDir }, ms: a.recoverMs });
    return;
  }
  if (recover(e, w)) return;
  const h = w.targetOf(e);
  if (dist(e.pos, h.pos) <= a.triggerTiles * TILE && ready(e, w, h) && w.grid.clearPath(e.pos, h.pos, e.radius) && !trapClash(w, h.pos)) {
    const { dir, shape } = hammerSquare(e, h.pos);
    e.attackOrigin = { ...e.pos };
    e.attackDir = dir;
    e.face(dir.x, dir.y);
    const ms = tele(e);
    warnE(e, w, shape, ms);
    // Giơ búa 4 khung + van vai phụt hơi suốt lúc báo trước.
    w.emit({ type: 'enemyFx', uid: e.uid, fx: 'hammer_raise', x: e.pos.x, y: e.pos.y, dir: { ...dir }, ms });
    w.emit({ type: 'enemyFx', uid: e.uid, fx: 'shoulder_steam', x: e.pos.x, y: e.pos.y, ms });
    telegraph(e, w, ms);
    return;
  }
  e.state = 'chase';
  moveToward(e, w, h.pos, e.def.chaseSpeed, dt, true);
});
