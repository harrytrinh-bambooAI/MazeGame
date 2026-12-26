// Kho chung đội (PD-475, INTERNET-PLAY §2.2): khung nhìn CHỈ ĐỌC tính từ World mỗi khung — không đổi sim.
// Chìa: tổng `Hero.keys` các bé còn trong ván (`World.partyKeys`); n=1 thì bằng đúng chìa của bé (HUD một mình không đổi).
// Tiến độ gom: nhiệm vụ đang mở, loại gom/nhặt, có đích > 1 (ví dụ 2/3 mảnh) — vốn đã là trạng thái chung của World.
import type { World } from '@/sim/world';

/** Phần World mà kho đội cần (test dựng tay, lớp game không phải dựng cả World). */
export type TeamBagWorld = Pick<World, 'partyKeys'> & {
  quests: readonly { id: string; templateId: string; progress: number; target: number; step: string }[];
};

export interface TeamQuestItem {
  id: string;
  /** Tên khung ảnh trong atlas UI (icon trước, không chữ). */
  icon: string;
  n: number;
  of: number;
}

export interface TeamBag {
  keys: number;
  quests: TeamQuestItem[];
}

/** Mẫu nhiệm vụ gom/nhặt (đếm 2/3 mảnh, hòm, manh mối, trụ sáng). */
const GATHER_ICON: Record<string, string> = {
  supplies: 'quest_marker',
  rescue: 'quest_marker',
  treasure: 'quest_marker',
  st_pickup: 'quest_marker',
  st_clue: 'quest_marker',
  st_light: 'quest_marker',
};

export const KEY_ICON = 'key_leaf';

export function teamBag(w: TeamBagWorld): TeamBag {
  const quests: TeamQuestItem[] = [];
  for (const q of w.quests) {
    const icon = GATHER_ICON[q.templateId];
    if (!icon || q.target <= 1 || q.step === 'Hoàn thành!') continue;
    quests.push({ id: q.id, icon, n: Math.min(q.progress, q.target), of: q.target });
  }
  return { keys: w.partyKeys, quests };
}

/** Cửa khoá và cả đội không còn chìa nào → báo "cần chìa" (không báo khi bạn đang giữ chìa — sửa lỗi HudScene cũ đọc `h.keys`). */
export function doorNeedsKey(w: Pick<World, 'partyKeys'>): boolean {
  return w.partyKeys === 0;
}

export interface PickupChip {
  seat: number;
  /** Icon nghề của bé nhặt (guardian/ranger/mage → emoji như thẻ đội). */
  cls: string | undefined;
  icon: string;
}

/**
 * Hiệu ứng nhặt cả đội (AC-PARTY-21-3): chỉ sự kiện của bé có chỗ (`seat`) và chỉ khi chơi chung.
 * keyTaken → icon chìa; questProgress → icon nhiệm vụ (bỏ qua bước "Sai thứ tự…" là cảnh báo, không phải nhặt).
 */
export function pickupChip(
  ev: { type: string; seat?: number; step?: string },
  profiles: readonly ({ cls?: string | undefined } | null | undefined)[] | undefined,
  partySize: number,
): PickupChip | null {
  if (partySize < 2 || typeof ev.seat !== 'number') return null;
  if (ev.type === 'keyTaken') return { seat: ev.seat, cls: profiles?.[ev.seat]?.cls, icon: KEY_ICON };
  if (ev.type === 'questProgress' && !ev.step?.startsWith('Sai thứ tự')) return { seat: ev.seat, cls: profiles?.[ev.seat]?.cls, icon: 'quest_marker' };
  return null;
}
