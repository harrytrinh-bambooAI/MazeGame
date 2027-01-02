// Schema cho mọi dữ liệu nội dung. Dữ liệu JSON trong content/data được kiểm bằng các schema này
// (lúc khởi động bản dev và trong CI). Số liệu đánh dấu "[cân bằng]" là phương án cơ sở theo Input,
// chỉnh ở file dữ liệu, không sửa code.
import { z } from 'zod';
import { COOP_ROLES } from '@/core/coop';

export const StatId = z.enum(['hp', 'mana', 'atk', 'def', 'speed']);
export type StatId = z.infer<typeof StatId>;

const statBlock = z.object({ hp: z.number(), mana: z.number(), atk: z.number(), def: z.number() });

export const ClassId = z.enum(['guardian', 'ranger', 'mage', 'assassin', 'alchemist', 'beastmaster']);
export type ClassId = z.infer<typeof ClassId>;

export const WeaponType = z.enum(['sword', 'hammer', 'bow', 'crossbow', 'beam_cannon', 'gun', 'wand', 'scepter', 'dagger', 'shuriken', 'claw', 'flask', 'cauldron', 'bubbler', 'whistle', 'beaststaff', 'vinewhip']);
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
  'ring2',
  'cloak',
  'pet',
]);
export type SlotId = z.infer<typeof SlotId>;

export const RarityId = z.enum(['common', 'uncommon', 'rare', 'legendary', 'mythic']);
export type RarityId = z.infer<typeof RarityId>;

export const MetaSchema = z.object({
  contentVersion: z.number().int().positive(),
  /** Mã bật "Chế độ kiểm thử" (cheat) trong Cài đặt — phụ huynh/nhóm kiểm thử đổi được. */
  cheatUnlockCode: z.string().min(3).default('MECUNG'),
});

export const ProgressionSchema = z.object({
  maxLevel: z.number().int().min(1),
  /** EXP cần từ cấp L lên L+1 = a + b·L + c·L² (Input 5.2). */
  expCurve: z.object({ a: z.number(), b: z.number(), c: z.number() }),
  /** Tốc độ +bonus tại mỗi mốc cấp (Input 4.2). */
  speedMilestones: z.array(z.number().int()),
  speedBonusPerMilestone: z.number(),
  /** Trần hệ số tốc độ từ cấp + trang bị + hiệu ứng (Input 4.2: có trần cấu hình). */
  speedMaxMultiplier: z.number().min(1),
  /** Mốc mở: đủ cấp; gói I/II/III còn cần xong nghi thức cốt truyện `story` (bible v1.2 mục 4.3, 7.3). */
  skillUnlocks: z.array(z.object({ level: z.number().int(), unlock: z.string(), story: z.string().optional() })),
  /** Nội tại đi kèm mỗi gói kỹ năng (cộng dồn khi đã mở gói): mỗi dòng = một modifier chỉ số. */
  passives: z
    .array(
      z.object({
        classId: ClassId,
        unlock: z.string(),
        name: z.string(),
        desc: z.string(),
        mods: z.array(z.object({ stat: z.enum(['hp', 'mana', 'atk', 'def', 'speed']), kind: z.enum(['flat', 'pct']), value: z.number() })),
      }),
    )
    .default([]),
  /** Sách kỹ năng (Docs/product/PROPOSAL-SACH.md, đã chốt 2026-10-24): trang → bậc, sách → biến thể, bậc 3 → ô Ấn (chế từ mảnh boss). */
  skillBooks: z.object({
    /** Số trang để lên bậc 2, bậc 3. */
    tierCost: z.tuple([z.number().int().min(1), z.number().int().min(1)]),
    /** Mỗi bậc trên 1: giảm hồi chiêu (tỉ lệ) và tăng hiệu lực (tỉ lệ). */
    tierCdr: z.number().min(0).max(0.5),
    tierPower: z.number().min(0).max(1),
    /** Đổi trang lấy sách biến thể (lưới an toàn). */
    pagesPerBook: z.number().int().min(1),
    rune: z.object({ shards: z.number().int().min(0), badges: z.number().int().min(0) }),
    runes: z.array(
      z.object({
        id: z.string(),
        name: z.string(),
        desc: z.string(),
        /** Thêm vào params kỹ năng (cộng). */
        add: z.record(z.string(), z.number()).default({}),
        /** Nhân params/manaCost (khóa "manaCost" hợp lệ). */
        mul: z.record(z.string(), z.number()).default({}),
      }),
    ),
  }),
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
  /** Mô tả ngắn đòn J cho pop-up (DES-SKILL-01). */
  descShort: z.string().optional(),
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
  /** PD-916 (1.0.2): câu đọc + chữ của vùng ở màn chọn chế độ, và tên hình «điểm riêng». Chỉ vùng chiến đấu; `blurb` giữ cho chỗ khác. */
  modeLine: z.string().min(1).optional(),
  modeArt: z.string().min(1).optional(),
  hasDayNight: z.boolean(),
  /** PD-402: đòn boss vùng này bị trần theo máu tối đa bé (`BOSS_MAX_HIT_PCT`). Vắng = không áp. */
  bossHitCap: z.boolean().optional(),
  /** US-M4MINE-21: nhiệm vụ Sửa (`repair`) lắp xong bộ phận thì xe mỏ chạy trên ray (còi rồi chạy). Vắng = không. */
  repairCart: z.boolean().optional(),
});
export type RegionDef = z.infer<typeof RegionSchema>;

/** US-102 mục 6: một chế độ phòng chơi chung = một mục `modes.json` (thứ tự mảng = thứ tự thẻ). */
export const ModeSchema = z.object({
  /** Mã đi trên dây (`pick.md`), nên ≤ 8. */
  id: z.string().min(1).max(8),
  icon: z.string().min(1),
  name: z.string().min(1),
  /** Câu đọc khi chạm thẻ (≤ 20 từ). */
  line: z.string().min(1),
  /** Tên hình trong `ui/modes/`: thẻ và ba bước cách chơi. */
  card: z.string().min(1),
  steps: z.tuple([z.string().min(1), z.string().min(1), z.string().min(1)]),
  /** false = có chỗ nhưng chưa ra mắt: không hiện cho bé. */
  open: z.boolean(),
  /** Cờ app phải bật (null = không cần). */
  app: z.enum(['coop', 'gate', 'lamp', 'quiz']).nullable(),
  /** Cờ `hello` để biết ghế nào chơi được (null = máy nào cũng chơi được); ≤ 8. */
  peer: z.string().min(1).max(8).nullable(),
  min: z.number().int().min(1),
  max: z.number().int().min(1),
  /** Đội trưởng có chọn vùng / mức trùm không. */
  region: z.boolean(),
  boss: z.boolean(),
  /** Sau ván phòng vẫn chọn trò này (PD-941). */
  keep: z.boolean().optional(),
});
export type ModeDef = z.infer<typeof ModeSchema>;

