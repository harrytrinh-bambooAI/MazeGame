// Bảng lệnh → handler. Tính năng mới đăng ký handler ở đây (hoặc gọi registerCommand từ module của nó).
import { choosePet, devGrant, rest, starterKit } from './characterCommands';
import { craftMake, exchangeBadges, workshopUnlock } from './craftCommands';
import {
  applyAutosell,
  buyback,
  equipItem,
  sellItems,
  setAutosellPolicy,
  setItemFlags,
  unequipItem,
  useConsumable,
} from './itemCommands';
import { mazeEnd, mazeSave } from './mazeCommands';
import { claimReward } from './rewardCommands';
import { buyConsumable, buyOffer, openShop, pinOffer, unpinOffer } from './shopCommands';
import type { BaseCommand, CommandHandler } from './types';

const handlers = new Map<string, CommandHandler<never, unknown>>();

export function registerCommand<C extends BaseCommand, R>(type: C['type'], handler: CommandHandler<C, R>): void {
  if (handlers.has(type)) throw new Error(`Lệnh "${type}" đã đăng ký`);
  handlers.set(type, handler as CommandHandler<never, unknown>);
}

export function getHandler(type: string): CommandHandler<BaseCommand, unknown> | undefined {
  return handlers.get(type) as CommandHandler<BaseCommand, unknown> | undefined;
}

registerCommand('character.rest', rest);
registerCommand('character.starterKit', starterKit);
registerCommand('pet.choose', choosePet);
registerCommand('dev.grant', devGrant);
registerCommand('reward.claim', claimReward);
// E7 · balo & tự bán
registerCommand('item.equip', equipItem);
registerCommand('item.unequip', unequipItem);
registerCommand('item.setFlags', setItemFlags);
registerCommand('item.sell', sellItems);
registerCommand('sales.buyback', buyback);
registerCommand('autosell.setPolicy', setAutosellPolicy);
registerCommand('autosell.apply', applyAutosell);
registerCommand('inventory.useConsumable', useConsumable);
// E8 · cửa hàng
registerCommand('shop.open', openShop);
registerCommand('shop.buy', buyOffer);
registerCommand('shop.pin', pinOffer);
registerCommand('shop.unpin', unpinOffer);
registerCommand('shop.buyConsumable', buyConsumable);
// E9 · xưởng & nhiệm vụ mở xưởng
registerCommand('craft.make', craftMake);
registerCommand('craft.exchangeBadges', exchangeBadges);
registerCommand('quest.workshopUnlock', workshopUnlock);
// Mê cung đang dở
registerCommand('maze.save', mazeSave);
registerCommand('maze.end', mazeEnd);
