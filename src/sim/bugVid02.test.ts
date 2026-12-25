// BUG-VID-02 (tái hiện): Thành Cổ chơi chung 3 người không sinh phòng xoay.
// partyScale[3].cellSizeAdd = +1 → ô 7 → inner 6, mà bộ trang trí gear_citadel chỉ chạy khi inner === 5 (regions.ts).
// it.fails: đỏ hôm nay là "đúng" (lỗi còn); khi sửa xong đổi thành it.
import { describe, expect, it } from 'vitest';
import { generateMaze } from './maze/generate';
import { REGION_MAZE_PARAMS } from './maze/params';
import { getContent } from '@/content';
import { partyScaleRow } from './party';

const combat = getContent().combat;

const SEEDS = Array.from({ length: 40 }, (_, i) => `vid02-${i}`);
const count = (n: 1 | 2 | 3) => {
  let mazes = 0;
  for (const seed of SEEDS) {
    const g = generateMaze({ id: seed, regionId: 'gear_citadel', seed, level: 35, params: REGION_MAZE_PARAMS.gear_citadel!, party: n === 1 ? undefined : partyScaleRow(combat, n) });
    if (g.level.spawns.some((s) => s.kind === 'rroom')) mazes++;
  }
  return mazes;
};

describe('BUG-VID-02 · phòng xoay Thành Cổ theo số người', () => {
  it('n=1 và n=2 có phòng xoay ở phần lớn hạt giống', () => {
    expect(count(1)).toBeGreaterThan(SEEDS.length / 2);
    expect(count(2)).toBeGreaterThan(SEEDS.length / 2);
  });
  it.fails('n=3 cũng phải có phòng xoay (đang 0 → lỗi)', () => {
    expect(count(3)).toBeGreaterThan(0);
  });
});