/** US-102 «Giữ Cổng»: bảng đợt quái (`hold.json`). Bộ ba luôn theo thứ tự cận chiến / bắn xa / giáp. */
const holdTriple = z.tuple([z.number().int().nonnegative(), z.number().int().nonnegative(), z.number().int().nonnegative()]);
const gateHit = z.tuple([z.number().int().positive(), z.number().int().positive()]);
const scaledGold = z.object({ base: z.number().int().nonnegative(), perLevel: z.number().int().nonnegative() });
/** Phía quái tới theo [đợt 1, đợt 2, đợt 3, boss] (BALANCE 3.2): 'A' trái, 'B' phải; 'BA' = xen kẽ theo nhóm, bắt đầu từ B. */
const holdSide = z.string().regex(/^[AB]+$/);
const holdSides = z.tuple([holdSide, holdSide, holdSide, holdSide]);
const HoldNumbers = z.object({
  /** Chỉ Giữ Đèn; vắng = các cửa xoay vòng theo nhóm. */
  sides: z.object({ solo: holdSides, team: holdSides }).optional(),
  note: z.string(),
  /** Khoá = số bé "1".."6"; mỗi mục là các đợt theo thứ tự. */
  waves: z.record(z.string(), z.array(holdTriple).min(1)),
  /** Vàng thắng ván: lần đầu (kèm danh hiệu) và thắng lại. */
  reward: z.object({ first: scaledGold, again: scaledGold }),
  groupsPerWave: z.array(z.number().int().positive()).min(1),
  /** Mốc muộn nhất giữa hai nhóm của một đợt. */
  groupIntervalMs: z.number().int().positive(),
  /** Sân hết quái sống thì nhóm kế ra sau chừng này (AC-102-4-16). */
  groupClearDelayMs: z.number().int().positive(),
  /** Quái phá cổng mỗi đợt theo số bé (AC-102-4-18), lấy từ số cận chiến của đợt. */
  rushers: z.record(z.string(), z.array(z.number().int().nonnegative())),
  /** Quái phá cổng đánh cổng gấp chừng này (BALANCE 2.9, bước chỉnh sau khi số con tới trần). */
  rusherDamageMul: z.number().int().positive(),
  enemyByRegion: z.record(z.string(), z.tuple([z.string(), z.string(), z.string()])),
  /** Cổng: máu, và [điểm, mỗi bao nhiêu ms] theo loại quái đứng đánh. */
  gate: z.object({ hp: z.number().int().positive(), damage: z.object({ normal: gateHit, shield: gateHit, boss: gateHit }) }),
  /** Đòn lên bé: phần nghìn máu tối đa của bé bị đánh. */
  hitPermille: z.object({ normal: z.number().int().positive(), shield: z.number().int().positive(), boss: z.number().int().positive() }),
  aggro: z.object({ enterTiles: z.number(), meleeLeaveTiles: z.number(), rangedLeaveTiles: z.number(), minChaseMs: z.number().int() }),
  /** Máu quái tính bằng giây đánh thường; boss theo 1 / 2 / 3 bé. */
  hpSeconds: z.object({ normal: z.number().positive(), shield: z.number().positive(), boss: z.tuple([z.number().positive(), z.number().positive(), z.number().positive()]) }),
  /** Đi hết đường từ cửa tới cổng. */
  pathSeconds: z.number().positive(),
  slotAtTiles: z.number().int(),
  waitAtTiles: z.number().int(),
  stuckMs: z.number().int().positive(),
  bossTelegraphMs: z.number().int().positive(),
  /** Đứng yên trong ô vai bao lâu thì được tính. */
  readyHoldMs: z.number().int().positive(),
});
/** `lamp` = số Giữ Đèn KHÁC Giữ Cổng (đè cả khoá cấp một); đọc qua `holdNumbers`. Khoá gõ sai thì báo lỗi, không bỏ qua. */
export const HoldSchema = HoldNumbers.extend({ lamp: HoldNumbers.partial().strict().optional() });
export type HoldDef = z.infer<typeof HoldSchema>;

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
  /** 0.9.6 S96-09: hệ của quái (phải nằm trong `combat.elements.cycles`, kiểm khi nạp); vắng = không hệ (×1). Chỉ đọc khi `WorldOptions.elements` bật. */
  element: z.string().optional(),
  /** Atlas sprite (manifest); null = hình tạm. */
  atlas: z.string().nullable(),
  /** Tô màu hình tạm khi chưa có atlas. */
  tint: z.number().int().optional(),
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
    /** Đòn riêng vùng 2–5 (sim/enemyAttacks.ts): bán kính vùng (ô), số viên & góc quạt, nhịp loạt bắn, bề rộng tia,
     *  thời gian vùng còn lại (mây bào tử) & hệ số chậm. */
    radiusTiles: z.number().optional(),
    count: z.number().int().optional(),
    spreadDeg: z.number().optional(),
    burstMs: z.number().int().optional(),
    beamWidth: z.number().optional(),
    lingerMs: z.number().int().optional(),
    slowMul: z.number().optional(),
    knockback: z.number(),
  }),
  /**
   * Giáp trước. `deflect` (M4): "glance" = đạn anh hùng trúng mặt trước bật lệch sang bên, vô hại (Golem Khiên Lăng Kính);
   * "mirror" = mai gương dội đạn ngược về phía bắn, chậm + có vùng báo (Rùa Long Vảy Gương) — `reflectMul` × tấn công quái,
   * `reflectSpeedMul` × tốc độ đạn gốc. Vắng = chỉ chặn (KENG).
   */
  shield: z
    .object({
      frontArcDeg: z.number(),
      openMs: z.number().int(),
      deflect: z.enum(['glance', 'mirror']).optional(),
      reflectMul: z.number().min(0).optional(),
      reflectSpeedMul: z.number().positive().max(1).optional(),
      /**
       * Độ khó Khó/Rất khó (mê cung có nhiệm vụ độ khó đó): mai gương chỉ dội loại đạn liệt kê theo ngày/đêm; loại khác xuyên mai và trúng thường.
       * Vắng = dội mọi đạn như bình thường. Loại đạn: physical (cung, súng…), magic (gậy phép, trượng).
       */
      hard: z.object({ day: z.array(z.enum(['physical', 'magic'])), night: z.array(z.enum(['physical', 'magic'])) }).optional(),
    })
    .optional(),
  /** Quái hỗ trợ: phủ khiên 1 đòn (ward) / vòng hồi máu (heal) / tia sửa chữa 1 đồng đội (repair). Không gây sát thương. */
  support: z
    .object({ kind: z.enum(['ward', 'heal', 'repair']), radiusTiles: z.number().positive(), chargeMs: z.number().int(), intervalMs: z.number().int(), healPct: z.number().optional() })
    .optional(),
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
  /** 0.9.6 Song Đoản Đao: số nhát mỗi lần đánh và khoảng cách giữa hai nhát (ms). */
  hits: z.number().int().min(1).optional(),
  hitGapMs: z.number().int().min(0).optional(),
  /** 0.9.6 Móng Vuốt Bóng: cứ `rendEvery` đòn thì đòn đó xé vùng bán kính `rendRadius` (px) quanh người. */
  rendEvery: z.number().int().min(2).optional(),
  rendRadius: z.number().positive().optional(),
  /** Roi Dây Leo: đòn thường trói quái thường `rootMs` (trùm không bị). */
  rootMs: z.number().int().positive().optional(),
});

/**
 * Cân bằng theo số người (Docs/platform/MULTIPLAYER.md §A): một hàng cho mỗi n = 1, 2, 3; MỌI trường bắt buộc.
 * n = 1 là hàng đơn vị (nhân 1, trần tắt) — chơi một mình giống bit trước khi có bảng này.
 * Áp dụng lúc dựng màn bằng `World.partyN` / `resolveLevel(…, partyN)`.
 */
export const PartyScaleRow = z.object({
  // --- quái thường
  enemyCountMul: z.number().positive(),
  /** Cộng vào số quái tối đa mỗi nhóm. */
  groupSizeAdd: z.number().int().min(0),
  enemyHpMul: z.number().positive(),
  enemyDamageMul: z.number().positive(),
  /** Nhân quãng hồi chiêu đòn quái (> 1 = đánh thưa hơn). */
  enemyCooldownMul: z.number().positive(),
  /** Nhân số quái canh lồng/nhiệm vụ. */
  guardCountMul: z.number().positive(),
  /** Trần số quái mỗi màn (điện thoại tầm trung làm host); null = không giới hạn. */
  enemyCapLevel: z.number().int().positive().nullable(),
  // --- ổ sinh quái
  spawnerAliveMax: z.number().int().positive(),
  spawnerTotalMax: z.number().int().positive(),
  spawnerIntervalMul: z.number().positive(),
  // --- địa hình
  hazardRateMul: z.number().positive(),
  trapChanceMul: z.number().positive(),
  mazeSizeMul: z.number().positive(),
  cellSizeAdd: z.number().int().min(0),
  /** Bề rộng tối thiểu của lối nối thường (ô); cửa khóa vẫn 1 ô. */
  corridorWidthMin: z.number().int().min(1).max(3),
  mergeChanceMul: z.number().positive(),
  // --- boss
  bossHpMul: z.number().positive(),
  bossDamageMul: z.number().positive(),
  /** Nhân quãng nghỉ giữa các đòn boss (< 1 = đánh dày hơn). */
  bossRestMul: z.number().positive(),
  /** Số quái phụ boss gọi ở giai đoạn 2 (0 = giữ luật cũ: chỉ Rất khó). */
  bossAdds: z.number().int().min(0),
  /** Số mẫu đòn phối hợp thêm (0 hoặc 1: mỗi boss có đúng một mẫu riêng, `boss/partyPatterns.ts`). */
  bossExtraPatterns: z.number().int().min(0).max(1),
  // --- bảo hiểm
  /** Một đòn tối đa bấy nhiêu % máu tối đa của người bị đánh (1 = tắt). */
  maxHitPct: z.number().positive().max(1),
  // --- luật đội (trước đây hằng trong party.ts)
  downedMs: z.number().int().positive(),
  reviveChannelMs: z.number().int().positive(),
  reviveHpPct: z.number().min(0).max(1),
  riseHpPct: z.number().min(0).max(1),
  reviveIframesMs: z.number().int().min(0),
  helpRangeTiles: z.number().positive(),
  helpCooldownMs: z.number().int().min(0),
  tauntMul: z.number().min(1),
  stickyMs: z.number().int().min(0),
  // --- quái hồi (PARTY-SCALE-02): nhịp nhanh ×rate (1 = nhịp gốc 30 s), trần tổng quái hồi mỗi ván
  foeRespawnRateMul: z.number().positive(),
  foeRespawnTotalMax: z.number().int().positive(),
});
export type PartyScaleRowDef = z.infer<typeof PartyScaleRow>;

