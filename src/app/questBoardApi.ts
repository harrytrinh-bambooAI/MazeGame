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
/** IN-40: bản đồ màn đang chơi + cửa sang các bản đồ (vùng) đã mở; chọn cửa rồi bấm Đi → `onGo`. */
export interface QuestBoardMap {
  /** Tên màn (cốt truyện hoặc tên vùng) + "Màn x/y" nếu có. */
  title: string;
  /** "Màn N · Cấp a–b" của vùng đang chơi. */
  badge: string;
  gw: number;
  gh: number;
  /** Ảnh chụp điểm ảnh RGBA của bản đồ nhỏ (ô đã khám phá). */
  pixels: Uint8ClampedArray;
  /** Vị trí bé + lối thoát (toạ độ ô). */
  hero: { x: number; y: number };
  exits: { x: number; y: number }[];
  doors: { id: string; label: string }[];
  onGo: (id: string) => void;
}
export interface QuestBoardData {
  stories: QuestBoardStory[];
  map?: QuestBoardMap;
  /** Gọi khi bảng đóng (HUD tiếp tục ván). */
  onClose?: () => void;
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
    const f = data.onClose;
    data = null;
    f?.();
    subs.forEach((f) => f());
  },
  subscribe(f: () => void) {
    subs.add(f);
    return () => void subs.delete(f);
  },
};
