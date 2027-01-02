// Thế giới mô phỏng một màn: bước cố định 60 Hz, xác định (cùng seed + cùng input → cùng kết quả).
// Không phụ thuộc Phaser → chạy được trong test/bot. Phaser chỉ đọc trạng thái để vẽ.
import { isQuizLevel } from '@/domain/race';
import { regionKeyName } from '@/domain/regionKeys';
import type { Content } from '@/content';
import { Rng } from '@/core/rng';
import { mitigate, type Stats } from '@/domain/character/stats';
import type { CombatGear } from '@/domain/items/equipment';
import type { KitCombat } from '@/domain/character/classKit';
import { createBoss, type BossBase } from './boss';
import { inShape } from './shapes';
import { mechanismForKind, mechanismRules, type MechRules, type MechGoal, type MechanismInstance, type MechanismModule } from './mechanisms';
import { Pet, type PetKind } from './pet';
import { SIGNAL_RADIUS } from './maze/decorate';
import { enemyStats } from '@/domain/combat/enemyStats';
import { Enemy, getBehavior, type CreepScale } from './enemy';
import './enemyAttacks'; // đăng ký đòn riêng quái vùng 2–5
import { FlowField } from './flowField';
import { beastLive, beastMarkAt, spawnCub, steerHome, whistleHit, updateBeasts, type Beast } from './beasts';
import { Grid, Tile, TILE, type Vec } from './grid';
import { behindPlan, getSkill } from './skills';
import { elementReaction } from './reactions';
import { COOP_AWAY_MS, COOP_TEMPLATES, isComplete, newQuestState, questLogic, seatHasRole, type CoopCtx, type QuestEventHook, type QuestState } from './quests';
import { Hero, isMelee } from './hero';
import type { LevelDef, Spawn } from './level';
import { VILLAGE_ID } from './village';
import { BUFF_DROP_CHANCE, BUFF_IDS, BUFF_PICKUP_PAD, BUFFS, buffPool, POISON_LAYER_MUL, POISON_MAX_STACKS, POISON_TICK_MS, type BuffDrop, type BuffId, type PoisonChain, type PoisonFields, type PoisonSpec } from './buffs';
import { CREDIT_RADIUS, MAX_PARTY, MAX_VILLAGE_PARTY, NO_LOS_PENALTY, REVIVE_RANGE, partyCreepMul, partyScaleRow, type PartyScaleRow } from './party';
import { Engines } from './engines';
import './engines/spread';
import './engines/stack';
import './engines/chain';
import type { EnginesOptions } from './engines/types';
import { NO_INPUT, type HeroInput, type SimEvent, type TelegraphShape } from './types';
import { compactEvents, NetEncoder, type NetBase, type NetSnap } from './netSnapshot';
import { clockAt, DAY_NIGHT, FOG_MIN_SIGHT, NIGHT_LIGHT_BOOST, Vision, type ClockState, type DayNightConfig } from './vision';

export const STEP_MS = 1000 / 60;
/** Sai số cho phép khi so hai mốc thời gian cộng dồn bằng số thực (BUG-K720-04). */
const TIME_EPS = 1e-6;

/** Vật thể nhiệm vụ nhấn E tương tác được. */
export const INTERACTIVE_QUEST: ReadonlySet<string> = new Set(['light', 'cage', 'clue', 'beacon', 'rotor', 'node', 'spawner', 'anchor']);

export interface WorldSnapshot {
  v: 1;
  time: number;
  hero: { x: number; y: number; hp: number; mana: number; keys: number };
  checkpoint: Vec;
  /** Dấu an toàn đã hồi phục (mỗi dấu chỉ hồi 1 lần trong 1 mê cung; mê cung mới = dấu mới). */
  usedSafes?: string[];
  openedDoors: string[];
  openedChests: string[];
  takenKeys: string[];
  defeated: string[];
  explored?: string;
  bossDefeated?: boolean;
  /** Bản lưu cũ (Gấu Rêu 2 pha). */
  bossPhase2?: boolean;
  bossPhase?: number;
  questDone?: string[];
  quests?: { id: string; progress: number; done: boolean; revealed: boolean; step: string }[];
  /** Trạng thái cơ chế vùng theo id module. */
  mech?: Record<string, unknown>;
  /** Xe hộ tống (nhiệm vụ cốt truyện). */
  cart?: { x: number; y: number };
}

export interface Projectile {
  id: number;
  ownerUid: number;
  pos: Vec;
  prev: Vec;
  vel: Vec;
  radius: number;
  damage: number;
  knockback: number;
  rangeLeft: number;
  /** Hình đạn riêng (mảnh pha lê, đinh tán…) trong atlas fx_enemies; vắng = đạn của atlas quái bắn. */
  fx?: string;
  /** Vỡ thành N hạt khi tắt mà không trúng bé (bào tử chạm tường, M4 Đầm): N sự kiện `enemyFx` `<fx>_burst`, không để vũng. */
  burst?: number;
}

export interface HeroShot {
  id: number;
  /** Chỗ của chủ đạn (đạn anh hùng không bao giờ trúng đồng đội — không có "bắn nhầm"). */
  ownerSeat: number;
  pos: Vec;
  prev: Vec;
  vel: Vec;
  radius: number;
  damage: number;
  rangeLeft: number;
  pierceLeft: number;
  hit: Set<number>;
  fx: string;
  aoeRadius: number;
  aoeDamage: number;
  /** Ấn/biến thể (Docs/product/PROPOSAL-SACH.md): choáng khi trúng (ms), hồi máu theo % máu tối đa khi gây sát thương. */
  stunMs: number;
  healPct: number;
  /** 0.9.6: hệ của chiêu bắn; đang ẩn lúc bắn (đòn hiểm giữ theo lúc bắn). */
  element?: string;
  stealthed?: boolean;
  /** Đạn của bóng (Hóa Bóng b): không đòn hiểm, không làm hết ẩn. */
  shadow?: boolean;
  /** Lửa Nảy: số lần nảy còn lại, sát thương mỗi lần nảy, tầm tìm quái kế tiếp (px). */
  bounceLeft: number;
  bounceDamage: number;
  bounceRange: number;
  /** Bộ Lữ Khách Gió: sau mỗi lần xuyên, sát thương × hệ số này (1 = giữ nguyên). */
  pierceMul: number;
  /** Đạn đã bật khỏi khiên lăng kính: bay lệch sang bên rồi tan, không trúng gì. */
  harmless?: boolean;
  /** Đạn phép (gậy/trượng) — mai gương Rùa Long Khó chỉ dội đạn phép lúc đêm. */
  magic?: boolean;
  /** S97-13 Dược Sĩ: độc / chậm theo quái gắn vào mỗi quái trúng đạn (vắng = đường cũ). */
  poison?: PoisonSpec;
  slow?: { ms: number; mul: number };
  /** GT-2 thú chớp: uid đích để bẻ lái (-1 = boss); `cubMul` = sát thương sói con / sói mẹ. */
  home?: number;
  cubMul?: number;
  /** Sóng còi đòn thường: trúng thì đếm cho thú nhỏ (một lần mỗi viên). */
  whistle?: boolean;
}

/** Hiệu ứng thêm khi đòn kỹ năng trúng (Ấn Choáng / Ấn Hồi). */
export interface HitMods {
  /** Chỗ của bé gây đòn (ghi công EXP/rơi đồ/nhiệm vụ, hồi máu Ấn Hồi). Vắng = chỗ 0. */
  seat?: number;
  stunMs?: number;
  healPct?: number;
  /** Đạn xuyên giáp trước/mai gương (đã qua kiểm tra loại đạn) — đánh trúng như đòn thường. */
  ignoreShield?: boolean;
  /** Đòn không chí mạng (pet): không roll RNG chí mạng. */
  noCrit?: boolean;
  /** Đòn của cỗ máy (US-091-2): không rút `rng` (không dao động ±10 %, không chí mạng), không kích móc cỗ máy (tránh đệ quy). */
  engine?: boolean;
  /** 0.9.6: đòn do bóng (Hóa Bóng b/c, Bóng Đánh Theo, Phân Thân) tự gây ra: không đòn hiểm, không làm hết tàng hình của chủ. */
  shadow?: boolean;
  /** 0.9.6 S96-09: hệ của chiêu gây đòn (chỉ có tác dụng khi `elements` bật và quái có hệ). */
  element?: string;
  /** 0.9.6: đạn bắn ra lúc đang ẩn: đòn hiểm tính theo lúc bắn (tàng hình đã hết ngay lúc bắn). */
  stealthed?: boolean;
  /** K-624 R3-M2: không nhân `kitDmgMul` bản sắc (đòn pet: bản sắc là của nhân vật, không của pet). */
  noKit?: boolean;
  /** S97-13: đòn trúng thì bám độc / chậm theo quái (chiêu Độc của Dược Sĩ); vắng = đường cũ. */
  poison?: PoisonSpec;
  slow?: { ms: number; mul: number };
  /** S97-13: nhịp độc (cùng `engine`): trừ máu thôi, không đẩy lùi, không hurt, không hit-stop (độc không được làm quái choáng). */
  dot?: boolean;
}

/** Tường kỹ năng tạm (Khiên Neo, Tường Băng): đoạn thẳng a→b. Không đổi ô lưới → không bao giờ nhốt người chơi. */
export interface Barrier {
  id: number;
  a: Vec;
  b: Vec;
  until: number;
  /** 'spike' = hàng gai Golem Thạch Anh Tím (sim/enemies/mine.ts, US-M4MINE-12): tường tạm của quái, không phát barrierOn. */
  fx: 'anchor' | 'ice' | 'rock' | 'spike';
  /** Chỗ của người dựng. Khiên Neo che MỌI anh hùng trong đội (khiên đồng đội), không riêng chủ. */
  ownerSeat: number;
  /** Chặn quái đi qua (anh hùng vẫn đi xuyên). */
  blocksMove: boolean;
  /** Chặn đòn đánh vào anh hùng khi đường đòn cắt qua tường. */
  blocksHits: boolean;
  /** Nửa bề dày (px). */
  half: number;
}

export interface Chest {
  spawn: Spawn;
  opened: boolean;
  /** Rương kho báu nhiệm vụ: ẩn tới khi đọc đủ mảnh bản đồ. */
  hidden: boolean;
}
export interface Trap {
  spawn: Spawn;
  /** Pha hiện tại: ẩn → báo trước → gai bật → thu. */
  phase: 'hidden' | 'warn' | 'active' | 'retract';
}

/** Vùng nguy hiểm đang báo trước (cam) — để bot và AI biết né; lớp vẽ dùng sự kiện telegraph. */
export interface Danger {
  shape: TelegraphShape;
  until: number;
  owner: unknown;
}

/** Một chỗ trong đội: chỉ số + đồ + pet của bé đó. */
export interface PartySeat {
  stats: Stats;
  /** Phần chiến đấu nghề mới (domain `kitCombat`); chỉ áp khi `WorldOptions.classKit` bật. */
  kit?: KitCombat | null;
  gear?: CombatGear;
  petId?: PetKind | null;
  /** Bộ đồ chiến đấu của bé (lớp game hiện đặt thẳng lên `world.hero`; với chỗ ≥ 1 host đặt ở đây hoặc lên `world.heroes[i]`). */
  weapon?: Hero['weapon'];
  hasShield?: boolean;
  skills?: Hero['skills'];
}

export interface WorldOptions {
  seed: string;
  /** Chơi một mình: chỉ số của anh hùng duy nhất. Có `party` thì bỏ qua (chỗ 0 lấy từ `party[0]`). */
  heroStats?: Stats;
  /**
   * Đội 1–3 chỗ (thứ tự chỗ = thứ tự áp input mỗi tick). Số chỗ lúc dựng màn = `partyN`; chỉ `addSeat` (bạn vào giữa ván) làm tăng
   * (rớt/nối lại không đổi cân bằng). Vắng = một chỗ từ `heroStats`/`heroGear`/`petId`.
   */
  party?: readonly PartySeat[];
  /** Rương đã mở từ trước (khóa phần thưởng đã cấp) → hiện mở sẵn khi vào lại. */
  openedChests?: ReadonlySet<string>;
  /** Pet đồng hành đã chọn (mở ở cấp 10). */
  petId?: PetKind | null;
  /** Chỉ số phụ + hiệu ứng 6 món bộ nghề (domain `characterGear`). Vắng = không có. */
  heroGear?: CombatGear;
  /**
   * Quái tự hồi (PARTY-MAP-01, US-PARTY-24): chỉ ván chơi chung bật. Mặc định TẮT → chơi một mình và golden không đổi
   * (không đụng dòng ngẫu nhiên, không thêm quái).
   */
  foeRespawn?: boolean;
  /**
   * Nghề + chiêu mốc mới (CLASS-SKILL-PROPOSAL v1.02): chí mạng (dùng `rng` của World), xuyên, hồi máu %/s, giảm hồi chiêu nghề, hồi mana nghề, đòn thường Hộ vệ +15%.
   * Mặc định TẮT → chơi một mình / bot / golden không đổi một bit (không gọi RNG thêm). Ván nhiều người: host quyết định (mọi máy cùng cờ).
   */
  classKit?: boolean;
  /** 0.9.6 S96-09: bật hệ số khắc chế hệ (mặc định tắt = đường cũ, không đọc `element`). */
  elements?: boolean;
  /** 1.0.3 #17: phản ứng hệ; chỉ chạy khi `elements` cũng bật (mặc định tắt). */
  reactions?: boolean;
  /** Chơi một mình + cờ classKit: phần chiến đấu nghề mới của anh hùng (domain `kitCombat`). Có `party` thì mỗi chỗ có `kit` riêng. */
  heroKit?: KitCombat | null;
  /** CREEP-X3 (IN-50): quái cơ bản mạnh hơn theo `combat.creepLiveScale`. Mặc định TẮT → bot / golden / cân bằng không đổi một bit. */
  creepLive?: boolean;
  /** B-K-251227-200-1: chiêu bị đòn ngắt trước khi thả thì hoàn mana + hồi chiêu. Mặc định TẮT → golden không đổi. */
  castRefund?: boolean;
  /** Cỗ máy 0.9.1 (US-091-1): khung hàng đợi + động cơ LAN/TÍCH. Mặc định `undefined` → `world.engines = null`, mọi móc là nhánh chết → golden không đổi một bit. */
  engines?: EnginesOptions;
  /**
   * Tổ 6 bé (0.9.2b, US-092-11): làng chung nhận tới `MAX_VILLAGE_PARTY` chỗ; màn khác ≤ `MAX_PARTY` trừ khi `partyCap` mở (PD-887).
   * Mặc định TẮT → dựng/addSeat y như 0.9.1 (golden không đổi một bit).
   */
  party6?: boolean;
  /** TECH-101 T4: trần ghế của phòng (3..6) cho mọi màn. Vắng = 3 (làng có `party6` vẫn 6); ván 1–3 bé không khác gì khi mở. */
  partyCap?: number;
  /** TECH-101 T5 (PD-888): bé rời hẳn thì phần sinh sau / đặt lại nhẹ theo số bé còn lại. Mặc định TẮT → `retireSeat` = `removeSeat`. */
  partyEase?: boolean;
  /**
   * K-393 vật bổ trợ (PD-559): hạ quái → 15 % rơi vật bổ trợ (bảng `buffs.ts`), thay Pin kỹ năng. RNG riêng `${seed}:buff`.
   * Mặc định TẮT → không gọi RNG, không thêm vật (golden không đổi một bit). Ván nhiều người: host quyết định, khách nhận qua ảnh (`bd`, `bf`).
   */
  buffDrops?: boolean;
  /** #55c: pet đi nhặt vật bổ trợ cho chủ (`pet.ts`). Mặc định TẮT → pet đi y như cũ. Ván nhiều người: máy chủ phòng quyết. */
  petPickup?: boolean;
  /**
   * E2-9 nhiệm vụ đội (US-092-7): bật bước `together` / `role` + `coop` trong ctx của `QuestLogic.on`. Mặc định TẮT → bước đội không hoạt động,
   * `on` nhận đúng như 0.9.1, không thêm việc mỗi tick (golden không đổi một bit). Host bật khi MỌI bé trong ván có cờ `coop`.
   */
  coopQuests?: boolean;
}

/** Quái tự hồi: ngưỡng còn sống (≤ 20 % số ban đầu), nhịp (ms), cách mọi bé (ô), trần mỗi lượt, tỉ lệ thưởng. Nhịp và trần tổng theo `partyScale` (foeRespawnRateMul/TotalMax). */
export const FOE_RESPAWN = { alivePct: 0.2, everyMs: 30000, minTiles: 8, perBatch: 6, rewardPct: 0.5 } as const;
/** `spawnId` quái hồi = `<chỗ gốc>:r<k>`. */
export const isRespawnId = (id: string) => /:r\d+$/.test(id);

export const INTERACT_RANGE = TILE * 0.95;

/** Còi xe mỏ vừa sửa trước khi chạy (ms): ≥ 1 s như AC-M4MINE-03-3 (báo trước, xe không gây sát thương). */
export const REPAIR_CART_HORN_MS = 1000;
/** Xe hộ tống của HỢP ĐỒNG Hộ tống (US-M4SWAMP-19): có máu; quái đứng sát xe (≤ 1 ô) làm xe mất máu; tới ga = hồi đầy + lưu điểm khôi phục;
 *  hết máu → xe về điểm khôi phục với máu đầy (không thua nhiệm vụ). Xe nhiệm vụ cốt truyện vẫn bất tử (golden n=1 không đổi). */
export const ESCORT_CART_HP = 100;
export const ESCORT_CART_DPS = 10;
const BLOOM_RADIUS_PX = 160;
const BLOOM_EVERY_MS = 2000;

/** Một đòn boss tối đa bằng tỉ lệ này của máu tối đa bé (PD-402). Vùng áp trần: cờ `bossHitCap` trong regions.json (Đầm/Thành/Lâu Đài; Rừng/Mỏ không áp, giữ golden n=1). */
export const BOSS_MAX_HIT_PCT = 0.5;

export class World {
  readonly grid: Grid;
  readonly flow: FlowField;
  /**
   * Cách dùng `rng` chung (một dòng duy nhất, host chạy): mọi lần gieo xảy ra theo thứ tự cố định — input áp theo chỗ 0,1,2 trong tick,
   * rồi cơ chế, quái theo thứ tự mảng, boss, đạn/đòn theo thứ tự mảng. Mỗi lần trúng quái tốn đúng 1 lần `rng.next()` (biên độ ±10%),
   * nên cùng seed + cùng chuỗi input theo chỗ ⇒ cùng kết quả; n = 1 đi đúng thứ tự gọi cũ.
   */
  readonly rng: Rng;
  /** Các anh hùng theo thứ tự chỗ (1–3). */
  readonly heroes: Hero[];
  /** Số chỗ lúc bắt đầu màn — cố định suốt màn (dùng cho cân bằng theo số người ở Giai đoạn 3). */
  partyN: number;
  /** Số chỗ lúc dựng màn: `partyN` lớn hơn = đã có bé vào giữa ván. */
  private readonly startN: number;
  /** Trần số chỗ của World này: `partyCap` (mặc định `MAX_PARTY`), hoặc `MAX_VILLAGE_PARTY` ở làng chung khi cờ `party6` bật. */
  private readonly maxSeats: number;
  /** US-102: luật lõi do module của màn khai; màn thường là đối tượng rỗng. */
  readonly rules: Readonly<MechRules>;
  /** Có khi màn có module tự lái quái. */
  private enemyDrive?: (e: Enemy, dt: number) => boolean;
  /** Hàng `combat.partyScale[partyN]` — cố định cả màn (không đổi khi rớt/nối lại). n = 1: toàn số đơn vị. */
  scale: PartyScaleRow;
  /** Chỗ đã rời hẳn (chỉ khi `partyEase`). */
  private readonly retired = new Set<number>();
  private readonly partyEase: boolean;
  /** Đã có bé rời hẳn trong ván (kể cả khi ghế đã được bé khác ngồi). Chỉ khi `partyEase`. */
  weakened = false;
  private bossSpawn: Spawn | null = null;
  /** Số bé đang tính SỨC MẠNH (quái, bộ sinh) = `partyN` trừ bé đã rời hẳn. Luật đội (trần đòn, ngã, đỡ, Giúp) vẫn theo `partyN`. */
  get powerN() {
    return Math.max(1, this.partyN - this.retired.size);
  }
  get power(): PartyScaleRow {
    return this.retired.size ? partyScaleRow(this.content.combat, this.powerN) : this.scale;
  }
  /** Anh hùng "của máy này"/chỗ đầu — chỉ để mã n = 1 và giao diện cũ chạy tiếp; luật chơi KHÔNG được dựa vào nó. */
  get hero(): Hero {
    return this.heroes[this.viewSeat]!;
  }
  /** Chỉ cho giao diện: chỗ của máy này (World phản chiếu của client đặt chỗ của mình; host và chơi một mình luôn 0). Luật chơi không đọc. */
  viewSeat = 0
  /**
   * Tập "mục tiêu hợp lệ" của tick này: bé còn đứng (không ngã, không bị gỡ); nếu không ai đứng thì bé còn trong ván; nếu không ai thì tất cả.
   * n = 1 luôn là [hero] (đường cũ giữ nguyên). Tính lại mỗi tick sau khi các chỗ hành động.
   */
  readonly targetPool: Hero[] = [];
  /** 0.9.6: có bé đang tàng hình (tính lại cùng `targetPool` mỗi tick). Nghề cũ: luôn false → đường chọn mục tiêu / quái cũ y nguyên. */
  anyStealth = false;
  /** S97-13: có quái / boss đang dính độc hoặc vùng độc đang chạy. Chỉ khi true mới chạy vòng nhịp độc (không có Dược Sĩ: luôn false, không rút rng). */
  anyPoison = false;
  /** S97-17 Vùng Hồi: có vùng hồi theo nhịp; `healBeat` = mốc nhịp đã xử lý. */
  anyHealZone = false;
  private healBeat = 0;
  /** 0.9.6 S96-09: cờ `WorldOptions.elements`. */
  readonly elements: boolean;
  /** 1.0.3 #17: cờ `WorldOptions.reactions`; chỉ có tác dụng cùng `elements`. */
  readonly reactions: boolean;
  readonly enemies: Enemy[] = [];
  /** Cỗ máy (cờ `WorldOptions.engines`); `null` khi tắt. */
  readonly engines: Engines | null;
  /** Chỉ máy khách: số lần tung chiêu đã đếm của Lối CHUỖI theo chỗ, đọc từ ảnh của chủ (K-260101-431). */
  readonly castCounts: number[] = [];
  readonly projectiles: Projectile[] = [];
  readonly heroShots: HeroShot[] = [];
  readonly chests: Chest[] = [];
  readonly keysOnGround: Spawn[] = [];
  /** K-393: vật bổ trợ đang nằm trên map (rỗng khi cờ `buffDrops` tắt). */
  readonly buffDrops: BuffDrop[] = [];
  /** E2-9: cờ nhiệm vụ đội (xem `WorldOptions.coopQuests`). */
  readonly coopQuests: boolean;
  /** E2-9: world.time lúc mỗi ghế bị gỡ (rớt mạng); chỉ ghi khi cờ `coopQuests` bật. */
  private readonly seatGoneAt = new Map<number, number>();
  /** RNG + loại kế tiếp + id kế tiếp của vật bổ trợ (null = cờ tắt). */
  private readonly buffRng: Rng | null;
  private buffNext = 0;
  private buffSeq = 0;
  readonly doors: Spawn[] = [];
  readonly traps: Trap[] = [];
  readonly safes: Spawn[] = [];
  readonly exits: Spawn[] = [];
  boss: BossBase | null = null;
  readonly dangers: Danger[] = [];
  /** Cơ chế riêng của vùng (module đăng ký theo loại điểm sinh). */
  readonly mechs: { id: string; inst: MechanismInstance }[] = [];
  /** Mỗi bé một pet (nếu có), `ownerSeat` = chỗ chủ. */
  readonly pets: Pet[] = [];
  get pet(): Pet | null {
    return this.pets[0] ?? null;
  }
  readonly quests: QuestState[];
  /** Vật thể nhiệm vụ đã làm xong (id spawn). */
  readonly questDone = new Set<string>();
  readonly questObjects: Spawn[] = [];
  readonly supplies: Spawn[] = [];
  /** Xe hộ tống của nhiệm vụ cốt truyện (bất tử, theo người chơi khi ở gần, chờ khi xa). */
  cart: { pos: Vec; prev: Vec; spawn: Spawn; hp?: number; maxHp?: number; home?: Vec } | null = null;
  /** US-M4MINE-21: xe mỏ vừa sửa xong đang hú còi, chạy lúc `at` (ms). Chỉ phát sự kiện, không lưu giữa màn. */
  private repairCartGo: { at: number; x: number; y: number } | null = null;
  private readonly stops: Spawn[] = [];
  /** Vùng làm chậm quái (kỹ năng gói II) và các đợt đòn đang chờ (gói III). */
  readonly slowZones: { x: number; y: number; r: number; until: number; mul: number; veil?: boolean; drowsy?: boolean; follow?: number; /** Chỗ của bé tạo vùng (chỉ để `replaceSeat` dọn). */ seat?: number; poison?: { spec: PoisonSpec; seat: number; every: number; nextAt: number }; heal?: { pct: number; every: number; from: number } }[] = [];
  readonly strikes: { at: number; x: number; y: number; r: number; dmg: number; fx: string; seat?: number; stunMs?: number; healPct?: number; element?: string; shadow?: boolean; behind?: boolean; pull?: number; poison?: PoisonSpec; slow?: { ms: number; mul: number }; chain?: PoisonChain; /** GT-2: uid đã trúng, mỗi mục tiêu một lần (boss = -1). */ once?: Set<number> }[] = [];
  /** GT-2 (TECH-099 §2): vật thú đang đứng, theo thứ tự gọi. */
  readonly beasts: Beast[] = [];
  private beastSeq = 0;
  /** Tường kỹ năng tạm (biến thể Khiên Neo / Tường Băng). */
  readonly barriers: Barrier[] = [];
  /** Bẫy trói (Dây Trói): quái đầu tiên chạm bị trói `ms`, rồi bẫy mất. */
  readonly roots: { id: number; x: number; y: number; r: number; until: number; ms: number; dmg?: number; seat?: number; healPct?: number; element?: string }[] = [];
  /** Mây bào tử của quái (Nấm Phun Bào Tử): anh hùng đi chậm trong vùng, không gây sát thương. */
  readonly heroSlowZones: { x: number; y: number; r: number; until: number; mul: number }[] = [];
  private nextZoneId = 1;
  /** Làng: NPC, cổng vùng, tháp. */
  readonly npcs: Spawn[] = [];
  private pillars = new Set<number>();
  /** Ô rêu tối đang bật (đi chậm). */
  readonly slowTiles = new Set<number>();
  private mossSpawns: Spawn[] = [];
  readonly vision: Vision;
  readonly hasDayNight: boolean;
  clock: ClockState;
  /** Bán kính nhìn hiện tại (ô) — co giãn mượt theo ngày đêm. */
  visionRadius: number = DAY_NIGHT.dayRadius;
  /** Thông số ngày đêm từ combat.dayNight (ghi đè được), vắng → DAY_NIGHT. */
  readonly dayNight: DayNightConfig;
  time = 0;
  /** Đang trong lượt cập nhật boss (đòn gây ra lúc này là đòn boss). */
  private bossTurn = false;
  /** Đang chạy hành vi của quái 💨 (heavyEnemies): khiên cầm tay đỡ ×heavyShieldMul. */
  private heavyTurn = false;
  tick = 0;
  private events: SimEvent[] = [];
  private nextProjectileId = 1;
  /** Id các dấu an toàn đã dùng hồi phục (đổi màu đỏ). Làng: dấu luôn hồi, không ghi vào đây. */
  readonly usedSafes = new Set<string>();

