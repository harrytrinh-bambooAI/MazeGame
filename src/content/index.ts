// Nạp + kiểm dữ liệu nội dung. Domain nhận đối tượng Content qua tham số (dễ thay khi test).
import { z } from 'zod';
import classesJson from './data/classes.json';
import combatJson from './data/combat.json';
import enemiesJson from './data/enemies.json';
import forest01 from './data/levels/forest_01.json';
import skillsJson from './data/skills.json';
import classKitJson from './data/classKit.json';
import metaJson from './data/meta.json';
import progressionJson from './data/progression.json';
import raritiesJson from './data/rarities.json';
import regionsJson from './data/regions.json';
import slotsJson from './data/slots.json';
import weaponTypesJson from './data/weaponTypes.json';
import itemsJson from './data/items.json';
import itemizationJson from './data/itemization.json';
import setsJson from './data/sets.json';
import setTiersJson from './data/setTiers.json';
import materialsJson from './data/materials.json';
import consumablesJson from './data/consumables.json';
import lootJson from './data/loot.json';
import shopJson from './data/shop.json';
import recipesJson from './data/recipes.json';
import questsJson from './data/quests.json';
import storyJson from './data/story.json';
import npcsJson from './data/npcs.json';
import petsJson from './data/pets.json';
import mapSkinsJson from './data/mapSkins.json';
import albumJson from './data/album.json';
import questChainsJson from './data/questChains.json';
import enginesJson from './data/engines.json';
import skillFxJson from './data/skillFx.json';
import talentsJson from './data/talents.json';
import talentQuestsJson from './data/talentQuests.json';
import coopQuestsJson from './data/coopQuests.json';
import modesJson from './data/modes.json';
import holdJson from './data/hold.json';
import juiceJson from './data/juice.json';
import mapGuideJson from './data/mapGuide.json';
import { validateEconomy } from './validateEconomy';
import { buildWithOverrides, fetchFileOverrides, NAMES_FILE_URL, OVERRIDES_FILE_URL, readLocalOverrides, type OverrideResult } from './overrides';
import {
  ClassSchema,
  CombatSchema,
  EnemySchema,
  LevelSchema,
  SkillSchema,
  ClassKitSchema,
  MetaSchema,
  ProgressionSchema,
  RaritySchema,
  RegionSchema,
  SlotSchema,
  WeaponTypeSchema,
  ItemTemplateSchema,
  ItemizationSchema,
  EquipmentSetSchema,
  SetTiersSchema,
  type SetTiersDef,
  MaterialSchema,
  ConsumableSchema,
  LootSchema,
  ShopSchema,
  RecipeSchema,
  QuestsSchema,
  QuestChainsSchema,
  type QuestChainsConfig,
  CoopQuestSchema,
  StoryQuestSchema,
  StorySchema,
  NpcSchema,
  PetsSchema,
  MapGuideSchema,
  MapSkinSchema,
  type MapGuideTexts, type MapSkinDef,
  AlbumSchema,
  JuiceSchema,
  type ClassKitDef,
  type JuiceConfig,
  type AlbumConfig,
  type NpcDef,
  type PetsConfig,
  type StoryConfig,
  type StoryQuest,
  type CoopQuest,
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
  ModeSchema,
  HoldSchema,
  type ModeDef,
  type HoldDef,
  type RarityDef,
  type RarityId,
  type RegionDef,
  type SlotDef,
  type WeaponType,
  type WeaponTypeDef,
} from './schemas';

