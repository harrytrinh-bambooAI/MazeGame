// PD-408 · US-M4MINE-19: chữ hợp đồng Tìm chìa nêu đúng tên chìa của vùng (Mỏ: "chìa khóa pha lê").
import { getContent } from '@/content';
import { questKeyText, regionKeyName } from './regionKeys';

describe('tên chìa theo vùng trong hợp đồng Tìm chìa (PD-408)', () => {
  it('TC-M4MINE-19-1 Mỏ: mọi chữ của mẫu find_key nêu "chìa khóa pha lê"', () => {
    const t = getContent().quests.templates.find((x) => x.id === 'find_key')!;
    const texts = [t.name, t.goal, ...Object.values(t.stages ?? {}).flat().map((s) => s.label)];
    const keyTexts = texts.filter((x) => x.includes('chìa'));
    expect(keyTexts.length).toBeGreaterThanOrEqual(4);
    for (const x of keyTexts) {
      const out = questKeyText(x, 'find_key', 'crystal_mine');
      expect(out).toContain('chìa khóa pha lê');
      expect(out).not.toMatch(/khóa khóa|pha lê khóa/);
    }
    expect(questKeyText('Tìm chìa ở hai nhánh', 'find_key', 'crystal_mine')).toBe('Tìm chìa khóa pha lê ở hai nhánh');
  });

  it('mẫu khác giữ nguyên; vùng lạ → "chìa khóa"', () => {
    expect(questKeyText('Mở rương bằng chìa đặt trong nhánh', 'st_story', 'crystal_mine')).toBe('Mở rương bằng chìa đặt trong nhánh');
    expect(regionKeyName('x')).toBe('chìa khóa');
  });
});
