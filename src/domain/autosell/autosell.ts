// Tự bán (Input 14.3–14.5): MẶC ĐỊNH TẮT. Kiểm BẢO VỆ trước, QUY TẮC sau; nghi ngờ thì giữ.
import type { Content, RarityId } from '@/content';
import type { AutoSellPolicy, CharacterRecord, ItemRecord } from '../records';
import { boundIds, equippedIds, equippedItems, improvesOver, shieldLocked } from '../items/equipment';
import { isQuestItem, rarityTier, sellPrice, usableByClass } from '../items/items';
import { heldItemIds } from '../trade/trade';

/** Lý do giữ — theo đúng thứ tự bảng 14.4, rồi tới các điều kiện 14.5. */
export type KeepReason =
  | 'equipped' // đang dùng
  | 'outfit' // thuộc bộ đồ của nghề khác (Tủ đồ)
  | 'locked' // đã khóa / ưa thích
  | 'rare' // vàng, bạch kim (huyền thoại, thần thoại)
  | 'set' // thuộc bộ
  | 'pet'
  | 'quest' // vật phẩm nhiệm vụ (US-M4X-15)
  | 'not_usable' // chưa đủ cấp hoặc nghề khác
  | 'active_source' // vừa mua / craft / thưởng nhiệm vụ / mua lại (tới khi người chơi đánh dấu "không cần")
  | 'no_comparison' // ô chưa lấp hoặc không có món dùng được để so
  | 'upgrade' // cải thiện chỉ số liên quan nghề
  | 'unknown' // không đủ thông tin
  | 'not_owned'
  | 'policy_off' // tự bán đang tắt
  | 'rarity_not_allowed'; // độ hiếm không nằm trong nhóm cho phép

export type Verdict = { sell: true; gold: number } | { sell: false; reason: KeepReason };

/** Độ hiếm tối đa được phép tự bán: Thường (trắng), Tốt (xanh), Hiếm (tím) (Input 14.3; IN-13 thêm tím). */
export const MAX_AUTOSELL_TIER = 2;

export function validatePolicy(content: Content, policy: AutoSellPolicy): string | null {
  for (const r of policy.rarities) {
    const def = content.rarityById.get(r as RarityId);
    if (!def) return `Độ hiếm lạ: ${r}`;
    if (def.tier > MAX_AUTOSELL_TIER) return 'Không được tự bán đồ Huyền thoại hoặc Thần thoại.';
  }
  return null;
}

type ItemLookup = { get(id: string): Readonly<ItemRecord> | undefined };
const ACTIVE_SOURCES: readonly ItemRecord['source'][] = ['SHOP', 'CRAFT', 'QUEST', 'BUYBACK', 'TRADE'];

/** Chỉ các bảo vệ (không xét chính sách) — dùng chung cho tự bán và gợi ý. */
export function protection(
  content: Content,
  character: Pick<CharacterRecord, 'id' | 'level' | 'classId' | 'equipment'> & Partial<Pick<CharacterRecord, 'trades' | 'outfits'>>,
  items: ItemLookup,
  item: Readonly<ItemRecord>,
): KeepReason | null {
  if (item.state !== 'OWNED' || item.charId !== character.id) return 'not_owned';
  if (heldItemIds(character).has(item.id)) return 'not_owned'; // đang giữ cho giao dịch đổi đồ
  if (equippedIds(character).has(item.id)) return 'equipped';
  if (boundIds(character).has(item.id)) return 'outfit';
  if (item.locked || item.favorite) return 'locked';
  if (isQuestItem(content, item)) return 'quest';
  const t = content.itemTemplates.get(item.templateId);
  if (!t || !content.rarityById.has(item.rarity)) return 'unknown';
  if (rarityTier(content, item.rarity) > MAX_AUTOSELL_TIER) return 'rare';
  if (item.setId) return 'set';
  if (t.slot === 'pet') return 'pet';
  if (item.level > character.level || !usableByClass(content, t, character.classId)) return 'not_usable';
  if (ACTIVE_SOURCES.includes(item.source) && !item.junk) return 'active_source';
  // Phải có phương án dùng được để so (14.5 điều 3); ô khiên bị khóa do vũ khí 2 tay = không so được.
  if (t.slot === 'shield' && shieldLocked(content, character, items)) return 'no_comparison';
  const current = equippedItems(character, items).get(t.slot);
  if (!current) return 'no_comparison';
  const ct = content.itemTemplates.get(current.templateId);
  if (!ct || current.level > character.level || !usableByClass(content, ct, character.classId)) return 'no_comparison';
  if (improvesOver(content, character.classId, item, current)) return 'upgrade';
  return null;
}

export function autosellVerdict(
  content: Content,
  character: Pick<CharacterRecord, 'id' | 'level' | 'classId' | 'equipment'> & Partial<Pick<CharacterRecord, 'trades' | 'outfits'>>,
  items: ItemLookup,
  item: Readonly<ItemRecord>,
  policy: AutoSellPolicy,
): Verdict {
  const keep = protection(content, character, items, item);
  if (keep) return { sell: false, reason: keep };
  if (!policy.enabled) return { sell: false, reason: 'policy_off' };
  if (!policy.rarities.includes(item.rarity)) return { sell: false, reason: 'rarity_not_allowed' };
  return { sell: true, gold: sellPrice(content, item) };
}

export interface AutosellPreview {
  items: { itemId: string; gold: number }[];
  totalGold: number;
}

/**
 * Xem trước: các món trong balo HIỆN TẠI sẽ bị bán nếu áp `policy` (mặc định chính sách đang dùng).
 * Không thay đổi gì — đổi quy tắc không tự quét bán (SELL-04); bán chỉ khi gọi lệnh autosell.apply.
 */
export function previewAutosell(
  content: Content,
  view: { character: Readonly<CharacterRecord>; items: ReadonlyMap<string, Readonly<ItemRecord>> },
  policy: AutoSellPolicy = view.character.autosell,
): AutosellPreview {
  const out: AutosellPreview = { items: [], totalGold: 0 };
  if (!policy.enabled || validatePolicy(content, policy)) return out;
  for (const item of view.items.values()) {
    if (item.state !== 'OWNED') continue;
    const v = autosellVerdict(content, view.character, view.items, item, policy);
    if (v.sell) {
      out.items.push({ itemId: item.id, gold: v.gold });
      out.totalGold += v.gold;
    }
  }
  return out;
}

/** Chữ tiếng Việt cho lý do giữ (UI). */
export const KEEP_REASON_TEXT: Record<KeepReason, string> = {
  equipped: 'Đang mặc',
  outfit: 'Thuộc bộ đồ của nghề khác',
  locked: 'Đã khóa / ưa thích',
  rare: 'Đồ huyền thoại luôn được giữ',
  set: 'Đồ bộ luôn được giữ',
  pet: 'Bạn đồng hành',
  quest: 'Vật nhiệm vụ — không bán được',
  not_usable: 'Chưa đủ cấp hoặc của nghề khác — giữ để dùng sau',
  active_source: 'Đồ vừa mua / chế tạo / phần thưởng nhiệm vụ',
  no_comparison: 'Chưa có món để so sánh',
  upgrade: 'Tốt hơn đồ đang mặc ở một chỉ số',
  unknown: 'Chưa đủ thông tin — giữ lại cho chắc',
  not_owned: 'Không còn trong balo',
  policy_off: 'Tự bán đang tắt',
  rarity_not_allowed: 'Độ hiếm này không bật tự bán',
};