export * from './schemas';
export * from './talentSchemas';
import { SkillFxSchema, type SkillFxConfig } from './skillFxSchemas';
import { EnginesSchema, TalentsSchema, type EnginesConfig, type TalentsConfig } from './talentSchemas';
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
  /** Bảng nghề + chiêu mốc mới (cờ classKit). */
  classKit?: unknown;
  items: unknown;
  itemization: unknown;
  sets: unknown;
  /** IN-45: màu bộ + bảng mốc theo màu (cờ SET_TIER_LIVE); vắng = bảng rỗng. */
  setTiers?: unknown;
  materials: unknown;
  consumables: unknown;
  loot: unknown;
  shop: unknown;
  recipes: unknown;
  quests: unknown;
  story: unknown;
  npcs: unknown;
  pets: unknown;
  mapSkins?: unknown;
  album?: unknown;
  juice?: unknown;
  /** S98-02: câu chữ màn bản đồ to; vắng = dữ liệu gốc. */
  mapGuide?: unknown;
  /** US-090-8: chuỗi Lời Nhắn (cờ `live`); vắng = dữ liệu gốc. */
  questChains?: unknown;
  /** US-091-6/7/10: Lối Chơi, cây Trấn Phái, nhiệm vụ Thử Luyện; vắng = dữ liệu gốc. */
  engines?: unknown;
  /** K-513: bảng hiệu ứng chiêu theo mốc + thang tầng Lối; vắng = dữ liệu gốc. */
  skillFx?: unknown;
  talents?: unknown;
  talentQuests?: unknown;
  /** E2-10: nhiệm vụ đội (cờ `coopQuests`); vắng = dữ liệu gốc. */
  coopQuests?: unknown;
  /** US-102: danh sách chế độ phòng; vắng = dữ liệu gốc. */
  modes?: unknown;
  /** US-102: bảng đợt «Giữ Cổng»; vắng = dữ liệu gốc. */
  hold?: unknown;
}

/** Bộ nguyên liệu của một vùng (Input 16.4). */
export interface RegionMaterials {
  shard: MaterialDef;
  core: MaterialDef;
  badge: MaterialDef;
}

export interface Content {
  mapGuide: MapGuideTexts;
  contentVersion: number;
  /** Mã bật chế độ kiểm thử (meta.json). */
  cheatUnlockCode: string;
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
  /** Nghề + chiêu mốc mới; chỉ dùng khi cờ classKit bật. */
  classKit: ClassKitDef;
  itemTemplates: ReadonlyMap<string, ItemTemplate>;
  itemTemplateList: readonly ItemTemplate[];
  itemization: Itemization;
  sets: ReadonlyMap<string, EquipmentSetDef>;
  /** IN-45: bảng mốc theo màu bộ; chỉ dùng khi cờ SET_TIER_LIVE bật. */
  setTiers: SetTiersDef;
  materials: ReadonlyMap<string, MaterialDef>;
  materialsByRegion: ReadonlyMap<string, RegionMaterials>;
  consumables: ReadonlyMap<string, ConsumableDef>;
  loot: LootConfig;
  shop: ShopConfig;
  recipes: ReadonlyMap<string, RecipeDef>;
  quests: QuestsConfig;
  /** Chuỗi Lời Nhắn L1–L5 (US-090-8); `live` tắt = không chuỗi nào chạy. */
  questChains: QuestChainsConfig;
  /** Lối Chơi (US-091-6) và cây Trấn Phái (US-091-7); `talents.live` = cờ TALENT_LIVE (tắt = như 0.9.0). */
  engines: EnginesConfig;
  /** Hiệu ứng chiêu mạnh dần (FX-PROGRESSION-094): chỉ lớp vẽ. */
  skillFx: SkillFxConfig;
  talents: TalentsConfig;
  /** 12 nhiệm vụ Thử Luyện (US-091-10); có trong `storyById` nhưng KHÔNG trong `story.quests`. */
  talentQuests: readonly StoryQuest[];
  /** Nhiệm vụ đội (E2-10, PD-610); có trong `storyById` nhưng KHÔNG trong `story.quests`. */
  coopQuests: readonly CoopQuest[];
  modes: readonly ModeDef[];
  hold: HoldDef;
  story: StoryConfig;
  storyById: ReadonlyMap<string, StoryQuest>;
  /** NPC theo mã làng/sprite (tên đổi được trong npcs.json hoặc file tên gọi). */
  npcs: ReadonlyMap<string, NpcDef>;
  pets: PetsConfig;
  /** US-090: bộ map theo thứ tự khai báo (Neon, rồi bộ riêng vùng). */
  mapSkins: readonly MapSkinDef[];
  petById: ReadonlyMap<string, PetsConfig['pets'][number]>;
  /** Đợt 3A: ngưỡng Sổ Quái, chặng pet, nhịp rèn. */
  album: AlbumConfig;
  /** Đợt 1A: thông số hiệu ứng đánh (chỉ view). */
  juice: JuiceConfig;
  /** Tên người nói trong thoại kịch bản → tên đang cấu hình (khi đổi tên NPC; thoại giữ nguyên văn, chỉ đổi nhãn người nói). */
  speakerRename: ReadonlyMap<string, string>;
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
  const classKit = parse('classKit', ClassKitSchema, raw.classKit ?? { classes: [], skills: [] });
  if (raw.classKit !== undefined) {
    const kitIds = new Set<string>();
    for (const sk of classKit.skills) {
      if (kitIds.has(sk.id) || skills.has(sk.id)) skillErrors.push(`classKit: id chiêu trùng ${sk.id}`);
      kitIds.add(sk.id);
      const kc = classKit.classes.find((c) => c.id === sk.classId);
      if (!kc || !kc.lines.some((l) => l.id === sk.line)) skillErrors.push(`classKit: chiêu ${sk.id} có dòng lạ ${sk.line}`);
      if (sk.from && !skills.has(sk.from)) skillErrors.push(`classKit: chiêu ${sk.id} giữ từ chiêu không có ${sk.from}`);
    }
    for (const ws of classKit.weaponSkills) {
      if (kitIds.has(ws.id) || skills.has(ws.id)) skillErrors.push(`classKit: id chiêu vũ khí trùng ${ws.id}`);
      kitIds.add(ws.id);
      const cp = classKit.skills.find((x) => x.id === ws.counterpart);
      if (!cp || cp.classId !== ws.classId || cp.line !== ws.line || cp.level !== ws.level) skillErrors.push(`classKit: chiêu vũ khí ${ws.id} phải cùng nghề/dòng/mốc với chiêu gốc ${ws.counterpart}`);
    }
    for (const kc of classKit.classes) if (!classesList.some((c) => c.id === kc.id)) skillErrors.push(`classKit: nghề lạ ${kc.id}`);
  }
  // 1.0.3 #15: hệ của chiêu mốc = dòng (`line`), suy một chỗ lúc nạp nên không lệch được; Y dược đứng ngoài vòng nên không hệ.
  for (const sk of [...classKit.skills, ...classKit.weaponSkills]) {
    if (sk.line === 'yduoc') delete sk.element;
    else sk.element = sk.line;
  }
  const weaponTypes = byId(weaponList, 'weaponTypes');
  byId(slots, 'slots');
  const rarityById = byId(rarities, 'rarities');
  const regionById = byId(regions, 'regions');

