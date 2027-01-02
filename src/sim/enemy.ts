// Quái trong mô phỏng + bảng hành vi (BehaviorRegistry). Quái mới = dữ liệu enemies.json
// + (nếu cần cơ chế mới) một hành vi đăng ký ở đây.
import type { EnemyDef } from '@/content';
import { enemyStats } from '@/domain/combat/enemyStats';
import { mitigate } from '@/domain/character/stats';
import { TILE, type Vec } from './grid';
import type { Facing4, TelegraphShape } from './types';
import type { World } from './world';

/** Hệ số quái CREEP-X3 + BAL-08 (combat.creepLiveScale) kèm thông số nhân vật để tính sàn chênh cấp (World điền lúc dựng). */
export interface CreepScale {
  hp: number;
  atk: number;
  speed: number;
  react: number;
  eliteHp: number;
  eliteAtk: number;
  minHits: number;
  minHitPct: number;
  /** BAL 0.7.9: đòn 💨 (công ×heavyMul) và báo trước theo id quái (World điền từ liveRules). */
  heavyIds?: readonly string[];
  heavyMul?: number;
  /** 0.7.11: sàn công tinh anh so với quái thường cùng loại (0 = tắt). */
  eliteVsCreep?: number;
  teleMs?: Readonly<Record<string, number>>;
  /** Một đòn đánh thường của người mạnh nhất (trước giáp quái). */
  heroHit?: number;
  heroHp?: number;
  heroDef?: number;
}

