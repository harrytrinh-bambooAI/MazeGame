// Trình dựng thay đổi cho handler: đọc qua lớp phủ (view + thay đổi đang dựng), cuối cùng
// xuất danh sách Change nguyên tử. Không bao giờ sửa view gốc.
import {
  grantId,
  mazeId,
  type Change,
  type CharacterRecord,
  type GrantRecord,
  type ItemRecord,
  type MazeRecord,
  type SaleRecord,
  type ShopRecord,
  type StackRecord,
} from '../records';
import { closedRunGrants } from '../loot/runGrants';
import { soldOverflow } from '../inventory/soldHistory';
import type { CharacterView, CommandContext, DomainEvent, HandlerOutput } from './types';

/** Món sau lệnh (bản sửa đè bản gốc), không chép cả balo. */
function* overlay(base: ReadonlyMap<string, Readonly<ItemRecord>>, over: ReadonlyMap<string, ItemRecord>) {
  for (const [id, item] of base) if (!over.has(id)) yield item;
  yield* over.values();
}

export class ChangeSet {
  private char: CharacterRecord;
  private charDirty = false;
  private items = new Map<string, ItemRecord>();
  private stacks = new Map<string, number>();
  private grants: GrantRecord[] = [];
  private grantAt = 0;
  private closedGrants: string[] = [];
  private sales = new Map<string, SaleRecord>();
  private shopRec: ShopRecord | undefined;
  private shopDirty = false;
  /** mazeKey → bản ghi mới, hoặc null = xóa. */
  private mazes = new Map<string, MazeRecord | null>();
  readonly events: DomainEvent[] = [];

  constructor(
    private view: CharacterView,
    private ctx: CommandContext,
  ) {
    this.char = structuredClone(view.character) as CharacterRecord;
    this.shopRec = view.shop ? (structuredClone(view.shop) as ShopRecord) : undefined;
  }

  /** Trạng thái gốc (chỉ đọc) trước lệnh. */
  get baseView(): CharacterView {
    return this.view;
  }

  get character(): Readonly<CharacterRecord> {
    return this.char;
  }

  patchCharacter(patch: Partial<Omit<CharacterRecord, 'id'>>): void {
    Object.assign(this.char, patch);
    this.charDirty = true;
  }

  addGold(amount: number): void {
    if (!Number.isInteger(amount) || amount < 0) throw new RangeError(`Vàng cộng không hợp lệ: ${amount}`);
    if (amount === 0) return;
    this.patchCharacter({ gold: this.char.gold + amount });
  }

  /** Trừ vàng; trả false (không đổi gì) nếu không đủ. */
  spendGold(amount: number): boolean {
    if (!Number.isInteger(amount) || amount < 0) throw new RangeError(`Vàng trừ không hợp lệ: ${amount}`);
    if (this.char.gold < amount) return false;
    if (amount > 0) this.patchCharacter({ gold: this.char.gold - amount });
    return true;
  }

  stackQty(key: string): number {
    return (this.view.stacks.get(key)?.qty ?? 0) + (this.stacks.get(key) ?? 0);
  }

  addStack(key: string, qty: number): void {
    if (!Number.isInteger(qty) || qty < 0) throw new RangeError(`Số lượng không hợp lệ: ${qty}`);
    this.stacks.set(key, (this.stacks.get(key) ?? 0) + qty);
  }

  /** Trừ số lượng; trả false (không đổi gì) nếu không đủ. */
  takeStack(key: string, qty: number): boolean {
    if (this.stackQty(key) < qty) return false;
    this.stacks.set(key, (this.stacks.get(key) ?? 0) - qty);
    return true;
  }

  getItem(id: string): Readonly<ItemRecord> | undefined {
    return this.items.get(id) ?? this.view.items.get(id);
  }

  putItem(item: ItemRecord): void {
    this.items.set(item.id, item);
  }

  /** Món đã sửa trong lệnh này (để duyệt cùng view gốc). */
  touchedItems(): IterableIterator<ItemRecord> {
    return this.items.values();
  }

  getSale(id: string): Readonly<SaleRecord> | undefined {
    return this.sales.get(id) ?? this.view.sales.get(id);
  }

  putSale(sale: SaleRecord): void {
    this.sales.set(sale.id, sale);
  }

