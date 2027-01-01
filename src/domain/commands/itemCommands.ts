// Lệnh balo: mặc/tháo, cờ khóa/ưa thích/không cần, bán thủ công, mua lại, chính sách & áp dụng tự bán, dùng vật phẩm.
import type { SlotId } from '@/content';
import { autosellVerdict, validatePolicy } from '../autosell/autosell';
import { useKey } from '../inventory/keys';
import { sellInto } from '../inventory/selling';
import { boundIds, canEquip, equipResult, equippedIds, wornSlotOf } from '../items/equipment';
import { isQuestItem, itemName, QUEST_ITEM_REASON, rarityTier, sellPrice } from '../items/items';
import type { AutoSellPolicy, ItemRecord } from '../records';
import { heldItemIds } from '../trade/trade';
import { ChangeSet } from './changeset';
import { fail, type BaseCommand, type CommandHandler } from './types';

const EQUIP_MSG: Record<string, string> = {
  NOT_FOUND: 'Không tìm thấy món đồ.',
  NOT_OWNED: 'Món này không còn trong balo.',
  NOT_EQUIPPABLE: 'Món này không mặc được.',
  LEVEL_TOO_LOW: 'Chưa đủ cấp để mặc món này. Món được giữ trong balo.',
  WRONG_CLASS: 'Nghề của bạn không dùng được món này.',
  SHIELD_LOCKED: 'Đang cầm vũ khí 2 tay nên không đeo được khiên.',
};

// ───────────── item.equip / item.unequip

export interface EquipCommand extends BaseCommand {
  type: 'item.equip';
  itemId: string;
}
export interface EquipResult {
  slot: SlotId;
  itemId: string;
  /** Món bị tháo về balo (món cũ cùng ô; khiên khi cầm vũ khí 2 tay). */
  unequipped: string[];
}

export const equipItem: CommandHandler<EquipCommand, EquipResult> = (view, cmd, ctx) => {
  const item = view.items.get(cmd.itemId);
  const err = canEquip(ctx.content, view.character, view.items, item);
  if (err) return fail(err, EQUIP_MSG[err]!);
  const cs = new ChangeSet(view, ctx);
  const { equipment, unequipped } = equipResult(ctx.content, view.character, item!);
  cs.patchCharacter({ equipment });
  if (item!.isNew) cs.putItem({ ...item!, isNew: false });
  const at = wornSlotOf({ equipment }, item!) ?? item!.slot; // Nhẫn có thể vào ô Nhẫn 2
  cs.emit({ type: 'item.equipped', itemId: item!.id, slot: at, unequipped });
  return cs.ok('EQUIP', { slot: at, itemId: item!.id, unequipped });
};

export interface UnequipCommand extends BaseCommand {
  type: 'item.unequip';
  slot: SlotId;
}

export const unequipItem: CommandHandler<UnequipCommand, { itemId: string | null }> = (view, cmd, ctx) => {
  const cs = new ChangeSet(view, ctx);
  const id = view.character.equipment[cmd.slot] ?? null;
  if (id) {
    const equipment = { ...view.character.equipment };
    delete equipment[cmd.slot];
    cs.patchCharacter({ equipment });
  }
  return cs.ok('UNEQUIP', { itemId: id });
};

// ───────────── item.setFlags

export interface SetFlagsCommand extends BaseCommand {
  type: 'item.setFlags';
  itemIds: string[];
  locked?: boolean;
  favorite?: boolean;
  /** Đánh dấu "không cần" — bỏ bảo vệ theo nguồn (vừa mua/craft) cho tự bán. */
  junk?: boolean;
  isNew?: boolean;
}

export const setItemFlags: CommandHandler<SetFlagsCommand, { updated: number }> = (view, cmd, ctx) => {
  if (!Array.isArray(cmd.itemIds)) return fail('BAD_REQUEST', 'Thiếu danh sách món.');
  const cs = new ChangeSet(view, ctx);
  let updated = 0;
  for (const id of new Set(cmd.itemIds)) {
    const it = view.items.get(id);
    if (!it || it.state !== 'OWNED') return fail('NOT_OWNED', 'Món này không còn trong balo.');
    const next: ItemRecord = { ...it };
    if (cmd.locked !== undefined) next.locked = cmd.locked;
    if (cmd.favorite !== undefined) next.favorite = cmd.favorite;
    if (cmd.junk !== undefined) next.junk = cmd.junk;
    if (cmd.isNew !== undefined) next.isNew = cmd.isNew;
    cs.putItem(next);
    updated++;
  }
  return cs.ok('ITEM_FLAGS', { updated });
};

