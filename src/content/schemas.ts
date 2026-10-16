// Schema cho mọi dữ liệu nội dung. Dữ liệu JSON trong content/data được kiểm bằng các schema này
// (lúc khởi động bản dev và trong CI). Số liệu đánh dấu "[cân bằng]" là phương án cơ sở theo Input,
// chỉnh ở file dữ liệu, không sửa code.
import { z } from 'zod';

export const StatId = z.enum(['hp', 'mana', 'atk', 'def', 'speed']);
export type StatId = z.infer<typeof StatId>;

const statBlock = z.object({ hp: z.number(), mana: z.number(), atk: z.number(), def: z.number() });

export const ClassId = z.enum(['guardian', 'ranger', 'mage']);
export type ClassId = z.infer<typeof ClassId>;

export const WeaponType = z.enum(['sword', 'hammer', 'bow', 'crossbow', 'beam_cannon', 'gun', 'wand', 'scepter']);
export type WeaponType = z.infer<typeof WeaponType>;

export const SlotId = z.enum([
  'helmet',
  'armor',
  'belt',
  'pants',
  'gloves',
  'boots',
  'weapon',
  'shield',
  'ring',
  'necklace',
  'pet',
]);
export type SlotId = z.infer<typeof SlotId>;

export const RarityId = z.enum(['common', 'uncommon', 'rare', 'legendary', 'mythic']);
export type RarityId = z.infer<typeof RarityId>;

export const MetaSchema = z.object({ contentVersion: z.number().int().positive() });

export const ProgressionSchema = z.object({
  maxLevel: z.number().int().min(1),
  /** EXP cần từ cấp L lên L+1 = a + b·L + c·L² (Input 5.2). */
  expCurve: z.object({ a: z.number(), b: z.number(), c: z.number() }),
  /** Tốc độ +bonus tại mỗi mốc cấp (Input 4.2). */
  speedMilestones: z.array(z.number().int()),
  speedBonusPerMilestone: z.number(),
  /** Trần hệ số tốc độ từ cấp + trang bị + hiệu ứng (Input 4.2: có trần cấu hình). */
  speedMaxMultiplier: z.number().min(1),
  skillUnlocks: z.array(z.object({ level: z.number().int(), unlock: z.string() })),
});
export type Progression = z.infer<typeof ProgressionSchema>;

export const ClassSchema = z.object({
  id: ClassId,
  name: z.string(),
  color: z.string(),
  baseStats: statBlock,
  growth: statBlock,
  /** Tốc độ nền, đơn vị px/giây ở ô 64px. */
  baseSpeed: z.number().positive(),
  weapons: z.array(WeaponType).min(1),
  starterWeapon: WeaponType,
  basicAttack: z.string(),
});
export type ClassDef = z.infer<typeof ClassSchema>;

export const WeaponTypeSchema = z.object({
  id: WeaponType,
  name: z.string(),
  hands: z.union([z.literal(1), z.literal(2)]),
  ranged: z.boolean(),
});
export type WeaponTypeDef = z.infer<typeof WeaponTypeSchema>;

export const SlotSchema = z.object({ id: SlotId, name: z.string(), inSet: z.boolean() });
export type SlotDef = z.infer<typeof SlotSchema>;

export const RaritySchema = z.object({
  id: RarityId,
  name: z.string(),
  tier: z.number().int().min(0),
  color: z.string(),
  /** Biểu tượng hình dạng (UI-01: không chỉ dùng màu). */
  shape: z.enum(['square', 'diamond', 'hexagon', 'star4', 'star8']),
  affixCount: z.number().int().min(0),
  statMultiplier: z.number().positive(),
  priceMultiplier: z.number().positive(),
});
export type RarityDef = z.infer<typeof RaritySchema>;

export const RegionSchema = z.object({
  id: z.string(),
  index: z.number().int().min(0),
  name: z.string(),
  /** Khoảng cấp quái [min, max]; làng không có quái → null. */
  levelRange: z.tuple([z.number().int(), z.number().int()]).nullable(),
  mazeSize: z.number().int().nullable(),
  gateColor: z.string(),
  bossId: z.string().nullable(),
  /** Tên boss & phòng boss (hiện ở Hành trình). */
  bossName: z.string().nullable().default(null),
  lairName: z.string().nullable().default(null),
  /** Một dòng mô tả cơ chế riêng của vùng (Hành trình / Cẩm nang). */
  blurb: z.string().default(''),
  hasDayNight: z.boolean(),
});
export type RegionDef = z.infer<typeof RegionSchema>;

const scaled = z.object({ base: z.number(), perLevel: z.number() });

export const EnemyRole = z.enum(['melee', 'ranged', 'shield', 'support', 'elite']);
export type EnemyRole = z.infer<typeof EnemyRole>;

