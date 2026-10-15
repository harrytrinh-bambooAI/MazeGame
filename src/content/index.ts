// Nạp + kiểm dữ liệu nội dung. Domain nhận đối tượng Content qua tham số (dễ thay khi test).
import { z } from 'zod';
import classesJson from './data/classes.json';
import combatJson from './data/combat.json';
import enemiesJson from './data/enemies.json';
import forest01 from './data/levels/forest_01.json';
import skillsJson from './data/skills.json';
import metaJson from './data/meta.json';
import progressionJson from './data/progression.json';
import raritiesJson from './data/rarities.json';
import regionsJson from './data/regions.json';
import slotsJson from './data/slots.json';
import weaponTypesJson from './data/weaponTypes.json';
import itemsJson from './data/items.json';
import itemizationJson from './data/itemization.json';
import setsJson from './data/sets.json';
import materialsJson from './data/materials.json';
import consumablesJson from './data/consumables.json';
import lootJson from './data/loot.json';
import shopJson from './data/shop.json';
import recipesJson from './data/recipes.json';
import questsJson from './data/quests.json';
import { validateEconomy } from './validateEconomy';
import {
  ClassSchema,
  CombatSchema,
  EnemySchema,
  LevelSchema,
  SkillSchema,
  MetaSchema,
  ProgressionSchema,
  RaritySchema,
  RegionSchema,
  SlotSchema,
  WeaponTypeSchema,
  ItemTemplateSchema,
  ItemizationSchema,
  EquipmentSetSchema,
  MaterialSchema,
  ConsumableSchema,
  LootSchema,
  ShopSchema,
  RecipeSchema,
  QuestsSchema,
  type ItemTemplate,
  type Itemization,
  type EquipmentSetDef,
  type MaterialDef,
  type ConsumableDef,
  type LootConfig,
  type ShopConfig,
  type RecipeDef,
  type QuestsConfig,
  type ClassDef,
  type ClassId,
  type CombatDef,
  type EnemyDef,
  type LevelData,
  type SkillDef,
  type Progression,
  type RarityDef,
  type RarityId,
  type RegionDef,
  type SlotDef,
  type WeaponType,
  type WeaponTypeDef,
} from './schemas';

export * from './schemas';
export { templateClasses } from './validateEconomy';

export interface RawContent {
  meta: unknown;
  progression: unknown;
  classes: unknown;
  weaponTypes: unknown;
  slots: unknown;
  rarities: unknown;
  regions: unknown;
  combat: unknown;
  enemies: unknown;
  levels: unknown;
  skills: unknown;
  items: unknown;
  itemization: unknown;
  sets: unknown;
  materials: unknown;
  consumables: unknown;
  loot: unknown;
  shop: unknown;
  recipes: unknown;
  quests: unknown;
}

/** Bộ nguyên liệu của một vùng (Input 16.4). */
export interface RegionMaterials {
  shard: MaterialDef;
  core: MaterialDef;
  badge: MaterialDef;
}

export interface Content {
  contentVersion: number;
  progression: Progression;
  classes: ReadonlyMap<ClassId, ClassDef>;
  weaponTypes: ReadonlyMap<WeaponType, WeaponTypeDef>;
  slots: readonly SlotDef[];
  rarities: readonly RarityDef[];
  rarityById: ReadonlyMap<RarityId, RarityDef>;
  regions: readonly RegionDef[];
  regionById: ReadonlyMap<string, RegionDef>;
  combat: CombatDef;
  enemies: ReadonlyMap<string, EnemyDef>;
  levels: ReadonlyMap<string, LevelData>;
  skills: ReadonlyMap<string, SkillDef>;
  itemTemplates: ReadonlyMap<string, ItemTemplate>;
  itemTemplateList: readonly ItemTemplate[];
  itemization: Itemization;
  sets: ReadonlyMap<string, EquipmentSetDef>;
  materials: ReadonlyMap<string, MaterialDef>;
  materialsByRegion: ReadonlyMap<string, RegionMaterials>;
  consumables: ReadonlyMap<string, ConsumableDef>;
  loot: LootConfig;
  shop: ShopConfig;
  recipes: ReadonlyMap<string, RecipeDef>;
  quests: QuestsConfig;
}

