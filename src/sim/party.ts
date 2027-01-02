// Luật đội nhiều anh hùng (Docs/platform/MULTIPLAYER.md §A). Số liệu luật ngã/cứu/Giúp/taunt giờ nằm trong `combat.json` (`partyScale`,
// đọc qua `World.scale`); các hằng dưới đây chỉ là BẢN SAO hàng n = 1/2/3 hiện tại cho test và bot (test nội dung kiểm khớp với dữ liệu).
import type { CombatDef } from '@/content/schemas';
import { TILE } from './grid';
import type { HeroInput } from './types';

export type PartyScaleRow = CombatDef['partyScale']['1'];

/** Hàng `partyScale` cho n người (1..6). Thiếu hàng (4–6 là tuỳ chọn trong dữ liệu) → ném lỗi, không mượn hàng khác. */
export function partyScaleRow(combat: CombatDef, n: number): PartyScaleRow {
  const k = Math.max(1, Math.round(n));
  const row = combat.partyScale[String(k) as keyof CombatDef['partyScale']];
  if (!row) throw new Error(`combat.partyScale thiếu hàng "${k}"`);
  return row;
}

/** Hệ số máu quái thường của đội n bé (`liveRules.partyCreepMul`, chỉ số 0 = 2 bé). Đội trên 3 thiếu số → ném lỗi (nhân 1 sẽ là máu gấp 3). */
export function partyCreepMul(combat: CombatDef, n: number): number {
  if (n < 2) return 1;
  const v = combat.liveRules.partyCreepMul[n - 2];
  if (v === undefined && n > MAX_PARTY) throw new Error(`combat.liveRules.partyCreepMul thiếu số cho đội ${n} bé`);
  return v ?? 1;
}

const scaleVer = new WeakMap<object, string>();
/**
 * Phiên bản bảng `partyScale` cho nhật ký/telemetry: băm FNV-1a 32 bit của bảng (đổi số nào cũng đổi phiên bản, không cần ai nhớ tăng tay).
 * Dạng `ps-xxxxxxxx`.
 */
export function partyScaleVersion(combat: CombatDef): string {
  const t = combat.partyScale;
  let v = scaleVer.get(t);
  if (!v) {
    const s = JSON.stringify(t);
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    v = `ps-${(h >>> 0).toString(16).padStart(8, '0')}`;
    scaleVer.set(t, v);
  }
  return v;
}

/** Số chỗ tối đa trong đội (mọi ván chiến đấu; làng khi cờ `party6` tắt). */
export const MAX_PARTY = 3;
/** 0.9.2b (US-092-11, PD-521): làng chung của tổ 6 bé khi cờ `party6` bật. Ván chiến đấu vẫn `MAX_PARTY` trừ khi `WorldOptions.partyCap` mở (TECH-101). */
export const MAX_VILLAGE_PARTY = 6;

/** Bạn ngã chờ cứu bấy lâu (ms); hết giờ tự dậy ở dấu an toàn gần nhất, KHÔNG đặt lại quái/boss. */
export const REVIVE_WINDOW_MS = 12000;
/** Người cứu đứng sát (tâm–tâm) và giữ nút bấy lâu thì bạn dậy. */
export const REVIVE_RANGE = 1.5 * TILE;
export const REVIVE_CHANNEL_MS = 1500;
/** Dậy nhờ bạn cứu: 40% máu; tự dậy ở dấu an toàn: 50% máu; cả hai có 2 s bất tử. */
export const REVIVE_HP_PCT = 0.4;
export const TIMEOUT_HP_PCT = 0.5;
export const REVIVE_IFRAMES_MS = 2000;

/** Nút Giúp (§B): tầm 5 ô, hồi chiêu 8 s mỗi người cho. */
export const HELP_RANGE = 5 * TILE;
export const HELP_COOLDOWN_MS = 8000;

/** Mục tiêu của quái "dính" 2 s để khỏi nhảy qua lại giữa các bé. */
export const TARGET_STICKY_MS = 2000;
/** Hộ vệ cầm khiên / Khiên Sao bật: quái thấy gần hơn bấy nhiêu lần (taunt mềm, chỉ khi n ≥ 2). */
export const TAUNT_MUL = 1.5;
/** Nhìn bị tường chắn (không có đường thẳng) thì coi xa hơn bấy nhiêu lần khi chọn mục tiêu. */
export const NO_LOS_PENALTY = 1.5;

/** Quái hạ ở đâu thì bé còn sống trong bán kính này được ghi công / nhận EXP. */
export const CREDIT_RADIUS = 14 * TILE;

/**
 * Gom input theo chỗ khi các gói tới KHÔNG theo thứ tự (cùng tick, khác thời điểm tới): sắp theo `seat`, chỗ thiếu = `fallback`.
 * Kết quả luôn theo thứ tự chỗ → `World.step` cho cùng kết quả bất kể thứ tự tới.
 */
export function assembleInputs(n: number, items: readonly { seat: number; input: HeroInput }[], fallback: HeroInput): HeroInput[] {
  const out: HeroInput[] = Array.from({ length: n }, () => fallback);
  // Cùng một chỗ gửi nhiều gói trong một tick: giữ gói tới SAU CÙNG theo thứ tự `items` (host quyết định thứ tự này).
  for (const it of items) if (it.seat >= 0 && it.seat < n) out[it.seat] = it.input;
  return out;
}
