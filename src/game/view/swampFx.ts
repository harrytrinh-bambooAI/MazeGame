// Logic hình thuần cho đòn quái Đầm Lầy Sương (S3-d2, không Phaser → test được). Chỉ đọc sự kiện sim của S3-a:
// - đạn `spore` (Nấm Pháo Bào Tử): quả bào tử bay chậm, kéo VỆT HỒNG phía sau, vẽ trên lớp sương (AC-M4SWAMP-10-1);
// - enemyFx `spore_charge`: nòng nạp hồng suốt lúc báo trước (PD-412: 1,0 s);
// - enemyFx `spore_burst`: 6 sự kiện / lần vỡ, mỗi sự kiện một hạt bay theo `dir` (AC-M4SWAMP-10-2);
// - enemyFx `shield_flash`: viền lóe trắng phía mặt khiên của Nấm Khiên Mũ suốt lúc báo trước (PD-413: 0,7 s).
// Giảm chuyển động: không nhấp nháy, không rung — giữ màu/hình tĩnh (hạt vỡ đứng yên rồi tắt).

export const SWAMP_FX = {
  /** Hồng bào tử (cùng màu mây bào tử cũ / bảng màu Đầm). */
  pink: 0xff4d8d,
  white: 0xffffff,
  /** Số đốt vệt hồng phía sau quả bào tử. */
  trailDots: 5,
  /** Khoảng cách giữa hai đốt vệt (px thế giới). */
  trailGap: 10,
  /** Mặc định khi sự kiện thiếu `ms`: nòng nạp 1,0 s (PD-412), viền lóe 0,7 s (PD-413). */
  chargeMs: 1000,
  flashMs: 700,
  /** Hạt vỡ: bay ra `burstDist` px trong `burstMs`, rồi tắt. */
  burstMs: 420,
  burstDist: 34,
  /** Nhịp lóe viền khiên khi không giảm chuyển động (≤ 3 lần/s, PD-419). */
  flashHz: 3,
} as const;

export type TrailDot = { x: number; y: number; r: number; alpha: number };

/** Vệt hồng: các đốt nối đuôi ngược hướng bay, nhỏ và mờ dần. Đứng yên (vận tốc 0) → không vệt. */
export function sporeTrail(x: number, y: number, vx: number, vy: number, n: number = SWAMP_FX.trailDots, gap: number = SWAMP_FX.trailGap): TrailDot[] {
  const v = Math.hypot(vx, vy);
  if (v === 0 || n <= 0) return [];
  const ux = vx / v;
  const uy = vy / v;
  const out: TrailDot[] = [];
  for (let i = 1; i <= n; i++) {
    const k = 1 - i / (n + 1);
    out.push({ x: x - ux * gap * i, y: y - uy * gap * i, r: 2 + 5 * k, alpha: 0.75 * k });
  }
  return out;
}

/** Nòng nạp: độ đầy 0 → 1 theo thời gian đã nạp (`t` ms trên tổng `ms`). Giảm chuyển động → hình tĩnh đầy sẵn. */
export function chargeFill(t: number, ms: number, reduce: boolean): number {
  if (reduce) return 1;
  return Math.min(1, Math.max(0, t / Math.max(1, ms)));
}

/** Bán kính quầng nòng (px) theo độ đầy. */
export const chargeRadius = (fill: number) => 6 + 8 * fill;

/** Độ đậm viền lóe trắng: lóe ≤ 3 lần/s trong `ms`, hết `ms` → 0. Giảm chuyển động → giữ đặc 0,9 không nhấp nháy. */
export function shieldFlashAlpha(t: number, ms: number, reduce: boolean): number {
  if (t < 0 || t >= ms) return 0;
  if (reduce) return 0.9;
  const phase = (t / 1000) * SWAMP_FX.flashHz;
  return 0.55 + 0.4 * Math.abs(Math.cos(phase * Math.PI));
}

/** Cung viền khiên: nửa vòng quay về hướng `dir` (mặt khiên ở trước). Trả góc bắt đầu/kết thúc (rad). */
export function shieldArc(dir: { x: number; y: number } | undefined): { a0: number; a1: number } {
  const a = dir && (dir.x || dir.y) ? Math.atan2(dir.y, dir.x) : 0;
  return { a0: a - Math.PI / 2, a1: a + Math.PI / 2 };
}

/** Một hạt bào tử vỡ tại thời điểm `t` ms: bay ra theo `dir`, mờ dần; hết `burstMs` → null.
 *  Giảm chuyển động → đứng yên ở nửa quãng, màu đặc, rồi tắt. */
export function burstParticle(x: number, y: number, dir: { x: number; y: number } | undefined, t: number, reduce: boolean): TrailDot | null {
  const { burstMs, burstDist } = SWAMP_FX;
  if (t < 0 || t >= burstMs) return null;
  const d = dir ?? { x: 0, y: 0 };
  const k = reduce ? 0.5 : t / burstMs;
  const ease = 1 - (1 - k) * (1 - k);
  return { x: x + d.x * burstDist * ease, y: y + d.y * burstDist * ease, r: 4, alpha: reduce ? 0.9 : 0.9 * (1 - k) };
}

/** Các fx Đầm mà FxView vẽ (sự kiện enemyFx). */
export const SWAMP_ENEMY_FX = ['spore_charge', 'spore_burst', 'shield_flash'] as const;
