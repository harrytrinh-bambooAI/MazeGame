import { getContent } from '@/content';
import { Rng } from '@/core/rng';
import { getTemplate, rollItemSpec } from '../items/items';
import { checkItemWire } from './trade';

const content = getContent();
describe('trade · ItemWire', () => {
  it('mọi món quay hợp lệ qua checkItemWire (nhiều hạt giống)', () => {
    for (let i = 0; i < 200; i++) {
      const s = rollItemSpec(content, new Rng(`w${i}`), { template: getTemplate(content, 'forest_helmet'), level: 1 + (i % 10), rarity: (['common', 'uncommon', 'rare', 'legendary', 'mythic'] as const)[i % 5]!, forClass: 'mage' });
      const w = { id: s.templateId, rarity: s.rarity, lv: s.level, lines: [...s.stats, ...s.affixes].map((l) => ({ s: l.stat, v: l.value })) };
      expect(checkItemWire(content, w).ok, JSON.stringify(w)).toBe(true);
    }
  });
});
