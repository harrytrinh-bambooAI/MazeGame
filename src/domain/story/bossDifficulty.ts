// US-M4X-35 (PD-450): CHỈ bản Rất khó của boss vùng cuối (Rồng Nhật Thực, cấp 50) là đích sau game — khóa tới khi đã thanh tẩy
// boss đó (cờ `boss:<bossId vùng cuối>`); trước đó chọn "Rất khó" thì trận Rồng chạy bản Khó. Boss vùng 1–4 Rất khó chọn được
// mọi lúc như cũ (boss Rừng đã phát hành v0.3.0). Nhiệm vụ phụ vẫn theo chip. Sim không đổi → golden giữ nguyên.
import type { Content } from '@/content';

export type BossDiff = 'medium' | 'hard' | 'very_hard';

/** Vùng cuối (có boss, `index` lớn nhất). */
function lastBossRegion(content: Content) {
  return [...content.regions].filter((r) => r.bossId).sort((a, b) => b.index - a.index)[0];
}

/** Đã thanh tẩy boss vùng cuối → mở nội dung sau game. */
export function postGameOpen(content: Content, flags: Readonly<Record<string, true>>): boolean {
  const last = lastBossRegion(content);
  return !!last && !!flags[`boss:${last.bossId}`];
}

/** Rất khó của boss vùng này đang bị khóa (chỉ vùng cuối, chưa thanh tẩy). */
export function veryHardLocked(content: Content, flags: Readonly<Record<string, true>>, regionId: string): boolean {
  return lastBossRegion(content)?.id === regionId && !postGameOpen(content, flags);
}

/** Độ khó boss thực chạy ở vùng `regionId`. */
export function bossDiffFor(content: Content, flags: Readonly<Record<string, true>>, regionId: string, picked: string): BossDiff {
  if (picked === 'very_hard') return veryHardLocked(content, flags, regionId) ? 'hard' : 'very_hard';
  return picked === 'hard' ? 'hard' : 'medium';
}

/** Id phòng boss theo độ khó đã chọn + tiến độ sau game. */
export function bossRunId(content: Content, flags: Readonly<Record<string, true>>, regionId: string, picked: string): string {
  const d = bossDiffFor(content, flags, regionId, picked);
  return d === 'medium' ? `boss:${regionId}` : `boss:${regionId}|d=${d}`; // cùng dạng `bossLevelId` (sim/resolveLevel)
}
