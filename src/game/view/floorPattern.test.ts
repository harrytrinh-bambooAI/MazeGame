// BUG-T-04 / A-04 (PD-405): sàn Lâu Đài có kim cương ở mọi ô (~43 px) → phải theo nhịp mỗi 3 ô để bé đếm ô.
import { DIAMOND_FRAMES, floorFrame } from './floorPattern';

describe('BUG-T-04 · kim cương sàn Lâu Đài mỗi 3 ô', () => {
  it('chỉ ô (3i, 3j) có kim cương; ô khác không', () => {
    for (let y = 1; y < 40; y++)
      for (let x = 1; x < 40; x++) expect(DIAMOND_FRAMES.has(floorFrame('sun_moon_castle', x, y)), `${x},${y}`).toBe(x % 3 === 0 && y % 3 === 0);
  });
  it('vùng khác giữ cách chọn sàn cũ (có biến thể ngẫu nhiên theo ô)', () => {
    const seen = new Set<string>();
    for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) seen.add(floorFrame('forest', x, y));
    expect(seen.size).toBe(4);
  });
});
