// US-M4X-33 · PD-455 (phương án A): cảnh kết thúc tuyến chính — kịch bản 5 tranh + tranh chào, khi nào phát, Bỏ qua, Xem lại.
import { getContent } from '@/content';
import { canReplayEnding, endingDuration, endingSlides, endingWritesFlag, MAIN_STORY_DONE, shouldPlayEnding, slideAt } from './ending';
import { postGameOpen, veryHardLocked } from './bossDifficulty';

const content = getContent();
const DRAGON: Record<string, true> = { 'boss:eclipse_dragon': true };

describe('US-M4X-33 · cảnh kết thúc tuyến chính', () => {
  it('TC-M4X-33-1: 5 tranh vùng (Rừng → Lâu Đài, Đèn Trụ sáng dần, mỗi tranh 1 tiếng chuông) + tranh chào 5 chuông; 30–45 s', () => {
    const s = endingSlides(content);
    expect(s.map((x) => x.regionId ?? x.kind)).toEqual(['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle', 'greet']);
    expect(s.map((x) => x.pillars)).toEqual([1, 2, 3, 4, 5, 5]);
    expect(s.map((x) => x.bells.length)).toEqual([1, 1, 1, 1, 1, 5]);
    const total = endingDuration(s);
    expect(total).toBeGreaterThanOrEqual(30_000);
    expect(total).toBeLessThanOrEqual(45_000);
    expect(slideAt(s, 0)).toBe(0);
    expect(slideAt(s, total - 1)).toBe(5);
    expect(slideAt(s, total)).toBe(-1);
  });

  it('TC-M4X-33-1: phát tự động chỉ sau trận Rồng đã thanh tẩy (mọi độ khó), không cho boss khác / chưa thanh tẩy', () => {
    expect(shouldPlayEnding(content, DRAGON, 'boss:sun_moon_castle')).toBe(true);
    expect(shouldPlayEnding(content, DRAGON, 'boss:sun_moon_castle|d=hard')).toBe(true);
    expect(shouldPlayEnding(content, {}, 'boss:sun_moon_castle')).toBe(false);
    expect(shouldPlayEnding(content, { ...DRAGON, 'boss:moss_bear': true }, 'boss:forest')).toBe(false);
    expect(shouldPlayEnding(content, DRAGON, 'gen:sun_moon_castle:abc')).toBe(false);
  });

  it('TC-M4X-33-2: có cờ mainStoryDone → không phát lại tự động; nút Xem lại hiện', () => {
    const done = { ...DRAGON, [MAIN_STORY_DONE]: true as const };
    expect(MAIN_STORY_DONE).toBe('mainStoryDone');
    expect(shouldPlayEnding(content, done, 'boss:sun_moon_castle')).toBe(false);
    expect(canReplayEnding(done)).toBe(true);
    expect(canReplayEnding(DRAGON)).toBe(false);
  });

  it('TC-M4X-33-3: Bỏ qua / hết cảnh lần đầu ghi cờ; Xem lại không ghi', () => {
    expect(endingWritesFlag('auto')).toBe(true);
    expect(endingWritesFlag('replay')).toBe(false);
  });

  it('TC-M4X-33-4 (PD-450): mainStoryDone mở Rồng Rất khó; bản lưu cũ chỉ có boss:eclipse_dragon vẫn mở', () => {
    expect(postGameOpen(content, { [MAIN_STORY_DONE]: true })).toBe(true);
    expect(veryHardLocked(content, { [MAIN_STORY_DONE]: true }, 'sun_moon_castle')).toBe(false);
    expect(postGameOpen(content, DRAGON)).toBe(true);
    expect(veryHardLocked(content, {}, 'sun_moon_castle')).toBe(true);
  });
});
