// Đổi đồ bằng vàng giữa các bé (PD-477, TRD-01): luật thuần, dùng chung cho lệnh `trade.*` (domain) và điều phối ở host (party).
//   Luật mới (PD-478, Harry 28/12): mỗi bên đặt tối đa 20 món + vàng tự do (0..999 999); hai bên cùng xác nhận. Bậc giá cũ (PD-477)
//   chỉ còn cho UI cũ (src/ui/trade.tsx) tới khi SOC-6 làm lại; lệnh/engine không còn kiểm.
//   Dạng dây (ItemWire) không tin: bên nhận kiểm lại với content (mẫu, độ hiếm, cấp, khoảng chỉ số quay).
import type { Content, ItemTemplate } from '@/content';
import { baseStatDefs, buyPrice, isQuestItem, rarityTier, roundTo, statAt } from '../items/items';
import type { CharacterRecord, ItemRecord, StatLine, TradeItemWire } from '../records';

/** Số món tối đa MỖI BÊN trong một giao dịch (PD-478: 20 ô). */
export const TRADE_MAX_ITEMS = 20;
/** Vàng tối đa mỗi bên. */
export const TRADE_MAX_GOLD = 999_999;
/** Sức chứa balo tính theo món (không tính pet): bên NHẬN món phải còn chỗ, nếu không giao dịch bị từ chối `BAG_FULL` (TRD-02). TẠM, chờ PO chốt số. */
export const BAG_CAPACITY = 200;
/** Số món đang nằm trong balo (OWNED, không pet). */
export function bagCount(items: Iterable<Pick<ItemRecord, 'state' | 'slot'>>): number {
  let n = 0;
  for (const it of items) if (it.state === 'OWNED' && it.slot !== 'pet') n++;
  return n;
}
/** Còn chỗ cho `incoming` món nữa không (đã trừ `leaving` món sắp đưa đi). */
export function bagHasRoom(items: Iterable<Pick<ItemRecord, 'state' | 'slot'>>, incoming: number, leaving = 0): boolean {
  return incoming <= leaving || bagCount(items) - leaving + incoming <= BAG_CAPACITY;
}
/** Giao dịch `prep` quá hạn này thì tự huỷ (INTERNET-PLAY §4.4: 24 giờ). */
export const TRADE_PREP_TTL_MS = 24 * 3_600_000;
/** Mục `done`/`void` quá hạn này thì dọn; giữ tối đa số mục này. */
export const TRADE_KEEP_MS = 7 * 24 * 3_600_000;
export const TRADE_KEEP_MAX = 20;
/** Bậc giá theo tỉ lệ giá mua ở shop (TRD-01 M-9). */
export const TRADE_TIER_RATES = [0.2, 0.6, 1] as const;

const EPS = 1e-9;

/** Món đang GIỮ trong giao dịch `prep`: ẩn khỏi bán / mặc / tự bán / đổi khác. */
export function heldItemIds(character: Pick<CharacterRecord, 'trades'>): Set<string> {
  const out = new Set<string>();
  for (const t of Object.values(character.trades ?? {})) if (t.state === 'prep') for (const id of t.give.itemIds) out.add(id);
  return out;
}

/** @deprecated chỉ UI cũ còn dùng (SOC-6 gỡ); luật PD-478 không còn bậc giá. Ba bậc giá (vàng) cho một món: 20% / 60% / 100% giá mua shop, làm tròn lên bội 5, tối thiểu 5, tăng dần (trùng thì gộp). */
export function tradePriceTiers(content: Content, x: { slot: ItemRecord['slot']; level: number; rarity: ItemRecord['rarity']; setId: string | null }): number[] {
  const ref = buyPrice(content, x);
  const tiers = TRADE_TIER_RATES.map((r) => Math.max(5, Math.ceil((ref * r - EPS) / 5) * 5));
  return [...new Set(tiers)];
}

/** @deprecated chỉ UI cũ (SOC-6 gỡ). "Hiếm trở lên" (độ hiếm ≥ rare trong content) mà giá < bậc 100% → UI hiện ⚠ và bắt giữ nút (TRD-01 M-11). */
export function tradeNeedsWarn(content: Content, x: { slot: ItemRecord['slot']; level: number; rarity: ItemRecord['rarity']; setId: string | null }, gold: number): boolean {
  const rare = content.rarityById.get('rare');
  if (!rare || rarityTier(content, x.rarity) < rare.tier) return false;
  const tiers = tradePriceTiers(content, x);
  return gold < tiers[tiers.length - 1]!;
}

