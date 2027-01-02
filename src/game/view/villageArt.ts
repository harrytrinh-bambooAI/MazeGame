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
  z('class', 0x3e8bff, [18, 12], [15, 12, 3, 2], ['class_pad']),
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

/** Năm lối từ quanh bệ tới năm cổng (LANG-NEN-5-VUNG-103 mục 5.3): không đoạn nào chồng nhau. Chỉ là hình. */
export const GATE_PATHS: Readonly<Record<string, readonly VPt[]>> = {
  forest: path([13, 6], [15, 6], [15, 2], [13, 2]),
  crystal_mine: path([15, 8], [17, 8], [17, 10], [24, 10], [24, 8]),
  mist_swamp: path([14, 10], [14, 17], [19, 17]),
  gear_citadel: path([12, 10], [12, 17], [7, 17]),
  sun_moon_castle: path([11, 7], [2, 7], [2, 8]),
};

export type LaneState = 'hot' | 'open' | 'off';
/** Vùng đã mở = đúng điều kiện cổng đang dùng. */
export const regionOpen = (region: string, unlocked: readonly string[]) => region === 'forest' || unlocked.includes(region);
export const laneState = (region: string, hot: string | null, unlocked: readonly string[]): LaneState => (region === hot ? 'hot' : regionOpen(region, unlocked) ? 'open' : 'off');
/** Thứ tự vẽ: khoá, thường, đích vẽ sau cùng (nằm trên). */
export const laneOrder = (hot: string | null, unlocked: readonly string[]): string[] => {
  const rank = { off: 0, open: 1, hot: 2 } as const;
  return Object.keys(GATE_PATHS).sort((a, b) => rank[laneState(a, hot, unlocked)] - rank[laneState(b, hot, unlocked)]);
};

// ---------- Sàn 5 vùng (mức A, mục 5.2) ----------
export interface RegionFloor {
  /** Phần lõi: x, y, rộng, cao (ô). */
  core: readonly Rug[];
  floor: readonly number[];
  edge: readonly number[];
}
export const REGION_FLOORS: Readonly<Record<string, RegionFloor>> = {
  forest: { core: [[7, 1, 11, 3]], floor: [0, 1, 2, 3], edge: [1, 2, 3, 6, 9] },
  crystal_mine: { core: [[19, 6, 7, 5]], floor: [0, 1, 2, 3], edge: [2, 3, 4, 6, 12] },
  mist_swamp: { core: [[16, 15, 10, 3], [22, 13, 4, 2]], floor: [0, 1, 2, 3], edge: [4, 6, 12, 14] },
  gear_citadel: { core: [[1, 15, 11, 3]], floor: [0, 1], edge: [8, 9, 12] },
  sun_moon_castle: { core: [[1, 4, 4, 6]], floor: [0, 1, 2, 3], edge: [1, 3, 8, 9, 12] },
};

/** Ô (tx, ty) thuộc vùng nào: `m` = tổng các đỉnh chạm lõi (1 trái trên, 2 phải trên, 4 phải dưới, 8 trái dưới); 15 = ô đầy. */
export function regionCell(tx: number, ty: number): { region: string; m: number } | null {
  for (const [region, f] of Object.entries(REGION_FLOORS)) {
    const at = (vx: number, vy: number) => f.core.some(([x, y, w, h]) => vx >= x && vx <= x + w && vy >= y && vy <= y + h);
    const m = (at(tx, ty) ? 1 : 0) | (at(tx + 1, ty) ? 2 : 0) | (at(tx + 1, ty + 1) ? 4 : 0) | (at(tx, ty + 1) ? 8 : 0);
    if (m) return { region, m };
  }
  return null;
}

/** Tint ô sàn theo kiểu bản đồ (mục 5.1): mức xám nhân đều ba kênh; viền, lối, bệ không tint. */
export function floorTint(tileGroup: string, region: string): number {
  const i = Object.keys(REGION_FLOORS).indexOf(region);
  const k = tileGroup.startsWith('tiles_neon') ? [0.56, 0.7, 0.55, 0.46, 0.85][i]! : tileGroup.startsWith('tiles_treebase') ? [0.8, 0.95, 0.75, 0.72, 1][i]! : [1, 1, 0.95, 1, 1][i]!;
  const v = Math.round(255 * k);
  return (v << 16) | (v << 8) | v;
}

