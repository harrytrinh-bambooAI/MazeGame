// Bảng nhiệm vụ chính (IN-22): chạm dòng mục tiêu trên HUD → mở bảng. Cầu nối game (HudScene) ↔ ui (questBoard.tsx);
// dữ liệu là ảnh chụp lúc mở, lấy từ nhiệm vụ cốt truyện có sẵn của World (tên/lời nguyên văn kịch bản).
export interface QuestBoardStep {
  text: string;
  done: boolean;
  /** Tiến độ của bước (chỉ hiện khi target > 1). */
  progress: number;
  target: number;
}
export interface QuestBoardStory {
  id: string;
  name: string;
  steps: QuestBoardStep[];
}
export interface QuestBoardData {
  stories: QuestBoardStory[];
  /** Không có nhiệm vụ cốt truyện ở màn này → hiện mục tiêu chính. */
  fallback: string;
}

let data: QuestBoardData | null = null;
const subs = new Set<() => void>();

export const questBoard = {
  get: (): QuestBoardData | null => data,
  open(d: QuestBoardData) {
    data = d;
    subs.forEach((f) => f());
  },
  close() {
    if (!data) return;
    data = null;
    subs.forEach((f) => f());
  },
  subscribe(f: () => void) {
    subs.add(f);
    return () => void subs.delete(f);
  },
};
