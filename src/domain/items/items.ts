// Sinh & định giá trang bị (Input 12.2–12.3, 15.5, 17.2). Hàm thuần, ngẫu nhiên qua Rng truyền vào.
//   Chỉ số cơ bản = (base + perLevel × (cấp − 1)) × hệ số độ hiếm × dao động nhỏ
//   Thuộc tính phụ: số lượng theo độ hiếm (0–4), chỉ chọn thuộc tính hữu ích cho ô + nghề.
//   Giá mua = giá nền(ô, cấp) × hệ số độ hiếm × (1,15 nếu thuộc bộ), làm tròn số nguyên gần nhất.
import {
  templateClasses,
  type ClassId,
  type Content,
  type CraftVariantId,
  type ItemStatId,
  type ItemTemplate,
  type RarityId,
  type SlotId,
} from '@/content';
import type { Rng } from '@/core/rng';
import type { ItemRecord, ItemSource, StatLine } from '../records';

/** Thuộc tính đầy đủ của một món chưa thuộc ai (đề nghị cửa hàng, kết quả loot/craft). */
export interface ItemSpec {
  templateId: string;
  slot: SlotId;
  level: number;
  rarity: RarityId;
  setId: string | null;
  stats: StatLine[];
  affixes: StatLine[];
  /** Tên phiên bản quà mốc (vd "Mầm Sáng"). */
  title?: string;
}

export const EQUIP_SLOTS: readonly SlotId[] = [
  'helmet',
  'armor',
  'belt',
  'pants',
  'gloves',
  'boots',
  'weapon',
  'shield',
  'ring',
  'ring2',
  'necklace',
  'cloak',
];

export const statAt = (s: { base: number; perLevel: number }, level: number) => s.base + s.perLevel * (level - 1);
export const roundTo = (v: number, decimals: number) => {
  const f = 10 ** decimals;
  return Math.max(1 / f, Math.round(v * f) / f);
};

export function rarityDef(content: Content, rarity: RarityId) {
  const r = content.rarityById.get(rarity);
  if (!r) throw new Error(`Độ hiếm lạ: ${rarity}`);
  return r;
}

export const rarityTier = (content: Content, rarity: RarityId) => rarityDef(content, rarity).tier;

export function getTemplate(content: Content, templateId: string): ItemTemplate {
  const t = content.itemTemplates.get(templateId);
  if (!t) throw new Error(`Mẫu đồ lạ: ${templateId}`);
  return t;
}

/** Nghề dùng được mẫu này. */
export const classesFor = (content: Content, t: ItemTemplate): ClassId[] => templateClasses(t, content.classes);
export const usableByClass = (content: Content, t: ItemTemplate, classId: ClassId) =>
  classesFor(content, t).includes(classId);

/** Thuộc tính phụ hợp lệ: theo ô; nếu biết người dùng thì bỏ thuộc tính vô dụng với nghề đó. */
export function affixPool(content: Content, t: ItemTemplate, forClass: ClassId | null): ItemStatId[] {
  const pool = content.itemization.slotAffixPool[t.slot] ?? [];
  const classes = forClass ? [forClass] : classesFor(content, t);
  // Không biết người dùng: chỉ giữ thuộc tính hữu ích cho MỌI nghề dùng được món (Input 12.3).
  return pool.filter((s) => classes.every((c) => content.itemization.classStats[c].includes(s)));
}

export function baseStatDefs(content: Content, t: ItemTemplate) {
  const it = content.itemization;
  const defs = t.weaponType ? it.weaponStats[t.weaponType] : it.slotStats[t.slot];
  if (!defs) throw new Error(`Thiếu ngân sách chỉ số cho ${t.id}`);
  return defs;
}

/** Chỉ số cơ bản. rng = null → giá trị danh nghĩa (craft: "công thức xác định thuộc tính"). */
export function baseStatLines(content: Content, t: ItemTemplate, level: number, rarity: RarityId, rng: Rng | null): StatLine[] {
  const mult = rarityDef(content, rarity).statMultiplier;
  const [lo, hi] = content.itemization.baseVariance;
  return baseStatDefs(content, t).map((d) => {
    const v = rng ? lo + rng.next() * (hi - lo) : 1;
    return { stat: d.stat, value: Math.max(1, Math.round(statAt(d, level) * mult * v)) };
  });
}

