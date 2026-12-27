// Mặc/tháo đồ theo 11 ô + quy tắc tay (DECISIONS), và modifier chỉ số từ trang bị + hiệu ứng bộ
// cho finalStats (Input 4.2, 12.4). Mỗi nguồn ("item:<id>", "set:<id>:<mốc>") chỉ tính một lần.
import type { ClassId, Content, EquipmentSetDef, SetEffect, SlotId, StatId } from '@/content';
import { achievementMods } from '../character/collection';
import { unlockedSet } from '../character/skills';
import { kitClassDef } from '../character/classKit';
import { finalStats, type StatModifier, type Stats } from '../character/stats';
import type { CharacterRecord, ItemRecord } from '../records';
import { isTwoHanded, rarityTier, totalStats, usableByClass } from './items';
import { heldItemIds } from '../trade/trade';

type ItemLookup = { get(id: string): Readonly<ItemRecord> | undefined };

/** Món đang mặc theo ô (bỏ qua id hỏng). */
export function equippedItems(character: Pick<CharacterRecord, 'equipment'>, items: ItemLookup): Map<SlotId, Readonly<ItemRecord>> {
  const out = new Map<SlotId, Readonly<ItemRecord>>();
  for (const [slot, id] of Object.entries(character.equipment) as [SlotId, string][]) {
    const it = items.get(id);
    if (it && it.state === 'OWNED') out.set(slot, it);
  }
  return out;
}

export function equippedIds(character: Pick<CharacterRecord, 'equipment'>): Set<string> {
  return new Set(Object.values(character.equipment).filter((x): x is string => !!x));
}

/** Ô khiên bị khóa khi đang cầm vũ khí 2 tay. */
export function shieldLocked(content: Content, character: Pick<CharacterRecord, 'equipment'>, items: ItemLookup): boolean {
  const w = character.equipment.weapon;
  return !!w && isTwoHanded(content, items.get(w)?.templateId);
}

export type EquipError = 'NOT_FOUND' | 'NOT_OWNED' | 'LEVEL_TOO_LOW' | 'WRONG_CLASS' | 'SHIELD_LOCKED' | 'NOT_EQUIPPABLE';

export function canEquip(
  content: Content,
  character: Pick<CharacterRecord, 'id' | 'level' | 'classId' | 'equipment'> & Partial<Pick<CharacterRecord, 'trades'>>,
  items: ItemLookup,
  item: Readonly<ItemRecord> | undefined,
): EquipError | null {
  if (!item) return 'NOT_FOUND';
  if (item.charId !== character.id || item.state !== 'OWNED') return 'NOT_OWNED';
  if (heldItemIds(character).has(item.id)) return 'NOT_OWNED'; // đang giữ cho giao dịch đổi đồ
  const t = content.itemTemplates.get(item.templateId);
  if (!t || t.slot === 'pet') return 'NOT_EQUIPPABLE';
  if (item.level > character.level) return 'LEVEL_TOO_LOW';
  if (!usableByClass(content, t, character.classId)) return 'WRONG_CLASS';
  if (t.slot === 'shield' && shieldLocked(content, character, items)) return 'SHIELD_LOCKED';
  return null;
}

/**
 * Trang bị mới sau khi mặc `item` (đã qua canEquip). Vũ khí 2 tay → khiên tự cất về balo.
 * Trả về bản đồ ô mới + danh sách món bị tháo.
 */
export function equipResult(
  content: Content,
  character: Pick<CharacterRecord, 'equipment'>,
  item: Readonly<ItemRecord>,
): { equipment: CharacterRecord['equipment']; unequipped: string[] } {
  const equipment = { ...character.equipment };
  const unequipped: string[] = [];
  const prev = equipment[item.slot];
  if (prev && prev !== item.id) unequipped.push(prev);
  equipment[item.slot] = item.id;
  if (item.slot === 'weapon' && isTwoHanded(content, item.templateId) && equipment.shield) {
    unequipped.push(equipment.shield);
    delete equipment.shield;
  }
  return { equipment, unequipped };
}

// ───────────────────────── Chỉ số từ trang bị & bộ ─────────────────────────

export interface SetStatus {
  setId: string;
  name: string;
  pieces: number;
  /** Các mốc đã đạt (2/4/6). */
  active: number[];
  /** Hệ số nội suy theo độ hiếm trung bình (×1,0–1,4); cờ SET_TIER_LIVE: hệ số theo màu bộ. */
  multiplier: number;
  /** Cờ SET_TIER_LIVE: màu bộ (độ hiếm cố định) và mốc kế tiếp (null = đã đủ). */
  color?: string;
  next?: number | null;
}

/** IN-45: app thật bật bảng mốc theo màu bộ ở một chỗ này. Bot, golden, balance.test không bật (mặc định tham số = false). */
export const SET_TIER_LIVE = true;

