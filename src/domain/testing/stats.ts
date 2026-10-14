// Tiện ích thống kê cho test (kiểm định chi-bình-phương).

/** Thống kê χ² của số đếm quan sát so với xác suất kỳ vọng (bỏ ô kỳ vọng 0 — phải quan sát 0). */
export function chiSquare(observed: readonly number[], probs: readonly number[]): { stat: number; df: number; zeroViolations: number } {
  const n = observed.reduce((a, b) => a + b, 0);
  let stat = 0;
  let df = -1;
  let zeroViolations = 0;
  observed.forEach((o, i) => {
    const e = n * probs[i]!;
    if (e === 0) {
      if (o > 0) zeroViolations++;
      return;
    }
    stat += (o - e) ** 2 / e;
    df++;
  });
  return { stat, df, zeroViolations };
}

/** Giá trị tới hạn χ² ở mức ý nghĩa 0,001 theo bậc tự do (đủ cho bảng 5 độ hiếm). */
export const CHI2_CRIT_001: Record<number, number> = { 1: 10.83, 2: 13.82, 3: 16.27, 4: 18.47 };