export const CombatSchema = z.object({
  /** Mọi đòn quái phải báo trước ít nhất chừng này (Docs/PLAN 4.5) — kiểm khi nạp nội dung. */
  minTelegraphMs: z.number().int(),
  /** 1.0.3 #15: hai vòng khắc chế hệ, mỗi vòng 5 hệ; `cycles[v][i]` mạnh với `cycles[v][i+1]` (vòng khép kín). `strongMul` khi mạnh, `weakMul` khi yếu (bị hệ đứng trước khắc). Khác vòng, hệ ngoài vòng, quái không hệ = ×1. */
  elements: z.object({
    cycles: z.array(z.array(z.string()).length(5)).length(2)
      .refine((c) => new Set(c.flat()).size === c.flat().length, 'một hệ chỉ được nằm một chỗ trong hai vòng')
      .refine((c) => !c.flat().includes('yduoc'), 'Y dược (yduoc) đứng ngoài vòng'),
    strongMul: z.number().gt(1),
    weakMul: z.number().gt(0).lt(1),
  }).optional(),
  /** 1.0.3 #17: phản ứng hệ (`sim/reactions.ts`). `mul` × H; `self` = cộng lên chính quái; `jumps` quái khác trong `rangeTiles` ô; sát thương lan (`jumps`, `area`) mỗi quái nhận một lần mỗi `splashLockMs`. */
  reactions: z.object({
    windowMs: z.number().int().positive(),
    lockMs: z.number().int().positive(),
    splashLockMs: z.number().int().positive(),
    /** R6 «Thuốc Lâu»: bùa Dược Sĩ của bé kích dài thêm chừng này. */
    extendAlchMs: z.number().int().positive(),
    pairs: z.array(z.object({
      id: z.string(),
      els: z.tuple([z.string(), z.string()]),
      mul: z.number().positive(),
      self: z.boolean().optional(),
      stunMs: z.number().int().positive().optional(),
      jumps: z.number().int().positive().optional(),
      rangeTiles: z.number().positive().optional(),
      /** R2: mọi quái trong `rangeTiles` ô (gồm chính nó). */
      area: z.boolean().optional(),
      /** R4: bé kích chạy nhanh thêm `haste` trong `hasteMs`. */
      haste: z.number().positive().optional(),
      hasteMs: z.number().int().positive().optional(),
      /** R5: lây một lớp độc `poisonMs` cho quái khác trong `rangeTiles` ô. */
      poisonMs: z.number().int().positive().optional(),
    })),
  }).optional(),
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
  /** Sát Thủ (S96-10, số tạm sao chép kiếm / búa; cơ chế 3 nhát, quét 120° do thẻ vũ khí). */
  dagger: meleeSwing,
  claw: meleeSwing,
  /** Dược Sĩ (S97-15, bảng số mục 6): vạc nở 360° bán kính 128, 1,35 × 1 đòn, 333 + 340 ms. */
  cauldron: meleeSwing,
  vinewhip: meleeSwing,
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
    z.enum(['bow', 'crossbow', 'gun', 'wand', 'scepter', 'beam_cannon', 'shuriken', 'flask', 'bubbler', 'whistle', 'beaststaff']),
    z.object({
      windupMs: z.number().int(),
      recoverMs: z.number().int(),
      moveFactor: z.number(),
      projectileSpeed: z.number().positive(),
      rangeTiles: z.number().positive(),
      radius: z.number().positive(),
      damageMul: z.number().positive(),
      fx: z.string(),
      /** 0.9.6 Phi Tiêu Bóng: số phi tiêu mỗi lần, góc mở giữa hai phi tiêu (độ), số lần nảy. */
      count: z.number().int().min(1).optional(),
      spreadDeg: z.number().min(0).optional(),
      bounces: z.number().int().min(0).optional(),
      /** 0.9.7 Bình Ném (S97-15, B8): nổ vùng khi đạn trúng / hết tầm (bán kính px, hệ số × damageMul); vắng = 0 như vũ khí cũ. */
      aoeRadius: z.number().int().min(0).optional(),
      aoeMul: z.number().min(0).optional(),
      /** Còi Thú: cứ `beastEvery` đòn thường trúng thì gọi một thú nhỏ, sát thương atk × `beastMul`. */
      beastEvery: z.number().int().min(2).optional(),
      beastMul: z.number().positive().optional(),
    }),
  ),
  shieldBlock: z.object({ frontArcDeg: z.number(), damageTaken: z.number().min(0).max(1) }),
  manaRegenPerSec: z.number().min(0),
  /**
   * Chỉ số phụ + hiệu ứng 6 món bộ nghề trong sim (Docs/balance/BALANCE.md "Chỉ số phụ & hiệu ứng bộ"):
   * trần giảm hồi chiêu / giảm mana / tăng sát thương đạn; khiên định kỳ giữ bao lâu; phép hỗ trợ (sao rơi) mạnh bao nhiêu × atk × value, tầm tìm quái.
   */
  gear: z
    .object({
      cdrCap: z.number().min(0).max(0.8).default(0.4),
      skillCostCap: z.number().min(0).max(0.8).default(0.5),
      rangedDamageCap: z.number().min(0).default(1),
      manaRegenCap: z.number().min(0).default(6),
      shieldMs: z.number().int().positive().default(5000),
      pierceMinMul: z.number().min(0).max(1).default(0.3),
      bonusSpellAtkMul: z.number().min(0).default(4),
      bonusSpellRangeTiles: z.number().positive().default(7),
      bonusSpellRadiusTiles: z.number().positive().default(0.9),
    })
    .prefault({}),
  /** Ngày đêm (Input 9.1) ở vùng có hasDayNight: độ dài pha, thời gian co/giãn tầm nhìn, bán kính nhìn (ô). Vắng → mặc định trong sim/vision. */
  dayNight: z
    .object({
      dayMs: z.number().int().positive(),
      nightMs: z.number().int().positive(),
      transitionMs: z.number().int().min(0),
      dayRadius: z.number().positive(),
      nightRadius: z.number().positive(),
      warnMs: z.number().int().min(0),
    })
    .refine((d) => d.transitionMs <= Math.min(d.dayMs, d.nightMs), { message: 'transitionMs không được dài hơn dayMs/nightMs' })
    .optional(),
  /** Hệ số chỉ số boss theo id (cân bằng cấp 10–50, Docs/balance/BALANCE.md): nhân lên HP/Tấn công/Phòng thủ gốc trong sim/boss. Vắng = ×1. */
  bossScale: z
    .record(z.string(), z.object({ hp: z.number().positive().default(1), atk: z.number().positive().default(1), def: z.number().positive().default(1) }))
    .default({}),
  /**
   * CREEP-X3 (IN-50) + BAL-08 (K-251227-190): quái khi ván bật `WorldOptions.creepLive` (chơi thật, một mình và chơi chung; sim/bot/golden không bật). Không đụng boss.
   * Quái cơ bản: hp/atk nhân máu/công; speed nhân tốc chạy và tầm phát hiện; react chia quãng hồi đòn. Vắng = ×1.
   * Tinh anh (thay hp/atk của quái cơ bản): eliteHp/eliteAtk nhân lên chỉ số tinh anh sẵn có (Enemy: ×2,2 máu, ×1,45 công). Vắng = ×1.
   * Sàn theo nhân vật (chênh cấp): minHits = máu quái cơ bản ≥ minHits đòn đánh thường của người mạnh nhất (tinh anh: ×eliteHp) → quái thấp cấp không bị một chém;
   * minHitPct = một đòn quái ≥ tỉ lệ này của máu tối đa nhân vật (quái thấp cấp không vô hại). 0 = tắt.
   */
  creepLiveScale: z
    .object({
      hp: z.number().positive().default(1),
      atk: z.number().positive().default(1),
      speed: z.number().positive().default(1),
      react: z.number().positive().default(1),
      eliteHp: z.number().positive().default(1),
      eliteAtk: z.number().positive().default(1),
      minHits: z.number().min(0).default(0),
      minHitPct: z.number().min(0).max(1).default(0),
      /** K-251230-490: màn có cấp quái < fromLevel thì không áp creepLive (bé mới ở màn đầu không bị hạ liên tục). 0 = áp mọi cấp như cũ. */
      fromLevel: z.number().int().min(0).default(0),
      /** K-251230-514 (2A): bậc theo cấp màn; màn cấp ≥ from lấy hp/atk/minHitPct của bậc cao nhất khớp. */
      tiers: z.array(z.object({ from: z.number().int().min(1), hp: z.number().positive(), atk: z.number().positive(), minHitPct: z.number().min(0).max(1), minHits: z.number().min(0).optional() })).optional(),
    })
    .prefault({}),
  /** K-251231-587: bản sắc 3 nghề chính, CHỈ áp khi cờ classKit (live). atkSpeed: chia thời gian vung/thu đòn thường; projSpeed: nhân tốc đạn; dmgMul: nhân mọi sát thương gây ra; dmgTakenMul (K-608): nhân sát thương NHẬN vào sau giáp (đòn chí tử không áp). Vắng = 1. */
  classIdentity: z.record(z.string(), z.object({ atkSpeed: z.number().min(0.5).max(3).default(1), projSpeed: z.number().min(0.5).max(3).default(1), dmgMul: z.number().min(0.5).max(3).default(1), dmgTakenMul: z.number().min(0.2).max(1).default(1) })).optional(),
  /**
   * Luật người chơi + boss/tinh anh khi ván bật `WorldOptions.creepLive` (BAL-08 / MONSTER-MECHANICS, K-251227-214). Vắng = không đổi.
   * regenMul: nhân hồi máu nền nghề (Hộ vệ 1%/s → 0,5%/s); regenOtherPct: hồi nền nghề không có (%/s); cả hai CHỈ khi `regenIdleMs` không trúng đòn/đánh trúng.
   * iframesMs: bất tử sau trúng đòn; gearShieldMax: trần khiên bộ (% máu); bossHp/bossAtk: nhân boss; lethalMs: báo trước tối thiểu đòn chí tử (boss).
   */
  liveRules: z
    .object({
      regenMul: z.number().min(0).default(1),
      regenOtherPct: z.number().min(0).default(0),
      regenIdleMs: z.number().int().min(0).default(0),
      iframesMs: z.number().int().min(0).optional(),
      gearShieldMax: z.number().min(0).max(1).default(1),
      bossHp: z.number().positive().default(1),
      bossAtk: z.number().positive().default(1),
      lethalMs: z.number().int().min(0).default(0),
      bossPhaseMs: z.number().int().min(0).default(0),
      potionCdMs: z.number().int().min(0).default(0),
      /** Boss: trần một đòn (% máu tối đa) ở vùng có bossHitCap khi creepLive: một mình / đội ≥ 2 (0 = giữ cũ). */
      bossHitPct: z.number().min(0).max(1).default(0),
      bossHitPctParty: z.number().min(0).max(1).default(0),
      /** Lộ lõi sau pha vô địch (ms, nhận ×exposedDamageMul) và vòng chí tử cuối pha (bán kính px). */
      exposedMs: z.number().int().min(0).default(0),
      bossPhaseLethalRadius: z.number().positive().default(220),
      /** Quái thường 💨 (mạnh): công nhân heavyMul; báo trước ms theo id quái (cờ live). */
      heavyEnemies: z.array(z.string()).default([]),
      heavyMul: z.number().positive().default(1),
      /** Khiên cầm tay đỡ đòn 💨 (hệ số nhận sát thương; 0 = dùng shieldBlock.damageTaken). */
      /** Đội 2..6 người: nhân thêm lên máu quái cơ bản và sàn minHits (partyScale đã nhân máu theo người; thiếu = ×1). */
      partyCreepMul: z.array(z.number().positive()).default([]),
      /** Hồi chiêu đòn chí tử của boss (ms): đòn đến sớm hơn thì chỉ là đòn mạnh 💨 (không chí tử). */
      lethalCdMs: z.number().int().min(0).default(0),
      heavyShieldMul: z.number().min(0).max(1).default(0),
      telegraphMs: z.record(z.string(), z.number().int().positive()).default({}),
      eliteLethalMs: z.number().int().min(0).default(0),
      eliteLethalCdMs: z.number().int().min(0).default(0),
      eliteLethalRadius: z.number().positive().default(120),
      eliteShieldMs: z.number().int().min(0).default(0),
      eliteShieldAt: z.array(z.number().min(0).max(1)).default([]),
      /** 0.7.11 sàn công (live): đòn boss (Dễ) ≥ bossVsCreep × đòn quái mạnh nhất cùng vùng/cấp; đòn tinh anh ≥ eliteVsCreep × quái thường cùng loại. 0 = tắt. */
      bossVsCreep: z.number().min(0).default(0),
      eliteVsCreep: z.number().min(0).default(0),
    })
    .prefault({}),
  /**
   * BOSS-DIFFICULTY (K-251227-220, creepLive): mức Vừa = `hard`, Khó = `very_hard` của bộ chọn Hành trình; Dễ (`medium`) = số liệu live hiện tại, không đổi.
   * Thay (không nhân chồng) hệ số makeHard cũ. teleMul nhân báo trước boss không chí tử (sàn 700 ms); ults[n-1] = [số đòn chí tử cuối pha, số vòng đỏ đồng thời].
   */
  bossDifficulty: z
    .record(
      z.string(),
      z.object({
        hp: z.number().positive(),
        atk: z.number().positive(),
        teleMul: z.number().positive(),
        lethalMs: z.number().int().positive(),
        lethalCdMs: z.number().int().positive(),
        exposedMs: z.number().int().min(0),
        hitPct: z.number().min(0).max(1),
        hitPctParty: z.number().min(0).max(1),
        ults: z.array(z.tuple([z.number().int().positive(), z.number().int().positive()])),
        /** K-251227-233/237 (0.7.11, creepLive): sát thương tối thiểu theo % máu tối đa của bé (đòn thường / chiêu / đòn nặng 💨), boss hồi % máu tối đa khi bé ngã, combo 3 đòn mỗi `comboEveryMs`, tốc đánh (nghỉ giữa đòn ÷) và tốc chạy ×. Vắng = không đổi. */
        hitBasicPct: z.number().min(0).max(1).default(0),
        hitSkillPct: z.number().min(0).max(1).default(0),
        hitHeavyPct: z.number().min(0).max(1).default(0),
        healPct: z.number().min(0).max(1).default(0),
        comboEveryMs: z.number().int().min(0).default(0),
        /** PD-982: báo trước đòn 1–2 của combo (ms); đòn 3 luôn 800. */
        comboTeleMs: z.number().int().positive().default(400),
        atkSpeed: z.number().positive().default(1),
        moveSpeed: z.number().positive().default(1),
        /** K-251227-234 (0.7.12, creepLive): chiêu 🛡 Gọi giáp (báo trước `armorWarnMs`, bất tử `armorMs`, hồi `armorCdMs`; 0 = tắt) và hồi máu khi yên (`idleHealPct` máu tối đa mỗi giây sau `idleHealAfterMs` không nhận sát thương). */
        armorMs: z.number().int().min(0).default(0),
        armorCdMs: z.number().int().min(0).default(0),
        armorWarnMs: z.number().int().min(0).default(0),
        idleHealPct: z.number().min(0).max(1).default(0),
        idleHealAfterMs: z.number().int().min(0).default(0),
      }),
    )
    .default({}),
  /** PD-634: trần tổng quái thường khi chơi một mình, theo id vùng (vắng = không trần). */
  soloEnemyCap: z.record(z.string(), z.number().int().positive()).default({}),
  /** 0.9.6 (S96-08): tàng hình — boss chỉ giảm ưu tiên bé đang ẩn (hệ số nhân lên đe dọa); đòn hiểm tính khi góc quái nhìn ↔ quái → bé lớn hơn `backstabArcDeg`. */
  stealth: z.object({ bossPriorityMul: z.number().gt(0).max(1), backstabArcDeg: z.number().min(90).max(180) }).default({ bossPriorityMul: 0.5, backstabArcDeg: 120 }),
  /** 0.9.7 (S97-19, US-097G-1, PD-678): Giáp Cỗ Máy [TẠM, PD-664]. Trần sát thương cỗ máy mỗi giây = floor(maxHp × capPct × diff[mức boss]); phần dư lên thanh, thanh ≥ breakMul × cap thì vỡ giáp (choáng `stunMs`, hồi `breakCdMs*` từ lúc vỡ). Khoá phẳng; vắng khoá = lỗi nạp, không rơi về mặc định. */
  engineArmor: z.object({
    capPctBoss: z.number().gt(0).max(1),
    capPctElite: z.number().gt(0).max(1),
    diff: z.object({ medium: z.number().gt(0).max(1), hard: z.number().gt(0).max(1), very_hard: z.number().gt(0).max(1) }).strict(),
    breakMul: z.number().positive(),
    stunMs: z.number().int().min(0),
    breakCdMsBoss: z.number().int().min(0),
    breakCdMsElite: z.number().int().min(0),
  }).strict(),
  /** Cân bằng theo số người (khóa "1".."6"; 4–6 tuỳ chọn, thiếu hàng thì lỗi lúc dựng màn đội cỡ đó). */
  partyScale: z.object({ '1': PartyScaleRow, '2': PartyScaleRow, '3': PartyScaleRow, '4': PartyScaleRow.optional(), '5': PartyScaleRow.optional(), '6': PartyScaleRow.optional() }),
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
  /** Câu mô tả ngắn (≤ 12 từ) cho pop-up chiêu (DES-SKILL-01). */
  descShort: z.string().optional(),
  /** Dạng biến thể (Sách biến thể, Docs/product/PROPOSAL-SACH.md): id kỹ năng gốc cùng phím/gói. Chỉ dùng khi người chơi chọn dạng này. */
  variantOf: z.string().optional(),
  /** S98-27: chiêu mượn hình (icon, clip hiệu ứng) của chiêu này (chiêu nhập môn lấy chiêu mốc 10). */
  art: z.string().optional(),
  /** 0.9.6 S96-09: hệ của chiêu (id trong `combat.elements`); chỉ đọc khi `WorldOptions.elements` bật. Chiêu mốc và chiêu T4 được ghi đè lúc nạp (`content/index.ts`): suy từ `line` / Lối. */
  element: z.string().optional(),
});
export type SkillDef = z.infer<typeof SkillSchema>;

