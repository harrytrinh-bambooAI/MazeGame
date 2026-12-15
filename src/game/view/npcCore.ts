// Lõi ngực NPC được cứu ở làng (US-M4X-23 Thợ mỏ Đá, US-M4X-24 Ốc Vít), phần hình thuần (không Phaser → test được).
// Chỉ ĐỌC `spawn.data.core` ('on' | 'off') do sim ghi (src/sim/village.ts › npcCoreLit), không ghi gì → golden không đổi.
// Lõi tĩnh, không nhấp nháy (an toàn cho giảm chuyển động ở mọi chế độ).
import type { Spawn } from '@/sim/level';

/** Số liệu (*) = giả định FE, chỉnh được. */
export const NPC_CORE = {
  /** Lõi tắt (mắc kẹt): xám nguội. */
  offColor: 0x6b6f7a,
  offAlpha: 0.9,
  /** Lõi bật (đã cứu): màu cổng vùng của NPC; thiếu vùng thì cyan. */
  fallbackColor: 0x2de2ff,
  onAlpha: 1,
  /** Quầng sáng quanh lõi bật (tĩnh). */
  glowAlpha: 0.35,
  /** Bán kính lõi / quầng (px thế giới) và độ lệch lên ngực so với tâm ô (*). */
  radius: 4,
  glowRadius: 9,
  chestDy: -14,
} as const;

export interface NpcCoreLook {
  lit: boolean;
  color: number;
  alpha: number;
  /** 0 khi tắt (không quầng). */
  glowAlpha: number;
  /** Luôn false: lõi không nhấp nháy. */
  blink: false;
}

/** '#RRGGBB' → 0xRRGGBB; sai định dạng → null. */
export function hexColor(hex: string | undefined): number | null {
  if (!hex || !/^#[0-9a-fA-F]{6}$/.test(hex)) return null;
  return parseInt(hex.slice(1), 16);
}

/** Hình lõi theo `data.core`; null = NPC không có lõi (không vẽ). */
export function npcCoreLook(spawn: Pick<Spawn, 'data'>, gateColor?: string): NpcCoreLook | null {
  const core = spawn.data?.['core'];
  if (core !== 'on' && core !== 'off') return null;
  if (core === 'off') return { lit: false, color: NPC_CORE.offColor, alpha: NPC_CORE.offAlpha, glowAlpha: 0, blink: false };
  return { lit: true, color: hexColor(gateColor) ?? NPC_CORE.fallbackColor, alpha: NPC_CORE.onAlpha, glowAlpha: NPC_CORE.glowAlpha, blink: false };
}