export type EnemyState = 'idle' | 'chase' | 'telegraph' | 'attack' | 'recover' | 'hurt' | 'dead' | 'return' | 'transform';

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
  /** Lần gần nhất trúng đòn trực tiếp (không tính nhịp độc) và chỗ của bé gây ra; chỉ «Giữ Cổng» đọc. Không vào golden. */
  struckAt = -Infinity;
  struckBy = 0;
  /** «Giữ Cổng»: đang đi đường, không đẩy và không bị quái khác đẩy. */
  passing = false;
  /** «Giữ Cổng» (AC-102-4-18): quái phá cổng, không rẽ sang bé. Đi trong ảnh mạng cho máy khách và chủ mới. Không vào golden. */
  rusher = false;
  /** 0.9.6: vừa mất mục tiêu vì bé ẩn (đứng yên, giữ hướng): UI hiện dấu "?". Tắt khi thấy lại bé / hết ẩn. Không RNG, không vào golden. */
  lostSight = false;
  attackDir: Vec = { x: 0, y: 1 };
  attackOrigin: Vec = { x: 0, y: 0 };
  attackHit = false;
  cooldownUntil = 0;
  freezeUntil = 0;
  /** S97-13 độc bám quái (Dược Sĩ) + chậm theo quái; nghề cũ luôn 0. */
  poisonUntil = 0;
  poisonNextAt = 0;
  poisonDmg = 0;
  poisonStacks = 0;
  poisonSeat = 0;
  /** 1.0.3 #17: độc đang bám chỉ do phản ứng R5 (hạ quái không kích Lối). */
  poisonNoKit = false;
  slowUntil = 0;
  slowMul = 1;
  /** 1.0.3 #17 phản ứng hệ (`sim/reactions.ts`; chỉ ghi khi `elements` + `reactions`): hệ nhớ, lúc trúng, chỗ bé đặt; giờ được nổ lại, giờ được nhận sát thương lan. */
  reactEl: string | undefined;
  reactAt = 0;
  reactBy = 0;
  reactLockUntil = 0;
  splashLockUntil = 0;
  knock = { vx: 0, vy: 0, until: 0 };
  shieldOpenUntil = 0;
  wanderTarget: Vec | null = null;
  nextWanderAt = 0;
  // --- Đòn riêng vùng 2–5 (enemyAttacks.ts). Trạng thái tạm của trận: không lưu giữa màn (quái khôi phục về chỗ, hồi đầy).
  /** Đang chui đất / bay lên: không bị nhắm/trúng đòn (vòng cam chỗ trồi lên đã hiện). */
  hidden = false;
  /** Khiên pha lê của Trụ Cộng Hưởng: chặn N đòn; `wardBy` = uid trụ (trụ bị hạ → khiên vỡ). */
  ward = 0;
  wardBy = -1;
  /** Tinh anh đã biến hình (≤ 50% máu): ra đòn dày hơn, báo trước giữ nguyên. */
  transformed = false;
  /** Điểm đòn đã khóa lúc báo trước (bào tử rơi, chỗ trồi/đáp). */
  target: Vec = { x: 0, y: 0 };
  /** Loạt bắn: còn bao nhiêu viên, lúc bắn viên kế. */
  burstLeft = 0;
  nextBurstAt = 0;
  /** Tia sửa chữa đang nối tới quái uid nào (-1 = không). */
  linkUid = -1;
  /** Mai gương (Rùa Long): lần dội đạn kế tiếp được phép từ thời điểm này. */
  mirrorReadyAt = 0;
  /** Đội nhiều anh hùng: chỗ đang nhắm (−1 = chưa chọn), dính tới `targetUntil`; bit i = đã trúng bé chỗ i trong đòn này. */
  targetSeat = -1;
  targetUntil = 0;
  hitMask = 0;
  /** Cân bằng theo số người: nhân quãng hồi chiêu đòn (1 = một mình). */
  cdScale = 1;
  /** CREEP-X3: nhân tốc chạy và tầm phát hiện (1 = như cũ). */
  speedMul = 1;
  sightMul = 1;
  /** creepLive tinh anh: khiên tạm (bất tử có báo hiệu) và Đòn Đỏ chí tử (vòng đỏ). */
  /** Báo trước đòn (ms): def.attack.telegraphMs, creepLive ghi đè theo bảng MONSTER-MECHANICS. */
  teleMs: number;
  invulUntil = 0;
  shieldsDone = 0;
  lethalAt = 0;
  nextLethalAt = 0;

  constructor(
    readonly uid: number,
    readonly spawnId: string,
    readonly def: EnemyDef,
    readonly level: number,
    pos: Vec,
    /** Quái tinh anh: máu ×2,2, đòn ×1,45, to hơn [cân bằng]. */
    readonly elite = false,
    readonly questId?: string,
    readonly guardOf?: string,
  ) {
    this.pos = { ...pos };
    this.prev = { ...pos };
    this.home = { ...pos };
    const s = enemyStats(def, level);
    this.hp = this.maxHp = Math.round(s.hp * (elite ? 2.2 : 1));
    this.atk = Math.round(s.atk * (elite ? 1.45 : 1));
    this.defense = s.def;
    this.teleMs = def.attack.telegraphMs;
  }

  get radius() {
    return this.def.radius * (this.elite ? 1.15 : 1);
  }

  get alive() {
    return this.state !== 'dead';
  }

  /** Còn sống và đang ở trên mặt đất (nhắm/trúng đòn được). */
  get targetable() {
    return this.state !== 'dead' && !this.hidden;
  }

  /** Hệ số hồi chiêu: tinh anh đã biến hình ra đòn dày hơn [cân bằng]. */
  get cdMul() {
    return (this.transformed ? 0.6 : 1) * this.cdScale;
  }

  /** Áp bảng `partyScale` lúc dựng (HP, sát thương, nhịp đánh); nhân 1 = không đổi gì (n = 1). */
  applyParty(row: { enemyHpMul: number; enemyDamageMul: number; enemyCooldownMul: number }, creep?: CreepScale | null) {
    // Cờ creepLive (BAL-08): hệ số + sàn theo nhân vật TRƯỚC bảng theo số người, để đội nhiều người vẫn chia đều thời gian hạ quái.
    if (creep) {
      const e = this.elite;
      this.hp = this.maxHp = Math.round(this.maxHp * (e ? creep.eliteHp : creep.hp));
      this.atk = Math.round(this.atk * (e ? creep.eliteAtk : creep.atk));
      if (creep.heroHit && creep.minHits > 0) this.hp = this.maxHp = Math.max(this.maxHp, Math.round(creep.minHits * (e ? creep.eliteHp : 1) * mitigate(creep.heroHit, this.defense)));
      // K-251230-514 (1A): đòn quái thường = đúng % máu bé (không còn max với đòn gốc), để nghề giòn không ăn nhiều % hơn nghề trâu.
      if (creep.heroHp && creep.minHitPct > 0) this.atk = Math.ceil((creep.minHitPct * creep.heroHp * (50 + (creep.heroDef ?? 0))) / 50);
      if (!e) {
        this.speedMul = creep.speed;
        this.sightMul = creep.speed;
      }
    }
    if (creep?.heavyIds?.includes(this.def.id) && creep.heavyMul) this.atk = Math.round(this.atk * creep.heavyMul);
    // 0.7.11 (live): đòn tinh anh ≥ eliteVsCreep × đòn quái thường cùng loại (trước nhân theo số người, nhân như nhau nên giữ tỉ lệ).
    if (creep?.eliteVsCreep && this.elite) {
      let n = Math.round(enemyStats(this.def, this.level).atk * creep.atk);
      if (creep.heroHp && creep.minHitPct > 0) n = Math.ceil((creep.minHitPct * creep.heroHp * (50 + (creep.heroDef ?? 0))) / 50);
      if (creep.heavyIds?.includes(this.def.id) && creep.heavyMul) n = Math.round(n * creep.heavyMul);
      this.atk = Math.max(this.atk, Math.round(n * creep.eliteVsCreep));
    }
    if (creep?.teleMs?.[this.def.id]) this.teleMs = creep.teleMs[this.def.id]!;
    if (row.enemyHpMul !== 1) this.hp = this.maxHp = Math.round(this.maxHp * row.enemyHpMul);
    if (row.enemyDamageMul !== 1) this.atk = Math.round(this.atk * row.enemyDamageMul);
    this.cdScale = row.enemyCooldownMul;
    if (creep && !this.elite) this.cdScale /= creep.react;
  }

  setState(s: EnemyState, now: number, durationMs = 0) {
    this.state = s;
    this.stateSince = now;
    this.stateUntil = now + durationMs;
    if (s === 'telegraph') this.hitMask = 0;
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
    this.lostSight = false;
    this.knock.until = 0;
    this.freezeUntil = 0; // bỏ choáng/trói của kỹ năng
    this.hidden = false;
    this.ward = 0;
    this.wardBy = -1;
    this.linkUid = -1;
    this.burstLeft = 0;
    this.targetSeat = -1;
    this.setState('idle', now);
  }
}