  constructor(
    readonly level: LevelDef,
    readonly content: Content,
    /** Giữ lại để dựng đúng World nền khi chủ phòng cũ xuống làm khách (`party/context.ts`, K-251231-969). */
    readonly opts: WorldOptions,
  ) {
    this.grid = new Grid(level.grid.w, level.grid.h, level.grid.tiles);
    this.flow = new FlowField(this.grid);
    this.rng = new Rng(opts.seed);
    this.foeRespawn = !!opts.foeRespawn;
    this.rules = mechanismRules(level.spawns);
    this.maxSeats = this.rules.maxSeats ?? (opts.party6 && level.regionId === VILLAGE_ID ? MAX_VILLAGE_PARTY : Math.min(MAX_VILLAGE_PARTY, Math.max(MAX_PARTY, opts.partyCap ?? MAX_PARTY)));
    this.classKit = !!opts.classKit;
    this.elements = !!opts.elements;
    this.reactions = !!opts.reactions;
    this.coopQuests = !!opts.coopQuests;
    this.castRefund = !!opts.castRefund;
    this.petPickup = !!opts.petPickup;
    this.buffRng = opts.buffDrops && level.regionId !== VILLAGE_ID ? new Rng(`${opts.seed}:buff`) : null;
    if (this.buffRng) this.buffNext = this.buffRng.int(0, BUFF_IDS.length - 1);
    this.engines = opts.engines ? new Engines(opts.engines) : null;
    const cls = content.combat.creepLiveScale;
    // K-251230-514 (2A): bậc theo cấp màn (hp / atk / minHitPct riêng từ cấp `from`); không có bậc nào khớp thì giữ số gốc.
    const tier = cls.tiers?.filter((t) => level.level >= t.from).sort((x, y) => y.from - x.from)[0];
    const creepCfg = opts.creepLive && level.level >= cls.fromLevel ? (tier ? { ...cls, hp: tier.hp, atk: tier.atk, minHitPct: tier.minHitPct, minHits: tier.minHits ?? cls.minHits } : cls) : null;
    const heroSpawn = level.spawns.find((s) => s.kind === 'hero')!;
    const seats: readonly PartySeat[] = opts.party?.length
      ? opts.party.slice(0, this.maxSeats)
      : [{ stats: opts.heroStats!, gear: opts.heroGear, petId: opts.petId, kit: opts.heroKit }];
    if (!seats[0]?.stats) throw new Error('World: thiếu heroStats / party');
    this.partyN = seats.length;
    this.startN = seats.length;
    this.partyEase = !!opts.partyEase || !!this.rules.partyEase;
    this.scale = this.scaleRow();
    this.respawnNextAt = this.respawnEveryMs();
    const start = center(heroSpawn);
    this.heroes = seats.map((seat, i) => {
      const hh = new Hero(i === 0 ? start : this.seatStart(start, i), seat.stats, content.combat);
      hh.seat = i;
      hh.applyGear(seat.gear);
      if (seat.weapon) hh.weapon = seat.weapon;
      if (seat.hasShield !== undefined) hh.hasShield = seat.hasShield;
      if (seat.skills) hh.skills = seat.skills;
      if (this.classKit && seat.kit) hh.applyKit(seat.kit);
      hh.buffLive = !!opts.buffDrops;
      return hh;
    });
    if (creepCfg) for (const h of this.heroes) h.gearShieldPct = Math.min(h.gearShieldPct, content.combat.liveRules.gearShieldMax);
    // BAL-08: sàn theo nhân vật (đòn mạnh nhất; máu/giáp của chỗ 0) cho quái thấp cấp hơn nhân vật.
    this.creepBase = creepCfg;
    this.creep = creepCfg ? this.buildCreep(creepCfg) : null;
    let uid = 1;
    const mechSpawns = new Map<MechanismModule, Spawn[]>();
    for (const s of level.spawns) {
      switch (s.kind) {
        case 'enemy': {
          const def = content.enemies.get(s.enemyId ?? '');
          if (!def) throw new Error(`Màn ${level.id}: quái lạ ${s.enemyId}`);
          // Quái theo đợt (giữ cổng, US-M4GEAR-20): chưa có mặt lúc vào màn — updateWaves() đưa ra khi tới đợt.
          if (s.data?.wave !== undefined) {
            this.waveSpawns.push(s);
            break;
          }
          const en = new Enemy(uid++, s.id, def, level.level, center(s), !!s.elite, s.questId, s.guardOf);
          en.applyParty(this.scale, this.creep);
          this.enemies.push(en);
          break;
        }
        case 'chest':
          this.chests.push({ spawn: s, opened: opts.openedChests?.has(s.id) ?? false, hidden: false });
          break;
        case 'treasure':
          this.chests.push({ spawn: s, opened: false, hidden: true });
          this.questObjects.push(s);
          break;
        case 'light':
        case 'cage':
        case 'clue':
        case 'beacon':
        case 'rotor':
        case 'node':
        case 'spawner':
        case 'anchor':
          this.questObjects.push(s);
          break;
        case 'cart':
          this.cart = { pos: center(s), prev: center(s), spawn: s };
          break;
        case 'stop':
          this.stops.push(s);
          break;
        case 'supply':
          this.supplies.push(s);
          this.questObjects.push(s);
          break;
        case 'key':
          this.keysOnGround.push(s);
          break;
        case 'door':
          this.doors.push(s);
          break;
        case 'spike':
          this.traps.push({ spawn: s, phase: 'hidden' });
          break;
        case 'safe':
          this.safes.push(s);
          break;
        case 'exit':
          this.exits.push(s);
          break;
        case 'boss': {
          const questId = s.data?.echo && typeof s.data.echo === 'string' ? s.data.echo : undefined;
          this.bossSpawn = s;
          this.boss = this.buildBoss(s, questId);
          break;
        }
        case 'pillar':
          this.pillars.add(s.ty * level.grid.w + s.tx);
          break;
        case 'moss':
          this.mossSpawns.push(s);
          break;
        case 'bprop':
          break; // đồ vật phòng boss — module boss tự đọc từ level.spawns
        case 'deco':
          break; // trang trí làng — chỉ để vẽ (LevelView)
        case 'npc':
        case 'gate':
        case 'tower':
          this.npcs.push(s);
          break;
        case 'hero':
          break;
        default: {
          const mod = mechanismForKind(s.kind);
          if (!mod) throw new Error(`Màn ${level.id}: loại vật lạ ${s.kind}`);
          mechSpawns.set(mod, [...(mechSpawns.get(mod) ?? []), s]);
        }
      }
    }
    for (const [mod, list] of mechSpawns) this.mechs.push({ id: mod.id, inst: mod.create(this, list) });
    const solids = this.mechs.map((m) => m.inst).filter((m) => m.heroSolid);
    if (solids.length)
      this.heroSolid = (h, tx, ty) => {
        for (const m of solids) {
          const r = m.heroSolid!(this, tx, ty, h);
          if (r !== undefined) return r;
        }
        return this.grid.isSolid(tx, ty);
      };
    const drivers = this.mechs.map((m) => m.inst).filter((m) => m.heroDrive);
    if (drivers.length)
      this.heroDrive = (h, input, dt) => {
        for (const m of drivers) if (m.heroDrive!(this, h, input, dt)) return true;
        return false;
      };
    const foeDrivers = this.mechs.map((m) => m.inst).filter((m) => m.enemyDrive);
    if (foeDrivers.length) this.enemyDrive = (e, dt) => foeDrivers.some((m) => m.enemyDrive!(this, e, dt));
    this.computePool();
    this.refreshFlow(true);
    this.quests = (level.quests ?? []).map(newQuestState);
    this.unlockStages();
    if (this.cart && this.quests.some((q) => q.templateId === 'st_escort' && q.group?.templateId === 'escort')) {
      this.cart.hp = this.cart.maxHp = ESCORT_CART_HP;
      this.cart.home = { ...this.cart.pos };
    }
    seats.forEach((seat, i) => {
      const petDef = seat.petId ? content.petById.get(seat.petId) : undefined;
      const hh = this.heroes[i]!;
      if (seat.petId && petDef) this.pets.push(new Pet(seat.petId, { x: hh.pos.x - TILE * 0.6, y: hh.pos.y }, petDef, i));
    });
    this.dayNight = content.combat.dayNight ?? DAY_NIGHT;
    this.hasDayNight = !isQuizLevel(level.id) && (content.regionById.get(level.regionId)?.hasDayNight ?? false);
    this.clock = clockAt(0, this.hasDayNight, this.dayNight);
    this.initRespawnSlots();
    this.vision = new Vision(this.grid, [
      ...this.safes.map((s) => ({ pos: center(s), radius: 2.5 })),
      ...this.exits.map((s) => ({ pos: center(s), radius: 2 })),
      // Đầm: đèn tín hiệu cam trên cọc sáng 2,5 ô, nguồn sáng tĩnh nên xuyên sương (US-M4SWAMP-08; maze/regions.ts SIGNAL_RADIUS).
      ...level.spawns.filter((s) => s.kind === 'deco' && s.data?.landmark === 'signal').map((s) => ({ pos: center(s), radius: SIGNAL_RADIUS })),
      // Phòng boss luôn sáng — trẻ phải thấy rõ đòn và cột để nấp.
      ...level.spawns.filter((s) => s.kind === 'boss').map((s) => ({ pos: center(s), radius: 9 })),
    ]);
    if (level.regionId === 'village' || isQuizLevel(level.id) || this.mechs.some((m) => m.inst.lightAll)) this.vision.lightAll();
    this.updateVision();
  }

  /** Trùm dựng theo số bé đang tính sức mạnh (`power`). `questId` = null: bản mẫu cho `refit` (không gắn bài tập hình vọng). */
  private buildBoss(s: Spawn, questId?: string | null): BossBase {
    const content = this.content;
    const bossId = s.bossId ?? content.regionById.get(this.level.regionId)?.bossId;
    if (!bossId) throw new Error(`Màn ${this.level.id}: vùng ${this.level.regionId} không có boss`);
    const boss = createBoss(bossId, this.level.level, center(s), s.id, content.combat.bossScale?.[bossId], this.power, this.creep ? { bossHp: content.combat.liveRules.bossHp, bossAtk: content.combat.liveRules.bossAtk, lethalMs: content.combat.liveRules.lethalMs, bossPhaseMs: content.combat.liveRules.bossPhaseMs, exposedMs: content.combat.liveRules.exposedMs, lethalRadius: content.combat.liveRules.bossPhaseLethalRadius, hitPct: content.combat.liveRules.bossHitPct, hitPctParty: content.combat.liveRules.bossHitPctParty, lethalCdMs: content.combat.liveRules.lethalCdMs, d: content.combat.bossDifficulty.medium ?? { hitBasicPct: 0, hitSkillPct: 0, hitHeavyPct: 0, healPct: 0, comboEveryMs: 0, atkSpeed: 1, moveSpeed: 1, armorMs: 0, armorCdMs: 0, armorWarnMs: 0, idleHealPct: 0, idleHealAfterMs: 0 } } : null);
    // 0.7.11 (live): đòn thường boss (Dễ) ≥ 1,5× đòn quái mạnh nhất (kể cả 💨) cùng vùng/cấp; Vừa/Khó nhân thêm ở makeHard.
    if (this.creep) {
      const cr = this.creep;
      const strongest = Math.max(0, ...[...content.enemies.values()].filter((e) => e.regionId === this.level.regionId && !e.support).map((e) => {
        let a = cr.heroHp && cr.minHitPct > 0 ? Math.ceil((cr.minHitPct * cr.heroHp * (50 + (cr.heroDef ?? 0))) / 50) : Math.round(enemyStats(e, this.level.level).atk * cr.atk);
        if (cr.heavyIds?.includes(e.id) && cr.heavyMul) a = Math.round(a * cr.heavyMul);
        return Math.round(a * this.power.enemyDamageMul);
      }));
      boss.atk = Math.max(boss.atk, Math.round(strongest * content.combat.liveRules.bossVsCreep));
    }
    if (s.data?.echo) boss.makeEcho(questId === null ? undefined : this, questId ?? undefined);
    if (s.data?.diff === 'hard' || s.data?.diff === 'very_hard') boss.makeHard(this, s.data.diff);
    return boss;
  }

  /** PD-977 (cờ `partyEase`): trùm còn ngủ (`reset`: cả khi sắp đặt lại) luôn đúng số bé đang giữ ghế, nên bé rời chỉ làm trùm nhẹ đi. Chưa ai vào / rời: không làm gì. */
  private refitBoss(reset = false) {
    const b = this.boss;
    if (!this.partyEase || !(this.weakened || this.partyN > this.startN) || !b?.alive || !this.bossSpawn || (!reset && b.state !== 'dormant')) return;
    b.refit(this.buildBoss(this.bossSpawn, null));
  }

  /** BAL-08: hệ số quái cơ bản nhân theo số bé đang tính sức mạnh (`powerN`; tốc theo `partyN`) + sàn theo nhân vật (đòn mạnh nhất; máu/giáp của ghế đầu còn giữ). */
  private buildCreep(cfg: CreepScale): CreepScale {
    const content = this.content;
    // PD-951: sàn theo các bé còn giữ ghế; bé đã rời hẳn không còn làm đòn mạnh nhất hay máu làm mốc.
    const held = this.heroes.filter((h) => !this.retired.has(h.seat));
    const marks = held.length ? held : this.heroes;
    return { ...cfg, speed: this.partyN > 1 ? 1 : cfg.speed, ...(this.partyN > 1 ? { hp: cfg.hp * partyCreepMul(content.combat, this.powerN), minHits: cfg.minHits * partyCreepMul(content.combat, this.powerN) } : {}), heroHit: Math.max(...marks.map((h) => Math.round(h.atk * h.basicMul))), heroHp: marks[0]!.maxHp, heroDef: marks[0]!.def, heavyIds: content.combat.liveRules.heavyEnemies, heavyMul: content.combat.liveRules.heavyMul, eliteVsCreep: content.combat.liveRules.eliteVsCreep, teleMs: content.combat.liveRules.telegraphMs };
  }

  /** Con quái y hệt nếu sinh ra lúc này (hàng `powerN`). */
  private freshEnemy(e: Enemy): Enemy {
    const fresh = new Enemy(e.uid, e.spawnId, e.def, e.level, e.pos, e.elite);
    fresh.applyParty(this.power, this.creep);
    return fresh;
  }
  private takeStats(e: Enemy, from: Enemy) {
    e.maxHp = from.maxHp;
    e.atk = from.atk;
    e.cdScale = from.cdScale;
  }

  /** Đòn và nhịp quái theo chủ phòng cũ (`ea` của ảnh mạng), chờ `rebuildCreep` áp. */
  hostHits: Record<string, string> = {};
  /** K-739: chủ phòng mới (World dựng từ phản chiếu chỉ có phần cơ bản) tính lại sàn quái sau khi đã gán đủ kit + chỉ số cho anh hùng. */
  rebuildCreep(hostMaxHp: Record<string, number> = {}, newOnly = false) {
    if (!this.creepBase) return;
    const hits = this.hostHits;
    this.hostHits = {};
    // Chủ cũ chỉ gửi `ea` khi đã có bé rời: giữ dấu đó cả khi ghế đã được bé khác ngồi.
    if (Object.keys(hits).length) this.weakened = true;
    this.creep = this.buildCreep(this.creepBase);
    this.refitBoss();
    if (newOnly) return; // K-260101-369: bù đồ cho bạn vắng giữa ván → chỉ quái sinh sau theo sàn mới, quái đang sống giữ nguyên
    // K-892 H2: quái có sẵn trên bản phản chiếu dựng theo sàn thiếu kit → đặt lại máu tối đa; chưa bị đánh thì đầy máu, đã bị đánh giữ máu từ chủ cũ.
    // K-909: lấy đúng số chủ cũ gửi (quái sinh trước khi đòn mạnh nhất đổi không bị nâng); chủ cũ máy chưa gửi → tính theo sàn hiện tại, chỉ nâng.
    for (const e of this.enemies) {
      if (!e.alive) continue;
      let max = hostMaxHp[e.uid];
      if (max === undefined) max = Math.max(e.maxHp, this.freshEnemy(e).maxHp);
      else if (this.retired.size) {
        // Quái chủ cũ sinh SAU khi bé rời (máu khớp hàng còn lại): bản phản chiếu dựng theo hàng cũ, lấy lại đúng đòn và nhịp.
        const fresh = this.freshEnemy(e);
        if (max === fresh.maxHp) this.takeStats(e, fresh);
      }
      if (e.hp === e.maxHp) e.hp = max;
      e.maxHp = max;
    }
    // L-1: có số của chủ cũ thì dùng đúng số đó, đè phần dò theo máu ở trên.
    for (const e of this.enemies) {
      const hit = hits[e.uid];
      if (hit) [e.atk, e.cdScale] = hit.split(',').map(Number) as [number, number];
    }
  }

  /** K-251231-969: đòn hẹn giờ, vùng hiệu ứng, vạch báo và còi xe còn chờ — chỉ chủ phòng giữ, ảnh mạng không mang. */
  clearPending() {
    this.strikes.length = this.slowZones.length = this.roots.length = this.barriers.length = this.heroSlowZones.length = this.dangers.length = 0;
    this.repairCartGo = null;
  }

  /** US-102 🔁: mọi bé (còn trong ván) đứng dậy ở chỗ vào, đầy máu và mana, hết hồi chiêu; đạn, thú, vùng hiệu ứng của ván cũ mất. */
  restartRound() {
    this.clearPending();
    this.projectiles.length = this.heroShots.length = this.beasts.length = 0;
    for (const h of this.heroes) {
      this.engines?.forgetSeat(h.seat);
      if (h.removed) continue;
      this.resetHeroAtCheckpoint(h);
      h.cooldownUntil = {};
      h.castSkill = null;
      h.extraHits.length = 0;
      h.knock.until = 0;
    }
    this.computePool();
    this.refreshFlow(true);
  }

  /** K-892 H1: chủ mới đánh số vật bổ trợ tiếp sau số lớn nhất còn trên đất. */
  restoreBuffSeq() {
    this.buffSeq = Math.max(this.buffSeq, ...this.buffDrops.map((d) => d.id));
  }

  /**
   * Chỗ xuất phát của chỗ i ≥ 1: lệch nhẹ khỏi điểm sinh, ô trống đầu tiên (xác định); không có thì đứng chồng lên chỗ 0.
   * Chỗ 3..5 (phòng trên 3): làng chung (K-367) sang ô kề trống đầu tiên chưa có chỗ nào đứng; mê cung lấy ô nền đi tới được gần nhất
   * (TECH-101 T4). Chỗ 0..2 giữ nguyên (giống từng bit).
   */
  private seatStart(start: Vec, i: number): Vec {
    if (i >= MAX_PARTY && this.maxSeats > MAX_PARTY) {
      if (this.level.regionId !== VILLAGE_ID) return this.nearFloor(start, i - MAX_PARTY);
      const taken = Array.from({ length: i }, (_, k) => (k === 0 ? start : this.seatStart(start, k)));
      const near: [number, number][] = [[0, -TILE], [0, TILE], [TILE, 0], [-TILE, 0], [TILE, -TILE], [-TILE, -TILE], [TILE, TILE], [-TILE, TILE]];
      for (const [ox, oy] of near) {
        const p = { x: start.x + ox, y: start.y + oy };
        if (!this.grid.isSolid(Grid.tileOf(p.x), Grid.tileOf(p.y)) && !taken.some((t) => t.x === p.x && t.y === p.y)) return p;
      }
    }
    const d = TILE * 0.45;
    const offs: [number, number][] = i === 1 ? [[d, 0], [-d, 0], [0, d], [0, -d]] : [[-d, 0], [d, 0], [0, -d], [0, d]];
    for (const [ox, oy] of offs) {
      const p = { x: start.x + ox, y: start.y + oy };
      if (!this.grid.isSolid(Grid.tileOf(p.x), Grid.tileOf(p.y))) return p;
    }
    return { ...start };
  }

  /**
   * Chỗ thứ `k` (từ 0) quanh `start`: ô nền loang 4 hướng (luôn đi tới được, không trong tường), không tính ô của `start`.
   * Bỏ qua ô mà quái lúc dựng màn đánh tới được trong khi không đánh tới `start` (AC-101-2-2: chỗ thêm không nguy hơn chỗ chủ).
   * Không đủ ô sạch thì lấy ô gần nhất còn lại; hết ô → `start`.
   */
  private nearFloor(start: Vec, k: number): Vec {
    const threats = this.level.spawns.flatMap((s) => {
      const def = s.kind === 'enemy' ? this.content.enemies.get(s.enemyId ?? '') : undefined;
      return def ? [{ at: center(s), r: def.attack.triggerTiles * TILE }] : [];
    });
    const hits = (t: { at: Vec; r: number }, p: Vec) => Math.hypot(p.x - t.at.x, p.y - t.at.y) <= t.r && this.grid.lineOfSight(p.x, p.y, t.at.x, t.at.y);
    const fresh = threats.filter((t) => !hits(t, start));
    const q: [number, number][] = [[Grid.tileOf(start.x), Grid.tileOf(start.y)]];
    const seen = new Set([q[0]!.join()]);
    const safe: Vec[] = [];
    const rest: Vec[] = [];
    for (let i = 0; i < q.length && safe.length <= k && q.length < 64; i++)
      for (const [dx, dy] of [[0, -1], [0, 1], [1, 0], [-1, 0]] as const) {
        const next: [number, number] = [q[i]![0] + dx, q[i]![1] + dy];
        if (this.grid.isSolid(...next) || seen.has(next.join())) continue;
        seen.add(next.join());
        q.push(next);
        const p = { x: Grid.center(next[0]), y: Grid.center(next[1]) };
        (fresh.some((t) => hits(t, p)) ? rest : safe).push(p);
      }
    return [...safe, ...rest][k] ?? { ...start };
  }

  /** Bé còn đứng (không ngã, không bị gỡ). */
  isUp(h: Hero): boolean {
    return h.state !== 'down' && !h.removed;
  }

  /** Dựng lại `targetPool` (không cấp phát mới). */
  private computePool() {
    const pool = this.targetPool;
    pool.length = 0;
    const hs = this.heroes;
    for (const z of this.slowZones) if (z.veil && z.until > this.time) for (const h of hs) if (Math.hypot(h.pos.x - z.x, h.pos.y - z.y) <= z.r) h.veilUntil = Math.max(h.veilUntil, this.time + 250); // Màn Đêm: ẩn riêng, mọi bé trong vùng
    this.anyStealth = false;
    for (const h of hs) if (this.isHidden(h)) this.anyStealth = true;
    if (hs.length === 1) {
      pool.push(hs[0]!);
      return;
    }
    for (const h of hs) if (this.isUp(h)) pool.push(h);
    if (pool.length) return;
    for (const h of hs) if (!h.removed) pool.push(h);
    if (pool.length) return;
    for (const h of hs) pool.push(h);
  }

  private flowX: number[] = [];
  private flowY: number[] = [];

  /** Trường dòng chảy theo mọi bé trong `targetPool` (BFS nhiều nguồn: quái đi về bé gần nhất theo đường thật). */
  refreshFlow(force = false) {
    const pool = this.targetPool;
    for (let i = 0; i < pool.length; i++) {
      this.flowX[i] = Grid.tileOf(pool[i]!.pos.x);
      this.flowY[i] = Grid.tileOf(pool[i]!.pos.y);
    }
    this.flow.setTargets(this.flowX, this.flowY, pool.length, force);
  }

  /** Điểm gần `p` nhất trong các bé còn đứng (null nếu không ai); `maxD` px. */
  nearestUp(p: Vec, maxD = Infinity): Hero | null {
    let best: Hero | null = null;
    let bd = maxD;
    for (const h of this.heroes) {
      if (!this.isUp(h)) continue;
      const d = Math.hypot(h.pos.x - p.x, h.pos.y - p.y);
      if (d <= bd) {
        bd = d;
        best = h;
      }
    }
    return best;
  }

  /**
   * Chọn mục tiêu cho quái/boss `holder` ở vị trí `from`: điểm = khoảng cách (px, ×NO_LOS_PENALTY nếu bị tường che) ÷ hệ số đe dọa
   * (cầm khiên / Khiên Sao bật ×1,5 chỉ khi n ≥ 2 → "taunt mềm"). Thấp nhất thắng; hòa thì theo (uid + chỗ) mod n để quái không đồng loạt dồn chỗ 0.
   * Dính 2 s (`scale.stickyMs`) khỏi nhảy qua lại; hết dính hoặc mục tiêu ngã/gỡ thì chọn lại. n = 1: luôn bé duy nhất.
   * 0.9.6 tàng hình (chỉ khi `anyStealth`): quái thường loại bé đang ẩn khỏi pool; mọi bé đều ẩn → trả một bé ẩn (quái tự thấy `stealthUntil > time` mà bỏ đuổi,
   * xem `updateAggro`); boss (`boss` = true) không bỏ mục tiêu, chỉ nhân đe dọa bé ẩn với `combat.stealth.bossPriorityMul`.
   */
  pickTarget(from: Vec, holder: { targetSeat: number; targetUntil: number }, uid: number, boss = false): Hero {
    const pool = this.targetPool;
    if (pool.length === 1) return pool[0]!;
    const hide = this.anyStealth;
    if (holder.targetSeat >= 0 && this.time < holder.targetUntil) {
      const t = this.heroes[holder.targetSeat];
      if (t && pool.includes(t) && (!hide || boss || !this.isHidden(t))) return t;
    }
    let best = pool[0]!;
    let bs = Infinity;
    const n = this.partyN;
    for (const h of pool) {
      const hidden = hide && this.isHidden(h);
      if (hidden && !boss) continue;
      let d = Math.hypot(h.pos.x - from.x, h.pos.y - from.y);
      if (!this.grid.lineOfSight(from.x, from.y, h.pos.x, h.pos.y)) d *= NO_LOS_PENALTY;
      const taunt = n >= 2 && (h.hasShield || this.time < h.starShieldUntil) ? this.scale.tauntMul : 1;
      const score = (hidden ? d / (taunt * this.content.combat.stealth.bossPriorityMul) : d / taunt) + ((uid + h.seat) % n) * 0.001;
      if (score < bs) {
        bs = score;
        best = h;
      }
    }
    if (bs === Infinity) return pool[0]!; // mọi bé đều ẩn (quái thường): không chọn, không dính
    holder.targetSeat = best.seat;
    holder.targetUntil = this.time + this.scale.stickyMs;
    return best;
  }

  /** Ẩn = đang Hóa Bóng (`stealthUntil`) hoặc đang trong vùng Màn Đêm (`veilUntil`); hai nguồn không cộng dồn (TECH v1.01 mục 8.4). */
  isHidden(h: Hero): boolean {
    return h.stealthUntil > this.time || h.veilUntil > this.time;
  }

  /** Bé tự ra đòn / bị trúng: hết Hóa Bóng (`stealthUntil`); `veilUntil` giữ nguyên nên trong vùng Màn Đêm bé vẫn ẩn. `shadow` (đòn của bóng) không làm hết. */
  breakStealth(h: Hero | undefined, shadow = false) {
    if (h && !shadow && h.stealthUntil > this.time) h.stealthUntil = 0;
  }

  /**
   * Đòn hiểm: hệ số sát thương của một đòn từ bé `seat` lên `target` (quái / boss). Không RNG. `backstabMul` = 0 (mặc định, mọi nghề cũ) → 1.
   * ×`backstabMul` (không nhân chồng) khi đang Hóa Bóng (`stealthUntil`, mọi hướng) hoặc trúng từ sau lưng (góc giữa hướng `target` nhìn và hướng target → bé
   * LỚN HƠN `combat.stealth.backstabArcDeg`); chỉ có `veilUntil` (Màn Đêm) thì chỉ tính sau lưng. Hướng quái nhìn: `facing` có sẵn, chỉ đọc.
   */
  backstabFor(seat: number, target: { pos: Vec; facing: Vec; aggro?: boolean; targetSeat?: number; targetUntil?: number }, stealthed = false): number {
    const h = this.heroes[seat];
    if (!h || h.backstabMul <= 0) return 1;
    if (stealthed || h.stealthUntil > this.time) return h.backstabMul;
    const dx = h.pos.x - target.pos.x;
    const dy = h.pos.y - target.pos.y;
    const len = Math.hypot(dx, dy);
    if (len < 1e-6) return 1;
    const f = this.lookDirOf(target);
    const cos = Math.max(-1, Math.min(1, (dx * f.x + dy * f.y) / len));
    return (Math.acos(cos) * 180) / Math.PI > this.content.combat.stealth.backstabArcDeg + 1e-9 ? h.backstabMul : 1;
  }

