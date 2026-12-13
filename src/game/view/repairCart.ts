// US-M4MINE-21 (nợ hình BUG-L2-09): xe mỏ sửa xong chạy trên ray. Sim chỉ phát `cart_horn` (lúc lắp) rồi `cart_go`
// sau REPAIR_CART_HORN_MS; lớp hình tự dựng đoạn ray ngắn từ chỗ lắp và tính vị trí xe theo world.time. Hàm thuần,
// chỉ đọc lưới + thời gian sim, không ghi gì vào sim (golden không đổi).
import { TILE, type Vec } from '@/sim/grid';
import { CART_SPEED } from '@/sim/mechanisms/minecart';
import { REPAIR_CART_HORN_MS } from '@/sim/world';
import { WARN_LEAD_MS } from './cartWarn';

/** Số ô ray tối đa của đoạn xe chạy (*) giả định FE. */
export const REPAIR_TRACK_MAX = 6;

type T = [number, number];
type SolidGrid = { w: number; h: number; isSolid(tx: number, ty: number): boolean };

/** Hướng thử theo thứ tự cố định (phải, xuống, trái, lên) → cùng màn cùng ray. */
const DIRS: readonly T[] = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];

/** Đoạn ray: từ ô lắp đi thẳng theo hướng có lối trống dài nhất (≤ max ô sau ô lắp). Không có lối → chỉ ô lắp. */
export function repairTrack(grid: SolidGrid, at: Vec, max: number = REPAIR_TRACK_MAX): T[] {
  const sx = Math.floor(at.x / TILE);
  const sy = Math.floor(at.y / TILE);
  let best: T[] = [[sx, sy]];
  for (const [dx, dy] of DIRS) {
    const run: T[] = [[sx, sy]];
    for (let k = 1; k <= max; k++) {
      const x = sx + dx * k;
      const y = sy + dy * k;
      if (x < 0 || y < 0 || x >= grid.w || y >= grid.h || grid.isSolid(x, y)) break;
      run.push([x, y]);
    }
    if (run.length > best.length) best = run;
  }
  return best;
}

export type RepairPhase = 'horn' | 'moving' | 'parked';

export interface RepairCartPose {
  phase: RepairPhase;
  x: number;
  y: number;
  /** Ray dọc → xoay sprite 90°. */
  vertical: boolean;
  /** Ô ray bật đèn vàng (xe sẽ tới trong WARN_LEAD_MS, trừ ô xe đang đứng). */
  warn: T[];
}

const px = ([x, y]: T): Vec => ({ x: x * TILE + TILE / 2, y: y * TILE + TILE / 2 });

/**
 * Vị trí xe theo thời gian sim. `hornAt` = world.time lúc nhận `cart_horn`; `goAt` = lúc nhận `cart_go` (null = chưa).
 * Còi: xe đứng ở ô lắp; chạy: CART_SPEED dọc ray; hết ray → đậu ở cuối.
 */
export function repairCartPose(track: readonly T[], hornAt: number, goAt: number | null, time: number): RepairCartPose {
  const len = (track.length - 1) * TILE;
  const start = px(track[0]!);
  const end = px(track[track.length - 1]!);
  const vertical = track.length > 1 && track[1]![0] === track[0]![0];
  const dist = goAt === null ? 0 : Math.min(len, ((time - goAt) / 1000) * CART_SPEED);
  const phase: RepairPhase = goAt === null ? 'horn' : dist >= len ? 'parked' : 'moving';
  const f = len > 0 ? dist / len : 0;
  // Ms còn lại tới lúc chạy: chưa có cart_go thì ước theo còi của sim.
  const waitMs = goAt === null ? Math.max(0, hornAt + REPAIR_CART_HORN_MS - time) : 0;
  const warn: T[] = [];
  if (phase !== 'parked') {
    track.forEach((t, i) => {
      const ahead = i * TILE - dist;
      if (ahead <= TILE / 2) return; // ô xe đang đứng / đã qua
      const eta = waitMs + (ahead / CART_SPEED) * 1000;
      if (eta <= WARN_LEAD_MS) warn.push(t);
    });
  }
  return { phase, x: start.x + (end.x - start.x) * f, y: start.y + (end.y - start.y) * f, vertical, warn };
}

type HornCart = { state: string; pos: Vec };

/** `cart_horn` của bộ xe mỏ cơ quan (mech minecart) phát tại vị trí xe đang còi → không phải xe sửa. */
export function isMechHorn(carts: readonly HornCart[], at: Vec): boolean {
  return carts.some((c) => c.state === 'horn' && Math.abs(c.pos.x - at.x) < 1 && Math.abs(c.pos.y - at.y) < 1);
}