export class ContentError extends Error {}

function parse<T>(name: string, schema: z.ZodType<T>, value: unknown): T {
  const r = schema.safeParse(value);
  if (!r.success) throw new ContentError(`Dữ liệu "${name}" không hợp lệ:\n${z.prettifyError(r.error)}`);
  return r.data;
}

const byId = <T extends { id: string }>(list: readonly T[], name: string): Map<T['id'], T> => {
  const m = new Map<T['id'], T>();
  for (const it of list) {
    if (m.has(it.id)) throw new ContentError(`"${name}": trùng id ${String(it.id)}`);
    m.set(it.id, it);
  }
  return m;
};

/** Kiểm schema + tham chiếu chéo. Ném ContentError nếu sai. */
export function buildContent(raw: RawContent): Content {
  const meta = parse('meta', MetaSchema, raw.meta);
  const progression = parse('progression', ProgressionSchema, raw.progression);
  const classesList = parse('classes', z.array(ClassSchema), raw.classes);
  const weaponList = parse('weaponTypes', z.array(WeaponTypeSchema), raw.weaponTypes);
  const slots = parse('slots', z.array(SlotSchema), raw.slots);
  const rarities = parse('rarities', z.array(RaritySchema), raw.rarities).sort((a, b) => a.tier - b.tier);
  const regions = parse('regions', z.array(RegionSchema), raw.regions).sort((a, b) => a.index - b.index);

  const combat = parse('combat', CombatSchema, raw.combat);
  const enemyList = parse('enemies', z.array(EnemySchema), raw.enemies);
  const classes = byId(classesList, 'classes');
  const enemies = byId(enemyList, 'enemies');
  const levelList = parse('levels', z.array(LevelSchema), raw.levels);
  const levels = byId(levelList, 'levels');
  const skillList = parse('skills', z.array(SkillSchema), raw.skills);
  const skillErrors: string[] = [];
  const skills = byId(skillList, 'skills');
  for (const sk of skillList) {
    if (!progression.skillUnlocks.some((u) => u.unlock === sk.unlock)) skillErrors.push(`Kỹ năng ${sk.id}: mốc mở ${sk.unlock} không có trong progression`);
  }
  const weaponTypes = byId(weaponList, 'weaponTypes');
  byId(slots, 'slots');
  const rarityById = byId(rarities, 'rarities');
  const regionById = byId(regions, 'regions');

  const errors: string[] = [...skillErrors];
  for (const c of classesList) {
    for (const w of c.weapons) if (!weaponTypes.has(w)) errors.push(`Nghề ${c.id}: vũ khí ${w} chưa khai báo`);
    if (!c.weapons.includes(c.starterWeapon)) errors.push(`Nghề ${c.id}: vũ khí khởi đầu không nằm trong danh sách`);
  }
  rarities.forEach((r, i) => {
    if (r.tier !== i) errors.push(`Độ hiếm ${r.id}: tier phải liên tiếp từ 0`);
    if (i > 0 && r.statMultiplier <= rarities[i - 1]!.statMultiplier) errors.push(`Độ hiếm ${r.id}: hệ số chỉ số phải tăng dần`);
  });
  let prevMax = 0;
  for (const r of regions) {
    if (!r.levelRange) continue;
    const [lo, hi] = r.levelRange;
    if (lo > hi) errors.push(`Vùng ${r.id}: khoảng cấp ngược`);
    if (lo <= prevMax) errors.push(`Vùng ${r.id}: khoảng cấp chồng lấn vùng trước (Input 7.1)`);
    if (hi > progression.maxLevel) errors.push(`Vùng ${r.id}: vượt cấp tối đa`);
    prevMax = hi;
  }
  for (const e of enemyList) {
    if (!regionById.has(e.regionId)) errors.push(`Quái ${e.id}: vùng ${e.regionId} không tồn tại`);
    if (e.attack.telegraphMs < combat.minTelegraphMs)
      errors.push(`Quái ${e.id}: báo trước ${e.attack.telegraphMs}ms < tối thiểu ${combat.minTelegraphMs}ms`);
    if (e.gold.min > e.gold.max) errors.push(`Quái ${e.id}: vàng min > max`);
  }
  for (const l of levelList) {
    const region = regionById.get(l.regionId);
    if (!region?.levelRange) errors.push(`Màn ${l.id}: vùng ${l.regionId} không có quái`);
    else if (l.level < region.levelRange[0] || l.level > region.levelRange[1])
      errors.push(`Màn ${l.id}: cấp ${l.level} ngoài khoảng vùng (MAP-01)`);
    const width = l.rows[0]!.length;
    if (l.rows.some((r) => r.length !== width)) errors.push(`Màn ${l.id}: các hàng không cùng độ dài`);
  }
  const itemTemplateList = parse('items', z.array(ItemTemplateSchema), raw.items);
  const itemTemplates = byId(itemTemplateList, 'items');
  const itemization = parse('itemization', ItemizationSchema, raw.itemization);
  const sets = byId(parse('sets', z.array(EquipmentSetSchema), raw.sets), 'sets');
  const materials = byId(parse('materials', z.array(MaterialSchema), raw.materials), 'materials');
  const consumables = byId(parse('consumables', z.array(ConsumableSchema), raw.consumables), 'consumables');
  const loot = parse('loot', LootSchema, raw.loot);
  const shop = parse('shop', ShopSchema, raw.shop);
  const recipes = byId(parse('recipes', z.array(RecipeSchema), raw.recipes), 'recipes');
  const quests = parse('quests', QuestsSchema, raw.quests);
  const materialsByRegion = new Map<string, RegionMaterials>();
  for (const r of regions) {
    if (!r.levelRange) continue;
    const of = (kind: MaterialDef['kind']) => [...materials.values()].filter((m) => m.regionId === r.id && m.kind === kind);
    const [shard, core, badge] = [of('shard'), of('core'), of('badge')];
    if (shard.length !== 1 || core.length !== 1 || badge.length !== 1)
      errors.push(`Vùng ${r.id}: cần đúng 1 mảnh, 1 lõi, 1 huy hiệu (Input 16.4)`);
    else materialsByRegion.set(r.id, { shard: shard[0]!, core: core[0]!, badge: badge[0]! });
  }
  errors.push(
    ...validateEconomy({
      progression,
      classes,
      weaponTypes,
      slots,
      rarities,
      regions,
      regionById,
      itemTemplateList,
      itemization,
      sets,
      materials,
      consumables,
      loot,
      shop,
      recipes,
      quests,
    }),
  );
  if (errors.length) throw new ContentError(errors.join('\n'));

  return {
    contentVersion: meta.contentVersion,
    progression,
    classes,
    weaponTypes,
    slots,
    rarities,
    rarityById,
    regions,
    regionById,
    combat,
    enemies,
    levels,
    skills,
    itemTemplates,
    itemTemplateList,
    itemization,
    sets,
    materials,
    materialsByRegion,
    consumables,
    loot,
    shop,
    recipes,
    quests,
  };
}

export const RAW_CONTENT: RawContent = {
  meta: metaJson,
  progression: progressionJson,
  classes: classesJson,
  weaponTypes: weaponTypesJson,
  slots: slotsJson,
  rarities: raritiesJson,
  regions: regionsJson,
  combat: combatJson,
  enemies: enemiesJson,
  levels: [forest01],
  skills: skillsJson,
  items: itemsJson,
  itemization: itemizationJson,
  sets: setsJson,
  materials: materialsJson,
  consumables: consumablesJson,
  loot: lootJson,
  shop: shopJson,
  recipes: recipesJson,
  quests: questsJson,
};

let cached: Content | undefined;
/** Nội dung mặc định của game (kiểm một lần, dùng lại). */
export function getContent(): Content {
  return (cached ??= buildContent(RAW_CONTENT));
}
