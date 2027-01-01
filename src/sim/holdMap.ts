// US-102 «Giữ Cổng»: map vẽ tay (một bố cục cho mọi vùng) và bảng đợt quái. Dựng bằng mã như village.ts vì chữ ASCII
// không tả được cổng, cửa quái, ô vai. Luật trong ván (đi đường, đợt, máu cổng) ở thẻ sau; ở đây chỉ là dữ liệu.
//
//   cửa → ═══╗
//            ║      [⚔️]
//            ╚═══[🛡]═══ CỔNG
//                   [➕]
import type { Content } from '@/content';
import { Grid, Tile } from './grid';
import type { LevelDef } from './level';

export const HOLD_PREFIX = 'hold:gate:';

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

const W = 20;
const H = 15;
/** Đường quái đi, rộng 3 ô: ngang trên → xuống → ngang dưới tới sát cổng. */
const ROAD: readonly Rect[] = [[1, 2, 8, 4], [6, 2, 8, 9], [6, 7, 17, 9]];
/** Sân trước cổng. */
const YARD: Rect = [12, 3, 18, 12];

export const HOLD_LAYOUT = {
  road: ROAD.flatMap(cells),
  /** Nhiều cửa được (Giữ Đèn dùng hai). */
  doors: [cells([1, 2, 1, 4])],
  /** Ô đặc. */
  gate: cells([18, 6, 18, 9]),
  /** 6 chỗ quái đứng đánh cổng, mỗi chỗ kề cạnh một ô cổng; cũng là đích dẫn đường. */
  stands: [...cells([17, 6, 17, 9]), { tx: 18, ty: 5 }, { tx: 18, ty: 10 }] as Cell[],
  /** Vùng đứng của từng vai (hình bất kỳ = danh sách ô). */
  zones: { shield: cells([13, 7, 14, 8]), sword: cells([14, 4, 15, 5]), plus: cells([14, 10, 15, 11]) },
  /** Bé vào ván và đứng dậy ở đây, cạnh cổng. */
  safe: { tx: 16, ty: 11 } as Cell,
};

export function holdLevel(id: string, regionId: string, level: number): LevelDef {
  const grid = new Grid(W, H, new Array<number>(W * H).fill(Tile.Wall));
  for (const r of [...ROAD, YARD]) for (const c of cells(r)) grid.set(c.tx, c.ty, Tile.Floor);
  for (const c of HOLD_LAYOUT.gate) grid.set(c.tx, c.ty, Tile.Gate);
  const { tx, ty } = HOLD_LAYOUT.safe;
  // Không đặt spawn `safe` ở đây: trạm an toàn hồi đầy máu, còn bé dậy cạnh cổng chỉ được 50 % (AC-102-5-7).
  return { id, regionId, level, grid, spawns: [{ id: 'hero1', kind: 'hero', tx, ty }, { id: 'hold1', kind: 'hold', tx: HOLD_LAYOUT.gate[0]!.tx, ty: HOLD_LAYOUT.gate[0]!.ty }] };
}

/** Số quái phá cổng của đợt (AC-102-4-18). */
export const holdRushers = (content: Content, kids: number, wave: number): number => content.hold.rushers[String(kids)]?.[wave] ?? 0;

/**
 * Từng nhóm của đợt có mấy quái phá cổng: chia từ nhóm cuối ngược lên, mỗi vòng mỗi nhóm một con; nhóm hết cận chiến thì bỏ qua.
 * Trong nhóm, chúng là các con cận chiến cuối.
 */
export function holdRushGroups(content: Content, regionId: string, kids: number, wave: number): number[] {
  const melee = content.hold.enemyByRegion[regionId]![0];
  const room = holdWave(content, regionId, kids, wave).map((g) => g.filter((id) => id === melee).length);
  const out = room.map(() => 0);
  let left = Math.min(holdRushers(content, kids, wave), room.reduce((a, b) => a + b, 0));
  while (left > 0)
    for (let i = out.length - 1; i >= 0 && left > 0; i--) if (out[i]! < room[i]!) (out[i]!++, left--);
  return out;
}

/**
 * Một đợt (`wave` tính từ 0) cho đội `kids` bé: các nhóm ra cách nhau `groupIntervalMs`, mỗi nhóm là mã quái theo vùng.
 * BALANCE 3.3: xếp cận chiến → bắn xa → giáp rồi cắt đều, nhóm đầu nhận con lẻ.
 */
export function holdWave(content: Content, regionId: string, kids: number, wave: number): string[][] {
  const counts = content.hold.waves[String(kids)]?.[wave];
  const ids = content.hold.enemyByRegion[regionId];
  const groups = content.hold.groupsPerWave[wave];
  if (!counts || !ids || !groups) throw new Error(`Giữ Cổng không có đợt ${wave} (${regionId}, ${kids} bé)`);
  const all = counts.flatMap((n, role) => new Array<string>(n).fill(ids[role]!));
  const out: string[][] = [];
  for (let i = 0, at = 0; i < groups; i++) {
    const size = Math.floor(all.length / groups) + (i < all.length % groups ? 1 : 0);
    out.push(all.slice(at, (at += size)));
  }
  return out;
}
