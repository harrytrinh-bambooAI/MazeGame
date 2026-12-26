// Phần thuần của bộ đệm nội suy phía client (NET-LAG-02 P1-a): đo jitter tới ảnh + đoán trước ngắn. Không Phaser/DOM/sim.

/** Độ trễ nội suy nhỏ nhất (LAN) và lớn nhất (mạng giật), ms. */
export const INTERP_MIN_MS = 100;
export const INTERP_MAX_MS = 200;
/** Khoảng cách danh nghĩa giữa hai ảnh (3 tick 60 Hz). */
export const SNAP_GAP_MS = 50;
/** Đoán trước tối đa khi hết ảnh mới (quá thì đứng yên chờ). */
export const EXTRAP_MAX_MS = 100;

/**
 * Đo jitter thời điểm tới của ảnh: |khoảng cách tới (giờ máy) − khoảng cách giờ sim|.
 * Lên nhanh, xuống chậm (xấp xỉ p95): một lần kẹt TCP đẩy bộ đệm lên ngay, mạng êm lại thì co dần.
 */
export class JitterMeter {
  jitter = 0;
  private lastArr = -1;
  private lastT = -1;

  /** Quên mốc trước (nối lại / ảnh đầy đủ bắt đầu lại): không tính khoảng trống vào jitter. */
  gap() {
    this.lastArr = this.lastT = -1;
  }

  onSnap(now: number, simT: number) {
    if (this.lastArr >= 0) {
      const dT = simT - this.lastT;
      if (dT > 0 && dT < 500) {
        const dev = Math.abs(now - this.lastArr - dT);
        this.jitter += (dev - this.jitter) * (dev > this.jitter ? 0.3 : 0.015);
      }
    }
    this.lastArr = now;
    this.lastT = simT;
  }

  /** clamp(100, 50 + 2×jitter, 200). */
  interpMs(): number {
    return Math.min(INTERP_MAX_MS, Math.max(INTERP_MIN_MS, SNAP_GAP_MS + 2 * this.jitter));
  }
}

/** Dịch `cur` thêm `overMs` theo vận tốc giữa hai ảnh liền nhau (`prev` → `cur`, cách nhau `gapMs`). Nhảy xa (dịch chuyển) thì giữ nguyên. */
/** `maxSpeed` (px/s, nếu có): quãng giữa hai ảnh > 2 × maxSpeed × gap thì là lướt/dịch chuyển → không đoán (NL2-R2). */
export function extrapolate(cur: { x: number; y: number }, prev: { x: number; y: number } | undefined, gapMs: number, overMs: number, maxSpeed?: number): { x: number; y: number } {
  if (!prev || gapMs <= 0 || overMs <= 0) return cur;
  const dx = cur.x - prev.x;
  const dy = cur.y - prev.y;
  if (!Number.isFinite(dx) || !Number.isFinite(dy) || Math.hypot(dx, dy) > 400) return cur;
  if (maxSpeed !== undefined && Math.hypot(dx, dy) > (2 * maxSpeed * gapMs) / 1000) return cur;
  const k = Math.min(overMs, EXTRAP_MAX_MS) / gapMs;
  return { x: cur.x + dx * k, y: cur.y + dy * k };
}