  const errors: string[] = [...skillErrors];
  const ringElements = new Set(combat.elements?.cycles.flat() ?? []);
  for (const e of enemyList) if (e.element && !ringElements.has(e.element)) errors.push(`Quái ${e.id}: hệ lạ ${e.element}`);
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
  const setTiers = parse('setTiers', SetTiersSchema, raw.setTiers ?? { tierOrder: [], tiers: {}, pieces2: { stat: {}, pctByTier: {} }, bySet: {}, extras12: {}, display: { alwaysShowMilestones: [], unlockedSlotsToday: 0 } });
  const materials = byId(parse('materials', z.array(MaterialSchema), raw.materials), 'materials');
  const consumables = byId(parse('consumables', z.array(ConsumableSchema), raw.consumables), 'consumables');
  const loot = parse('loot', LootSchema, raw.loot);
  const shop = parse('shop', ShopSchema, raw.shop);
  const recipes = byId(parse('recipes', z.array(RecipeSchema), raw.recipes), 'recipes');
  const quests = parse('quests', QuestsSchema, raw.quests);
  const storyRaw = parse('story', StorySchema, raw.story);
  const npcs = byId(parse('npcs', z.array(NpcSchema), raw.npcs), 'npcs');
  // Tên/vai NPC lấy từ npcs.json (một nguồn): người nói trong story.json theo `storyId`.
  const story = { ...storyRaw, npcs: { ...storyRaw.npcs } };
  const speakerRename = new Map<string, string>();
  for (const n of npcs.values()) {
    if (!n.storyId) continue;
    const old = storyRaw.npcs[n.storyId]?.name;
    if (old && old !== n.name) speakerRename.set(old, n.name);
    story.npcs[n.storyId] = { name: n.name, role: n.role || story.npcs[n.storyId]?.role || '' };
  }
  const storyById = byId(story.quests, 'story');
  const pets = parse('pets', PetsSchema, raw.pets);
  const petById = byId(pets.pets, 'pets');
  byId(pets.skins, 'pets.skins');
  const mapSkins = parse('mapSkins', z.array(MapSkinSchema), raw.mapSkins ?? mapSkinsJson);
  byId(mapSkins, 'mapSkins');
  for (const sk of mapSkins) for (const r of Object.keys(sk.regions)) if (!regionById.has(r)) errors.push(`mapSkins ${sk.id}: vùng ${r} không tồn tại`);
  for (const r of Object.keys(combat.soloEnemyCap)) if (!regionById.has(r)) errors.push(`combat.soloEnemyCap: vùng ${r} không tồn tại`);
  for (const t of quests.templates) for (const r of t.regions) if (!regionById.has(r)) errors.push(`quests ${t.id}: vùng ${r} không tồn tại`);
  const album = parse('album', AlbumSchema, raw.album ?? albumJson);
  const questChains = parse('questChains', QuestChainsSchema, raw.questChains ?? questChainsJson);
  const engines = parse('engines', EnginesSchema, raw.engines ?? enginesJson);
  const skillFx = parse('skillFx', SkillFxSchema, raw.skillFx ?? skillFxJson);
  const talents = parse('talents', TalentsSchema, raw.talents ?? talentsJson);
  const talentQuests = parse('talentQuests', z.object({ quests: z.array(StoryQuestSchema) }), raw.talentQuests ?? talentQuestsJson).quests;
  for (const q of talentQuests) {
    if (storyById.has(q.id)) errors.push(`talentQuests ${q.id}: trùng id nhiệm vụ cốt truyện`);
    storyById.set(q.id, q);
    if (!regionById.has(q.region)) errors.push(`talentQuests ${q.id}: vùng ${q.region} không tồn tại`);
  }
  const modes = parse('modes', z.array(ModeSchema), raw.modes ?? modesJson);
  byId(modes, 'modes');
  const hold = parse('hold', HoldSchema, raw.hold ?? holdJson);
  for (const [r, ids] of Object.entries(hold.enemyByRegion)) {
    if (!regionById.has(r)) errors.push(`hold: vùng ${r} không tồn tại`);
    for (const id of ids) if (!enemies.has(id)) errors.push(`hold: quái ${id} không tồn tại`);
  }
  const coopQuests = parse('coopQuests', z.object({ quests: z.array(CoopQuestSchema) }), raw.coopQuests ?? coopQuestsJson).quests;
  for (const q of coopQuests) {
    if (storyById.has(q.id)) errors.push(`coopQuests ${q.id}: trùng id nhiệm vụ cốt truyện`);
    storyById.set(q.id, q);
    if (!regionById.has(q.region)) errors.push(`coopQuests ${q.id}: vùng ${q.region} không tồn tại`);
  }
  for (const key of ['region', 'peer'] as const) if (new Set(coopQuests.map((q) => q[key])).size !== coopQuests.length) errors.push(`coopQuests: trùng ${key}`);
  const laneIds = new Set(engines.lanes.map((l) => l.id));
  for (const l of engines.lanes) for (const t of l.tiers) if (t.skill) t.skill.element = l.element; // chiêu T4 lấy hệ của Lối
  for (const id of talents.trees.flatMap((t) => t.trials ?? [])) if (!storyById.has(id)) errors.push(`talents: nhiệm vụ ${id} không tồn tại`);
  for (const t of talents.trees)
    for (const b of t.branches) {
      if (b.laneId && !laneIds.has(b.laneId)) errors.push(`talents ${t.classId}/${b.id}: Lối ${b.laneId} không có trong engines`);
      for (const n of b.nodes) {
        if (n.gate.story && !storyById.has(n.gate.story)) errors.push(`talents ${n.id}: nhiệm vụ ${n.gate.story} không tồn tại`);
        // Hành vi của chiêu mốc (classKit) cũng là hành vi có sẵn (Gọi Thú: `beast_call`).
        if (n.skillId && ![...skillList, ...classKit.skills].some((s) => s.behavior === n.skillId)) errors.push(`talents ${n.id}: skillId ${n.skillId} không phải hành vi có trong skills.json / classKit.json`);
      }
    }
  const juice = parse('juice', JuiceSchema, raw.juice ?? juiceJson);
  const mapGuide = parse('mapGuide', MapGuideSchema, raw.mapGuide ?? mapGuideJson);
  for (const n of npcs.values()) {
    if (n.region && !regionById.has(n.region)) errors.push(`NPC ${n.id}: vùng ${n.region} không tồn tại`);
    if (n.service !== 'none' && !n.at) errors.push(`NPC ${n.id}: thiếu ô đứng trong làng (at)`);
  }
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
    cheatUnlockCode: meta.cheatUnlockCode,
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
    classKit,
    itemTemplates,
    itemTemplateList,
    itemization,
    sets,
    setTiers,
    materials,
    materialsByRegion,
    consumables,
    loot,
    shop,
    recipes,
    quests,
    story,
    storyById,
    npcs,
    pets,
    petById,
    mapSkins,
    album,
    questChains,
    engines,
    skillFx,
    talents,
    talentQuests,
    coopQuests,
    modes,
    hold,
    juice,
    mapGuide,
    speakerRename,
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
  classKit: classKitJson,
  items: itemsJson,
  itemization: itemizationJson,
  sets: setsJson,
  setTiers: setTiersJson,
  materials: materialsJson,
  consumables: consumablesJson,
  loot: lootJson,
  shop: shopJson,
  recipes: recipesJson,
  quests: questsJson,
  story: storyJson,
  npcs: npcsJson,
  pets: petsJson,
  mapSkins: mapSkinsJson,
  album: albumJson,
  juice: juiceJson,
  mapGuide: mapGuideJson,
  questChains: questChainsJson,
  engines: enginesJson,
  skillFx: skillFxJson,
  talents: talentsJson,
  talentQuests: talentQuestsJson,
  coopQuests: coopQuestsJson,
  modes: modesJson,
  hold: holdJson,
};