  /**
   * Hướng quái nhìn khi tính đòn hiểm (K-590 M4): đang có mục tiêu (aggro, còn dính, còn trong `targetPool`) → hướng về mục tiêu; không thì `facing` (hướng đi cuối, chưa đi = xuống).
   * Chỉ đọc, không RNG, không gọi `targetOf`.
   */
  lookDirOf(e: { pos: Vec; facing: Vec; aggro?: boolean; targetSeat?: number; targetUntil?: number }): Vec {
    const t = e.aggro && (e.targetSeat ?? -1) >= 0 && this.time < (e.targetUntil ?? 0) ? this.heroes[e.targetSeat!] : undefined;
    if (!t || !this.targetPool.includes(t)) return e.facing;
    const dx = t.pos.x - e.pos.x;
    const dy = t.pos.y - e.pos.y;
    const l = Math.hypot(dx, dy);
    return l < 1e-6 ? e.facing : { x: dx / l, y: dy / l };
  }

  /** Mục tiêu hiện tại của quái. */
  targetOf(e: Enemy): Hero {
    return this.pickTarget(e.pos, e, e.uid);
  }

  /** Các chỗ được ghi công cho sự kiện tại `at`: bé còn đứng trong `CREDIT_RADIUS` + bé gây ra (nếu có). Theo thứ tự chỗ. */
  creditSeats(at: Vec, seat = -1): number[] {
    const out: number[] = [];
    for (const h of this.heroes) {
      if (h.seat === seat || (this.isUp(h) && Math.hypot(h.pos.x - at.x, h.pos.y - at.y) <= CREDIT_RADIUS)) out.push(h.seat);
    }
    return out;
  }

  /** Tổng chìa của cả đội (chìa dùng chung: mở cửa lấy của người mở trước, rồi chỗ có chìa đầu tiên). */
  get partyKeys(): number {
    let k = 0;
    for (const h of this.heroes) k += h.keys;
    return k;
  }

  /** Mọi bé còn đứng đều ở gần một lối thoát (để app chờ cả đội trước khi qua màn). */
  allAtExit(): boolean {
    const ups = this.heroes.filter((h) => this.isUp(h));
    if (!ups.length) return false;
    return ups.every((h) => this.exits.some((s) => Math.hypot(center(s).x - h.pos.x, center(s).y - h.pos.y) <= INTERACT_RANGE + h.radius));
  }

  private visionRadiusFor(h: Hero): number {
    let mul = 1;
    for (const m of this.mechs) mul = Math.min(mul, m.inst.visionMul?.(this, h) ?? 1);
    const base = this.dayNight.dayRadius + (this.dayNight.nightRadius - this.dayNight.dayRadius) * this.clock.nightness;
    // Docs/M4-REGIONS: sương ban đêm KHÔNG làm vùng sáng co dưới 4 ô.
    const target = mul < 1 ? Math.max(base * mul, Math.min(base, FOG_MIN_SIGHT)) : base;
    const cap = this.boss?.alive ? this.boss.visionCap(this) : null;
    // US-VIS-05: đèn lồng cộng sau sương (sương vẫn co phần gốc), trần tối của boss vẫn giữ.
    const lamp = this.lanternActive(h) ? h.visionBonus : 0;
    // Làm tròn 0,25 ô: đủ mịn để mép tối co/giãn không giật, vẫn không tính lại mỗi bước.
    return Math.round(Math.min(target + lamp, cap ?? Infinity) * 4) / 4;
  }

  /** US-VIS-05: đèn lồng của bé `h` còn sáng không. */
  lanternActive(h: Hero): boolean {
    return h.visionBonus > 0 && this.time < h.visionBonusUntil;
  }

  /**
   * US-VIS-05: bé `h` thắp đèn lồng — +`amount` ô tầm nhìn trong `durationMs` (thời gian sim, dừng khi tạm dừng).
   * Luật `refresh` (consumables.json): dùng lại khi đang sáng thì tính lại hạn từ bây giờ, không cộng dồn ô.
   * Có hiệu lực từ bước sim kế tiếp.
   */
  useLantern(h: Hero, amount: number, durationMs: number) {
    h.visionBonus = Math.max(0, amount);
    h.visionBonusUntil = this.time + Math.max(0, durationMs);
  }

  /** Tầm nhìn của sim = HỢP tầm nhìn các bé trong `targetPool` (vẽ sương theo bé của máy mình là việc của lớp game). */
  private updateVision() {
    const prevNight = this.clock.phase === 'night' || this.clock.phase === 'dusk';
    this.clock = clockAt(this.time, this.hasDayNight, this.dayNight);
    const nowNight = this.clock.phase === 'night' || this.clock.phase === 'dusk';
    if (nowNight !== prevNight) this.emit({ type: 'hint', text: nowNight ? 'nightfall' : 'daybreak' });
    const pool = this.targetPool;
    const main = pool[0]!;
    this.visionRadius = this.visionRadiusFor(main);
    // Pet chỉ CỘNG vùng sáng quanh nó (không có pet vẫn đủ tầm nhìn tối thiểu).
    const extra: { pos: Vec; radius: number }[] = this.pets.map((p) => ({ pos: p.pos, radius: Math.round(p.def.light * (1 + (NIGHT_LIGHT_BOOST - 1) * this.clock.nightness) * 4) / 4 }));
    if (this.boss?.alive) extra.push(...this.boss.lights(this));
    const others: { pos: Vec; radius: number }[] = [];
    for (let i = 1; i < pool.length; i++) others.push({ pos: pool[i]!.pos, radius: this.visionRadiusFor(pool[i]!) });
    this.vision.update(main.pos, this.visionRadius, extra, others);
  }

  emit(e: SimEvent) {
    this.events.push(e);
    if (this.netTap) this.netOut.push(e);
    // Bước cốt truyện chờ sự kiện của thế giới.
    if (e.type === 'bossDefeated') this.stageEvent('st_boss', e.seat ?? -1, { x: e.x, y: e.y });
    else if (e.type === 'skillCast') this.stageEvent('st_skill', e.seat ?? -1);
  }

  /** Chỉ test/cheat (`god`): máu không xuống dưới 1 nên không bao giờ ngã (ngã một mình = đặt lại màn, boss về đầu — lỗi T-03). Mặc định tắt. */
  godMode = false;

  // ---- Chơi chung qua mạng (Giai đoạn 2, xem netSnapshot.ts). Chơi một mình không dùng gì ở đây.
  /** Host bật: mọi sự kiện được ghi thêm vào `netOut` để gửi cho client (không ảnh hưởng `drainEvents`). */
  netTap = false;
  private netOut: SimEvent[] = [];
  private netEnc: NetEncoder | null = null;
  /** Lấy (và xóa) sự kiện đã gom cho client, đã làm tròn. */
  takeNetEvents(): Record<string, unknown>[] {
    const out = compactEvents(this.netOut);
    this.netOut.length = 0;
    return out;
  }
  /** Ảnh delta cho phát sóng (host, ~20 Hz). */
  netSnapshot(): NetSnap {
    return (this.netEnc ??= new NetEncoder(this)).snapshot();
  }
  /** Ảnh đầy đủ cho một máy nối lại/xin lại (không ảnh hưởng chuỗi delta đang phát). */
  netFull(compact = false): NetSnap {
    return (this.netEnc ??= new NetEncoder(this)).full(compact);
  }
  /** Host mới sau chuyển quyền: bộ mã hóa mới tính delta từ trạng thái hiện tại; `base` = nền lúc dựng màn (giữ ảnh đầy đủ gọn). */
  netResetEncoder(base?: NetBase) {
    this.netEnc = new NetEncoder(this, base);
  }
  /** Chuyển quyền host: gieo lại dòng ngẫu nhiên chung (World phản chiếu không biết trạng thái `rng` của host cũ). */
  reseedRng(seed: string) {
    (this as unknown as { rng: Rng }).rng = new Rng(seed);
  }
  /** World phản chiếu (client): sau khi ghi trạng thái từ ảnh, dựng lại tập mục tiêu + tầm nhìn (hợp các bé) rồi bỏ sự kiện nội bộ. */
  netRefresh() {
    this.computePool();
    this.refreshFlow(); // K-260101-25: khách không chạy `step` → đường đi (`nextGoal`: bản đồ to, gợi ý) phải tính lại ở đây; không bé nào sang ô khác thì bỏ qua
    for (const m of this.mechs) m.inst.netRefresh?.(this);
    this.updateVision();
    this.events.length = 0;
  }

  /** Báo trước vùng đòn: vẽ cam (sự kiện) + ghi vào danh sách nguy hiểm tới hết durationMs + lingerMs. */
  warn(shape: TelegraphShape, durationMs: number, lingerMs = 0, owner: unknown = null, uid = -1, lethal = false) {
    this.dangers.push({ shape, until: this.time + durationMs + lingerMs, owner });
    this.emit({ type: 'telegraph', uid, shape, durationMs, ...(lethal ? { lethal: true } : {}) });
  }

  /** Hệ số tốc độ anh hùng do mây bào tử của quái (tự dọn vùng hết hạn). */
  heroZoneMul(p: Vec): number {
    let m = 1;
    for (let i = this.heroSlowZones.length - 1; i >= 0; i--) {
      const z = this.heroSlowZones[i]!;
      if (z.until <= this.time) {
        this.heroSlowZones.splice(i, 1);
        continue;
      }
      if (Math.hypot(p.x - z.x, p.y - z.y) <= z.r) m = Math.min(m, z.mul);
    }
    return m;
  }

  /** Bỏ các vùng nguy hiểm của một chủ (đòn đã kết thúc sớm). */
  clearDangers(owner: unknown) {
    for (let i = this.dangers.length - 1; i >= 0; i--) if (this.dangers[i]!.owner === owner) this.dangers.splice(i, 1);
  }

  /** Điểm có nằm trong vùng đang báo trước nào không. */
  inDanger(p: Vec, pad = 0): boolean {
    return this.dangers.some((d) => inShape(d.shape, p, pad));
  }

  /** Lấy và xóa sự kiện tích lũy từ lần gọi trước. */
  drainEvents(): SimEvent[] {
    const out = this.events;
    this.events = [];
    return out;
  }