type SetBonusRow = { pieces: number; text: string; effects: SetEffect[] };

/** Bảng mốc hiệu lực của bộ: cờ tắt / bộ chưa có màu → sets.json cũ; bật → bảng theo màu (mốc đủ ô đạt được) + hiệu ứng đặc biệt có sẵn của bộ nghề. */
export function setBonusTable(content: Content, set: EquipmentSetDef, setTier: boolean): { bonuses: SetBonusRow[]; color: string | null; scale: number | null; colorName: string | null } {
  const color = setTier ? content.setTiers.setColor[set.id] : undefined;
  const def = color ? content.setTiers.colors[color] : undefined;
  if (!color || !def) return { bonuses: set.bonuses, color: null, scale: null, colorName: null };
  const bonuses: SetBonusRow[] = def.tiers
    .filter((t) => t.pieces <= set.slots.length)
    .map((t) => ({
      pieces: t.pieces,
      text: set.bonuses.find((b) => b.pieces === t.pieces && b.effects.some((e) => 'special' in e))?.text ?? `Mốc ${t.pieces}`,
      effects: [...t.effects, ...set.bonuses.filter((b) => b.pieces === t.pieces).flatMap((b) => b.effects.filter((e) => 'special' in e))],
    }));
  return { bonuses, color, scale: def.scale, colorName: def.name };
}

export interface SpecialEffect {
  id: string;
  value: number;
  cooldownMs: number;
  source: string;
}

export interface EquipmentBonuses {
  mods: StatModifier[];
  /** Chỉ số phụ không thuộc 5 chỉ số chính: manaRegen (mana/giây), cdr, rangedDamage, skillCost (tỉ lệ). */
  extras: Record<string, number>;
  sets: SetStatus[];
  specials: SpecialEffect[];
}

const MAIN_FLAT: readonly string[] = ['hp', 'mana', 'atk', 'def'];

export function equipmentBonuses(content: Content, character: Pick<CharacterRecord, 'equipment'>, items: ItemLookup, setTier = false): EquipmentBonuses {
  const out: EquipmentBonuses = { mods: [], extras: {}, sets: [], specials: [] };
  const worn = equippedItems(character, items);
  const addExtra = (k: string, v: number) => (out.extras[k] = (out.extras[k] ?? 0) + v);

  for (const item of worn.values()) {
    const source = `item:${item.id}`;
    for (const [stat, value] of totalStats(item)) {
      if (MAIN_FLAT.includes(stat)) out.mods.push({ stat: stat as StatId, kind: 'flat', value, source });
      else if (stat === 'speed') out.mods.push({ stat: 'speed', kind: 'pct', value, source });
      else addExtra(stat, value);
    }
  }

  // Bộ: đếm theo ô (mỗi ô một lần), hệ số theo độ hiếm trung bình của các món bộ đang mặc.
  const [lo, hi] = content.itemization.setRarityScale;
  const maxTier = content.rarities.length - 1;
  for (const set of content.sets.values()) {
    const pieces = [...worn.entries()].filter(([slot, it]) => it.setId === set.id && set.slots.includes(slot)).map(([, it]) => it);
    if (pieces.length === 0) continue;
    const avgTier = pieces.reduce((a, it) => a + rarityTier(content, it.rarity), 0) / pieces.length;
    const table = setBonusTable(content, set, setTier);
    const multiplier = table.scale ?? lo + ((hi - lo) * avgTier) / Math.max(1, maxTier);
    const active = table.bonuses.filter((b) => pieces.length >= b.pieces).map((b) => b.pieces);
    const status: SetStatus = { setId: set.id, name: set.name, pieces: pieces.length, active, multiplier };
    if (table.color) {
      status.color = table.color;
      status.next = table.bonuses.find((b) => b.pieces > pieces.length)?.pieces ?? null;
    }
    out.sets.push(status);
    for (const b of table.bonuses) {
      if (pieces.length < b.pieces) continue;
      const source = `set:${set.id}:${b.pieces}`;
      for (const e of b.effects) applySetEffect(out, e, multiplier, source, addExtra);
    }
  }
  return out;
}

function applySetEffect(
  out: EquipmentBonuses,
  e: SetEffect,
  mult: number,
  source: string,
  addExtra: (k: string, v: number) => void,
) {
  if ('special' in e) {
    out.specials.push({ id: e.special, value: e.value * mult, cooldownMs: e.cooldownMs, source });
    return;
  }
  const value = e.value * mult;
  if (['hp', 'mana', 'atk', 'def', 'speed'].includes(e.stat)) out.mods.push({ stat: e.stat as StatId, kind: e.kind, value, source });
  else addExtra(e.stat, value);
}