export const EnemySchema = z.object({
  id: z.string(),
  name: z.string(),
  regionId: z.string(),
  role: EnemyRole,
  /** Khóa AI trong BehaviorRegistry của sim. */
  behavior: z.string(),
  /** Atlas sprite (manifest); null = hình tạm. */
  atlas: z.string().nullable(),
  radius: z.number().positive(),
  speed: z.number().positive(),
  chaseSpeed: z.number().positive(),
  /** Tầm phát hiện (ô). */
  sightTiles: z.number().positive(),
  hp: scaled,
  atk: scaled,
  def: scaled,
  exp: scaled,
  gold: z.object({ min: z.number().int(), max: z.number().int(), perLevel: z.number() }),
  attack: z.object({
    /** Khoảng cách bắt đầu ra đòn (ô). */
    triggerTiles: z.number().positive(),
    telegraphMs: z.number().int(),
    activeMs: z.number().int(),
    recoverMs: z.number().int(),
    cooldownMs: z.number().int(),
    /** Lao: quãng lao (ô) & tốc độ; đạn: tốc độ, bán kính, tầm (ô); khiên: góc chặn phía trước. */
    dashTiles: z.number().optional(),
    dashSpeed: z.number().optional(),
    hitRadius: z.number().optional(),
    projectileSpeed: z.number().optional(),
    projectileRadius: z.number().optional(),
    projectileRangeTiles: z.number().optional(),
    keepDistanceTiles: z.number().optional(),
    knockback: z.number(),
  }),
  shield: z.object({ frontArcDeg: z.number(), openMs: z.number().int() }).optional(),
});
export type EnemyDef = z.infer<typeof EnemySchema>;

const meleeSwing = z.object({
  range: z.number(),
  arcDeg: z.number(),
  windupMs: z.number().int(),
  recoverMs: z.number().int(),
  moveFactor: z.number(),
  knockback: z.number(),
  hitstopMs: z.number().int(),
  /** Hệ số sát thương so với chỉ số Tấn công [cân bằng]. */
  damageMul: z.number().positive(),
});

export const CombatSchema = z.object({
  /** Mọi đòn quái phải báo trước ít nhất chừng này (Docs/PLAN 4.5) — kiểm khi nạp nội dung. */
  minTelegraphMs: z.number().int(),
  hero: z.object({
    radius: z.number(),
    iframesMs: z.number().int(),
    knockbackSpeed: z.number(),
    knockbackMs: z.number().int(),
    inputBufferMs: z.number().int(),
    respawnMs: z.number().int(),
  }),
  /** Đánh thường cận chiến theo loại vũ khí (kiếm 6 khung·14 fps hit k2; búa 8·12 hit k4 — bảng Hoạt ảnh). */
  sword: meleeSwing,
  hammer: meleeSwing,
  enemyHurtStunMs: z.number().int(),
  enemyKnockbackMs: z.number().int(),
  trap: z.object({
    hiddenMs: z.number().int(),
    warnMs: z.number().int(),
    activeMs: z.number().int(),
    retractMs: z.number().int(),
    damagePctMaxHp: z.number(),
  }),
  chestGold: scaled,
  chestExp: scaled,
  /** Đánh thường tầm xa theo vũ khí. */
  ranged: z.record(
    z.enum(['bow', 'gun', 'wand', 'scepter']),
    z.object({
      windupMs: z.number().int(),
      recoverMs: z.number().int(),
      moveFactor: z.number(),
      projectileSpeed: z.number().positive(),
      rangeTiles: z.number().positive(),
      radius: z.number().positive(),
      damageMul: z.number().positive(),
      fx: z.string(),
    }),
  ),
  shieldBlock: z.object({ frontArcDeg: z.number(), damageTaken: z.number().min(0).max(1) }),
  manaRegenPerSec: z.number().min(0),
});
export type CombatDef = z.infer<typeof CombatSchema>;
export type RangedKind = keyof CombatDef['ranged'];

export const SkillSchema = z.object({
  id: z.string(),
  classId: ClassId,
  name: z.string(),
  key: z.enum(['K', 'L', 'SPACE']),
  /** Mốc mở trong progression.skillUnlocks. */
  unlock: z.string(),
  manaCost: z.number().int().min(0),
  cooldownMs: z.number().int().min(0),
  /** Thời gian vung/nạp trước khi kỹ năng có hiệu lực. */
  castMs: z.number().int().min(0),
  /** Khóa hành vi trong SkillRegistry của sim. */
  behavior: z.string(),
  params: z.record(z.string(), z.union([z.number(), z.string()])),
  desc: z.string(),
});
export type SkillDef = z.infer<typeof SkillSchema>;

