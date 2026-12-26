// Lệnh đổi đồ bằng vàng giữa các bé (PD-477, INTERNET-PLAY §4.3). Hai pha: prepare (giữ chỗ) → commit (chuyển) | abort (trả).
// requestId cố định theo giao dịch (`trade:<id>:prep|commit|abort`) → sổ ledger chống chạy trùng; thêm một lớp nữa: commit/abort
// đọc `trades[id].state` nên chạy lại sau khi tắt app giữa chừng cũng không đổi hai lần.
import { makeItemRecord } from '../items/items';
import type { ItemRecord, TradeItemWire, TradeRecord } from '../records';
import { bagHasRoom, checkItemWire, tradePriceTiers, TRADE_KEEP_MAX, TRADE_KEEP_MS, TRADE_MAX_ITEMS, TRADE_PREP_TTL_MS, whyNotTradable } from '../trade/trade';
import { ChangeSet } from './changeset';
import { fail, type BaseCommand, type CommandHandler } from './types';

const idOk = (id: unknown): id is string => typeof id === 'string' && id.length >= 1 && id.length <= 40;
const reqId = (id: string, step: 'prep' | 'commit' | 'abort') => `trade:${id}:${step}`;

const MSG: Record<string, string> = {
  NOT_OWNED: 'Món này không còn trong balo.',
  EQUIPPED: 'Món đang mặc — hãy tháo ra trước.',
  LOCKED: 'Món đã khoá ⭐.',
  FORBIDDEN: 'Món này không đổi được.',
  QUEST_ITEM: '🔒 Vật nhiệm vụ không đổi được.',
  HELD: 'Món này đang trong một giao dịch.',
  BAG_FULL: 'Balo đầy.',
};

// ───────────── trade.prepare

export interface TradePrepareCommand extends BaseCommand {
  type: 'trade.prepare';
  tradeId: string;
  peer: string;
  /** Phần mình đưa: món của mình (id bản lưu) + vàng. */
  give: { itemIds: string[]; gold: number };
  /** Phần mình nhận: món dạng dây + vàng. */
  get: { items: TradeItemWire[]; gold: number };
  /** BUG-041-08: bên đưa vàng (commit trước) — chỉ bên này tự hoàn khi quá 24 giờ. */
  canExpire?: boolean;
}
export interface TradePrepareResult {
  state: 'prep';
  escrowGold: number;
}

