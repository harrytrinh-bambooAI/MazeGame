// K-251231-738: quà mốc tuyến chính đủ vũ khí cho MỌI nghề × MỌI vũ khí × MỌI mốc; mẫu guide_* không lọt vào rơi đồ / cửa hàng / rèn.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { Rng, hashSeed } from '@/core/rng';
import { classesFor, pickTemplate } from '../items/items';
import { milestoneSpecs } from './milestone';

const content = getContent();
const milestones = [...content.storyById.values()].flatMap((q) => (q.grants.milestone ? [q.grants.milestone] : []));
const combos = [...content.classes.values()].flatMap((c) => c.weapons.map((w) => [c.id, w] as const));

describe('quà mốc: vũ khí Dẫn Lối', () => {
  it('có mốc để quét', () => expect(milestones.length).toBeGreaterThan(0));

  it.each(combos)('%s cầm %s: mỗi mốc đúng 1 vũ khí dùng được, đủ số món', (classId, weaponType) => {
    for (const m of milestones) {
      const specs = milestoneSpecs(content, m, classId, weaponType);
      const weapons = specs.filter((s) => s.slot === 'weapon');
      expect(weapons.map((s) => s.templateId), m.title).toEqual([`guide_${weaponType}`]);
      const t = content.itemTemplates.get(weapons[0]!.templateId)!;
      expect(classesFor(content, t), m.title).toContain(classId);
      expect(weapons[0]!.stats.length, m.title).toBeGreaterThan(0);
      expect(specs.length, m.title).toBe(1 + m.set.length + m.other.length);
    }
  });

  it('mẫu guide_* của Sát Thủ / Dược Sĩ mang cờ nghề như mọi món cùng nghề; 3 nghề cũ không mang cờ', () => {
    const of = (id: 'assassin' | 'alchemist') => content.classes.get(id)!.weapons.map((w) => `guide_${w}`);
    for (const t of content.itemTemplateList.filter((x) => x.id.startsWith('guide_')))
      expect([t.id, !!t.cls2Only, !!t.cls3Only]).toEqual([t.id, of('assassin').includes(t.id), of('alchemist').includes(t.id)]);
  });

  it('mẫu guide_* chỉ đến từ quà mốc: không rơi / bán ngẫu nhiên, không có công thức rèn', () => {
    const guides = content.itemTemplateList.filter((t) => t.id.startsWith('guide_'));
    expect(guides.filter((t) => !t.questOnly || t.craftOnly || t.setId)).toEqual([]);
    expect(JSON.stringify([...content.recipes.values()])).not.toContain('guide_');
    const rng = new Rng(hashSeed('k738'));
    for (const [classId, weaponType] of combos) {
      for (let level = 1; level <= 50; level += 7) {
        for (let i = 0; i < 20; i++) {
          expect(pickTemplate(content, rng, { level, classId, slot: 'weapon', weaponType })?.id ?? '').not.toMatch(/^guide_/);
        }
      }
    }
  });
});
