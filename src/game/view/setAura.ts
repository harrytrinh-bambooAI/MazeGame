// US-M4X-27 · AC-M4X-27-2 (PD-427): VFX bộ trang bị chồng lớp theo mốc — 2 món viền sáng, 4 thêm vòng chân, 6 thêm hào quang.
// Thuần (không Phaser): chọn bộ đang mạnh nhất, ra danh sách lớp + thông số từng khung; HeroView chỉ việc vẽ.
// Rơi mốc (6→5, 4→3, 2→1) → lớp tương ứng tắt ngay lần đồng bộ trang bị kế tiếp, cùng lúc dải đỏ SetWarning hiện.
import type { SetStatus } from '@/domain/items/equipment';

export type AuraLayer = 'rim' | 'ring' | 'halo';
/** Hình hào quang 6 món theo bộ (M4-DESIGN-NOTES X-27): vòm khiên lục giác / lốc gió / chòm sao. */
export type HaloKind = 'hex_shield' | 'whirlwind' | 'constellation';

export interface SetAura {
  setId: string;
  /** Mốc cao nhất đang bật (2 / 4 / 6). */
  tier: 2 | 4 | 6;
  layers: AuraLayer[];
  color: number;
  halo: HaloKind;
}

/** Năng lượng bộ: vàng #FFD23F (Vệ Binh, Tinh Tú), lime #9BFF3C (Lữ Khách). Bộ khác dùng vàng. */
export const SET_GOLD = 0xffd23f;
export const SET_LIME = 0x9bff3c;
const COLOR: Record<string, number> = { dawn_guard: SET_GOLD, starlight: SET_GOLD, wind_traveler: SET_LIME };
const HALO: Record<string, HaloKind> = { dawn_guard: 'hex_shield', wind_traveler: 'whirlwind', starlight: 'constellation' };

/** Lớp theo mốc: chồng dần, không thay thế. */
export function auraLayers(tier: number): AuraLayer[] {
  if (tier >= 6) return ['rim', 'ring', 'halo'];
  if (tier >= 4) return ['rim', 'ring'];
  if (tier >= 2) return ['rim'];
  return [];
}

/** Bộ có mốc cao nhất (hòa → nhiều món hơn → id nhỏ hơn để ổn định). Không bộ nào đạt 2 món → null. */
export function setAura(sets: readonly SetStatus[]): SetAura | null {
  let best: SetStatus | null = null;
  let bestTier = 0;
  for (const s of sets) {
    const tier = Math.max(0, ...s.active);
    if (tier < 2) continue;
    if (!best || tier > bestTier || (tier === bestTier && (s.pieces > best.pieces || (s.pieces === best.pieces && s.setId < best.setId)))) {
      best = s;
      bestTier = tier;
    }
  }
  if (!best) return null;
  const tier = (bestTier >= 6 ? 6 : bestTier >= 4 ? 4 : 2) as SetAura['tier'];
  return { setId: best.setId, tier, layers: auraLayers(tier), color: COLOR[best.setId] ?? SET_GOLD, halo: HALO[best.setId] ?? 'hex_shield' };
}

export interface AuraFrame {
  rim?: { alpha: number; width: number };
  ring?: { radius: number; alpha: number };
  halo?: { kind: HaloKind; radius: number; alpha: number; rot: number };
}

/** Thông số một khung vẽ. Giảm chuyển động → đứng yên (không nhịp, không xoay). */
export function auraFrame(aura: SetAura | null, now: number, reduceMotion: boolean): AuraFrame {
  if (!aura) return {};
  const beat = reduceMotion ? 0 : Math.sin(now / 260);
  const out: AuraFrame = {};
  if (aura.layers.includes('rim')) out.rim = { alpha: 0.55 + 0.15 * beat, width: 3 };
  if (aura.layers.includes('ring')) out.ring = { radius: 24 + 2 * beat, alpha: 0.5 + 0.1 * beat };
  if (aura.layers.includes('halo')) out.halo = { kind: aura.halo, radius: 40, alpha: 0.35 + 0.1 * beat, rot: reduceMotion ? 0 : (now / 1600) % (Math.PI * 2) };
  return out;
}

/** Khóa so sánh để chỉ vẽ lại khi bộ/mốc đổi (dùng cho ảnh tĩnh khi giảm chuyển động). */
export const auraKey = (a: SetAura | null) => (a ? `${a.setId}:${a.tier}` : '-');
