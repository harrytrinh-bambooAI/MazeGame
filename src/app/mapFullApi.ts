// S98-03 / US-098: màn bản đồ to. HUD (Phaser) cấp dữ liệu ván đang chơi, lớp DOM `ui/mapFull.tsx` vẽ.
import type { MapScreenData } from '@/domain/mapScreen';

/** Ảnh chụp một lần đọc ván: chữ hai cột + bản đồ (ô đã khám phá, như bản đồ nhỏ). */
export interface MapLive {
  data: MapScreenData;
  gw: number;
  gh: number;
  /** RGBA gw×gh. */
  pixels: Uint8ClampedArray;
  /** Đổi khi `pixels` đổi (khỏi so từng điểm). */
  version: number;
  /** Toạ độ ô (số thực). */
  hero: { x: number; y: number };
  npcs: { x: number; y: number; frame: string }[];
  /** Chơi chung: bạn còn trong phòng (màu nghề + khung `icons_portraits`), như chấm trên bản đồ nhỏ. */
  mates: { x: number; y: number; color: string; frame: string; n?: number }[];
  /** Đích gợi ý (mức gợi ý ≥ 2); không có thì null. */
  goal: { x: number; y: number } | null;
}

let source: (() => MapLive | null) | null = null;
let closer: (() => void) | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export const mapFull = {
  /** HUD đăng ký nguồn đọc (màn Dừng cũng dùng). Trả hàm gỡ. */
  bind(read: () => MapLive | null) {
    source = read;
    emit();
    return () => {
      if (source === read) source = null;
      mapFull.hide();
    };
  },
  read: (): MapLive | null => source?.() ?? null,
  show(onClose: () => void) {
    closer = onClose;
    emit();
  },
  hide() {
    if (!closer) return;
    closer = null;
    emit();
  },
  isOpen: () => !!closer,
  /** ✕ / Esc / ○ / nền tối: nhờ HUD đóng (tiếp tục ván). */
  close: () => closer?.(),
  subscribe(f: () => void) {
    subs.add(f);
    return () => void subs.delete(f);
  },
};
