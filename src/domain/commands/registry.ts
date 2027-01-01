// Bảng lệnh → handler. Tính năng mới đăng ký handler ở đây (hoặc gọi registerCommand từ module của nó).
import { choosePet, chooseMapSkin, devGrant, playtime, rest, setCartName, setPetSkin, starterKit } from './characterCommands';
import { craftMake, craftSparkle, exchangeBadges, workshopUnlock } from './craftCommands';
import {
  applyAutosell,
  buyback,
  equipItem,
  sellItems,
  setAutosellPolicy,
  setItemFlags,
  trimGrants,
  trimSales,
  unequipItem,
  useConsumable,
} from './itemCommands';
import { mazeEnd, mazeSave, regionLeave } from './mazeCommands';
import { claimReward } from './rewardCommands';
import { addFireflies, claimBossPick } from './wave1bCommands';
import { storyEnding, storyMark } from './storyCommands';
import { cheatApply } from './cheatCommands';
import { changeHero } from './heroCommands';
import { kitSetSlot } from './kitCommands';
import { talentBuy, talentMastery, talentPick, talentRespec } from './talentCommands';
import { runeCraft, runeEquip, skillBooksToPages, skillLearnVariant, skillSetForm, skillUpgrade } from './skillBookCommands';
import { buyConsumable, buyOffer, openShop, pinOffer, unpinOffer } from './shopCommands';
import { tradeAbort, tradeCommit, tradePrepare } from './tradeCommands';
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
registerCommand('character.change', changeHero);
registerCommand('character.starterKit', starterKit);
registerCommand('character.playtime', playtime);
registerCommand('character.fireflies', addFireflies);
registerCommand('boss.pick', claimBossPick);
registerCommand('pet.choose', choosePet);
registerCommand('pet.skin', setPetSkin);
registerCommand('mapskin.choose', chooseMapSkin);
registerCommand('cart.name', setCartName);
registerCommand('craft.sparkle', craftSparkle);
registerCommand('dev.grant', devGrant);
registerCommand('reward.claim', claimReward);
// E7 · balo & tự bán
registerCommand('item.equip', equipItem);
registerCommand('item.unequip', unequipItem);
registerCommand('item.setFlags', setItemFlags);
registerCommand('item.sell', sellItems);
registerCommand('sales.buyback', buyback);
registerCommand('sales.trim', trimSales);
registerCommand('grants.trim', trimGrants);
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
registerCommand('region.leave', regionLeave); // US-M4X-02
// Cốt truyện ngoài mê cung (EP01)
registerCommand('story.mark', storyMark);
registerCommand('story.ending', storyEnding);
// Sách kỹ năng: bậc / biến thể / Ấn (Docs/product/PROPOSAL-SACH.md)
registerCommand('skill.upgrade', skillUpgrade);
registerCommand('skill.booksToPages', skillBooksToPages);
registerCommand('skill.learnVariant', skillLearnVariant);
registerCommand('skill.setForm', skillSetForm);
registerCommand('kit.setSlot', kitSetSlot); // chọn 3 chiêu tự do (cờ classKit)
// Trấn Phái (US-091-7/8/9, cờ TALENT_LIVE)
registerCommand('talent.buy', talentBuy);
registerCommand('talent.pick', talentPick);
registerCommand('talent.respec', talentRespec);
registerCommand('talent.mastery', talentMastery);
registerCommand('rune.craft', runeCraft);
registerCommand('rune.equip', runeEquip);
// Chế độ kiểm thử (cheat) — bật trong Cài đặt bằng mã
registerCommand('cheat.apply', cheatApply);
// Đổi đồ bằng vàng (PD-477)
registerCommand('trade.prepare', tradePrepare);
registerCommand('trade.commit', tradeCommit);
registerCommand('trade.abort', tradeAbort);