export const LevelSchema = z.object({
  id: z.string(),
  regionId: z.string(),
  level: z.number().int().min(1),
  name: z.string(),
  /** Bố cục dạng chữ — xem sim/level.ts parseAsciiLevel. */
  rows: z.array(z.string()).min(3),
});
export type LevelData = z.infer<typeof LevelSchema>;

// ───────────────────────── Trang bị, loot, cửa hàng, chế tạo (E7–E9) ─────────────────────────

/** Chỉ số trên trang bị. hp/mana/atk/def cộng phẳng; speed & cdr là phần trăm (0,02 = 2%); manaRegen mana/giây. */
export const ItemStatId = z.enum(['hp', 'mana', 'atk', 'def', 'speed', 'manaRegen', 'cdr']);
export type ItemStatId = z.infer<typeof ItemStatId>;

export const ItemTemplateSchema = z.object({
  id: z.string(),
  name: z.string(),
  slot: SlotId,
  /** Chỉ vũ khí có; nghề dùng được suy từ danh sách vũ khí của nghề. */
  weaponType: WeaponType.nullable(),
  setId: z.string().nullable(),
  /** Dải cấp yêu cầu mẫu này có thể có. */
  minLevel: z.number().int().min(1),
  maxLevel: z.number().int().min(1),
  /** Chỉ là đầu ra công thức — không rơi, không bán ở quầy ngẫu nhiên. */
  craftOnly: z.boolean(),
});
export type ItemTemplate = z.infer<typeof ItemTemplateSchema>;

const scaledStat = z.object({ stat: ItemStatId, base: z.number(), perLevel: z.number() });
const slotRecord = <T extends z.ZodType>(v: T) => z.partialRecord(SlotId, v);

export const CraftVariantId = z.enum(['attack', 'defense', 'energy']);
export type CraftVariantId = z.infer<typeof CraftVariantId>;

export const ItemizationSchema = z.object({
  baseVariance: z.tuple([z.number().positive(), z.number().positive()]),
  affixVariance: z.tuple([z.number().positive(), z.number().positive()]),
  slotStats: slotRecord(z.array(scaledStat).min(1)),
  weaponStats: z.partialRecord(WeaponType, z.array(scaledStat).min(1)),
  affixes: z.record(ItemStatId, z.object({ name: z.string(), base: z.number(), perLevel: z.number(), decimals: z.number().int().min(0) })),
  slotAffixPool: slotRecord(z.array(ItemStatId).min(1)),
  classStats: z.record(ClassId, z.array(ItemStatId).min(1)),
  craftVariants: z.record(CraftVariantId, z.object({ name: z.string(), affixes: z.array(ItemStatId).min(1) })),
  defaultVariant: z.record(ClassId, CraftVariantId),
  /** Hệ số hiệu ứng bộ nội suy theo độ hiếm TRUNG BÌNH của các món bộ đang mặc (Input 12.4): [Thường, Thần thoại]. */
  setRarityScale: z.tuple([z.number().positive(), z.number().positive()]),
  price: z.object({
    base: z.number().positive(),
    perLevel: z.number().min(0),
    slotFactor: slotRecord(z.number().positive()),
    setMultiplier: z.number().min(1),
    sellRate: z.number().min(0).max(1),
    craftFeeRate: z.number().min(0),
  }),
});
export type Itemization = z.infer<typeof ItemizationSchema>;

/** Hiệu ứng bộ: cộng chỉ số (gồm chỉ số phụ rangedDamage/skillCost) hoặc hiệu ứng đặc biệt cho sim. */
export const SetEffectSchema = z.union([
  z.object({ stat: z.string(), kind: z.enum(['flat', 'pct']), value: z.number() }),
  z.object({ special: z.string(), value: z.number(), cooldownMs: z.number().int().min(0) }),
]);
export type SetEffect = z.infer<typeof SetEffectSchema>;

export const EquipmentSetSchema = z.object({
  id: z.string(),
  name: z.string(),
  classAffinity: ClassId,
  slots: z.array(SlotId).min(2),
  bonuses: z.array(z.object({ pieces: z.number().int().min(1), text: z.string(), effects: z.array(SetEffectSchema).min(1) })),
});
export type EquipmentSetDef = z.infer<typeof EquipmentSetSchema>;

export const MaterialSchema = z.object({
  id: z.string(),
  name: z.string(),
  regionId: z.string(),
  kind: z.enum(['shard', 'core', 'badge']),
});
export type MaterialDef = z.infer<typeof MaterialSchema>;

