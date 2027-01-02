// TECH-103 3.3 (thẻ N4): nhiệm vụ đội theo vùng ở sảnh. Đội trưởng, khách và màn phóng to cùng gọi `coopFace` nên không lệch nhau.
import type { CoopQuest, ModeDef } from '@/content';

/** Vùng đội trưởng chọn được: đã mở VÀ có nhiệm vụ đội. */
export const coopRegions = <R extends { id: string }>(quests: readonly { region: string }[], open: readonly R[]): R[] => open.filter((r) => quests.some((q) => q.region === r.id));

/** Nhiệm vụ của vùng đang chọn; vùng chưa có thì về nhiệm vụ đầu (Rừng). */
export const coopAt = <Q extends { region: string }>(quests: readonly Q[], region: string | undefined): Q | undefined => quests.find((q) => q.region === region) ?? quests[0];

/** Thẻ trò đội mang tên, hình, câu của nhiệm vụ. Nhiệm vụ dùng thẻ gốc của trò (Hai Đèn) giữ nguyên đối tượng cũ. */
export function coopFace<M extends ModeDef>(mode: M, q: Pick<CoopQuest, 'title' | 'card' | 'line'> | undefined): M & { say?: string[] } {
  if (mode.id !== 'coop' || !q || q.card === mode.card) return mode;
  const art = q.card.replace(/_card$/, '');
  return { ...mode, name: q.title, card: q.card, line: q.line ?? q.title, steps: mode.steps.map((_, i) => `${art}_step_${i + 1}`), say: q.line ? [q.title, q.line] : [q.title] };
}
