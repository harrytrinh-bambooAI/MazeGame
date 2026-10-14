// Bản đồ dạng chữ: W = tường, P = người chơi, S = slime, C = đồng xu, . = cỏ
export const LEVEL_1 = [
  'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW',
  'W............W...............W',
  'W..P.........W.......C...S...W',
  'W............W...............W',
  'W....WWWWW...W....WWWWWW.....W',
  'W....W.......................W',
  'W....W...C.......S...........W',
  'W....W.............WWWW...C..W',
  'W..........WWWWW...W.........W',
  'W.....S........W...W....S....W',
  'W..............W.............W',
  'W...WWWWWW.....W.......WWWW..W',
  'W...........C........S.......W',
  'W.......S....................W',
  'WWWWWW.....WWWWWWW.....WWW...W',
  'W..........W.................W',
  'W....C.....W....S.......C....W',
  'W..........W.............S...W',
  'W............................W',
  'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW',
];

export type TileChar = 'W' | 'P' | 'S' | 'C' | '.';

export interface LevelCell {
  char: TileChar;
  col: number;
  row: number;
}

export function parseLevel(rows: string[]) {
  const cells: LevelCell[] = [];
  rows.forEach((line, row) => {
    [...line].forEach((char, col) => cells.push({ char: char as TileChar, col, row }));
  });
  return {
    cells,
    cols: Math.max(...rows.map((r) => r.length)),
    rows: rows.length,
  };
}
