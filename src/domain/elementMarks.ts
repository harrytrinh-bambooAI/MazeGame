// TECH-103-HE thẻ E3: hệ của quái khi ván bật hệ — bảng hình + màu dùng chung (E4, E5). Hình theo US-103-BAT-HE mục 2 (mỗi hệ một hình, không chỉ dựa màu); màu lấy từ `skillFx.elements`.
import type { Content } from '@/content';

export const ELEMENT_ICON: Readonly<Record<string, string>> = { lua: '🔥', tho: '⛰️', kim: '⚔️', bang: '💧', thucvat: '🌿', gio: '💨', doc: '🫧', sinhvat: '🐾', am: '🌙', set: '⚡' };
/** Ô màu trong `palette` của hệ; Độc dược lấy ô đậm để khỏi trùng xanh lá của Thực vật. */
const TONE: Readonly<Record<string, number>> = { doc: 3 };

export interface ElementMark {
  el: string;
  icon: string;
  color: string;
}

/** null = không vẽ gì: ván tắt hệ, hoặc quái không có hệ. */
export function elementMark(w: { elements: boolean; content: Content }, e: { def: { element?: string } }): ElementMark | null {
  const el = w.elements ? e.def.element : undefined;
  const icon = el ? ELEMENT_ICON[el] : undefined;
  const color = el ? w.content.skillFx.elements[el]?.palette[TONE[el] ?? 1] : undefined;
  return el && icon && color ? { el, icon, color } : null;
}

/** Hai hình hệ ghép của phản ứng `id` (`combat.reactions.pairs`); không có phản ứng đó → ''. */
export function reactElements(content: Content, id: string): string[] {
  return content.combat.reactions?.pairs.find((p) => p.id === id)?.els.map((el) => ELEMENT_ICON[el] ?? '') ?? [];
}
export const reactIcons = (content: Content, id: string): string => reactElements(content, id).join('');

/** Hai hệ có ghép thành một phản ứng không (thứ tự nào cũng được). */
export function reactPair(content: Content, a: string | null | undefined, b: string | undefined): boolean {
  return !!a && !!b && a !== b && !!content.combat.reactions?.pairs.some((p) => p.els.includes(a) && p.els.includes(b));
}
