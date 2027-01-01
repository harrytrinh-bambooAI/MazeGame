// S98-03: số đo màn bản đồ to theo cỡ màn (MAP-FULL-098 mục 3, mock của Heather). Thuần, không DOM.

export type MapTierId = 'sm' | 'mid' | 'pad' | 'pc';

export interface MapTier {
  id: MapTierId;
  /** Lề và khe. */
  gap: number;
  /** Cột bên hẹp nhất: bản đồ không được lấn quá. */
  side: number;
  /** Cạnh nút (✕, ◀ ▶, hàng nút Dừng). */
  btn: number;
}

const TIERS: Record<MapTierId, MapTier> = {
  sm: { id: 'sm', gap: 6, side: 160, btn: 44 },
  mid: { id: 'mid', gap: 8, side: 186, btn: 44 },
  pad: { id: 'pad', gap: 12, side: 258, btn: 52 },
  pc: { id: 'pc', gap: 16, side: 396, btn: 64 },
};

export function mapTier(w: number, h: number): MapTier {
  return TIERS[w >= 1800 && h >= 900 ? 'pc' : w >= 1200 && h >= 600 ? 'pad' : w >= 800 ? 'mid' : 'sm'];
}

/** Viền khung bản đồ (3 px mỗi bên). */
export const MAP_FRAME = 6;

/**
 * Cạnh một ô (px). `w`, `h` = vùng trong lề và tai thỏ. Điện thoại có mật độ ≥ 2 được dùng nửa px (AC-098M-2-2).
 * `bar` = có hàng nút Dừng ở trên.
 */
export function mapCell(o: { w: number; h: number; gw: number; gh: number; dpr: number; tier: MapTier; bar?: boolean }): number {
  const { tier } = o;
  const availW = o.w - 2 * tier.gap - 2 * tier.side - MAP_FRAME;
  const availH = o.h - (o.bar ? tier.btn + tier.gap : 0) - MAP_FRAME;
  const step = o.dpr >= 2 && (tier.id === 'sm' || tier.id === 'mid') ? 0.5 : 1;
  return Math.max(2, Math.floor(Math.min(availW / o.gw, availH / o.gh) / step) * step);
}
