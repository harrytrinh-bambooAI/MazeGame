// Tự mặc đồ (EQ-AUTO-01, IN-12): món hợp nghề + cấp làm Chiến lực tăng (nhiều nhất trước; ô trống = mặc luôn) thì tự mặc; món cũ về balo. Hàm thuần — công tắc nằm ở Cài đặt thiết bị, App gọi lệnh item.equip.
import type { Content, StatId } from '@/content';
import type { CharacterRecord, ItemRecord } from '../records';
import { canEquip, characterStats, equipmentBonuses, equipResult, wornSlotOf, type EquipError, type SetStatus } from '../items/equipment';
import { isTwoHanded } from '../items/items';
import { powerOfStats, rawPowerOfStats } from '../character/power';

type ItemLookup = { get(id: string): Readonly<ItemRecord> | undefined };
const EPS = 1e-9;
type Char = Pick<CharacterRecord, 'id' | 'level' | 'classId' | 'equipment'> & Partial<Pick<CharacterRecord, 'trades'>>;

/**
 * Trong các món `newIds` (đúng thứ tự nhận), chọn các món nên tự mặc: mỗi vòng mặc món làm Chiến lực tăng NHIỀU NHẤT (IN-12);
 * ô trống thì mặc món có Chiến lực không giảm. `classKit` (cờ nghề mới) tính Chiến lực theo bảng mới. Mô phỏng trang bị sau từng món nên hai món cùng ô vẫn đúng. Công tắc tắt → rỗng.
 */
export function pickAutoEquips(content: Content, character: Char, items: ItemLookup, newIds: readonly string[], enabled: boolean, classKit = false, setTier = false): string[] {
  if (!enabled) return [];
  let cur: Char = character;
  const rawPower = (c: Char) => rawPowerOfStats(characterStats(content, { ...c, classKit, setTier }, items), classKit); // classKit: chỉ số nghề mới + Phòng thủ ×1 (Q3)
  const out: string[] = [];
  const left = [...newIds];
  for (;;) {
    const base = rawPower(cur);
    let best: { id: string; gain: number; equipment: Char['equipment'] } | null = null;
    for (const id of left) {
      const item = items.get(id);
      if (!item || canEquip(content, cur, items, item)) continue; // sai nghề / cấp / khiên bị khoá / không mặc được
      if (wornSlotOf(cur, item)) continue; // đã mặc rồi
      // IN-35 (AUTOEQ-TOTAL): không xét màu / bộ / món bị đẩy ra; chỉ so TỔNG Chiến lực sau khi mặc (mất bộ, mất khiên đã nằm trong tổng).
      // SET-TIER-COLOR §1.4: Nhẫn thử cả 2 ô đích → luôn giữ 2 nhẫn tốt nhất.
      for (const target of item.slot === 'ring' ? (['ring', 'ring2'] as const) : [undefined]) {
        const { equipment, unequipped } = equipResult(content, cur, item, target);
        const gain = rawPower({ ...cur, equipment }) - base;
        if (unequipped.length ? gain <= EPS : gain < -EPS) continue; // thay món → phải tăng; ô trống → không giảm
        if (!best || gain > best.gain) best = { id, gain, equipment };
      }
    }
    if (!best) {
      // SET-TIER-COLOR §1.4: đang cầm vũ khí 2 tay mà có 1 tay + khiên trong món mới: so cả cặp (từng món riêng không tăng vì khiên bị khoá).
      const pair = pickOneHandAndShield(content, cur, items, left, rawPower);
      if (!pair) return out;
      cur = { ...cur, equipment: pair.equipment };
      for (const id of pair.ids) {
        out.push(id);
        left.splice(left.indexOf(id), 1);
      }
      continue;
    }
    cur = { ...cur, equipment: best.equipment };
    out.push(best.id);
    left.splice(left.indexOf(best.id), 1);
  }
}

function pickOneHandAndShield(content: Content, cur: Char, items: ItemLookup, left: readonly string[], rawPower: (c: Char) => number): { ids: string[]; equipment: Char['equipment'] } | null {
  const w = cur.equipment.weapon ? items.get(cur.equipment.weapon) : undefined;
  if (!w || !isTwoHanded(content, w.templateId)) return null;
  const base = rawPower(cur);
  let best: { ids: string[]; equipment: Char['equipment']; gain: number } | null = null;
  for (const wid of left) {
    const one = items.get(wid);
    if (!one || one.slot !== 'weapon' || isTwoHanded(content, one.templateId)) continue;
    const e1 = canEquip(content, cur, items, one) ? null : equipResult(content, cur, one);
    if (!e1) continue;
    for (const sid of left) {
      const sh = items.get(sid);
      if (!sh || sh.slot !== 'shield') continue;
      const mid = { ...cur, equipment: e1.equipment };
      if (canEquip(content, mid, items, sh)) continue;
      const equipment = equipResult(content, mid, sh).equipment;
      const gain = rawPower({ ...cur, equipment }) - base;
      if (gain > EPS && (!best || gain > best.gain)) best = { ids: [wid, sid], equipment, gain };
    }
  }
  return best;
}

