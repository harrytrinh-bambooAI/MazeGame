// US-M4X-35: boss bản "Rất khó" là nội dung sau game — chỉ mở khi bé đã thanh tẩy boss cuối (Rồng, cờ `boss:<bossId vùng 5>`).
// Trước đó chọn "Rất khó" thì trận boss chạy bản Khó (nhiệm vụ phụ vẫn theo Rất khó). Sim không đổi → golden giữ nguyên.
import type { Content } from '@/content';

export type BossDiff = 'medium' | 'hard' | 'very_hard';

/** Đã thanh tẩy boss vùng cuối (vùng có `index` lớn nhất) → mở nội dung sau game. */
export function postGameOpen(content: Content, flags: Readonly<Record<string, true>>): boolean {
  const last = [...content.regions].filter((r) => r.bossId).sort((a, b) => b.index - a.index)[0];
  return !!last && !!flags[`boss:${last.bossId}`];
}

/** Độ khó boss thực chạy: Rất khó chỉ sau game, chưa tới thì hạ về Khó. */
export function bossDiffFor(content: Content, flags: Readonly<Record<string, true>>, picked: string): BossDiff {
  if (picked === 'very_hard') return postGameOpen(content, flags) ? 'very_hard' : 'hard';
  return picked === 'hard' ? 'hard' : 'medium';
}

/** Id phòng boss theo độ khó đã chọn + tiến độ sau game. */
export function bossRunId(content: Content, flags: Readonly<Record<string, true>>, regionId: string, picked: string): string {
  const d = bossDiffFor(content, flags, picked);
  return d === 'medium' ? `boss:${regionId}` : `boss:${regionId}|d=${d}`; // cùng dạng `bossLevelId` (sim/resolveLevel)
}