let cached: Content | undefined;
interface OverrideState {
  error: string | null;
  files: string[];
  /** Các lớp ghi đè đã nạp (file config, localStorage). */
  layers: unknown[];
  /** Dữ liệu thô đang dùng (đã gộp). */
  raw: RawContent;
}
let overrideState: OverrideState = { error: null, files: [], layers: [], raw: RAW_CONTENT };
/** Nội dung của game (kiểm một lần, dùng lại) — đã áp ghi đè nếu main.ts gọi setContentOverrides trước. */
export function getContent(): Content {
  return (cached ??= buildContent(RAW_CONTENT));
}

/**
 * Áp các lớp ghi đè (thứ tự: file config → localStorage) và thay nội dung mà getContent() trả về.
 * Phải gọi TRƯỚC khi App/service nhận Content (chỗ đã giữ bản cũ sẽ không đổi). Lỗi → dùng dữ liệu gốc, trả `error`.
 */
export function setContentOverrides(...layers: unknown[]): OverrideResult {
  const r = buildWithOverrides(RAW_CONTENT, layers, buildContent);
  cached = r.content;
  overrideState = { error: r.error, files: r.files, layers, raw: r.raw };
  return r;
}

/** Thử ghi đè mà không đổi nội dung đang dùng (bảng cấu hình: nút "Kiểm tra"). */
export function tryContentOverrides(...layers: unknown[]): OverrideResult {
  return buildWithOverrides(RAW_CONTENT, layers, buildContent);
}

