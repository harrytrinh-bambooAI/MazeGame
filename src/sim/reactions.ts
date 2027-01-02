// 1.0.3 #17 Phản Ứng Hệ, lõi (US-103-PHAN-UNG-HE, TECH-103-HE 3.4). Gọi ở cuối `hitEnemy`, chỉ khi `elements` và `reactions` cùng bật,
// và chỉ với quái còn sống (M4: đòn hạ quái không nổ). Không rút RNG. Đòn phản ứng đi qua `World.reactionHit`, không quay lại đây nên không đệ quy.
// Tác dụng của từng cặp khai trong `combat.reactions.pairs`; R6 «Thuốc Lâu» là `extendAlchMs`.
import type { Enemy } from './enemy';
import { TILE } from './grid';
import type { Hero } from './hero';
import type { World } from './world';

const EPS = 1e-6;
/** Nguồn bùa tốc của R4 trong `alchBuff` (đã đi qua mạng); không tính là «bùa Dược Sĩ» cho R6. */
const HASTE_SRC = 'react';

/** Quái khác quanh `e` (trong `tiles` ô), gần trước; bỏ quái đang chui / bay / biến hình / bất tử. */
function around(w: World, e: Enemy, tiles: number): Enemy[] {
  return w.enemies
    .filter((o) => o !== e && o.targetable && o.state !== 'transform' && w.time >= o.invulUntil)
    .map((o) => ({ o, d: Math.hypot(o.pos.x - e.pos.x, o.pos.y - e.pos.y) }))
    .filter(({ o, d }) => d <= tiles * TILE + o.radius)
    .sort((a, b) => a.d - b.d || a.o.uid - b.o.uid)
    .map(({ o }) => o);
}

/** R6: kéo dài mọi bùa Dược Sĩ đang có của bé, không quá hạn tối đa ghi lúc ném. Trả true nếu có bùa dài thêm. */
function extendAlch(h: Hero, now: number, ms: number): boolean {
  let done = false;
  for (const b of h.alchBuff) {
    if (b.src === HASTE_SRC || b.until <= now || !b.max) continue;
    const until = Math.min(b.max, b.until + ms);
    if (until > b.until) (b.until = until), (done = true);
  }
  return done;
}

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
  const hero = w.heroes[seat]!;
  const ext = extendAlch(hero, now, cfg.extendAlchMs);
  w.emit({ type: 'react', id: p.id, uid: e.uid, x: e.pos.x, y: e.pos.y, seat, by, ...(ext ? { ext: true } : {}) });
  // H: đòn vừa kích (gồm chí mạng của chính nó), bỏ hệ số khắc chế.
  const amount = Math.max(1, Math.round((p.mul * dmg) / w.elementMul(el, e)));
  /** Sát thương lan: mỗi quái nhận tối đa một lần mỗi `splashLockMs`; khiên đỡ như mọi đòn (`e` đã trúng đòn kích nên không xét lại). */
  const splash = (o: Enemy) => {
    if (now < o.splashLockUntil - EPS || (o !== e && w.blockHit(o, e.pos))) return;
    o.splashLockUntil = now + cfg.splashLockMs;
    w.reactionHit(o, amount, seat);
  };
  if (p.haste && p.hasteMs) hero.addAlchBuff(HASTE_SRC, 'speed', p.haste, now + p.hasteMs, now);
  if (p.self) {
    if (p.stunMs) w.stunEnemy(e, p.stunMs);
    w.reactionHit(e, amount, seat);
  }
  if (p.poisonMs) for (const o of around(w, e, p.rangeTiles ?? 0)) if (!w.blockHit(o, e.pos)) w.reactionPoison(o, p.poisonMs, seat);
  if (p.area) [e, ...around(w, e, p.rangeTiles ?? 0)].forEach(splash);
  if (p.jumps) around(w, e, p.rangeTiles ?? 0).filter((o) => now >= o.splashLockUntil - EPS).slice(0, p.jumps).forEach(splash);
}