/**
 * Nghề + chiêu mốc mới (Docs/design/CLASS-SKILL-PROPOSAL.md v1.02). Chỉ đọc khi cờ `classKit` bật; `classes.json` / `skills.json` giữ nguyên.
 * Chiêu mốc = SkillDef + dòng (`line`) + cấp mở (`level`: 10/20/30/40/50); `kitOnly` = chiêu mới (không có trong skills.json); `from` = id chiêu cũ được giữ.
 */
export const KitLineSchema = z.object({ id: z.string(), name: z.string() });
export const KitClassSchema = z.object({
  id: ClassId,
  baseStats: statBlock,
  growth: statBlock,
  baseSpeed: z.number().positive(),
  /** Hồi mana/giây thay `combat.manaRegenPerSec` của nghề này. */
  manaRegen: z.number().min(0),
  /** Hồi máu: tỉ lệ HP tối đa mỗi giây. */
  hpRegenPct: z.number().min(0).max(0.2),
  /** Giảm hồi chiêu cố định của nghề (cộng với đồ, tổng kẹp ở combat.gear.cdrCap). */
  cdr: z.number().min(0).max(0.4),
  /** Chí mạng nội suy tuyến tính cấp 1 → maxLevel: [cấp 1, cấp tối đa]. */
  crit: z.object({ rate: z.tuple([z.number().min(0).max(1), z.number().min(0).max(1)]), mul: z.tuple([z.number().min(1), z.number().min(1)]) }),
  /** Đòn thường và chiêu bắn xuyên hết quái. */
  pierce: z.boolean(),
  /** Hệ số sát thương đòn thường (nội tại Hộ vệ +15% = 1,15). */
  basicMul: z.number().min(0.1).max(3),
  /** 0.9.6 Sát Thủ: hệ số đòn hiểm (×2,5); vắng = không có đòn hiểm. */
  backstabMul: z.number().min(1).max(10).optional(),
  lines: z.array(KitLineSchema).min(1),
});
export const KitSkillSchema = SkillSchema.omit({ variantOf: true }).extend({
  line: z.string(),
  level: z.number().int().min(1),
  kitOnly: z.boolean(),
  from: z.string().optional(),
  note: z.string().optional(),
});
/** Chiêu theo loại vũ khí (IN-59 phương án B): `weapon` = loại vũ khí (hammer…), `counterpart` = id chiêu gốc (trong `skills`) mà nó thay khi cầm vũ khí đó. */
/** `variantOf` (tuỳ chọn) = id chiêu vũ khí gốc mà đây là dạng biến thể (WEAPON-SKILL-VARIANTS); cờ dạng khóa theo `counterpart`. */
export const KitWeaponSkillSchema = KitSkillSchema.extend({ weapon: z.string(), counterpart: z.string(), variantOf: z.string().optional() });
export const ClassKitSchema = z.object({
  _note: z.string().optional(),
  classes: z.array(KitClassSchema),
  skills: z.array(KitSkillSchema),
  weaponSkills: z.array(KitWeaponSkillSchema).default([]),
});
export type KitClassDef = z.infer<typeof KitClassSchema>;
export type KitSkillDef = z.infer<typeof KitSkillSchema>;
export type KitWeaponSkillDef = z.infer<typeof KitWeaponSkillSchema>;
export type ClassKitDef = z.infer<typeof ClassKitSchema>;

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
  /** Mẫu của nghề cờ `cls2` (Sát Thủ): chỉ được chọn khi người nhận là Sát Thủ, nên bảng rơi / cửa hàng của 3 nghề cũ y như 0.9.5. */
  cls2Only: z.boolean().optional(),
  /** Mẫu của nghề cờ `cls3` (Dược Sĩ, S97-12): như `cls2Only`, chỉ được chọn khi người nhận là Dược Sĩ. */
  cls3Only: z.boolean().optional(),
  /** Mẫu của nghề cờ `cls4` (Người Gọi Thú, GT-1): chỉ được chọn khi người nhận là Người Gọi Thú. */
  cls4Only: z.boolean().optional(),
  /** Chỉ nhận qua quà mốc nhiệm vụ (Vũ Khí Dẫn Lối) — không rơi, không bán, không craft. */
  questOnly: z.boolean().default(false),
  /** Vật phẩm nhiệm vụ (US-M4X-15, PD-426): không bán / vứt / tự bán / rơi ngẫu nhiên — chặn ở tầng nghiệp vụ. */
  quest: z.boolean().optional(),
  /** Khung icon riêng trong atlas icons_items (vd bộ vùng `set_<setId>_<slot>`); thiếu → icon theo loại vũ khí / ô. */
  icon: z.string().optional(),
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
  /** Bộ nghề (quà mốc/rương "món bộ" chọn theo nghề). Bộ vùng không có. */
  classAffinity: ClassId.optional(),
  /** Hệ của bộ (Bóng Đêm Sao = 'am'); chỉ nhãn, S96-09 mới đọc. */
  element: z.string().optional(),
  /** Bộ vùng (B10): rơi/rèn ở vùng này; boss vùng có `loot.boss.regionSetChance` ra món bộ vùng. */
  regionId: z.string().optional(),
  slots: z.array(SlotId).min(2),
  bonuses: z.array(z.object({ pieces: z.number().int().min(1), text: z.string(), effects: z.array(SetEffectSchema).min(1) })),
});
export type EquipmentSetDef = z.infer<typeof EquipmentSetSchema>;

