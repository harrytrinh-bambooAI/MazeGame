import { getContent } from '@/content';
import { activeSkin, skinFlag } from '@/domain/mapSkin';
import { tileGroupFor } from './tileGroupFor';

const content = getContent();
const F = (...f: string[]) => Object.fromEntries(f.map((x) => [x, true as const]));

describe('US-090-2 tileGroupFor (TC-090-2-1, 2-2) + FC-090-7-7', () => {
  it('Gốc khi cờ tắt / không cờ / bộ khoá / bộ lạ; bộ riêng đã mở thì vẽ bộ', () => {
    for (const r of content.regions.map((x) => x.id)) {
      expect(tileGroupFor(content, r, F(skinFlag(r, 'neon')), false)).toBe(`tiles_${r}`);
      expect(tileGroupFor(content, r, {}, true)).toBe(`tiles_${r}`);
      expect(tileGroupFor(content, r, F(skinFlag(r, 'zzz')), true)).toBe(`tiles_${r}`);
    }
    expect(tileGroupFor(content, 'forest', F(skinFlag('forest', 'robot')), true)).toBe('tiles_forest'); // khoá (chưa hạ boss)
    expect(tileGroupFor(content, 'forest', F('boss:moss_bear', skinFlag('forest', 'robot')), true)).toBe('tiles_robot_forest'); // B-305: có hình, đã mở
  });
  it('Neon ở cả 6 vùng', () => {
    for (const r of content.regions.map((x) => x.id)) expect(tileGroupFor(content, r, F(skinFlag(r, 'neon')), true)).toBe(`tiles_neon_${r}`);
  });
  it('nhiều cờ cùng vùng: lấy bộ đầu theo thứ tự khai báo', () => {
    const f = F(skinFlag('forest', 'neon'), 'boss:moss_bear');
    expect(activeSkin(content, 'forest', f, true)?.id).toBe('neon');
  });
});