// ---------------------------------------------------------------------------
// Hành vi

export type Behavior = (e: Enemy, w: World, dt: number) => void;
const registry = new Map<string, Behavior>();
/** Thời gian tinh anh biến hình (ms). */
export const TRANSFORM_MS = 1200;

export function registerBehavior(key: string, b: Behavior) {
  registry.set(key, b);
}
export function getBehavior(key: string): Behavior {
  const b = registry.get(key);
  if (!b) throw new Error(`Hành vi quái chưa đăng ký: ${key}`);
  return b;
}

export const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * Phát hiện / bỏ đuổi người chơi: thấy BẤT KỲ bé còn đứng trong tầm nhìn thì đuổi; bỏ đuổi khi bé gần nhất đã xa.
 * 0.9.6: bé đang tàng hình không được thấy / đuổi (chỉ khi `w.anyStealth`). Trả true khi quái không còn mục tiêu CHỈ vì mọi bé còn đứng đều đang ẩn.
 */
function updateAggro(e: Enemy, w: World): boolean {
  const pool = w.targetPool;
  const hide = w.anyStealth;
  let hiddenOnly = false;
  const sight = e.def.sightTiles * e.sightMul * TILE;
  let nearest = Infinity;
  let seen = false;
  for (let i = 0; i < pool.length; i++) {
    const h = pool[i]!;
    if (h.state === 'down') continue;
    if (hide && w.isHidden(h)) {
      hiddenOnly = true;
      continue;
    }
    const d = dist(e.pos, h.pos);
    if (d < nearest) nearest = d;
    if (!e.aggro && !seen && d <= sight && w.grid.lineOfSight(e.pos.x, e.pos.y, h.pos.x, h.pos.y)) seen = true;
  }
  if (nearest === Infinity) {
    e.aggro = false;
    return hiddenOnly;
  }
  if (!e.aggro && seen) e.aggro = true;
  else if (e.aggro && (nearest > sight * 2 || dist(e.pos, e.home) > 14 * TILE)) e.aggro = false;
  return false;
}