/** SET-TIER-COLOR v1.02: 4 nấc màu (thấp → cao, hệ số 1,1–1,4); mốc 2/4/6/8/10/12 = bySet[bộ][mốc] × hệ số nấc, mốc 2 cộng thêm thưởng nấc 2–5% (cờ SET_TIER_LIVE). */
const StatPctMap = z.record(z.string(), z.number());
export const SetTiersSchema = z.object({
  tierOrder: z.array(z.string()),
  tiers: z.record(z.string(), z.object({ name: z.string(), unit: z.number(), mult: z.number().positive(), icon: z.string(), color: z.string() })),
  /** K-251231-611: màu nấc theo hệ của bộ (sets.element), ghi đè tiers[nấc].color. */
  colorByElement: z.record(z.string(), z.record(z.string(), z.string())).optional(),
  pieces2: z.object({ stat: z.record(z.string(), z.string()), pctByTier: StatPctMap }),
  bySet: z.record(z.string(), z.record(z.string(), StatPctMap)),
  extras12: z.record(z.string(), StatPctMap),
  display: z.object({ alwaysShowMilestones: z.array(z.number().int()), unlockedSlotsToday: z.number().int() }),
});
export type SetTiersDef = z.infer<typeof SetTiersSchema>;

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
  /** Vật phẩm nhiệm vụ (US-M4X-15, PD-426): người chơi không dùng / bán nhầm được. */
  quest: z.boolean().optional(),
});
export type ConsumableDef = z.infer<typeof ConsumableSchema>;