function affixValue(content: Content, stat: ItemStatId, level: number, roll: number): number {
  const a = content.itemization.affixes[stat];
  return roundTo(statAt(a, level) * roll, a.decimals);
}

export function rollAffixes(
  content: Content,
  t: ItemTemplate,
  level: number,
  rarity: RarityId,
  forClass: ClassId | null,
  rng: Rng,
): StatLine[] {
  const count = rarityDef(content, rarity).affixCount;
  const pool = rng.shuffle([...affixPool(content, t, forClass)]);
  const [lo, hi] = content.itemization.affixVariance;
  return pool.slice(0, count).map((stat) => ({ stat, value: affixValue(content, stat, level, lo + rng.next() * (hi - lo)) }));
}

/** Thuộc tính phụ cố định theo biến thể Tấn công / Chống chịu / Năng lượng (Input 16.7). */
export function variantAffixes(
  content: Content,
  t: ItemTemplate,
  level: number,
  rarity: RarityId,
  forClass: ClassId,
  variant: CraftVariantId,
): StatLine[] {
  const count = rarityDef(content, rarity).affixCount;
  const pool = affixPool(content, t, forClass);
  const order = [...content.itemization.craftVariants[variant].affixes, ...pool];
  const picked: ItemStatId[] = [];
  for (const s of order) if (pool.includes(s) && !picked.includes(s)) picked.push(s);
  return picked.slice(0, count).map((stat) => ({ stat, value: affixValue(content, stat, level, 1) }));
}

export interface RollInput {
  template: ItemTemplate;
  level: number;
  rarity: RarityId;
  forClass: ClassId | null;
}

export function rollItemSpec(content: Content, rng: Rng, input: RollInput): ItemSpec {
  const { template: t, rarity } = input;
  const level = Math.max(t.minLevel, Math.min(t.maxLevel, input.level));
  const forClass = input.forClass && usableByClass(content, t, input.forClass) ? input.forClass : null;
  return {
    templateId: t.id,
    slot: t.slot,
    level,
    rarity,
    setId: t.setId,
    stats: baseStatLines(content, t, level, rarity, rng),
    affixes: rollAffixes(content, t, level, rarity, forClass, rng),
  };
}

export function craftItemSpec(
  content: Content,
  input: { template: ItemTemplate; level: number; rarity: RarityId; forClass: ClassId; variant: CraftVariantId },
): ItemSpec {
  const { template: t, level, rarity } = input;
  return {
    templateId: t.id,
    slot: t.slot,
    level,
    rarity,
    setId: t.setId,
    stats: baseStatLines(content, t, level, rarity, null),
    affixes: variantAffixes(content, t, level, rarity, input.forClass, input.variant),
  };
}

export interface PickInput {
  level: number;
  /** Chỉ lấy mẫu nghề này dùng được; null = mọi nghề. */
  classId: ClassId | null;
  /** true = chỉ lấy mẫu nghề `excludeClass` KHÔNG dùng được (hàng nghề khác ở cửa hàng). */
  excludeClass?: ClassId;
  slot?: SlotId;
  /** Chỉ lấy vũ khí đúng loại này (bảo đảm Huyền thoại: đúng ô vũ khí đang cầm). */
  weaponType?: string;
}

/** Chọn mẫu đồ rơi/bán: chọn ô đều nhau trước (tránh vũ khí lấn át vì có nhiều loại), rồi chọn mẫu trong ô. */
export function pickTemplate(content: Content, rng: Rng, q: PickInput): ItemTemplate | null {
  const ok = (t: ItemTemplate) =>
    !t.craftOnly &&
    (!t.cls2Only || q.classId === 'assassin') &&
    (!t.cls3Only || q.classId === 'alchemist') &&
    (!t.cls4Only || q.classId === 'beastmaster') &&
    !t.questOnly &&
    !t.quest &&
    t.minLevel <= q.level &&
    q.level <= t.maxLevel &&
    (!q.weaponType || t.weaponType === q.weaponType) &&
    (q.classId === null || usableByClass(content, t, q.classId)) &&
    (!q.excludeClass || !usableByClass(content, t, q.excludeClass));
  const candidates = content.itemTemplateList.filter(ok);
  if (candidates.length === 0) return null;
  const slots = q.slot ? [q.slot] : [...new Set(candidates.map((t) => t.slot))];
  const slot = rng.pick(slots);
  const inSlot = candidates.filter((t) => t.slot === slot);
  return inSlot.length ? rng.pick(inSlot) : null;
}

