// June · TC-092 R1 · TC-092-16-3 / 16-4 / 16-5: quy tắc ⭐ qua hàm thật `masteryAfterRun` / `masteryStars` / `masteryFlagsToAdd` cho cả 6 Lối. CHỈ ĐO.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { MASTERY_MAX, masteryAfterRun, masteryFlag, masteryFlagsToAdd, masteryStars } from '@/domain/character/mastery';

const content = getContent();
const lanes = content.engines.lanes;
describe('US-092-16 · quy tắc ⭐ mọi Lối', () => {
  it('16-3: ván qua starAt[0] chỉ +1 (capPerRun = 1), dưới starAt[0] +0, tổng ≤ 5, số kích hoạt vượt mọi ngưỡng vẫn +1', () => {
    expect(lanes.length).toBe(6);
    for (const l of lanes) {
      expect(l.mastery.capPerRun, l.id).toBe(1);
      expect(masteryAfterRun(content, l.id, l.mastery.starAt[0]! - 1, 0), `${l.id} dưới ngưỡng`).toBe(0);
      expect(masteryAfterRun(content, l.id, l.mastery.starAt[0]!, 0), `${l.id} đúng ngưỡng`).toBe(1);
      expect(masteryAfterRun(content, l.id, 1e9, 0), `${l.id} vượt mọi ngưỡng`).toBe(1);
      expect(masteryAfterRun(content, l.id, 1e9, MASTERY_MAX), `${l.id} trần 5`).toBe(MASTERY_MAX);
      expect(masteryAfterRun(content, l.id, 1e9, 4), `${l.id} 4→5`).toBe(5);
    }
  });
  it('16-4: không bao giờ giảm ⭐ đã có (count nhỏ, count 0, đổi ngưỡng); đọc ⭐ = mức lớn nhất trong cờ', () => {
    for (const l of lanes) {
      for (const cur of [1, 2, 3, 4, 5]) for (const count of [0, 1, l.mastery.starAt[0]! - 1]) expect(masteryAfterRun(content, l.id, count, cur), `${l.id} cur ${cur} count ${count}`).toBeGreaterThanOrEqual(cur);
      const flags = { [masteryFlag(l.classId, l.id, 1)]: true, [masteryFlag(l.classId, l.id, 3)]: true } as const;
      expect(masteryStars(flags, l.classId, l.id), l.id).toBe(3);
      expect(masteryFlagsToAdd(flags, l.classId, l.id, 2), `${l.id} cờ thấp không ghi thêm`).toEqual([]);
    }
  });
  it('16-5: số ván tối thiểu để ⭐4 = 4 ở mọi Lối (ván nào cũng vượt mọi ngưỡng)', () => {
    for (const l of lanes) {
      let s = 0, runs = 0;
      while (s < 4 && runs < 50) { s = masteryAfterRun(content, l.id, 1e9, s); runs++; }
      expect(runs, l.id).toBeGreaterThanOrEqual(4);
      expect(runs, l.id).toBe(4);
    }
  });
});
