// TECH-099 §2 (GT-2): thú của Người Gọi Thú pha 1. Vật thú = một phần tử `World.beasts` (không máu, không bị nhắm, không chặn gì);
// thú chớp = `HeroShot` có đích `home`. Không rút `rng`, giờ là giờ sim.
import { TILE, type Vec } from './grid';
import type { HeroShot, World } from './world';

export const BEAST_KINDS = ['bird', 'bear', 'treant', 'tiger', 'lifetree', 'grove'] as const; // CHỈ THÊM CUỐI: chỉ số đi lên mạng (GT-4)
export type BeastKind = (typeof BEAST_KINDS)[number];

export interface Beast {
  id: number;
  kind: BeastKind;
  /** Dạng a / b / c theo vũ khí. */
  form: 0 | 1 | 2;
  seat: number;
  x: number;
  y: number;
  r: number;
  from: number;
  until: number;
  /** Nhịp (0 = không có nhịp: mỗi quái một lần khi vào vùng) và giờ nhịp kế. */
  every: number;
  nextAt: number;
  /** Chốt lúc gọi = atk × damageMul. */
  dmg: number;
  pull: number;
  rootMs: number;
  /** Phần cộng sát thương của dấu chim (0.06 = +6 %); 0 = không dấu. */
  markMul: number;
  heal?: { pct: number; every: number; from: number };
  rooted: Set<number>;
  element?: string;
  fx: string;
}

/** US-099 AC-099-2-6: trần cố định. Rừng Thú (`grove`) không tính. */
export const BEAST_CAPS = { perHero: 2, perGame: 4 };
/** Nhịp đầu như `rain` (200 ms), nên số nhịp = `waves` trong bảng chiêu. */
export const BEAST_FIRST_BEAT_MS = 200;

const ownerUp = (w: World, b: Beast) => {
  const h = w.heroes[b.seat];
  return !!h && !h.removed && h.state !== 'down';
};
/** Còn hạn và chủ còn đứng (đọc được cả giữa hai lần `updateBeasts`). */
export const beastLive = (w: World, b: Beast) => b.until > w.time && ownerUp(w, b);

export function addBeast(w: World, b: Beast) {
  if (b.kind !== 'grove') {
    const drop = (own: boolean, cap: number) => {
      const same = w.beasts.filter((o) => o.kind !== 'grove' && (!own || o.seat === b.seat));
      if (same.length >= cap) w.beasts.splice(w.beasts.indexOf(same[0]!), 1);
    };
    drop(true, BEAST_CAPS.perHero);
    drop(false, BEAST_CAPS.perGame);
  }
  w.beasts.push(b);
}

/** Một nhịp của mọi vật thú; gọi ngay trước `updateStrikes` (đòn đẩy vào `strikes` được xử lý cùng tick). */
export function updateBeasts(w: World) {
  for (let i = w.beasts.length - 1; i >= 0; i--) if (!beastLive(w, w.beasts[i]!)) w.beasts.splice(i, 1);
  for (const b of w.beasts) {
    if (b.kind === 'bird') {
      const h = w.heroes[b.seat]!;
      b.x = h.pos.x;
      b.y = h.pos.y;
    }
    const inside = (p: Vec, r: number) => Math.hypot(p.x - b.x, p.y - b.y) <= b.r + r;
    const strike = { at: w.time, x: b.x, y: b.y, r: b.r, dmg: b.dmg, fx: b.fx, seat: b.seat, ...(b.rootMs > 0 ? { stunMs: b.rootMs } : {}), ...(b.element ? { element: b.element } : {}) };
    if (b.every > 0) {
      if (w.time < b.nextAt) continue;
      b.nextAt += b.every;
      w.emit({ type: 'beastAct', id: b.id, kind: b.kind, x: b.x, y: b.y, seat: b.seat });
      if (b.dmg > 0) w.strikes.push({ ...strike, ...(b.pull > 0 ? { pull: b.pull } : {}) });
      else {
        // Sát thương 0: không đi qua `strikes` (hitEnemy luôn trừ ít nhất 1 máu). Kéo chờ hết trói rồi mới trôi.
        for (const e of w.enemies) {
          if (!e.targetable || !inside(e.pos, e.radius)) continue;
          if (b.rootMs > 0) w.stunEnemy(e, b.rootMs);
          if (b.pull > 0 && !e.def.shield) {
            w.pullTo(e, b.x, b.y, b.pull, b.rootMs);
            // K928 P1: khựng như khi trúng đòn (không trừ máu), nếu không quái đi lại ngay và thoát vùng. Không cắt đòn đã báo, không phá biến hình.
            if (e.state !== 'telegraph' && e.state !== 'attack' && e.state !== 'transform') e.setState('hurt', w.time, b.rootMs + w.content.combat.enemyHurtStunMs);
          }
        }
      }
    } else if (b.dmg > 0 || b.rootMs > 0) {
      // Không nhịp: chỉ xếp đòn khi có mục tiêu MỚI trong vùng (tránh sự kiện `strike` mỗi tick); `once` lo phần mỗi mục tiêu một lần.
      const boss = w.boss;
      const fresh = w.enemies.some((e) => e.targetable && !b.rooted.has(e.uid) && inside(e.pos, e.radius)) || (b.dmg > 0 && !!boss?.alive && !boss.invulnerable && !b.rooted.has(-1) && inside(boss.pos, boss.radius));
      if (fresh) w.strikes.push({ ...strike, once: b.rooted });
    }
  }
}