export interface CompareStat { key: StatId; before: number; after: number; delta: number }
export interface CompareSet { setId: string; name: string; piecesBefore: number; piecesAfter: number; /** Mốc (2/4/6) cao nhất mất đi (setsBroken) hoặc có thêm (setsGained); không có nếu số món đổi mà mốc giữ nguyên. */ lostTier?: number; gainedTier?: number }
export interface EquipCompare {
  slot: ItemRecord['slot'];
  /** Món đang mặc cùng ô (null = ô trống). */
  currentId: string | null;
  /** Chỉ số cuối của nhân vật (đồ + bộ + nghề + cấp) trước / sau khi mặc thay; gồm cả món bị đẩy ra (2 tay đẩy khiên). */
  stats: CompareStat[];
  /** before/after làm tròn như characterPower; rawDelta chưa làm tròn (cho dấu ↑ = ↓, sai số 1e-9). */
  power: { before: number; after: number; delta: number; rawDelta: number };
  setsBroken: CompareSet[];
  setsGained: CompareSet[];
  /** Cờ setTier: bộ của món này trước / sau khi mặc (nấc + mốc); null = chưa có món nào của bộ. Món không thuộc bộ: không có. */
  setLine?: { setId: string; name: string; before: SetStatus | null; after: SetStatus | null };
  canEquip: boolean;
  /** Lý do không mặc được (sai nghề / cấp / khiên khoá / không phải đồ mặc được). */
  reason?: EquipError;
}

const STAT_KEYS: readonly StatId[] = ['hp', 'mana', 'atk', 'def', 'speed'];

/**
 * IN-44 (ITEM-COMPARE): so `item` với món đang mặc cùng ô. Món chưa sở hữu (cửa hàng) cũng so được: `item` không cần có trong `items`;
 * khi `item` KHÔNG nằm trong `items` thì bỏ qua kiểm sở hữu (chỉ xét nghề / cấp / khiên). Vẫn tính đủ cả khi canEquip=false (để hiện bảng, kèm lý do).
 * `classKit` như `pickAutoEquips`.
 */
export function compareEquip(content: Content, character: Char, items: ItemLookup, item: Readonly<ItemRecord>, classKit = false, setTier = false): EquipCompare {
  // Món chưa có trong `items` (cửa hàng): dùng bản tạm coi như đang sở hữu để equippedItems (chỉ nhận OWNED) tính được chỉ số.
  const owned = items.get(item.id) ?? { ...item, charId: character.id, state: 'OWNED' as const };
  const lookup: ItemLookup = { get: (id) => (id === item.id ? owned : items.get(id)) };
  const reason = wornSlotOf(character, item) ? null : canEquip(content, character, lookup, owned);
  const after = { ...character, equipment: equipResult(content, character, item).equipment };
  const sb = characterStats(content, { ...character, classKit, setTier }, lookup);
  const sa = characterStats(content, { ...after, classKit, setTier }, lookup);
  const rawDelta = rawPowerOfStats(sa, classKit) - rawPowerOfStats(sb, classKit);
  const power = { before: powerOfStats(sb, classKit), after: powerOfStats(sa, classKit), rawDelta, delta: 0 };
  power.delta = power.after - power.before;

  const setsOf = (c: Char) => new Map(equipmentBonuses(content, c, lookup, setTier).sets.map((x) => [x.setId, x]));
  const setB = setsOf(character);
  const setA = setsOf(after);
  const setsBroken: CompareSet[] = [];
  const setsGained: CompareSet[] = [];
  for (const id of new Set([...setB.keys(), ...setA.keys()])) {
    const b = setB.get(id);
    const a = setA.get(id);
    const piecesBefore = b?.pieces ?? 0;
    const piecesAfter = a?.pieces ?? 0;
    if (piecesBefore === piecesAfter) continue;
    const entry: CompareSet = { setId: id, name: (a ?? b)!.name, piecesBefore, piecesAfter };
    if (piecesAfter < piecesBefore) {
      const lost = (b?.active ?? []).filter((t) => !(a?.active ?? []).includes(t));
      if (lost.length) entry.lostTier = Math.max(...lost);
      setsBroken.push(entry);
    } else {
      const got = (a?.active ?? []).filter((t) => !(b?.active ?? []).includes(t));
      if (got.length) entry.gainedTier = Math.max(...got);
      setsGained.push(entry);
    }
  }
  return {
    slot: item.slot,
    currentId: character.equipment[wornSlotOf(character, item) ?? item.slot] ?? null,
    stats: STAT_KEYS.map((key) => ({ key, before: sb[key], after: sa[key], delta: sa[key] - sb[key] })),
    power,
    setsBroken,
    setsGained,
    ...(setTier && item.setId ? { setLine: { setId: item.setId, name: (setA.get(item.setId) ?? setB.get(item.setId))?.name ?? '', before: setB.get(item.setId) ?? null, after: setA.get(item.setId) ?? null } } : {}),
    canEquip: reason === null,
    ...(reason ? { reason } : {}),
  };
}

/**
 * So TỔNG Chiến lực (chưa làm tròn, gồm đồ + nghề + cấp + hiệu ứng bộ) nếu mặc `item` thay món đang mặc ('up' tăng / 'same' bằng nhau sai số 1e-9 / 'down' giảm).
 * Món đã đang mặc → 'same'. Món không mặc được (sai nghề / cấp / khiên khoá / không tồn tại) → null (không hiện mũi tên). `classKit` như `pickAutoEquips`. Dùng `compareEquip`.
 */
export function equipPowerDelta(content: Content, character: Char, items: ItemLookup, item: Readonly<ItemRecord>, classKit = false, setTier = false): 'up' | 'same' | 'down' | null {
  if (wornSlotOf(character, item)) return 'same';
  const c = compareEquip(content, character, items, item, classKit, setTier);
  if (!c.canEquip) return null;
  const d = c.power.rawDelta;
  return d > EPS ? 'up' : d < -EPS ? 'down' : 'same';
}
