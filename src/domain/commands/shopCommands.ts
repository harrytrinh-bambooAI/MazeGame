// Lệnh cửa hàng (Input 15). Mở = lượt ghé mới; gửi lại cùng requestId trả lượt cũ (CommandProcessor) — SHOP-02.
import { useKey } from '../inventory/keys';
import { itemName, makeItemRecord } from '../items/items';
import type { OfferRecord, ShopRecord } from '../records';
import { generateOffers } from '../shop/shop';
import { ChangeSet } from './changeset';
import { fail, type BaseCommand, type CommandHandler } from './types';

export interface ShopState {
  visitId: string;
  offers: OfferRecord[];
  pins: OfferRecord[];
  counter: { consumableId: string; name: string; price: number }[];
}

const counterOf = (ctx: Parameters<CommandHandler>[2]) =>
  ctx.content.shop.counter.map((c) => ({ ...c, name: ctx.content.consumables.get(c.consumableId)?.name ?? c.consumableId }));

export interface OpenShopCommand extends BaseCommand {
  type: 'shop.open';
}

/** Tạo lượt ghé mới với 8 ô; lượt cũ hết hiệu lực; kệ ghim giữ nguyên. */
export const openShop: CommandHandler<OpenShopCommand, ShopState> = (view, _cmd, ctx) => {
  const cs = new ChangeSet(view, ctx);
  const prev = cs.shop;
  const visitId = ctx.newId();
  const offers = generateOffers(ctx.content, ctx.rng.fork('shop'), view.character, visitId, ctx.newId);
  const shop: ShopRecord = {
    charId: view.character.id,
    visitId,
    visitCount: (prev?.visitCount ?? 0) + 1,
    offers,
    pins: prev?.pins ?? [],
  };
  cs.putShop(shop);
  return cs.ok('SHOP_VISIT', { visitId, offers, pins: shop.pins, counter: counterOf(ctx) });
};

export interface BuyOfferCommand extends BaseCommand {
  type: 'shop.buy';
  offerId: string;
  /** Lượt ghé mà UI đang hiển thị — khác lượt hiện tại → đề nghị đã hết hiệu lực (trừ món ghim). */
  visitId?: string;
}

export const buyOffer: CommandHandler<BuyOfferCommand, { itemId: string; price: number; fromPin: boolean }> = (view, cmd, ctx) => {
  const cs = new ChangeSet(view, ctx);
  const shop = cs.shop;
  if (!shop) return fail('OFFER_EXPIRED', 'Cửa hàng chưa mở.');
  const pin = shop.pins.find((p) => p.offerId === cmd.offerId);
  const current =
    shop.visitId && (!cmd.visitId || cmd.visitId === shop.visitId) ? shop.offers.find((o) => o.offerId === cmd.offerId) : undefined;
  const offer = pin ?? current;
  if (!offer) return fail('OFFER_EXPIRED', 'Món này không còn bán ở lượt ghé hiện tại.');
  if (offer.purchased) return fail('SOLD_OUT', 'Món này đã được mua.');
  if (!cs.spendGold(offer.price)) return fail('NOT_ENOUGH_GOLD', `Bạn có ${view.character.gold} / ${offer.price} vàng — còn thiếu ${offer.price - view.character.gold} vàng.`);
  const item = makeItemRecord(offer, { id: ctx.newId(), charId: view.character.id, source: 'SHOP', now: ctx.now, paidPrice: offer.price });
  cs.putItem(item);
  // Đánh dấu đã mua ở mọi nơi; món ghim đã mua rời kệ (trả chỗ ghim).
  cs.putShop({
    ...shop,
    offers: shop.offers.map((o) => (o.offerId === offer.offerId ? { ...o, purchased: true } : o)),
    pins: shop.pins.filter((p) => p.offerId !== offer.offerId),
  });
  cs.emit({ type: 'shop.bought', itemId: item.id, name: itemName(ctx.content, item), price: offer.price });
  return cs.ok('BUY', { itemId: item.id, price: offer.price, fromPin: !!pin });
};

export interface PinCommand extends BaseCommand {
  type: 'shop.pin';
  offerId: string;
}

export const pinOffer: CommandHandler<PinCommand, { pins: OfferRecord[] }> = (view, cmd, ctx) => {
  const cs = new ChangeSet(view, ctx);
  const shop = cs.shop;
  const offer = shop?.offers.find((o) => o.offerId === cmd.offerId && o.visitId === shop.visitId);
  if (!shop || !offer) return fail('OFFER_EXPIRED', 'Món này không còn ở lượt ghé hiện tại.');
  if (offer.purchased) return fail('SOLD_OUT', 'Món này đã được mua.');
  if (shop.pins.some((p) => p.offerId === offer.offerId)) return cs.ok('SHOP_PIN', { pins: shop.pins });
  if (shop.pins.length >= ctx.content.shop.maxPins)
    return fail('PIN_LIMIT', `Kệ ghim đã đủ ${ctx.content.shop.maxPins} món — bỏ ghim một món trước.`);
  const pins = [...shop.pins, { ...offer }];
  cs.putShop({ ...shop, pins });
  return cs.ok('SHOP_PIN', { pins });
};

export interface UnpinCommand extends BaseCommand {
  type: 'shop.unpin';
  offerId: string;
}

export const unpinOffer: CommandHandler<UnpinCommand, { pins: OfferRecord[] }> = (view, cmd, ctx) => {
  const cs = new ChangeSet(view, ctx);
  const shop = cs.shop;
  if (!shop) return fail('NOT_FOUND', 'Không có món ghim.');
  const pins = shop.pins.filter((p) => p.offerId !== cmd.offerId);
  cs.putShop({ ...shop, pins });
  return cs.ok('SHOP_UNPIN', { pins });
};

export interface BuyConsumableCommand extends BaseCommand {
  type: 'shop.buyConsumable';
  consumableId: string;
  qty?: number;
}

/** Quầy thiết yếu giá cố định, luôn có hàng. */
export const buyConsumable: CommandHandler<BuyConsumableCommand, { consumableId: string; qty: number; price: number }> = (
  view,
  cmd,
  ctx,
) => {
  const qty = cmd.qty ?? 1;
  if (!Number.isInteger(qty) || qty < 1 || qty > 99) return fail('BAD_REQUEST', 'Số lượng không hợp lệ.');
  const entry = ctx.content.shop.counter.find((c) => c.consumableId === cmd.consumableId);
  if (!entry) return fail('NOT_FOUND', 'Quầy không bán món này.');
  const cs = new ChangeSet(view, ctx);
  const price = entry.price * qty;
  if (!cs.spendGold(price)) return fail('NOT_ENOUGH_GOLD', `Cần ${price} vàng.`);
  cs.addStack(useKey(entry.consumableId), qty);
  return cs.ok('BUY_CONSUMABLE', { consumableId: entry.consumableId, qty, price });
};
