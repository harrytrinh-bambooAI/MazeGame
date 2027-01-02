// K-276 / K-260101-363: hai ô vật phẩm trên HUD, bé tự chọn món; nhớ theo nhân vật trên máy (không thuộc save nhân vật).
export type PotionKind = 'hp_potion' | 'mana_potion';
/** Năm món có tác dụng (PD-1177: La bàn, Bùa ổn định không vào bảng). */
export const SLOT_ITEMS = ['hp_potion', 'mana_potion', 'lantern', 'wind_boots', 'bubble_shield'] as const;
export type SlotItem = (typeof SLOT_ITEMS)[number];
export type SlotIndex = 0 | 1;
export type Slots = [SlotItem, SlotItem];

export const isPotion = (v: SlotItem): v is PotionKind => v === 'hp_potion' || v === 'mana_potion';

// Ô 1 dùng lại khoá của nút bình cũ → bé đã chọn «năng lượng» thì vẫn còn.
const KEYS = ['mz.potionPick.', 'mz.itemSlot2.'] as const;
// Mặc định: ô 1 máu, ô 2 năng lượng (Harry 02/01). Ô kia đã là món đó thì lấy bình còn lại.
const other = (a: SlotItem): SlotItem => (a === 'mana_potion' ? 'hp_potion' : 'mana_potion');

export function getSlots(charId: string | null | undefined): Slots {
  const read = (i: SlotIndex) => SLOT_ITEMS.find((x) => x === (charId ? globalThis.localStorage?.getItem(KEYS[i] + charId) : null));
  const a = read(0) ?? 'hp_potion';
  const b = read(1) ?? 'mana_potion';
  return [a, a === b ? other(a) : b];
}

/** Gắn món vào ô; món đang ở ô kia thì hai ô đổi chỗ. */
export function setSlot(charId: string, i: SlotIndex, item: SlotItem) {
  const next = getSlots(charId);
  if (next[1 - i] === item) next[1 - i] = next[i];
  next[i] = item;
  next.forEach((v, j) => globalThis.localStorage?.setItem(KEYS[j as SlotIndex] + charId, v));
}