/** Trạng thái ghi đè lần nạp gần nhất (file nào đang bị ghi đè, lỗi nếu có). */
export function contentOverrideState() {
  return overrideState;
}

/** Nạp ghi đè: public/config/ten-goi.json (tên gọi) → public/config/overrides.json → localStorage, rồi áp vào getContent(). Không bao giờ ném lỗi. */
export async function loadContentOverrides(): Promise<OverrideResult> {
  const fileErrors: string[] = [];
  const read = async (url: string) => {
    try {
      return await fetchFileOverrides(url);
    } catch (e) {
      fileErrors.push(e instanceof Error ? e.message : String(e));
      return {};
    }
  };
  const [names, file] = await Promise.all([read(NAMES_FILE_URL), read(OVERRIDES_FILE_URL)]);
  const r = setContentOverrides(names, file, readLocalOverrides());
  if (fileErrors.length) {
    const fileError = fileErrors.join('\n');
    const error = r.error ? `${fileError}\n${r.error}` : `${fileError} (bỏ qua file này)`;
    overrideState = { ...overrideState, error };
    return { ...r, error };
  }
  return r;
}

export {
  applyOverrides,
  OVERRIDES_STORAGE_KEY,
  readLocalOverrides,
  writeLocalOverrides,
  type ContentOverrides,
  type OverrideResult,
} from './overrides';