// ───────────── item.sell (thủ công)

export interface SellCommand extends BaseCommand {
  type: 'item.sell';
  itemIds: string[];
  /** Bắt buộc khi bán đồ Hiếm trở lên hoặc đồ ưa thích (Input 14.6). */
  confirm?: boolean;
}
export interface SoldLine {
  itemId: string;
  saleId: string;
  gold: number;
}
export interface SellResult {
  sold: SoldLine[];
  gold: number;
}

export const sellItems: CommandHandler<SellCommand, SellResult> = (view, cmd, ctx) => {
  if (!Array.isArray(cmd.itemIds) || cmd.itemIds.length === 0) return fail('BAD_REQUEST', 'Chưa chọn món để bán.');
  const worn = equippedIds(view.character);
  const bound = boundIds(view.character);
  const held = heldItemIds(view.character);
  const cs = new ChangeSet(view, ctx);
  const out: SellResult = { sold: [], gold: 0 };
  for (const id of new Set(cmd.itemIds)) {
    const it = view.items.get(id);
    if (!it || it.state !== 'OWNED' || it.charId !== view.character.id) return fail('NOT_OWNED', 'Món này không còn trong balo.');
    if (held.has(id)) return fail('HELD', 'Món đang trong một giao dịch đổi đồ.');
    if (worn.has(id)) return fail('EQUIPPED', `${itemName(ctx.content, it)} đang được mặc — hãy tháo ra trước.`);
    if (bound.has(id)) return fail('OUTFIT', `${itemName(ctx.content, it)} thuộc bộ đồ của nghề khác.`);
    if (it.locked) return fail('LOCKED', `${itemName(ctx.content, it)} đã khóa — hãy mở khóa trước.`);
    if (it.slot === 'pet') return fail('FORBIDDEN', 'Không bán bạn đồng hành.');
    if (isQuestItem(ctx.content, it)) return fail('QUEST_ITEM', `${QUEST_ITEM_REASON} — ${itemName(ctx.content, it)} không bán được.`);
    if ((rarityTier(ctx.content, it.rarity) >= 2 || it.favorite) && !cmd.confirm)
      return fail('NEEDS_CONFIRM', `${itemName(ctx.content, it)} là đồ hiếm/ưa thích — cần xác nhận để bán.`);
    const sale = sellInto(cs, ctx, it, sellPrice(ctx.content, it), false);
    out.sold.push({ itemId: id, saleId: sale.id, gold: sale.gold });
    out.gold += sale.gold;
  }
  return cs.ok('SELL', out);
};

// ───────────── sales.buyback

export interface BuybackCommand extends BaseCommand {
  type: 'sales.buyback';
  saleId: string;
}

export const buyback: CommandHandler<BuybackCommand, { itemId: string; gold: number }> = (view, cmd, ctx) => {
  const sale = view.sales.get(cmd.saleId);
  if (!sale || sale.charId !== view.character.id) return fail('NOT_FOUND', 'Không tìm thấy giao dịch bán.');
  if (sale.boughtBack) return fail('ALREADY_BOUGHT_BACK', 'Món này đã được mua lại rồi.');
  const item = view.items.get(sale.itemId);
  if (!item || item.state !== 'SOLD') return fail('NOT_FOUND', 'Không tìm thấy món đã bán.');
  const cs = new ChangeSet(view, ctx);
  if (!cs.spendGold(sale.gold)) return fail('NOT_ENOUGH_GOLD', `Cần ${sale.gold} vàng để mua lại.`);
  cs.putItem({ ...item, state: 'OWNED', source: 'BUYBACK', junk: false, isNew: false });
  cs.putSale({ ...sale, boughtBack: true });
  return cs.ok('BUYBACK', { itemId: item.id, gold: sale.gold });
};

// ───────────── sales.trim

