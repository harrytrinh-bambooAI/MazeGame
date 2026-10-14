// Bán / mua lại dùng chung cho bán thủ công, tự bán khi nhặt và áp dụng tự bán sau xem trước.
// Món bán KHÔNG bị xóa: chuyển state SOLD + ghi lịch sử với số vàng thực nhận (Input 14.6).
import type { ChangeSet } from '../commands/changeset';
import type { CommandContext } from '../commands/types';
import type { ItemRecord, SaleRecord } from '../records';

export function sellInto(cs: ChangeSet, ctx: CommandContext, item: Readonly<ItemRecord>, gold: number, auto: boolean): SaleRecord {
  const sale: SaleRecord = {
    id: ctx.newId(),
    charId: cs.character.id,
    itemId: item.id,
    gold,
    auto,
    at: ctx.now,
    requestId: ctx.requestId,
    boughtBack: false,
  };
  cs.putItem({ ...item, state: 'SOLD', isNew: false });
  cs.putSale(sale);
  cs.addGold(gold);
  return sale;
}
