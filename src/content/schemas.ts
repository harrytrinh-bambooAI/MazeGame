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
  sword: z.object({
    range: z.number(),
    arcDeg: z.number(),
    windupMs: z.number().int(),
    recoverMs: z.number().int(),
    moveFactor: z.number(),
    knockback: z.number(),
    hitstopMs: z.number().int(),
  }),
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
});
export type CombatDef = z.infer<typeof CombatSchema>;

export const LevelSchema = z.object({
  id: z.string(),
  regionId: z.string(),
  level: z.number().int().min(1),
  name: z.string(),
  /** Bố cục dạng chữ — xem sim/level.ts parseAsciiLevel. */
  rows: z.array(z.string()).min(3),
});
export type LevelData = z.infer<typeof LevelSchema>;
