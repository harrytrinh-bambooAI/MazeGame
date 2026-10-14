// Trình dựng thay đổi cho handler: đọc qua lớp phủ (view + thay đổi đang dựng), cuối cùng
// xuất danh sách Change nguyên tử. Không bao giờ sửa view gốc.
import type { Change, CharacterRecord, GrantRecord, ItemRecord, StackRecord } from '../records';
import type { CharacterView, CommandContext, DomainEvent, HandlerOutput } from './types';

export class ChangeSet {
  private char: CharacterRecord;
  private charDirty = false;
  private items = new Map<string, ItemRecord>();
  private stacks = new Map<string, number>();
  private grants: GrantRecord[] = [];
  readonly events: DomainEvent[] = [];

  constructor(
    private view: CharacterView,
    private ctx: CommandContext,
  ) {
    this.char = structuredClone(view.character) as CharacterRecord;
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

  isGranted(key: string): boolean {
    return this.view.grants.has(key) || this.grants.some((g) => g.key === key);
  }

  markGranted(key: string): void {
    this.grants.push({ charId: this.char.id, key, requestId: this.ctx.requestId, at: this.ctx.now });
  }

  emit(event: DomainEvent): void {
    this.events.push(event);
  }

  toChanges(): Change[] {
    const out: Change[] = [];
    if (this.charDirty) out.push({ store: 'characters', op: 'put', value: { ...this.char, updatedAt: this.ctx.now } });
    for (const item of this.items.values()) out.push({ store: 'items', op: 'put', value: item });
    for (const [key, delta] of this.stacks) {
      if (delta === 0) continue;
      const rec: StackRecord = { charId: this.char.id, key, qty: (this.view.stacks.get(key)?.qty ?? 0) + delta };
      out.push({ store: 'stacks', op: 'put', value: rec });
    }
    for (const g of this.grants) out.push({ store: 'grants', op: 'put', value: g });
    return out;
  }

  ok<R>(ledgerType: string, value: R): HandlerOutput<R> {
    return { ok: true, value, changes: this.toChanges(), events: this.events, ledgerType };
  }
}
