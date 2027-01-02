// Khung cỗ máy 0.9.1 (US-091-1..4): kiểu dùng chung. Sim chỉ nhận SỐ ĐÃ TÍNH (luật cây / ⭐ nằm ở domain, US-091-7/9).
// Kiểu tạm theo thẻ B-314 (Charlie, dữ liệu Lối): `EngineLane` = { kind, params } cho từng chỗ; khi có engines.json chỉ cần đổ số vào đây.
import type { CombatDef, SkillDef } from '@/content';
import type { BossBase } from '../boss/base';
import type { Enemy } from '../enemy';
import type { Hero } from '../hero';
import type { World } from '../world';

/** Tham số một tầng của Lối (đơn vị `range`/`radius`: ô lưới). Thiếu = không có tính chất đó. */
export interface LaneParams {
  /** LAN: số lần nhảy tối đa (thiếu/0 = không lan). */
  jumps?: number;
  /** LAN: hệ số sát thương mỗi nhảy; nhảy k = nhảy k−1 × growMul × (1 − decay). */
  growMul?: number;
  decay?: number;
  /** LAN: tầm tìm quái kế (ô). */
  range?: number;
  /** CHUỖI (K-251229-354): `threshold` = số lần bé tự tung chiêu cho một lần kích (`onCast`); vắng = 1. */
  /** TÍCH: số lớp để nổ; trần lớp (thiếu = không trần); bán kính nổ (ô); sát thương nổ = đòn kích × burstMul. */
  threshold?: number;
  cap?: number;
  radius?: number;
  /** CHUỖI (K-251229-354): `burstMul` = hệ số sát thương (`damageMul`) của chiêu kích qua chuỗi; vắng = 1. */
  burstMul?: number;
  /** CHUỖI (PD-699): thay `burstMul` khi có Giáp (chỉ khi `t4Live`) và boss đã thức. */
  bossBurstMul?: number;
  /** TÍCH kiểu Khiên Dày Lên: > 0 = lớp chồng lên BÉ mỗi lần bé chặn đòn (không chồng lên quái); nổ quanh bé, sát thương = công của bé × burstMul. */
  onBlock?: number;
  /** CHUỖI (US-092-2): > 0 = bé TUNG chiêu thì xếp hàng kích chiêu kế (ô K → L → SPACE, bỏ ô nguồn) của chính bé. */
  onCast?: number;
  /** CHUỖI (US-092-2): > 0 = bé HẠ quái thì xếp hàng kích chiêu (ô K → L → SPACE) nhắm quái kề gần nhất trong `range` ô (khoảng cách, uid). */
  onKill?: number;
}

/** Gốc cửa sổ giây của cỗ máy: trần kích hoạt (`ENGINE_CAP.perSecond`) và trần Giáp dùng cùng thước (PD-676). */
export const TICKS_PER_SECOND = 60;

/** Cộng thêm theo ⭐ (`mastery.perStar`): chỉ cộng vào khoá ĐÃ có trong tham số; không đổi sát thương đòn đơn. */
export type PerStar = Partial<Record<keyof LaneParams, number>>;

/** Mục tiêu của cỗ máy: quái, hoặc boss (uid −1) khi có Giáp (S97-19 C4). */
export type Target = Enemy | BossBase;

export interface EngineLane {
  kind: string;
  params: LaneParams;
}

export interface EnginesOptions {
  /** Lối theo chỗ (chỉ số = chỗ); `null`/vắng = bé không có Lối. Khung bật mà mảng rỗng = không đổi một bit. */
  lanes?: (EngineLane | null)[];
  /** Giáp Cỗ Máy (S97-19): `combat.engineArmor`, chỉ gắn khi `talents.t4Live`; vắng = không Giáp. */
  armor?: CombatDef['engineArmor'];
}

/** Một kích hoạt xếp hàng. `depth` tăng mỗi lần chéo sang động cơ khác; > ENGINE_CAP.maxDepth thì bỏ. */
export interface Activation {
  seat: number;
  kind: string;
  /** Quái mục tiêu / quái gốc; `x`,`y` = điểm xuất phát (quái gốc có thể đã chết). */
  uid: number;
  x: number;
  y: number;
  depth: number;
  power: number;
  /** LAN: quái đã trúng trong chuỗi + số nhảy còn lại. */
  hit?: number[];
  left?: number;
  /** CHUỖI: ô chiêu nguồn (tung chiêu); vắng = nguồn là hạ quái. */
  key?: 'K' | 'L' | 'SPACE';
}

export interface EngineHooks {
  onHit?(en: EngineCtx, w: World, e: Target, seat: number, dmg: number, killed: boolean, lane: EngineLane): void;
  onKill?(en: EngineCtx, w: World, e: Target): void;
  /** Bé chặn một đòn (heroBlock, đầy hoặc một phần). */
  onBlock?(en: EngineCtx, w: World, h: Hero, lane: EngineLane): void;
  /** Bé vừa thả chiêu `skill` (đường tung chiêu thường, sau `castMs`). */
  onCast?(en: EngineCtx, w: World, h: Hero, skill: SkillDef, lane: EngineLane): void;
  /** Chạy MỘT kích hoạt đã tới lượt (qua trần hàng đợi). */
  run?(en: EngineCtx, w: World, act: Activation, lane: EngineLane | null): void;
}

/** Phần Engines mà hook được dùng. */
export interface EngineCtx {
  enqueue(act: Activation, from?: Activation): boolean;
  query(w: World, x: number, y: number, rangePx: number): Target[];
  damage(w: World, e: Target, dmg: number, seat: number, from: { x: number; y: number }): void;
  stacks: Map<number, number[]>;
  /** Lớp khiên theo chỗ (Khiên Dày Lên, chồng lên bé). */
  layers: number[];
  stats: { processed: number; dropped: number; cells: number; bursts: number };
}
