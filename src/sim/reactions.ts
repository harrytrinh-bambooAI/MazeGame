// 1.0.3 #17 Phản Ứng Hệ, lõi (US-103-PHAN-UNG-HE, TECH-103-HE 3.4). Gọi ở cuối `hitEnemy`, chỉ khi `elements` và `reactions` cùng bật,
// và chỉ với quái còn sống (M4: đòn hạ quái không nổ). Không rút RNG. Đòn phản ứng đi qua `World.reactionHit`, không quay lại đây nên không đệ quy.
// P1: nhớ hệ, khoá, R1, R3. R2, R4, R5 mới báo sự kiện `react` (tác dụng và R6 thuộc P2).
import type { Enemy } from './enemy';
import { TILE } from './grid';
import type { World } from './world';

const EPS = 1e-6;

/** `dmg` = sát thương đòn có hệ `el` vừa trúng quái `e` của bé `seat`. */
export function elementReaction(w: World, e: Enemy, el: string, dmg: number, seat: number): void {
  const cfg = w.content.combat.reactions;
  if (!cfg) return;
  const now = w.time;
  const prev = e.reactEl;
  const by = e.reactBy;
  const fresh = now - e.reactAt <= cfg.windowMs + EPS;
  e.reactEl = el;
  e.reactAt = now;
  e.reactBy = seat;
  if (!prev || !fresh || now < e.reactLockUntil - EPS) return;
  const p = cfg.pairs.find(({ els: [a, b] }) => (a === prev && b === el) || (a === el && b === prev));
  if (!p) return;
  e.reactLockUntil = now + cfg.lockMs;
  w.emit({ type: 'react', id: p.id, uid: e.uid, x: e.pos.x, y: e.pos.y, seat, by });
  // H: đòn vừa kích (gồm chí mạng của chính nó), bỏ hệ số khắc chế.
  const amount = Math.max(1, Math.round((p.mul * dmg) / w.elementMul(el, e)));
  if (p.self) {
    if (p.stunMs) w.stunEnemy(e, p.stunMs);
    w.reactionHit(e, amount, seat);
  }
  if (!p.jumps) return;
  const range = (p.rangeTiles ?? 0) * TILE;
  w.enemies
    .filter((o) => o !== e && o.targetable && o.state !== 'transform' && now >= o.invulUntil && now >= o.splashLockUntil - EPS)
    .map((o) => ({ o, d: Math.hypot(o.pos.x - e.pos.x, o.pos.y - e.pos.y) }))
    .filter(({ o, d }) => d <= range + o.radius)
    .sort((a, b) => a.d - b.d || a.o.uid - b.o.uid)
    .slice(0, p.jumps)
    .forEach(({ o }) => {
      if (w.blockHit(o, e.pos)) return; // khiên chắn / khiên pha lê đỡ như mọi đòn
      o.splashLockUntil = now + cfg.splashLockMs;
      w.reactionHit(o, amount, seat);
    });
}