const rarityWeights = z.record(RarityId, z.number().min(0));
export type RarityWeights = z.infer<typeof rarityWeights>;

export const LootSourceKind = z.enum(['enemy', 'elite', 'boss', 'chest', 'treasure']);
export type LootSourceKind = z.infer<typeof LootSourceKind>;

/** Bảng rơi mới (K-250, LOOT-BOSS-ELITE §5) — chỉ dùng khi `lootLive` bật. Khóa độ khó = id QuestDifficulty (medium=Dễ, hard=Vừa, very_hard=Khó). */
const liveWeights = z.partialRecord(RarityId, z.number().min(0));
const liveTier = z.object({
  /** Số món chắc chắn. */
  min: z.number().int().min(1),
  /** Xác suất thêm 1 món nữa (tối đa min + 1). */
  bonusChance: z.number().min(0).max(1),
  /** Bảng độ hiếm của món số 1 khi boss lần đầu (chắc ≥ Tím). */
  first: liveWeights.optional(),
  /** Bảng độ hiếm các món còn lại. */
  w: liveWeights,
});
const prob = z.number().min(0).max(1);
const liveByDiff = z.record(z.string(), liveTier);
export const LootLiveSchema = z.object({
  elite: liveByDiff,
  bossFirst: liveByDiff,
  bossRepeat: liveByDiff,
  /** N lần hạ boss chưa rơi Huyền thoại+ thì món 1 chắc là Huyền thoại. */
  pity: z.record(z.string(), z.number().int().min(1)),
  /** US-093-8 (0.9.3): quái thường có đồ / vật tiêu hao nhiều hơn (chỉ khi cờ bật; cờ tắt = `sources.enemy`). Thiếu khoá = tải lỗi. */
  enemy: z.object({ equipChance: prob, consumableChance: prob }),
  /** Trang sách kỹ năng từ quái (cùng luật `page:skill`): xác suất mỗi quái / tinh anh, số trang boss lần đầu, boss lần lặp, trần mỗi màn. */
  page: z.object({ enemy: prob, elite: prob, bossFirst: z.number().int().min(0), bossRepeat: prob, maxPerRun: z.number().int().min(0) }),
  /** Hệ số vàng quái / tinh anh / boss (không sửa `enemies.json`). */
  goldMultiplier: z.number().positive(),
  /** AC-E1-5-13: hệ số EXP boss (chỉ khi cờ bật). */
  bossExpMultiplier: z.number().positive(),
  /** AC-E1-5-15: số mảnh `shards` cộng thêm mỗi lần hạ boss (chỉ khi cờ bật). */
  bossShardBonus: z.number().int().min(0),
});
export type LootLive = z.infer<typeof LootLiveSchema>;

export const LootSchema = z.object({
  /** Cờ live: tắt (mặc định) = bảng cũ y nguyên. */
  lootLive: z.boolean().default(false),
  live: LootLiveSchema.optional(),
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
    /** Mảnh cộng thêm mỗi vùng sau Rừng (vùng thứ i: + (i − 1) × giá trị) — công thức vùng sau đắt hơn. */
    shardsPerRegion: z.number().int().min(0).default(0),
    /** Xác suất món bảo đảm của boss là một món bộ vùng (sets.json có regionId). */
    regionSetChance: z.number().min(0).max(1).default(0),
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
  /** Cờ mở công thức (mặc định "recipe:<id>"). Nhiều công thức một vùng dùng chung cờ nhiệm vụ SQ-REN. */
  unlockFlag: z.string().optional(),
});
export type RecipeDef = z.infer<typeof RecipeSchema>;

// ---------------------------------------------------------------- Nhiệm vụ cốt truyện (Story/02_de_cuong_150_trang.md)
export const StageType = z.enum(['defeat', 'light', 'visit', 'pickup', 'rescue', 'clue', 'elite', 'treasure', 'escort', 'boss', 'skill', 'rotate', 'sequence', 'spawner', 'anchor', 'together', 'role']);
export type StageType = z.infer<typeof StageType>;

const StoryStageBase = z.object({
  type: StageType,
  /** Câu mục tiêu hiện trên HUD. */
  label: z.string(),
  /** Số lượng (đèn, quái, điểm tương tác, điểm dừng…). */
  target: z.number().int().min(1),
  /** Chỉ số các bước phải xong trước (chỉ gạt/nhặt/mở được sau khi các bước đó xong). */
  after: z.array(z.number().int().min(0)).optional(),
  /** Số quái canh quanh mỗi vật thể (rescue/pickup). */
  guards: z.number().int().min(0).optional(),
  /** Loại điểm tương tác (nhãn/biểu tượng): lever, latch, station, post, mirror… */
  mark: z.string().optional(),
  /** Bước visit: nhãn từng vật xoay vòng (Hành lang bẫy Khó: 2 loại cơ cấu) — US-M4GEAR-21. */
  marks: z.array(z.string()).min(1).optional(),
  /** Bước visit: số vật thêm ngoài target (chọn đường, làm đủ target là xong). */
  extra: z.number().int().min(0).optional(),
  /** Bước visit: ưu tiên ô lớn có ≥ N lối vào (cổng cần bảo vệ) — US-M4GEAR-20. */
  junction: z.number().int().min(1).optional(),
  /** Bước visit cuối hành lang: chỉ số bước có cơ cấu bẫy (mỗi cơ cấu gắn một bẫy vùng trên lối tới đây). */
  trapsOf: z.number().int().min(0).optional(),
  /** Bước defeat giữ cổng: số đợt quái (đợt sau xuất hiện khi đợt trước hạ hết), số lối vào quanh cổng, luân phiên lối theo đợt. */
  waves: z.number().int().min(1).optional(),
  lanes: z.number().int().min(1).optional(),
  rotate: z.boolean().optional(),
  /** Bước xoay: số nấc mỗi vật (gương 4, ghi ray 2, mặt số 16…). */
  states: z.number().int().min(2).max(24).optional(),
  /** Bước xoay: nấc đích cố định (vd mặt số ô 13); vắng = mỗi vật một đích theo ký hiệu. */
  goal: z.number().int().min(0).optional(),
  /** Hộ tống (hợp đồng): số ga có phục kích (2 quái mỗi ga, thuộc bước) — US-M4SWAMP-19. */
  ambush: z.number().int().min(0).optional(),
  /** Theo dấu: số dấu giả thêm vào (đi dấu giả không tiến bước) — US-M4SWAMP-21. */
  fakes: z.number().int().min(0).optional(),
  /** Bước đội `together` (E2-9): cửa sổ ms để N bé khác nhau cùng gạt; sim nâng lên tối thiểu 1500. */
  windowMs: z.number().int().min(1).optional(),
  /** Bước elite của Thử Luyện Trấn Phái (US-093-4a, PD-570): tên + icon boss tinh anh, hiện ở thẻ Thử Luyện và hộp cảnh báo (`label` là câu "Hạ …"). */
  bossName: z.string().optional(),
  bossIcon: z.string().optional(),
});
/** R2 (Ben REVIEW-E2-9): vai sai chính tả / `windowMs` ở bước không phải `together` lộ lúc nạp dữ liệu, không đợi bé vào màn. */
export const StoryStageSchema = StoryStageBase.superRefine((st, ctx) => {
  if (st.type === 'role' && !(COOP_ROLES as readonly string[]).includes(st.mark ?? '')) ctx.addIssue({ code: 'custom', path: ['mark'], message: `bước role: vai "${st.mark ?? ''}" không hợp lệ (${COOP_ROLES.join(', ')})` });
  if (st.windowMs !== undefined && st.type !== 'together') ctx.addIssue({ code: 'custom', path: ['windowMs'], message: 'windowMs chỉ dùng cho bước together' });
});
export type StoryStage = z.infer<typeof StoryStageSchema>;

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
  /** Hợp đồng nhiều bước (bible v1.2 mục 10): mỗi độ khó một chuỗi bước như nhiệm vụ cốt truyện; thưởng khi xong cả chuỗi. */
  stages: z.object({ medium: z.array(StoryStageSchema).min(1), hard: z.array(StoryStageSchema).min(1), very_hard: z.array(StoryStageSchema).min(1) }).optional(),
});
export type QuestTemplate = z.infer<typeof QuestTemplateSchema>;

