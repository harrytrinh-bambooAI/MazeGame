// Chiến lực (IN-12): MỘT con số tóm chỉ số nhân vật (cấp + đồ đang mặc + nội tại), để so đồ và hiện cho bé.
// Công thức: HP/10 + Mana/10 + 2×Tấn công + 2×Phòng thủ + Tốc độ/10, làm tròn. Hàm thuần — Tommy (thành tựu cộng thuộc tính) dùng lại qua `characterPower`.
import type { Content } from '@/content';
import type { CharacterRecord, ItemRecord } from '../records';
import { characterStats } from '../items/equipment';
import type { Stats } from './stats';

type S = Pick<Stats, 'hp' | 'mana' | 'atk' | 'def' | 'speed'>;
/** Chưa làm tròn — dùng để so hơn kém (tự mặc đồ). */
export const rawPowerOfStats = (s: S): number => s.hp / 10 + s.mana / 10 + 2 * s.atk + 2 * s.def + s.speed / 10;
export const powerOfStats = (s: S): number => Math.round(rawPowerOfStats(s));

/** Chiến lực của nhân vật với trang bị hiện tại (chỉ số cuối từ `characterStats`, gồm cả modifier thêm như thành tựu). */
export function characterPower(
  content: Content,
  character: Pick<CharacterRecord, 'classId' | 'level' | 'equipment'> & { flags?: CharacterRecord['flags']; cheatStats?: CharacterRecord['cheatStats'] },
  items: { get(id: string): Readonly<ItemRecord> | undefined },
): number {
  return powerOfStats(characterStats(content, character, items));
}