  /** Bản nháp cửa hàng (sửa trực tiếp rồi gọi putShop). */
  get shop(): ShopRecord | undefined {
    return this.shopRec;
  }

  putShop(shop: ShopRecord): void {
    this.shopRec = shop;
    this.shopDirty = true;
  }

  getMaze(mazeKey: string): Readonly<MazeRecord> | undefined {
    const m = this.mazes.get(mazeKey);
    return m === null ? undefined : (m ?? this.view.mazes.get(mazeKey));
  }

  putMaze(maze: MazeRecord): void {
    this.mazes.set(maze.mazeKey, maze);
  }

  deleteMaze(mazeKey: string): void {
    this.mazes.set(mazeKey, null);
  }

  hasFlag(flag: string): boolean {
    return this.char.flags[flag] === true;
  }

  setFlags(add: readonly string[], remove: readonly string[] = []): void {
    const flags = { ...this.char.flags };
    for (const f of remove) delete flags[f];
    for (const f of add) flags[f] = true;
    this.patchCharacter({ flags });
  }

  isGranted(key: string): boolean {
    return this.view.grants.has(key) || this.grants.some((g) => g.key === key);
  }

  markGranted(key: string): void {
    // Giờ máy có thể sai: khoá mới luôn đứng sau mọi khoá trong sổ, không thì ván đang chơi bị dọn như ván cũ (K-251231-982).
    if (!this.grantAt) {
      let last = 0;
      for (const g of this.view.grants.values()) if (g.at > last) last = g.at;
      this.grantAt = Math.max(this.ctx.now, last + 1);
    }
    this.grants.push({ charId: this.char.id, key, requestId: this.ctx.requestId, at: this.grantAt });
  }

  /** Bỏ khoá phần thưởng của lượt đã đóng. Chỉ gọi lúc mở nhân vật, không gọi giữa ván. */
  dropClosedRunGrants(): void {
    this.closedGrants = closedRunGrants(this.view.grants.values(), this.view.mazes.values());
  }

  emit(event: DomainEvent): void {
    this.events.push(event);
  }

  toChanges(): Change[] {
    const out: Change[] = [];
    if (this.charDirty) out.push({ store: 'characters', op: 'put', value: { ...this.char, updatedAt: Math.max(this.ctx.now, this.char.updatedAt + 1) } }); // không bao giờ lùi, kể cả khi giờ máy bị chỉnh (PD-795)
    // Mọi lệnh đều dọn phần lịch sử bán quá hạn (bán, đổi xong, hoặc bản lưu cũ đã phình).
    const fresh = new Set([...this.sales.keys()].filter((id) => !this.view.sales.has(id)));
    const old = soldOverflow(new Map([...this.view.sales, ...this.sales]), overlay(this.view.items, this.items), fresh);
    for (const item of this.items.values()) if (!old.items.has(item.id)) out.push({ store: 'items', op: 'put', value: item });
    for (const id of old.items) out.push({ store: 'items', op: 'delete', key: id });
    for (const [key, delta] of this.stacks) {
      if (delta === 0) continue;
      const rec: StackRecord = { charId: this.char.id, key, qty: (this.view.stacks.get(key)?.qty ?? 0) + delta };
      out.push({ store: 'stacks', op: 'put', value: rec });
    }
    for (const g of this.grants) out.push({ store: 'grants', op: 'put', value: g });
    for (const key of this.closedGrants) out.push({ store: 'grants', op: 'delete', key: grantId(this.char.id, key) });
    for (const sale of this.sales.values()) if (!old.sales.has(sale.id)) out.push({ store: 'sales', op: 'put', value: sale });
    for (const id of old.sales) out.push({ store: 'sales', op: 'delete', key: id });
    if (this.shopDirty && this.shopRec) out.push({ store: 'shops', op: 'put', value: this.shopRec });
    for (const [key, m] of this.mazes) {
      if (m) out.push({ store: 'mazes', op: 'put', value: m });
      else if (this.view.mazes.has(key)) out.push({ store: 'mazes', op: 'delete', key: mazeId(this.char.id, key) });
    }
    return out;
  }

  ok<R>(ledgerType: string, value: R): HandlerOutput<R> {
    return { ok: true, value, changes: this.toChanges(), events: this.events, ledgerType };
  }
}
