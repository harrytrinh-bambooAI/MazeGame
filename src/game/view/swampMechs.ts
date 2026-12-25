// S3-c · Đầm Lầy Sương phần hình (chỉ ĐỌC sim): cần gạt van đỏ ↔ lime + cửa van (US-M4SWAMP-07), báo "dấu giả" (SWAMP-21),
// thanh máu xe hộ tống (SWAMP-19), chấm tiến độ mạng đèn mở cầu ánh sáng (SWAMP-04/22). Logic thuần ở đây; view chỉ vẽ.
import type { Spawn } from '@/sim/level';
import { MIST_ID, type MistInstance } from '@/sim/mechanisms/mist';
import { valveLight, type Valve } from '@/sim/mechanisms/valve';
import type { World } from '@/sim/world';

export const VALVE_RED = 0xff4d4d;
export const VALVE_LIME = 0x9bff3c;
/** Vòng lóe khi gạt (ms). Giảm chuyển động: không lóe, màu đổi tức thì. */
export const VALVE_FLASH_MS = 300;

export type GateLook = 'closed' | 'closing' | 'open';

export interface ValveLook {
  light: 'red' | 'lime';
  color: number;
  /** Núm cần: lên = mở, xuống = đóng (không chỉ dựa vào màu). */
  knob: 'up' | 'down';
  gate: GateLook;
}

/** Hình cần + cửa van theo trạng thái sim. Màu luôn đổi tức thì (cả khi không giảm chuyển động); chỉ vòng lóe là chuyển động. */
export function valveLook(v: Pick<Valve, 'open' | 'pendingClose'>): ValveLook {
  const light = valveLight(v);
  return {
    light,
    color: light === 'lime' ? VALVE_LIME : VALVE_RED,
    knob: v.open ? 'up' : 'down',
    gate: v.open ? 'open' : v.pendingClose ? 'closing' : 'closed',
  };
}

/** Độ đậm vòng lóe quanh cần sau khi gạt (`since` ms). Giảm chuyển động → 0. */
export function valveFlash(since: number, reduce: boolean): number {
  if (reduce || since < 0 || since >= VALVE_FLASH_MS) return 0;
  return 1 - since / VALVE_FLASH_MS;
}

/** Cửa "đang chờ đóng" (còn người trong ô): viền nhấp nháy; giảm chuyển động → nửa đậm đứng yên. */
export function closingAlpha(now: number, reduce: boolean): number {
  return reduce ? 0.5 : 0.35 + 0.3 * (0.5 + 0.5 * Math.sin(now / 160));
}

/** Lời báo khi E vào dấu giả (sự kiện `hint fake_clue`): icon trước, chữ ngắn; `speak` = câu đọc to (không icon). */
export const FAKE_CLUE = { text: '🐾❌ Dấu giả! Tìm dấu khác.', speak: 'Dấu giả! Tìm dấu khác.' } as const;

export const CART_BAR = { w: 48, h: 6, dy: -30 } as const;

/** Thanh máu xe hộ tống: null khi xe bất tử (xe cốt truyện, không có maxHp). Màu lime > 50 %, vàng > 25 %, đỏ còn lại. */
export function cartBar(cart: { hp?: number; maxHp?: number } | null | undefined): { ratio: number; color: number } | null {
  if (!cart || cart.hp === undefined || !cart.maxHp) return null;
  const ratio = Math.max(0, Math.min(1, cart.hp / cart.maxHp));
  return { ratio, color: ratio > 0.5 ? VALVE_LIME : ratio > 0.25 ? 0xffd23f : VALVE_RED };
}

/** Đèn của mạng đã bật chưa — đọc như sim (`bridge.ts` lampOn): đèn trụ nhiệm vụ = questDone; đèn xua sương = mist.lit. */
export function lampLit(world: World, s: Spawn): boolean {
  if (s.kind === 'light') return world.questDone.has(s.id);
  const mist = world.mechs.find((m) => m.id === MIST_ID)?.inst as MistInstance | undefined;
  return !!mist?.lit.has(s.id);
}

/** Chấm tiến độ trên ô cầu ánh sáng: n/N đèn đã bật (mỗi đèn một chấm, sáng = đã bật). */
export function lampNetDots(world: World, lamps: readonly Spawn[]): { on: number; total: number; lit: boolean[] } {
  const lit = lamps.map((l) => lampLit(world, l));
  return { on: lit.filter(Boolean).length, total: lamps.length, lit };
}
