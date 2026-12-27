// Nội dung + cổng gọi pop-up mô tả chiêu (DES-SKILL-01). Lớp app: không Preact/Phaser — HUD (game) và màn hình (ui) dùng chung;
// phần vẽ nằm ở ui/skillPopup.tsx và tự đăng ký qua setSkillPopupImpl khi giao diện được nạp.
import type { Content, SkillDef } from '@/content';

export interface PopupInfo {
  /** id chiêu, hoặc `atk_<vũ khí>` cho đòn J, hoặc `locked_<phím>`. */
  id: string;
  /** Khung trong atlas icons_skills. */
  frame: string;
  name: string;
  desc: string;
  /** Màu viền (màu lớp; khoá = xám). */
  color: string;
  mana?: number;
  cdSec?: number;
  /** Số giây hồi chiêu còn lại (>0 → thay số gốc). */
  cdLeftSec?: number;
  manaLow?: boolean;
  /** Khoá: cấp mở. */
  lockLevel?: number;
  variant?: boolean;
}

export type PopupPlace =
  | { kind: 'above'; rect: { x: number; y: number; w: number; h: number } }
  | { kind: 'corner'; rest: Rect; cluster: Rect; lefty: boolean };
interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const HOVER_MS = 400;
export const HOLD_MS = 500;
export const GRACE_MS = 300;
export const HIDE_AFTER_HOLD_MS = 1500;
const CLASS_COLOR: Record<string, string> = { guardian: '#2de2ff', ranger: '#9bff3c', mage: '#ffd23f' };
export const LOCK_COLOR = '#8C97AD';

/** Mô tả ngắn: `descShort` (≤ 12 từ) nếu có, thiếu thì dùng câu dài. */
const short = (s: { descShort?: string; desc?: string }) => s.descShort ?? s.desc ?? '';

/** Khung icon của chiêu mốc nghề mới (CLASS-KIT-ICONS DQ-CK-01): chiêu MỚI (`kitOnly`) = khung cùng id; chiêu GIỮ dùng icon cũ theo trường `from`. */
/** Có khung icon riêng `icons_skills/<id chiêu>` (hỏi qua `has`) thì dùng trước; chưa có thì giữ luật cũ: chiêu theo vũ khí (counterpart) dùng chung hình với chiêu gốc. */
export const kitIconFrame = (sk: { id: string; kitOnly?: boolean; from?: string; counterpart?: string }, has?: (frame: string) => boolean): string =>
  has?.(sk.id) ? sk.id : sk.kitOnly === false && sk.from ? sk.from : sk.counterpart ?? sk.id;

export function skillPopupInfo(sk: SkillDef, o: { frame?: string; manaLow?: boolean; cdLeftMs?: number } = {}): PopupInfo {
  return {
    id: sk.id,
    frame: o.frame ?? kitIconFrame(sk),
    name: sk.name.split(' ·')[0]!,
    desc: short(sk),
    color: CLASS_COLOR[sk.classId] ?? '#2de2ff',
    mana: sk.manaCost,
    cdSec: Math.round(sk.cooldownMs / 100) / 10,
    cdLeftSec: o.cdLeftMs && o.cdLeftMs > 0 ? Math.ceil(o.cdLeftMs / 100) / 10 : undefined,
    manaLow: o.manaLow,
    variant: !!sk.variantOf,
  };
}

export function attackPopupInfo(content: Content, weapon: string, classId?: string): PopupInfo {
  const w = [...content.weaponTypes.values()].find((x) => x.id === weapon);
  return { id: `atk_${weapon}`, frame: `atk_${weapon}`, name: w?.name ?? 'Đánh', desc: w ? short(w) : '', color: CLASS_COLOR[classId ?? ''] ?? '#ff9a3d' };
}

/** Chiêu còn khoá: cho bé thấy sẽ có gì (chiêu nhập môn / gói đầu của phím) + cấp mở. */
export function lockedPopupInfo(content: Content, key: SkillDef['key'], classId: string, fallbackLevel: number): PopupInfo | null {
  const P = content.progression.skillUnlocks;
  const rank = (s: SkillDef) => P.findIndex((u) => u.unlock === s.unlock);
  const sk = [...content.skills.values()].filter((s) => s.classId === classId && s.key === key && !s.variantOf).sort((a, b) => rank(a) - rank(b))[0];
  if (!sk) return null;
  const lvl = P[rank(sk)]?.level ?? fallbackLevel;
  return { ...skillPopupInfo(sk), color: LOCK_COLOR, lockLevel: lvl };
}

export interface SkillPopupImpl {
  show(info: PopupInfo, where: PopupPlace, o?: { hold?: boolean }): void;
  hide(): void;
  hideSoon(): void;
  /** Rời ô chiêu (chuột): ẩn sau một nhịp ngắn, trừ khi chuột kịp vào thẻ (để bấm 🔊). */
  hideGrace(): void;
}
let impl: SkillPopupImpl | null = null;
export const setSkillPopupImpl = (i: SkillPopupImpl) => void (impl = i);
export const showSkillPopup = (info: PopupInfo, where: PopupPlace, o?: { hold?: boolean }) => impl?.show(info, where, o);
export const hideSkillPopup = () => impl?.hide();
export const hideSkillPopupSoon = () => impl?.hideSoon();
export const hideSkillPopupGrace = () => impl?.hideGrace();
