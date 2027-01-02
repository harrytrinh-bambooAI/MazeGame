// US-102 «Giữ Cổng»: map vẽ tay (một bố cục cho mọi vùng) và bảng đợt quái. Dựng bằng mã như village.ts vì chữ ASCII
// không tả được cổng, cửa quái, ô vai. Luật trong ván (đi đường, đợt, máu cổng) ở thẻ sau; ở đây chỉ là dữ liệu.
//
//   cửa → ═══╗
//            ║      [⚔️]
//            ╚═══[🛡]═══ CỔNG
//                   [➕]
import type { Content, HoldDef } from '@/content';
import { holdModeOf, type HoldMode } from '@/domain/race';
import { Grid, Tile } from './grid';
import { LAMP_LAYOUT } from './holdLampMap';
import type { LevelDef } from './level';

export const HOLD_PREFIX = 'hold:';

export interface Cell {
  tx: number;
  ty: number;
}
/** Hình chữ nhật theo ô, gồm cả hai mép. */
type Rect = readonly [x0: number, y0: number, x1: number, y1: number];

function cells([x0, y0, x1, y1]: Rect): Cell[] {
  const out: Cell[] = [];
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) out.push({ tx, ty });
  return out;
}

/** Đường quái đi, rộng 3 ô: ngang trên → xuống → ngang dưới tới sát cổng. */
const ROAD: readonly Rect[] = [[1, 2, 8, 4], [6, 2, 8, 9], [6, 7, 17, 9]];
/** Sân trước cổng. */
const YARD: Rect = [12, 3, 18, 12];

/** Bố cục một trò giữ. `gate` = vật phải giữ (cổng hoặc Đèn). */
export interface HoldLayoutDef {
  w: number;
  h: number;
  /** Mọi ô nền (đường và sân). */
  floor: Cell[];
  road: Cell[];
  /** Cửa quái; cửa 0 = A, cửa 1 = B. */
  doors: Cell[][];
  gate: Cell[];
  /** Điểm quái quay mặt vào (toạ độ ô, được lẻ). */
  face: Cell;
  stands: Cell[];
  /** Chỗ quái bắn xa đứng, cùng số thứ tự với `stands`. */
  ranged: Cell[];
  /** Ô đứng trong quãng chuẩn bị để được tính (ô vai, hoặc vòng sáng). */
  zones: Record<string, Cell[]>;
  safe: Cell;
}

const GATE = cells([18, 6, 18, 9]);
/** 6 chỗ quái đứng đánh cổng, mỗi chỗ kề cạnh một ô cổng; cũng là đích dẫn đường. */
const STANDS: Cell[] = [...cells([17, 6, 17, 9]), { tx: 18, ty: 5 }, { tx: 18, ty: 10 }];

export const HOLD_LAYOUT = {
  w: 20,
  h: 15,
  floor: [...ROAD, YARD].flatMap(cells),
  road: ROAD.flatMap(cells),
  /** Nhiều cửa được (Giữ Đèn dùng hai). */
  doors: [cells([1, 2, 1, 4])],
  /** Ô đặc. */
  gate: GATE,
  face: GATE[2]!,
  stands: STANDS,
  /** Quái bắn xa giữ chỗ nhưng đứng lùi 2 ô (AC-102-3-7). */
  ranged: STANDS.map((c) => (c.tx === GATE[0]!.tx ? { tx: c.tx, ty: c.ty < GATE[0]!.ty ? c.ty - 2 : c.ty + 2 } : { tx: c.tx - 2, ty: c.ty })),
  /** Vùng đứng của từng vai (hình bất kỳ = danh sách ô). */
  zones: { shield: cells([13, 7, 14, 8]), sword: cells([14, 4, 15, 5]), plus: cells([14, 10, 15, 11]) },
  /** Bé vào ván và đứng dậy ở đây, cạnh cổng. */
  safe: { tx: 16, ty: 11 } as Cell,
} satisfies HoldLayoutDef;

const LAYOUTS: Partial<Record<HoldMode, HoldLayoutDef>> = { gate: HOLD_LAYOUT, lamp: LAMP_LAYOUT };

export function holdLayoutOf(levelId: string): HoldLayoutDef {
  const layout = LAYOUTS[holdModeOf(levelId)];
  if (!layout) throw new Error(`Màn không tồn tại: ${levelId}`);
  return layout;
}

