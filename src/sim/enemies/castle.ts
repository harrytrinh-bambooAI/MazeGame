// Vùng 5 · Lâu Đài Nhật Nguyệt (M4-REGIONS §5.1): Long Phun Nguyệt (moon_orb, code cũ: Long Phun Tia Nguyệt dạng tia `beam`),
// Long Giáp Nhật Thực (dive), Long Vuốt Thép (claw_pounce). Rùa Long (rammer, mai gương) ở `enemy.ts` + `world.ts`;
// Xà Long (support/heal) ở `support.ts`. Khuôn dùng chung ở `./shared`: tệp này bọc khuôn (không sửa shared.ts).
// Độ Khó ban ngày (US-M4CASTLE-14): quái rồng đuổi nhanh hơn, vồ xa hơn — chỉ khi `w.hardLevel`; Trung bình không đổi gì
// (không thêm lần gọi rng, không đổi số).
import { common, dirTo, dist, moveToward, registerBehavior, type Behavior } from '../enemy';
import { TILE } from '../grid';
import type { EnemyDef } from '@/content';
import type { TelegraphShape } from '../types';
import type { World } from '../world';
import { ambush, keepDistance, ready, recover, shooterLike, tele, telegraph, warnE } from './shared';

// ---------------------------------------------------------------- Khó + ban ngày (US-M4CASTLE-14)

/** Khó + ban ngày: tốc độ đuổi ×, tầm vồ/lao thêm (ô) [cân bằng]. Đêm thì như thường (mai gương dội cả phép, world.ts). */
export const SUN_HARD = { chaseMul: 1.25, reachTiles: 0.5 } as const;

const sunDefs = new WeakMap<EnemyDef, EnemyDef>();
/** Bản def "pha ngày Khó" (cache theo def): nhanh hơn, vồ xa hơn. */
function sunDef(d: EnemyDef): EnemyDef {
  let s = sunDefs.get(d);
  if (!s) {
    const a = d.attack;
    s = {
      ...d,
      chaseSpeed: d.chaseSpeed * SUN_HARD.chaseMul,
      attack: { ...a, triggerTiles: a.triggerTiles + SUN_HARD.reachTiles, ...(a.dashTiles !== undefined ? { dashTiles: a.dashTiles + SUN_HARD.reachTiles } : {}) },
    };
    sunDefs.set(d, s);
  }
  return s;
}

/** Đang là pha ngày ở độ Khó (Lâu Đài có chu kỳ ngày/đêm). */
export const sunHard = (w: World) => w.hardLevel && w.hasDayNight && !w.nightNow;

/** Bọc hành vi: pha ngày Khó dùng def nhanh hơn/vồ xa hơn trong đúng lần gọi này (Trung bình đi thẳng, y hệt cũ). */
function sunPhase(inner: Behavior): Behavior {
  return (e, w, dt) => {
    if (!sunHard(w)) return inner(e, w, dt);
    const box = e as unknown as { def: EnemyDef };
    const base = box.def;
    box.def = sunDef(base);
    try {
      inner(e, w, dt);
    } finally {
      box.def = base;
    }
  };
}

// ---------------------------------------------------------------- Long Phun (code cũ: tia) + Long Giáp

registerBehavior('beam', shooterLike('beam'));
registerBehavior('dive', sunPhase(ambush('dive')));

// ---------------------------------------------------------------- Long Phun Nguyệt (US-M4CASTLE-10)

/** Đạn cầu trăng: fx ban ngày / ban đêm (đêm sáng hơn — lớp hình vẽ quầng sáng to hơn). */
export const MOON_ORB_FX = { day: 'moon_orb', night: 'moon_orb_night' } as const;

/**
 * Ngẩng cổ, miệng sáng suốt lúc báo trước (fx `mouth_glow`, dải cam theo đường bay), rồi phun một cầu trăng bay chậm có vệt
 * (đạn `moon_orb`, đêm `moon_orb_night` sáng hơn); cầu vỡ khi chạm tường (đạn thường của world). Giữ khoảng cách như bắn xa.
 */
registerBehavior('moon_orb', (e, w, dt) => {
  if (common(e, w, dt)) return;
  const a = e.def.attack;
  const h = w.targetOf(e);
  const range = (a.projectileRangeTiles ?? 8) * TILE;
  if (e.state === 'telegraph') {
    if (w.time < e.stateUntil) return;
    w.emit({ type: 'enemyAttack', uid: e.uid });
    w.fireProjectile(e, e.attackDir, w.nightNow ? MOON_ORB_FX.night : MOON_ORB_FX.day);
    e.setState('recover', w.time, a.recoverMs);
    return;
  }
  if (recover(e, w)) return;
  const canSee = w.grid.clearPath(e.pos, h.pos, a.projectileRadius ?? 6);
  if (canSee && dist(e.pos, h.pos) <= a.triggerTiles * TILE && ready(e, w, h)) {
    e.attackDir = dirTo(e.pos, h.pos);
    e.attackOrigin = { ...e.pos };
    e.face(e.attackDir.x, e.attackDir.y);
    const ms = tele(e);
    const laneW = ((a.projectileRadius ?? 8) + 8) * 2;
    let len = 8;
    while (len < range && !w.grid.blocksSight(Math.floor((e.pos.x + e.attackDir.x * len) / TILE), Math.floor((e.pos.y + e.attackDir.y * len) / TILE))) len += 8;
    warnE(e, w, { type: 'lane', from: { ...e.pos }, dir: { ...e.attackDir }, length: len, width: laneW }, ms);
    w.emit({ type: 'enemyFx', uid: e.uid, fx: 'mouth_glow', x: e.pos.x, y: e.pos.y, dir: { ...e.attackDir }, ms, ...(w.nightNow ? { radius: 1 } : {}) });
    telegraph(e, w, ms);
    return;
  }
  keepDistance(e, w, dt, canSee);
});

