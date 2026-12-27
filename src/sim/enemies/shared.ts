// Phần dùng chung của đòn riêng quái vùng 2–5 (tách từ `src/sim/enemyAttacks.ts`, refactor thuần — không đổi hành vi):
// hằng số, báo trước (`warnE`/`telegraph`), trúng đòn (`strike`), hồi chiêu, giữ khoảng cách, và 3 khuôn đòn nhiều vùng dùng
// (aroundSelf: slam/saw · shooterLike: fan/rivet/beam · ambush: burrow/dive). Việc ĐĂNG KÝ tên hành vi nằm ở tệp vùng
// (`mine.ts`, `swamp.ts`, `gear.ts`, `castle.ts`) + `support.ts`; muốn đổi riêng một quái thì chép khuôn sang tệp vùng đó.
import { Grid, TILE, type Vec } from '../grid';
import { inShape } from '../shapes';
import type { TelegraphShape } from '../types';
import type { Hero } from '../hero';
import type { World } from '../world';
import { common, dirTo, dist, moveToward, type Enemy } from '../enemy';

/** Báo trước tối thiểu cho trẻ (ms). */
export const MIN_TELEGRAPH_MS = 900;

/** Mỗi viên của loạt nhiều viên (quạt mảnh, đinh tán) gây ít hơn 1 đòn thường [cân bằng]. */
export const SPLIT_MUL = 0.55;

export const tele = (e: Enemy) => Math.max(MIN_TELEGRAPH_MS, e.def.attack.telegraphMs);

/** Vùng cam gắn với quái (bot né được, mất khi quái bị hạ). */
export function warnE(e: Enemy, w: World, shape: TelegraphShape, ms: number, lingerMs = 0) {
  w.warn(shape, ms, lingerMs, e, e.uid);
}

/** Bắt đầu báo trước: đứng yên ra đòn trong `ms`. */
export function telegraph(e: Enemy, w: World, ms: number) {
  e.setState('telegraph', w.time, ms);
}

/**
 * Mọi bé còn đứng trong vùng lúc đòn nổ → trúng (pad = nửa bán kính như boss). Mỗi bé trúng tối đa một lần mỗi đòn (`hitMask`,
 * xóa lúc vào báo trước) → đòn kéo dài (cưa xoay, tia giữ) vẫn chỉ trúng mỗi bé một lần. Trả true nếu lần gọi này trúng ai đó.
 */
export function strike(e: Enemy, w: World, shape: TelegraphShape, from: Vec): boolean {
  let hit = false;
  for (const h of w.heroes) {
    if (h.state === 'down' || e.hitMask & (1 << h.seat) || !inShape(shape, h.pos, h.radius * 0.5)) continue;
    e.hitMask |= 1 << h.seat;
    w.damageHero(e.atk, from, e.def.attack.knockback, h);
    hit = true;
  }
  return hit;
}

/** Hết sơ hở → hồi chiêu rồi đuổi tiếp. Trả true khi đang trong recover. */
export function recover(e: Enemy, w: World): boolean {
  if (e.state !== 'recover') return false;
  if (w.time >= e.stateUntil) {
    e.cooldownUntil = w.time + e.def.attack.cooldownMs * e.cdMul;
    e.setState('chase', w.time);
  }
  return true;
}

export const ready = (e: Enemy, w: World, h: Hero) => w.time >= e.cooldownUntil && h.state !== 'down' && !w.heroSafeFromBelow(h);

/** Đánh xa: lùi giữ khoảng cách, thấy thì đứng nhìn, không thấy thì đi tới. */
export function keepDistance(e: Enemy, w: World, dt: number, canSee: boolean) {
  const h = w.targetOf(e);
  const d = dist(e.pos, h.pos);
  const keep = (e.def.attack.keepDistanceTiles ?? 4) * TILE;
  e.state = 'chase';
  if (canSee && d < keep - TILE * 0.5) {
    const away = dirTo(h.pos, e.pos);
    w.grid.moveCircle(e.pos, e.radius, (away.x * e.def.speed * e.speedMul * dt) / 1000, (away.y * e.def.speed * e.speedMul * dt) / 1000);
    e.face(-away.x, -away.y);
  } else if (!canSee || d > keep + TILE * 0.5) moveToward(e, w, h.pos, e.def.chaseSpeed, dt, true);
  else e.face(h.pos.x - e.pos.x, h.pos.y - e.pos.y);
}

/** Độ dài đường thẳng từ p theo d tới ô chắn tầm nhìn (tối đa max). */
export function reach(w: World, p: Vec, d: Vec, max: number): number {
  for (let l = 8; l < max; l += 8) if (w.grid.blocksSight(Grid.tileOf(p.x + d.x * l), Grid.tileOf(p.y + d.y * l))) return l;
  return max;
}