export const tradePrepare: CommandHandler<TradePrepareCommand, TradePrepareResult> = (view, cmd, ctx) => {
  if (!idOk(cmd.tradeId) || typeof cmd.peer !== 'string' || cmd.peer.length > 40) return fail('BAD_REQUEST', 'Giao dịch không hợp lệ.');
  if (cmd.requestId !== reqId(cmd.tradeId, 'prep')) return fail('BAD_REQUEST', 'requestId không khớp giao dịch.');
  const give = cmd.give;
  const get = cmd.get;
  if (!give || !get || !Array.isArray(give.itemIds) || !Array.isArray(get.items)) return fail('BAD_REQUEST', 'Giao dịch không hợp lệ.');
  const goldOk = (g: unknown) => Number.isInteger(g) && (g as number) >= 0 && (g as number) <= 999_999;
  if (!goldOk(give.gold) || !goldOk(get.gold)) return fail('BAD_REQUEST', 'Số vàng không hợp lệ.');
  const ids = [...new Set(give.itemIds)];
  if (ids.length !== give.itemIds.length) return fail('BAD_REQUEST', 'Món bị lặp.');
  if (ids.length + get.items.length !== TRADE_MAX_ITEMS) return fail('BAD_REQUEST', 'Mỗi lần đổi đúng một món.');
  if ((ids.length === 1 ? get.gold : give.gold) <= 0 || (ids.length === 1 ? give.gold : get.gold) !== 0) return fail('BAD_REQUEST', 'Một bên đưa món, bên kia đưa vàng.');

  const cs = new ChangeSet(view, ctx);
  const trades = pruneTrades({ ...(view.character.trades ?? {}) }, ctx.now);
  let escrow = view.character.escrowGold ?? 0;
  let gold = view.character.gold;
  // Quá hạn 24 giờ → tự huỷ (trả giữ chỗ) rồi mới xét "đang có giao dịch khác".
  for (const [id, t] of Object.entries(trades)) {
    if (t.state === 'prep' && t.canExpire === true && ctx.now - t.at > TRADE_PREP_TTL_MS) {
      gold += t.give.gold;
      escrow -= t.give.gold;
      trades[id] = { ...t, state: 'void' };
    }
  }
  if (trades[cmd.tradeId]) return fail('TRADE_EXISTS', 'Giao dịch này đã có.');
  if (Object.values(trades).some((t) => t.state === 'prep')) return fail('TRADE_BUSY', 'Đang có một giao dịch khác.');

  // Đồ mình đưa: phải của mình, đổi được; giá bên kia trả phải đúng một trong ba bậc.
  let priced: { slot: ItemRecord['slot']; level: number; rarity: ItemRecord['rarity']; setId: string | null } | undefined;
  for (const id of ids) {
    const it = view.items.get(id);
    const why = whyNotTradable(ctx.content, { ...view.character, trades }, it);
    if (why) return fail(why, MSG[why] ?? 'Món này không đổi được.');
    priced = it!;
  }
  // Đồ mình nhận: kiểm dây (zero-trust).
  for (const w of get.items) {
    const r = checkItemWire(ctx.content, w);
    if (!r.ok) return fail(r.code, 'Món bạn đưa không hợp lệ.');
    priced = r.spec;
  }
  if (!priced) return fail('BAD_REQUEST', 'Giao dịch không hợp lệ.');
  const price = ids.length === 1 ? get.gold : give.gold;
  if (!tradePriceTiers(ctx.content, priced).includes(price)) return fail('BAD_PRICE', 'Giá không thuộc ba bậc.');
  if (give.gold > gold) return fail('NO_GOLD', 'Không đủ vàng.');
  // Bên NHẬN món: balo phải còn chỗ (TRD-02). Không đổi gì khi đầy.
  if (!bagHasRoom(view.items.values(), get.items.length)) return fail('BAG_FULL', MSG.BAG_FULL!);

  gold -= give.gold;
  escrow += give.gold;
  trades[cmd.tradeId] = { state: 'prep', give: { itemIds: ids, gold: give.gold }, get: { items: get.items.map((w) => ({ ...w, lines: w.lines.map((l) => ({ ...l })) })), gold: get.gold }, peer: cmd.peer, at: ctx.now, ...(cmd.canExpire === true && give.gold > 0 ? { canExpire: true } : {}) };
  cs.patchCharacter({ gold, escrowGold: escrow, trades });
  cs.emit({ type: 'trade.prepared', tradeId: cmd.tradeId });
  return cs.ok('TRADE_PREP', { state: 'prep', escrowGold: escrow });
};

// ───────────── trade.commit

export interface TradeCommitCommand extends BaseCommand {
  type: 'trade.commit';
  tradeId: string;
}
export interface TradeCommitResult {
  state: 'done';
  gotItemIds: string[];
  gold: number;
}

