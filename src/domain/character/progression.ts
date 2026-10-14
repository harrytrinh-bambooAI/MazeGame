// Cấp độ & EXP (Input mục 5). Trần cấp lấy từ cấu hình; không có cấp/chỉ số ẩn vượt trần.
import type { Progression } from '@/content';

/** EXP cần để đi từ cấp `level` lên `level + 1`. Ở cấp tối đa trả 0. */
export function expToNext(p: Progression, level: number): number {
  if (level >= p.maxLevel) return 0;
  const { a, b, c } = p.expCurve;
  return a + b * level + c * level * level;
}

/** Tổng EXP từ cấp 1 đến `level`. */
export function totalExpToReach(p: Progression, level: number): number {
  let sum = 0;
  for (let l = 1; l < Math.min(level, p.maxLevel); l++) sum += expToNext(p, l);
  return sum;
}

export interface LevelState {
  level: number;
  /** EXP tích trong cấp hiện tại (0 ở cấp tối đa). */
  exp: number;
}

export interface ExpGainResult extends LevelState {
  levelsGained: number;
  /** EXP bị bỏ vì đã ở cấp tối đa (LEVEL-01). */
  overflow: number;
}

/** Cộng EXP, lên nhiều cấp nếu đủ. Ở cấp tối đa EXP không tích thêm. */
export function addExp(p: Progression, state: LevelState, amount: number): ExpGainResult {
  if (!Number.isFinite(amount) || amount < 0) throw new RangeError(`EXP không hợp lệ: ${amount}`);
  let { level, exp } = state;
  let remaining = Math.floor(amount);
  const startLevel = level;
  while (remaining > 0 && level < p.maxLevel) {
    const need = expToNext(p, level) - exp;
    if (remaining >= need) {
      remaining -= need;
      level++;
      exp = 0;
    } else {
      exp += remaining;
      remaining = 0;
    }
  }
  return { level, exp, levelsGained: level - startLevel, overflow: remaining };
}

/** Kỹ năng/tính năng mở khi đi từ cấp `from` lên `to` (không gồm `from`). */
export function unlocksBetween(p: Progression, from: number, to: number): string[] {
  return p.skillUnlocks.filter((u) => u.level > from && u.level <= to).map((u) => u.unlock);
}
