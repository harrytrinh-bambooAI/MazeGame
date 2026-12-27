import { getContent, type Content, type LootSourceKind } from '@/content';
import { Rng } from '@/core/rng';
import { usableByClass, getTemplate } from '../items/items';
import { chiSquare, CHI2_CRIT_001 } from '../testing/stats';
import { rollLoot, rollRarity } from './loot';

const content: Content = { ...getContent(), loot: { ...getContent().loot, lootLive: false } }; // K-251: bảng cũ (cờ lootLive tắt)
const ids = content.rarities.map((r) => r.id);

describe('LOOT · bảng 13.2', () => {
  it.each(['enemy', 'elite', 'boss', 'chest', 'treasure'] as LootSourceKind[])('độ hiếm %s hội tụ về cấu hình (χ², 400k mẫu)', (kind) => {
    const w = content.loot.sources[kind].rarityWeights;
    const rng = new Rng(`rar-${kind}`);
    const counts = ids.map(() => 0);
    for (let i = 0; i < 400_000; i++) counts[ids.indexOf(rollRarity(content, rng, w))]!++;
    const r = chiSquare(counts, ids.map((id) => w[id] / 100));
    expect(r.zeroViolations).toBe(0); // boss / kho báu: không bao giờ ra Trắng
    expect(r.stat).toBeLessThan(CHI2_CRIT_001[r.df]!);
  });

  it('tách "có đồ không": quái thường ~20%, tinh anh ~60%, boss luôn ≥ 1 món hợp nghề', () => {
    const rate = (kind: LootSourceKind) => {
      let n = 0;
      for (let i = 0; i < 20_000; i++) n += rollLoot(content, new Rng(`${kind}${i}`), { kind, level: 5, classId: 'mage' }).equipment.length > 0 ? 1 : 0;
      return n / 20_000;
    };
    expect(rate('enemy')).toBeCloseTo(0.2, 1);
    expect(rate('elite')).toBeCloseTo(0.6, 1);
    for (let i = 0; i < 500; i++) {
      const l = rollLoot(content, new Rng(`boss${i}`), { kind: 'boss', level: 10, classId: 'mage' });
      expect(l.equipment.length).toBeGreaterThanOrEqual(1);
      expect(usableByClass(content, getTemplate(content, l.equipment[0]!.templateId), 'mage')).toBe(true);
      expect(l.equipment.every((e) => e.rarity !== 'common')).toBe(true);
    }
  });

  it('đồ rơi không bao giờ là món chỉ-craft hoặc pet; cấp đúng cấp nguồn', () => {
    for (let i = 0; i < 2000; i++) {
      const l = rollLoot(content, new Rng(`x${i}`), { kind: 'treasure', level: 1 + (i % 50), classId: 'ranger' });
      for (const e of l.equipment) {
        const t = getTemplate(content, e.templateId);
        expect(t.craftOnly).toBe(false);
        expect(e.slot).not.toBe('pet');
        expect(e.level).toBe(1 + (i % 50));
      }
    }
  });
});
