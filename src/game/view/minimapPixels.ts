// US-MAZE-05: điểm ảnh bản đồ nhỏ/lớn tính từ sương mù (thuần, không Phaser) — chỉ ô đã khám phá có màu.
import { Tile } from '@/sim/grid';

export type Rgb = readonly [number, number, number];

export const MAP_COLORS = {
  wall: [70, 110, 80] as Rgb,
  door: [255, 122, 26] as Rgb,
  floor: [22, 36, 26] as Rgb,
  safe: [45, 226, 255] as Rgb,
  exit: [155, 255, 60] as Rgb,
  quest: [255, 210, 63] as Rgb,
};
/** Sàn đã nhớ nhưng đang không thấy: mờ hơn một chút. */
export const MAP_MEMORY_ALPHA = 200;

export interface MapFog {
  readonly explored: ArrayLike<number>;
  readonly visible: ArrayLike<number>;
}

/** Ô đặc biệt (chỉ số ô → màu). Thứ tự ghi đè: an toàn < lối thoát < mục tiêu nhiệm vụ. */
export function mapSpecials(w: number, safes: { tx: number; ty: number }[], exits: { tx: number; ty: number }[], questTiles: { tx: number; ty: number }[]): Map<number, Rgb> {
  const m = new Map<number, Rgb>();
  for (const s of safes) m.set(s.ty * w + s.tx, MAP_COLORS.safe);
  for (const s of exits) m.set(s.ty * w + s.tx, MAP_COLORS.exit);
  for (const s of questTiles) m.set(s.ty * w + s.tx, MAP_COLORS.quest);
  return m;
}

/** Ghi RGBA (1 điểm ảnh = 1 ô) vào `out`; ô chưa khám phá alpha 0. Trả số ô có màu. */
export function paintMapPixels(out: Uint8ClampedArray, tiles: ArrayLike<number>, fog: MapFog, special: ReadonlyMap<number, Rgb>): number {
  let drawn = 0;
  for (let i = 0; i < fog.explored.length; i++) {
    const o = i * 4;
    if (!fog.explored[i]) {
      out[o + 3] = 0;
      continue;
    }
    const t = tiles[i]!;
    const c = special.get(i) ?? (t === Tile.Wall ? MAP_COLORS.wall : t === Tile.Door ? MAP_COLORS.door : MAP_COLORS.floor);
    out[o] = c[0];
    out[o + 1] = c[1];
    out[o + 2] = c[2];
    out[o + 3] = fog.visible[i] || t !== Tile.Floor ? 255 : MAP_MEMORY_ALPHA;
    drawn++;
  }
  return drawn;
}