export const ConsumableSchema = z.object({
  id: z.string(),
  name: z.string(),
  effect: z.object({
    type: z.string(),
    amount: z.number(),
    durationMs: z.number().int().optional(),
    /** Hiệu ứng trùng: gia hạn hoặc thay thế, không cộng dồn (Input 13.4). */
    stacking: z.enum(['refresh', 'replace']).optional(),
  }),
  note: z.string().optional(),
});
export type ConsumableDef = z.infer<typeof ConsumableSchema>;

const rarityWeights = z.record(RarityId, z.number().min(0));
export type RarityWeights = z.infer<typeof rarityWeights>;

export const LootSourceKind = z.enum(['enemy', 'elite', 'boss', 'chest', 'treasure']);
export type LootSourceKind = z.infer<typeof LootSourceKind>;

export const LootSchema = z.object({
  sources: z.record(
    LootSourceKind,
    z.object({ equipChance: z.number().min(0).max(1), rarityWeights, consumableChance: z.number().min(0).max(1) }),
  ),
  /** Xác suất món rơi thuộc nghề người nhận (phần còn lại: bất kỳ nghề). */
  classBias: z.number().min(0).max(1),
  consumableDrops: z.array(z.object({ id: z.string(), weight: z.number().positive() })).min(1),
  elite: z.object({ expMultiplier: z.number().positive(), goldMultiplier: z.number().positive() }),
  boss: z.object({
    exp: z.object({ base: z.number(), perLevel: z.number() }),
    gold: z.object({ base: z.number(), perLevel: z.number() }),
    shards: z.tuple([z.number().int().min(2), z.number().int().min(2)]),
    badges: z.number().int().min(1),
    /** Đổi N huy hiệu → 1 lõi cùng vùng (Input 16.5). */
    badgesPerCore: z.number().int().min(1),
    coreChance: z.number().min(0).max(1),
    bonusEquipChance: z.number().min(0).max(1),
  }),
  treasure: z.object({ expMultiplier: z.number().positive(), goldMultiplier: z.number().positive() }),
});
export type LootConfig = z.infer<typeof LootSchema>;

export const ShopSchema = z.object({
  offerCount: z.number().int().min(1),
  minUsable: z.number().int().min(0),
  maxAboveLevel: z.number().int().min(0),
  usableLevelSpan: z.number().int().min(0),
  futureChance: z.number().min(0).max(1),
  maxOtherClass: z.number().int().min(0),
  maxPins: z.number().int().min(0),
  rarityWeights,
  counter: z.array(z.object({ consumableId: z.string(), price: z.number().int().positive() })),
});
export type ShopConfig = z.infer<typeof ShopSchema>;

export const RecipeSchema = z.object({
  id: z.string(),
  name: z.string(),
  /** Lượt hướng dẫn miễn phí — dùng đúng 1 lần, mở bằng nhiệm vụ xưởng. */
  tutorial: z.boolean(),
  rarity: RarityId,
  /** Cấp yêu cầu của món đầu ra (phiên bản công thức). */
  level: z.number().int().min(1),
  output: z.union([z.object({ templateId: z.string() }), z.object({ byClass: z.record(ClassId, z.string()) })]),
  /** id nguyên liệu → số lượng. */
  materials: z.record(z.string(), z.number().int().positive()),
  /** Phí = feeRate × giá mua tham chiếu của món (làm tròn lên). */
  feeRate: z.number().min(0),
  unlockText: z.string(),
});
export type RecipeDef = z.infer<typeof RecipeSchema>;

export const QuestDifficulty = z.enum(['medium', 'hard', 'very_hard']);
export type QuestDifficulty = z.infer<typeof QuestDifficulty>;

const questVariant = z.record(z.string(), z.number().int().min(0));
export const QuestTemplateSchema = z.object({
  id: z.string(),
  /** Số thứ tự loại trong bảng 15 loại (Input 11.2). */
  type: z.number().int().min(1).max(15),
  name: z.string(),
  regions: z.array(z.string()).min(1),
  /** {n} = số lượng mục tiêu chính của biến thể. */
  goal: z.string(),
  hint: z.string(),
  variants: z.object({ medium: questVariant, hard: questVariant, very_hard: questVariant }),
});
export type QuestTemplate = z.infer<typeof QuestTemplateSchema>;

export const QuestsSchema = z.object({
  difficulties: z.array(z.object({ id: QuestDifficulty, name: z.string(), rewardMul: z.number().positive() })).length(3),
  reward: z.object({ exp: z.object({ base: z.number(), perLevel: z.number() }), gold: z.object({ base: z.number(), perLevel: z.number() }) }),
  templates: z.array(QuestTemplateSchema),
  workshop: z.object({
    id: z.string(),
    name: z.string(),
    requiresBoss: z.string(),
    grantFlags: z.array(z.string()),
    tutorialRecipe: z.string(),
  }),
});
export type QuestsConfig = z.infer<typeof QuestsSchema>;
