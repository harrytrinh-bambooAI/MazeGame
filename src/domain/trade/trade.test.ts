import { getContent } from '@/content';
import { Rng } from '@/core/rng';
import { getTemplate, rollItemSpec, buyPrice } from '../items/items';
import { checkItemWire, tradeNeedsWarn, tradePriceTiers } from './trade';

const content = getContent();
const spec = (rarity: 'common' | 'rare' | 'legendary', lv = 5) =>
  rollItemSpec(content, new Rng('tr'), { template: getTemplate(content, 'forest_helmet'), level: lv, rarity, forClass: 'guardian' });

describe('trade · giá bậc & ItemWire', () => {
  it('3 bậc = 20/60/100% giá mua, làm tròn LÊN bội 5, tối thiểu 5, tăng dần (TRD-01 M-9)', () => {
    for (const r of ['common', 'rare', 'legendary'] as const) {
      const s = spec(r, 10);
      const t = tradePriceTiers(content, s);
      const ref = buyPrice(content, s);
      expect(t.every((g) => g % 5 === 0 && g >= 5)).toBe(true);
      expect([...t].sort((a, b) => a - b)).toEqual(t);
      expect(t[t.length - 1]).toBe(Math.max(5, Math.ceil(ref / 5) * 5));
      expect(t[0]).toBe(Math.max(5, Math.ceil((ref * 0.2) / 5) * 5));
    }
  });

  it('⚠ chỉ khi độ hiếm ≥ rare và giá < bậc 100% (TRD-01 M-11)', () => {
    const c = spec('common', 10);
    const r = spec('rare', 10);
    expect(tradeNeedsWarn(content, c, 5)).toBe(false);
    const tr = tradePriceTiers(content, r);
    expect(tradeNeedsWarn(content, r, tr[0]!)).toBe(true);
    expect(tradeNeedsWarn(content, r, tr[tr.length - 1]!)).toBe(false);
  });

  it('mọi món quay hợp lệ qua checkItemWire (nhiều hạt giống)', () => {
    for (let i = 0; i < 200; i++) {
      const s = rollItemSpec(content, new Rng(`w${i}`), { template: getTemplate(content, 'forest_helmet'), level: 1 + (i % 10), rarity: (['common', 'uncommon', 'rare', 'legendary', 'mythic'] as const)[i % 5]!, forClass: 'mage' });
      const w = { id: s.templateId, rarity: s.rarity, lv: s.level, lines: [...s.stats, ...s.affixes].map((l) => ({ s: l.stat, v: l.value })) };
      expect(checkItemWire(content, w).ok, JSON.stringify(w)).toBe(true);
    }
  });
});
