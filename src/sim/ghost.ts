// Bóng ma đường đua (B1/E1): ghi vị trí anh hùng theo tick mô phỏng (không dùng đồng hồ thật) → mảng số nguyên gọn để lưu
// trên máy → phát lại bằng nội suy theo `world.time`. Chỉ để xem: bóng ma không va chạm, không ảnh hưởng sim.
import { STEP_MS } from './world';

/** Ghi một mẫu mỗi 6 tick (100 ms). */
export const GHOST_EVERY = 6;
/** Tối đa 3 phút mẫu — đủ cho đường đua dài nhất; quá thì ngừng ghi (bóng ma đứng ở mẫu cuối). */
export const GHOST_MAX_SAMPLES = 1800;
const FORMAT = 1;

export class GhostRecorder {
  readonly xs: number[] = [];
  readonly ys: number[] = [];
  constructor(readonly every = GHOST_EVERY) {}

  /** Gọi sau mỗi bước sim (và một lần lúc dựng, tick 0): chỉ lấy mẫu ở tick chia hết cho `every`. */
  record(tick: number, x: number, y: number) {
    if (tick % this.every !== 0) return;
    this.put(tick / this.every, x, y);
  }

  /** Về đích giữa hai mẫu: thêm mẫu cuối ở chỉ số kế tiếp để bóng ma dừng đúng ở cổng. */
  finish(tick: number, x: number, y: number) {
    this.put(Math.ceil(tick / this.every), x, y);
  }

  private put(i: number, x: number, y: number) {
    if (i >= GHOST_MAX_SAMPLES) return;
    if (i < this.xs.length) return; // đã có mẫu tick này
    // Thiếu mẫu (vd bỏ lỡ một lần gọi): lặp mẫu trước để chỉ số mẫu luôn = tick / every.
    while (this.xs.length < i) {
      this.xs.push(this.xs[this.xs.length - 1] ?? Math.round(x));
      this.ys.push(this.ys[this.ys.length - 1] ?? Math.round(y));
    }
    this.xs.push(Math.round(x));
    this.ys.push(Math.round(y));
  }

  /** Mã hóa: [phiên bản, every, x0, y0, dx1, dy1, …] (chênh lệch giữa các mẫu → số nhỏ, JSON gọn). */
  encode(): number[] {
    const out = [FORMAT, this.every];
    for (let i = 0; i < this.xs.length; i++) {
      out.push(i ? this.xs[i]! - this.xs[i - 1]! : this.xs[i]!, i ? this.ys[i]! - this.ys[i - 1]! : this.ys[i]!);
    }
    return out;
  }
}

export interface GhostTrack {
  stepMs: number;
  xs: number[];
  ys: number[];
}

/** Đọc mảng đã lưu; sai định dạng → null (bỏ qua bóng ma hỏng thay vì lỗi). */
export function decodeGhost(data: readonly number[] | undefined | null): GhostTrack | null {
  if (!data || data.length < 4 || data[0] !== FORMAT || !(data[1]! > 0) || data.length % 2 !== 0) return null;
  const every = data[1]!;
  const xs: number[] = [];
  const ys: number[] = [];
  for (let i = 2; i < data.length; i += 2) {
    const k = xs.length;
    xs.push(k ? xs[k - 1]! + data[i]! : data[i]!);
    ys.push(k ? ys[k - 1]! + data[i + 1]! : data[i + 1]!);
  }
  if (xs.some((v) => !Number.isFinite(v)) || ys.some((v) => !Number.isFinite(v))) return null;
  return { stepMs: every * STEP_MS, xs, ys };
}

export interface GhostPose {
  x: number;
  y: number;
  /** Hướng di chuyển (để chọn hình chạy/đứng, lật trái/phải). */
  dx: number;
  dy: number;
  /** Đã hết bản ghi (bóng ma đã về đích). */
  done: boolean;
}

/** Vị trí bóng ma tại thời điểm `ms` của lượt chạy (nội suy tuyến tính giữa hai mẫu). */
export function ghostAt(g: GhostTrack, ms: number): GhostPose {
  const n = g.xs.length;
  const f = Math.max(0, ms / g.stepMs);
  const i = Math.min(n - 1, Math.floor(f));
  const j = Math.min(n - 1, i + 1);
  const t = j === i ? 0 : f - i;
  return {
    x: g.xs[i]! + (g.xs[j]! - g.xs[i]!) * t,
    y: g.ys[i]! + (g.ys[j]! - g.ys[i]!) * t,
    dx: g.xs[j]! - g.xs[i]!,
    dy: g.ys[j]! - g.ys[i]!,
    done: f >= n - 1,
  };
}
