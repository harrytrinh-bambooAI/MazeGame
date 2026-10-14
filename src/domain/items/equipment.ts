// Mặc/tháo đồ theo 11 ô + quy tắc tay (DECISIONS), và modifier chỉ số từ trang bị + hiệu ứng bộ
// cho finalStats (Input 4.2, 12.4). Mỗi nguồn ("item:<id>", "set:<id>:<mốc>") chỉ tính một lần.
import type { ClassId, Content, SetEffect, SlotId, StatId } from '@/content';
import { finalStats, type StatModifier, type Stats } from '../character/stats';
import type { CharacterRecord, ItemRecord } from '../records';
import { isTwoHanded, rarityTier, totalStats, usableByClass } from './items';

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
  character: Pick<CharacterRecord, 'id' | 'level' | 'classId' | 'equipment'>,
  items: ItemLookup,
  item: Readonly<ItemRecord> | undefined,
): EquipError | null {
  if (!item) return 'NOT_FOUND';
  if (item.charId !== character.id || item.state !== 'OWNED') return 'NOT_OWNED';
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
  /** Hệ số nội suy theo độ hiếm trung bình (×1,0–1,4). */
  multiplier: number;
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

export function equipmentBonuses(content: Content, character: Pick<CharacterRecord, 'equipment'>, items: ItemLookup): EquipmentBonuses {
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
    const multiplier = lo + ((hi - lo) * avgTier) / Math.max(1, maxTier);
    const active = set.bonuses.filter((b) => pieces.length >= b.pieces).map((b) => b.pieces);
    out.sets.push({ setId: set.id, name: set.name, pieces: pieces.length, active, multiplier });
    for (const b of set.bonuses) {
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

/** Chỉ số cuối của nhân vật gồm trang bị + bộ (+ modifier tạm thời truyền thêm). */
export function characterStats(
  content: Content,
  character: Pick<CharacterRecord, 'classId' | 'level' | 'equipment'>,
  items: ItemLookup,
  extraMods: readonly StatModifier[] = [],
): Stats {
  const cls = content.classes.get(character.classId)!;
  return finalStats(cls, content.progression, character.level, [...equipmentBonuses(content, character, items).mods, ...extraMods]);
}

/** Thuộc tính liên quan nghề (dùng so sánh "có cải thiện không"). */
export const relevantStats = (content: Content, classId: ClassId): readonly string[] => content.itemization.classStats[classId];

/** Món `item` hơn món đang mặc ở ít nhất một chỉ số liên quan nghề. */
export function improvesOver(content: Content, classId: ClassId, item: Readonly<ItemRecord>, current: Readonly<ItemRecord>): boolean {
  const a = totalStats(item);
  const b = totalStats(current);
  return relevantStats(content, classId).some((s) => (a.get(s) ?? 0) > (b.get(s) ?? 0));
}

