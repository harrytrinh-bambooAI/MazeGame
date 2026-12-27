import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { playingStage, bossMissing, mainDoneCount, nextCard, pathRegions, regionState, sideRows, sideStats } from './journeyView';

const content = getContent();
const actor = (level: number, flags: string[] = [], unlocked = ['forest']) => ({ level, flags: Object.fromEntries(flags.map((f) => [f, true as const])), unlockedRegions: unlocked });
const mains = (r: string) => content.story.quests.filter((q) => q.region === r && q.kind === 'main');

describe('journeyView (IN-27)', () => {
  it('5 vùng theo thứ tự, mỗi vùng 8 nhiệm vụ chính + 6 phụ', () => {
    expect(pathRegions(content).map((r) => r.id)).toEqual(['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle']);
    for (const r of pathRegions(content)) expect([mains(r.id).length, sideStats(content, actor(1), r.id).total]).toEqual([8, 6]);
  });
  it('trạng thái nút vùng: chọn > xong > mở > khoá', () => {
    const c = actor(14, ['boss:moss_bear'], ['forest', 'crystal_mine']);
    expect(regionState(content, c, 'crystal_mine', 'crystal_mine')).toBe('cur');
    expect(regionState(content, c, 'forest', 'crystal_mine')).toBe('done');
    expect(regionState(content, c, 'forest', 'forest')).toBe('cur');
    expect(regionState(content, actor(1, [], ['forest', 'crystal_mine']), 'crystal_mine', 'forest')).toBe('open');
    expect(regionState(content, c, 'mist_swamp', 'crystal_mine')).toBe('locked');
  });
  it('thẻ chính theo bảng ưu tiên', () => {
    expect(nextCard(content, actor(1), 'forest', true).kind).toBe('resume');
    const n = nextCard(content, actor(1), 'forest', false);
    expect(n.kind).toBe('story');
    expect(n.quest?.id).toBe(mains('forest')[0]!.id);
    expect(mains('crystal_mine')[0]!.minLevel).toBeGreaterThan(1);
    expect(nextCard(content, actor(1, ['boss:moss_bear'], ['forest', 'crystal_mine']), 'crystal_mine', false).kind).toBe('need_level');
    expect(nextCard(content, actor(1, ['boss:moss_bear']), 'forest', false).kind).toBe('done');
  });
  it('boss: còn n nhiệm vụ chính trước hang, 0 khi đủ / đã hạ', () => {
    expect(bossMissing(content, actor(1), 'forest')).toBe(7);
    const first7 = mains('forest').slice(0, 7).map((q) => `story:${q.id}`);
    expect(bossMissing(content, actor(20, first7), 'forest')).toBe(0);
    expect(bossMissing(content, actor(1, ['boss:moss_bear']), 'forest')).toBe(0);
    expect(mainDoneCount(content, actor(1, ['boss:moss_bear']), 'forest')).toBe(8);
  });
  it('nhiệm vụ phụ: có hàng cho cả 6, trạng thái đủ', () => {
    const rows = sideRows(content, actor(1), 'forest');
    expect(rows).toHaveLength(6);
    expect(rows.every((r) => ['available', 'need_level', 'need_prereq', 'done'].includes(r.status))).toBe(true);
  });
});

describe('playingStage (IN-34)', () => {
  it('màn cốt truyện chính: tên + x/y; mê cung tự do: null; tiến độ đếm đúng sau 3 màn', () => {
    const m = mains('forest');
    expect(playingStage(content, `gen:forest:abc|s=${m[3]!.id}`)).toEqual({ title: m[3]!.title, no: 4, total: 8 });
    expect(playingStage(content, 'gen:forest:abc')).toBeNull();
    expect(mainDoneCount(content, actor(5, m.slice(0, 3).map((q) => `story:${q.id}`)), 'forest')).toBe(3);
  });
});
