// US-M4X-27 · PD-427: cảnh báo khi số món bộ rơi qua mốc hiệu ứng (6→5, 4→3, 2→1), kể cả khi vũ khí 2 tay tự cất Khiên.
// Thuần: so trạng thái bộ trước/sau một lần đổi đồ do chính bé làm; UI hiện dải đỏ 1,5 s, không chặn thao tác.
import type { SetStatus } from './equipment';

export interface SetDrop {
  setId: string;
  name: string;
  from: number;
  to: number;
  /** Mốc hiệu ứng vừa mất (giảm dần, ví dụ [6] hoặc [4, 2]). */
  lost: number[];
}

/** Bộ nào vừa mất ít nhất một mốc hiệu ứng đang bật. Tăng món hoặc giảm mà chưa qua mốc → không cảnh báo. */
export function setDrops(before: readonly SetStatus[], after: readonly SetStatus[]): SetDrop[] {
  const out: SetDrop[] = [];
  for (const b of before) {
    const a = after.find((s) => s.setId === b.setId);
    const now = a?.active ?? [];
    const lost = b.active.filter((m) => !now.includes(m)).sort((x, y) => y - x);
    if (lost.length) out.push({ setId: b.setId, name: b.name, from: b.pieces, to: a?.pieces ?? 0, lost });
  }
  return out;
}

/** Thời gian hiện dải cảnh báo (PD-427). */
export const SET_WARN_MS = 1500;
