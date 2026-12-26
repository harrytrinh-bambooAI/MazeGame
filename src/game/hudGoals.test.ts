import { describe, expect, it } from 'vitest';
import { goalIcons, questChips, questSummary } from './hudGoals';

describe('hudGoals', () => {
  it('chìa/cửa: 🔑 giữ/cần → 🚪', () => {
    expect(goalIcons({ village: false, boss: false, locked: 2, keys: 1 })).toBe('🔑 1/2 → 🚪');
  });
  it('làng, boss, hết cửa khóa', () => {
    expect(goalIcons({ village: true, boss: false, locked: 3, keys: 0 })).toBe('🌲 ⬆️');
    expect(goalIcons({ village: false, boss: true, locked: 0, keys: 0 })).toBe('⚔️ → 🚪');
    expect(goalIcons({ village: false, boss: false, locked: 0, keys: 0 })).toBe('🏁 🚪');
  });
  it('không có chữ Việt trong hàng icon', () => {
    for (const s of [{ village: false, boss: false, locked: 2, keys: 1 }, { village: true, boss: false, locked: 0, keys: 0 }]) expect(goalIcons(s)).not.toMatch(/[A-Za-zÀ-ỹ]/);
  });
  it('chip nhiệm vụ', () => {
    const qs = [{ done: true, progress: 3, target: 3 }, { done: false, progress: 7, target: 5 }, { done: false, progress: 1, target: 4 }];
    expect(questChips(qs)).toBe('✓  ◇ 5/5  ◇ 1/4');
    expect(questSummary(qs)).toBe('📜 1/3');
    expect(questSummary([])).toBe('');
  });
});
