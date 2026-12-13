import { getContent } from '@/content';
import { bossDiffFor, bossRunId, postGameOpen } from './bossDifficulty';

const content = getContent();
const PRE: Record<string, true> = { 'boss:moss_bear': true, 'boss:crystal_crab': true };
const POST: Record<string, true> = { ...PRE, 'boss:eclipse_dragon': true };

describe('US-M4X-35 · boss Rất khó là nội dung sau game', () => {
  it('TC-M4X-35-2: chưa thanh tẩy Rồng → chọn Rất khó thì trận boss chạy bản Khó; Trung bình/Khó không đổi', () => {
    expect(postGameOpen(content, PRE)).toBe(false);
    expect(bossDiffFor(content, PRE, 'very_hard')).toBe('hard');
    expect(bossRunId(content, PRE, 'sun_moon_castle', 'very_hard')).toBe('boss:sun_moon_castle|d=hard');
    expect(bossRunId(content, PRE, 'forest', 'hard')).toBe('boss:forest|d=hard');
    expect(bossRunId(content, PRE, 'forest', 'medium')).toBe('boss:forest');
  });
  it.each(['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'])('TC-M4X-35-2: sau game (đã thanh tẩy Rồng) → boss %s chạy bản Rất khó', (r) => {
    expect(postGameOpen(content, POST)).toBe(true);
    expect(bossRunId(content, POST, r, 'very_hard')).toBe(`boss:${r}|d=very_hard`);
  });
});
