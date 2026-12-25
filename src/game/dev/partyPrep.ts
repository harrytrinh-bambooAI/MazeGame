// Chuẩn bị đội cho bài test LAN (hook `__mca.partyGather/partyHurt/partyCalm`, chỉ chạy trên World chuẩn của host).
import type { World } from '@/sim/world';

/** Mọi quái hiện có ngừng ra đòn mới (hồi chiêu vô hạn). */
export function calmEnemies(w: World) {
  for (const e of w.enemies) e.cooldownUntil = 1e12;
}

/** Đặt máu chỗ `seat` = `ratio` × máu tối đa (tối thiểu 1). */
export function hurtSeat(w: World, seat: number, ratio: number) {
  const h = w.heroes[seat];
  if (h) h.hp = Math.max(1, Math.round(h.maxHp * ratio));
}

/** Bất tử sau gather: đủ cho một lần bấm Giúp + host trả lời khi máy tải nặng. */
export const GATHER_IFRAMES_MS = 3000;

/**
 * Tập cả đội sát chỗ 0 (cách 24 px), xóa hồi chiêu Giúp, quái ngừng đánh, mọi bé còn đứng đầy máu và bất tử 3 s.
 * Đầy máu: bước Giúp sau đó (`hurtSeat` một bé) có đúng một bé thiếu máu → Giúp không chỉ định luôn trúng bé đó
 * (B16: Bơ còn 19/126 sau các bước trước nên host hồi nhầm Bơ thay vì Sữa).
 */
export function gatherParty(w: World) {
  const c = w.heroes[0]!.pos;
  w.heroes.forEach((h, i) => {
    if (i > 0) {
      h.pos = { x: c.x + i * 24, y: c.y };
      h.prev = { ...h.pos };
    }
    h.helpCdUntil = 0;
    if (h.state !== 'down' && !h.removed) {
      h.hp = h.maxHp;
      h.iframesUntil = Math.max(h.iframesUntil, w.time + GATHER_IFRAMES_MS);
    }
  });
  calmEnemies(w);
}