export const QuestsSchema = z.object({
  /** rewardMul = hệ số EXP, goldMul = hệ số vàng theo độ khó (bible 8.2). */
  difficulties: z.array(z.object({ id: QuestDifficulty, name: z.string(), rewardMul: z.number().positive(), goldMul: z.number().positive() })).length(3),
  /** Hợp đồng lặp (bible 10): vàng = goldShare × floor10(G(L) × goldMul), G(L) = a + bL + cL²;
   *  EXP = expShare × floor10(expRate × EXP_lên_cấp(L) × rewardMul). L = cấp màn (kẹp trong vùng). */
  reward: z.object({
    goldShare: z.number().positive(),
    expShare: z.number().positive(),
    expRate: z.number().positive(),
    gold: z.object({ a: z.number(), b: z.number(), c: z.number() }),
    /** Trang sách kỹ năng theo độ khó cho các mẫu có thưởng "sách" trong bảng RQ (bible 10; Docs/product/PROPOSAL-SACH.md). */
    pages: z.object({ templates: z.array(z.string()), byDifficulty: z.record(QuestDifficulty, z.number().int().min(0)) }).optional(),
  }),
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

/** Chuỗi nhiệm vụ Lời Nhắn L1–L5 (US-090-8/10, PD-485/486). `live` = cờ MAP_SKIN_LIVE (tắt = như 0.8.3). */
export const QUEST_STEP_TYPES = ['light', 'visit', 'rotate', 'sequence', 'spawner', 'anchor', 'escort', 'elite', 'defeat', 'pickup'] as const;
export const QuestChainsSchema = z.object({
  live: z.boolean().default(false),
  chains: z.array(
    z.object({
      id: z.string().min(1),
      /** Vùng đích: chơi ván và tính thưởng ở đây (bước ở làng cũng chơi ở vùng này). */
      region: z.string().min(1),
      /** Nhiệm vụ cốt truyện phải xong để mở; vắng = vùng đích đã mở. */
      unlock: z.object({ story: z.string().min(1) }).optional(),
      steps: z
        .array(z.object({ template: z.enum(QUEST_STEP_TYPES), variant: z.string().min(1), region: z.string().min(1) }))
        .length(3),
      reward: z.object({ level: z.number().int().min(1), flag: z.string().min(1).optional() }),
    }),
  ),
});
export type QuestChainsConfig = z.infer<typeof QuestChainsSchema>;



export const StoryGrantsSchema = z.object({
  flags: z.array(z.string()).optional(),
  /** Khóa vật phẩm đếm → số lượng, dạng "mat:moss_shard" / "use:potion_hp". */
  stacks: z.record(z.string(), z.number().int().positive()).optional(),
  /** Trang bị mốc: mỗi slot một món hợp nghề. */
  gear: z.object({ rarity: z.string(), level: z.number().int().min(1), slots: z.array(z.string()).min(1) }).optional(),
  /** Quà mốc tuyến chính (bible v1.2 mục 7.1): vũ khí Dẫn Lối theo nghề + món bộ của nghề (`set`) + món thường (`other`), cấp/độ hiếm cố định. */
  milestone: z
    .object({
      level: z.number().int().min(1).max(50),
      rarity: z.string(),
      /** Tên phiên bản (Mầm Sáng, Rễ Bền…) — hiện sau tên món. */
      title: z.string(),
      set: z.array(z.string()).default([]),
      other: z.array(z.string()).default([]),
    })
    .optional(),
  /** "Rương chọn 1 món": tặng 1 món hợp nghề ở slot ngẫu nhiên. */
  chest: z
    .object({
      rarity: z.string(),
      level: z.number().int().min(1),
      /** Lựa chọn hiện cho người chơi (bible 8.2: hiện rõ, chỉ nhận một): ô trang bị, `set:<ô>` (món bộ của nghề),
       *  `missing` (ô đang trống), `pages:<n>` (trang sách kỹ năng), `book:<id>` (sách biến thể). */
      options: z.array(z.string()).optional(),
    })
    .optional(),
  /** Trang sách kỹ năng (chưa có vật phẩm trong game — ghi nhận cờ `pages`). */
  pages: z.number().int().min(0).optional(),
  note: z.string().optional(),
});

export const StoryQuestSchema = z.object({
  id: z.string(),
  /** main = tuyến chính tăng cấp; side = phụ có truyện; epilogue = kết truyện (EP01, chơi ở làng). */
  kind: z.enum(['main', 'side', 'epilogue']),
  chapter: z.number().int().min(1).max(10),
  /** Tập truyện tranh tương ứng (vd "1.0", "2.3"). */
  episode: z.string(),
  region: z.string(),
  title: z.string(),
  /** NPC giao/nhận (mã NPC trong dialogues). */
  giver: z.string(),
  minLevel: z.number().int().min(1).max(50),
  prereq: z.array(z.string()),
  exp: z.number().int().min(0),
  gold: z.number().int().min(0),
  steps: z.array(z.string()).min(1),
  rewardText: z.string().optional(),
  /** Câu hướng dẫn người chơi nguyên văn từ bible (player_guidance). */
  guide: z.string().optional(),
  stages: z.array(StoryStageSchema).min(1),
  grants: StoryGrantsSchema,
});
export type StoryQuest = z.infer<typeof StoryQuestSchema>;

/** Nhiệm vụ đội (E2-10, PD-610): như nhiệm vụ cốt truyện, kèm cờ tính năng `coopQuests` (chỉ hiện khi mọi bé trong ván có cờ `coop`). */
export const CoopQuestSchema = StoryQuestSchema.extend({
  flag: z.literal('coopQuests'),
  /** K-310: đã ra mắt (công tắc riêng từng nhiệm vụ). Vắng = khoá. */
  open: z.boolean().default(false),
  /** TECH-103: cờ máy bạn phải có (đi trên dây, ≤ 8 chữ); mỗi vùng tối đa một nhiệm vụ đội. */
  peer: z.string().min(1).max(8),
  /** Tên hình thẻ ở sảnh. */
  card: z.string().min(1),
  /** Câu giới thiệu đọc thành tiếng (PD-1109); vắng = dùng câu của trò 🔦. */
  line: z.string().min(1).optional(),
});
export type CoopQuest = z.infer<typeof CoopQuestSchema>;

export const StoryLineSchema = z.object({ who: z.string(), text: z.string() });
export type StoryLine = z.infer<typeof StoryLineSchema>;
export const StoryDialogueSchema = z.object({ intro: z.array(StoryLineSchema), outro: z.array(StoryLineSchema) });

export const StorySchema = z.object({
  quests: z.array(StoryQuestSchema),
  /** Lời thoại theo mã nhiệm vụ (chưa có → dùng tóm tắt mặc định). */
  dialogues: z.record(z.string(), StoryDialogueSchema).default({}),
  npcs: z.record(z.string(), z.object({ name: z.string(), role: z.string() })).default({}),
});
export type StoryConfig = z.infer<typeof StorySchema>;

/** NPC (tên/vai đọc từ `npcs.json` → đổi tên không cần sửa code). `id` = mã sprite/ô trong làng, `storyId` = mã người nói trong story.json. */
export const NpcSchema = z.object({
  id: z.string(),
  storyId: z.string().optional(),
  name: z.string().min(1),
  role: z.string().default(''),
  /** Nhãn ngắn dưới tên ở làng ("Cửa hàng", "Nhiệm vụ vùng"…); rỗng = chỉ tên. */
  label: z.string().default(''),
  /** Bấm E làm gì: shop/craft/board/help/bag/pet; `region` = trạm nhiệm vụ vùng (nhận nhiệm vụ của NPC này); `none` = không đứng ở làng. */
  service: z.enum(['shop', 'craft', 'board', 'help', 'bag', 'pet', 'region', 'none']),
  /** Vùng của trạm (NPC chỉ có mặt ở làng khi vùng đã mở). */
  region: z.string().optional(),
  /** Cờ cần có để NPC xuất hiện (vd Gấu Rêu sau khi được thanh tẩy). */
  requires: z.string().optional(),
  /** Cờ cứu (US-M4X-23/24): chưa có cờ = mắc kẹt, lõi tắt; có cờ = đã cứu, lõi bật. Không ảnh hưởng việc có mặt ở làng. */
  rescuedFlag: z.string().optional(),
  /** Ô đứng trong làng. */
  at: z.tuple([z.number().int(), z.number().int()]).optional(),
});
export type NpcDef = z.infer<typeof NpcSchema>;

/** Pet đồng hành: chức năng cốt lõi như nhau, khác cách di chuyển (số liệu [cân bằng]). */
export const PetDefSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  move: z.string(),
  color: z.string(),
  speed: z.number().positive(),
  /** Bán kính vùng sáng (ô). */
  light: z.number().positive(),
  /** Bay xuyên góc tường (không va chạm). */
  flies: z.boolean(),
  /** Vị trí muốn đứng so với anh hùng (ô): lệch ngang / lùi sau (âm = bay phía trước). */
  side: z.number(),
  behind: z.number(),
  /** Đỉnh đầu so với điểm neo sprite (px) — chỗ đặt phụ kiện ngoại hình. */
  headY: z.number().default(-52),
});
export type PetDef = z.infer<typeof PetDefSchema>;

