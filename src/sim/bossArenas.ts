// Phòng boss từng vùng (làm tay theo bảng boss: phòng rộng, 4 cột tàn tích, rêu tối ở 2 góc).
import { parseAsciiLevel, type LevelDef } from './level';

const FOREST_ARENA = [
  '#####################',
  '#.........X.........#',
  '#...................#',
  '#...................#',
  '#...O...........O...#',
  '#...................#',
  '#.........G.........#',
  '#...................#',
  '#...................#',
  '#...O...........O...#',
  '#MMMM...........MMMM#',
  '#MMMMM.........MMMMM#',
  '#########...#########',
  '#########.S.#########',
  '#########...#########',
  '#########.P.#########',
  '#####################',
];


/** Mỏ: 2 ray ngang (hàng 3, 8), công tắc `s` ở tường trái mỗi ray, 3 cột pha lê. */
const CRYSTAL_ARENA = [
  '#####################',
  '#.........X.........#',
  '#...................#',
  '#s..................#',
  '#...................#',
  '#....O.........O....#',
  '#.........G.........#',
  '#...................#',
  '#s..................#',
  '#...................#',
  '#.........O.........#',
  '#...................#',
  ...FOREST_ARENA.slice(12),
];

/** Đầm: đảo phía bắc (nước `~`, 2 đoạn cầu `b`), 3 đèn tín hiệu `l`, 2 cột. */
const SWAMP_ARENA = [
  '#####################',
  '#.....~...X...~.....#',
  '#.....~.......~.....#',
  '#.....~.......~.....#',
  '#.....~~b~~~b~~.....#',
  '#...................#',
  '#..l......G......l..#',
  '#...................#',
  '#....O.........O....#',
  '#...................#',
  '#.........l.........#',
  '#...................#',
  ...FOREST_ARENA.slice(12),
];

/** Thành Cổ: 4 cột bánh răng, 2 đoạn tường đổi chỗ (A `w` ↔ B `v`, bật ở GĐ2). */
const CITADEL_ARENA = [
  '#####################',
  '#.........X.........#',
  '#...................#',
  '#...O...........O...#',
  '#...................#',
  '#.....wv.....vw.....#',
  '#.....wv..G..vw.....#',
  '#.....wv.....vw.....#',
  '#...................#',
  '#...O...........O...#',
  '#...................#',
  '#...................#',
  ...FOREST_ARENA.slice(12),
];

/** Lâu Đài: ngai Đèn Trụ, 4 cột nấp, 4 đèn nhật–nguyệt ở góc `n`, 3 Gương Hội Tụ quanh mép `m`. */
const CASTLE_ARENA = [
  '#####################',
  '#n........X........n#',
  '#...................#',
  '#.........m.........#',
  '#.....O.......O.....#',
  '#...................#',
  '#.m.......G.......m.#',
  '#...................#',
  '#.....O.......O.....#',
  '#...................#',
  '#n.................n#',
  '#...................#',
  ...FOREST_ARENA.slice(12),
];

export const BOSS_ARENAS: Record<string, { rows: string[]; name: string }> = {
  forest: { rows: FOREST_ARENA, name: 'Rừng Đom Đóm · Hang Gấu Rêu' },
  crystal_mine: { rows: CRYSTAL_ARENA, name: 'Mỏ Pha Lê · Lò Khoan Pha Lê' },
  mist_swamp: { rows: SWAMP_ARENA, name: 'Đầm Lầy Sương · Lõi Đầm Nấm' },
  gear_citadel: { rows: CITADEL_ARENA, name: 'Thành Cổ Bánh Răng · Sảnh Bánh Răng' },
  sun_moon_castle: { rows: CASTLE_ARENA, name: 'Lâu Đài Nhật Nguyệt · Đài Nhật Thực' },
};

export function bossArena(regionId: string, level: number): { level: LevelDef; name: string } | null {
  const a = BOSS_ARENAS[regionId];
  if (!a) return null;
  return { level: parseAsciiLevel(`boss:${regionId}`, regionId, level, a.rows), name: a.name };
}