/**
 * Phần trang bị mà mô phỏng chiến đấu dùng ngoài 5 chỉ số chính: chỉ số phụ (tỉ lệ thô, sim tự kẹp trần)
 * + hiệu ứng đặc biệt 6 món bộ nghề (periodic_shield / pierce / bonus_spell).
 */
export interface CombatGear {
  /** +% sát thương đạn của anh hùng (0,1 = +10%). */
  rangedDamage: number;
  /** % thay đổi mana kỹ năng (−0,1 = rẻ hơn 10%). */
  skillCost: number;
  /** % giảm hồi chiêu kỹ năng. */
  cdr: number;
  /** Mana hồi thêm mỗi giây. */
  manaRegen: number;
  specials: { id: string; value: number; cooldownMs: number }[];
}

export const NO_GEAR: CombatGear = { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] };

export function combatGear(b: Pick<EquipmentBonuses, 'extras' | 'specials'>): CombatGear {
  const x = (k: string) => b.extras[k] ?? 0;
  return {
    rangedDamage: x('rangedDamage'),
    skillCost: x('skillCost'),
    cdr: x('cdr'),
    manaRegen: x('manaRegen'),
    specials: b.specials.map((s) => ({ id: s.id, value: s.value, cooldownMs: s.cooldownMs })),
  };
}

/** Trang bị chiến đấu của nhân vật (đưa vào World qua `heroGear`). */
export function characterGear(content: Content, character: Pick<CharacterRecord, 'equipment'>, items: ItemLookup, setTier = false): CombatGear {
  return combatGear(equipmentBonuses(content, character, items, setTier));
}

/** Nội tại của các gói kỹ năng đã mở (theo cấp) — cộng dồn, mỗi gói một nguồn. */
export function passiveMods(content: Content, character: Pick<CharacterRecord, 'classId' | 'level'> & { flags?: CharacterRecord['flags'] }, classKit = false): StatModifier[] {
  // Cờ classKit: nội tại nghề nằm sẵn trong bảng classKit.json (chỉ số mới, hồi máu, chí mạng…) → bỏ nội tại gói cũ để khỏi cộng đôi.
  if (classKit) return [];
  const unlocked = unlockedSet(content, character.level, character.flags);
  return content.progression.passives
    .filter((p) => p.classId === character.classId && unlocked.has(p.unlock))
    .flatMap((p) => p.mods.map((m) => ({ stat: m.stat, kind: m.kind, value: m.value, source: `passive:${p.classId}:${p.unlock}` })));
}

/** Chỉ số cuối của nhân vật gồm trang bị + bộ (+ modifier tạm thời truyền thêm). */
export function characterStats(
  content: Content,
  character: Pick<CharacterRecord, 'classId' | 'level' | 'equipment'> & { flags?: CharacterRecord['flags']; cheatStats?: CharacterRecord['cheatStats']; classKit?: boolean; setTier?: boolean },
  items: ItemLookup,
  extraMods: readonly StatModifier[] = [],
): Stats {
  const classKit = !!character.classKit;
  const base = content.classes.get(character.classId)!;
  // Cờ classKit bật: chỉ số gốc / tăng / tốc chạy đọc bảng classKit.json; tắt → classes.json y hệt cũ.
  const cls = classKit ? kitClassDef(content, base) : base;
  // Chỉ số cộng thêm từ chế độ kiểm thử (cheat) — phẳng.
  const cheat: StatModifier[] = Object.entries(character.cheatStats ?? {}).map(([stat, value]) => ({ stat: stat as StatModifier['stat'], kind: 'flat', value: value ?? 0, source: 'cheat' }));
  // Cờ classKit bật: tốc chạy = tốc nền §1 (200/200/220), bỏ thưởng mốc cấp cũ của progression.json (không nhân chồng).
  const prog = classKit ? { ...content.progression, speedMilestones: [] } : content.progression;
  return finalStats(cls, prog, character.level, [...equipmentBonuses(content, character, items, !!character.setTier).mods, ...passiveMods(content, character, classKit), ...achievementMods(content, { flags: character.flags ?? {} }), ...cheat, ...extraMods]);
}

/** Thuộc tính liên quan nghề (dùng so sánh "có cải thiện không"). */
export const relevantStats = (content: Content, classId: ClassId): readonly string[] => content.itemization.classStats[classId];

/** Món `item` hơn món đang mặc ở ít nhất một chỉ số liên quan nghề. */
export function improvesOver(content: Content, classId: ClassId, item: Readonly<ItemRecord>, current: Readonly<ItemRecord>): boolean {
  const a = totalStats(item);
  const b = totalStats(current);
  return relevantStats(content, classId).some((s) => (a.get(s) ?? 0) > (b.get(s) ?? 0));
}

