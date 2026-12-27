// IN-45 pha 1: màu bộ + mốc 2..8 theo màu (cờ setTier). Cờ tắt = đường cũ y hệt.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import type { CharacterRecord, ItemRecord } from '../records';
import { characterPower } from '../character/power';
import { equipmentBonuses } from './equipment';
import { craftItemSpec, getTemplate, makeItemRecord } from './items';

const content = getContent();
let seq = 0;
const make = (templateId: string): ItemRecord =>
  makeItemRecord(craftItemSpec(content, { template: getTemplate(content, templateId), level: 10, rarity: 'common', forClass: 'guardian', variant: 'defense' }), {
    id: `it${++seq}`,
    charId: 'c1',
    source: 'DROP',
    now: seq,
  });
const SLOTS = ['helmet', 'armor', 'belt', 'pants', 'gloves', 'boots', 'necklace', 'ring'] as const;
const kit = (setId: string) => {
  const list = SLOTS.map((s) => make(`set_${setId}_${s}`));
  const items = new Map(list.map((i) => [i.id, i]));
  const wear = (n: number): Pick<CharacterRecord, 'equipment'> => ({ equipment: Object.fromEntries(list.slice(0, n).map((i) => [i.slot, i.id])) });
  return { items, wear };
};
const COLORS: [string, string, number][] = [
  ['forest_moss', 'uncommon', 1.1],
  ['swamp_mist', 'rare', 1.2],
  ['citadel_gear', 'legendary', 1.3],
];

describe('IN-45 · mốc bộ theo màu (cờ bật)', () => {
  for (const [setId, color, scale] of COLORS) {
    it(`${setId}: màu ${color}, hệ số ${scale}, mốc 2/4/6/8 đạt theo số ô`, () => {
      const { items, wear } = kit(setId);
      for (const [n, active] of [[1, []], [2, [2]], [3, [2]], [4, [2, 4]], [6, [2, 4, 6]], [7, [2, 4, 6]], [8, [2, 4, 6, 8]]] as [number, number[]][]) {
        const s = equipmentBonuses(content, wear(n), items, true).sets[0]!;
        expect(s.pieces).toBe(n);
        expect(s.color).toBe(color);
        expect(s.multiplier).toBe(scale);
        expect(s.active).toEqual(active);
        expect(s.next).toBe([2, 4, 6, 8].find((p) => p > n) ?? null);
      }
    });
  }

  it('bonus mốc 2 xanh = HP +8% × 1,1; mốc 8 cam có Giảm hồi chiêu 6% × 1,3', () => {
    const g = kit('forest_moss');
    const hp = equipmentBonuses(content, g.wear(2), g.items, true).mods.find((m) => m.source === 'set:forest_moss:2');
    expect(hp).toMatchObject({ stat: 'hp', kind: 'pct' });
    expect(hp!.value).toBeCloseTo(0.088, 6);
    const o = kit('citadel_gear');
    expect(equipmentBonuses(content, o.wear(8), o.items, true).extras.cdr).toBeCloseTo((0.04 + 0.06) * 1.3 + 0, 6);
  });

  it('bộ nghề (tím) giữ hiệu ứng đặc biệt mốc 6', () => {
    const g = kit('dawn_guard');
    const b = equipmentBonuses(content, g.wear(6), g.items, true);
    expect(b.sets[0]!.color).toBe('rare');
    expect(b.specials.map((s) => s.id)).toEqual(['periodic_shield']);
  });

  it('mốc 10/12 có trong dữ liệu nhưng chưa đạt được (pha 2): bộ 8 ô không có mốc kế sau 8', () => {
    for (const [setId] of COLORS) {
      expect(content.setTiers.colors[content.setTiers.setColor[setId]!]!.tiers.map((t) => t.pieces)).toEqual([2, 4, 6, 8, 10, 12]);
      const g = kit(setId);
      expect(equipmentBonuses(content, g.wear(8), g.items, true).sets[0]!.next).toBeNull();
    }
  });

  it('Chiến lực 8 ô: bật cờ không thấp hơn tắt cờ', () => {
    for (const [setId] of COLORS) {
      const g = kit(setId);
      const ch = { classId: 'guardian' as const, level: 10, equipment: g.wear(8).equipment };
      const on = characterPower(content, { ...ch, setTier: true }, g.items);
      const off = characterPower(content, ch, g.items);
      expect(on).toBeGreaterThanOrEqual(off);
      console.log(`[IN-45] ${setId} 8 ô Hộ vệ cấp 10: Chiến lực tắt ${off} → bật ${on}`);
    }
  });
});

describe('IN-45 · cờ tắt = như cũ', () => {
  it('cờ tắt: mốc 2/4/6 từ sets.json, không màu, hệ số theo độ hiếm trung bình', () => {
    const g = kit('forest_moss');
    const s = equipmentBonuses(content, g.wear(8), g.items).sets[0]!;
    expect(s.active).toEqual([2, 4, 6]);
    expect(s.color).toBeUndefined();
    expect(s.next).toBeUndefined();
    expect(s.multiplier).toBeCloseTo(1.0, 6); // common
  });
});
