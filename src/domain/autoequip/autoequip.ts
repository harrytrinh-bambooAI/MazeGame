// Tự mặc đồ (EQ-AUTO-01, IN-12): món hợp nghề + cấp làm Chiến lực tăng (nhiều nhất trước; ô trống = mặc luôn) thì tự mặc; món cũ về balo. Hàm thuần — công tắc nằm ở Cài đặt thiết bị, App gọi lệnh item.equip.
import type { Content } from '@/content';
import type { CharacterRecord, ItemRecord } from '../records';
import { canEquip, characterStats, equipResult } from '../items/equipment';
import { rawPowerOfStats } from '../character/power';

type ItemLookup = { get(id: string): Readonly<ItemRecord> | undefined };
const EPS = 1e-9;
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
      // IN-35 (AUTOEQ-TOTAL): không xét màu / bộ / món bị đẩy ra; chỉ so TỔNG Chiến lực sau khi mặc (mất bộ, mất khiên đã nằm trong tổng).
      const { equipment, unequipped } = equipResult(content, cur, item);
      const gain = rawPower({ ...cur, equipment }) - base;
      if (unequipped.length ? gain <= EPS : gain < -EPS) continue; // thay món → phải tăng; ô trống → không giảm
      if (!best || gain > best.gain) best = { id, gain, equipment };
    }
    if (!best) return out;
    cur = { ...cur, equipment: best.equipment };
    out.push(best.id);
    left.splice(left.indexOf(best.id), 1);
  }
}

/**
 * So TỔNG Chiến lực (chưa làm tròn, gồm đồ + nghề + cấp + hiệu ứng bộ) nếu mặc `item` thay món đang mặc ('up' tăng / 'same' bằng nhau sai số 1e-9 / 'down' giảm).
 * Món đã đang mặc → 'same'. Món không mặc được (sai nghề / cấp / khiên khoá / không tồn tại) → null (không hiện mũi tên). `classKit` như `pickAutoEquips`.
 */
export function equipPowerDelta(content: Content, character: Char, items: ItemLookup, item: Readonly<ItemRecord>, classKit = false): 'up' | 'same' | 'down' | null {
  if (character.equipment[item.slot] === item.id) return 'same';
  if (canEquip(content, character, items, item)) return null;
  const raw = (c: Char) => rawPowerOfStats(characterStats(content, { ...c, classKit }, items), classKit);
  const d = raw({ ...character, equipment: equipResult(content, character, item).equipment }) - raw(character);
  return d > EPS ? 'up' : d < -EPS ? 'down' : 'same';
}
