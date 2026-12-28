// Độ Thuần Thục ⭐ (US-091-9): 0–5 sao mỗi Lối, chỉ tăng. Sim chỉ đếm kích hoạt; ở đây đổi đếm → sao (có trần mỗi ván) và đọc / ghi cờ.
// Cờ `mastery:<classId>:<lối>:<sao>` (mức nằm trong khoá, Ben §8.2); đọc ⭐ = mức lớn nhất. Không có phép giảm sao ở bất kỳ nhánh nào.
import type { ClassId, Content } from '@/content';

type Flags = Readonly<Record<string, true>>;

export const MASTERY_MAX = 5;
export const masteryFlag = (classId: ClassId, laneId: string, star: number) => `mastery:${classId}:${laneId}:${star}`;

export function masteryStars(flags: Flags, classId: ClassId, laneId: string): number {
  const pre = `mastery:${classId}:${laneId}:`;
  let best = 0;
  for (const f of Object.keys(flags)) {
    if (!f.startsWith(pre)) continue;
    const n = Number(f.slice(pre.length));
    if (Number.isInteger(n) && n > best) best = Math.min(MASTERY_MAX, n);
  }
  return best;
}

/** Sao mới sau một ván có `count` kích hoạt đã xử lý: tăng không quá `capPerRun`, tổng không quá 5, không bao giờ thấp hơn `current`. */
export function masteryAfterRun(content: Content, laneId: string, count: number, current: number): number {
  const lane = content.engines.lanes.find((l) => l.id === laneId);
  if (!lane) return current;
  const earned = lane.mastery.starAt.filter((t) => count >= t).length;
  return Math.max(current, Math.min(MASTERY_MAX, current + Math.min(earned, lane.mastery.capPerRun)));
}

/** Cờ cần ghi để ⭐ của Lối đạt `stars` (chỉ thêm; cờ mức thấp được giữ). */
export function masteryFlagsToAdd(flags: Flags, classId: ClassId, laneId: string, stars: number): string[] {
  return masteryStars(flags, classId, laneId) >= stars ? [] : [masteryFlag(classId, laneId, stars)];
}

/** Tham số tầng sau khi cộng `perStar` × ⭐ (chỉ khoá quy mô có trong `perStar`; sát thương đơn không đổi). */
export function engineParamsAt(content: Content, laneId: string, tier: number, stars: number): Record<string, number> {
  const lane = content.engines.lanes.find((l) => l.id === laneId);
  const base = lane?.tiers[tier]?.params;
  if (!lane || !base) return {};
  const out: Record<string, number> = { ...base };
  for (const [k, per] of Object.entries(lane.mastery.perStar as Record<string, number>)) if (k in out) out[k] = out[k]! + per * Math.max(0, Math.min(MASTERY_MAX, stars));
  return out;
}
