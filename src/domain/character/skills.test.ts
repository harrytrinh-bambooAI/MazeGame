import { getContent } from '@/content';
import { skillsFor } from './skills';

describe('SKILL-01 · kỹ năng theo cấp', () => {
  const c = getContent();
  it('cấp 1–2 chưa có K, cấp 3 có kỹ năng nhập môn đúng tên DECISIONS', () => {
    expect(skillsFor(c, 'guardian', 2).K).toBeUndefined();
    expect(skillsFor(c, 'guardian', 3).K?.name).toBe('Khiên Sao · Nhập môn');
    expect(skillsFor(c, 'ranger', 3).K?.name).toBe('Tên Xuyên Lá · Nhập môn');
    expect(skillsFor(c, 'mage', 3).K?.name).toBe('Tia Lửa');
  });
  it('không bao giờ quá 3 phím chủ động', () => {
    for (const cls of ['guardian', 'ranger', 'mage'] as const) expect(Object.keys(skillsFor(c, cls, 50)).length).toBeLessThanOrEqual(3);
  });
});
