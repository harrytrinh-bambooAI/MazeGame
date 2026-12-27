// Đồ rơi 2 bước (Input 13.2): (1) có trang bị không? (2) độ hiếm có điều kiện. Vàng/vật phẩm dùng/nguyên liệu
// dùng lượt tính riêng (nhánh RNG riêng) — không bị một món trang bị thay thế.
import type { ClassId, Content, LootSourceKind, RarityId, RarityWeights } from '@/content';
import type { Rng } from '@/core/rng';
import { useKey } from '../inventory/keys';
import { pickTemplate, rollItemSpec, usableByClass, type ItemSpec } from '../items/items';

/** Chọn độ hiếm theo bảng trọng số (thứ tự tier). */
export function rollRarity(content: Content, rng: Rng, weights: RarityWeights): RarityId {
  const ids = content.rarities.map((r) => r.id);
  return ids[rng.weightedIndex(ids.map((id) => weights[id] ?? 0))]!;
}

/** Sinh một trang bị cho người nhận: `classBias` phần trăm là đồ hợp nghề, còn lại bất kỳ. */
export function rollEquipment(
  content: Content,
  rng: Rng,
  input: { level: number; rarity: RarityId; classId: ClassId; forceClass?: boolean },
): ItemSpec {
  const own = input.forceClass || rng.chance(content.loot.classBias);
  const t =
    pickTemplate(content, rng, { level: input.level, classId: own ? input.classId : null }) ??
    pickTemplate(content, rng, { level: input.level, classId: null });
  if (!t) throw new Error(`Không có mẫu đồ cấp ${input.level}`);
  const forClass = usableByClass(content, t, input.classId) ? input.classId : null;
  return rollItemSpec(content, rng, { template: t, level: input.level, rarity: input.rarity, forClass });
}

export interface LootRoll {
  equipment: ItemSpec[];
  /** key vật phẩm đếm → số lượng. */
  stacks: Record<string, number>;
}

export function rollLoot(content: Content, rng: Rng, input: { kind: LootSourceKind; level: number; classId: ClassId }): LootRoll {
  const src = content.loot.sources[input.kind];
  const eqRng = rng.fork('equip');
  const useRng = rng.fork('consumable');
  const out: LootRoll = { equipment: [], stacks: {} };

  const drops = input.kind === 'boss' ? 1 + (eqRng.chance(content.loot.boss.bonusEquipChance) ? 1 : 0) : eqRng.chance(src.equipChance) ? 1 : 0;
  for (let i = 0; i < drops; i++) {
    const rarity = rollRarity(content, eqRng, src.rarityWeights);
    // Boss: món bảo đảm luôn hợp nghề.
    out.equipment.push(rollEquipment(content, eqRng, { level: input.level, rarity, classId: input.classId, forceClass: input.kind === 'boss' && i === 0 }));
  }
  if (useRng.chance(src.consumableChance)) {
    const list = content.loot.consumableDrops;
    const pick = list[useRng.weightedIndex(list.map((d) => d.weight))]!;
    out.stacks[useKey(pick.id)] = (out.stacks[useKey(pick.id)] ?? 0) + 1;
  }
  return out;
}

/** Món bộ vùng (B10): chọn đều một ô của bộ có `regionId` = vùng; null nếu vùng chưa có bộ hoặc không có mẫu hợp cấp. */
export function rollRegionSetPiece(
  content: Content,
  rng: Rng,
  input: { regionId: string; level: number; rarity: RarityId; classId: ClassId },
): ItemSpec | null {
  const set = [...content.sets.values()].find((s) => s.regionId === input.regionId);
  if (!set) return null;
  // Món tay của bộ (id `set_<bộ>_<loại vũ khí>`, ô weapon/shield) rơi cùng nguồn với món bộ cùng cấp (SET-TIER-COLOR §1.4).
  const hands = content.itemTemplateList.filter((t) => t.setId === set.id && (t.slot === 'weapon' || t.slot === 'shield'));
  const templates = [...set.slots.map((slot) => content.itemTemplates.get(`set_${set.id}_${slot}`)), ...hands]
    .filter((t): t is NonNullable<typeof t> => !!t && t.minLevel <= input.level && input.level <= t.maxLevel && usableByClass(content, t, input.classId));
  if (templates.length === 0) return null;
  return rollItemSpec(content, rng, { template: rng.pick(templates), level: input.level, rarity: input.rarity, forClass: input.classId });
}
