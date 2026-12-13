// BUG-A-06 / H-03: khung "MỤC TIÊU" ở mọi vùng ghi "chìa khóa hình lá" — chữ phải theo chìa của vùng (M4-REGIONS ô gạch & đạo cụ).
// BUG-J-04: ⏱ Nhanh cần mục tiêu ngắn dạng icon.
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { quickObjective } from '@/domain/race';
import { resolveLevel } from './resolveLevel';
import { World } from './world';

const content = getContent();
const KEY: Record<string, string> = {
  forest: 'chìa khóa hình lá',
  crystal_mine: 'chìa khóa pha lê',
  mist_swamp: 'chìa khóa van',
  gear_citadel: 'chìa khóa dây cót',
  sun_moon_castle: 'chìa khóa mặt trời',
};

describe('BUG-A-06 · mục tiêu chìa theo vùng', () => {
  it.each(Object.keys(KEY))('%s: mục tiêu nói đúng chìa của vùng', (region) => {
    const lvl = content.regionById.get(region)!.levelRange![0];
    let w: World | null = null;
    for (let i = 0; i < 12 && !w; i++) {
      const r = resolveLevel(content, `gen:${region}:obj${i}`, lvl);
      const cand = new World(r.level, content, { seed: 'o', heroStats: baseStats(content.classes.get('ranger')!, content.progression, lvl) });
      if (cand.mainObjective().startsWith('Tìm ')) w = cand;
    }
    expect(w, 'có mê cung còn cửa khóa').not.toBeNull();
    const text = w!.mainObjective();
    // PD-408: chỉ đổi tên chìa, phần còn lại giữ nguyên.
    expect(text).toMatch(new RegExp(`^Tìm ${KEY[region]} mở cổng · còn \\d+ cửa · có \\d+ chìa$`));
    if (region !== 'forest') expect(text).not.toContain('hình lá');
  });
});

describe('BUG-J-04 · mục tiêu ngắn của ⏱ Nhanh', () => {
  it('icon trước, ngắn, không câu dài', () => {
    for (const [locked, keys] of [[1, 0], [1, 1], [0, 0]] as const) {
      const t = quickObjective(locked, keys);
      expect(t.length).toBeLessThanOrEqual(16);
      expect(t).not.toContain('Tìm chìa');
      expect(/^\p{Extended_Pictographic}/u.test(t)).toBe(true);
    }
  });
});
