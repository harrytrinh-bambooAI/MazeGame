// Tự mặc đồ (EQ-AUTO-01): món mới hợp nghề + cấp, KHÔNG giảm chỉ số nào và tăng ≥ 1 chỉ số so với món đang mặc ở ô đó
// (ô trống = mặc luôn) thì tự mặc; món cũ về balo. Hàm thuần — công tắc nằm ở Cài đặt thiết bị, App gọi lệnh item.equip.
import type { Content } from '@/content';
import type { CharacterRecord, ItemRecord } from '../records';
import { canEquip, equipResult } from '../items/equipment';
import { totalStats } from '../items/items';

type ItemLookup = { get(id: string): Readonly<ItemRecord> | undefined };
type Char = Pick<CharacterRecord, 'id' | 'level' | 'classId' | 'equipment'> & Partial<Pick<CharacterRecord, 'trades'>>;

/** Mọi chỉ số của `a` ≥ của `b` (kể cả chỉ số `b` có mà `a` không có) và có ≥ 1 chỉ số lớn hơn. */
export function strictlyBetter(a: Readonly<ItemRecord>, b: Readonly<ItemRecord>): boolean {
  const sa = totalStats(a);
  const sb = totalStats(b);
  let more = false;
  for (const k of new Set([...sa.keys(), ...sb.keys()])) {
    const x = sa.get(k) ?? 0;
    const y = sb.get(k) ?? 0;
    if (x < y) return false;
    if (x > y) more = true;
  }
  return more;
}

/**
 * Trong các món mới `newIds` (đúng thứ tự nhận), chọn món nên tự mặc. Mô phỏng trang bị sau từng món
 * nên hai món cùng ô trong một lượt vẫn đúng. Công tắc tắt → rỗng.
 */
export function pickAutoEquips(content: Content, character: Char, items: ItemLookup, newIds: readonly string[], enabled: boolean): string[] {
  if (!enabled) return [];
  let cur: Char = character;
  const out: string[] = [];
  for (const id of newIds) {
    const item = items.get(id);
    if (!item || canEquip(content, cur, items, item)) continue; // sai nghề / cấp / khiên bị khoá / không mặc được
    const prevId = cur.equipment[item.slot];
    if (prevId === item.id) continue; // đã mặc rồi
    const prev = prevId ? items.get(prevId) : undefined;
    if (prev) {
      if (!strictlyBetter(item, prev)) continue;
      if (prev.setId && prev.setId !== item.setId) continue; // tránh làm mất hiệu ứng bộ
    }
    const { equipment, unequipped } = equipResult(content, cur, item);
    // Món khác ô bị tháo kèm (vũ khí 2 tay đẩy khiên về balo) = mất chỉ số → không mặc.
    if (unequipped.some((u) => u !== prevId)) continue;
    cur = { ...cur, equipment };
    out.push(id);
  }
  return out;
}