/** 12 đồ cố định (mục 5.3): vùng, tâm theo ô, số hình. */
export const FIXED_DECOS: readonly (readonly [string, number, number, number])[] = [
  ['forest', 17.5, 1.6, 1], ['forest', 16.4, 3.3, 0], ['forest', 12, 1.5, 5],
  ['crystal_mine', 25.4, 6.5, 0],
  ['mist_swamp', 25.4, 17.4, 1], ['mist_swamp', 19.6, 15.6, 0], ['mist_swamp', 21.4, 15.6, 1],
  ['gear_citadel', 1.6, 17.3, 0], ['gear_citadel', 11.3, 16.4, 4], ['gear_citadel', 1.5, 15.4, 5],
  ['sun_moon_castle', 1.5, 4.4, 0], ['sun_moon_castle', 1.5, 9.5, 0], // cờ như phía trên cổng, thay cột trắng trông như hình tạm (K-260101-460)
];
/** Đồ rải không vẽ ở Làng: ngũ giác vàng (4) và quả cầu tím (5) của Lâu Đài, không tác dụng, bé dễ tưởng là đồ nhặt được (K-260101-460, 464). */
export const HIDDEN_DECOS: ReadonlySet<string> = new Set(['sun_moon_castle_deco_4', 'sun_moon_castle_deco_5']);

const laneCells = new Set<string>();
for (const p of Object.values(GATE_PATHS))
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1]!, b = p[i]!;
    const n = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)) / 64;
    for (let k = 0; k <= n; k++) laneCells.add(`${Math.floor((a.x + ((b.x - a.x) * k) / n) / 64)},${Math.floor((a.y + ((b.y - a.y) * k) / n) / 64)}`);
  }
/** Ô nằm trong thảm (cả khi NPC của khu chưa có mặt) hoặc trên lối: không rải đồ. */
export const decoBlocked = (tx: number, ty: number) =>
  laneCells.has(`${tx},${ty}`) || ZONES.some((z) => z.rugs.some(({ r: [x, y, w, h] }) => tx >= x && tx < x + w && ty >= y && ty < y + h));

/** Màu cổng ĐANG MỞ khi màu vùng quá gần sàn kiểu Gốc (cửa dưới 3:1): pha trắng 40 % (Đầm), 30 % (Thành Cổ). Cổng khoá, lối, biển, nhãn giữ màu vùng. */
export const GATE_OPEN_TINT: Readonly<Record<string, number>> = { mist_swamp: 0xffa9d3, gear_citadel: 0xdead83 };

// ---------- Bệ biểu tượng giữa làng ----------
/** Tâm bệ (điểm sân) = tâm ô tháp (13, 8); bệ 192 × 192. */
export const PLAZA = { x: 13 * 64 + 32, y: 8 * 64 + 32, size: 192 } as const;
/** Độ lệch dọc thường của khung nhìn; lúc vào Làng lệch thêm để hàng nút trên không che biểu tượng (K-373 S1). */
export const CAM_Y = 30;
export const villageCamY = (heroY: number) => Math.max(CAM_Y, heroY - PLAZA.y - 96);
/** Bé đã đi xa bệ: khung nhìn về thường và giữ tới khi ra khỏi Làng. */
export const leftPlaza = (x: number, y: number) => Math.abs(x - PLAZA.x) > 320 || Math.abs(y - PLAZA.y) > 320;
/** Bé ở ô liền cạnh bệ (không tính ô chéo góc). */
export const nearPlaza = (x: number, y: number) => {
  const tx = Math.floor(x / 64), ty = Math.floor(y / 64);
  return (tx >= 12 && tx <= 14 && (ty === 6 || ty === 10)) || (ty >= 7 && ty <= 9 && (tx === 11 || tx === 15));
};
export const onPlaza = (x: number, y: number) => Math.abs(x - PLAZA.x) <= PLAZA.size / 2 && Math.abs(y - PLAZA.y) <= PLAZA.size / 2;
/** Chạm nhanh (không phải kéo cần ảo): giữ ≤ 0,4 s, xê dịch < 12 px. */
export const isTap = (ms: number, dist: number) => ms <= 400 && dist < 12;

/** Cổng của mục tiêu hiện tại đã mở chưa → vùng có lối, hoặc null (không vẽ). */
export function pathGate(region: string | null, unlocked: readonly string[]): string | null {
  return region && GATE_PATHS[region] && regionOpen(region, unlocked) ? region : null;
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
