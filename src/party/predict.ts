// Máy khách tự đoán bước đi của CHÍNH MÌNH (NET-LAG-02 P1-b): chỉ di chuyển + chặn tường, chỉnh dần về vị trí host báo.
// Thuần TypeScript, không Phaser/DOM/sim: phép di chuyển có va chạm do bên gọi truyền vào (World.moveHero của World phản chiếu).

export interface Pt {
  x: number;
  y: number;
}

/** Lịch sử đường đi đoán được giữ bao lâu (ms): phủ độ trễ khứ hồi tới host (p99 ~ 0,5 s). */
export const PRED_HISTORY_MS = 1000;
/** Quá bấy nhiêu px so với đường đã đi (1 ô = 64) thì bỏ đoán, gán thẳng vị trí host. */
export const PRED_SNAP_PX = 64;
/** Sai lệch ngang ≤ bấy nhiêu px thì coi là khớp (không chỉnh, khỏi rung). */
export const PRED_DEAD_PX = 1.5;
/** Hằng số thời gian chỉnh dần về host (ms). */
export const PRED_TAU_MS = 100;
/** Vị trí host khớp với điểm đường đoán cũ hơn từng này ms thì host đang chậm hơn mình (vùng chậm, bị chặn mà máy khách không biết): kéo về. */
export const PRED_MAX_AGE_MS = 700;
/** Mất ảnh host quá bấy nhiêu ms (NL2-R6) thì đứng yên chờ, không đi tự do tiếp. */
export const PRED_STALE_MS = 300;

interface Sample extends Pt {
  t: number;
}

/** Điểm gần nhất của đường gấp khúc `h` tới `p`: khoảng cách + chỉ số đoạn + tham số trên đoạn. */
function nearest(h: Sample[], p: Pt): { d: number; q: Pt; t: number } {
  if (h.length === 1) return { d: Math.hypot(p.x - h[0]!.x, p.y - h[0]!.y), q: { x: h[0]!.x, y: h[0]!.y }, t: h[0]!.t };
  let best = { d: Infinity, q: { x: h[0]!.x, y: h[0]!.y }, t: h[0]!.t };
  for (let i = 0; i + 1 < h.length; i++) {
    const a = h[i]!;
    const b = h[i + 1]!;
    const sx = b.x - a.x;
    const sy = b.y - a.y;
    const l2 = sx * sx + sy * sy;
    const u = l2 > 0 ? Math.min(1, Math.max(0, ((p.x - a.x) * sx + (p.y - a.y) * sy) / l2)) : 0;
    const q = { x: a.x + sx * u, y: a.y + sy * u };
    const d = Math.hypot(p.x - q.x, p.y - q.y);
    if (d <= best.d + 1e-9) best = { d, q, t: a.t + (b.t - a.t) * u }; // hoà: lấy đoạn muộn hơn
  }
  return best;
}

export class SelfPredictor {
  /** Vị trí đoán hiện tại; null = chưa/không đoán (theo host). */
  pos: Pt | null = null;
  private hist: Sample[] = [];
  private lastFreshAt = 0;
  /** Đếm để test/overlay. */
  readonly stats = { snaps: 0, corrections: 0 };

  /** `move` di chuyển `p` (tại chỗ) theo (dx,dy) có chặn tường, như `World.moveHero`. */
  constructor(private move: (p: Pt, dx: number, dy: number) => void) {}

  reset() {
    this.pos = null;
    this.hist = [];
  }

  /**
   * Một khung hình. `host` = vị trí + cờ rảnh của ảnh mới nhất (null nếu chưa có / ảnh quá cũ → chỉ đoán, không chỉnh).
   * `free` = còn đoán được (đi/đứng/đánh/niệm/đỡ; bên gọi đã nhân hệ số tốc độ vào `speedPxPerSec`); false = bị đẩy, ngã, bị loại → trả null để bên gọi theo host.
   * `push` = lực kéo (px/s) của sàn xoay / băng chuyền, cộng vào bước đi (NL2-R3).
   * Trả vị trí để vẽ, hoặc null = không đoán.
   */
  step(now: number, dtMs: number, mx: number, my: number, speedPxPerSec: number, host: { x: number; y: number; free: boolean; fresh: boolean } | null, push?: Pt | null): Pt | null {
    if (!host || !host.free) {
      this.reset();
      return null;
    }
    if (!this.pos) {
      this.pos = { x: host.x, y: host.y };
      this.hist = [{ ...this.pos, t: now }];
      this.lastFreshAt = now;
    }
    if (host.fresh) this.lastFreshAt = now;
    const stale = now - this.lastFreshAt > PRED_STALE_MS; // R6: mất ảnh lâu → giữ nguyên chỗ
    const len = Math.hypot(mx, my);
    const dts = Math.min(dtMs, 50) / 1000;
    if (!stale && len > 0.1) {
      const k = Math.min(1, 1 / len);
      const step = speedPxPerSec * dts;
      this.move(this.pos, mx * k * step, my * k * step);
    }
    if (!stale && push && (push.x !== 0 || push.y !== 0)) this.move(this.pos, push.x * dts, push.y * dts);
    this.hist.push({ x: this.pos.x, y: this.pos.y, t: now });
    while (this.hist.length > 2 && now - this.hist[1]!.t > PRED_HISTORY_MS) this.hist.shift();
    if (host.fresh) this.reconcile(host, now, dtMs);
    return this.pos;
  }

  private reconcile(host: Pt, now: number, dtMs: number) {
    const pos = this.pos!;
    this.stats.snaps++;
    const n = nearest(this.hist, host);
    if (n.d > PRED_SNAP_PX) {
      // Lệch hẳn khỏi đường đã đi (dịch chuyển, bị đẩy, tường khác): gán thẳng.
      this.stats.corrections++;
      pos.x = host.x;
      pos.y = host.y;
      this.hist = [{ x: pos.x, y: pos.y, t: this.hist[this.hist.length - 1]!.t }];
      return;
    }
    let ex = 0;
    let ey = 0;
    // Sai lệch ngang: host khác đường đoán (ví dụ host bị chặn mà mình không) → kéo dần cả đường về phía host.
    if (n.d > PRED_DEAD_PX) {
      ex = host.x - n.q.x;
      ey = host.y - n.q.y;
    }
    // Host khớp điểm đường đoán quá cũ: kéo về điểm đó (vẫn giữ cần đẩy vào tường mà host đã bị chặn → lệch giữ ổn định, nhỏ).
    let shift = true;
    if (ex === 0 && ey === 0 && now - n.t > PRED_MAX_AGE_MS) {
      ex = n.q.x - pos.x;
      ey = n.q.y - pos.y;
      shift = false; // kéo vị trí về điểm khớp rồi bắt đầu đường mới (không nội suy qua chỗ nhảy)
    }
    if (ex === 0 && ey === 0) return;
    this.stats.corrections++;
    const k = 1 - Math.exp(-dtMs / PRED_TAU_MS);
    const dx = ex * k;
    const dy = ey * k;
    if (shift)
      for (const s of this.hist) {
        s.x += dx;
        s.y += dy;
      }
    pos.x += dx;
    pos.y += dy;
    if (!shift) this.hist = [{ x: pos.x, y: pos.y, t: now }]; // vị trí vừa nhảy so với đường cũ: bắt đầu đường mới
  }
}
