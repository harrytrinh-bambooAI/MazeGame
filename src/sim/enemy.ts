// Quái trong mô phỏng + bảng hành vi (BehaviorRegistry). Quái mới = dữ liệu enemies.json
// + (nếu cần cơ chế mới) một hành vi đăng ký ở đây.
import type { EnemyDef } from '@/content';
import { enemyStats } from '@/domain/combat/enemyStats';
import { TILE, type Vec } from './grid';
import type { Facing4, TelegraphShape } from './types';
import type { World } from './world';

export type EnemyState = 'idle' | 'chase' | 'telegraph' | 'attack' | 'recover' | 'hurt' | 'dead' | 'return';

export class Enemy {
  pos: Vec;
  prev: Vec;
  home: Vec;
  facing: Vec = { x: 0, y: 1 };
  facing4: Facing4 = 'down';
  flipX = false;
  state: EnemyState = 'idle';
  stateSince = 0;
  stateUntil = 0;
  hp: number;
  maxHp: number;
  atk: number;
  defense: number;
  aggro = false;
  attackDir: Vec = { x: 0, y: 1 };
  attackOrigin: Vec = { x: 0, y: 0 };
  attackHit = false;
  cooldownUntil = 0;
  freezeUntil = 0;
  knock = { vx: 0, vy: 0, until: 0 };
  shieldOpenUntil = 0;
  wanderTarget: Vec | null = null;
  nextWanderAt = 0;

  constructor(
    readonly uid: number,
    readonly spawnId: string,
    readonly def: EnemyDef,
    readonly level: number,
    pos: Vec,
    /** Quái tinh anh: máu ×2,2, đòn ×1,3, to hơn [cân bằng]. */
    readonly elite = false,
    readonly questId?: string,
    readonly guardOf?: string,
  ) {
    this.pos = { ...pos };
    this.prev = { ...pos };
    this.home = { ...pos };
    const s = enemyStats(def, level);
    this.hp = this.maxHp = Math.round(s.hp * (elite ? 2.2 : 1));
    this.atk = Math.round(s.atk * (elite ? 1.3 : 1));
    this.defense = s.def;
  }

  get radius() {
    return this.def.radius * (this.elite ? 1.15 : 1);
  }

  get alive() {
    return this.state !== 'dead';
  }

  setState(s: EnemyState, now: number, durationMs = 0) {
    this.state = s;
    this.stateSince = now;
    this.stateUntil = now + durationMs;
  }

  face(dx: number, dy: number) {
    const len = Math.hypot(dx, dy);
    if (len < 1e-6) return;
    this.facing = { x: dx / len, y: dy / len };
    if (Math.abs(this.facing.x) >= 0.38) {
      this.facing4 = 'side';
      this.flipX = this.facing.x < 0;
    } else this.facing4 = this.facing.y < 0 ? 'up' : 'down';
  }

  /** Đòn từ hướng `from` có bị giáp trước chặn không. */
  shieldBlocks(from: Vec, now: number): boolean {
    const sh = this.def.shield;
    if (!sh || now < this.shieldOpenUntil || this.state === 'telegraph' || this.state === 'attack') return false;
    const dx = from.x - this.pos.x;
    const dy = from.y - this.pos.y;
    const len = Math.hypot(dx, dy) || 1;
    const cos = (dx * this.facing.x + dy * this.facing.y) / len;
    return cos >= Math.cos(((sh.frontArcDeg / 2) * Math.PI) / 180);
  }

  /** Reset khi anh hùng được giải cứu: quái còn sống về chỗ, hồi đầy (chỉ thử lại phần chưa xong). */
  reset(now: number) {
    if (!this.alive) return;
    this.pos = { ...this.home };
    this.prev = { ...this.home };
    this.hp = this.maxHp;
    this.aggro = false;
    this.knock.until = 0;
    this.setState('idle', now);
  }
}

// ---------------------------------------------------------------------------
// Hành vi

export type Behavior = (e: Enemy, w: World, dt: number) => void;
const registry = new Map<string, Behavior>();

export function registerBehavior(key: string, b: Behavior) {
  registry.set(key, b);
}
export function getBehavior(key: string): Behavior {
  const b = registry.get(key);
  if (!b) throw new Error(`Hành vi quái chưa đăng ký: ${key}`);
  return b;
}

