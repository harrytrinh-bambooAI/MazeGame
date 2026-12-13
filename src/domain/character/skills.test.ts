import { getContent } from '@/content';
import { storyFlag } from '../story/story';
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

describe('Lô 1 · gói kỹ năng 20/40/50 mở qua nhiệm vụ nghi thức', () => {
  const c = getContent();
  const CLASSES = ['guardian', 'ranger', 'mage'] as const;
  const ritual = (unlock: string) => c.progression.skillUnlocks.find((u) => u.unlock === unlock)!.story!;
  const PACKS = [
    { level: 20, unlock: 'pack_1', key: 'K' },
    { level: 40, unlock: 'pack_2', key: 'L' },
    { level: 50, unlock: 'pack_3', key: 'SPACE' },
  ] as const;

  it('TC-M4X-31-1: đạt cấp + xong nhiệm vụ của mốc → gói mở; kỹ năng cốt lõi không cần sách/trang', () => {
    // Cờ chỉ gồm nhiệm vụ nghi thức đã xong — không có cờ sách / trang kỹ năng.
    const flags: Record<string, true> = {};
    for (const p of PACKS) {
      flags[storyFlag(ritual(p.unlock))] = true;
      expect(Object.keys(flags).some((f) => f.startsWith('book:') || f.startsWith('page:'))).toBe(false);
      for (const cls of CLASSES) {
        const have = skillsFor(c, cls, p.level, flags);
        expect(have[p.key]?.unlock, `${cls} cấp ${p.level}`).toBe(p.unlock);
        expect(pendingRitual(c, p.key, cls, p.level, flags)).toBeNull();
      }
    }
    // Kỹ năng cốt lõi (nhập môn cấp 3) có ngay, cờ trống.
    for (const cls of CLASSES) expect(skillsFor(c, cls, 3, {}).K?.unlock).toBe('skill_k_intro');
  });

  it('TC-M4X-31-2: đạt cấp nhưng chưa làm nhiệm vụ của mốc → gói chưa mở, có hướng dẫn tên nhiệm vụ', () => {
    for (const cls of CLASSES)
      for (const p of PACKS) {
        // Đã xong nghi thức các mốc trước, chưa xong mốc này.
        const flags: Record<string, true> = {};
        for (const q of PACKS) if (q.level < p.level) flags[storyFlag(ritual(q.unlock))] = true;
        const have = skillsFor(c, cls, p.level, flags);
        expect(have[p.key]?.unlock, `${cls} cấp ${p.level}`).not.toBe(p.unlock);
        const hint = pendingRitual(c, p.key, cls, p.level, flags);
        expect(hint, `${cls} ${p.unlock}`).toBe(c.storyById.get(ritual(p.unlock))!.title);
      }
  });
});