// ---------------------------------------------------------------- Long Vuốt Thép (US-M4CASTLE-09)

/** Số khung nhún (AC-M4CASTLE-09-1) — lớp hình chia đều `ms` của fx `claw_crouch`. */
export const CLAW_CROUCH_FRAMES = 4;
/** Trượt thêm sau cú vồ (ô) rồi dừng, quay đầu (AC-M4CASTLE-09-2). */
export const CLAW_SLIDE_TILES = 0.5;
/** Tốc độ lúc trượt so với lúc lao. */
const SLIDE_MUL = 0.45;

/** Nhún 4 khung + dải cam thẳng 3 ô → lao vồ 3 ô → trượt thêm 0,5 ô, dừng, quay đầu: đứng thở (đánh được) suốt recoverMs. */
const clawPounce: Behavior = (e, w, dt) => {
  if (common(e, w, dt)) return;
  const a = e.def.attack;
  const dash = (a.dashTiles ?? 3) * TILE;
  const total = dash + CLAW_SLIDE_TILES * TILE;
  if (e.state === 'telegraph') {
    if (w.time < e.stateUntil) return;
    e.setState('attack', w.time, a.activeMs);
    e.attackHit = false;
    e.hitMask = 0;
    e.attackOrigin = { ...e.pos };
    w.emit({ type: 'enemyAttack', uid: e.uid });
    return;
  }
  if (e.state === 'attack') {
    const done = dist(e.pos, e.attackOrigin);
    const sliding = done >= dash - 0.5;
    const step = Math.min(((a.dashSpeed ?? 420) * (sliding ? SLIDE_MUL : 1) * dt) / 1000, total - done);
    const hitWall = step > 0 && w.grid.moveCircle(e.pos, e.radius, e.attackDir.x * step, e.attackDir.y * step);
    for (const hh of w.heroes) {
      if (e.hitMask & (1 << hh.seat) || hh.state === 'down' || dist(e.pos, hh.pos) > (a.hitRadius ?? e.radius) + hh.radius) continue;
      e.hitMask |= 1 << hh.seat;
      e.attackHit = true;
      w.damageHero(e.atk, e.pos, a.knockback, hh);
    }
    if (!sliding && dist(e.pos, e.attackOrigin) >= dash - 0.5)
      w.emit({ type: 'enemyFx', uid: e.uid, fx: 'claw_slide', x: e.pos.x, y: e.pos.y, dir: { ...e.attackDir }, ms: 200 });
    if (hitWall || dist(e.pos, e.attackOrigin) >= total - 0.5 || w.time >= e.stateUntil + 400) {
      // Dừng, quay đầu lại phía vừa lao qua: sơ hở để Bé đánh.
      e.face(-e.attackDir.x, -e.attackDir.y);
      e.setState('recover', w.time, a.recoverMs);
      w.emit({ type: 'enemyFx', uid: e.uid, fx: 'claw_turn', x: e.pos.x, y: e.pos.y, dir: { x: -e.attackDir.x, y: -e.attackDir.y }, ms: a.recoverMs });
    }
    return;
  }
  if (recover(e, w)) return;
  const h = w.targetOf(e);
  if (dist(e.pos, h.pos) <= a.triggerTiles * TILE && ready(e, w, h) && w.grid.clearPath(e.pos, h.pos, e.radius)) {
    e.attackDir = dirTo(e.pos, h.pos);
    e.face(e.attackDir.x, e.attackDir.y);
    const ms = tele(e);
    const shape: TelegraphShape = { type: 'lane', from: { ...e.pos }, dir: { ...e.attackDir }, length: dash, width: (a.hitRadius ?? e.radius) * 2 };
    warnE(e, w, shape, ms);
    w.emit({ type: 'enemyFx', uid: e.uid, fx: 'claw_crouch', x: e.pos.x, y: e.pos.y, dir: { ...e.attackDir }, ms });
    telegraph(e, w, ms);
    return;
  }
  e.state = 'chase';
  moveToward(e, w, h.pos, e.def.chaseSpeed, dt, true);
};

registerBehavior('claw_pounce', sunPhase(clawPounce));
