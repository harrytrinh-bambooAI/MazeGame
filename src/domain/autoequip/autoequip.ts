// Tự mặc đồ (EQ-AUTO-01, IN-12): món hợp nghề + cấp làm Chiến lực tăng (nhiều nhất trước; ô trống = mặc luôn) thì tự mặc; món cũ về balo. Hàm thuần — công tắc nằm ở Cài đặt thiết bị, App gọi lệnh item.equip.
import type { Content } from '@/content';
import type { CharacterRecord, ItemRecord } from '../records';
import { canEquip, characterStats, equipResult } from '../items/equipment';
import { rawPowerOfStats } from '../character/power';

type ItemLookup = { get(id: string): Readonly<ItemRecord> | undefined };
type Char = Pick<CharacterRecord, 'id' | 'level' | 'classId' | 'equipment'> & Partial<Pick<CharacterRecord, 'trades'>>;

/**
 * Trong các món `newIds` (đúng thứ tự nhận), chọn các món nên tự mặc: mỗi vòng mặc món làm Chiến lực tăng NHIỀU NHẤT (IN-12);
 * ô trống thì mặc món có Chiến lực không giảm. `classKit` (cờ nghề mới) tính Chiến lực theo bảng mới. Mô phỏng trang bị sau từng món nên hai món cùng ô vẫn đúng. Công tắc tắt → rỗng.
 */
export function pickAutoEquips(content: Content, character: Char, items: ItemLookup, newIds: readonly string[], enabled: boolean, classKit = false): string[] {
  if (!enabled) return [];
  let cur: Char = character;
  const rawPower = (c: Char) => rawPowerOfStats(characterStats(content, { ...c, classKit }, items), classKit); // classKit: chỉ số nghề mới + Phòng thủ ×1 (Q3)
  const out: string[] = [];
  const left = [...newIds];
  for (;;) {
    const base = rawPower(cur);
    let best: { id: string; gain: number; equipment: Char['equipment'] } | null = null;
    for (const id of left) {
      const item = items.get(id);
      if (!item || canEquip(content, cur, items, item)) continue; // sai nghề / cấp / khiên bị khoá / không mặc được
      const prevId = cur.equipment[item.slot];
      if (prevId === item.id) continue; // đã mặc rồi
      const prev = prevId ? items.get(prevId) : undefined;
      if (prev?.setId && prev.setId !== item.setId) continue; // tránh làm mất hiệu ứng bộ
      const { equipment, unequipped } = equipResult(content, cur, item);
      // Món khác ô bị tháo kèm (vũ khí 2 tay đẩy khiên về balo) = mất chỉ số → không mặc.
      if (unequipped.some((u) => u !== prevId)) continue;
      const gain = rawPower({ ...cur, equipment }) - base;
      if (prev ? gain <= 0 : gain < 0) continue;
      if (!best || gain > best.gain) best = { id, gain, equipment };
    }
    if (!best) return out;
    cur = { ...cur, equipment: best.equipment };
    out.push(best.id);
    left.splice(left.indexOf(best.id), 1);
  }
}
