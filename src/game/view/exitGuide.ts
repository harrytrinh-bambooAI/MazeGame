// US-M4X-02: mũi tên chỉ lối thoát khi cổng vùng kế đang chờ mở (vừa hạ boss) — cho bé chưa biết đọc.
// Thuần (không Phaser) để test được; MazeScene chỉ vẽ theo kết quả.

export interface Pt {
  x: number;
  y: number;
}

/** Bán kính vòng mũi tên quanh bé (px thế giới) và khoảng cách tới lối thoát thì ẩn (≈ 1,5 ô 64 px). */
export const EXIT_GUIDE = { radius: 72, hideDist: 96, pulseMs: 900, pulseAmp: 0.08 } as const;

export interface ExitGuideLook {
  x: number;
  y: number;
  /** Góc xoay cho icon `hint_arrow` (vẽ chỉ XUỐNG): 0 = chỉ xuống. */
  rotation: number;
  scale: number;
  /** Lối thoát được chỉ (gần nhất). */
  target: Pt;
}

/** Lời đọc to (không emoji) + toast (icon trước). */
export const exitGuideText = (regionName: string) => ({
  toast: `🚪 Ra lối thoát để mở cổng ${regionName}!`,
  speak: `Ra lối thoát để mở cổng ${regionName}!`,
});

/**
 * Vị trí + hướng mũi tên. null khi không có lối thoát hoặc bé đã đứng sát lối thoát.
 * Giảm chuyển động: kích thước cố định. Bình thường: phồng nhẹ theo nhịp (không nhấp nháy, không đổi độ mờ).
 */
export function exitGuide(hero: Pt, exits: readonly Pt[], now: number, reduceMotion: boolean): ExitGuideLook | null {
  let best: Pt | null = null;
  let bestD = Infinity;
  for (const e of exits) {
    const d = Math.hypot(e.x - hero.x, e.y - hero.y);
    if (d < bestD) (bestD = d), (best = e);
  }
  if (!best || bestD <= EXIT_GUIDE.hideDist) return null;
  const a = Math.atan2(best.y - hero.y, best.x - hero.x);
  const scale = reduceMotion ? 1 : 1 + EXIT_GUIDE.pulseAmp * Math.sin((now / EXIT_GUIDE.pulseMs) * Math.PI * 2);
  return { x: hero.x + Math.cos(a) * EXIT_GUIDE.radius, y: hero.y + Math.sin(a) * EXIT_GUIDE.radius, rotation: a - Math.PI / 2, scale, target: best };
}
