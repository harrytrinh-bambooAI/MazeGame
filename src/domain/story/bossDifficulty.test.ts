import { getContent } from '@/content';
import { bossDiffFor, bossRunId, postGameOpen, veryHardLocked } from './bossDifficulty';

const content = getContent();
const PRE: Record<string, true> = { 'boss:moss_bear': true, 'boss:crystal_crab': true };
const POST: Record<string, true> = { ...PRE, 'boss:eclipse_dragon': true };

describe('US-M4X-35 · PD-450: chỉ Rồng Rất khó là nội dung sau game', () => {
  it('TC-M4X-35-2: chưa thanh tẩy Rồng → Rồng Rất khó chạy bản Khó (🔒); Trung bình/Khó không đổi', () => {
    expect(postGameOpen(content, PRE)).toBe(false);
    expect(veryHardLocked(content, PRE, 'sun_moon_castle')).toBe(true);
    expect(bossDiffFor(content, PRE, 'sun_moon_castle', 'very_hard')).toBe('hard');
    expect(bossRunId(content, PRE, 'sun_moon_castle', 'very_hard')).toBe('boss:sun_moon_castle|d=hard');
    expect(bossRunId(content, PRE, 'sun_moon_castle', 'hard')).toBe('boss:sun_moon_castle|d=hard');
    expect(bossRunId(content, PRE, 'sun_moon_castle', 'medium')).toBe('boss:sun_moon_castle');
  });
  it.each(['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel'])('TC-M4X-35-2: boss %s Rất khó trước game = very_hard (chọn được mọi lúc như cũ, không 🔒)', (r) => {
    expect(veryHardLocked(content, {}, r)).toBe(false);
    expect(bossDiffFor(content, {}, r, 'very_hard')).toBe('very_hard');
    expect(bossRunId(content, {}, r, 'very_hard')).toBe(`boss:${r}|d=very_hard`);
  });
  it('TC-M4X-35-2: đã thanh tẩy Rồng → Rồng Rất khó mở', () => {
    expect(postGameOpen(content, POST)).toBe(true);
    expect(veryHardLocked(content, POST, 'sun_moon_castle')).toBe(false);
    expect(bossRunId(content, POST, 'sun_moon_castle', 'very_hard')).toBe('boss:sun_moon_castle|d=very_hard');
  });
});
