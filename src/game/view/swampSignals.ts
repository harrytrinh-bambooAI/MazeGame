// Logic hình thuần của Đầm Lầy Sương (không Phaser → test được):
// - US-M4SWAMP-01: ván cầu thép hẹp 1 ô (lối nối có nước sâu hai bên) → vẽ ván nối có viền thép = mép an toàn.
// - US-M4SWAMP-08: đèn tín hiệu cam trên cọc (spawn `deco` landmark 'signal', maze/regions.ts) sáng 2,5 ô,
//   nhấp nháy `signal_blink` 2 khung · 2 fps khi bật; giảm chuyển động → sáng đặc (PD-419).
import type { Grid } from '@/sim/grid';
import type { LevelDef, Spawn } from '@/sim/level';
import { SIGNAL_RADIUS } from '@/sim/maze/decorate';

export const SWAMP_SIGNAL = {
  /** Bán kính quầng sáng (ô) — trùng nguồn sáng của sim (world.ts). */
  radius: SIGNAL_RADIUS,
  /** Nhịp clip `signal_blink`: 2 khung, 2 fps (≤ 3 lần/s, PD-419). */
  fps: 2,
  /** Đèn bật khi trời tối từ ngưỡng này (*): chạng vạng đã bật để kịp làm địa danh. */
  onAt: 0.25,
  /** Cam đèn tín hiệu (M4-REGIONS §3 bảng màu). */
  color: 0xff7a1a,
} as const;

export type Lane = { tx: number; ty: number; dir: 'h' | 'v' };

/** Ván hẹp 1 ô: ô đi được có nước (đặc) ở hai bên vuông góc và đi tiếp được theo trục còn lại.
 *  `dir` = hướng ván chạy ('h': nước trên/dưới, đi trái ↔ phải). */
export function narrowLanes(grid: Pick<Grid, 'w' | 'h' | 'isSolid'>): Lane[] {
  const out: Lane[] = [];
  const S = (x: number, y: number) => grid.isSolid(x, y);
  for (let y = 1; y < grid.h - 1; y++)
    for (let x = 1; x < grid.w - 1; x++) {
      if (S(x, y)) continue;
      if (S(x, y - 1) && S(x, y + 1) && (!S(x - 1, y) || !S(x + 1, y))) out.push({ tx: x, ty: y, dir: 'h' });
      else if (S(x - 1, y) && S(x + 1, y) && (!S(x, y - 1) || !S(x, y + 1))) out.push({ tx: x, ty: y, dir: 'v' });
    }
  return out;
}

/** Cọc đèn tín hiệu của màn (thứ tự theo tuyến chính). */
export function signalPosts(level: Pick<LevelDef, 'spawns'>): Spawn[] {
  return level.spawns.filter((s) => s.kind === 'deco' && s.data?.landmark === 'signal');
}

export const signalOn = (nightness: number) => nightness >= SWAMP_SIGNAL.onAt;

/** Khung đèn: tắt ban ngày; bật thì `signal_0`/`signal_1` đổi mỗi 1000/fps ms; giảm chuyển động → `signal_1` liên tục. */
export function signalFrame(now: number, on: boolean, reduce: boolean): 'signal_off' | 'signal_0' | 'signal_1' {
  if (!on) return 'signal_off';
  if (reduce) return 'signal_1';
  return Math.floor(now / (1000 / SWAMP_SIGNAL.fps)) % 2 === 0 ? 'signal_1' : 'signal_0';
}

/** Độ đậm quầng sáng trên lớp tối: theo độ tối; khung tối của nhịp nháy vẫn giữ 60 % (đèn không "mất" khỏi bản đồ). */
export function signalGlowAlpha(nightness: number, frame: string): number {
  if (frame === 'signal_off') return 0;
  return Math.min(1, nightness) * (frame === 'signal_0' ? 0.6 : 1);
}

/** Góc cọc: lệch từ tâm ô về phía nước (hai cạnh đặc kề nhau) — cọc đứng ở góc tường nước (M4-REGIONS §3). */
export function postCorner(grid: Pick<Grid, 'isSolid'>, tx: number, ty: number): [number, number] {
  const dx = grid.isSolid(tx - 1, ty) ? -1 : grid.isSolid(tx + 1, ty) ? 1 : 0;
  const dy = grid.isSolid(tx, ty - 1) ? -1 : grid.isSolid(tx, ty + 1) ? 1 : 0;
  return [dx, dy];
}