export function itemToWire(item: Pick<ItemRecord, 'templateId' | 'rarity' | 'level' | 'stats' | 'affixes' | 'sparkle'>): TradeItemWire {
  return {
    id: item.templateId,
    rarity: item.rarity,
    lv: item.level,
    lines: [...item.stats, ...item.affixes].map((l) => ({ s: l.stat, v: l.value })),
    ...(item.sparkle ? { star: 1 } : {}),
  };
}

export interface WireItemSpec {
  template: ItemTemplate;
  slot: ItemRecord['slot'];
  level: number;
  rarity: ItemRecord['rarity'];
  setId: string | null;
  stats: StatLine[];
  affixes: StatLine[];
  sparkle: boolean;
}

/** Kiểm đồ trên dây (zero-trust). Trả bản ghi nội dung hoặc lý do (chuỗi mã) nếu sai. */
export function checkItemWire(content: Content, w: TradeItemWire): { ok: true; spec: WireItemSpec } | { ok: false; code: string } {
  const t = content.itemTemplates.get(w.id);
  if (!t) return { ok: false, code: 'WIRE_TEMPLATE' };
  if (t.slot === 'pet' || t.quest || t.questOnly) return { ok: false, code: 'WIRE_NOT_TRADABLE' };
  const rar = content.rarityById.get(w.rarity as ItemRecord['rarity']);
  if (!rar) return { ok: false, code: 'WIRE_RARITY' };
  if (!Number.isInteger(w.lv) || w.lv < t.minLevel || w.lv > t.maxLevel || w.lv > content.progression.maxLevel) return { ok: false, code: 'WIRE_LEVEL' };
  const defs = baseStatDefs(content, t);
  if (w.lines.length < defs.length || w.lines.length > defs.length + rar.affixCount) return { ok: false, code: 'WIRE_LINES' };
  const it = content.itemization;
  const [blo, bhi] = it.baseVariance;
  const stats: StatLine[] = [];
  for (let i = 0; i < defs.length; i++) {
    const d = defs[i]!;
    const l = w.lines[i]!;
    const a = statAt(d, w.lv) * rar.statMultiplier;
    const lo = Math.max(1, Math.round(a * blo));
    const hi = Math.max(1, Math.round(a * bhi));
    if (l.s !== d.stat || !Number.isFinite(l.v) || l.v < lo - EPS || l.v > hi + EPS) return { ok: false, code: 'WIRE_STAT' };
    stats.push({ stat: l.s, value: l.v });
  }
  const pool = new Set<string>(it.slotAffixPool[t.slot] ?? []);
  const [alo, ahi] = it.affixVariance;
  const seen = new Set<string>();
  const affixes: StatLine[] = [];
  for (const l of w.lines.slice(defs.length)) {
    const a = it.affixes[l.s as keyof typeof it.affixes];
    if (!a || !pool.has(l.s) || seen.has(l.s)) return { ok: false, code: 'WIRE_AFFIX' };
    seen.add(l.s);
    const lo = roundTo(statAt(a, w.lv) * alo, a.decimals);
    const hi = roundTo(statAt(a, w.lv) * ahi, a.decimals);
    if (!Number.isFinite(l.v) || l.v < lo - EPS || l.v > hi + EPS) return { ok: false, code: 'WIRE_STAT' };
    affixes.push({ stat: l.s, value: l.v });
  }
  return { ok: true, spec: { template: t, slot: t.slot, level: w.lv, rarity: rar.id, setId: t.setId, stats, affixes, sparkle: (w.star ?? 0) > 0 } };
}

/** Món của mình có đổi được không (không mặc, không khoá ⭐, không đang giữ, không nhiệm vụ, không pet). Trả mã lỗi hoặc null. */
export function whyNotTradable(content: Content, character: Pick<CharacterRecord, 'id' | 'equipment' | 'trades'>, item: Readonly<ItemRecord> | undefined): string | null {
  if (!item || item.state !== 'OWNED' || item.charId !== character.id) return 'NOT_OWNED';
  if (Object.values(character.equipment).includes(item.id)) return 'EQUIPPED';
  if (item.locked) return 'LOCKED';
  if (item.slot === 'pet') return 'FORBIDDEN';
  if (isQuestItem(content, item)) return 'QUEST_ITEM';
  if (heldItemIds(character).has(item.id)) return 'HELD';
  return null;
}
