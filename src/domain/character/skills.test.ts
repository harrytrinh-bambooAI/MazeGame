import { getContent } from '@/content';
import { lockedSkillHint, pendingRitual, skillsFor } from './skills';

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

describe('BUG-J-02 · lời nhắc khi chạm kỹ năng còn khoá', () => {
  const c = getContent();
  it('chưa đủ cấp → nói cấp mở', () => {
    expect(lockedSkillHint(c, 'L', 'ranger', 10, {})).toBe('Kỹ năng L mở ở cấp 40.');
    expect(lockedSkillHint(c, 'SPACE', 'ranger', 45, {})).toBe('Kỹ năng Space mở ở cấp 50.');
    expect(lockedSkillHint(c, 'K', 'ranger', 1, {})).toBe('Kỹ năng K mở ở cấp 3.');
  });
  it('đã cấp 50 nhưng chưa làm nghi thức → nói làm nghi thức (không nói cấp)', () => {
    for (const key of ['L', 'SPACE'] as const) {
      const ritual = pendingRitual(c, key, 'ranger', 50, {});
      expect(ritual).toBeTruthy();
      const msg = lockedSkillHint(c, key, 'ranger', 50, {});
      expect(msg).not.toMatch(/cấp/);
      expect(msg).toContain('nghi thức');
      expect(msg).toContain(ritual!);
    }
  });
  it('đã đủ cấp mà không có nghi thức chờ → không nói "mở ở cấp N" (review F1 #6)', () => {
    const msg = lockedSkillHint(c, 'K', 'ranger', 10, {});
    expect(msg).not.toMatch(/cấp/);
    expect(msg).toContain('K');
  });
});