/** US-090: bộ map (chỉ đổi hình). `soon` = chưa có atlas: ẩn thẻ, vẽ Gốc. */
export const MapSkinSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  icon: z.string().min(1),
  soon: z.literal(true).optional(),
  regions: z.record(z.string(), z.object({ tileset: z.string().min(1) })).refine((r) => Object.keys(r).length >= 1, 'regions: cần ≥ 1 vùng'),
  unlock: z.object({ flag: z.string().regex(/^boss:[a-z_]+$/, 'unlock.flag chỉ dạng boss:<id>') }).optional(),
});
export type MapSkinDef = z.infer<typeof MapSkinSchema>;

export const PetsSchema = z.object({
  minLevel: z.number().int().min(1),
  pets: z.array(PetDefSchema).min(1),
  /** Ngoại hình pet (phần thưởng nhiệm vụ PET): mở bằng cờ, áp lên mọi pet. */
  skins: z.array(z.object({ id: z.string(), name: z.string(), tint: z.string(), flag: z.string() })),
});
export type PetsConfig = z.infer<typeof PetsSchema>;

/** Đợt 3A: Sổ Quái (ngưỡng tem), Tí Tách lớn lên (điểm chiến công → 3 chặng), rèn theo nhịp (cửa sổ thời gian). Thuần trang trí. */
export const AlbumSchema = z.object({
  stickers: z.object({
    /** Số quái cùng loại hạ để có tem thường. */
    normalKills: z.number().int().min(1),
    /** Số tinh anh cùng loại hạ để tem viền vàng. */
    eliteKills: z.number().int().min(1),
    /** Số lần thanh tẩy boss để có tem mắt xanh. */
    bossPurify: z.number().int().min(1),
  }),
  petGrowth: z.object({
    /** Điểm chiến công: mỗi lần thanh tẩy boss / hoàn thành nhiệm vụ phụ khi đang đi cùng pet. */
    bossPoints: z.number().int().min(1),
    questPoints: z.number().int().min(1),
    /** Điểm cần cho chặng 1, 2, 3 (tăng dần). */
    stageAt: z.tuple([z.number().int().min(1), z.number().int().min(1), z.number().int().min(1)]),
  }),
  forge: z.object({
    beats: z.number().int().min(1).max(5),
    /** Thời gian vòng sáng thu lại vào mục tiêu. */
    closeMs: z.number().int().min(300),
    /** Nghỉ giữa hai nhịp. */
    gapMs: z.number().int().min(0),
    /** Chạm lệch ≤ cửa sổ này (mỗi phía) là "chuẩn" — rộng cho bé 5 tuổi. */
    windowMs: z.number().int().min(100),
  }),
});
export type AlbumConfig = z.infer<typeof AlbumSchema>;

/** Đợt 1A "cảm giác chiến đấu" (FEATURES-VIRAL §3e): chỉ lớp hình/âm — không đổi mô phỏng. */
const Ms = z.number().int().min(0).max(60_000);
export const JuiceSchema = z.object({
  /** Khựng hình khi trúng (chỉ view, sim chạy đủ tick). */
  hitStopMs: z.number().int().min(0).max(200),
  /** Khoảng tối thiểu giữa hai lần khựng (đánh liên tục không đứng hình mãi). */
  hitStopGapMs: Ms,
  flashMs: Ms,
  /** Lùi hình (px thế giới, ~nửa ô) + thời gian bật về. */
  knockbackPx: z.number().min(0).max(64),
  knockbackMs: Ms,
  /** Mức rung tương đối (0..1) × shakeScale = cường độ camera Phaser. */
  shake: z.object({ hit: z.number().min(0).max(1), kill: z.number().min(0).max(1), bossSlam: z.number().min(0).max(1) }),
  shakeScale: z.number().min(0).max(0.1),
  shakeMs: z.object({ hit: Ms, kill: Ms, bossSlam: Ms }),
  particles: z.object({ hit: z.number().int().min(4).max(8), kill: z.number().int().min(0).max(40), boss: z.number().int().min(0).max(80) }),
  /** Trần hạt mỗi khung hình (điện thoại ~ Android 3 GB). */
  particleCap: z.object({ phone: z.number().int().min(10).max(120), desktop: z.number().int().min(10).max(400) }),
  numbers: z.object({ max: z.number().int().min(1).max(12), killScale: z.number().min(1).max(2) }),
  zoom: z.object({ phone: z.number().min(1).max(2), boss: z.number().min(1).max(2), easeMs: Ms }),
  combo: z.object({ windowMs: Ms, minHits: z.number().int().min(2), maxPitchSteps: z.number().int().min(1).max(12) }),
  perfectDodge: z.object({ windowMs: Ms, settleMs: Ms, cooldownMs: Ms, slowMoMs: Ms, slowMoScale: z.number().min(0.1).max(1) }),
  /** Pin kỹ năng: dùng thử phím L/Space sớm (mốc mở 20/40/50 giữ nguyên). Chỉ chơi một mình. */
  skillTrial: z.object({ chance: z.number().min(0).max(1), durationMs: Ms, pickupRadius: z.number().min(16).max(96), minLevel: z.number().int().min(1) }),
  victory: z.object({ slowMoMs: Ms, slowMoScale: z.number().min(0.1).max(1), poseMs: Ms }),
});
export type JuiceConfig = z.infer<typeof JuiceSchema>;

/** S98-02: câu chữ màn bản đồ to (MAP-GUIDE-TEXT v1.02). Câu lên màn ≤ 10 từ, tên mục Chú ý ≤ 3 từ. */
const wordsAtMost = (n: number) => z.string().min(1).refine((v) => v.split(/\s+/).filter((w) => /[\p{L}\p{N}{]/u.test(w)).length <= n, `tối đa ${n} từ`);
const GuideLine = wordsAtMost(10);
export const MapGuideSchema = z.object({
  foes: z.record(z.string(), GuideLine),
  roles: z.object({ melee: GuideLine, ranged: GuideLine, shield: GuideLine, support: GuideLine, elite: GuideLine }),
  bosses: z.record(z.string(), GuideLine),
  bossName: z.string().includes('{name}'),
  /** Theo đúng thứ tự bảng mục 3; `on` = lúc nào map "có thật" thứ đó. */
  notes: z.array(
    z.object({
      name: wordsAtMost(3),
      line: GuideLine,
      frame: z.string().min(1),
      region: z.string().optional(),
      on: z.union([z.enum(['red', 'shield', 'door', 'night', 'bridge_parts', 'bridge_light', 'village']), z.object({ kinds: z.array(z.string()).min(1) }), z.object({ hazard: z.string() })]),
    }),
  ),
  gate: z.object({ title: GuideLine, key: GuideLine, door: GuideLine, exit: GuideLine, bossExit: GuideLine }),
  village: z.object({ title: GuideLine, step: GuideLine }),
  chains: z.record(z.string(), GuideLine),
  empty: z.object({ foes: GuideLine, sides: GuideLine, locked: GuideLine }),
  giver: z.string().includes('{name}'),
  /** Khóa `<storyId>:<số bước>`: câu thay khi bước còn khóa (mục 7). */
  lockedSteps: z.record(z.string(), GuideLine),
  trialLocked: GuideLine,
});
export type MapGuideTexts = z.infer<typeof MapGuideSchema>;
