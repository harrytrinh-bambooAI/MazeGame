import { describe, expect, it } from 'vitest';
import { QUEST_REGION_ICON } from '@/app/questBoardApi';
import { getContent } from '@/content';

// US-093-2 (AC-E1-4-6): quét 71 quest của story.json — người giao và vùng đều có đủ cho ô 🧑 / 📍.
describe('Nhật ký nhiệm vụ: dữ liệu thẻ đủ 4 ô', () => {
  const c = getContent();
  const qs = c.story.quests;
  it('71 quest: giver có tên trong npcs, vùng có tên + icon', () => {
    expect(qs.length).toBe(71);
    for (const q of qs) {
      expect(c.story.npcs[q.giver]?.name, `${q.id} giver`).toBeTruthy();
      expect(c.regionById.get(q.region)?.name, `${q.id} region`).toBeTruthy();
      expect(QUEST_REGION_ICON[q.region], `${q.id} icon vùng`).toBeTruthy();
    }
  });
  it('6 vùng đều có icon', () => {
    expect(new Set(qs.map((q) => q.region)).size).toBe(6);
    for (const r of new Set(qs.map((q) => q.region))) expect(QUEST_REGION_ICON[r]).toBeTruthy();
  });
});
