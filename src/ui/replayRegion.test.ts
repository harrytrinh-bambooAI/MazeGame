import { getContent } from '@/content';
import { replayRegionOf } from './replayRegion';

const content = getContent();
const ALL = ['village', 'forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];

describe('US-M4X-34 · Chơi tiếp mở mê cung phụ của vùng vừa chơi', () => {
  it.each(['crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'])('TC-M4X-34-1: mê cung phụ / boss vùng %s → mê cung mới cùng vùng', (r) => {
    expect(replayRegionOf(content, `gen:${r}:ab12cd34`, ALL)).toBe(r);
    expect(replayRegionOf(content, `boss:${r}|d=very_hard`, ALL)).toBe(r);
  });
  it('K-386: màn Nhanh / Đường đua cũng mở mê cung cùng vùng (không về Rừng)', () => {
    expect(replayRegionOf(content, 'quick:mist_swamp:ab12', ALL)).toBe('mist_swamp');
    expect(replayRegionOf(content, 'race:gear_citadel:2|t=trap', ALL)).toBe('gear_citadel');
  });
  it('màn cốt truyện Rừng, vùng chưa mở, id lạ → Rừng', () => {
    expect(replayRegionOf(content, 'forest_01', ALL)).toBe('forest');
    expect(replayRegionOf(content, 'gen:sun_moon_castle:x', ['village', 'forest'])).toBe('forest');
    expect(replayRegionOf(content, null, ALL)).toBe('forest');
    expect(replayRegionOf(content, 'gen:village:x', ALL)).toBe('forest');
  });
});
