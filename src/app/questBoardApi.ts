// Bảng nhiệm vụ chính (IN-22): chạm dòng mục tiêu trên HUD → mở bảng. Cầu nối game (HudScene) ↔ ui (questBoard.tsx);
// dữ liệu là ảnh chụp lúc mở, lấy từ nhiệm vụ cốt truyện có sẵn của World (tên/lời nguyên văn kịch bản).
import type { App } from './App';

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
  /** US-093-2: ô 📍 (icon + tên vùng), 🧑 (tên người giao), 🎁 (số thưởng từ dữ liệu); thiếu thì thẻ ẩn ô đó. */
  where?: { icon: string; name: string; region?: string };
  giver?: string;
  reward?: { exp: number; gold: number; grants: boolean };
}
/** Icon vùng cho ô 📍 và nút cửa (đủ 6 vùng của story.json). */
export const QUEST_REGION_ICON: Record<string, string> = { village: '🏠', forest: '🌲', crystal_mine: '💎', mist_swamp: '🍄', gear_citadel: '⚙️', sun_moon_castle: '🏰' };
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
  doors: { id: string; label: string; name: string }[];
  onGo: (id: string) => void;
}
/** Thử Luyện (US-091-10): một dòng trong Nhật ký + thẻ chi tiết; dữ liệu từ `talentQuestsFor` (B-314). */
export interface QuestBoardTrial {
  /** `trial-<classId>-<cấp>` (data-testid). */
  id: string;
  name: string;
  classLabel: string;
  /** Emoji loại Thử (👹 🧩 👤 👑) — icon nhiệm vụ gần nghĩa nhất, DQ-5. */
  icon: string;
  steps: string[];
  done: boolean;
  /** Bấm "▶ Đi" được (đủ cấp, đủ tiền đề). */
  available: boolean;
  /** Tầng sẽ mở: icon `public/icons/talent/<laneId>_t<tier>.svg`, tên tầng, màu hệ. */
  laneId: string;
  tier: number;
  tierName: string;
  el: 'kim' | 'set' | 'tv';
  /** Boss tinh anh cuối nhiệm vụ (US-093-4a, PD-570): đọc từ bước `elite` của dữ liệu. */
  boss?: { name: string; icon: string; region: string };
  /** `talents.earnLive` bật + có boss → `trial-go` mở hộp cảnh báo trước khi vào (AC-E2-5-9, -14). */
  warn: boolean;
  /** Bé đang ở tổ từ 2 bé: Thử Luyện chỉ một mình → khoá (🔒), không tách tổ (PD-620). */
  locked?: boolean;
  onGo: () => void;
}
export interface QuestBoardData {
  stories: QuestBoardStory[];
  trials?: QuestBoardTrial[];
  /** Chỉ để đọc to hộp cảnh báo Thử Luyện (`useAutoRead`). */
  app?: App;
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