export const rot = (d: Vec, deg: number): Vec => {
  const a = (deg * Math.PI) / 180;
  return { x: d.x * Math.cos(a) - d.y * Math.sin(a), y: d.x * Math.sin(a) + d.y * Math.cos(a) };
};

// ---------------------------------------------------------------- cận chiến: sóng quanh mình

/** slam (sóng xung kích 1 lần) và saw (cưa xoay: vùng nguy hiểm kéo dài activeMs). */
export function aroundSelf(kind: 'slam' | 'saw') {
  return (e: Enemy, w: World, dt: number) => {
    if (common(e, w, dt)) return;
    const a = e.def.attack;
    const R = (a.radiusTiles ?? 1.5) * TILE;
    const shape: TelegraphShape = { type: 'circle', from: e.attackOrigin, radius: R };
    if (e.state === 'telegraph') {
      if (w.time < e.stateUntil) return;
      w.emit({ type: 'enemyAttack', uid: e.uid });
      w.emit({ type: 'enemyFx', uid: e.uid, fx: kind === 'slam' ? 'shockwave' : 'saw', x: e.pos.x, y: e.pos.y, radius: R, ms: kind === 'saw' ? a.activeMs : 300 });
      e.attackHit = strike(e, w, shape, e.pos);
      if (kind === 'slam') e.setState('recover', w.time, a.recoverMs); // nắm đấm cắm đất
      else e.setState('attack', w.time, a.activeMs);
      return;
    }
    if (e.state === 'attack') {
      if (strike(e, w, shape, e.pos)) e.attackHit = true;
      if (w.time >= e.stateUntil) {
        e.setState('recover', w.time, a.recoverMs); // quá nhiệt, đứng phụt hơi
        w.emit({ type: 'enemyFx', uid: e.uid, fx: 'overheat', x: e.pos.x, y: e.pos.y, ms: a.recoverMs });
      }
      return;
    }
    if (recover(e, w)) return;
    const h = w.targetOf(e);
    if (dist(e.pos, h.pos) <= a.triggerTiles * TILE && ready(e, w, h) && w.grid.clearPath(e.pos, h.pos, e.radius)) {
      e.attackOrigin = { ...e.pos };
      e.face(h.pos.x - e.pos.x, h.pos.y - e.pos.y);
      const ms = tele(e);
      warnE(e, w, { type: 'circle', from: { ...e.pos }, radius: R }, ms, kind === 'saw' ? a.activeMs : 0);
      telegraph(e, w, ms);
      return;
    }
    e.state = 'chase';
    moveToward(e, w, h.pos, e.def.chaseSpeed, dt, true);
  };
}

// ---------------------------------------------------------------- đánh xa: quạt mảnh / loạt đinh tán / tia

