// Đồ rơi 2 bước (Input 13.2): (1) có trang bị không? (2) độ hiếm có điều kiện. Vàng/vật phẩm dùng/nguyên liệu
// dùng lượt tính riêng (nhánh RNG riêng) — không bị một món trang bị thay thế.
import type { ClassId, Content, LootSourceKind, RarityId, RarityWeights } from '@/content';
import type { Rng } from '@/core/rng';
import { PAGE_KEY } from '../character/skillBooks';
import { useKey } from '../inventory/keys';
import { pickTemplate, rollItemSpec, usableByClass, type ItemSpec } from '../items/items';

/** Chọn độ hiếm theo bảng trọng số (thứ tự tier). */
export function rollRarity(content: Content, rng: Rng, weights: Partial<RarityWeights>): RarityId {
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
  /** Bảo đảm Huyền thoại (chỉ boss, cờ `lootLive` bật): bộ đếm SAU lần hạ này, ngưỡng N, có phải món bảo đảm không. */
  pity?: { count: number; need: number; guaranteed: boolean };
}

/** Ngữ cảnh bảng mới (cờ `lootLive`): mức ⭐ (id QuestDifficulty), boss lần đầu, bộ đếm bảo đảm hiện có, loại vũ khí đang cầm. */
export interface LiveLootInput {
  difficulty?: string;
  first?: boolean;
  pityCount?: number;
  weaponType?: string | null;
  /** Số trang sách quái đã rơi trong màn này (trần `live.page.maxPerRun`). */
  pagesThisRun?: number;
}

const isTop = (r: RarityId) => r === 'legendary' || r === 'mythic';

export function rollLoot(
  content: Content,
  rng: Rng,
  input: { kind: LootSourceKind; level: number; classId: ClassId; live?: LiveLootInput },
): LootRoll {
  const src = content.loot.sources[input.kind];
  const eqRng = rng.fork('equip');
  const useRng = rng.fork('consumable');
  const out: LootRoll = { equipment: [], stacks: {} };

  const live = content.loot.lootLive ? content.loot.live : undefined;
  const mine = live && input.kind === 'enemy' ? live.enemy : src; // US-093-8: quái thường theo bảng mới khi cờ bật
  if (live && (input.kind === 'elite' || input.kind === 'boss')) {
    const diff = input.live?.difficulty && live.pity[input.live.difficulty] ? input.live.difficulty : 'medium';
    const tier = input.kind === 'elite' ? live.elite[diff]! : (input.live?.first ? live.bossFirst[diff]! : live.bossRepeat[diff]!);
    const lrng = rng.fork('live-equip');
    const n = tier.min + (lrng.chance(tier.bonusChance) ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const w = i === 0 && tier.first ? tier.first : tier.w;
      out.equipment.push(rollEquipment(content, lrng, { level: input.level, rarity: rollRarity(content, lrng, w), classId: input.classId, forceClass: input.kind === 'boss' && i === 0 }));
    }
    if (input.kind === 'boss') {
      const need = live.pity[diff]!;
      const count = (input.live?.pityCount ?? 0) + 1;
      if (out.equipment.some((e) => isTop(e.rarity))) out.pity = { count: 0, need, guaranteed: false };
      else if (count >= need) {
        out.equipment[0] = rollPityPiece(content, rng.fork('live-pity'), input.level, input.classId, input.live?.weaponType ?? null);
        out.pity = { count: 0, need, guaranteed: true };
      } else out.pity = { count, need, guaranteed: false };
    }
  }

  const drops = out.equipment.length > 0 ? 0 : input.kind === 'boss' ? 1 + (eqRng.chance(content.loot.boss.bonusEquipChance) ? 1 : 0) : eqRng.chance(mine.equipChance) ? 1 : 0;
  for (let i = 0; i < drops; i++) {
    const rarity = rollRarity(content, eqRng, src.rarityWeights);
    // Boss: món bảo đảm luôn hợp nghề.
    out.equipment.push(rollEquipment(content, eqRng, { level: input.level, rarity, classId: input.classId, forceClass: input.kind === 'boss' && i === 0 }));
  }
  if (useRng.chance(mine.consumableChance)) {
    const list = content.loot.consumableDrops;
    const pick = list[useRng.weightedIndex(list.map((d) => d.weight))]!;
    out.stacks[useKey(pick.id)] = (out.stacks[useKey(pick.id)] ?? 0) + 1;
  }
  // Trang sách từ quái (US-093-8): nhánh RNG riêng 'page', không chen vào equip / consumable / live-*.
  if (live) {
    const pg = live.page;
    const pageRng = rng.fork('page');
    const room = (input.live?.pagesThisRun ?? 0) < pg.maxPerRun;
    const n = input.kind === 'boss' ? (input.live?.first ? pg.bossFirst : pageRng.chance(pg.bossRepeat) ? 1 : 0) : input.kind === 'elite' || input.kind === 'enemy' ? (room && pageRng.chance(pg[input.kind]) ? 1 : 0) : 0;
    if (n > 0) out.stacks[PAGE_KEY] = (out.stacks[PAGE_KEY] ?? 0) + n;
  }
  return out;
}

/** Món bảo đảm: Huyền thoại, hợp nghề, đúng loại vũ khí đang cầm (chưa cầm → vũ khí đầu tiên của nghề; không có mẫu → hợp nghề bất kỳ). */
function rollPityPiece(content: Content, rng: Rng, level: number, classId: ClassId, held: string | null): ItemSpec {
  const wt = held ?? content.classes.get(classId)?.weapons[0];
  const t = (wt ? pickTemplate(content, rng, { level, classId, slot: 'weapon', weaponType: wt }) : null) ?? pickTemplate(content, rng, { level, classId });
  if (!t) throw new Error(`Không có mẫu đồ cấp ${level}`);
  return rollItemSpec(content, rng, { template: t, level, rarity: 'legendary', forClass: classId });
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
