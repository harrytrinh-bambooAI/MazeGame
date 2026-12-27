// Truy vấn balo (Input 14.1–14.2) — hàm thuần trên CharacterView, phân trang để UI chỉ tải phần đang xem.
// Một món chỉ có một bản ghi; các nhóm/bộ lọc chỉ là cách nhìn (không nhân bản).
import type { ClassId, Content, RarityId, SlotId } from '@/content';
import type { ItemRecord, SaleRecord, StackRecord } from '../records';
import { equippedIds, equippedItems, improvesOver, shieldLocked } from '../items/equipment';
import { itemName, rarityTier, usableByClass } from '../items/items';
import type { CharacterView } from '../commands/types';
import { stackGroup, stackId, type StackGroup } from './keys';

export type BagGroup = 'equipment' | 'consumable' | 'book' | 'material' | 'quest' | 'pet' | 'favorite' | 'sold';

export const BAG_GROUPS: { id: BagGroup; name: string }[] = [
  { id: 'equipment', name: 'Trang bị' },
  { id: 'consumable', name: 'Vật phẩm dùng' },
  { id: 'book', name: 'Sách kỹ năng' },
  { id: 'material', name: 'Nguyên liệu' },
  { id: 'quest', name: 'Nhiệm vụ' },
  { id: 'pet', name: 'Pet' },
  { id: 'favorite', name: 'Đã khóa/Ưa thích' },
  { id: 'sold', name: 'Lịch sử bán' },
];