const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

/** Phát hiện / bỏ đuổi người chơi. */
function updateAggro(e: Enemy, w: World) {
  const h = w.hero;
  if (h.state === 'down') {
    e.aggro = false;
    return;
  }
  const d = dist(e.pos, h.pos);
  const sight = e.def.sightTiles * TILE;
  if (!e.aggro && d <= sight && w.grid.lineOfSight(e.pos.x, e.pos.y, h.pos.x, h.pos.y)) e.aggro = true;
  else if (e.aggro && (d > sight * 2 || dist(e.pos, e.home) > 14 * TILE)) e.aggro = false;
}

/** Đi về phía điểm đích: thẳng nếu đường trống, ngược lại theo trường dòng chảy. */
function moveToward(e: Enemy, w: World, target: Vec, speed: number, dt: number, useFlow: boolean) {
  let goal = target;
  if (useFlow && !w.grid.clearPath(e.pos, target, e.radius)) {
    const step = w.flow.nextStep(e.pos.x, e.pos.y);
    if (step) goal = step;
  }
  const dx = goal.x - e.pos.x;
  const dy = goal.y - e.pos.y;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;
  const s = Math.min(len, (speed * dt) / 1000);
  e.face(dx, dy);
  w.grid.moveCircle(e.pos, e.radius, (dx / len) * s, (dy / len) * s);
}

function wander(e: Enemy, w: World, dt: number) {
  if (!e.wanderTarget || w.time >= e.nextWanderAt) {
    const ang = w.rng.next() * Math.PI * 2;
    const r = w.rng.next() * TILE * 1.5;
    const t = { x: e.home.x + Math.cos(ang) * r, y: e.home.y + Math.sin(ang) * r };
    e.wanderTarget = w.grid.lineOfSight(e.home.x, e.home.y, t.x, t.y) ? t : { ...e.home };
    e.nextWanderAt = w.time + 1500 + w.rng.next() * 2000;
  }
  moveToward(e, w, e.wanderTarget, e.def.speed, dt, false);
}

/** Phần chung: bị đẩy lùi, đứng hình, hồi phục sau trúng đòn, về nhà. Trả true nếu đã xử lý xong bước. */
function common(e: Enemy, w: World, dt: number): boolean {
  if (!e.alive) return true;
  if (w.time < e.freezeUntil) return true;
  if (w.time < e.knock.until) {
    w.grid.moveCircle(e.pos, e.radius, (e.knock.vx * dt) / 1000, (e.knock.vy * dt) / 1000);
  }
  if (e.state === 'hurt') {
    if (w.time >= e.stateUntil) e.setState('chase', w.time);
    return true;
  }
  updateAggro(e, w);
  if (!e.aggro && (e.state === 'chase' || e.state === 'idle' || e.state === 'return')) {
    if (dist(e.pos, e.home) > TILE * 2) {
      e.state = 'return';
      moveToward(e, w, e.home, e.def.speed * 1.4, dt, true);
      if (dist(e.pos, e.home) < TILE) e.hp = e.maxHp; // về tới nhà thì hồi máu
    } else {
      e.state = 'idle';
      wander(e, w, dt);
    }
    return true;
  }
  return false;
}

/** Bắt đầu báo trước: khóa hướng đòn lúc này → người chơi có thời gian né. */
function beginTelegraph(e: Enemy, w: World, shape: TelegraphShape) {
  e.setState('telegraph', w.time, e.def.attack.telegraphMs);
  w.emit({ type: 'telegraph', uid: e.uid, shape, durationMs: e.def.attack.telegraphMs });
}

function dirTo(from: Vec, to: Vec): Vec {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: dx / len, y: dy / len };
}

