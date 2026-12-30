import { getContent } from '@/content';
import { Rng } from '@/core/rng';
import { uuidFrom } from '@/core/ids';
import { basePrice, getTemplate, usableByClass } from '../items/items';
import { chiSquare, CHI2_CRIT_001 } from '../testing/stats';
import { generateOffers, offerUsableNow, shopReferenceLevel } from './shop';

const content = getContent();
const ids = content.rarities.map((r) => r.id);

const make = (level: number, regions: string[], classId: 'guardian' | 'ranger' | 'mage', seed: string) => {
  const rng = new Rng(seed);
  const idRng = rng.fork('ids');
  return generateOffers(content, rng, { level, unlockedRegions: regions, classId }, 'v', () => uuidFrom(idRng));
};

describe('cửa hàng — sinh hàng', () => {
  it('cấp tham chiếu = min(cấp, trần vùng đã mở, 50)', () => {
    expect(shopReferenceLevel(content, { level: 14, unlockedRegions: ['village', 'forest'] })).toBe(10);
    expect(shopReferenceLevel(content, { level: 14, unlockedRegions: ['village', 'forest', 'crystal_mine'] })).toBe(14);
    expect(shopReferenceLevel(content, { level: 50, unlockedRegions: content.regions.map((r) => r.id) })).toBe(50);
  });

  it('8 ô; ≥ 4 món dùng được ngay; cấp ≤ tham chiếu + 3 và ≤ trần vùng; ≤ 2 món nghề khác; không pet/đồ chỉ-craft', () => {
    const cases = [
      { level: 1, regions: ['village', 'forest'] },
      { level: 8, regions: ['village', 'forest'] },
      { level: 10, regions: ['village', 'forest'] },
      { level: 17, regions: ['village', 'forest', 'crystal_mine'] },
      { level: 50, regions: content.regions.map((r) => r.id) },
    ];
    for (const cls of ['guardian', 'ranger', 'mage'] as const) {
      for (const c of cases) {
        const cap = Math.max(...c.regions.map((id) => content.regionById.get(id)!.levelRange?.[1] ?? 1));
        const R = Math.min(c.level, cap, 50);
        for (let i = 0; i < 200; i++) {
          const offers = make(c.level, c.regions, cls, `${cls}${c.level}-${i}`);
          expect(offers).toHaveLength(8);
          const ch = { level: c.level, classId: cls };
          expect(offers.filter((o) => offerUsableNow(content, ch, o)).length).toBeGreaterThanOrEqual(4);
          const other = offers.filter((o) => !usableByClass(content, getTemplate(content, o.templateId), cls));
          expect(other.length).toBeLessThanOrEqual(2);
          for (const o of offers) {
            expect(o.level).toBeLessThanOrEqual(Math.min(R + 3, cap, 50));
            expect(o.slot).not.toBe('pet');
            expect(getTemplate(content, o.templateId).craftOnly).toBe(false);
          }
        }
      }
    }
  });

  it('SHOP-05 · độ hiếm mỗi ô hội tụ 55/30/12/2,8/0,2 (χ² trên 1.000.000 ô)', () => {
    const w = content.shop.rarityWeights;
    const counts = ids.map(() => 0);
    for (let v = 0; v < 125_000; v++) for (const o of make(12, ['village', 'forest', 'crystal_mine'], 'mage', `v${v}`)) counts[ids.indexOf(o.rarity)]!++;
    expect(counts.reduce((a, b) => a + b, 0)).toBe(1_000_000);
    const r = chiSquare(counts, ids.map((id) => w[id] / 100));
    expect(r.stat).toBeLessThan(CHI2_CRIT_001[r.df]!);
    // Có ít nhất một bạch kim trong một lần mở ≈ 1 − 0,998^8 ≈ 1,59% (Input 15.3) — kiểm bằng tần suất ô.
    expect(counts[4]! / 1_000_000).toBeCloseTo(0.002, 3);
  }, 180_000); // 1 triệu ô tốn 30–80 s khi máy tải ~40 → trần 180 s; số mẫu giữ nguyên (độ tin cậy χ² không đổi)

  it('giá = nền(ô, cấp) × hệ số hiếm × 1,15 nếu bộ; có cả món bộ trong quầy', () => {
    let sets = 0;
    for (let i = 0; i < 300; i++) {
      for (const o of make(30, content.regions.map((r) => r.id), 'guardian', `set${i}`)) {
        const rar = content.rarityById.get(o.rarity)!.priceMultiplier;
        expect(o.price).toBe(Math.round(basePrice(content, o.slot, o.level) * rar * (o.setId ? 1.15 : 1)));
        if (o.setId) sets++;
      }
    }
    expect(sets).toBeGreaterThan(0);
  });
});
