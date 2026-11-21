// Rèn theo nhịp (đợt 3A): thuần trang trí. Chế tạo luôn thành công và cho đúng chỉ số; 3/3 nhịp chuẩn chỉ thêm viền lấp lánh.
// Logic thời gian ở đây (thuần, dễ test); giao diện chỉ gọi.
import type { AlbumConfig } from '@/content';

export type ForgeCfg = AlbumConfig['forge'];
export type BeatResult = 'perfect' | 'miss';

/** Thời điểm (ms từ lúc bắt đầu) vòng sáng nhịp `i` bắt đầu thu và khi nó khép lại đúng mục tiêu. */
export function beatTimes(cfg: ForgeCfg, i: number): { start: number; target: number } {
  const start = i * (cfg.closeMs + cfg.gapMs);
  return { start, target: start + cfg.closeMs };
}

/** Chạm lúc `t` cho nhịp `i`: chuẩn nếu lệch mục tiêu ≤ windowMs (mỗi phía). Chạm trước khi vòng hiện (trước start) tính trượt. */
export function judgeTap(cfg: ForgeCfg, i: number, t: number): { result: BeatResult; offsetMs: number } {
  const { start, target } = beatTimes(cfg, i);
  const offsetMs = t - target;
  return { result: t >= start && Math.abs(offsetMs) <= cfg.windowMs ? 'perfect' : 'miss', offsetMs };
}

/** Nhịp `i` đã quá hạn (không còn chạm chuẩn được nữa). */
export const beatExpired = (cfg: ForgeCfg, i: number, t: number) => t > beatTimes(cfg, i).target + cfg.windowMs;

/** Thời gian cả màn (đến hết cửa sổ nhịp cuối). */
export const forgeDuration = (cfg: ForgeCfg) => beatTimes(cfg, cfg.beats - 1).target + cfg.windowMs;

/** Lấp lánh khi mọi nhịp đều chuẩn. */
export const isSparkling = (cfg: ForgeCfg, results: readonly BeatResult[]) => results.length === cfg.beats && results.every((r) => r === 'perfect');