export function shooterLike(kind: 'fan' | 'rivet' | 'beam') {
  return (e: Enemy, w: World, dt: number) => {
    if (common(e, w, dt)) return;
    const a = e.def.attack;
    const h = w.targetOf(e);
    const range = (a.projectileRangeTiles ?? 6) * TILE;
    const laneW = kind === 'beam' ? (a.beamWidth ?? 34) : ((a.projectileRadius ?? 8) + 8) * 2;
    if (e.state === 'telegraph') {
      if (w.time < e.stateUntil) return;
      w.emit({ type: 'enemyAttack', uid: e.uid });
      if (kind === 'fan') {
        const n = a.count ?? 3;
        const sp = a.spreadDeg ?? 16;
        for (let i = 0; i < n; i++) w.fireProjectile(e, rot(e.attackDir, (i - (n - 1) / 2) * sp), 'shard', SPLIT_MUL);
        e.setState('recover', w.time, a.recoverMs);
      } else if (kind === 'rivet') {
        e.burstLeft = a.count ?? 3;
        e.nextBurstAt = w.time;
        e.setState('attack', w.time, (a.burstMs ?? 260) * (e.burstLeft + 1));
      } else {
        const len = reach(w, e.pos, e.attackDir, range);
        w.emit({ type: 'enemyFx', uid: e.uid, fx: 'beam', x: e.pos.x, y: e.pos.y, x2: e.pos.x + e.attackDir.x * len, y2: e.pos.y + e.attackDir.y * len, ms: a.activeMs, radius: laneW / 2 });
        e.attackHit = false;
        e.setState('attack', w.time, a.activeMs);
      }
      return;
    }
    if (e.state === 'attack') {
      if (kind === 'rivet') {
        if (e.burstLeft > 0 && w.time >= e.nextBurstAt) {
          w.fireProjectile(e, e.attackDir, 'rivet', SPLIT_MUL);
          e.burstLeft--;
          e.nextBurstAt = w.time + (a.burstMs ?? 260);
        }
        if (e.burstLeft <= 0) e.setState('recover', w.time, a.recoverMs);
      } else {
        // Tia giữ activeMs: bước vào dải lúc này vẫn trúng (dải cam còn hiện suốt thời gian giữ tia).
        const len = reach(w, e.attackOrigin, e.attackDir, range);
        if (strike(e, w, { type: 'lane', from: e.attackOrigin, dir: e.attackDir, length: len, width: laneW }, e.pos)) e.attackHit = true;
        if (w.time >= e.stateUntil) e.setState('recover', w.time, a.recoverMs);
      }
      return;
    }
    if (recover(e, w)) return;
    const canSee = w.grid.clearPath(e.pos, h.pos, a.projectileRadius ?? 6);
    if (canSee && dist(e.pos, h.pos) <= a.triggerTiles * TILE && ready(e, w, h)) {
      e.attackDir = dirTo(e.pos, h.pos);
      e.attackOrigin = { ...e.pos };
      e.face(e.attackDir.x, e.attackDir.y);
      const ms = tele(e);
      if (kind === 'fan') {
        const n = a.count ?? 3;
        const sp = a.spreadDeg ?? 16;
        // Đường ngắm chỉ hiện lúc nạp; sau đó mảnh bay chậm, nhìn thấy & né được như đạn thường.
        for (let i = 0; i < n; i++) {
          const d = rot(e.attackDir, (i - (n - 1) / 2) * sp);
          warnE(e, w, { type: 'lane', from: { ...e.pos }, dir: d, length: reach(w, e.pos, d, range), width: laneW }, ms);
        }
      } else if (kind === 'rivet') {
        // Giữ dải tới hết loạt bắn (đinh tán bắn liên tiếp cùng hàng).
        warnE(e, w, { type: 'lane', from: { ...e.pos }, dir: { ...e.attackDir }, length: reach(w, e.pos, e.attackDir, range), width: laneW }, ms, (a.burstMs ?? 260) * (a.count ?? 3));
      } else {
        warnE(e, w, { type: 'lane', from: { ...e.pos }, dir: { ...e.attackDir }, length: reach(w, e.pos, e.attackDir, range), width: laneW }, ms, a.activeMs);
      }
      telegraph(e, w, ms);
      return;
    }
    keepDistance(e, w, dt, canSee);
  };
}

// ---------------------------------------------------------------- chui đất / bổ nhào: trồi lên đúng vòng cam

export function ambush(kind: 'burrow' | 'dive') {
  return (e: Enemy, w: World, dt: number) => {
    if (common(e, w, dt)) return;
    const a = e.def.attack;
    const h = w.targetOf(e);
    const R = (a.radiusTiles ?? 1.2) * TILE;
    if (e.state === 'telegraph') {
      if (w.time < e.stateUntil) return;
      const p = { ...e.target };
      w.grid.resolve(p, e.radius);
      e.pos = p;
      e.prev = { ...p };
      e.hidden = false;
      w.emit({ type: 'enemyAttack', uid: e.uid });
      w.emit({ type: 'enemyFx', uid: e.uid, fx: kind === 'burrow' ? 'emerge' : 'land', x: p.x, y: p.y, radius: R });
      strike(e, w, { type: 'circle', from: e.target, radius: R }, e.target);
      e.setState('recover', w.time, a.recoverMs); // đứng thở — dồn sát thương lúc này
      return;
    }
    if (recover(e, w)) return;
    const d = dist(e.pos, h.pos);
    // Chỉ trồi lên chỗ đi tới được (cùng khoang, không xuyên tường).
    if (d <= a.triggerTiles * TILE && ready(e, w, h) && w.grid.clearPath(e.pos, h.pos, e.radius)) {
      e.target = { ...h.pos };
      const ms = tele(e) + 200;
      w.emit({ type: 'enemyFx', uid: e.uid, fx: kind === 'burrow' ? 'burrow' : 'takeoff', x: e.pos.x, y: e.pos.y, x2: e.target.x, y2: e.target.y, ms });
      e.hidden = true;
      warnE(e, w, { type: 'circle', from: { ...e.target }, radius: R }, ms);
      telegraph(e, w, ms);
      return;
    }
    e.state = 'chase';
    moveToward(e, w, h.pos, e.def.chaseSpeed, dt, true);
  };
}