/** Số của trò: Giữ Cổng đọc thẳng `hold.json`; Giữ Đèn đè bằng khoá `lamp`. */
export const holdNumbers = (content: Content, mode: HoldMode = 'gate'): HoldDef => (mode === 'lamp' ? { ...content.hold, ...content.hold.lamp } : content.hold);

/** Cửa ra (chỉ số trong `doors`) của nhóm `group` trong đợt `wave`; boss là `wave` sau đợt cuối, nhóm 0. */
export function holdDoor(numbers: HoldDef, kids: number, wave: number, group: number, doors: number): number {
  const side = numbers.sides?.[kids === 1 ? 'solo' : 'team'][wave];
  // Có bảng phía (Giữ Đèn): chuỗi 'A' / 'B' xoay vòng theo nhóm, A = cửa 0. Không có: các cửa xoay vòng.
  return side ? (side[group % side.length] === 'A' ? 0 : 1) : group % doors;
}

export function holdLevel(id: string, regionId: string, level: number): LevelDef {
  const L = holdLayoutOf(id);
  const grid = new Grid(L.w, L.h, new Array<number>(L.w * L.h).fill(Tile.Wall));
  for (const c of L.floor) grid.set(c.tx, c.ty, Tile.Floor);
  for (const c of L.gate) grid.set(c.tx, c.ty, Tile.Gate);
  const { tx, ty } = L.safe;
  // Không đặt spawn `safe` ở đây: trạm an toàn hồi đầy máu, còn bé dậy cạnh cổng chỉ được 50 % (AC-102-5-7).
  return { id, regionId, level, grid, spawns: [{ id: 'hero1', kind: 'hero', tx, ty }, { id: 'hold1', kind: 'hold', tx: L.gate[0]!.tx, ty: L.gate[0]!.ty }] };
}

/** Số quái phá cổng của đợt (AC-102-4-18). */
export const holdRushers = (content: Content, kids: number, wave: number, mode: HoldMode = 'gate'): number => holdNumbers(content, mode).rushers[String(kids)]?.[wave] ?? 0;

/**
 * Từng nhóm của đợt có mấy quái phá cổng: chia từ nhóm cuối ngược lên, mỗi vòng mỗi nhóm một con; nhóm hết cận chiến thì bỏ qua.
 * Trong nhóm, chúng là các con cận chiến cuối.
 */
export function holdRushGroups(content: Content, regionId: string, kids: number, wave: number, mode: HoldMode = 'gate'): number[] {
  const melee = holdNumbers(content, mode).enemyByRegion[regionId]![0];
  const room = holdWave(content, regionId, kids, wave, mode).map((g) => g.filter((id) => id === melee).length);
  const out = room.map(() => 0);
  let left = Math.min(holdRushers(content, kids, wave, mode), room.reduce((a, b) => a + b, 0));
  while (left > 0)
    for (let i = out.length - 1; i >= 0 && left > 0; i--) if (out[i]! < room[i]!) (out[i]!++, left--);
  return out;
}

/**
 * Một đợt (`wave` tính từ 0) cho đội `kids` bé: các nhóm ra cách nhau `groupIntervalMs`, mỗi nhóm là mã quái theo vùng.
 * BALANCE 3.3: xếp cận chiến → bắn xa → giáp rồi cắt đều, nhóm đầu nhận con lẻ.
 */
export function holdWave(content: Content, regionId: string, kids: number, wave: number, mode: HoldMode = 'gate'): string[][] {
  const numbers = holdNumbers(content, mode);
  const counts = numbers.waves[String(kids)]?.[wave];
  const ids = numbers.enemyByRegion[regionId];
  const groups = numbers.groupsPerWave[wave];
  if (!counts || !ids || !groups) throw new Error(`Giữ Cổng không có đợt ${wave} (${regionId}, ${kids} bé)`);
  const all = counts.flatMap((n, role) => new Array<string>(n).fill(ids[role]!));
  const out: string[][] = [];
  for (let i = 0, at = 0; i < groups; i++) {
    const size = Math.floor(all.length / groups) + (i < all.length % groups ? 1 : 0);
    out.push(all.slice(at, (at += size)));
  }
  return out;
}