/** Lao theo làn (Sói Thép Rêu; Tê Tê dùng với giáp). */
function dashAttack(e: Enemy, w: World, dt: number, onRecover?: () => void) {
  const a = e.def.attack;
  if (e.state === 'telegraph') {
    if (w.time >= e.stateUntil) {
      e.setState('attack', w.time, a.activeMs);
      e.attackHit = false;
      e.attackOrigin = { ...e.pos };
      w.emit({ type: 'enemyAttack', uid: e.uid });
    }
    return;
  }
  if (e.state === 'attack') {
    const step = ((a.dashSpeed ?? 400) * dt) / 1000;
    const hitWall = w.grid.moveCircle(e.pos, e.radius, e.attackDir.x * step, e.attackDir.y * step);
    if (!e.attackHit && dist(e.pos, w.hero.pos) <= (a.hitRadius ?? e.radius) + w.hero.radius) {
      e.attackHit = true;
      w.damageHero(e.atk, e.pos, a.knockback);
    }
    const travelled = dist(e.pos, e.attackOrigin);
    if (hitWall || travelled >= (a.dashTiles ?? 3) * TILE || w.time >= e.stateUntil) {
      e.setState('recover', w.time, a.recoverMs);
      onRecover?.();
    }
    return;
  }
  if (e.state === 'recover') {
    if (w.time >= e.stateUntil) {
      e.cooldownUntil = w.time + a.cooldownMs;
      e.setState('chase', w.time);
    }
    return;
  }
  // chase
  const h = w.hero;
  const d = dist(e.pos, h.pos);
  if (
    d <= a.triggerTiles * TILE &&
    w.time >= e.cooldownUntil &&
    w.grid.clearPath(e.pos, h.pos, e.radius)
  ) {
    e.attackDir = dirTo(e.pos, h.pos);
    e.face(e.attackDir.x, e.attackDir.y);
    const shape: TelegraphShape = e.def.shield
      ? { type: 'fan', from: { ...e.pos }, dir: { ...e.attackDir }, radius: (a.dashTiles ?? 1.5) * TILE + e.radius, arcDeg: 70 }
      : { type: 'lane', from: { ...e.pos }, dir: { ...e.attackDir }, length: (a.dashTiles ?? 3) * TILE, width: (a.hitRadius ?? e.radius) * 2 };
    beginTelegraph(e, w, shape);
    return;
  }
  e.state = 'chase';
  moveToward(e, w, h.pos, e.def.chaseSpeed, dt, true);
}

registerBehavior('dasher', (e, w, dt) => {
  if (common(e, w, dt)) return;
  dashAttack(e, w, dt);
});

registerBehavior('rammer', (e, w, dt) => {
  if (common(e, w, dt)) return;
  dashAttack(e, w, dt, () => {
    e.shieldOpenUntil = w.time + (e.def.shield?.openMs ?? 1500);
  });
});

registerBehavior('shooter', (e, w, dt) => {
  if (common(e, w, dt)) return;
  const a = e.def.attack;
  const h = w.hero;
  if (e.state === 'telegraph') {
    if (w.time >= e.stateUntil) {
      w.fireProjectile(e, e.attackDir);
      e.setState('recover', w.time, a.recoverMs);
      w.emit({ type: 'enemyAttack', uid: e.uid });
    }
    return;
  }
  if (e.state === 'recover') {
    if (w.time >= e.stateUntil) {
      e.cooldownUntil = w.time + a.cooldownMs;
      e.setState('chase', w.time);
    }
    return;
  }
  const d = dist(e.pos, h.pos);
  const keep = (a.keepDistanceTiles ?? 4) * TILE;
  const canSee = w.grid.clearPath(e.pos, h.pos, a.projectileRadius ?? 6);
  e.state = 'chase';
  if (canSee && d <= a.triggerTiles * TILE && w.time >= e.cooldownUntil) {
    e.attackDir = dirTo(e.pos, h.pos);
    e.face(e.attackDir.x, e.attackDir.y);
    beginTelegraph(e, w, { type: 'aim', from: { ...e.pos }, dir: { ...e.attackDir }, length: (a.projectileRangeTiles ?? 6) * TILE });
    return;
  }
  if (canSee && d < keep - TILE * 0.5) {
    // Lùi giữ khoảng cách, vẫn nhìn về phía người chơi.
    const away = dirTo(h.pos, e.pos);
    w.grid.moveCircle(e.pos, e.radius, (away.x * e.def.speed * dt) / 1000, (away.y * e.def.speed * dt) / 1000);
    e.face(-away.x, -away.y);
  } else if (!canSee || d > keep + TILE * 0.5) {
    moveToward(e, w, h.pos, e.def.chaseSpeed, dt, true);
  } else e.face(h.pos.x - e.pos.x, h.pos.y - e.pos.y);
});

