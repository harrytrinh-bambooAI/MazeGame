// US-M4X-32 · PD-428 (TẠM phương án A — Harry chưa chọn): mở gói kỹ năng (pack_1/2/3) → clip mini 0,8 s rồi icon kiểu Lõi Lục Giác.
// Thuần: kịch bản clip là danh sách bước (thời điểm + phần), UI chỉ việc dựng. Đổi phương án = đổi PACK_REVEAL_VARIANT
// (hoặc truyền variant), không đụng UI: A = lõi lục giác sáng, 6 mặt ráp lại rồi nở thành icon (12 khung);
// C = vòng sáng quanh ô + icon trượt vào; B (bé biến hình mini) cần Art ×3 nghề → tạm dựng như A cho tới khi có art.
// Giảm chuyển động → bỏ clip, hiện icon tĩnh ngay.
import type { ClassId, Content } from '@/content';
import { PACKS, packSkills } from './skillBooks';

export type RevealVariant = 'A' | 'B' | 'C';
/** PD-428 TẠM: A. Harry chọn B/C → đổi một dòng này. */
export const PACK_REVEAL_VARIANT: RevealVariant = 'A';
/** Độ dài clip (PD-428 / X-32). */
export const PACK_REVEAL_MS = 800;
/** Phương án A: 12 khung. */
export const PACK_REVEAL_FRAMES = 12;
/** Giữ icon sau clip để bé kịp nhìn rồi tự đóng (bấm bất kỳ / nút bỏ qua đóng sớm). */
export const PACK_REVEAL_HOLD_MS = 1200;

/** Màu nghề (art/src/skills_packs.mjs): Hộ vệ lam, Xạ thủ lime, Pháp sư vàng/cam. */
export const CLASS_COLOR: Record<ClassId, string> = { guardian: '#2F6BFF', ranger: '#9BFF3C', mage: '#FFB020', assassin: '#8676EA', alchemist: '#FF4F9A', beastmaster: '#E8A43A' };

export interface PackReveal {
  skillId: string;
  pack: 1 | 2 | 3;
  classId: ClassId;
  color: string;
}

/** Sự kiện `character.unlock` = pack_N → kỹ năng gốc của gói đó theo nghề; không phải gói → null. */
export function packRevealFor(content: Content, classId: ClassId, unlock: string): PackReveal | null {
  const i = (PACKS as readonly string[]).indexOf(unlock);
  if (i < 0) return null;
  const skill = packSkills(content, classId).find((s) => s.unlock === unlock);
  if (!skill) return null;
  return { skillId: skill.id, pack: (i + 1) as PackReveal['pack'], classId, color: CLASS_COLOR[classId] };
}

export type RevealPart = 'core' | 'face' | 'ring' | 'icon';
export interface RevealStep {
  /** Mốc bắt đầu (ms từ lúc mở). */
  at: number;
  /** Thời lượng phần này (ms); 0 = hiện ngay, tĩnh. */
  ms: number;
  part: RevealPart;
  /** Mặt lục giác thứ mấy (0–5) với part = 'face'. */
  index?: number;
}

const FRAME = PACK_REVEAL_MS / PACK_REVEAL_FRAMES;

/** Kịch bản clip theo phương án. Mọi bước kết thúc trong PACK_REVEAL_MS; giảm chuyển động → chỉ icon tĩnh. */
export function revealSteps(variant: RevealVariant = PACK_REVEAL_VARIANT, reduceMotion = false): RevealStep[] {
  if (reduceMotion) return [{ at: 0, ms: 0, part: 'icon' }];
  if (variant === 'C') {
    return [
      { at: 0, ms: PACK_REVEAL_MS, part: 'ring' },
      { at: 3 * FRAME, ms: PACK_REVEAL_MS - 3 * FRAME, part: 'icon' },
    ];
  }
  // A (và B tạm): khung 0–1 lõi sáng · khung 2–7 sáu mặt ráp lại (mỗi mặt 1 khung, bay 2 khung) · khung 8–11 nở thành icon.
  return [
    { at: 0, ms: 2 * FRAME, part: 'core' },
    ...Array.from({ length: 6 }, (_, i): RevealStep => ({ at: (2 + i) * FRAME, ms: 2 * FRAME, part: 'face', index: i })),
    { at: 8 * FRAME, ms: 4 * FRAME, part: 'icon' },
  ];
}

/** Clip kéo dài bao lâu (bước cuối kết thúc). */
export const revealLength = (steps: readonly RevealStep[]) => Math.max(0, ...steps.map((s) => s.at + s.ms));

/** Dấu nghề là khung `icons_skills` thay emoji (ART-099-FX §2); nghề vắng ở đây giữ emoji. */
export const CLASS_ICON: Partial<Record<string, string>> = { beastmaster: 'class_beastmaster' };
