// Gợi Ý Lối (US-092-6, PD-526): 2 câu cùng 3 biểu tượng → cộng điểm `laneHints` của từng Lối → Lối điểm cao là gợi ý, hòa thì Lối cũ (đứng đầu trong nghề).
// Ánh xạ nằm hết trong dữ liệu `engines.json`; chưa có ánh xạ (thiếu laneHints ở bất kỳ Lối nào của nghề, hoặc nghề < 2 Lối) → null = không gợi ý.
import type { ClassId, Content } from '@/content';
import type { EngineLane } from '@/content/talentSchemas';

export interface HintSet {
  /** Lối của nghề, thứ tự dữ liệu (Lối cũ trước). */
  lanes: EngineLane[];
  /** Biểu tượng câu trả lời = khoá `laneHints` (👥 💥 🛡), mỗi câu hiện đúng các biểu tượng này. */
  icons: string[];
}

export function hintSetOf(content: Content, classId: ClassId): HintSet | null {
  const lanes = content.engines.lanes.filter((l) => l.classId === classId);
  if (lanes.length < 2 || lanes.some((l) => !l.laneHints)) return null;
  const icons = Object.keys(lanes[0]!.laneHints!);
  if (icons.length === 0 || icons.length > 3 || lanes.some((l) => Object.keys(l.laneHints!).length !== icons.length || icons.some((i) => !(i in l.laneHints!)))) return null;
  return { lanes, icons };
}

/** Lối gợi ý + Lối dự phòng. Điểm bằng nhau → giữ thứ tự dữ liệu (Lối cũ trước). */
export function suggestLanes(set: HintSet, answers: readonly string[]): { pick: EngineLane; alt: EngineLane[] } {
  const score = (l: EngineLane) => answers.reduce((s, a) => s + (l.laneHints![a] ?? 0), 0);
  const ranked = set.lanes.map((l, i) => ({ l, i, s: score(l) })).sort((a, b) => b.s - a.s || a.i - b.i);
  return { pick: ranked[0]!.l, alt: ranked.slice(1).map((r) => r.l) };
}