/** Đi về phía điểm đích: thẳng nếu đường trống, ngược lại theo trường dòng chảy. */
export function moveToward(e: Enemy, w: World, target: Vec, speed: number, dt: number, useFlow: boolean) {
  let goal = target;
  if (useFlow && !w.grid.clearPath(e.pos, target, e.radius)) {
    const step = w.flow.nextStep(e.pos.x, e.pos.y);
    if (step) goal = step;
  }
  const dx = goal.x - e.pos.x;
  const dy = goal.y - e.pos.y;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;
  const poisonSlow = e.slowUntil > w.time ? e.slowMul : 1; // S97-13: chậm theo quái (chiêu Độc); nghề cũ luôn ×1
  const s = Math.min(len, (speed * e.speedMul * w.slowAt(e.pos) * poisonSlow * dt) / 1000);
  e.face(dx, dy);
  w.grid.moveCircle(e.pos, e.radius, (dx / len) * s, (dy / len) * s);
}

function wander(e: Enemy, w: World, dt: number) {
  if (!e.wanderTarget || w.time >= e.nextWanderAt) {
    const ang = w.rng.next() * Math.PI * 2;
    const r = w.rng.next() * TILE * 1.5;
    const t = { x: e.home.x + Math.cos(ang) * r, y: e.home.y + Math.sin(ang) * r };
    e.wanderTarget = w.grid.lineOfSight(e.home.x, e.home.y, t.x, t.y, true) ? t : { ...e.home };
    e.nextWanderAt = w.time + 1500 + w.rng.next() * 2000;
  }
  moveToward(e, w, e.wanderTarget, e.def.speed, dt, false);
}

/** Choáng, đẩy lùi, khựng vì trúng đòn, đang biến hình. true = con quái không làm gì thêm bước này. Module tự lái quái cũng gọi. */
export function hitReaction(e: Enemy, w: World, dt: number): boolean {
  if (!e.alive) return true;
  if (w.time < e.freezeUntil) return true;
  if (w.time < e.knock.until) {
    w.grid.moveCircle(e.pos, e.radius, (e.knock.vx * dt) / 1000, (e.knock.vy * dt) / 1000);
  }
  if (e.state === 'hurt') {
    if (w.time >= e.stateUntil) e.setState('chase', w.time);
    return true;
  }
  if (e.state === 'transform') {
    if (w.time >= e.stateUntil) e.setState('chase', w.time);
    return true;
  }
  return false;
}

