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

export const BOSS_ARENAS: Record<string, { rows: string[]; name: string }> = {
  forest: { rows: FOREST_ARENA, name: 'Rừng Đom Đóm · Hang Gấu Rêu' },
};

export function bossArena(regionId: string, level: number): { level: LevelDef; name: string } | null {
  const a = BOSS_ARENAS[regionId];
  if (!a) return null;
  return { level: parseAsciiLevel(`boss:${regionId}`, regionId, level, a.rows), name: a.name };
}
