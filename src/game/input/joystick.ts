// Cần ảo: vector đi từ độ lệch ngón so với điểm chạm đầu (thuần, test được ở node).
export const DEAD = 0.18;

/** (dx, dy) = ngón − điểm chạm đầu (px), R = bán kính cần (px). Trả vector độ lớn ≤ 1; trong vùng chết → 0. */
export function joystickVector(dx: number, dy: number, R: number): { mx: number; my: number } {
  const len = Math.hypot(dx, dy);
  const n = Math.min(1, len / R);
  if (n < DEAD) return { mx: 0, my: 0 };
  return { mx: (dx / Math.max(len, 1)) * n, my: (dy / Math.max(len, 1)) * n };
}