export interface NewItemMeta {
  id: string;
  charId: string;
  source: ItemSource;
  now: number;
  paidPrice?: number | null;
}

export function makeItemRecord(spec: ItemSpec, meta: NewItemMeta): ItemRecord {
  return {
    id: meta.id,
    charId: meta.charId,
    templateId: spec.templateId,
    level: spec.level,
    rarity: spec.rarity,
    slot: spec.slot,
    setId: spec.setId,
    ...(spec.title ? { title: spec.title } : {}),
    stats: spec.stats.map((s) => ({ ...s })),
    affixes: spec.affixes.map((s) => ({ ...s })),
    source: meta.source,
    paidPrice: meta.paidPrice ?? null,
    locked: false,
    favorite: false,
    junk: false,
    isNew: true,
    state: 'OWNED',
    acquiredAt: meta.now,
  };
}

// ───────────────────────── Giá ─────────────────────────

export function basePrice(content: Content, slot: SlotId, level: number): number {
  const p = content.itemization.price;
  return (p.base + p.perLevel * (level - 1)) * (p.slotFactor[slot] ?? 1);
}

/** Giá mua tham chiếu (Input 15.5). */
export function buyPrice(content: Content, x: { slot: SlotId; level: number; rarity: RarityId; setId: string | null }): number {
  const p = content.itemization.price;
  return Math.round(basePrice(content, x.slot, x.level) * rarityDef(content, x.rarity).priceMultiplier * (x.setId ? p.setMultiplier : 1));
}

/** Giá bán = floor(20% giá tham chiếu); món mua ở shop không quá 20% giá thực trả (Input 17.2). */
export function sellPrice(content: Content, item: Pick<ItemRecord, 'slot' | 'level' | 'rarity' | 'setId' | 'paidPrice'>): number {
  const rate = content.itemization.price.sellRate;
  const ref = Math.floor(rate * buyPrice(content, item));
  return item.paidPrice === null ? ref : Math.min(ref, Math.floor(rate * item.paidPrice));
}

// ───────────────────────── Vật phẩm nhiệm vụ (US-M4X-15, PD-426) ─────────────────────────

/** Lý do chặn — icon ổ khóa + chữ ngắn (trẻ chưa đọc: icon trước; UI đọc to câu này). */
export const QUEST_ITEM_REASON = '🔒 Vật nhiệm vụ';

/** Món mang cờ `quest` ở content (mẫu trang bị hoặc vật phẩm dùng): không bán / vứt / dùng / tự bán / rơi ngẫu nhiên. */
export function isQuestItem(content: Content, item: { templateId: string }): boolean {
  return content.itemTemplates.get(item.templateId)?.quest === true;
}

// ───────────────────────── Hiển thị / so sánh ─────────────────────────

export function itemName(content: Content, item: { templateId: string; title?: string }): string {
  const name = content.itemTemplates.get(item.templateId)?.name ?? item.templateId;
  return item.title ? `${name} · ${item.title}` : name;
}

/** Tổng chỉ số (cơ bản + phụ) theo từng thuộc tính. */
export function totalStats(item: { stats: readonly StatLine[]; affixes: readonly StatLine[] }): Map<string, number> {
  const m = new Map<string, number>();
  for (const s of [...item.stats, ...item.affixes]) m.set(s.stat, (m.get(s.stat) ?? 0) + s.value);
  return m;
}

export function isTwoHanded(content: Content, templateId: string | undefined): boolean {
  if (!templateId) return false;
  const t = content.itemTemplates.get(templateId);
  return !!t?.weaponType && content.weaponTypes.get(t.weaponType)?.hands === 2;
}