/** Bỏ dấu tiếng Việt + chữ thường để tìm kiếm ("kiem binh minh" khớp "Kiếm Bình Minh"). */
export function normalizeVi(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export interface EquipmentFilter {
  slot?: SlotId;
  rarities?: RarityId[];
  minLevel?: number;
  maxLevel?: number;
  /** Nghề dùng được. */
  classId?: ClassId;
  setId?: string;
  usableNow?: boolean;
  /** Chưa đủ cấp. */
  tooHighLevel?: boolean;
  isNew?: boolean;
  /** Được gợi ý: dùng được ngay và hơn món đang mặc (hoặc ô đang trống). */
  recommended?: boolean;
  /** Chỉ món khóa/ưa thích. */
  lockedOrFavorite?: boolean;
  /** Bỏ món đang mặc. */
  excludeEquipped?: boolean;
  search?: string;
  /** 'slot' = theo thứ tự ô đồ (loại). */
  sort?: 'newest' | 'level' | 'rarity' | 'name' | 'slot';
  /** asc = tăng dần theo khóa, desc = giảm dần. Vắng = thứ tự mặc định cũ (mới/hiếm/cấp giảm dần, tên A→Z). */
  dir?: 'asc' | 'desc';
}

export interface Page {
  offset: number;
  limit: number;
}

export interface PageResult<T> {
  total: number;
  items: T[];
}

export function isUsableNow(content: Content, view: Pick<CharacterView, 'character'>, item: Pick<ItemRecord, 'templateId' | 'level'>): boolean {
  const t = content.itemTemplates.get(item.templateId);
  return !!t && item.level <= view.character.level && usableByClass(content, t, view.character.classId);
}

/** Gợi ý "Phù hợp hơn" — chỉ hỗ trợ lựa chọn, không dùng một mình để tự bán (Input 12.5). */
export function isRecommended(content: Content, view: Pick<CharacterView, 'character' | 'items'>, item: Readonly<ItemRecord>): boolean {
  if (item.state !== 'OWNED' || !isUsableNow(content, view, item) || equippedIds(view.character).has(item.id)) return false;
  if (item.slot === 'shield' && shieldLocked(content, view.character, view.items)) return false;
  // Nhẫn: còn ô Nhẫn 2 trống thì món nào cũng là gợi ý (đeo thêm).
  const current = item.slot === 'ring' && !view.character.equipment.ring2 ? undefined : equippedItems(view.character, view.items).get(item.slot);
  return !current || improvesOver(content, view.character.classId, item, current);
}

export function queryEquipment(
  content: Content,
  view: Pick<CharacterView, 'character' | 'items'>,
  f: EquipmentFilter = {},
  page: Page = { offset: 0, limit: 50 },
): PageResult<Readonly<ItemRecord>> {
  const worn = equippedIds(view.character);
  const q = f.search ? normalizeVi(f.search) : '';
  const nameCache = new Map<string, string>();
  const nameOf = (id: string) => {
    let n = nameCache.get(id);
    if (n === undefined) nameCache.set(id, (n = normalizeVi(itemName(content, { templateId: id }))));
    return n;
  };
  const slotIdx = (id: string) => content.slots.findIndex((s) => s.id === id);
  const matches: Readonly<ItemRecord>[] = [];
  for (const it of view.items.values()) {
    if (it.state !== 'OWNED') continue;
    if (f.slot && it.slot !== f.slot) continue;
    if (f.rarities && !f.rarities.includes(it.rarity)) continue;
    if (f.minLevel !== undefined && it.level < f.minLevel) continue;
    if (f.maxLevel !== undefined && it.level > f.maxLevel) continue;
    if (f.setId && it.setId !== f.setId) continue;
    if (f.isNew && !it.isNew) continue;
    if (f.lockedOrFavorite && !(it.locked || it.favorite)) continue;
    if (f.excludeEquipped && worn.has(it.id)) continue;
    if (f.classId) {
      const t = content.itemTemplates.get(it.templateId);
      if (!t || !usableByClass(content, t, f.classId)) continue;
    }
    if (f.usableNow && !isUsableNow(content, view, it)) continue;
    if (f.tooHighLevel && it.level <= view.character.level) continue;
    if (q && !nameOf(it.templateId).includes(q)) continue;
    if (f.recommended && !isRecommended(content, view, it)) continue;
    matches.push(it);
  }
  const sort = f.sort ?? 'newest';
  const cmp: Record<NonNullable<EquipmentFilter['sort']>, (a: ItemRecord, b: ItemRecord) => number> = {
    newest: (a, b) => b.acquiredAt - a.acquiredAt || (a.id < b.id ? -1 : 1),
    level: (a, b) => b.level - a.level || b.acquiredAt - a.acquiredAt,
    rarity: (a, b) => rarityTier(content, b.rarity) - rarityTier(content, a.rarity) || b.level - a.level,
    name: (a, b) => nameOf(a.templateId).localeCompare(nameOf(b.templateId)) || b.level - a.level,
    slot: (a, b) => slotIdx(a.slot) - slotIdx(b.slot) || b.level - a.level,
  };
  // Thứ tự mặc định cũ của từng kiểu: tên/ô là tăng dần, còn lại giảm dần; chọn chiều ngược lại thì đảo.
  const natural = sort === 'name' || sort === 'slot' ? 'asc' : 'desc';
  const flip = f.dir !== undefined && f.dir !== natural ? -1 : 1;
  matches.sort((a, b) => flip * cmp[sort](a, b));
  return { total: matches.length, items: matches.slice(page.offset, page.offset + page.limit) };
}

export interface StackEntry {
  key: string;
  id: string;
  name: string;
  qty: number;
  group: StackGroup;
}

/** Trang sách / sách biến thể (bible 7.3: sách chỉ nâng bậc/biến thể của gói đã mở). */
const BOOK_NAMES: Record<string, string> = {
  'page:skill': 'Trang sách kỹ năng',
  'book:variant': 'Sách biến thể (gói đang dùng)',
  'book:variant_1': 'Sách biến thể gói I',
  'book:variant_2': 'Sách biến thể gói II',
};

export function stackName(content: Content, key: string): string {
  const id = stackId(key);
  switch (stackGroup(key)) {
    case 'consumable':
      return content.consumables.get(id)?.name ?? id;
    case 'material':
      return content.materials.get(id)?.name ?? id;
    case 'book':
      return BOOK_NAMES[key] ?? content.progression.skillBooks.runes.find((r) => `rune:${r.id}` === key)?.name ?? id;
    default:
      return id;
  }
}

export function queryStacks(content: Content, view: Pick<CharacterView, 'stacks'>, group: StackGroup): StackEntry[] {
  const out: StackEntry[] = [];
  for (const s of view.stacks.values() as Iterable<Readonly<StackRecord>>) {
    if (s.qty <= 0 || stackGroup(s.key) !== group) continue;
    out.push({ key: s.key, id: stackId(s.key), name: stackName(content, s.key), qty: s.qty, group });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

export interface SaleEntry {
  sale: Readonly<SaleRecord>;
  item: Readonly<ItemRecord> | undefined;
  /** Còn mua lại được (chưa thu hồi). */
  canBuyBack: boolean;
}

/** Lịch sử bán, mới nhất trước. Mua lại không hết hạn (Input 14.6). */
export function querySales(view: Pick<CharacterView, 'sales' | 'items'>, page: Page = { offset: 0, limit: 50 }, onlyOpen = false): PageResult<SaleEntry> {
  const all = [...view.sales.values()]
    .filter((s) => !onlyOpen || !s.boughtBack)
    .sort((a, b) => b.at - a.at || (a.id < b.id ? -1 : 1));
  return {
    total: all.length,
    items: all.slice(page.offset, page.offset + page.limit).map((sale) => ({
      sale,
      item: view.items.get(sale.itemId),
      canBuyBack: !sale.boughtBack && view.items.get(sale.itemId)?.state === 'SOLD',
    })),
  };
}

/** Số lượng mỗi nhóm (badge trên tab). Pet: chưa có vật phẩm pet (pet chọn ở Bệ Đồng Hành, E11). */
export function bagCounts(view: Pick<CharacterView, 'items' | 'stacks' | 'sales'>): Record<BagGroup, number> {
  const out: Record<BagGroup, number> = { equipment: 0, consumable: 0, book: 0, material: 0, quest: 0, pet: 0, favorite: 0, sold: 0 };
  for (const it of view.items.values()) {
    if (it.state !== 'OWNED') continue;
    out.equipment++;
    if (it.locked || it.favorite) out.favorite++;
  }
  for (const s of view.stacks.values()) {
    const g = stackGroup(s.key);
    if (s.qty > 0 && g !== 'other') out[g] += s.qty;
  }
  out.sold = view.sales.size;
  return out;
}
