// #60 (AC-103G-60-*, spec LANG-BIEN-KHU-103): khu, lối sáng, chỗ đặt nhãn NPC. Phần thuần; toạ độ ô (1 ô = 64).
// Chỉ là hình: không thêm gì vào sim/village.ts nên chỗ đi, chỗ chặn không đổi.

type Rug = readonly [x: number, y: number, w: number, h: number];
export interface Zone {
  sign: string;
  color: number;
  foot: readonly [number, number];
  /** Mảnh thảm; `npcs` = mảnh này cần ai có mặt (mặc định: ai của khu cũng được). */
  rugs: readonly { r: Rug; npcs?: readonly string[] }[];
  npcs: readonly string[];
}

const z = (sign: string, color: number, foot: [number, number], r: Rug, npcs: string[]): Zone => ({ sign: `sign_${sign}`, color, foot, rugs: [{ r }], npcs });

export const ZONES: readonly Zone[] = [
  z('shop', 0xff9a3c, [6, 4], [6, 4, 4, 2], ['bao']),
  z('craft', 0xff5a5a, [20, 4], [17, 4, 4, 2], ['thiet']),
  z('board', 0xf4f1e8, [11, 4], [11, 4, 4, 2], ['hai']),
  z('help', 0x7fe0c2, [6, 13], [6, 13, 4, 2], ['lan']),
  z('bag', 0x8fa8ff, [3, 9], [3, 9, 4, 2], ['bin']),
  z('pet', 0xc08bff, [20, 12], [19, 12, 2, 3], ['pedestal']),
  z('class', 0x3e8bff, [18, 11], [15, 12, 3, 2], ['class_pad']),
  z('forest', 0x9bff3c, [7, 2], [7, 2, 5, 2], ['bear']),
  z('crystal_mine', 0x2de2ff, [19, 8], [19, 6, 5, 4], ['crab', 'da']),
  {
    sign: 'sign_mist_swamp', color: 0xff6fb5, foot: [23, 13], npcs: ['say', 'mien', 'mushroom'],
    rugs: [{ r: [16, 15, 3, 2], npcs: ['say'] }, { r: [22, 13, 4, 4] }],
  },
  z('gear_citadel', 0xd08a4e, [3, 16], [3, 15, 8, 2], ['ocvit', 'knight']),
  z('sun_moon_castle', 0xffd23f, [1, 6], [1, 5, 4, 2], ['guardian']),
];

export interface RugPiece { frame: 'rug_corner' | 'rug_edge' | 'rug_mid'; tx: number; ty: number; angle: 0 | 90 | 180 | 270 }

/** Ghép thảm: góc gốc là trái trên, cạnh gốc là cạnh trên; xoay theo chiều kim đồng hồ. */
export function rugPieces([x, y, w, h]: Rug): RugPiece[] {
  const out: RugPiece[] = [];
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const l = i === 0;
      const r = i === w - 1;
      const t = j === 0;
      const b = j === h - 1;
      const at = { tx: x + i, ty: y + j };
      if ((l || r) && (t || b)) out.push({ frame: 'rug_corner', ...at, angle: t ? (l ? 0 : 90) : r ? 180 : 270 });
      else if (t || b || l || r) out.push({ frame: 'rug_edge', ...at, angle: t ? 0 : r ? 90 : b ? 180 : 270 });
      else out.push({ frame: 'rug_mid', ...at, angle: 0 });
    }
  return out;
}

export interface VPt { x: number; y: number }
const path = (...p: [number, number][]): VPt[] => p.map(([tx, ty]) => ({ x: tx * 64 + 32, y: ty * 64 + 32 }));

/** Lối từ khu xuất phát tới từng cổng. */
export const GATE_PATHS: Readonly<Record<string, readonly VPt[]>> = {
  forest: path([13, 11], [15, 11], [15, 2], [13, 2]),
  crystal_mine: path([13, 11], [15, 11], [15, 10], [24, 10], [24, 8]),
  mist_swamp: path([13, 11], [13, 17], [19, 17]),
  gear_citadel: path([13, 11], [11, 11], [11, 17], [7, 17]),
  sun_moon_castle: path([13, 11], [2, 11], [2, 8]),
};

/** Cổng của mục tiêu hiện tại đã mở chưa → vùng có lối, hoặc null (không vẽ). */
export function pathGate(region: string | null, unlocked: readonly string[]): string | null {
  return region && GATE_PATHS[region] && (region === 'forest' || unlocked.includes(region)) ? region : null;
}

export const pathLength = (p: readonly VPt[]) => p.slice(1).reduce((n, b, i) => n + Math.hypot(b.x - p[i]!.x, b.y - p[i]!.y), 0);

/** Điểm cách đầu lối `d` đơn vị + hướng đoạn; ghi vào `out` (không tạo vật mới mỗi khung). */
export function pointOn(p: readonly VPt[], d: number, out: VPt & { angle: number }) {
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1]!;
    const b = p[i]!;
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    if (d <= len || i === p.length - 1) {
      const t = len ? Math.min(1, d / len) : 0;
      out.x = a.x + (b.x - a.x) * t;
      out.y = a.y + (b.y - a.y) * t;
      out.angle = Math.atan2(b.y - a.y, b.x - a.x);
      return;
    }
    d -= len;
  }
}

export interface Box { x: number; y: number; w: number; h: number }
export type LabelSide = 'above' | 'below' | 'hidden';
const hits = (a: Box, b: Box, pad: number) => a.x - pad < b.x + b.w && a.x + a.w + pad > b.x && a.y - pad < b.y + b.h && a.y + a.h + pad > b.y;

/**
 * AC-103G-60-3: trên đầu nếu trống; bị che thì xuống dưới chân; cả hai che thì ẩn (bé đứng sát thì hiện dưới chân).
 * Về lại trên đầu khi đã trống thêm 12 px để không nhấp nháy.
 */
export function labelSide(prev: LabelSide, above: Box, below: Box, blocks: readonly Box[], near: boolean): LabelSide {
  const free = (b: Box, pad: number) => !blocks.some((q) => hits(b, q, pad));
  if (free(above, prev === 'above' ? 0 : 12)) return 'above';
  if (free(below, 0)) return 'below';
  return near ? 'below' : 'hidden';
}

export const NEAR = 1.6 * 64;