/** Dấu của chim tại mục tiêu: mức lớn nhất trong các chim đang phủ (không cộng). */
export function beastMarkAt(w: World, p: Vec, r: number): number {
  let m = 0;
  for (const b of w.beasts) if (b.markMul > m && beastLive(w, b) && Math.hypot(p.x - b.x, p.y - b.y) <= b.r + r) m = b.markMul;
  return m;
}

/** Mục tiêu của thú chớp: quái / boss thấy được trong tầm, gần trước, bằng nhau thì `uid` nhỏ (boss = -1). */
export function rushTargets(w: World, from: Vec, range: number): { uid: number; pos: Vec; d: number }[] {
  const out: { uid: number; pos: Vec; d: number }[] = [];
  const consider = (uid: number, pos: Vec, r: number) => {
    const d = Math.hypot(pos.x - from.x, pos.y - from.y);
    if (d <= range + r && w.grid.lineOfSight(from.x, from.y, pos.x, pos.y)) out.push({ uid, pos, d });
  };
  for (const e of w.enemies) if (e.targetable) consider(e.uid, e.pos, e.radius);
  const boss = w.boss;
  if (boss?.alive && boss.state !== 'dormant') consider(-1, boss.pos, boss.radius);
  return out.sort((a, b) => a.d - b.d || a.uid - b.uid);
}

/** Bẻ lái về đích còn sống; đích mất thì bay thẳng tiếp. */
export function steerHome(w: World, p: HeroShot) {
  const pos = p.home === -1 ? (w.boss?.alive ? w.boss.pos : undefined) : w.enemies.find((e) => e.uid === p.home && e.targetable)?.pos;
  if (!pos) return;
  const dx = pos.x - p.pos.x;
  const dy = pos.y - p.pos.y;
  const d = Math.hypot(dx, dy);
  if (d < 1e-6) return;
  const speed = Math.hypot(p.vel.x, p.vel.y);
  p.vel = { x: (dx / d) * speed, y: (dy / d) * speed };
}

/** Sói con: thú chớp mới từ chỗ cắn vào quái gần nhất, kể cả chính quái đó; không đẻ tiếp. */
export function spawnCub(w: World, parent: HeroShot, at: Vec) {
  const t = rushTargets(w, at, 7 * TILE)[0];
  if (!t) return;
  const { cubMul, ...rest } = parent;
  const speed = Math.hypot(parent.vel.x, parent.vel.y);
  const d = t.d || 1;
  const cub: HeroShot = {
    ...rest,
    id: w.nextShotId(),
    pos: { ...at },
    prev: { ...at },
    vel: t.d > 0 ? { x: ((t.pos.x - at.x) / d) * speed, y: ((t.pos.y - at.y) / d) * speed } : { ...parent.vel },
    damage: Math.round(parent.damage * cubMul!),
    rangeLeft: 7 * TILE,
    pierceLeft: 0,
    hit: new Set(),
    home: t.uid,
  };
  w.heroShots.push(cub);
  w.emit({ type: 'heroShot', id: cub.id, fx: cub.fx, seat: cub.ownerSeat });
}

/** Còi Thú (AC-099-4-4): đòn thường trúng đủ `beastEvery` lần thì một thú nhỏ lao từ bé theo mục tiêu vừa trúng, cắn một lần rồi tan. */
export function whistleHit(w: World, wave: HeroShot, target: number, at: Vec) {
  wave.whistle = false;
  const h = w.heroes[wave.ownerSeat];
  const r = w.content.combat.ranged.whistle;
  if (!h || h.weapon !== 'whistle' || h.state === 'down' || ++h.whistleHits < r.beastEvery!) return;
  h.whistleHits = 0;
  const d = Math.hypot(at.x - h.pos.x, at.y - h.pos.y) || 1;
  const pup = w.fireHeroShot({ x: (at.x - h.pos.x) / d, y: (at.y - h.pos.y) / d }, { speed: r.projectileSpeed * (1 + h.projSpeed), rangeTiles: 7, radius: r.radius, damageMul: r.beastMul!, fx: 'beast_pup', pierce: 0, aoeRadius: 0, aoeMul: 0 }, h);
  pup.home = target;
}