/** Không đổi gì ngoài phần `ChangeSet` tự dọn; không đụng `updatedAt` (bản này không được trông mới hơn bản trên máy chủ). */
export const trimSales: CommandHandler<BaseCommand, null> = (view, _cmd, ctx) => new ChangeSet(view, ctx).ok('SALES_TRIM', null);

// ───────────── grants.trim

/** K-251231-964: bỏ khoá phần thưởng của lượt đã đóng; như `sales.trim`, không đụng `updatedAt`. */
export const trimGrants: CommandHandler<BaseCommand, null> = (view, _cmd, ctx) => {
  const cs = new ChangeSet(view, ctx);
  cs.dropClosedRunGrants();
  return cs.ok('GRANTS_TRIM', null);
};

// ───────────── autosell.setPolicy / autosell.apply

export interface SetPolicyCommand extends BaseCommand {
  type: 'autosell.setPolicy';
  policy: AutoSellPolicy;
}

/** Chỉ lưu chính sách — KHÔNG quét bán đồ cũ (SELL-04). */
export const setAutosellPolicy: CommandHandler<SetPolicyCommand, { policy: AutoSellPolicy }> = (view, cmd, ctx) => {
  const p = cmd.policy;
  if (!p || typeof p.enabled !== 'boolean' || !Array.isArray(p.rarities)) return fail('BAD_REQUEST', 'Chính sách tự bán không hợp lệ.');
  const err = validatePolicy(ctx.content, p);
  if (err) return fail('BAD_REQUEST', err);
  const policy = { enabled: p.enabled, rarities: [...new Set(p.rarities)] };
  const cs = new ChangeSet(view, ctx);
  cs.patchCharacter({ autosell: policy });
  return cs.ok('AUTOSELL_POLICY', { policy });
};

export interface ApplyAutosellCommand extends BaseCommand {
  type: 'autosell.apply';
  /** Danh sách món đã xem trước và người chơi xác nhận. */
  itemIds: string[];
}

/** Bán các món đã xem trước; kiểm lại từng món theo chính sách hiện tại, món không còn đủ điều kiện được giữ. */
export const applyAutosell: CommandHandler<ApplyAutosellCommand, SellResult & { kept: string[] }> = (view, cmd, ctx) => {
  if (!Array.isArray(cmd.itemIds)) return fail('BAD_REQUEST', 'Thiếu danh sách món.');
  const policy = view.character.autosell;
  if (!policy.enabled) return fail('AUTOSELL_OFF', 'Tự bán đang tắt.');
  const cs = new ChangeSet(view, ctx);
  const out = { sold: [] as SoldLine[], gold: 0, kept: [] as string[] };
  for (const id of new Set(cmd.itemIds)) {
    const it = view.items.get(id);
    const v = it ? autosellVerdict(ctx.content, view.character, view.items, it, policy) : null;
    if (!it || !v?.sell) {
      out.kept.push(id);
      continue;
    }
    const sale = sellInto(cs, ctx, it, v.gold, true);
    out.sold.push({ itemId: id, saleId: sale.id, gold: sale.gold });
    out.gold += sale.gold;
  }
  return cs.ok('AUTOSELL', out);
};

// ───────────── inventory.useConsumable

export interface UseConsumableCommand extends BaseCommand {
  type: 'inventory.useConsumable';
  consumableId: string;
}

/** Trừ 1 vật phẩm dùng; game áp hiệu ứng trả về (gia hạn/thay thế theo `stacking`, không cộng dồn). */
export const useConsumable: CommandHandler<UseConsumableCommand, { consumableId: string; effect: unknown; left: number }> = (
  view,
  cmd,
  ctx,
) => {
  const def = ctx.content.consumables.get(cmd.consumableId);
  if (!def) return fail('BAD_REQUEST', 'Vật phẩm lạ.');
  if (def.quest) return fail('QUEST_ITEM', `${QUEST_ITEM_REASON} — ${def.name} để dành cho nhiệm vụ.`);
  const cs = new ChangeSet(view, ctx);
  if (!cs.takeStack(useKey(def.id), 1)) return fail('NOT_ENOUGH', `Hết ${def.name}.`);
  return cs.ok('USE', { consumableId: def.id, effect: def.effect, left: cs.stackQty(useKey(def.id)) });
};