  /**
   * Một bước 60 Hz. `input`: một input (chơi một mình) hoặc mảng input THEO THỨ TỰ CHỖ (thiếu = đứng yên). Thứ tự áp trong tick:
   * chỗ 0,1,2 → (ngã/cứu) → cơ chế → trường dòng chảy → quái → boss → pet → tách quái → đạn → bẫy/xe/cổng sinh/đợt đòn → tầm nhìn.
   */
  step(input: HeroInput | readonly HeroInput[]) {
    const dt = STEP_MS;
    this.time += dt;
    this.tick++;
    const heroes = this.heroes;
    for (const h of heroes) {
      h.prev.x = h.pos.x;
      h.prev.y = h.pos.y;
    }
    for (const e of this.enemies) {
      e.prev.x = e.pos.x;
      e.prev.y = e.pos.y;
    }
    if (this.boss) {
      this.boss.prev.x = this.boss.pos.x;
      this.boss.prev.y = this.boss.pos.y;
    }
    if (Array.isArray(input)) {
      const arr = input as readonly HeroInput[];
      for (let i = 0; i < heroes.length; i++) this.updateHero(heroes[i]!, arr[i] ?? NO_INPUT, dt);
    } else {
      this.updateHero(heroes[0]!, input as HeroInput, dt);
      for (let i = 1; i < heroes.length; i++) this.updateHero(heroes[i]!, NO_INPUT, dt);
    }
    if (this.partyN > 1 || this.rules.down) this.updateDowned(dt);
    for (const z of this.slowZones) if (z.follow !== undefined) { const f = heroes[z.follow]; if (f) { z.x = f.pos.x; z.y = f.pos.y; } } // S97-15 Vạc dạng b: vùng đi theo bé (vắng follow = đứng yên như cũ)
    this.computePool();
    for (const m of this.mechs) m.inst.update?.(this, dt);
    this.refreshFlow();
    // Quái ở xa và chưa phát hiện người chơi thì "ngủ" — mê cung lớn trăm quái vẫn nhẹ.
    if (this.anyPoison) this.updatePoison(); // S97-13: trước vòng quái ngủ (quái chưa aggro vẫn bị trừ máu)
    if (this.anyHealZone) this.updateHealZones();
    const wake = 16 * TILE * 1.4;
    const pool = this.targetPool;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (this.enemyDrive?.(e, dt)) continue;
      if (!e.aggro) {
        let near = Infinity;
        for (let i = 0; i < pool.length; i++) {
          const hp = pool[i]!.pos;
          const m = Math.abs(e.pos.x - hp.x) + Math.abs(e.pos.y - hp.y);
          if (m < near) near = m;
        }
        if (near > wake) continue;
      }
      this.heavyTurn = !!this.creep && this.content.combat.liveRules.heavyEnemies.includes(e.def.id);
      getBehavior(e.def.behavior)(e, this, dt);
      this.heavyTurn = false;
      if (this.creep && e.elite && !this.rules.noEliteLive) this.updateEliteLive(e);
    }
    for (let i = this.dangers.length - 1; i >= 0; i--) if (this.dangers[i]!.until <= this.time) this.dangers.splice(i, 1);
    if (this.boss) {
      // Đòn gây ra trong lượt của boss = đòn boss → áp trần `BOSS_MAX_HIT_PCT` trong damageHero (PD-402).
      this.bossTurn = true;
      try {
        this.boss.update(this, dt);
      } finally {
        this.bossTurn = false;
      }
    }
    for (const pet of this.pets) {
      pet.prev.x = pet.pos.x;
      pet.prev.y = pet.pos.y;
      if (heroes[pet.ownerSeat]!.state !== 'down') pet.update(this, dt);
    }
    this.separate();
    this.constrainBarriers();
    this.updateSkillZones();
    this.updateProjectiles(dt);
    this.updateHeroShots(dt);
    this.updateTraps();
    this.updateCart(dt);
    this.updateRepairCart();
    if (this.coopQuests) this.updateCoopQuests();
    this.updateSpawners();
    this.updateWaves();
    this.updateFoeRespawn();
    this.updateShadows();
    if (this.beasts.length) updateBeasts(this);
    this.updateStrikes();
    if (this.engines) this.engines.tick(this);
    this.updateVision();
  }

  // ------------------------------------------------------------------ anh hùng

  /** Thông số đòn đánh thường theo vũ khí (cận chiến hoặc tầm xa). */
  private swing(h: Hero) {
    const c = this.content.combat;
    const sw = isMelee(h.weapon) ? c[h.weapon] : c.ranged[h.weapon];
    // K-251231-587: tốc đánh theo nghề (kitAtkSpeed = 1 khi cờ classKit tắt).
    const k = (h.buffOn('atkSpeed', this.time) ? 1 + BUFFS.atkSpeed.amount : 1) * h.kitAtkSpeed;
    if (k === 1) return sw;
    // K-393 Tăng tốc đánh: vung + thu đòn nhanh hơn.
    return { ...sw, windupMs: sw.windupMs / k, recoverMs: sw.recoverMs / k };
  }

  private updateHero(h: Hero, input: HeroInput, dt: number) {
    const cfg = this.content.combat;
    const now = this.time;

    if (h.state === 'down') {
      // Một mình: hết `respawnMs` thì đặt lại cả màn như xưa. Đội: xem `updateDowned` (cứu / tự dậy / cả đội ngã).
      if (this.partyN === 1 && !this.rules.down && now - h.downAt >= cfg.hero.respawnMs) this.respawnHero(h);
      return;
    }
    if (h.removed) return;
    // Xe mỏ tốc hành: cơ chế lái thay (chỉ đổi làn) — màn khác không có `heroDrive`.
    if (this.heroDrive?.(h, input, dt)) return;
    h.mana = Math.min(h.maxMana, h.mana + (h.manaRegen * dt) / 1000);
    // creepLive (MONSTER-MECHANICS §6): hồi nền giảm và CHỈ ngoài trận (không trúng đòn / không đánh trúng trong regenIdleMs).
    const lr = this.creep ? this.content.combat.liveRules : null;
    const regen = lr ? (this.boss?.live ? 0 : now - h.lastCombatAt >= lr.regenIdleMs ? Math.max(h.hpRegenPct * lr.regenMul, lr.regenOtherPct) : 0) : h.hpRegenPct;
    if (regen > 0 && h.hp < h.maxHp) {
      // Hồi máu %/s của nghề mới (chỉ khi cờ classKit): cộng dồn phần lẻ, trả máu nguyên.
      h.hpRegenAcc += (h.maxHp * regen * dt) / 1000;
      const whole = Math.floor(h.hpRegenAcc);
      if (whole > 0) {
        h.hpRegenAcc -= whole;
        h.hp = Math.min(h.maxHp, h.hp + whole);
      }
    }
    // K-393 Tăng hồi máu (cộng riêng, không đụng hồi máu nghề).
    if (h.buffOn('regen', now) && h.hp < h.maxHp) {
      h.buffRegenAcc += (h.maxHp * BUFFS.regen.amount * dt) / 1000;
      const whole = Math.floor(h.buffRegenAcc);
      if (whole > 0) {
        h.buffRegenAcc -= whole;
        h.hp = Math.min(h.maxHp, h.hp + whole);
      }
    }
    // Lệnh Giúp (cạnh lên) — chỉ có nghĩa trong đội.
    if (input.help && this.partyN > 1) this.applyHelp(h, input.help.target, input.help.healPct);
    // Đang giữ nút cứu cạnh một bạn ngã → không đánh/dùng kỹ năng trong lúc đó (vẫn đi được).
    const reviving = (input.revive || input.reviveWait) && this.partyN > 1 ? this.channelRevive(h, !input.revive) : false;
    if (input.attack && !reviving) h.attackBufferedAt = now;
    const sw = this.swing(h);

    // Kết thúc đòn / kỹ năng / đỡ.
    if (h.state === 'attack' && now - h.attackAt >= sw.windupMs + sw.recoverMs) h.setState('idle', now);
    if (h.state === 'cast' && h.castSkill && now - h.castAt >= h.castSkill.castMs + 180) {
      h.castSkill = null;
      h.setState('idle', now);
    }
    if (h.state === 'hurt' && now >= h.knock.until) h.setState('idle', now);
    if (h.state === 'block' && now >= h.blockUntil) h.setState('idle', now);
    if (h.extraHits.length > 0) {
      if (h.hp <= 0 || h.weapon !== 'dagger') h.extraHits.length = 0;
      else while (h.extraHits.length > 0 && h.extraHits[0]! <= now) {
        h.extraHits.shift();
        this.swordHit(h, false); // Song Đoản Đao: nhát 2, 3 tính thường (K-590 L2, chỉ nhát đầu có đòn hiểm)
      }
    }
    if (h.weapon !== 'claw' || h.hp <= 0) h.clawStreak = 0; // đổi vũ khí hoặc ngã: bộ đếm xé về 0
    if (h.weapon !== 'whistle') h.whistleHits = 0;
    const busy = h.state === 'attack' || h.state === 'cast' || h.state === 'hurt';

    // Kỹ năng (K / L / Space).
    if (input.skill && !busy && !reviving) this.tryCast(h, input.skill, input);

    // Đánh thường (có đệm phím: bấm sớm trong lúc đang vung vẫn được tính).
    if (!busy && h.state !== 'cast' && now - h.attackBufferedAt <= cfg.hero.inputBufferMs) {
      h.attackBufferedAt = -Infinity;
      if (input.mx || input.my) h.setFacing(input.mx, input.my);
      if (!h.ranged) this.aimAssist(h);
      h.attackAt = now;
      h.attackHitDone = false;
      h.setState('attack', now);
      this.emit({ type: 'heroAttack', facing: { ...h.facing }, seat: h.seat });
    }
    if (h.state === 'attack' && !h.attackHitDone && now - h.attackAt >= sw.windupMs) {
      h.attackHitDone = true;
      if (h.ranged) {
        const r = cfg.ranged[h.weapon as keyof typeof cfg.ranged];
        // Bộ Lữ Khách Gió 6 món: đạn đánh thường xuyên thêm 1 quái (sát thương sau xuyên × pierceMul).
        const pierce = h.pierceMul > 0 ? 1 : 0;
        const dir = this.aimRanged(r.rangeTiles, h);
        const n = (r.count ?? 1) + (r.count ? h.shotAdd : 0);
        for (let i = 0; i < n; i++) {
          const a = ((i - (n - 1) / 2) * (r.spreadDeg ?? 0) * Math.PI) / 180;
          this.fireHeroShot({ x: dir.x * Math.cos(a) - dir.y * Math.sin(a), y: dir.x * Math.sin(a) + dir.y * Math.cos(a) }, { speed: h.projSpeed ? r.projectileSpeed * (1 + h.projSpeed) : r.projectileSpeed, rangeTiles: h.shotRange ? r.rangeTiles * (1 + h.shotRange) : r.rangeTiles, radius: r.radius, damageMul: r.damageMul, fx: r.fx, ...(r.beastEvery ? { whistle: true } : {}), pierce, pierceMul: pierce ? h.pierceMul : 1, aoeRadius: r.aoeRadius ? r.aoeRadius + h.shotRadius : 0, aoeMul: r.aoeMul ?? 0, ...(r.bounces ? { bounces: r.bounces + h.bounceAdd } : {}) }, h);
        }
      } else {
        this.swordHit(h);
        if (h.weapon === 'dagger') for (let k = 1; k < (cfg.dagger.hits ?? 1); k++) h.extraHits.push(now + k * (cfg.dagger.hitGapMs ?? 0)); // Song Đoản Đao: các nhát sau
      }
    }
    if (h.state === 'cast' && h.castSkill && !h.castDone && now - h.castAt >= h.castSkill.castMs) {
      h.castDone = true;
      h.castUndo = null;
      getSkill(h.castSkill.behavior).release(this, h.castSkill, h);
      this.bonusSpell(h);
      if (this.engines) this.engines.onCast(this, h, h.castSkill); // CHUỖI (US-092-2): móc tung chiêu, chỉ khi cờ cỗ máy bật
    }

    // Di chuyển.
    let mx = input.mx;
    let my = input.my;
    const len = Math.hypot(mx, my);
    if (len > 1) {
      mx /= len;
      my /= len;
    }
    if (now < h.knock.until) {
      this.moveHero((h.knock.vx * dt) / 1000, (h.knock.vy * dt) / 1000, h);
    } else if (h.state !== 'hurt') {
      const slow = this.speedMulAt(Grid.tileOf(h.pos.x), Grid.tileOf(h.pos.y)) * (this.boss?.alive ? this.boss.heroSpeedMul(this, h.pos) : 1) * (this.heroSlowZones.length ? this.heroZoneMul(h.pos) : 1);
      const factor = (h.state === 'attack' ? sw.moveFactor : h.state === 'cast' ? 0.3 : h.state === 'block' ? 0.5 : 1) * slow;
      const step = (h.runSpeed(factor, now) * dt) / 1000;
      const locked = h.state === 'attack' || h.state === 'cast' || h.state === 'block';
      if (len > 0.1) {
        if (!locked) h.setFacing(mx, my);
        this.moveHero(mx * step, my * step, h);
        if (!locked) h.setState('run', now);
        h.stride += step;
        if (h.stride >= TILE * 0.9) {
          h.stride = 0;
          this.emit({ type: 'heroStep', seat: h.seat });
        }
      } else if (h.state === 'run') h.setState('idle', now);
    }
    // Sàn xoay / băng chuyền của boss kéo người chơi.
    const push = this.boss?.alive ? this.boss.heroPush(this, h) : null;
    if (push) this.moveHero((push.x * dt) / 1000, (push.y * dt) / 1000, h);
    for (const m of this.mechs) {
      const p = m.inst.heroPush?.(this, h);
      if (p) this.moveHero((p.x * dt) / 1000, (p.y * dt) / 1000, h);
    }

    this.pickUpKeys(h);
    this.pickUpSupplies(h);
    if (this.buffDrops.length) this.pickUpBuffs(h);
    this.checkSafe(h);
    if (input.interact) this.interact(h);
  }

  private tryCast(h: Hero, key: 'K' | 'L' | 'SPACE', input: HeroInput) {
    const skill = h.skills[key];
    const now = this.time;
    if (!skill) return this.emit({ type: 'skillFail', key, reason: 'locked', seat: h.seat });
    // Cờ classKit: chiêu mốc chỉ tung được khi đang cầm đúng vũ khí của bộ chiêu (bộ riêng: `weapon`; bộ gốc: vũ khí khởi đầu của nghề).
    if (this.classKit && 'line' in skill) {
      const own = (skill as { weapon?: string }).weapon ?? this.content.classes.get(skill.classId)?.starterWeapon;
      if (own && own !== h.weapon) return this.emit({ type: 'skillFail', key, reason: 'locked', seat: h.seat });
    }
    if (now < (h.cooldownUntil[key] ?? 0)) return this.emit({ type: 'skillFail', key, reason: 'cooldown', seat: h.seat });
    const cost = h.skillCost(skill);
    if (h.mana < cost) return this.emit({ type: 'skillFail', key, reason: 'mana', seat: h.seat });
    // AC-096-4-3 (K-585, H2): Nhát Sau Lưng không có quái / boss trong tầm thì bỏ lần bấm: không lướt, không trừ mana, không hồi chiêu; báo cho bé (AC-096-4-9, PD-799).
    if (Number(skill.params['behind'] ?? 0) > 0 && !behindPlan(this, h, Number(skill.params['tiles'] ?? 3) * TILE)) return this.emit({ type: 'skillFail', key, reason: 'no_target', seat: h.seat });
    if (this.castRefund) h.castUndo = { key, mana: cost, cd: h.cooldownUntil[key] ?? 0 };
    h.mana -= cost;
    h.cooldownUntil[key] = now + h.skillCooldown(skill);
    if (input.mx || input.my) h.setFacing(input.mx, input.my);
    h.castSkill = skill;
    h.castAt = now;
    h.castDone = false;
    h.setState('cast', now);
    this.emit({ type: 'skillCast', key, skillId: skill.id, behavior: skill.behavior, seat: h.seat });
    // 0.9.6 (K-585, H1): chiêu GÂY SÁT THƯƠNG phá Hóa Bóng ngay lúc cast (kể cả trượt, kể cả Bóng Đánh Theo / Phân Thân); Hóa Bóng và Màn Đêm không phá.
    if (skill.behavior !== 'stealth' && (skill.behavior === 'shadow' || ['damageMul', 'burstMul', 'throwCount'].some((k) => Number(skill.params[k] ?? 0) > 0))) this.breakStealth(h);
  }

  /** Hướng bắn hỗ trợ: quái/boss gần nhất trong tầm, ±50° hướng nhìn, không bị tường chặn (Input 3.2). */
  aimRanged(rangeTiles: number, h: Hero = this.hero): Vec {
    const range = rangeTiles * TILE;
    let best: Vec | null = null;
    let bestScore = Infinity;
    const consider = (pos: Vec) => {
      const dx = pos.x - h.pos.x;
      const dy = pos.y - h.pos.y;
      const d = Math.hypot(dx, dy);
      if (d > range || d < 1) return;
      const cos = (dx * h.facing.x + dy * h.facing.y) / d;
      if (cos < 0.64 || !this.grid.lineOfSight(h.pos.x, h.pos.y, pos.x, pos.y)) return;
      const score = d * (2 - cos);
      if (score < bestScore) {
        bestScore = score;
        best = { x: dx / d, y: dy / d };
      }
    };
    for (const e of this.enemies) if (e.targetable) consider(e.pos);
    if (this.boss?.alive && this.boss.state !== 'dormant') consider(this.boss.pos);
    if (best) h.setFacing((best as Vec).x, (best as Vec).y);
    return best ?? { ...h.facing };
  }

  nextShotId(): number {
    return this.nextProjectileId++;
  }

  nextBeastId(): number {
    return ++this.beastSeq;
  }

  /** Hút quái về (x, y), dừng ở bán kính quái + 16 px. `delayMs` = đang bị trói chừng ấy thì đà kéo chờ tới khi hết trói. */
  pullTo(e: Enemy, x: number, y: number, pull: number, delayMs = 0) {
    const dx = x - e.pos.x;
    const dy = y - e.pos.y;
    const d = Math.hypot(dx, dy);
    const ms = this.content.combat.enemyKnockbackMs;
    const v = Math.min(pull, (Math.max(0, d - e.radius - 16) * 1000) / ms);
    if (d > 1e-6 && v > 0) e.knock = { vx: (dx / d) * v, vy: (dy / d) * v, until: this.time + delayMs + ms };
  }

  fireHeroShot(
    dir: Vec,
    o: { speed: number; rangeTiles: number; radius: number; damageMul: number; fx: string; pierce: number; pierceMul?: number; aoeRadius: number; aoeMul: number; stunMs?: number; healPct?: number; element?: string; shadow?: boolean; stealthed?: boolean; bounces?: number; bounceMul?: number; bounceRangeTiles?: number; poison?: PoisonSpec; slow?: { ms: number; mul: number }; whistle?: boolean },
    h: Hero = this.hero,
  ): HeroShot {
    // Chỉ số phụ rangedDamage: mọi đạn của anh hùng (đánh thường + kỹ năng bắn).
    const atk = h.atk * h.rangedMul;
    // Cung thủ (cờ classKit): đạn xuyên hết quái, không giảm sát thương sau xuyên. Đạn nổ vùng (Hạt Nổ) hoặc nảy thì giữ nguyên: nổ/nảy chỉ chạy khi đạn tan ở quái đầu.
    if (h.kitPierce && !(o.aoeRadius > 0) && !o.bounces) o = { ...o, pierce: 99, pierceMul: 1 };
    const shot: HeroShot = {
      id: this.nextProjectileId++,
      ownerSeat: h.seat,
      pos: { x: h.pos.x + dir.x * (h.radius + 6), y: h.pos.y + dir.y * (h.radius + 6) },
      prev: { x: h.pos.x, y: h.pos.y },
      vel: { x: dir.x * o.speed * h.kitProjSpeed, y: dir.y * o.speed * h.kitProjSpeed },
      radius: o.radius,
      damage: Math.round(atk * o.damageMul),
      rangeLeft: o.rangeTiles * TILE,
      pierceLeft: o.pierce,
      hit: new Set(),
      fx: o.fx,
      aoeRadius: o.aoeRadius,
      aoeDamage: Math.round(atk * o.damageMul * o.aoeMul),
      stunMs: o.stunMs ?? 0,
      healPct: o.healPct ?? 0,
      ...(o.element ? { element: o.element } : {}),
      ...(o.shadow ? { shadow: true } : h.stealthUntil > this.time || o.stealthed ? { stealthed: true } : {}),
      bounceLeft: o.bounces ?? 0,
      bounceDamage: Math.round(atk * o.damageMul * (o.bounceMul ?? 0.7)),
      bounceRange: (o.bounceRangeTiles ?? 4) * TILE,
      pierceMul: o.pierceMul ?? 1,
      magic: h.weapon === 'wand' || h.weapon === 'scepter' || h.weapon === 'beam_cannon',
      ...(o.poison ? { poison: o.poison } : {}),
      ...(o.slow ? { slow: o.slow } : {}),
      ...(o.whistle ? { whistle: true as const } : {}),
    };
    this.breakStealth(h, o.shadow); // bắn (kể cả trượt) = hết Hóa Bóng ngay lúc bắn, đồng nhất với cận chiến; cast Hóa Bóng / Màn Đêm không đi qua đây
    this.heroShots.push(shot);
    this.emit({ type: 'heroShot', id: shot.id, fx: shot.fx, seat: h.seat });
    return shot;
  }

  /** Lửa Nảy: từ quái vừa trúng, bắn tiếp sang quái gần nhất chưa trúng (trong tầm, không qua tường). */
  private bounceFrom(p: HeroShot, at: Vec) {
    let best: Enemy | null = null;
    let bestD = p.bounceRange;
    for (const e of this.enemies) {
      if (!e.alive || p.hit.has(e.uid)) continue;
      const d = Math.hypot(e.pos.x - at.x, e.pos.y - at.y);
      if (d > bestD || !this.grid.lineOfSight(at.x, at.y, e.pos.x, e.pos.y)) continue;
      best = e;
      bestD = d;
    }
    if (!best) return;
    const d = Math.max(1, bestD);
    const dir = { x: (best.pos.x - at.x) / d, y: (best.pos.y - at.y) / d };
    const speed = Math.hypot(p.vel.x, p.vel.y);
    const shot: HeroShot = {
      ...p,
      id: this.nextProjectileId++,
      pos: { ...at },
      prev: { ...at },
      vel: { x: dir.x * speed, y: dir.y * speed },
      damage: p.bounceDamage,
      rangeLeft: p.bounceRange + TILE,
      pierceLeft: 0,
      hit: new Set(p.hit),
      aoeRadius: 0,
      aoeDamage: 0,
      bounceLeft: p.bounceLeft - 1,
    };
    this.heroShots.push(shot);
    this.emit({ type: 'heroShot', id: shot.id, fx: shot.fx, seat: p.ownerSeat });
    this.emit({ type: 'skillBounce', fromX: at.x, fromY: at.y, toX: best.pos.x, toY: best.pos.y, fx: p.fx, seat: p.ownerSeat });
  }

  private updateHeroShots(dt: number) {
    for (let i = this.heroShots.length - 1; i >= 0; i--) {
      const p = this.heroShots[i]!;
      p.prev.x = p.pos.x;
      p.prev.y = p.pos.y;
      if (p.home !== undefined && !p.harmless) steerHome(this, p);
      const sx = (p.vel.x * dt) / 1000;
      const sy = (p.vel.y * dt) / 1000;
      p.pos.x += sx;
      p.pos.y += sy;
      p.rangeLeft -= Math.hypot(sx, sy);
      let gone = false;
      let hitAt: Vec | null = null;
      let bounceAt: Vec | null = null;
      let bitAt: Vec | null = null;
      const mods: HitMods = { stunMs: p.stunMs, healPct: p.healPct, seat: p.ownerSeat, ...(p.element ? { element: p.element } : {}), ...(p.stealthed ? { stealthed: true } : {}), ...(p.shadow ? { shadow: true } : {}), ...(p.poison ? { poison: p.poison } : {}), ...(p.slow ? { slow: p.slow } : {}) };
      if (!p.harmless) {
        for (const e of this.enemies) {
          if (!e.targetable || p.hit.has(e.uid)) continue;
          if (Math.hypot(e.pos.x - p.pos.x, e.pos.y - p.pos.y) > e.radius + p.radius) continue; // quét theo đoạn prev→pos: đạn nhanh không xuyên qua quái
          p.hit.add(e.uid);
          hitAt = { ...e.pos };
          // Khiên lăng kính / mai gương (M4): đạn trúng mặt trước bật lệch hoặc dội ngược, không gây sát thương.
          const passes = this.shellPasses(p, e);
          if (!passes && this.deflectShot(p, e)) {
            gone = true;
            hitAt = { ...p.pos };
            break;
          }
          // Đánh xa: hit-stop chỉ dừng quái (DECISIONS), đẩy nhẹ.
          const hpBefore = e.hp;
          this.hitEnemy(e, p.damage, p.prev, 120, 60, passes ? { ...mods, ignoreShield: true } : mods);
          bitAt = { ...e.pos };
          if (p.whistle && e.hp < hpBefore) whistleHit(this, p, e.uid, bitAt);
          if (p.pierceLeft-- <= 0) {
            gone = true;
            if (p.bounceLeft > 0 && !(p.poison && !e.alive)) bounceAt = { ...e.pos }; // độc nhảy không nảy khi quái vừa chết (AC-097-7-5); đạn không độc: như cũ
            break;
          }
          if (p.pierceMul !== 1) p.damage = Math.max(1, Math.round(p.damage * p.pierceMul));
        }
        const b = this.boss;
        if (!gone && b?.alive && !p.hit.has(-1) && distToSeg(b.pos, p.prev, p.pos) <= b.radius + p.radius) {
          p.hit.add(-1);
          if (b.invulnerable) this.emit({ type: 'blocked', uid: -1, x: b.pos.x, y: b.pos.y });
          else {
            const exposed = b.exposed;
            const cm = this.critMulFor(p.ownerSeat);
            const dmg = b.takeHit(this, Math.round(p.damage * cm * (this.heroes[p.ownerSeat]?.kitDmgMul ?? 1) * this.elementGearMul(mods)), p.ownerSeat, p.shadow, p.stealthed);
            if (p.poison && b.alive) this.applyPoison(b, p.poison, p.ownerSeat); // boss: độc có sát thương, không chậm
            if (dmg > 0) this.skillHeal(p.healPct, this.heroes[p.ownerSeat]);
            if (p.whistle && dmg > 0) whistleHit(this, p, -1, b.pos);
            this.emit(dmg > 0 || !b.alive ? { type: 'bossHit', damage: dmg, x: b.pos.x, y: b.pos.y, exposed, killed: !b.alive, seat: p.ownerSeat, ...(cm > 1 ? { crit: true } : {}), ...(b.backstab ? { backstab: true } : {}) } : { type: 'blocked', uid: -1, x: b.pos.x, y: b.pos.y });
            if (dmg > 0 && this.engines?.armor) this.engines.onHit(this, b, p.ownerSeat, dmg, !b.alive); // Giáp: boss là nguồn kích cỗ máy (GA4)
          }
          hitAt = { ...b.pos };
          if (!b.invulnerable) bitAt = { ...b.pos };
          gone = true;
        }
      }
      if (!gone && (this.grid.blocksSight(Grid.tileOf(p.pos.x), Grid.tileOf(p.pos.y)) || !this.grid.lineOfSight(p.prev.x, p.prev.y, p.pos.x, p.pos.y) || p.rangeLeft <= 0)) gone = true;
      if (gone) {
        if (hitAt) p.pos = hitAt;
        if (p.aoeRadius > 0 && !p.harmless) this.explode(p);
        if (bounceAt) this.bounceFrom(p, bounceAt);
        if (p.cubMul && bitAt) spawnCub(this, p, bitAt);
        this.heroShots.splice(i, 1);
        this.emit({ type: 'heroShotGone', id: p.id, x: p.pos.x, y: p.pos.y, fx: p.fx, aoe: p.aoeRadius });
      }
    }
  }

  /** Nổ vùng nhỏ (Tia Lửa): trúng quái quanh điểm nổ, không xuyên tường. */
  private explode(p: HeroShot) {
    for (const e of this.enemies) {
      if (!e.targetable || p.hit.has(e.uid)) continue;
      if (Math.hypot(e.pos.x - p.pos.x, e.pos.y - p.pos.y) > p.aoeRadius + e.radius) continue;
      if (!this.grid.lineOfSight(p.prev.x, p.prev.y, e.pos.x, e.pos.y)) continue;
      this.hitEnemy(e, p.aoeDamage, p.pos, 160, 40, { stunMs: p.stunMs, healPct: p.healPct, seat: p.ownerSeat, ...(p.element ? { element: p.element } : {}), ...(p.poison ? { poison: p.poison } : {}), ...(p.slow ? { slow: p.slow } : {}) });
    }
  }

  /** Mê cung có nhiệm vụ độ Khó / Rất khó (dùng cho biến thể Khó của quái, vd. Rùa Long). */
  get hardLevel(): boolean {
    return !!this.level.quests?.some((q) => q.difficulty === 'hard' || q.difficulty === 'very_hard');
  }

  /** Ngày hay đêm (hoàng hôn tính là đêm, giống gợi ý) — dùng cho mai gương Rùa Long Khó. */
  get nightNow(): boolean {
    return this.clock.phase === 'night' || this.clock.phase === 'dusk';
  }

  /** Mai gương Rùa Long Khó: loại đạn nào được dội ngay lúc này (null = mọi loại / không áp dụng). */
  shellKinds(e: Enemy): ('physical' | 'magic')[] | null {
    const h = e.def.shield?.hard;
    if (!h || e.def.shield?.deflect !== 'mirror' || !this.hardLevel) return null;
    return this.nightNow ? h.night : h.day;
  }

  /** Đạn không thuộc loại mai đang dội → xuyên mai (chỉ khi mặt trước đang chặn thật). */
  private shellPasses(p: HeroShot, e: Enemy): boolean {
    const kinds = this.shellKinds(e);
    if (!kinds || e.state === 'transform' || !e.shieldBlocks(p.prev, this.time)) return false;
    return !kinds.includes(p.magic ? 'magic' : 'physical');
  }

  /**
   * Đạn anh hùng chạm mặt trước của quái có `shield.deflect` (M4 2.1 / 5.1). Trả true nếu đã xử lý (đạn gốc tan):
   * - "glance" (Golem Khiên Lăng Kính): đạn bật lệch sang bên (vuông góc hướng khiên, không quay về người chơi), vô hại, tan sau ~1,5 ô.
   * - "mirror" (Rùa Long Vảy Gương): mai lóe + dội đạn ngược hướng bay, chậm (× reflectSpeedMul) và có vạch báo cam suốt đường bay
   *   → né được; sát thương nhỏ (reflectMul × tấn công quái). Tối đa 1 viên dội / 0,6 s mỗi rùa (Tên Chẻ Ba không thành mưa đạn) — viên thừa chỉ bị chặn.
   * Lúc quái đang báo trước/ra đòn (thò đầu cắn) hoặc khiên đang nhấc thì không dội (shieldBlocks = false) → đánh được.
   */
  private deflectShot(p: HeroShot, e: Enemy): boolean {
    const sh = e.def.shield;
    if (!sh?.deflect || e.state === 'transform' || !e.shieldBlocks(p.prev, this.time)) return false;
    p.aoeRadius = 0; // đạn nổ (Tia Lửa) cũng bị khiên đỡ trọn
    const speed = Math.hypot(p.vel.x, p.vel.y) || 1;
    const d = { x: p.vel.x / speed, y: p.vel.y / speed };
    if (sh.deflect === 'glance') {
      // Bật sang bên: theo phía đạn đang lệch so với mặt khiên (mặc định bên phải khiên).
      const t = { x: -e.facing.y, y: e.facing.x };
      const side = d.x * t.x + d.y * t.y >= 0 ? 1 : -1;
      const out = { x: t.x * side * 0.9 + e.facing.x * 0.45, y: t.y * side * 0.9 + e.facing.y * 0.45 };
      const len = Math.hypot(out.x, out.y) || 1;
      const v = speed * 0.7;
      this.heroShots.push({
        ...p,
        id: this.nextProjectileId++,
        pos: { ...p.pos },
        prev: { ...p.pos },
        vel: { x: (out.x / len) * v, y: (out.y / len) * v },
        damage: 0,
        rangeLeft: TILE * 1.5,
        pierceLeft: 0,
        hit: new Set([e.uid]),
        aoeRadius: 0,
        aoeDamage: 0,
        bounceLeft: 0,
        harmless: true,
      });
      this.emit({ type: 'heroShot', id: this.nextProjectileId - 1, fx: p.fx, seat: p.ownerSeat });
      this.emit({ type: 'blocked', uid: e.uid, x: e.pos.x, y: e.pos.y });
      this.emit({ type: 'enemyFx', uid: e.uid, fx: 'glance', x: p.pos.x, y: p.pos.y, dir: { x: out.x / len, y: out.y / len } });
      return true;
    }
    // mirror
    if (this.time < e.mirrorReadyAt) {
      this.emit({ type: 'blocked', uid: e.uid, x: e.pos.x, y: e.pos.y });
      return true;
    }
    e.mirrorReadyAt = this.time + 600;
    const back = { x: -d.x, y: -d.y };
    const v = Math.min(300, speed * (sh.reflectSpeedMul ?? 0.5));
    const range = Math.min(8 * TILE, Math.max(3 * TILE, Math.hypot(this.heroes[p.ownerSeat]!.pos.x - e.pos.x, this.heroes[p.ownerSeat]!.pos.y - e.pos.y) + 2 * TILE));
    const a = e.def.attack;
    const proj: Projectile = {
      id: this.nextProjectileId++,
      ownerUid: e.uid,
      pos: { x: e.pos.x + back.x * (e.radius + 4), y: e.pos.y + back.y * (e.radius + 4) },
      prev: { x: e.pos.x, y: e.pos.y },
      vel: { x: back.x * v, y: back.y * v },
      radius: 8,
      damage: Math.max(1, Math.round(e.atk * (sh.reflectMul ?? 0.3))),
      knockback: Math.min(160, a.knockback),
      rangeLeft: range,
    };
    this.projectiles.push(proj);
    // Vạch báo cam theo đường bay (giữ tới khi đạn bay hết tầm) — trẻ thấy và bước ngang là né.
    this.warn({ type: 'aim', from: { ...proj.pos }, dir: back, length: range }, Math.round((range / v) * 1000), 0, proj, e.uid);
    this.emit({ type: 'projectileFired', id: proj.id });
    this.emit({ type: 'enemyFx', uid: e.uid, fx: 'mirror', x: e.pos.x, y: e.pos.y, dir: back });
    return true;
  }

  /**
   * Bộ Tinh Tú 6 món — phép hỗ trợ: kỹ năng vừa có hiệu lực → một ngôi sao rơi xuống quái/boss gần nhất trong tầm (nhìn thấy),
   * sát thương atk × value × bonusSpellAtkMul. Hồi chiêu riêng; không có mục tiêu thì không tốn hồi chiêu.
   */
  private bonusSpell(h: Hero) {
    if (h.bonusSpellValue <= 0 || this.time < h.bonusSpellReadyAt) return;
    const g = this.content.combat.gear;
    const range = g.bonusSpellRangeTiles * TILE;
    let best: Vec | null = null;
    let bestD = range;
    const consider = (p: Vec, r: number) => {
      const d = Math.hypot(p.x - h.pos.x, p.y - h.pos.y) - r;
      if (d > bestD || !this.grid.lineOfSight(h.pos.x, h.pos.y, p.x, p.y)) return;
      best = { ...p };
      bestD = d;
    };
    for (const e of this.enemies) if (e.targetable) consider(e.pos, e.radius);
    const b = this.boss;
    if (b?.alive && b.state !== 'dormant') consider(b.pos, b.radius);
    if (!best) return;
    const at = best as Vec;
    h.bonusSpellReadyAt = this.time + h.bonusSpellCdMs;
    const r = g.bonusSpellRadiusTiles * TILE;
    this.strikes.push({ at: this.time + 250, x: at.x, y: at.y, r, dmg: Math.max(1, Math.round(h.atk * h.bonusSpellValue * g.bonusSpellAtkMul)), fx: 'star', seat: h.seat });
    this.emit({ type: 'zoneOn', x: at.x, y: at.y, radius: r, ms: 250, fx: 'bonus_star' });
  }

  /** Ngắm hỗ trợ: xoay đòn về quái gần nhất trong tầm & trong ±60° hướng đang nhìn. */
  private aimAssist(h: Hero) {
    const sw = this.swing(h);
    const range = ('range' in sw ? sw.range : 80) + 40;
    let best: Enemy | null = null;
    let bestScore = Infinity;
    for (const e of this.enemies) {
      if (!e.targetable) continue;
      const dx = e.pos.x - h.pos.x;
      const dy = e.pos.y - h.pos.y;
      const d = Math.hypot(dx, dy);
      if (d > range + e.radius || d < 1) continue;
      const cos = (dx * h.facing.x + dy * h.facing.y) / d;
      if (cos < 0.5) continue;
      const score = d * (2 - cos);
      if (score < bestScore) {
        bestScore = score;
        best = e;
      }
    }
    const b = this.boss;
    if (b?.alive && b.state !== 'dormant') {
      const d = Math.hypot(b.pos.x - h.pos.x, b.pos.y - h.pos.y);
      if (d <= range + b.radius && (!best || d < bestScore)) best = b as unknown as Enemy;
    }
    if (best) h.setFacing(best.pos.x - h.pos.x, best.pos.y - h.pos.y);
  }

  private swordHit(h: Hero, first = true) {
    let landed = false;
    const sw = this.content.combat[isMelee(h.weapon) ? h.weapon : 'sword'];
    const atk = Math.round(h.atk * sw.damageMul * (h.basicMul === 1 ? 1 : h.basicMul)); // basicMul chỉ ≠ 1 khi cờ classKit (nội tại Hộ vệ +15%)
    const halfArc = Math.cos(((sw.arcDeg / 2) * Math.PI) / 180);
    const range = h.weapon === 'vinewhip' ? sw.range * (1 + h.shotRange) : sw.range; // Roi Dài (vk3.1)
    const root = sw.rootMs ? { stunMs: sw.rootMs + h.rootAdd } : null; // trùm đi nhánh riêng nên không bị trói
    for (const e of this.enemies) {
      if (!e.targetable) continue;
      const dx = e.pos.x - h.pos.x;
      const dy = e.pos.y - h.pos.y;
      const d = Math.hypot(dx, dy);
      if (d > range + e.radius) continue;
      if (d > e.radius && (dx * h.facing.x + dy * h.facing.y) / d < halfArc) continue;
      if (!this.grid.lineOfSight(h.pos.x, h.pos.y, e.pos.x, e.pos.y)) continue;
      landed = true;
      this.hitEnemy(e, atk, h.pos, sw.knockback, sw.hitstopMs, !first ? { seat: h.seat, shadow: true } : root ? { seat: h.seat, ...root } : h.seat ? { seat: h.seat } : undefined);
    }
    const b = this.boss;
    if (b?.alive) {
      const dx = b.pos.x - h.pos.x;
      const dy = b.pos.y - h.pos.y;
      const d = Math.hypot(dx, dy);
      if (d <= range + b.radius && (d <= b.radius || (dx * h.facing.x + dy * h.facing.y) / d >= halfArc)) {
        if (b.invulnerable) this.emit({ type: 'blocked', uid: -1, x: b.pos.x, y: b.pos.y });
        else {
          const exposed = b.exposed;
          const vr = 0.9 + this.rng.next() * 0.2;
          const cm = this.critMulFor(h.seat);
          const dmg = b.takeHit(this, Math.round(atk * vr * cm * h.kitDmgMul), h.seat, !first);
          this.emit(dmg > 0 || !b.alive ? { type: 'bossHit', damage: dmg, x: b.pos.x, y: b.pos.y, exposed, killed: !b.alive, seat: h.seat, ...(cm > 1 ? { crit: true } : {}), ...(b.backstab ? { backstab: true } : {}) } : { type: 'blocked', uid: -1, x: b.pos.x, y: b.pos.y });
          if (dmg > 0 && this.engines?.armor) this.engines.onHit(this, b, h.seat, dmg, !b.alive);
          if (dmg > 0) landed = true;
        }
      }
    }
    if (landed && h.bloomPct > 0 && h.weapon === 'vinewhip' && this.time >= h.bloomReadyAt) this.bloom(h);
    if (sw.rendEvery && ++h.clawStreak % sw.rendEvery === 0) this.strikes.push({ at: this.time, x: h.pos.x, y: h.pos.y, r: sw.rendRadius ?? 0, dmg: atk, fx: 'claw_rend', seat: h.seat }); // đòn thứ 3, 6, 9…: xé vùng quanh người
    this.breakStealth(h); // đánh thường (kể cả vung trượt): hết ẩn sau khi tính đòn hiểm
  }

  /** Hệ số tốc độ tại ô (rêu tối của boss, bùn…). */
  speedMulAt(tx: number, ty: number): number {
    let mul = this.slowTiles.has(ty * this.grid.w + tx) ? 0.55 : 1;
    for (const m of this.mechs) mul = Math.min(mul, m.inst.speedMul?.(tx, ty) ?? 1);
    return mul;
  }

  /** Lưới vừa đổi (cửa mở, cầu sửa, tường dịch) → tính lại đường đi và tầm nhìn tĩnh. */
  gridChanged() {
    this.refreshFlow(true);
    this.vision.bakeStatic();
  }

  /** Việc cơ chế vùng đang chờ người chơi làm (gợi ý / bot). */
  mechGoals(): MechGoal[] {
    return this.mechs.flatMap((m) => m.inst.goals?.(this) ?? []);
  }

  /** 💤 (AC-097-2-3): mốc hết chậm THẬT của quái = chậm bám theo quái (đạn) hoặc vùng ngủ gật đang phủ (vùng làm chậm của Dược Sĩ). Chỉ để vẽ và gửi ảnh mạng, không đổi tốc độ. */
  drowsyUntil(e: Enemy): number {
    if (!e.alive) return 0;
    let t = e.slowUntil;
    for (const z of this.slowZones) if (z.drowsy && z.until > this.time && Math.hypot(e.pos.x - z.x, e.pos.y - z.y) <= z.r) t = Math.max(t, z.until);
    return t;
  }

  /** Hệ số tốc độ của quái tại điểm (vùng làm chậm). */
  slowAt(p: Vec): number {
    let m = 1;
    for (let i = this.slowZones.length - 1; i >= 0; i--) {
      const z = this.slowZones[i]!;
      if (z.until <= this.time) {
        this.slowZones.splice(i, 1);
        continue;
      }
      if (Math.hypot(p.x - z.x, p.y - z.y) <= z.r) m = Math.min(m, z.mul);
    }
    return m;
  }

  /** Các đợt đòn (Mưa Sao, Bão Ánh Sáng) tới giờ thì nện xuống: trúng quái và boss trong vùng. */
  /** Cổng sinh quái của nhiệm vụ: còn mở thì sinh thêm quái (tối đa 2 con còn sống, 5 con mỗi cổng) khi người chơi ở gần. */
  private readonly spawnerState = new Map<string, { next: number; alive: number[]; total: number }>();
  /** Quái theo đợt của bước "giữ cổng" (data.wave ≥ 1): xuất hiện khi bước mở và mọi đợt trước đã bị hạ (suy từ questDone → lưu/khôi phục sẵn). */
  readonly waveSpawns: Spawn[] = [];
  /** Quái tự hồi (cờ `foeRespawn`): chỗ quái thường, bộ đếm `:r<k>` mỗi chỗ, giờ hẹn lượt kế. */
  readonly foeRespawn: boolean;
  /** Cờ nghề mới (WorldOptions.classKit). */
  readonly classKit: boolean;
  /** Hệ số quái cơ bản CREEP-X3 (null = tắt). */
  private readonly castRefund: boolean;
  readonly petPickup: boolean;
  creep: CreepScale | null;
  /** Cấu hình quái gốc (trước khi nhân theo số người): `addSeat` dựng lại `creep` từ đây. */
  private readonly creepBase: CreepScale | null;
  private readonly respawnSlots: Spawn[] = [];
  private readonly respawnCount = new Map<string, number>();
  private respawnNextAt = 0;
  /** Tổng quái đã hồi cả ván (trần `scale.foeRespawnTotalMax`) và uid cao nhất từng cấp (không dùng lại uid của quái đã dọn). */
  private respawnTotal = 0;
  private uidFloor = 0;
  /** Dọn quái hồi đã chết khỏi mảng, giữ lại con có k cao nhất mỗi chỗ để `restoreSpawnerCounts` dựng lại bộ đếm (khoá thưởng không bị dùng lại). */
  private pruneDeadRespawns() {
    const top = new Map<string, number>();
    for (const e of this.enemies) {
      const m = /^(.*):r(\d+)$/.exec(e.spawnId);
      if (m) top.set(m[1]!, Math.max(top.get(m[1]!) ?? -1, Number(m[2])));
    }
    const keep = (e: World['enemies'][number]) => {
      if (e.alive) return true;
      const m = /^(.*):r(\d+)$/.exec(e.spawnId);
      return !m || Number(m[2]) === top.get(m[1]!);
    };
    if (this.enemies.every(keep)) return;
    for (const e of this.enemies) this.uidFloor = Math.max(this.uidFloor, e.uid);
    const next = this.enemies.filter(keep);
    this.enemies.length = 0;
    this.enemies.push(...next);
  }
  /** Quái THƯỜNG hồi được: không nhiệm vụ, không canh, không đợt, không tinh anh (boss/cổng sinh không nằm trong level.spawns kind enemy). */
  private initRespawnSlots() {
    if (!this.foeRespawn) return;
    for (const s of this.level.spawns) {
      if (s.kind === 'enemy' && !s.questId && !s.guardOf && !s.elite && s.data?.wave === undefined) this.respawnSlots.push(s);
    }
  }
  private slotAlive(s: Spawn) {
    const pre = `${s.id}:r`;
    return this.enemies.some((e) => e.alive && (e.spawnId === s.id || e.spawnId.startsWith(pre)));
  }
  /** Nhịp hồi (ms) theo số người: nhịp gốc / foeRespawnRateMul. */
  /** Bảng theo số bé, đè luật ngã của màn (nếu có). */
  private scaleRow() {
    const row = partyScaleRow(this.content.combat, this.partyN);
    return this.rules.down ? { ...row, ...this.rules.down } : row;
  }

  private respawnEveryMs() {
    return Math.round(FOE_RESPAWN.everyMs / this.power.foeRespawnRateMul);
  }
  private updateFoeRespawn() {
    if (!this.foeRespawn || this.respawnSlots.length === 0 || this.tick % 30 !== 0) return;
    // Không hồi lúc đang đánh boss (boss đã thức, còn sống); boss còn ngủ thì vẫn hồi.
    if (this.time < this.respawnNextAt || (this.boss?.alive && this.boss.state !== 'dormant')) return;
    this.pruneDeadRespawns();
    if (this.respawnTotal >= this.power.foeRespawnTotalMax) return; // hết trần: thôi hồi
    const dead = this.respawnSlots.filter((s) => !this.slotAlive(s));
    if ((this.respawnSlots.length - dead.length) / this.respawnSlots.length > FOE_RESPAWN.alivePct) return;
    const far = FOE_RESPAWN.minTiles * TILE;
    // Kể cả bé đã ngã: chỗ nào có bé trong 8 ô thì chưa hồi, thử lại ở lần kiểm kế. Bé đã rời phòng (removed) không tính.
    const ok = dead.filter((s) => {
      const c = center(s);
      return this.heroes.filter((h) => !h.removed).every((h) => Math.hypot(h.pos.x - c.x, h.pos.y - c.y) >= far);
    });
    if (ok.length === 0) return;
    for (let i = ok.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng.next() * (i + 1));
      [ok[i], ok[j]] = [ok[j]!, ok[i]!];
    }
    for (const s of ok.slice(0, Math.min(FOE_RESPAWN.perBatch, this.power.foeRespawnTotalMax - this.respawnTotal))) {
      const def = this.content.enemies.get(s.enemyId ?? '');
      if (!def) continue;
      const k = this.respawnCount.get(s.id) ?? 0;
      this.respawnCount.set(s.id, k + 1);
      this.respawnTotal++;
      const uid = this.enemies.reduce((m, e) => Math.max(m, e.uid), this.uidFloor) + 1;
      const e = new Enemy(uid, `${s.id}:r${k}`, def, this.level.level, center(s));
      e.applyParty(this.power, this.creep);
      this.enemies.push(e);
    }
    this.respawnNextAt = this.time + this.respawnEveryMs();
  }
  private updateWaves() {
    if (this.waveSpawns.length === 0) return;
    for (const q of this.quests) {
      if (isComplete(q) || this.stageLocked(q)) continue;
      const mine = this.waveSpawns.filter((s) => s.questId === q.id && !this.questDone.has(s.id));
      if (mine.length === 0) continue;
      const wave = Math.min(...mine.map((s) => Number(s.data!.wave)));
      let at: Spawn | null = null;
      for (const s of mine) {
        if (Number(s.data!.wave) !== wave || this.enemies.some((e) => e.spawnId === s.id)) continue;
        const def = this.content.enemies.get(s.enemyId ?? '');
        if (!def) continue;
        const uid = this.enemies.reduce((m, e) => Math.max(m, e.uid), 0) + 1;
        const e = new Enemy(uid, s.id, def, this.level.level, center(s), !!s.elite, s.questId, s.guardOf);
        e.applyParty(this.power, this.creep);
        e.aggro = true; // kéo thẳng tới cổng (bé đang giữ cổng)
        this.enemies.push(e);
        at ??= s;
      }
      if (at) {
        const c = center(at);
        this.emit({ type: 'bossFx', fx: 'gate_wave', x: c.x, y: c.y, radius: wave });
      }
    }
  }
  /**
   * Chuyển quyền host: dựng lại bộ đếm cổng sinh quái từ quái đang có (`spawnId` = `<cổng>:m<k>`), để cổng không sinh lại đủ
   * `spawnerTotalMax` con lần nữa. Lượt sinh kế tiếp hẹn như lúc cổng mới bật.
   */
  restoreSpawnerCounts() {
    this.spawnerState.clear();
    for (const s of this.questObjects) {
      if (s.kind !== 'spawner') continue;
      const pre = `${s.id}:m`;
      let total = 0;
      const alive: number[] = [];
      for (const e of this.enemies) {
        if (!e.spawnId.startsWith(pre)) continue;
        const k = Number(e.spawnId.slice(pre.length));
        if (Number.isInteger(k)) total = Math.max(total, k + 1);
        if (e.alive) alive.push(e.uid);
      }
      if (total > 0) this.spawnerState.set(s.id, { next: this.time + 2000, alive, total });
    }
    // Quái hồi: dựng lại bộ đếm `:r<k>`; lượt kế hẹn đủ 30 s (không hồi dồn một lần sau khi đổi chủ phòng).
    this.respawnCount.clear();
    for (const e of this.enemies) {
      const m = /^(.*):r(\d+)$/.exec(e.spawnId);
      if (m) this.respawnCount.set(m[1]!, Math.max(this.respawnCount.get(m[1]!) ?? 0, Number(m[2]) + 1));
    }
    this.respawnTotal = [...this.respawnCount.values()].reduce((a, b) => a + b, 0);
    this.respawnNextAt = this.time + this.respawnEveryMs();
  }
  private updateSpawners() {
    if (this.tick % 30 !== 0) return;
    for (const s of this.questObjects) {
      if (s.kind !== 'spawner' || this.questDone.has(s.id)) continue;
      const c = center(s);
      // Cổng sinh quái chạy khi có BẤT KỲ bé còn đứng ở gần.
      if (!this.nearestUp(c, 9 * TILE)) continue;
      const st = this.spawnerState.get(s.id) ?? { next: this.time + 2000, alive: [], total: 0 };
      this.spawnerState.set(s.id, st);
      st.alive = st.alive.filter((uid) => this.enemies.some((e) => e.uid === uid && e.alive));
      if (this.time < st.next || st.alive.length >= this.power.spawnerAliveMax || st.total >= this.power.spawnerTotalMax) continue;
      const enemyId = this.level.spawns.find((x) => x.kind === 'enemy')?.enemyId ?? [...this.content.enemies.values()].find((d) => d.regionId === this.level.regionId)?.id;
      const def = enemyId ? this.content.enemies.get(enemyId) : undefined;
      if (!def) continue;
      // Ô trống cạnh cổng.
      const spot = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ tx: s.tx + dx!, ty: s.ty + dy! })).find((t) => !this.grid.isSolid(t.tx, t.ty));
      if (!spot) continue;
      const uid = this.enemies.reduce((m, e) => Math.max(m, e.uid), 0) + 1;
      const e = new Enemy(uid, `${s.id}:m${st.total}`, def, this.level.level, center(spot));
      e.applyParty(this.power, this.creep);
      e.aggro = true;
      this.enemies.push(e);
      st.alive.push(uid);
      st.total++;
      st.next = this.time + 7000 * this.power.spawnerIntervalMul;
      this.emit({ type: 'bossFx', fx: 'spawner_spawn', x: c.x, y: c.y });
    }
  }

  /** Điểm neo đã bật: báo cơ chế vùng (tường đổi chỗ quanh đó đứng yên ở trạng thái mở). */
  private applyAnchor(s: Spawn) {
    for (const m of this.mechs) m.inst.onAnchor?.(this, center(s));
  }

  /** Bóng Đánh Theo / Phân Thân Bóng (TECH-SAT-THU-096 §8.2-8.3): tới giờ thì chọn quái gần thứ `rank` rồi đẩy 1 đòn vào `strikes` (không rút rng). Nghề cũ: danh sách rỗng. */
  private updateShadows() {
    for (const h of this.heroes) {
      if (h.shadowJobs.length === 0) continue;
      for (let i = 0; i < h.shadowJobs.length; i++) {
        const j = h.shadowJobs[i]!;
        if (j.at > this.time) continue;
        h.shadowJobs.splice(i--, 1);
        if (j.fromHero && h.hp <= 0) continue;
        const o = j.fromHero ? h.pos : { x: j.ox, y: j.oy };
        const cands: { uid: number; x: number; y: number; d: number }[] = [];
        for (const e of this.enemies) cands.push({ uid: e.uid, x: e.pos.x, y: e.pos.y, d: Math.hypot(e.pos.x - o.x, e.pos.y - o.y) - e.radius });
        const bs = this.boss;
        if (bs?.alive && !bs.invulnerable) cands.push({ uid: -1, x: bs.pos.x, y: bs.pos.y, d: Math.hypot(bs.pos.x - o.x, bs.pos.y - o.y) - bs.radius });
        const ok = cands.filter((c) => c.d <= j.rangePx && (c.uid < 0 || this.enemies.some((e) => e.uid === c.uid && e.targetable)) && this.grid.lineOfSight(o.x, o.y, c.x, c.y)).sort((a, b) => a.d - b.d || a.uid - b.uid);
        const c = ok[j.rank];
        if (c) this.strikes.push({ at: this.time, x: c.x, y: c.y, r: j.radius, dmg: j.dmg, fx: j.fx, seat: h.seat, shadow: true, ...(j.element ? { element: j.element } : {}) });
      }
    }
  }

  private updateStrikes() {
    for (let i = this.strikes.length - 1; i >= 0; i--) {
      const st = this.strikes[i]!;
      if (st.at > this.time) continue;
      this.strikes.splice(i, 1);
      const at = { x: st.x, y: st.y };
      const mods: HitMods = { stunMs: st.stunMs, healPct: st.healPct, seat: st.seat ?? 0, ...(st.element ? { element: st.element } : {}), ...(st.behind ? { stealthed: true } : { shadow: true }), ...(st.poison ? { poison: st.poison } : {}), ...(st.slow ? { slow: st.slow } : {}) }; // TECH §8.3: strike không đòn hiểm, không phá ẩn; riêng nhát xé cuối Nhát Sau Lưng (K-602) là đòn sau lưng
      for (const e of this.enemies) {
        if (!e.targetable || Math.hypot(e.pos.x - st.x, e.pos.y - st.y) > st.r + e.radius || st.once?.has(e.uid)) continue;
        st.once?.add(e.uid);
        if (st.dmg === 0 && st.stunMs) this.stunEnemy(e, st.stunMs); // nổ Phân Thân Bóng b / c: chỉ choáng (mitigate luôn ≥ 1 nên không gọi hitEnemy)
        else this.hitEnemy(e, st.dmg, at, 140, 50, mods);
        if (st.chain && e.alive && !st.chain.done.has(e.uid)) this.applyPoison(e, st.chain.spec, st.seat ?? 0, e, st.chain); // S97-13 Dịch Bùng Phát: quái kề nhận lớp, đủ thì nổ tiếp
        if (st.pull && e.alive && !e.def.shield) this.pullTo(e, st.x, st.y, st.pull); // Lốc Dao, gấu: boss và quái cầm khiên không bị hút
      }
      const b = this.boss;
      if (st.dmg > 0 && b?.alive && !b.invulnerable && !st.once?.has(-1) && Math.hypot(b.pos.x - st.x, b.pos.y - st.y) <= st.r + b.radius) {
        st.once?.add(-1);
        const exposed = b.exposed;
        const cm = this.critMulFor(st.seat ?? 0);
        const dmg = b.takeHit(this, Math.round(st.dmg * cm * (this.heroes[st.seat ?? 0]?.kitDmgMul ?? 1) * this.elementGearMul({ element: st.element, seat: st.seat ?? 0 })), st.seat ?? 0, !st.behind, !!st.behind);
        if (st.poison && b.alive) this.applyPoison(b, st.poison, st.seat ?? 0);
        if (dmg > 0) this.skillHeal(st.healPct, this.heroes[st.seat ?? 0]);
        this.emit(dmg > 0 || !b.alive ? { type: 'bossHit', damage: dmg, x: b.pos.x, y: b.pos.y, exposed, killed: !b.alive, seat: st.seat ?? 0, ...(cm > 1 ? { crit: true } : {}), ...(b.backstab ? { backstab: true } : {}) } : { type: 'blocked', uid: -1, x: b.pos.x, y: b.pos.y });
        if (dmg > 0 && this.engines?.armor) this.engines.onHit(this, b, st.seat ?? 0, dmg, !b.alive);
      }
      this.emit({ type: 'strike', x: st.x, y: st.y, radius: st.r, fx: st.fx });
    }
  }

  /** Cơ chế tự lái anh hùng (xe mỏ tốc hành); vắng = di chuyển thường. */
  private heroDrive?: (h: Hero, input: HeroInput, dt: number) => boolean;

  /** Luật ô đặc riêng của anh hùng `h` (đường nhiều lớp, tầng theo TỪNG bé); undefined = lưới thường. */
  private heroSolid?: (h: Hero, tx: number, ty: number) => boolean;

  /** Di chuyển anh hùng có va chạm (theo tầng nếu màn có cầu tầng trên). */
  moveHero(dx: number, dy: number, h: Hero = this.hero): boolean {
    const solid = this.heroSolid;
    return this.grid.moveCircle(h.pos, h.radius, dx, dy, solid ? (tx, ty) => solid(h, tx, ty) : undefined);
  }

  /** Tầng của anh hùng (0 dưới, 1 trên cầu/cầu thang). */
  heroLayer(h: Hero = this.hero): number {
    let l = 0;
    for (const m of this.mechs) l = Math.max(l, m.inst.heroLayer?.(this, h) ?? 0);
    return l;
  }

  /** Anh hùng trên mặt cầu tầng trên: đòn tầng dưới không với tới. */
  heroSafeFromBelow(h: Hero = this.hero): boolean {
    return this.mechs.some((m) => m.inst.heroSafe?.(this, h));
  }

  /** Ô tường tạm (cơ chế vùng sẽ mở lại). */
  isSoftWall(tx: number, ty: number): boolean {
    return this.mechs.some((m) => m.inst.softWall?.(tx, ty));
  }

  isPillar(tx: number, ty: number): boolean {
    return this.pillars.has(ty * this.grid.w + tx);
  }

  /** Cột nấp vỡ (boss có cơ chế cột) → thành nền. */
  breakPillar(tx: number, ty: number) {
    if (!this.pillars.delete(ty * this.grid.w + tx)) return;
    this.grid.set(tx, ty, Tile.Floor);
    this.gridChanged();
  }

  /** Dựng lại cột ở ô cột gốc (không dựng đè lên người/boss). Trả về true nếu dựng được. */
  restorePillar(tx: number, ty: number): boolean {
    const i = ty * this.grid.w + tx;
    if (this.pillars.has(i) || !this.level.spawns.some((s) => s.kind === 'pillar' && s.tx === tx && s.ty === ty)) return false;
    const c = center({ tx, ty });
    if (this.heroes.some((h) => Math.hypot(h.pos.x - c.x, h.pos.y - c.y) < 56)) return false;
    if (this.boss && Math.hypot(this.boss.pos.x - c.x, this.boss.pos.y - c.y) < this.boss.radius + 34) return false;
    this.pillars.add(i);
    this.grid.set(tx, ty, Tile.Wall);
    this.gridChanged();
    return true;
  }

  /** GĐ2 boss: rêu tối lan ra các góc. */
  spawnSlowZones() {
    for (const m of this.mossSpawns) this.slowTiles.add(m.ty * this.grid.w + m.tx);
  }

  /**
   * Chí mạng của nghề mới: hệ số sát thương của một đòn của chỗ `seat`. Chỉ khi cờ classKit bật và chỗ đó có tỉ lệ > 0 mới gọi `rng` của World
   * (đúng 1 lần/đòn, sau biên độ ±10%); ngược lại 1 và KHÔNG đụng dòng ngẫu nhiên (golden n=1 giữ bit).
   */
  critMulFor(seat: number): number {
    const h = this.heroes[seat];
    if (!this.classKit || !h || h.critRate <= 0) return 1;
    return this.rng.next() < h.critRate ? h.critMul : 1;
  }

  /** 0.9.6 S96-09: hệ số hệ của chiêu lên quái. Chỉ khi `elements` bật + chiêu có hệ + quái có hệ; còn lại ×1 (không RNG). */
  elementMul(el: string | undefined, e: Enemy): number {
    const cfg = this.content.combat.elements;
    if (!this.elements || !cfg || !el || !e.def.element) return 1;
    const ring = cfg.cycles.find((c) => c.includes(el)); // hai vòng: khác vòng = ×1
    if (!ring) return 1;
    const n = ring.length;
    const a = ring.indexOf(el);
    const d = ring.indexOf(e.def.element);
    if (d < 0) return 1;
    if (d === (a + 1) % n) return cfg.strongMul;
    if (a === (d + 1) % n) return cfg.weakMul;
    return 1;
  }

  /** PD-652: thưởng 6 món Bóng Đêm Sao = +% sát thương chiêu hệ Ám; S97-14 (AC-097-8-5): 6 món Pháp Chế Bong Bóng = +% sát thương chiêu hệ Độc dược (`doc`), Y dược không có; chỉ khi `elements` bật, không theo bậc màu. */
  elementGearMul(mods?: HitMods): number {
    return this.elements && (mods?.element === 'am' || mods?.element === 'doc' || mods?.element === 'sinhvat') ? this.heroes[mods.seat ?? 0]?.elementMul ?? 1 : 1;
  }

  /** Dấu của chim (GT-2) tại mục tiêu: 0 khi không có. */
  beastMark(p: Vec, r: number): number {
    return this.beasts.length ? beastMarkAt(this, p, r) : 0;
  }

  /** Đòn từ `from` lên quái `e` có bị chặn không (dùng chung `hitEnemy` và Giáp, review G1): phát 'blocked', khiên pha lê đỡ thì vỡ 1 lớp. */
  blockHit(e: Enemy, from: Vec, ignoreShield?: boolean): boolean {
    const now = this.time;
    if (!e.targetable) return true; // đang chui đất / bay: đòn trượt
    // Đang biến hình (tinh anh) = bất tử; giáp trước chặn đòn.
    if (e.state === 'transform' || now < e.invulUntil || (!ignoreShield && e.shieldBlocks(from, now))) {
      this.emit({ type: 'blocked', uid: e.uid, x: e.pos.x, y: e.pos.y });
      return true;
    }
    // Khiên pha lê (Trụ Cộng Hưởng) đỡ trọn 1 đòn rồi vỡ.
    if (e.ward > 0) {
      e.ward--;
      if (e.ward === 0) e.wardBy = -1;
      this.emit({ type: 'blocked', uid: e.uid, x: e.pos.x, y: e.pos.y });
      this.emit({ type: 'enemyFx', uid: e.uid, fx: 'ward_break', x: e.pos.x, y: e.pos.y });
      return true;
    }
    return false;
  }

  hitEnemy(e: Enemy, atk: number, from: Vec, knockback: number, hitstopMs: number, mods?: HitMods) {
    const now = this.time;
    if (this.blockHit(e, from, mods?.ignoreShield)) return;
    if (!mods?.engine) {
      // K-393 Tăng sát thương; S97-13 buff Dược Sĩ: lấy lớn nhất, và KHÔNG áp lên đòn pet (`noKit`, L4) — K-393 vẫn áp cho pet như cũ.
      const hb = this.heroes[mods?.seat ?? 0];
      const bm = hb ? (mods?.noKit ? (hb.buffOn('damage', now) ? BUFFS.damage.amount : 0) : hb.buffAmt('damage', now)) : 0;
      if (bm > 0) atk *= 1 + bm;
    }
    if (!mods?.engine && !mods?.noKit) atk *= this.heroes[mods?.seat ?? 0]?.kitDmgMul ?? 1; // K-251231-587
    const variance = mods?.engine ? 1 : 0.9 + this.rng.next() * 0.2;
    const cm = mods?.noCrit || mods?.engine ? 1 : this.critMulFor(mods?.seat ?? 0);
    const bs = mods?.engine || mods?.shadow ? 1 : this.backstabFor(mods?.seat ?? 0, e, mods?.stealthed);
    const em = mods?.engine ? 1 : this.elementMul(mods?.element, e) * this.elementGearMul(mods);
    if (this.beasts.length && !mods?.engine) atk *= 1 + beastMarkAt(this, e.pos, e.radius);
    const dmg = mods?.engine ? Math.round(atk) : mitigate(Math.round(atk * variance * cm * bs * em), e.defense);
    e.hp = Math.max(0, e.hp - dmg);
    e.aggro = true;
    const killed = e.hp <= 0;
    const seat = mods?.seat ?? 0;
    if (!mods?.dot) (e.struckAt = now), (e.struckBy = seat);
    this.heroes[seat]!.lastCombatAt = now;
    this.emit({ type: 'enemyHit', uid: e.uid, damage: dmg, x: e.pos.x, y: e.pos.y, killed, seat, ...(cm > 1 ? { crit: true } : {}), ...(bs > 1 ? { backstab: true } : {}), ...(mods?.engine ? { eng: true } : {}), ...(this.elements && mods?.element && !mods.engine ? { el: mods.element } : {}) });
    if (this.engines && !mods?.engine) this.engines.onHit(this, e, seat, dmg, killed);
    if (dmg > 0 && mods?.healPct) this.skillHeal(mods.healPct, this.heroes[seat]);
    if (killed) return this.killEnemy(e, seat, !(mods?.dot && e.poisonNoKit)); // độc chỉ do phản ứng R5: không nạp Lối
    if (mods?.dot) return; // S97-13: nhịp độc chỉ trừ máu (không hit-stop, không đẩy, không hurt, không choáng)
    // S97-13 chiêu Độc: bám độc + chậm theo quái (vắng mods → không vào nhánh, đường cũ y nguyên).
    if (mods?.poison) this.applyPoison(e, mods.poison, seat, e);
    if (mods?.slow) {
      e.slowUntil = Math.max(e.slowUntil, now + mods.slow.ms);
      e.slowMul = mods.slow.mul;
    }
    // max: đòn sau không cắt ngắn choáng/trói đang có.
    e.freezeUntil = Math.max(e.freezeUntil, now + hitstopMs);
    const dx = e.pos.x - from.x;
    const dy = e.pos.y - from.y;
    const len = Math.hypot(dx, dy) || 1;
    const k = this.content.combat;
    e.knock = { vx: (dx / len) * knockback, vy: (dy / len) * knockback, until: now + hitstopMs + k.enemyKnockbackMs };
    // Đang báo trước/ra đòn thì không bị ngắt (đòn đã báo phải giữ lời) — chỉ bị đẩy.
    if (e.state !== 'telegraph' && e.state !== 'attack') e.setState('hurt', now, hitstopMs + k.enemyHurtStunMs);
    if (mods?.stunMs) this.stunEnemy(e, mods.stunMs);
    if (this.reactions && this.elements && mods?.element && !mods.engine && e.hp > 0) elementReaction(this, e, mods.element, dmg, seat);
  }

  /** Quái hết máu. `kit` = false: không móc cỗ máy Lối (hạ bằng đòn phản ứng). */
  private killEnemy(e: Enemy, seat: number, kit: boolean) {
    e.setState('dead', this.time);
    e.linkUid = -1;
    if (kit && this.engines) this.engines.onKill(this, e);
    this.clearDangers(e); // không để vùng cam "ma" của quái đã hạ (bot cũng thôi né)
    // Trụ Cộng Hưởng bị hạ → mọi khiên pha lê nó phủ vỡ theo.
    for (const o of this.enemies) {
      if (o.wardBy !== e.uid || !o.alive) continue;
      o.ward = 0;
      o.wardBy = -1;
      this.emit({ type: 'enemyFx', uid: o.uid, fx: 'ward_break', x: o.pos.x, y: o.pos.y });
    }
    this.emit({
      type: 'enemyDefeated',
      uid: e.uid,
      enemyId: e.def.id,
      spawnId: e.spawnId,
      level: e.level,
      x: e.pos.x,
      y: e.pos.y,
      elite: e.elite,
      seat,
      credit: this.creditSeats(e.pos, seat),
      ...(isRespawnId(e.spawnId) ? { rewardPct: FOE_RESPAWN.rewardPct, noLoot: true } : {}),
      ...(this.rules.noKillReward ? { rewardPct: 0, noLoot: true } : {}),
    });
    const spawn = this.level.spawns.find((x) => x.id === e.spawnId);
    if (spawn) this.questHook('enemyDefeated', spawn, seat);
    if (this.buffRng && !this.rules.noKillReward) this.maybeDropBuff(e);
  }

  /** 1.0.3 #17: sát thương của phản ứng hệ: không RNG, không chí mạng, không khắc chế, không hệ, không móc Lối, không đẩy. */
  reactionHit(e: Enemy, dmg: number, seat: number) {
    e.hp = Math.max(0, e.hp - dmg);
    e.aggro = true;
    const killed = e.hp <= 0;
    this.heroes[seat]!.lastCombatAt = this.time;
    this.emit({ type: 'enemyHit', uid: e.uid, damage: dmg, x: e.pos.x, y: e.pos.y, killed, seat, rx: true });
    if (killed) this.killEnemy(e, seat, false);
  }

  /** 1.0.3 #17 R5: lây một lớp độc (không hệ, không khắc chế). Quái chỉ có độc của phản ứng thì nhịp hạ quái không kích Lối. */
  reactionPoison(e: Enemy, ms: number, seat: number) {
    const only = e.poisonStacks <= 0 || e.poisonNoKit;
    this.applyPoison(e, { stacks: 1, ms }, seat, e);
    e.poisonNoKit = only;
  }

  /**
   * S97-13 độc bám quái / boss (TECH-DUOC-SI-097 §3, §11 B2, B9). Một mốc `poisonUntil` + một `poisonStacks` chung (nhiều bé cùng quái giữ `poisonDmg` lớn nhất).
   * Nhịp đầu tại T0 + POISON_TICK_MS (chỉ khi mới dính); thêm lớp giữa hai nhịp không dời `poisonNextAt`. `poisonDmg` chốt lúc bám (buff Sức Mạnh, hệ, bản sắc),
   * không đòn hiểm, không rút `rng`. Quá trần lớp: chỉ làm mới `poisonUntil`. `e` = quái (để tính khắc hệ); boss: không truyền `e`.
   */
  applyPoison(t: PoisonFields, p: PoisonSpec, seat: number, e?: Enemy, chain?: PoisonChain, fromZone = false) {
    const h = this.heroes[seat];
    if (!h) return;
    if (e) e.poisonNoKit = false;
    const now = this.time;
    const cap = Math.min(POISON_MAX_STACKS, p.max ?? POISON_MAX_STACKS);
    if (t.poisonStacks <= 0 || t.poisonUntil < now - TIME_EPS) { // đúng khung hết hạn vẫn còn: nhịp cuối chưa chạy
      t.poisonStacks = 0;
      t.poisonDmg = 0;
      t.poisonNextAt = now + POISON_TICK_MS;
    }
    // TECH v1.04 §11.5 + BUG-K720-03: lớp do VÙNG thêm mà đã ở trần của vùng thì không làm mới hạn (kể cả trần 6); chiêu thường ở trần 6 vẫn làm mới (B12c).
    const atZoneCap = fromZone && t.poisonStacks >= cap;
    t.poisonStacks = Math.max(t.poisonStacks, Math.min(cap, t.poisonStacks + p.stacks));
    if (!atZoneCap) t.poisonUntil = Math.max(t.poisonUntil, now + p.ms);
    // Nổ khi đủ lớp (B4): 1 lần mỗi lần đủ lớp, lớp về 0; chuyền qua quái kề tối đa `chainMax` lần nổ mỗi lần cast, mỗi quái 1 lần. Boss không nổ.
    if (e && p.burstAt && p.burstRadius && t.poisonStacks >= p.burstAt) {
      const ch = chain ?? p.chain ?? { left: Math.max(1, p.chainMax ?? 1), done: new Set<number>(), spec: p };
      if (ch.left > 0 && !ch.done.has(e.uid)) {
        ch.left--;
        ch.done.add(e.uid);
        t.poisonStacks = 0;
        t.poisonDmg = 0;
        t.poisonUntil = 0;
        t.poisonNextAt = 0;
        this.strikes.push({ at: now, x: e.pos.x, y: e.pos.y, r: p.burstRadius, dmg: Math.round(h.atk * (p.burstMul ?? 1)), fx: p.fx ?? 'light', seat, ...(p.element ? { element: p.element } : {}), ...(ch.left > 0 ? { chain: ch } : {}) });
        return;
      }
    }
    const em = (e ? this.elementMul(p.element, e) : 1) * this.elementGearMul({ element: p.element, seat });
    const dmg = t.poisonStacks * POISON_LAYER_MUL * h.atk * h.kitDmgMul * (1 + h.buffAmt('damage', now)) * em;
    if (dmg >= t.poisonDmg) {
      t.poisonDmg = dmg;
      t.poisonSeat = seat;
    }
    this.anyPoison = true;
  }

  /** S97-13 vòng nhịp độc: chỉ chạy khi `anyPoison`. Mỗi nhịp một đòn `engine` + `dot` (không rút `rng`); hết hạn thì xoá trạng thái. */
  private updatePoison() {
    const now = this.time;
    let any = false;
    const tick = (t: PoisonFields, e: Enemy | null): boolean => {
      if (t.poisonStacks <= 0) return false;
      while (t.poisonNextAt <= now + TIME_EPS && t.poisonNextAt <= t.poisonUntil + TIME_EPS) {
        t.poisonNextAt += POISON_TICK_MS;
        if (e) {
          if (!e.alive) break;
          this.hitEnemy(e, mitigate(Math.round(t.poisonDmg), e.defense), e.pos, 0, 0, { seat: t.poisonSeat, engine: true, ignoreShield: true, dot: true });
        } else {
          const b = this.boss;
          if (!b?.alive) break;
          const exposed = b.exposed;
          const got = b.takeHit(this, Math.round(t.poisonDmg), t.poisonSeat, true, false, true);
          if (got > 0 || !b.alive) this.emit({ type: 'bossHit', damage: got, x: b.pos.x, y: b.pos.y, exposed, killed: !b.alive, seat: t.poisonSeat });
        }
      }
      const dead = e ? !e.alive : !this.boss?.alive;
      if (dead || (now >= t.poisonUntil - TIME_EPS && t.poisonNextAt > t.poisonUntil + TIME_EPS)) {
        t.poisonStacks = 0;
        t.poisonDmg = 0;
        t.poisonUntil = 0;
        t.poisonNextAt = 0;
        return false;
      }
      return true;
    };
    // Vùng độc (Vạc Bong Bóng Lớn): mỗi `every` ms thêm lớp cho quái / boss trong vùng, tối đa `poisonMax`; hết hạn vùng thì thôi.
    for (const z of this.slowZones) {
      if (!z.poison || z.until <= now) continue;
      any = true;
      while (z.poison.nextAt <= now + TIME_EPS && z.poison.nextAt <= z.until + TIME_EPS) {
        z.poison.nextAt += z.poison.every;
        for (const e of this.enemies) {
          if (!e.alive || !e.targetable || Math.hypot(e.pos.x - z.x, e.pos.y - z.y) > z.r + e.radius || !this.grid.lineOfSight(z.x, z.y, e.pos.x, e.pos.y)) continue;
          this.applyPoison(e, z.poison.spec, z.poison.seat, e, undefined, true);
        }
        const zb = this.boss;
        if (zb?.alive && !zb.invulnerable && Math.hypot(zb.pos.x - z.x, zb.pos.y - z.y) <= z.r + zb.radius) this.applyPoison(zb, z.poison.spec, z.poison.seat, undefined, undefined, true);
      }
    }
    for (const e of this.enemies) if (e.poisonUntil > 0 && tick(e, e)) any = true;
    const b = this.boss;
    if (b && b.poisonUntil > 0 && tick(b, null)) any = true;
    this.anyPoison = any;
  }

  /**
   * S97-17 vùng hồi theo nhịp (TECH-DUOC-SI-097 §11.4 B12): nhịp theo mốc chung `floor(time / every)`; mỗi nhịp mỗi bé nhận MỘT lần hồi với `pct` lớn nhất
   * trong các vùng đang phủ (không cộng), `ignoreLock`. Bé ngã / đầy máu hồi 0 (`skillHeal`).
   */
  private updateHealZones() {
    const zones: { x: number; y: number; r: number; until: number; heal?: { pct: number; every: number; from: number } }[] = this.slowZones.filter((z) => z.heal);
    for (const b of this.beasts) if (b.heal && beastLive(this, b)) zones.push(b);
    if (!zones.length) {
      this.anyHealZone = false;
      return;
    }
    const every = zones[0]!.heal!.every;
    const beat = Math.floor(this.time / every);
    if (beat <= this.healBeat) return;
    this.healBeat = beat;
    for (const h of this.heroes) {
      if (h.removed) continue;
      let pct = 0;
      for (const z of zones) if (z.heal!.from < beat * every && beat * every <= z.until && Math.hypot(h.pos.x - z.x, h.pos.y - z.y) <= z.r) pct = Math.max(pct, z.heal!.pct);
      this.skillHeal(pct, h, true);
    }
  }

  /** Roi Hoa (US-099 AC-099-8-10, PD-835): bé cầm Roi và bạn trong 2,5 ô hồi một phần máu; hai giây mới nở lại. */
  private bloom(h: Hero) {
    h.bloomReadyAt = this.time + BLOOM_EVERY_MS;
    for (const o of this.heroes) if (!o.removed && Math.hypot(o.pos.x - h.pos.x, o.pos.y - h.pos.y) <= BLOOM_RADIUS_PX) this.skillHeal(h.bloomPct, o, true);
  }

  /** Choáng/trói quái (đứng hình `ms`). Boss miễn nhiễm — bên gọi chỉ truyền quái thường. */
  stunEnemy(e: Enemy, ms: number) {
    if (!e.alive || ms <= 0) return;
    e.freezeUntil = Math.max(e.freezeUntil, this.time + ms);
    this.emit({ type: 'enemyStunned', uid: e.uid, x: e.pos.x, y: e.pos.y, ms });
  }

  /** Ấn Hồi: hồi `pct` máu tối đa cho CHÍNH bé gây đòn (`h`), tối đa 1 lần/giây mỗi bé. */
  skillHeal(pct: number | undefined, h: Hero = this.hero, ignoreLock = false) {
    if (!pct || pct <= 0 || h.state === 'down' || (!ignoreLock && this.time - h.lastSkillHealAt < 1000) || h.hp >= h.maxHp) return;
    if (!ignoreLock) h.lastSkillHealAt = this.time; // Hộ Thần (ignoreLock) hồi đội không dùng chung khoá 1 giây của Ấn Hồi
    const amount = Math.min(h.maxHp - h.hp, Math.max(1, Math.round(h.maxHp * pct)));
    h.hp += amount;
    this.emit({ type: 'heroHeal', amount, x: h.pos.x, y: h.pos.y, seat: h.seat });
  }

  /**
   * Dựng tường kỹ năng vuông góc hướng nhìn, tâm cách anh hùng `ahead` px, dài `width` px.
   * Tâm rơi vào tường thì lùi dần về phía anh hùng; hai đầu cắt ở ô đặc. Không sửa lưới.
   */
  addBarrier(o: { ahead: number; width: number; ms: number; fx: Exclude<Barrier['fx'], 'spike'>; blocksMove: boolean; blocksHits: boolean }, h: Hero = this.hero): Barrier {
    const f = h.facing;
    let c = { ...h.pos };
    for (let d = o.ahead; d > 0; d -= 8) {
      const p = { x: h.pos.x + f.x * d, y: h.pos.y + f.y * d };
      if (!this.grid.isSolid(Grid.tileOf(p.x), Grid.tileOf(p.y)) && this.grid.lineOfSight(h.pos.x, h.pos.y, p.x, p.y, true)) {
        c = p;
        break;
      }
    }
    const perp = { x: -f.y, y: f.x };
    const reach = (sgn: number) => {
      let r = 0;
      while (r < o.width / 2) {
        const n = Math.min(o.width / 2, r + 8);
        if (this.grid.isSolid(Grid.tileOf(c.x + perp.x * sgn * n), Grid.tileOf(c.y + perp.y * sgn * n))) break;
        r = n;
      }
      return { x: c.x + perp.x * sgn * r, y: c.y + perp.y * sgn * r };
    };
    const bar: Barrier = { id: this.nextZoneId++, a: reach(-1), b: reach(1), until: this.time + o.ms, fx: o.fx, ownerSeat: h.seat, blocksMove: o.blocksMove, blocksHits: o.blocksHits, half: 8 };
    this.barriers.push(bar);
    this.emit({ type: 'barrierOn', id: bar.id, x1: bar.a.x, y1: bar.a.y, x2: bar.b.x, y2: bar.b.y, ms: o.ms, fx: o.fx });
    return bar;
  }

  /** Đặt bẫy trói (Dây Trói). */
  addRoot(x: number, y: number, r: number, durationMs: number, rootMs: number, dmg = 0, seat = 0, healPct = 0, element?: string) {
    const id = this.nextZoneId++;
    this.roots.push({ id, x, y, r, until: this.time + durationMs, ms: rootMs, dmg, seat, healPct, ...(element ? { element } : {}) });
    this.emit({ type: 'rootOn', id, x, y, radius: r, ms: durationMs });
  }

  /** Bẫy trói bắt quái đầu tiên chạm; tường/bẫy hết hạn thì gỡ. */
  private updateSkillZones() {
    for (let i = this.roots.length - 1; i >= 0; i--) {
      const z = this.roots[i]!;
      if (z.until <= this.time) {
        this.roots.splice(i, 1);
        this.emit({ type: 'rootOff', id: z.id, x: z.x, y: z.y, hit: false });
        continue;
      }
      const e = this.enemies.find((q) => q.targetable && Math.hypot(q.pos.x - z.x, q.pos.y - z.y) <= z.r + q.radius);
      if (!e) continue;
      this.stunEnemy(e, z.ms);
      if (z.dmg) this.hitEnemy(e, z.dmg, { x: z.x, y: z.y }, 0, 60, { healPct: z.healPct, seat: z.seat ?? 0, ...(z.element ? { element: z.element } : {}) }); // Dây Trói chiêu mốc: đòn một lần lúc bẫy sập
      this.roots.splice(i, 1);
      this.emit({ type: 'rootOff', id: z.id, x: e.pos.x, y: e.pos.y, hit: true });
    }
    for (let i = this.barriers.length - 1; i >= 0; i--) if (this.barriers[i]!.until <= this.time) this.barriers.splice(i, 1);
  }

  /** Tường Băng: quái không đi xuyên tường (đẩy về phía nó đứng trước đó). Boss và anh hùng không bị chặn. */
  private constrainBarriers() {
    if (!this.barriers.some((b) => b.blocksMove)) return;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      for (const bar of this.barriers) {
        if (!bar.blocksMove || bar.until <= this.time) continue;
        const dx = bar.b.x - bar.a.x;
        const dy = bar.b.y - bar.a.y;
        const len = Math.hypot(dx, dy);
        if (len < 1) continue;
        const ux = dx / len;
        const uy = dy / len;
        const min = e.radius + bar.half;
        const t = (e.pos.x - bar.a.x) * ux + (e.pos.y - bar.a.y) * uy;
        if (t < -min || t > len + min) continue;
        const s1 = (e.pos.x - bar.a.x) * -uy + (e.pos.y - bar.a.y) * ux;
        const s0 = (e.prev.x - bar.a.x) * -uy + (e.prev.y - bar.a.y) * ux;
        if (t >= 0 && t <= len) {
          // Dọc thân tường: giữ quái ở phía nó đứng trước bước này.
          const side = Math.abs(s0) > 0.5 ? Math.sign(s0) : Math.sign(s1) || 1;
          if (side * s1 >= min) continue;
          const push = side * min - s1;
          e.pos.x += -uy * push;
          e.pos.y += ux * push;
        } else {
          // Hai đầu tường: đẩy ra theo bán kính.
          const end = t < 0 ? bar.a : bar.b;
          const ex = e.pos.x - end.x;
          const ey = e.pos.y - end.y;
          const d = Math.hypot(ex, ey);
          if (d >= min || d < 1e-6) continue;
          e.pos.x = end.x + (ex / d) * min;
          e.pos.y = end.y + (ey / d) * min;
        }
        this.grid.resolve(e.pos, e.radius);
      }
    }
  }

  /** Đoạn p→q có cắt tường kỹ năng nào thỏa `pick` không (đạn quái, đường đòn). `touch` ≠ null: q chạm thân tường (cộng bán kính) cũng tính. */
  barrierBetween(p: Vec, q: Vec, pick: (b: Barrier) => boolean, touch: number | null = null): Barrier | null {
    for (const bar of this.barriers) {
      if (bar.until <= this.time || !pick(bar)) continue;
      if (segCross(p, q, bar.a, bar.b) || (touch !== null && distToSeg(q, bar.a, bar.b) <= bar.half + touch)) return bar;
    }
    return null;
  }

  /** Mọi đòn gây sát thương cho anh hùng đều phải nói rõ TRÚNG AI (`target`); mặc định chỗ 0 chỉ để mã n = 1 và test cũ. */
  /** Đòn chí tử dạng vòng tròn (cuối pha vô địch của boss): ai còn trong bán kính thì ngã. */
  lethalCircle(c: Vec, radius: number) {
    for (const h of this.heroes) if (h.state !== 'down' && !h.removed && Math.hypot(h.pos.x - c.x, h.pos.y - c.y) <= radius + h.radius * 0.5) this.lethalHit(h, this.time);
  }

  /** Trúng đòn chí tử: hạ ngay (godMode: còn 1 máu). */
  private lethalHit(h: Hero, now: number) {
    const dmg = h.maxHp + h.gearShield + 1;
    h.gearShield = 0;
    h.hp = this.godMode ? 1 : 0;
    h.lastCombatAt = now;
    this.emit({ type: 'heroHurt', damage: dmg, x: h.pos.x, y: h.pos.y, seat: h.seat, lethal: true });
    if (h.hp <= 0) this.downHero(h, now);
  }

  /**
   * Tinh anh khi creepLive (MONSTER-MECHANICS §3): khiên tạm bất tử ở các ngưỡng máu (báo bằng enemyFx 'elite_shield') và Đòn Đỏ chí tử:
   * vòng đỏ quanh quái, báo trước `eliteLethalMs`, hồi `eliteLethalCdMs`; ai còn trong vòng lúc nổ thì ngã.
   */
  private updateEliteLive(e: Enemy) {
    const lr = this.content.combat.liveRules;
    const now = this.time;
    if (e.state === 'dead' || e.atk <= 1) return;
    if (lr.eliteLethalMs <= 0) return; // luật tắt (bản 0.8 khi đo trước)
    while (e.shieldsDone < lr.eliteShieldAt.length && e.hp <= e.maxHp * lr.eliteShieldAt[e.shieldsDone]!) {
      e.shieldsDone++;
      e.invulUntil = now + lr.eliteShieldMs;
      this.emit({ type: 'enemyFx', uid: e.uid, fx: 'elite_shield', x: e.pos.x, y: e.pos.y, ms: lr.eliteShieldMs, radius: e.radius });
    }
    if (e.lethalAt > 0) {
      if (now >= e.lethalAt) {
        e.lethalAt = 0;
        e.nextLethalAt = now + lr.eliteLethalCdMs;
        for (const h of this.heroes) if (h.state !== 'down' && !h.removed && Math.hypot(h.pos.x - e.pos.x, h.pos.y - e.pos.y) <= lr.eliteLethalRadius + h.radius * 0.5) this.lethalHit(h, now);
      }
      return;
    }
    if (!e.aggro || e.hidden) return;
    if (e.nextLethalAt === 0) e.nextLethalAt = now + lr.eliteLethalCdMs;
    if (now < e.nextLethalAt) return;
    let near = Infinity;
    for (const h of this.heroes) if (h.state !== 'down' && !h.removed) near = Math.min(near, Math.hypot(h.pos.x - e.pos.x, h.pos.y - e.pos.y));
    if (near > lr.eliteLethalRadius * 3) return;
    e.lethalAt = now + lr.eliteLethalMs;
    this.warn({ type: 'circle', from: { ...e.pos }, radius: lr.eliteLethalRadius }, lr.eliteLethalMs, 0, e, e.uid, true);
  }

  /** Hero ngã (hết máu): một mình → đặt lại màn sau respawnMs; đội → hạn tự dậy / cứu. */
  private downHero(h: Hero, now: number) {
    h.setState('down', now);
    h.downAt = now;
    h.knock.until = 0;
    h.whistleHits = 0;
    // Đội: hạn tự dậy; nối với `updateDowned` (cứu / hết giờ / cả đội ngã). Một mình: `updateHero` đặt lại màn sau respawnMs.
    h.downedUntil = now + this.scale.downedMs;
    h.reviveMs = 0;
    h.reviveBy = -1;
    if (this.partyN > 1 || this.rules.down) h.castSkill = null;
    this.emit({ type: 'heroDown', seat: h.seat });
    // 0.7.11 (live): bé ngã → boss hồi % máu tối đa (đội: mỗi bé 1 lần, cách ≥ 10 s), không vượt máu tối đa.
    const b = this.creep ? this.boss : null;
    if (b?.live && b.alive && b.live.d.healPct > 0 && b.state !== 'dormant' && (this.partyN === 1 || ((b.healedMask >> h.seat) & 1) === 0) && now - b.lastHealAt >= (this.partyN > 1 ? 10000 : 0)) {
      b.lastHealAt = now;
      b.healedMask |= 1 << h.seat;
      let amount = Math.min(b.maxHp - b.hp, Math.round(b.maxHp * b.live.d.healPct));
      // PD-901/911/919, ván từ 4 bé: mỗi lần `healPct × 3 ÷ max(3, powerN)`, tổng một lượt trùm ≤ 3 × healPct.
      if (this.partyN >= 4) {
        const per = Math.round((b.maxHp * b.live.d.healPct * 3) / Math.max(3, this.powerN));
        amount = Math.max(0, Math.min(b.maxHp - b.hp, per, Math.round(b.maxHp * b.live.d.healPct * 3) - b.healedHp));
        b.healedHp += amount;
      }
      if (amount > 0) {
        b.hp += amount;
        this.emit({ type: 'bossHeal', amount, x: b.pos.x, y: b.pos.y });
      }
    }
  }

  damageHero(atk: number, from: Vec, knockback: number, target: Hero = this.hero) {
    const h = target;
    const now = this.time;
    // Đòn CHÍ TỬ (creepLive, boss): máu tối đa + khiên + 1, bỏ qua giáp / khiên / bất tử / mọi trần. Chỉ né mới sống. godMode giữ 1 máu.
    if (this.creep && this.bossTurn && this.boss?.lethalNow && !h.removed && h.state !== 'down') {
      this.lethalHit(h, now);
      return;
    }
    if (h.invulnerable(now) || h.removed) return;
    if (h.buffOn('invincible', now)) return; // K-393 Vô địch
    // Trên mặt cầu tầng trên: quái/đạn/bẫy tầng dưới không với tới (Lâu Đài, mechanisms/layers.ts).
    if (this.heroSafeFromBelow(h)) return;
    // Khiên Neo: đòn mà đường bay cắt qua khiên cắm thì bị chặn (khiên của bất kỳ bé nào che cả đội).
    const anchor = this.barrierBetween(from, h.pos, (b) => b.blocksHits);
    if (anchor) {
      this.emit({ type: 'barrierBlock', x: (anchor.a.x + anchor.b.x) / 2, y: (anchor.a.y + anchor.b.y) / 2, fx: anchor.fx });
      return;
    }
    // Khiên Sao: chặn hết đòn phía trước.
    if (now < h.starShieldUntil && h.facesToward(from, h.starShieldArcDeg)) {
      this.emit({ type: 'heroBlock', x: h.pos.x, y: h.pos.y, full: true, seat: h.seat });
      if (this.engines) this.engines.onBlock(this, h);
      if (h.starCounterMul > 0 && now - h.lastCounterAt > 400) {
        // Phản công tia sao về phía nơi đòn tới.
        h.lastCounterAt = now;
        const dx = from.x - h.pos.x;
        const dy = from.y - h.pos.y;
        const len = Math.hypot(dx, dy) || 1;
        this.fireHeroShot({ x: dx / len, y: dy / len }, { speed: 620, rangeTiles: h.starCounterRange, radius: 10, damageMul: h.starCounterMul, fx: h.starCounterFx, pierce: 1, aoeRadius: 0, aoeMul: 0, stunMs: h.starCounterStunMs, healPct: h.starCounterHealPct, element: h.starCounterElement }, h);
      }
      return;
    }
    let mul = 1;
    // Cầm khiên + không đang đánh + đòn trực diện → tự đỡ (clip block thay hurt), nhận ít sát thương hơn.
    const sb = this.content.combat.shieldBlock;
    if (h.hasShield && !h.attacking && h.facesToward(from, sb.frontArcDeg)) mul = this.heavyTurn && this.content.combat.liveRules.heavyShieldMul > 0 ? this.content.combat.liveRules.heavyShieldMul : sb.damageTaken;
    const blocked = mul < 1; // K-624 R3-H1: cờ đỡ đòn chỉ do khiên, tính TRƯỚC hệ số bản sắc
    mul *= h.kitDmgTaken; // K-251231-608: bản sắc nghề (Hộ vệ nhận ít hơn), chỉ khác 1 khi classKit
    // 0.7.11 (live): đòn boss trừ tối thiểu % máu tối đa của bé theo loại đòn (thường / chiêu / nặng 💨); khiên/giáp vẫn giảm sau đó.
    let floorDmg = 0;
    const bl = this.creep && this.bossTurn ? this.boss?.live : null;
    if (bl) {
      const k = this.boss!.hitKind();
      floorDmg = Math.round(h.maxHp * (k === 'heavy' ? bl.d.hitHeavyPct : k === 'skill' ? bl.d.hitSkillPct : bl.d.hitBasicPct));
    }
    const raw = this.rules.atkPermille ? (h.maxHp * atk) / 1000 : Math.max(mitigate(atk, h.alchBuff.length ? h.def * (1 + h.alchAmt('def', now)) : h.def), floorDmg);
    let dmg = Math.max(1, Math.round(raw * mul)); // S97-13 buff giáp: `def` × (1 + g) SAU cờ đỡ đòn (H1), sàn boss live đứng ngoài
    // Bộ Vệ Binh 6 món — khiên định kỳ: hút sát thương trước khi trừ máu.
    if (h.gearShield > 0) {
      if (now >= h.gearShieldUntil) h.gearShield = 0;
      else {
        const absorbed = Math.min(h.gearShield, dmg);
        h.gearShield -= absorbed;
        dmg -= absorbed;
        this.emit({ type: 'gearShield', on: h.gearShield > 0, amount: h.gearShield, absorbed, x: h.pos.x, y: h.pos.y, seat: h.seat });
        if (dmg <= 0) {
          h.iframesUntil = now + this.content.combat.hero.iframesMs;
          this.emit({ type: 'heroBlock', x: h.pos.x, y: h.pos.y, full: true, seat: h.seat });
          if (this.engines) this.engines.onBlock(this, h);
          return;
        }
      }
    }
    // Bảo hiểm "không ai bị một phát" (đội ≥ 2): một đòn tối đa `maxHitPct` máu tối đa của người bị đánh. n = 1: 1 = tắt.
    const lrCap = this.creep && this.partyN > 1 ? (this.boss?.live?.hitPctParty ?? this.content.combat.liveRules.bossHitPctParty) : 0;
    const maxHitPct = lrCap > 0 && this.bossTurn ? lrCap : this.scale.maxHitPct;
    if (maxHitPct < 1) dmg = Math.min(dmg, Math.max(1, Math.round(h.maxHp * maxHitPct)));
    // Trần đòn boss (PD-402, BUG-T-02): bé tay trắng ở cấp vùng chịu ≥ 2 đòn; đồ chuẩn (13–19%/đòn) không chạm trần.
    if (this.bossTurn && this.content.regionById.get(this.level.regionId ?? '')?.bossHitCap) dmg = Math.min(dmg, Math.max(1, Math.floor(h.maxHp * ((this.creep && (this.boss?.live?.hitPct || this.content.combat.liveRules.bossHitPct)) || BOSS_MAX_HIT_PCT))));
    h.hp = Math.max(this.godMode ? 1 : 0, h.hp - dmg);
    h.lastCombatAt = now;
    this.breakStealth(h); // bé nhận sát thương: hết tàng hình
    this.emit({ type: 'heroHurt', damage: dmg, x: h.pos.x, y: h.pos.y, seat: h.seat });
    if (h.castUndo && h.state === 'cast' && !h.castDone) {
      h.mana = Math.min(h.maxMana, h.mana + h.castUndo.mana);
      h.cooldownUntil[h.castUndo.key] = h.castUndo.cd;
    }
    h.castUndo = null;
    // Chịu đòn thật → bật khiên định kỳ (nếu đã hồi), giữ combat.gear.shieldMs.
    if (h.hp > 0 && h.gearShieldPct > 0 && now >= h.gearShieldReadyAt && !(h.gearShield > 0 && now < h.itemShieldUntil)) {
      h.gearShield = Math.max(1, Math.round(h.maxHp * h.gearShieldPct));
      h.gearShieldUntil = now + this.content.combat.gear.shieldMs;
      h.gearShieldReadyAt = now + h.gearShieldCdMs;
      this.emit({ type: 'gearShield', on: true, amount: h.gearShield, absorbed: 0, x: h.pos.x, y: h.pos.y, seat: h.seat });
    }
    if (h.hp <= 0) {
      this.downHero(h, now);
      return;
    }
    const cfg = this.content.combat.hero;
    h.iframesUntil = now + (this.creep ? (this.content.combat.liveRules.iframesMs ?? cfg.iframesMs) : cfg.iframesMs);
    if (blocked) {
      this.emit({ type: 'heroBlock', x: h.pos.x, y: h.pos.y, full: false, seat: h.seat });
      if (this.engines) this.engines.onBlock(this, h);
      h.blockUntil = now + 250;
      h.setState('block', now);
      return;
    }
    const dx = h.pos.x - from.x;
    const dy = h.pos.y - from.y;
    const len = Math.hypot(dx, dy) || 1;
    const kb = knockback || cfg.knockbackSpeed;
    h.knock = { vx: (dx / len) * kb, vy: (dy / len) * kb, until: now + cfg.knockbackMs };
    h.setState('hurt', now);
  }

  /** Đặt anh hùng về dấu an toàn, đầy máu/mana (dùng khi đặt lại màn). */
  private resetHeroAtCheckpoint(h: Hero) {
    h.pos = { ...h.checkpoint };
    h.prev = { ...h.checkpoint };
    h.hp = h.maxHp;
    h.mana = h.maxMana;
    h.gearShield = 0;
    h.iframesUntil = this.time + 2000;
    h.reviveMs = 0;
    h.reviveBy = -1;
    h.setState('idle', this.time);
    const pet = this.pets.find((p) => p.ownerSeat === h.seat);
    if (pet) pet.pos = { x: h.checkpoint.x - TILE * 0.6, y: h.checkpoint.y };
  }

  /**
   * Đặt lại màn: một mình khi gục; đội khi CẢ ĐỘI ngã. Quái/boss về chỗ (boss giữ mốc pha), xóa đạn/vùng nguy hiểm/tường kỹ năng.
   * `h`: một mình = anh hùng duy nhất. Đội: mọi bé còn trong ván về dấu an toàn riêng của mình.
   */
  private respawnHero(h: Hero) {
    this.resetHeroAtCheckpoint(h);
    for (const e of this.enemies) e.reset(this.time);
    this.boss?.reset(this.time);
    this.projectiles.length = 0;
    this.heroShots.length = 0;
    this.dangers.length = 0;
    this.barriers.length = 0;
    this.roots.length = 0;
    this.beasts.length = 0;
    this.heroSlowZones.length = 0;
    for (const m of this.mechs) m.inst.onRespawn?.(this, h);
    this.emit({ type: 'heroRespawn', seat: h.seat });
  }

  /** Cả đội ngã → đặt lại như khi chơi một mình (quái/boss về chỗ), mọi bé còn trong ván đứng dậy ở dấu an toàn riêng. */
  private respawnParty() {
    for (const h of this.heroes) if (!h.removed) this.resetHeroAtCheckpoint(h);
    for (const e of this.enemies) {
      if (this.weakened && e.alive) this.takeStats(e, this.freshEnemy(e)); // PD-888: đặt lại theo số bé còn lại
      e.reset(this.time);
    }
    this.refitBoss(true); // máu tối đa mới trước, rồi `reset` đặt máu về đầu pha
    this.boss?.reset(this.time);
    this.projectiles.length = 0;
    this.heroShots.length = 0;
    this.dangers.length = 0;
    this.barriers.length = 0;
    this.roots.length = 0;
    this.beasts.length = 0;
    this.heroSlowZones.length = 0;
    for (const m of this.mechs) m.inst.onRespawn?.(this);
    for (const h of this.heroes) if (!h.removed) this.emit({ type: 'heroRespawn', seat: h.seat });
  }

  // ------------------------------------------------------------------ ngã & cứu (đội ≥ 2)

  /** Có bé ngã (không bị gỡ) nào trong tầm cứu của `h` không — chọn bé gần nhất (hòa → chỗ nhỏ). */
  private reviveTargetFor(h: Hero): Hero | null {
    let best: Hero | null = null;
    let bd = REVIVE_RANGE;
    for (const o of this.heroes) {
      if (o === h || o.state !== 'down' || o.removed) continue;
      const d = Math.hypot(o.pos.x - h.pos.x, o.pos.y - h.pos.y);
      if (d <= bd) {
        bd = d;
        best = o;
      }
    }
    return best;
  }

  /** `h` giữ nút cứu: ghi nhận cho bạn ngã gần nhất (tiến độ cộng ở `updateDowned`). Trả true nếu đang cứu ai đó. */
  private channelRevive(h: Hero, wait: boolean): boolean {
    const t = this.reviveTargetFor(h);
    if (!t) return false;
    // `wait`: chỉ giữ chỗ cho đúng người đang đỡ dở; có bạn khác đỡ thật ở bước này thì tiến độ của bạn đó vẫn chạy.
    if (wait) {
      if (t.reviveBy !== h.seat || t.reviveMs === 0) return false;
      if (t.reviveSeenTick !== this.tick) t.reviveSeenTick = t.reviveWaitTick = this.tick;
      return true;
    }
    t.reviveWaitTick = -1;
    t.reviveBy = h.seat;
    t.reviveSeenTick = this.tick;
    return true;
  }

  private reviveHero(h: Hero, by: number, hpPct: number) {
    h.hp = Math.max(1, Math.round(h.maxHp * hpPct));
    h.iframesUntil = this.time + this.scale.reviveIframesMs;
    h.reviveMs = 0;
    h.reviveBy = -1;
    h.knock.until = 0;
    if (by < 0) {
      h.pos = { ...h.checkpoint };
      h.prev = { ...h.checkpoint };
    }
    h.setState('idle', this.time);
    this.emit({ type: 'heroRevived', seat: h.seat, by, hp: h.hp, x: h.pos.x, y: h.pos.y });
  }

  /**
   * Ngã/cứu trong đội (gọi sau khi mọi chỗ hành động). Mỗi bé ngã: có bạn đứng sát giữ nút `scale.reviveChannelMs` → dậy 40% máu + 2 s bất tử;
   * hết `scale.downedMs` mà không ai tới → tự dậy ở dấu an toàn riêng (50% máu), KHÔNG đặt lại quái/boss. Chỉ khi mọi bé còn trong ván
   * đều ngã mới đặt lại cả màn (sau `respawnMs` kể từ lúc bé cuối ngã) — đúng hành vi cũ khi chơi một mình.
   */
  private updateDowned(dt: number) {
    const now = this.time;
    let anyUp = false;
    let anyPresent = false;
    let lastDown = -Infinity;
    for (const h of this.heroes) {
      if (h.removed) continue;
      anyPresent = true;
      if (h.state !== 'down') {
        anyUp = true;
        continue;
      }
      if (h.downAt > lastDown) lastDown = h.downAt;
    }
    if (!anyPresent) return;
    if (!anyUp && !this.rules.down) {
      // Cả đội ngã: đồng hồ cứu/hết giờ ngừng, chờ đặt lại.
      if (this.wipeAt < 0) {
        this.wipeAt = now;
        this.emit({ type: 'partyWipe' });
      }
      if (now - lastDown >= this.content.combat.hero.respawnMs) {
        this.wipeAt = -1;
        this.respawnParty();
      }
      return;
    }
    this.wipeAt = -1;
    for (const h of this.heroes) {
      if (h.state !== 'down' || h.removed) continue;
      const rescuer = h.reviveSeenTick === this.tick && h.reviveBy >= 0 ? this.heroes[h.reviveBy] : undefined;
      if (rescuer && this.isUp(rescuer) && h.reviveWaitTick === this.tick) {
        // gói phím của người đỡ đang trễ: đứng tiến độ
      } else if (rescuer && this.isUp(rescuer)) {
        if (h.reviveMs === 0) this.emit({ type: 'reviveStart', seat: h.seat, by: rescuer.seat });
        h.reviveMs += dt;
        if (h.reviveMs >= this.scale.reviveChannelMs) {
          this.reviveHero(h, rescuer.seat, this.scale.reviveHpPct);
          continue;
        }
      } else if (h.reviveMs > 0) {
        h.reviveMs = 0;
        h.reviveBy = -1;
        this.emit({ type: 'reviveCancel', seat: h.seat });
      }
      if (now >= h.downedUntil) {
        for (const m of this.mechs) m.inst.onRespawn?.(this, h);
        this.reviveHero(h, -1, this.scale.riseHpPct);
      }
    }
  }

  /** Thời điểm cả đội ngã (−1 = chưa). */
  private wipeAt = -1;

  /**
   * Gỡ một chỗ (rớt mạng/rời): anh hùng đứng yên như bóng — bất tử, quái bỏ qua, không tính vào "cả đội ngã", không đổi `partyN`.
   * Nối lại: `rejoinSeat` đặt bé đứng dậy tại dấu an toàn (50% máu). Đây là luật đơn giản nhất: không xóa anh hùng khỏi mảng, nên
   * mọi chỉ số chỗ (input, pet, sự kiện, credit) giữ nguyên và không có tham chiếu treo.
   */
  removeSeat(seat: number) {
    const h = this.heroes[seat];
    if (!h || h.removed) return;
    h.removed = true;
    if (this.coopQuests) this.seatGoneAt.set(seat, this.time);
    h.castSkill = null;
    h.knock.until = 0;
    if (h.state !== 'down') h.setState('idle', this.time);
    // Chìa đang giữ chuyển cho bé còn lại đầu tiên (chìa là của cả đội — bóng không được giữ chìa làm kẹt cửa).
    const heir = this.heroes.find((o) => !o.removed);
    if (heir && h.keys > 0) {
      heir.keys += h.keys;
      h.keys = 0;
    }
    // Không để quái/boss giữ mục tiêu "dính" vào chỗ vừa gỡ.
    for (const e of this.enemies) if (e.targetSeat === seat) e.targetSeat = -1;
    if (this.boss?.targetSeat === seat) this.boss.targetSeat = -1;
    this.emit({ type: 'seatLost', seat });
    this.computePool();
    this.refreshFlow(true);
  }

  /**
   * Bé rời hẳn (🏠 hoặc vắng quá 150 giây): gỡ chỗ; `partyEase` thì quái sinh sau và quái đặt lại tính theo số bé còn lại.
   * Quái đang sống, trùm, luật đội và `partyN` giữ nguyên. Gọi lại nhiều lần không đổi thêm.
   */
  retireSeat(seat: number) {
    this.removeSeat(seat);
    if (!this.partyEase || !this.heroes[seat] || this.retired.has(seat)) return;
    this.retired.add(seat);
    this.weakened = true;
    if (this.creepBase) this.creep = this.buildCreep(this.creepBase);
    this.refitBoss();
  }

  /** Ván đã có bé rời hẳn mà máy này không tự thấy (chủ mới sau khi đã thay chỗ): trùm, quái tính lại như chủ cũ. Cờ `partyEase` tắt: không làm gì. */
  markWeakened() {
    if (this.partyEase) this.weakened = true;
  }

  /**
   * Bạn vào giữa ván (PARTY-VILLAGE-MIDJOIN §3 2A): thêm một anh hùng ở dấu an toàn hiện tại của chỗ 0, bất tử ngắn như `rejoinSeat`.
   * `partyN`, `scale`, `creep` tính lại cho phần VỀ SAU (quái sinh sau, nhịp hồi quái); quái đang sống giữ hệ số cũ (Q2). Trả chỗ mới.
   * Không đụng người đang chơi: không đổi vị trí/máu/trạng thái của họ. Ném lỗi khi đã đủ trần (`maxSeats`).
   */
  addSeat(seat: PartySeat): number {
    if (this.heroes.length >= this.maxSeats) throw new Error(`World.addSeat: đã đủ ${this.maxSeats} chỗ`);
    if (!seat.stats) throw new Error('World.addSeat: thiếu stats');
    const i = this.heroes.length;
    const hh = this.joinHero(seat, i, this.heroes[0]!.checkpoint);
    this.heroes.push(hh);
    const pet = this.joinPet(seat, hh);
    if (pet) this.pets.push(pet);
    this.partyN = this.heroes.length;
    this.scale = this.scaleRow();
    if (this.creepBase) this.creep = this.buildCreep(this.creepBase);
    this.refitBoss();
    // Ván 3 thành 4 giữa trận: lần hồi theo đội 3 trước đó cũng tính vào trần tổng (PD-901).
    const b = this.boss;
    if (this.partyN === 4 && b?.live && !b.healedHp) for (let m = b.healedMask; m; m >>= 1) b.healedHp += (m & 1) * Math.round(b.maxHp * b.live.d.healPct);
    this.emit({ type: 'seatBack', seat: i });
    for (const m of this.mechs) m.inst.onRespawn?.(this, hh);
    this.computePool();
    this.refreshFlow(true);
    return i;
  }

  /** Anh hùng của bé vào khi ván đang chạy: đứng ở chỗ `i` quanh `at`, bất tử ngắn. Dùng chung cho `addSeat` và `replaceSeat`. */
  private joinHero(seat: PartySeat, i: number, at: Vec): Hero {
    const hh = new Hero(this.seatStart(at, i), seat.stats, this.content.combat);
    hh.seat = i;
    hh.buffLive = this.heroes[0]!.buffLive;
    hh.applyGear(seat.gear);
    if (seat.weapon) hh.weapon = seat.weapon;
    if (seat.hasShield !== undefined) hh.hasShield = seat.hasShield;
    if (seat.skills) hh.skills = seat.skills;
    if (this.classKit && seat.kit) hh.applyKit(seat.kit);
    if (this.creepBase) hh.gearShieldPct = Math.min(hh.gearShieldPct, this.content.combat.liveRules.gearShieldMax);
    hh.iframesUntil = this.time + this.scale.reviveIframesMs;
    return hh;
  }
  private joinPet(seat: PartySeat, h: Hero): Pet | null {
    const def = seat.petId ? this.content.petById.get(seat.petId) : undefined;
    return seat.petId && def ? new Pet(seat.petId, { x: h.pos.x - TILE * 0.6, y: h.pos.y }, def, h.seat) : null;
  }

  /**
   * TECH-101 G1 (PD-821, PD-933): bé mới vào đúng chỗ `i` của bé đã rời hẳn, không giữ gì của bé cũ. `partyN` giữ nguyên, `powerN` tăng lại;
   * sàn quái (`creep`) dựng lại theo các bé đang ngồi như `addSeat`, quái đang sống và máu trùm giữ nguyên. Chìa là của cả đội nên không mất.
   * Người gọi (G2) trước `onRoom` kế tiếp phải bỏ ghế phòng đó khỏi `session.leftSeats` và đặt `info.party[i]` (còn -1 thì `retireSeat` gỡ luôn bé mới); lane cỗ máy gán sau.
   */
  replaceSeat(i: number, seat: PartySeat) {
    const old = this.heroes[i];
    if (!old) throw new Error(`World.replaceSeat: không có chỗ ${i}`);
    if (!seat.stats) throw new Error('World.replaceSeat: thiếu stats');
    this.markWeakened(); // thay chỗ nghĩa là đã có bé rời, kể cả trên máy khách (lỡ được làm chủ phòng)
    this.removeSeat(i); // máy lỡ bước rời: gỡ trước (chìa, mục tiêu) rồi mới thay
    this.forgetSeat(i);
    const hh = this.joinHero(seat, i, (this.heroes.find((o) => o !== old && !o.removed) ?? old).checkpoint);
    hh.keys = old.keys; // chỉ còn khi lúc rời không có ai nhận
    this.heroes[i] = hh;
    const pet = this.joinPet(seat, hh);
    // Giữ thứ tự pet theo ghế: thứ tự này là thứ tự cập nhật (pet đánh có rút `rng`).
    if (pet) {
      const k = this.pets.findIndex((p) => p.ownerSeat > i);
      this.pets.splice(k < 0 ? this.pets.length : k, 0, pet);
    }
    if (this.creepBase) this.creep = this.buildCreep(this.creepBase);
    this.refitBoss();
    this.emit({ type: 'seatReplaced', seat: i });
    this.emit({ type: 'seatBack', seat: i });
    for (const m of this.mechs) m.inst.onRespawn?.(this, hh);
    this.computePool();
    this.refreshFlow(true);
  }

  /** Xoá mọi thứ World nhớ về chỗ `i` ngoài bản thân anh hùng. Thêm trạng thái mới theo ghế thì xoá ở đây. */
  private forgetSeat(i: number) {
    const drop = <T>(list: T[], of: (x: T) => boolean) => {
      for (let k = list.length - 1; k >= 0; k--) if (of(list[k]!)) list.splice(k, 1);
    };
    drop(this.pets, (p) => p.ownerSeat === i);
    drop(this.beasts, (b) => b.seat === i);
    drop(this.strikes, (s) => s.seat === i);
    drop(this.roots, (r) => r.seat === i);
    drop(this.barriers, (b) => b.fx !== 'spike' && b.ownerSeat === i);
    drop(this.slowZones, (z) => z.seat === i || z.poison?.seat === i || z.follow === i);
    drop(this.heroShots, (p) => p.ownerSeat === i);
    for (const e of this.enemies) {
      if (e.targetSeat === i) e.targetSeat = -1;
      e.hitMask &= ~(1 << i);
      if (e.poisonStacks > 0 && e.poisonSeat === i) e.poisonStacks = e.poisonDmg = e.poisonUntil = e.poisonNextAt = e.poisonSeat = 0;
    }
    this.boss?.forgetSeat(i);
    this.engines?.forgetSeat(i);
    for (const m of this.mechs) m.inst.forgetSeat?.(i);
    for (const q of this.quests) delete q.vals?.[`p${i}`];
    this.seatGoneAt.delete(i);
    this.retired.delete(i);
    // Dấu an toàn đã dùng hồi máu: chỗ 0 là khoá trơn, chỗ khác `<dấu>#<chỗ>` (xem `checkSafe`).
    for (const k of this.usedSafes) if (i === 0 ? !k.includes('#') : k.endsWith(`#${i}`)) this.usedSafes.delete(k);
    for (const h of this.heroes) if (h.reviveBy === i) (h.reviveBy = -1), (h.reviveMs = 0);
    this.netEnc?.forgetSeat(i);
  }

  /**
   * TECH-103 N2: chủ mới dựng World từ ảnh mạng, ảnh không mang mốc vắng → ghế đang bị gỡ tính vắng từ bây giờ (chờ thêm tối đa
   * `COOP_AWAY_MS`), không thì bé đó «có mặt mãi» và bước đội kẹt. Dấu gạt dở (`p0`..`p5`) xoá; «một người» và nấc gương giữ.
   */
  restoreAbsences() {
    if (!this.coopQuests) return;
    this.seatGoneAt.clear();
    this.heroes.forEach((h, i) => {
      if (h.removed) this.seatGoneAt.set(i, this.time);
    });
    for (const q of this.quests) for (const k of Object.keys(q.vals ?? {})) if (/^p\d$/.test(k)) delete q.vals![k];
  }

  rejoinSeat(seat: number) {
    const h = this.heroes[seat];
    if (!h || !h.removed) return;
    h.removed = false;
    this.seatGoneAt.delete(seat);
    h.pos = { ...h.checkpoint };
    h.prev = { ...h.checkpoint };
    h.hp = Math.max(1, Math.round(h.maxHp * this.scale.riseHpPct));
    h.iframesUntil = this.time + this.scale.reviveIframesMs;
    h.setState('idle', this.time);
    this.emit({ type: 'seatBack', seat });
    for (const m of this.mechs) m.inst.onRespawn?.(this, h);
    this.computePool();
    this.refreshFlow(true);
  }

  // ------------------------------------------------------------------ nút Giúp (§B)

  /** Bạn nhận giúp: `target` chỉ định, hoặc bạn gần nhất trong tầm có tỉ lệ máu thấp nhất. Trả lý do lỗi nếu không có ai hợp lệ. */
  helpTargetFor(giver: Hero, target?: number): { to: Hero } | { reason: 'no_target' | 'out_of_range' | 'full_hp' | 'bad_target' } {
    if (target !== undefined) {
      const t = this.heroes[target];
      if (!t || t === giver || t.removed || t.state === 'down') return { reason: 'bad_target' };
      if (Math.hypot(t.pos.x - giver.pos.x, t.pos.y - giver.pos.y) > this.scale.helpRangeTiles * TILE) return { reason: 'out_of_range' };
      if (t.hp >= t.maxHp) return { reason: 'full_hp' };
      return { to: t };
    }
    let best: Hero | null = null;
    let bratio = Infinity;
    let bd = Infinity;
    let anyNear = false;
    for (const t of this.heroes) {
      if (t === giver || t.removed || t.state === 'down') continue;
      const d = Math.hypot(t.pos.x - giver.pos.x, t.pos.y - giver.pos.y);
      if (d > this.scale.helpRangeTiles * TILE) continue;
      anyNear = true;
      if (t.hp >= t.maxHp) continue;
      const ratio = t.hp / t.maxHp;
      if (ratio < bratio || (ratio === bratio && d < bd)) {
        best = t;
        bratio = ratio;
        bd = d;
      }
    }
    if (best) return { to: best };
    return { reason: anyNear ? 'full_hp' : 'no_target' };
  }

  /**
   * Lệnh Giúp: `giver` dùng bình cho bạn. Host kiểm điều kiện ở đây (người cho còn đứng, hết hồi chiêu, bạn trong tầm 5 ô và thiếu máu) rồi hồi
   * `healPct` × máu tối đa của NGƯỜI NHẬN (kẹp 0..1, tối đa phần thiếu) và phát `helpOk`; không thì phát `helpNo{reason}`.
   * Sim KHÔNG biết túi đồ: máy người cho chỉ trừ bình sau khi nhận `helpOk`. Trả true nếu hồi được.
   */
  applyHelp(giver: Hero, target: number | undefined, healPct: number): boolean {
    const no = (reason: 'giver_down' | 'cooldown' | 'no_target' | 'out_of_range' | 'full_hp' | 'bad_target') => {
      this.emit({ type: 'helpNo', from: giver.seat, reason });
      return false;
    };
    if (giver.removed || giver.state === 'down') return no('giver_down');
    if (this.time < giver.helpCdUntil) return no('cooldown');
    const r = this.helpTargetFor(giver, target);
    if ('reason' in r) return no(r.reason);
    const t = r.to;
    const pct = Math.min(1, Math.max(0, Number.isFinite(healPct) ? healPct : 0));
    const heal = Math.min(t.maxHp - t.hp, Math.max(1, Math.round(t.maxHp * pct)));
    t.hp += heal;
    giver.helpCdUntil = this.time + this.scale.helpCooldownMs;
    this.emit({ type: 'heroHeal', amount: heal, x: t.pos.x, y: t.pos.y, seat: t.seat });
    this.emit({ type: 'helpOk', from: giver.seat, to: t.seat, heal });
    return true;
  }

  // ------------------------------------------------------------------ vật thể

  private pickUpKeys(h: Hero) {
    for (let i = this.keysOnGround.length - 1; i >= 0; i--) {
      const k = this.keysOnGround[i]!;
      const c = center(k);
      if (Math.hypot(c.x - h.pos.x, c.y - h.pos.y) <= h.radius + 20) {
        this.keysOnGround.splice(i, 1);
        h.keys++;
        this.emit({ type: 'keyTaken', spawnId: k.id, seat: h.seat });
      }
    }
  }

  /**
   * K-746 Giày Gió (`wind_boots` ở consumables.json): tăng tốc trong `durationMs`, dùng lại làm mới hạn, chịu trần tốc của nghề `classId`.
   * `check` = chỉ hỏi. false = không nhanh thêm được (ngã, kịch trần, đang có buff nhanh hơn) → đừng trừ món.
   */
  useBoots(h: Hero, classId: string, check = false): boolean {
    const e = this.content.consumables.get('wind_boots')?.effect as { amount: number; durationMs: number } | undefined;
    const base = [...this.content.classes.values()].find((c) => c.id === classId)?.baseSpeed;
    if (!e || !base || h.state === 'down' || h.removed) return false;
    const cap = base * this.content.progression.speedMaxMultiplier;
    if (h.bootsSpeed(e.amount, cap) <= h.speed * (1 + h.buffAmt('speed', this.time))) return false;
    if (!check) h.boots = { amt: e.amount, until: this.time + e.durationMs, cap };
    return true;
  }

  /**
   * K-753 Khiên bong bóng (`bubble_shield` ở consumables.json): khiên `amount` × máu tối đa trong `durationMs`, thay khiên đang có.
   * `check` = chỉ hỏi. false = ngã / đang có khiên lớn hơn → đừng trừ món.
   */
  useShield(h: Hero, check = false): boolean {
    const e = this.content.consumables.get('bubble_shield')?.effect as { amount: number; durationMs: number } | undefined;
    if (!e || h.state === 'down' || h.removed) return false;
    const amt = Math.max(1, Math.round(h.maxHp * e.amount));
    if (h.gearShield > amt && this.time < h.gearShieldUntil) return false;
    if (!check) {
      h.gearShield = amt;
      h.gearShieldUntil = h.itemShieldUntil = this.time + e.durationMs;
    }
    return true;
  }

  /** K-393: nhặt vật bổ trợ trong tầm — vật biến mất cho cả đội, hiệu ứng chỉ cho bé nhặt. */
  private pickUpBuffs(h: Hero) {
    for (let i = this.buffDrops.length - 1; i >= 0; i--) {
      const d = this.buffDrops[i]!;
      if (Math.hypot(d.x - h.pos.x, d.y - h.pos.y) <= h.radius + BUFF_PICKUP_PAD) this.takeBuff(h, i);
    }
  }

  /** K-393: `h` nhận vật thứ `i` (bé tự chạm, hoặc pet nhặt hộ chủ — #55c). */
  takeBuff(h: Hero, i: number) {
    const [d] = this.buffDrops.splice(i, 1);
    if (!d) return;
    this.applyBuff(h, d.kind);
    this.emit({ type: 'buffTaken', id: d.id, kind: d.kind, x: d.x, y: d.y, seat: h.seat });
  }

  /** K-393: áp vật bổ trợ cho `h`. Có thời lượng: nhặt lại = làm mới hạn từ bây giờ (không chồng). */
  applyBuff(h: Hero, kind: BuffId) {
    const b = BUFFS[kind];
    const now = this.time;
    if (kind === 'cdReset') h.cooldownUntil = {};
    else if (kind === 'shield') {
      h.gearShield = Math.max(h.gearShield, Math.max(1, Math.round(h.maxHp * b.amount)));
      h.gearShieldUntil = Math.max(h.gearShieldUntil, now + b.durationMs);
    } else if (kind === 'lantern') this.useLantern(h, b.amount, b.durationMs);
    if (b.durationMs > 0) h.buffUntil[kind] = now + b.durationMs;
  }

  /** K-393: quái vừa bị hạ (không phải quái hồi) → 15 % rơi vật bổ trợ tại chỗ, loại lần lượt theo bảng. */
  private maybeDropBuff(e: Enemy) {
    const rng = this.buffRng;
    if (!rng || isRespawnId(e.spawnId) || !rng.chance(BUFF_DROP_CHANCE)) return;
    const pool = buffPool(!!this.boss);
    const kind = pool[this.buffNext++ % pool.length]!;
    const d: BuffDrop = { id: ++this.buffSeq, kind, x: Math.round(e.pos.x), y: Math.round(e.pos.y) };
    this.buffDrops.push(d);
    this.emit({ type: 'buffDrop', id: d.id, kind, x: d.x, y: d.y });
  }

  private pickUpSupplies(h: Hero) {
    for (const s of this.supplies) {
      if (this.questDone.has(s.id) || this.stageLockedFor(s)) continue;
      const c = center(s);
      if (Math.hypot(c.x - h.pos.x, c.y - h.pos.y) <= h.radius + 22) {
        this.emit({ type: 'supplyTaken', spawnId: s.id, seat: h.seat });
        this.questHook('pickup', s, h.seat);
      }
    }
  }

  guardsAlive(spawn: Spawn): number {
    return this.enemies.filter((e) => e.alive && e.guardOf === spawn.id).length;
  }

  /** Bước cốt truyện còn khóa (cần xong các bước `after`). */
  stageLocked(q: QuestState): boolean {
    return !!q.after?.some((id) => {
      const p = this.quests.find((x) => x.id === id);
      return !!p && !isComplete(p);
    });
  }

  /** Vật thể thuộc bước nhiệm vụ còn khóa (chưa làm được). */
  stageLockedFor(spawn: Spawn): boolean {
    const q = spawn.questId ? this.quests.find((x) => x.id === spawn.questId) : undefined;
    return !!q && this.stageLocked(q);
  }

  /** Mô tả bước cần xong trước (cho thông báo). */
  private stageNeeds(q: QuestState): string {
    const p = (q.after ?? []).map((id) => this.quests.find((x) => x.id === id)).find((x) => x && !isComplete(x));
    return p?.goal ?? '';
  }

  /** Mở rương ẩn của bước `st_treasure` khi các bước trước đã xong. */
  private unlockStages() {
    for (const q of this.quests) {
      if (q.templateId !== 'st_treasure' || q.revealed || this.stageLocked(q)) continue;
      q.revealed = true;
      const t = this.chests.find((c) => c.spawn.kind === 'treasure' && c.spawn.questId === q.id);
      if (t) {
        t.hidden = false;
        this.emit({ type: 'questRevealed', questId: q.id, spawnId: t.spawn.id });
      }
    }
  }

  /** Sự kiện thế giới cho bước chỉ chờ sự kiện (boss, kỹ năng). */
  private stageEvent(templateId: string, seat: number, at?: Vec) {
    for (const q of this.quests ?? []) {
      if (q.templateId !== templateId || isComplete(q) || this.stageLocked(q)) continue;
      q.progress++;
      this.afterQuestChange(q, q.revealed, seat, at);
    }
  }

  /** Báo sự kiện cho logic nhiệm vụ của vật thể; phát tiến độ / hoàn thành. */
  private questHook(hook: QuestEventHook, spawn: Spawn, seat = -1) {
    if (!spawn.questId) return;
    const q = this.quests.find((x) => x.id === spawn.questId);
    if (!q || isComplete(q)) return;
    // Hạ quái luôn được tính; gạt/nhặt/mở phải đúng thứ tự bước.
    if (hook !== 'enemyDefeated' && this.stageLocked(q)) {
      this.emit({ type: 'questLocked', questId: q.id, goal: q.goal, needs: this.stageNeeds(q), seat });
      return;
    }
    const wasRevealed = q.revealed;
    const changed = questLogic(q.templateId).on(q, hook, spawn, {
      done: this.questDone,
      guardsAlive: (s) => this.guardsAlive(s),
      nodesOf: (qq) => this.level.spawns.filter((x) => x.questId === qq.id).map((x) => x.id),
      ...(this.coopQuests ? { coop: this.coopCtx(q, seat) } : {}),
    });
    if (spawn.kind === 'anchor' && this.questDone.has(spawn.id)) this.applyAnchor(spawn);
    // US-M4SWAMP-21: dấu giả — tắt dấu, báo "dấu giả", không tiến bước.
    if (!changed && spawn.data?.fake && this.questDone.has(spawn.id)) this.emit({ type: 'hint', text: 'fake_clue' });
    if (changed) this.afterQuestChange(q, wasRevealed, seat, center(spawn));
  }

  /** E2-9: ghế còn "có mặt": chưa bị gỡ, hoặc mới bị gỡ chưa đủ `COOP_AWAY_MS` (world.time). */
  private seatPresent(i: number): boolean {
    const h = this.heroes[i];
    if (!h) return false;
    if (!h.removed) return true;
    // K-260101-329: máy vừa lên làm chủ chỉ thấy cờ `removed` từ ảnh mạng, chưa có giờ rời → tính từ lần xét đầu (không thì ghế đã rời «còn mặt» mãi).
    if (!this.seatGoneAt.has(i)) this.seatGoneAt.set(i, this.time);
    return this.time - this.seatGoneAt.get(i)! < COOP_AWAY_MS;
  }

  /** E2-9: bước đội đã (hoặc phải) hạ về dạng một người: đã chốt, hoặc thiếu bé có mặt (n = 1, đội thiếu người, rớt ≥ 5 s). */
  private coopSolo(q: QuestState): boolean {
    if (q.vals?.['solo']) return true;
    const present = this.heroes.reduce((n, _h, i) => n + (this.seatPresent(i) ? 1 : 0), 0);
    if (q.templateId === 'st_together') return present < q.target;
    const role = String(this.level.spawns.find((x) => x.questId === q.id)?.data?.['role'] ?? '');
    const roles = this.coopRoles(q);
    return present < 2 || !this.heroes.some((_h, i) => this.seatPresent(i) && seatHasRole(role, roles, this.heroes.length, i));
  }

  /** Vai của quest: `mark` của các bước `role` cùng nhiệm vụ cốt truyện, theo thứ tự bước, không trùng. */
  coopRoles(q: QuestState): string[] {
    return [...new Set(this.quests.filter((x) => x.templateId === 'st_role' && x.storyId === q.storyId).map((x) => x.mark ?? ''))];
  }

  private coopCtx(q: QuestState, seat: number): CoopCtx {
    return { seat, time: this.time, seats: this.heroes.length, roles: this.coopRoles(q), solo: this.coopSolo(q) };
  }

  /** E2-9 (mỗi tick, chỉ khi cờ bật): chốt dạng một người cho bước đội đang chạy — bạn về lại giữa bước cũng KHÔNG quay lại dạng đôi. */
  private updateCoopQuests() {
    for (const q of this.quests) {
      if (!COOP_TEMPLATES.has(q.templateId) || isComplete(q) || q.vals?.['solo'] || this.stageLocked(q)) continue;
      if (!this.coopSolo(q)) continue;
      q.vals = { solo: 1 };
      q.progress = this.level.spawns.filter((x) => x.questId === q.id && this.questDone.has(x.id)).length;
    }
  }

  /**
   * Tiến độ nhiệm vụ DÙNG CHUNG cả đội; sự kiện mang `seat` (bé làm việc đó) và, khi xong, `credit` = các bé có mặt (còn đứng, trong 14 ô quanh
   * chỗ xảy ra) → mỗi máy tự ghi công cho nhân vật của mình; bé về sau (hợp đồng nhiều bước) cũng được ghi ở bước họ có mặt.
   */
  private afterQuestChange(q: QuestState, wasRevealed: boolean, seat = -1, at?: Vec) {
    if (!wasRevealed && q.revealed && q.templateId !== 'st_treasure') {
      const t = this.chests.find((c) => c.spawn.kind === 'treasure' && c.spawn.questId === q.id);
      if (t) {
        t.hidden = false;
        this.emit({ type: 'questRevealed', questId: q.id, spawnId: t.spawn.id });
      }
    }
    if (isComplete(q)) {
      q.step = 'Hoàn thành!';
      this.emit({
        type: 'questComplete',
        questId: q.id,
        templateId: q.templateId,
        difficulty: q.difficulty,
        name: q.name,
        ...(q.storyId ? { storyId: q.storyId } : {}),
        ...(q.group ? { stepOf: q.group.id } : {}),
        seat,
        credit: this.creditSeats(at ?? this.heroes[Math.max(0, seat)]!.pos, seat),
      });
      // Hợp đồng nhiều bước: xong cả nhóm → một lần hoàn thành theo mẫu của nhóm (nhận thưởng).
      const g = q.group;
      if (g && this.quests.filter((x) => x.group?.id === g.id).every(isComplete)) {
        this.emit({ type: 'questComplete', questId: g.id, templateId: g.templateId, difficulty: q.difficulty, name: q.name, seat, credit: this.creditSeats(at ?? this.heroes[Math.max(0, seat)]!.pos, seat) });
      }
      this.repairCartStart(q, at);
      this.unlockStages();
      if (q.storyId && this.quests.filter((x) => x.storyId === q.storyId).every(isComplete)) this.emit({ type: 'storyComplete', storyId: q.storyId });
    } else this.emit({ type: 'questProgress', questId: q.id, progress: q.progress, target: q.target, step: q.step, seat });
  }

  /** US-M4MINE-21 (BUG-L2-09): vùng có cờ `repairCart`, bước "lắp bộ phận" (mark bridge) của hợp đồng Sửa xong → xe mỏ hú còi rồi chạy trên ray. */
  private repairCartStart(q: QuestState, at?: Vec) {
    if (q.group?.templateId !== 'repair' || q.mark !== 'bridge' || !this.content.regionById.get(this.level.regionId ?? '')?.repairCart) return;
    const p = at ?? this.hero.pos;
    this.emit({ type: 'bossFx', fx: 'cart_horn', x: p.x, y: p.y });
    this.repairCartGo = { at: this.time + REPAIR_CART_HORN_MS, x: p.x, y: p.y };
  }

  private updateRepairCart() {
    const c = this.repairCartGo;
    if (!c || this.time < c.at) return;
    this.repairCartGo = null;
    this.emit({ type: 'bossFx', fx: 'cart_go', x: c.x, y: c.y });
  }

  /** Xe hộ tống: theo người chơi khi cách 2–9 ô (đường đi thật), chờ khi xa hoặc khi bước còn khóa; qua điểm dừng thì ghi nhận. */
  private updateCart(dt: number) {
    const cart = this.cart;
    if (!cart) return;
    cart.prev.x = cart.pos.x;
    cart.prev.y = cart.pos.y;
    const q = this.quests.find((x) => x.templateId === 'st_escort');
    if (!q || isComplete(q) || this.stageLocked(q)) return;
    // Xe theo bé còn đứng GẦN XE NHẤT (hòa → chỗ nhỏ); không ai đứng thì xe chờ.
    const h = this.nearestUp(cart.pos);
    if (!h) return;
    const d = Math.hypot(h.pos.x - cart.pos.x, h.pos.y - cart.pos.y);
    if (d > 2 * TILE && d < 9 * TILE) {
      const step = this.flow.nextStep(cart.pos.x, cart.pos.y);
      if (step) {
        const dx = step.x - cart.pos.x;
        const dy = step.y - cart.pos.y;
        const len = Math.hypot(dx, dy) || 1;
        const move = Math.min(len, h.speed * 0.95 * (dt / 1000));
        cart.pos.x += (dx / len) * move;
        cart.pos.y += (dy / len) * move;
      }
    }
    for (const stop of this.stops) {
      if (stop.questId !== q.id || this.questDone.has(stop.id)) continue;
      const c = center(stop);
      if (Math.hypot(c.x - cart.pos.x, c.y - cart.pos.y) <= 2.4 * TILE) {
        this.questHook('interact', stop);
        this.emit({ type: 'cartStop', x: c.x, y: c.y, index: q.progress });
        // Ga = điểm khôi phục của xe có máu.
        if (cart.maxHp !== undefined) {
          cart.hp = cart.maxHp;
          cart.home = { ...c };
        }
      }
    }
    this.hurtCart(dt);
  }

  /** Xe hợp đồng Hộ tống: quái sát xe làm mất máu; hết máu → về điểm khôi phục (ga gần nhất đã qua / chỗ xuất phát) với máu đầy. */
  private hurtCart(dt: number) {
    const cart = this.cart;
    if (!cart || cart.hp === undefined || cart.maxHp === undefined || !cart.home) return;
    const foes = this.enemies.filter((e) => e.alive && Math.hypot(e.pos.x - cart.pos.x, e.pos.y - cart.pos.y) <= TILE + e.radius).length;
    if (foes === 0) return;
    cart.hp = Math.max(0, cart.hp - foes * ESCORT_CART_DPS * (dt / 1000));
    if (cart.hp > 0) return;
    this.emit({ type: 'bossFx', fx: 'cart_down', x: cart.pos.x, y: cart.pos.y });
    cart.pos = { ...cart.home };
    cart.prev = { ...cart.home };
    cart.hp = cart.maxHp;
    this.emit({ type: 'bossFx', fx: 'cart_restore', x: cart.home.x, y: cart.home.y });
  }

  /**
   * Trạm an toàn: bé bước vào thì lưu dấu hồi sinh riêng và (nếu cần) hồi đầy. Mỗi bé hồi tối đa một lần mỗi trạm (khóa `usedSafes`:
   * chỗ 0 dùng id trần như xưa, chỗ ≥ 1 dùng `id#chỗ`) → bé vào sau không bị mất phần hồi vì bạn đã dùng trạm.
   */
  private checkSafe(h: Hero) {
    const here = this.safes.find((s) => Grid.tileOf(h.pos.x) === s.tx && Grid.tileOf(h.pos.y) === s.ty);
    if (!here) {
      h.lastSafeId = '';
      return;
    }
    if (here.id === h.lastSafeId) return;
    h.lastSafeId = here.id;
    h.checkpoint = center(here); // luôn lưu tiến độ
    // Hồi phục chỉ 1 lần mỗi dấu (trừ làng); đầy máu/mana thì chưa tiêu dấu.
    const needs = h.hp < h.maxHp || h.mana < h.maxMana;
    const village = this.level.regionId === 'village';
    const key = h.seat === 0 ? here.id : `${here.id}#${h.seat}`;
    const healed = needs && (village || !this.usedSafes.has(key));
    if (healed) {
      h.hp = h.maxHp;
      h.mana = h.maxMana;
      if (!village) this.usedSafes.add(key);
    }
    this.emit({ type: 'safeEntered', spawnId: here.id, healed, seat: h.seat });
  }

  /** Tương tác E với vật gần nhất trong tầm: rương → cửa → lối thoát. */
  private interact(h: Hero) {
    const near = (s: Spawn) => {
      const c = center(s);
      return Math.hypot(c.x - h.pos.x, c.y - h.pos.y) <= INTERACT_RANGE + h.radius;
    };
    const npc = this.npcs.find((n) => n.kind !== 'tower' && near(n));
    if (npc) {
      if (npc.kind === 'gate') this.emit({ type: 'gateUse', regionId: npc.regionId ?? '', seat: h.seat });
      else this.emit({ type: 'npcTalk', npcId: npc.npcId ?? '', seat: h.seat });
      return;
    }
    // Vật nhiệm vụ ưu tiên hơn vật cơ chế vùng (đèn sương, đĩa, gương… đặt gần không giành mất phím E).
    const obj = this.questObjects.find((o) => INTERACTIVE_QUEST.has(o.kind) && !this.questDone.has(o.id) && near(o));
    if (!obj) for (const m of this.mechs) if (m.inst.interact?.(this, near, h)) return;
    if (obj) {
      if (this.stageLockedFor(obj)) {
        this.questHook('interact', obj, h.seat); // phát "bước còn khóa", không làm gì khác
        return;
      }
      if (obj.kind === 'cage') {
        const guards = this.guardsAlive(obj);
        if (guards > 0) {
          this.emit({ type: 'cageGuarded', spawnId: obj.id, guards });
          return;
        }
      }
      this.questHook('interact', obj, h.seat);
      if (obj.kind === 'light') {
        const c = center(obj);
        this.vision.addSource({ pos: c, radius: 3.5 });
        this.emit({ type: 'lightLit', spawnId: obj.id, x: c.x, y: c.y, seat: h.seat });
      }
      return;
    }
    const chest = this.chests.find((c) => !c.opened && !c.hidden && near(c.spawn));
    if (chest) {
      chest.opened = true;
      const c = center(chest.spawn);
      this.emit({ type: 'chestOpened', spawnId: chest.spawn.id, x: c.x, y: c.y, treasure: chest.spawn.kind === 'treasure', seat: h.seat });
      this.questHook('chestOpened', chest.spawn, h.seat);
      return;
    }
    const door = this.doors.find((d) => this.grid.get(d.tx, d.ty) === Tile.Door && near(d));
    if (door) {
      // Chìa dùng chung cả đội: lấy của người mở trước, rồi của chỗ có chìa đầu tiên.
      const holder = h.keys > 0 ? h : this.heroes.find((o) => o.keys > 0 && !o.removed);
      if (holder) {
        holder.keys--;
        this.grid.set(door.tx, door.ty, Tile.Floor);
        this.refreshFlow(true);
        this.vision.bakeStatic();
        this.emit({ type: 'doorOpened', spawnId: door.id, seat: h.seat });
      } else this.emit({ type: 'doorLocked', spawnId: door.id, seat: h.seat });
      return;
    }
    const exit = this.exits.find(near);
    if (exit) {
      if (this.boss?.alive || this.exitSealed) this.emit({ type: 'exitLocked', spawnId: exit.id, seat: h.seat });
      else this.emit({ type: 'exitReached', spawnId: exit.id, seat: h.seat });
    }
  }

  /** Vật tương tác được đang ở gần (để HUD hiện "Nhấn E"). */
  nearbyInteractable(h: Hero = this.hero): { kind: string; spawn: Spawn } | null {
    const near = (s: Spawn) => {
      const c = center(s);
      return Math.hypot(c.x - h.pos.x, c.y - h.pos.y) <= INTERACT_RANGE + h.radius;
    };
    const npc = this.npcs.find((n) => n.kind !== 'tower' && near(n));
    if (npc) return { kind: npc.kind, spawn: npc };
    const obj = this.questObjects.find((o) => INTERACTIVE_QUEST.has(o.kind) && !this.questDone.has(o.id) && near(o));
    if (obj) return { kind: obj.kind, spawn: obj };
    for (const m of this.mechs) {
      const n = m.inst.nearby?.(this, near, h);
      if (n) return n;
    }
    const chest = this.chests.find((c) => !c.opened && !c.hidden && near(c.spawn));
    if (chest) return { kind: 'chest', spawn: chest.spawn };
    const door = this.doors.find((d) => this.grid.get(d.tx, d.ty) === Tile.Door && near(d));
    if (door) return { kind: 'door', spawn: door };
    const exit = this.exits.find(near);
    return exit ? { kind: 'exit', spawn: exit } : null;
  }

  fireProjectile(e: Enemy, dir: Vec, fx?: string, damageMul = 1, burst = 0) {
    const a = e.def.attack;
    const speed = a.projectileSpeed ?? 200;
    const p: Projectile = {
      id: this.nextProjectileId++,
      ownerUid: e.uid,
      pos: { x: e.pos.x + dir.x * e.radius, y: e.pos.y + dir.y * e.radius },
      prev: { x: e.pos.x, y: e.pos.y },
      vel: { x: dir.x * speed, y: dir.y * speed },
      radius: a.projectileRadius ?? 6,
      damage: Math.max(1, Math.round(e.atk * damageMul)),
      knockback: a.knockback,
      rangeLeft: (a.projectileRangeTiles ?? 6) * TILE,
      ...(fx ? { fx } : {}),
      ...(burst > 0 ? { burst } : {}),
    };
    this.projectiles.push(p);
    this.emit({ type: 'projectileFired', id: p.id });
  }

  private updateProjectiles(dt: number) {
    const heroes = this.heroes;
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i]!;
      p.prev.x = p.pos.x;
      p.prev.y = p.pos.y;
      const sx = (p.vel.x * dt) / 1000;
      const sy = (p.vel.y * dt) / 1000;
      p.pos.x += sx;
      p.pos.y += sy;
      p.rangeLeft -= Math.hypot(sx, sy);
      let gone = false;
      let hitHero = false;
      if (this.grid.blocksSight(Grid.tileOf(p.pos.x), Grid.tileOf(p.pos.y)) || !this.grid.lineOfSight(p.prev.x, p.prev.y, p.pos.x, p.pos.y) || p.rangeLeft <= 0) gone = true;
      else if (this.barriers.length && this.barrierBetween(p.prev, p.pos, () => true, p.radius)) {
        // Khiên Neo / Tường Băng chặn đạn quái.
        gone = true;
        this.emit({ type: 'barrierBlock', x: p.pos.x, y: p.pos.y, fx: 'projectile' });
      } else {
        // Đạn quái trúng bé đầu tiên (theo chỗ) nó chạm; đạn của anh hùng không nằm ở đây nên không bao giờ trúng đồng đội.
        for (let k = 0; k < heroes.length; k++) {
          const h = heroes[k]!;
          if (h.state !== 'down' && !h.invulnerable(this.time) && distToSeg(h.pos, p.prev, p.pos) <= p.radius + h.radius) {
            this.damageHero(p.damage, p.prev, p.knockback, h);
            gone = hitHero = true;
            break;
          }
        }
      }
      if (gone) {
        this.projectiles.splice(i, 1);
        if (this.dangers.length) this.clearDangers(p); // vạch báo của đạn dội (mai gương) tắt theo đạn
        this.emit({ type: 'projectileGone', id: p.id, x: p.pos.x, y: p.pos.y, hitHero });
        if (p.burst && !hitHero) {
          const fx = `${p.fx ?? 'projectile'}_burst`;
          for (let k = 0; k < p.burst; k++) {
            const a = (k * 2 * Math.PI) / p.burst;
            this.emit({ type: 'enemyFx', uid: p.ownerUid, fx, x: p.prev.x, y: p.prev.y, dir: { x: Math.cos(a), y: Math.sin(a) } });
          }
        }
      }
    }
  }

  private updateTraps() {
    const t = this.content.combat.trap;
    const cycle = t.hiddenMs + t.warnMs + t.activeMs + t.retractMs;
    for (const trap of this.traps) {
      const local = (this.time + (trap.spawn.phaseMs ?? 0)) % cycle;
      trap.phase =
        local < t.hiddenMs
          ? 'hidden'
          : local < t.hiddenMs + t.warnMs
            ? 'warn'
            : local < t.hiddenMs + t.warnMs + t.activeMs
              ? 'active'
              : 'retract';
      if (trap.phase !== 'active') continue;
      const c = center(trap.spawn);
      for (const h of this.heroes) {
        if (h.state === 'down') continue;
        if (Math.abs(h.pos.x - c.x) < TILE / 2 + h.radius * 0.6 && Math.abs(h.pos.y - c.y) < TILE / 2 + h.radius * 0.6) {
          this.damageHero(Math.round(h.maxHp * t.damagePctMaxHp * 2), c, 260, h);
        }
      }
    }
  }

  /** Quái không chồng lên nhau và không đè lên anh hùng (đẩy quái, không đẩy người chơi). */
  private separate() {
    const list = this.enemies;
    const heroes = this.heroes;
    for (let i = 0; i < list.length; i++) {
      const a = list[i]!;
      if (!a.targetable) continue;
      for (let j = i + 1; j < list.length; j++) {
        const b = list[j]!;
        if (!b.targetable || a.passing || b.passing) continue;
        const dx = b.pos.x - a.pos.x;
        const dy = b.pos.y - a.pos.y;
        const min = a.radius + b.radius;
        const d2 = dx * dx + dy * dy;
        if (d2 >= min * min) continue;
        if (d2 < 1e-6) {
          // Trùng tâm: đẩy theo hướng xác định để tách ra.
          this.grid.moveCircle(b.pos, b.radius, min * 0.5, min * 0.3);
          continue;
        }
        const d = Math.sqrt(d2);
        const push = (min - d) / 2;
        this.grid.moveCircle(a.pos, a.radius, (-dx / d) * push, (-dy / d) * push);
        this.grid.moveCircle(b.pos, b.radius, (dx / d) * push, (dy / d) * push);
      }
      // «Giữ Cổng»: quái đang đi đường, và quái phá cổng, cũng không bị thân bé đẩy — bé đứng chắn không đẩy lùi được nó.
      if (a.state === 'attack' || a.passing || a.rusher) continue;
      for (let k = 0; k < heroes.length; k++) {
        const h = heroes[k]!;
        if (h.state === 'down' || h.removed || this.heroSafeFromBelow(h)) continue;
        const dx = a.pos.x - h.pos.x;
        const dy = a.pos.y - h.pos.y;
        const min = a.radius + h.radius;
        const d2 = dx * dx + dy * dy;
        if (d2 <= 1e-6) {
          this.grid.moveCircle(a.pos, a.radius, -h.facing.x * min, -h.facing.y * min);
        } else if (d2 < min * min) {
          const d = Math.sqrt(d2);
          this.grid.moveCircle(a.pos, a.radius, (dx / d) * (min - d), (dy / d) * (min - d));
        }
      }
    }
  }

  /** Thêm quái lúc chạy (công cụ dev / kịch bản đo hiệu năng). */
  spawnEnemy(enemyId: string, tx: number, ty: number): Enemy {
    const def = this.content.enemies.get(enemyId);
    if (!def) throw new Error(`Quái lạ ${enemyId}`);
    const uid = this.enemies.reduce((m, e) => Math.max(m, e.uid), 0) + 1;
    const e = new Enemy(uid, `dev${uid}`, def, this.level.level, center({ tx, ty }));
    e.applyParty(this.power, this.creep);
    this.enemies.push(e);
    return e;
  }

  /** Ảnh chụp trạng thái để lưu khi đang chơi dở (bố cục sinh lại từ seed, chỉ lưu phần thay đổi). */
  snapshot(): WorldSnapshot {
    const h = this.hero;
    return {
      v: 1,
      time: Math.round(this.time),
      hero: { x: Math.round(h.pos.x), y: Math.round(h.pos.y), hp: h.hp, mana: h.mana, keys: h.keys },
      checkpoint: { x: h.checkpoint.x, y: h.checkpoint.y },
      usedSafes: this.usedSafes.size ? [...this.usedSafes] : undefined,
      openedDoors: this.doors.filter((d) => this.grid.get(d.tx, d.ty) !== Tile.Door).map((d) => d.id),
      openedChests: this.chests.filter((c) => c.opened).map((c) => c.spawn.id),
      takenKeys: this.level.spawns.filter((s) => s.kind === 'key' && !this.keysOnGround.includes(s)).map((s) => s.id),
      defeated: this.enemies.filter((e) => !e.alive).map((e) => e.spawnId),
      explored: this.vision.exploredBase64(),
      bossDefeated: this.boss ? !this.boss.alive : undefined,
      questDone: [...this.questDone],
      quests: this.quests.map((q) => ({ id: q.id, progress: q.progress, done: q.done, revealed: q.revealed, step: q.step, ...(q.vals ? { vals: { ...q.vals } } : {}) })),
      bossPhase: this.boss && this.boss.phase > 1 ? this.boss.phase : undefined,
      mech: this.mechs.length ? Object.fromEntries(this.mechs.map((m) => [m.id, m.inst.snapshot?.() ?? null])) : undefined,
      cart: this.cart ? { x: Math.round(this.cart.pos.x), y: Math.round(this.cart.pos.y) } : undefined,
    };
  }

  restore(s: WorldSnapshot) {
    const h = this.hero;
    this.time = s.time;
    h.checkpoint = { ...s.checkpoint };
    for (const id of s.usedSafes ?? []) this.usedSafes.add(id);
    // Vào lại luôn ở điểm an toàn gần nhất (an toàn hơn vị trí cũ có thể đang giữa trận).
    h.pos = { ...s.checkpoint };
    h.prev = { ...s.checkpoint };
    h.hp = Math.max(1, Math.min(h.maxHp, s.hero.hp));
    h.mana = Math.min(h.maxMana, s.hero.mana);
    h.keys = s.hero.keys;
    for (const id of s.openedDoors) {
      const d = this.doors.find((x) => x.id === id);
      if (d) this.grid.set(d.tx, d.ty, Tile.Floor);
    }
    for (const c of this.chests) if (s.openedChests.includes(c.spawn.id)) c.opened = true;
    for (let i = this.keysOnGround.length - 1; i >= 0; i--) if (s.takenKeys.includes(this.keysOnGround[i]!.id)) this.keysOnGround.splice(i, 1);
    for (const e of this.enemies) if (s.defeated.includes(e.spawnId)) e.setState('dead', this.time);
    this.computePool();
    this.refreshFlow(true);
    if (s.explored) this.vision.loadExplored(s.explored);
    for (const m of this.mechs) if (s.mech?.[m.id] != null) m.inst.restore?.(this, s.mech[m.id]);
    for (const id of s.questDone ?? []) this.questDone.add(id);
    if (this.cart && s.cart) {
      this.cart.pos = { ...s.cart };
      this.cart.prev = { ...s.cart };
    }
    for (const qs of s.quests ?? []) {
      const q = this.quests.find((x) => x.id === qs.id);
      if (q) Object.assign(q, qs);
    }
    for (const c of this.chests) if (c.spawn.kind === 'treasure') c.hidden = !this.quests.find((q) => q.id === c.spawn.questId)?.revealed;
    for (const o of this.questObjects) if (o.kind === 'anchor' && this.questDone.has(o.id)) this.applyAnchor(o);
    for (const o of this.questObjects) if (o.kind === 'light' && this.questDone.has(o.id)) this.vision.addSource({ pos: center(o), radius: 3.5 });
    if (this.boss && s.bossDefeated) this.boss.set('defeated', this.time);
    else if (this.boss && (s.bossPhase ?? (s.bossPhase2 ? 2 : 1)) > 1) this.boss.restorePhase(this, s.bossPhase ?? 2);
    this.vision.bakeStatic();
    this.updateVision();
  }

  /** Phòng Đố Vui: cổng đóng tới khi xong cả gương lẫn đèn (AC-103Q-2-6). */
  get exitSealed(): boolean {
    return isQuizLevel(this.level.id) && this.quests.some((q) => !isComplete(q));
  }

  /** Mục tiêu chính hiện tại (chữ cho HUD). */
  mainObjective(): string {
    if (isQuizLevel(this.level.id)) return this.exitSealed ? 'Cùng xoay gương và bật đèn theo thứ tự.' : 'Xong cả hai, cả đội ra cổng';
    if (this.level.id === 'village') return 'Làng Đom Đóm · đi tới cổng Rừng (phía trên) để lên đường';
    if (this.boss?.alive) return this.boss.echo ? `Thắng ${this.boss.displayName}, rồi ra cổng` : `Thanh tẩy ${this.boss.spec.name}, rồi ra cổng`;
    const locked = this.doors.filter((d) => this.grid.get(d.tx, d.ty) === Tile.Door).length;
    if (locked > 0) return `Tìm ${regionKeyName(this.level.regionId)} mở cổng · còn ${locked} cửa · có ${this.partyKeys} chìa`;
    return 'Tìm lối thoát (cổng xanh lá)';
  }

  /** Mục tiêu kế tiếp gần nhất theo đường đi (cho gợi ý mức 2–3): vật nhiệm vụ → chìa → cửa → lối thoát.
   *  `step` = mã bước của đích (id bước nhiệm vụ, hoặc `key` · `door` · `exit` · `mech`), cho màn bản đồ to (S98-02). */
  nextGoal(): { x: number; y: number; label: string; step: string } | null {
    const cands: { tx: number; ty: number; label: string; step: string }[] = [];
    for (const q of this.quests) {
      if (isComplete(q) || this.stageLocked(q)) continue;
      for (const sp of questLogic(q.templateId).pending(q, this.level.spawns, this.questDone)) {
        const e = this.enemies.find((x) => x.spawnId === sp.id);
        if (e && !e.alive) continue;
        cands.push(e ? { tx: Grid.tileOf(e.pos.x), ty: Grid.tileOf(e.pos.y), label: q.name, step: q.id } : { tx: sp.tx, ty: sp.ty, label: q.name, step: q.id });
      }
    }
    for (const k of this.keysOnGround) cands.push({ tx: k.tx, ty: k.ty, label: 'Chìa khóa', step: 'key' });
    for (const g of this.mechGoals()) cands.push({ ...g, step: 'mech' });
    if (this.partyKeys > 0) for (const d of this.doors) if (this.grid.get(d.tx, d.ty) === Tile.Door) cands.push({ tx: d.tx, ty: d.ty, label: 'Cửa khóa', step: 'door' });
    const reach = (c: { tx: number; ty: number }) =>
      Math.min(...[[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => this.flow.distanceAt(c.tx + dx!, c.ty + dy!)));
    let best: (typeof cands)[number] | undefined = cands
      .map((c) => ({ c, d: reach(c) }))
      .filter((x) => Number.isFinite(x.d))
      .sort((a, b) => a.d - b.d)[0]?.c;
    if (!best && !this.boss?.alive) best = this.exits[0] ? { tx: this.exits[0].tx, ty: this.exits[0].ty, label: 'Lối thoát', step: 'exit' } : undefined;
    return best ? { x: best.tx * TILE + TILE / 2, y: best.ty * TILE + TILE / 2, label: best.label, step: best.step } : null;
  }

  get aliveEnemies() {
    return this.enemies.filter((e) => e.alive).length;
  }
}

export function center(s: { tx: number; ty: number }): Vec {
  return { x: s.tx * TILE + TILE / 2, y: s.ty * TILE + TILE / 2 };
}

/** Hai đoạn p→q và a→b cắt nhau (kể cả chạm mút). */
function segCross(p: Vec, q: Vec, a: Vec, b: Vec): boolean {
  const cross = (o: Vec, u: Vec, v: Vec) => (u.x - o.x) * (v.y - o.y) - (u.y - o.y) * (v.x - o.x);
  const d1 = cross(a, b, p);
  const d2 = cross(a, b, q);
  const d3 = cross(p, q, a);
  const d4 = cross(p, q, b);
  if (d1 * d2 > 0 || d3 * d4 > 0) return false;
  return !(d1 === 0 && d2 === 0); // thẳng hàng: coi như không cắt
}

function distToSeg(p: Vec, a: Vec, b: Vec): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  const t = l2 < 1e-9 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  return Math.hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t));
}