/** Phần chung: bị đẩy lùi, đứng hình, hồi phục sau trúng đòn, về nhà. Trả true nếu đã xử lý xong bước. */
export function common(e: Enemy, w: World, dt: number): boolean {
  if (hitReaction(e, w, dt)) return true;
  // Tinh anh vùng 2–5 (M4 mục 2.1…5.1): ≤ 50% máu thì biến hình 1,2 s (bất tử, không đánh), sau đó ra đòn dày hơn.
  // Không cắt ngang đòn đã báo trước.
  if (e.elite && !e.transformed && e.def.regionId !== 'forest' && !w.rules.noEliteLive && e.hp <= e.maxHp * 0.5 && e.state !== 'telegraph' && e.state !== 'attack' && !e.hidden) {
    e.transformed = true;
    e.setState('transform', w.time, TRANSFORM_MS);
    w.emit({ type: 'enemyFx', uid: e.uid, fx: 'transform', x: e.pos.x, y: e.pos.y });
    return true;
  }
  const wasAggro = e.aggro;
  const lost = updateAggro(e, w);
  if (!lost) e.lostSight = false;
  else if (wasAggro) e.lostSight = true;
  if (!e.aggro && (e.state === 'chase' || e.state === 'idle' || e.state === 'return')) {
    // 0.9.6: mất mục tiêu vì bé tàng hình → đứng yên, giữ hướng nhìn / đi cuối cùng (mặc định nhìn xuống); không gọi `rng`, không phạt quái.
    if (lost) {
      e.state = 'idle';
      return true;
    }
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
  e.setState('telegraph', w.time, e.teleMs);
  w.emit({ type: 'telegraph', uid: e.uid, shape, durationMs: e.teleMs });
}

export function dirTo(from: Vec, to: Vec): Vec {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: dx / len, y: dy / len };
}

/**
 * Lao theo làn (Sói Thép Rêu; Tê Tê dùng với giáp). `canTrigger` (mặc định luôn đúng) cho hành vi vùng chặn bắt đầu báo trước
 * (vd Khiên Bánh Răng chỉ húc khi bé ở trước mặt, lệch nhịp bẫy — `enemies/gear.ts`).
 */
export function dashAttack(e: Enemy, w: World, dt: number, onRecover?: () => void, canTrigger?: (h: Vec) => boolean) {
  const a = e.def.attack;
  if (e.state === 'telegraph') {
    if (w.time >= e.stateUntil) {
      e.setState('attack', w.time, a.activeMs);
      e.attackHit = false;
      e.hitMask = 0;
      e.attackOrigin = { ...e.pos };
      w.emit({ type: 'enemyAttack', uid: e.uid });
    }
    return;
  }
  if (e.state === 'attack') {
    const step = ((a.dashSpeed ?? 400) * dt) / 1000;
    const hitWall = w.grid.moveCircle(e.pos, e.radius, e.attackDir.x * step, e.attackDir.y * step);
    // Lao qua bé nào trúng bé đó (mỗi bé một lần mỗi cú lao).
    for (const hh of w.heroes) {
      if (e.hitMask & (1 << hh.seat) || hh.state === 'down' || dist(e.pos, hh.pos) > (a.hitRadius ?? e.radius) + hh.radius) continue;
      e.hitMask |= 1 << hh.seat;
      e.attackHit = true;
      w.damageHero(e.atk, e.pos, a.knockback, hh);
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
      e.cooldownUntil = w.time + a.cooldownMs * e.cdMul;
      e.setState('chase', w.time);
    }
    return;
  }
  // chase
  const h = w.targetOf(e);
  const d = dist(e.pos, h.pos);
  if (
    d <= a.triggerTiles * TILE &&
    w.time >= e.cooldownUntil &&
    // Có `canTrigger`: bé đứng sát (chạm nhau) thì húc tại chỗ dù clearPath sai (góc tường) — tránh kẹt mãi trước khiên.
    (w.grid.clearPath(e.pos, h.pos, e.radius) || (!!canTrigger && d <= e.radius + h.radius + 8)) &&
    (!canTrigger || canTrigger(h.pos))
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
  const h = w.targetOf(e);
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
      e.cooldownUntil = w.time + a.cooldownMs * e.cdMul;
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
    w.grid.moveCircle(e.pos, e.radius, (away.x * e.def.speed * e.speedMul * dt) / 1000, (away.y * e.def.speed * e.speedMul * dt) / 1000);
    e.face(-away.x, -away.y);
  } else if (!canSee || d > keep + TILE * 0.5) {
    moveToward(e, w, h.pos, e.def.chaseSpeed, dt, true);
  } else e.face(h.pos.x - e.pos.x, h.pos.y - e.pos.y);
});