export const tradeCommit: CommandHandler<TradeCommitCommand, TradeCommitResult> = (view, cmd, ctx) => {
  if (!idOk(cmd.tradeId)) return fail('BAD_REQUEST', 'Giao dịch không hợp lệ.');
  if (cmd.requestId !== reqId(cmd.tradeId, 'commit')) return fail('BAD_REQUEST', 'requestId không khớp giao dịch.');
  const t = view.character.trades?.[cmd.tradeId];
  if (!t) return fail('NOT_FOUND', 'Không có giao dịch này.');
  const cs = new ChangeSet(view, ctx);
  if (t.state === 'done') return cs.ok('TRADE_COMMIT', { state: 'done', gotItemIds: t.got ?? [], gold: view.character.gold });
  if (t.state === 'void') return fail('TRADE_VOID', 'Giao dịch đã huỷ.');

  // Dựng bản ghi món nhận trước (kiểm dây lần nữa; sai thì không đổi gì).
  const got: ItemRecord[] = [];
  for (const w of t.get.items) {
    const r = checkItemWire(ctx.content, w);
    if (!r.ok) return fail(r.code, 'Món nhận không hợp lệ.');
    const rec = makeItemRecord(
      { templateId: r.spec.template.id, slot: r.spec.slot, level: r.spec.level, rarity: r.spec.rarity, setId: r.spec.setId, stats: r.spec.stats, affixes: r.spec.affixes },
      { id: ctx.newId(), charId: view.character.id, source: 'TRADE', now: ctx.now, paidPrice: t.give.gold > 0 ? t.give.gold : null },
    );
    got.push(r.spec.sparkle ? { ...rec, sparkle: true } : rec);
  }
  // Kiểm lại sức chứa lúc chốt (TRD-02): đầy thì không đổi gì, giao dịch vẫn `prep` để huỷ trả lại an toàn.
  if (!bagHasRoom(view.items.values(), got.length, t.give.itemIds.length)) return fail('BAG_FULL', MSG.BAG_FULL!);
  for (const id of t.give.itemIds) {
    const it = view.items.get(id);
    if (!it || it.state !== 'OWNED') return fail('NOT_OWNED', 'Món đang giữ không còn.');
    cs.putItem({ ...it, state: 'SOLD', isNew: false });
  }
  for (const rec of got) cs.putItem(rec);
  const trades = { ...(view.character.trades ?? {}) };
  const done: TradeRecord = { ...t, state: 'done', got: got.map((g) => g.id) };
  trades[cmd.tradeId] = done;
  cs.patchCharacter({ gold: view.character.gold + t.get.gold, escrowGold: Math.max(0, (view.character.escrowGold ?? 0) - t.give.gold), trades });
  cs.emit({ type: 'trade.done', tradeId: cmd.tradeId });
  return cs.ok('TRADE_COMMIT', { state: 'done', gotItemIds: done.got!, gold: view.character.gold + t.get.gold });
};

// ───────────── trade.abort

export interface TradeAbortCommand extends BaseCommand {
  type: 'trade.abort';
  tradeId: string;
}
export interface TradeAbortResult {
  /** `none` = chưa từng giữ chỗ; `done` = đã xong (không làm gì); `void` = đã trả lại. */
  state: 'none' | 'done' | 'void';
}

export const tradeAbort: CommandHandler<TradeAbortCommand, TradeAbortResult> = (view, cmd, ctx) => {
  if (!idOk(cmd.tradeId)) return fail('BAD_REQUEST', 'Giao dịch không hợp lệ.');
  if (cmd.requestId !== reqId(cmd.tradeId, 'abort')) return fail('BAD_REQUEST', 'requestId không khớp giao dịch.');
  const t = view.character.trades?.[cmd.tradeId];
  const cs = new ChangeSet(view, ctx);
  if (!t) return cs.ok('TRADE_ABORT', { state: 'none' });
  if (t.state !== 'prep') return cs.ok('TRADE_ABORT', { state: t.state });
  const trades = { ...(view.character.trades ?? {}), [cmd.tradeId]: { ...t, state: 'void' as const } };
  cs.patchCharacter({ gold: view.character.gold + t.give.gold, escrowGold: Math.max(0, (view.character.escrowGold ?? 0) - t.give.gold), trades });
  cs.emit({ type: 'trade.void', tradeId: cmd.tradeId });
  return cs.ok('TRADE_ABORT', { state: 'void' });
};

/** Dọn mục `done`/`void` quá 7 ngày và giữ tối đa 20 mục (bỏ mục cũ nhất đã đóng). */
function pruneTrades(trades: Record<string, TradeRecord>, now: number): Record<string, TradeRecord> {
  for (const [id, t] of Object.entries(trades)) if (t.state !== 'prep' && now - t.at > TRADE_KEEP_MS) delete trades[id];
  const ids = Object.keys(trades);
  const closed = ids.filter((id) => trades[id]!.state !== 'prep').sort((a, b) => trades[a]!.at - trades[b]!.at);
  for (let i = 0; ids.length - i > TRADE_KEEP_MAX - 1 && i < closed.length; i++) delete trades[closed[i]!];
  return trades;
}
