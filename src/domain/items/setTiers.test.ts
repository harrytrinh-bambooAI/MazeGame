// SET-TIER-COLOR v1.00: nấc theo MÀU (màu thấp nhất trong k món tốt nhất), mốc 2 = 2/3/4/5%, luôn đủ 6 mốc. Cờ tắt = đường cũ y hệt.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import type { CharacterRecord, ItemRecord } from '../records';
import { characterPower } from '../character/power';
import { equipmentBonuses, setBonusTable } from './equipment';
import { craftItemSpec, getTemplate, makeItemRecord } from './items';

const content = getContent();
let seq = 0;
const make = (templateId: string, rarity: string): ItemRecord =>
  makeItemRecord(craftItemSpec(content, { template: getTemplate(content, templateId), level: 10, rarity: rarity as never, forClass: 'guardian', variant: 'defense' }), {
    id: `it${++seq}`,
    charId: 'c1',
    source: 'DROP',
    now: seq,
  });
const SLOTS = ['helmet', 'armor', 'belt', 'pants', 'gloves', 'boots', 'necklace', 'ring', 'ring2', 'cloak', 'weapon', 'shield'] as const;
const MAXN = SLOTS.length;
/** Mẫu của bộ cho từng ô: Nhẫn 2 dùng mẫu Nhẫn; ô tay = vũ khí 1 tay của bộ + khiên của bộ (12 món = 10 ô đồ + 1 tay + khiên). */
const tpl = (setId: string, slot: string): string => {
  if (slot === 'ring2') return `set_${setId}_ring`;
  if (slot === 'shield') return `set_${setId}_shield`;
  if (slot === 'weapon') return [...content.itemTemplates.values()].find((t) => t.setId === setId && t.slot === 'weapon' && content.weaponTypes.get(t.weaponType!)?.hands === 1)!.id;
  return `set_${setId}_${slot}`;
};
/** rarities[i] = độ hiếm món ô i (theo SLOTS); số món mặc = rarities.length. */
const kit = (setId: string, rarities: string[]) => {
  const list = rarities.map((r, i) => make(tpl(setId, SLOTS[i]!), r));
  return { items: new Map(list.map((i) => [i.id, i])), equipment: Object.fromEntries(list.map((it, i) => [SLOTS[i], it.id])) as CharacterRecord['equipment'] };
};
const bonus = (setId: string, r: string[]) => {
  const g = kit(setId, r);
  return { ...equipmentBonuses(content, { equipment: g.equipment }, g.items, true), g };
};

describe('SET-TIER-COLOR · nấc theo màu (§1.2)', () => {
  it('ví dụ Mia 👑👑★★⬢⬢: mốc 2 = 👑 +5% Tấn công, mốc 4 = ★, mốc 6 = ⬢', () => {
    const b = bonus('citadel_gear', ['mythic', 'mythic', 'legendary', 'legendary', 'rare', 'rare']);
    const s = b.sets[0]!;
    expect(s.tiers).toEqual({ 2: 'mythic', 4: 'legendary', 6: 'rare' });
    expect(s.active).toEqual([2, 4, 6]);
    expect(s.color).toBe('rare'); // mốc cao nhất đang bật
    const m2 = b.mods.find((m) => m.source === 'set:citadel_gear:2')!;
    expect(m2).toMatchObject({ stat: 'atk', kind: 'pct' });
    expect(m2.value).toBeCloseTo(0.08 * 1.4 + 0.05, 9); // Tấn công 8% × 1,4 + thưởng nấc Huyền thoại 5%
    expect(b.mods.find((m) => m.source === 'set:citadel_gear:4')!.value).toBeCloseTo(0.1 * 1.3, 9); // Phòng thủ 10% × 1,3 (Hoàng kim)
    expect(b.mods.filter((m) => m.source === 'set:citadel_gear:6').map((m) => m.value.toFixed(3)).sort()).toEqual(['0.048', '0.144']); // atk 12%, speed 4% × 1,2 (Tím)
  });

  it('đổi 1 món Tím → Hoàng kim: mốc 6 lên ★', () => {
    const s = bonus('citadel_gear', ['mythic', 'mythic', 'legendary', 'legendary', 'legendary', 'rare']).sets[0]!;
    expect(s.tiers![6]).toBe('rare');
    expect(bonus('citadel_gear', ['mythic', 'mythic', 'legendary', 'legendary', 'legendary', 'legendary']).sets[0]!.tiers![6]).toBe('legendary');
  });

  it('thứ tự mặc không đổi kết quả; 7 món: mốc 8 không bật; món Thường tính nấc Xanh', () => {
    const s = bonus('citadel_gear', ['rare', 'mythic', 'common', 'legendary', 'mythic', 'rare', 'legendary']).sets[0]!;
    expect(s.tiers).toEqual({ 2: 'mythic', 4: 'legendary', 6: 'rare' });
    expect(s.active).toEqual([2, 4, 6]);
    expect(bonus('citadel_gear', ['common', 'common']).sets[0]!.tiers).toEqual({ 2: 'uncommon' });
  });

  it('8 món Xanh: mọi mốc nấc Xanh, mốc 2 = +2%, mốc kế sau 8 là 10 (bộ có 12 ô)', () => {
    const b = bonus('forest_moss', Array(8).fill('uncommon'));
    const s = b.sets[0]!;
    expect(s.active).toEqual([2, 4, 6, 8]);
    expect(Object.values(s.tiers!).every((t) => t === 'uncommon')).toBe(true);
    expect(b.mods.find((m) => m.source === 'set:forest_moss:2')!.value).toBeCloseTo(0.06 * 1.1 + 0.02, 9); // HP 6% × 1,1 + thưởng nấc Xanh 2%
    expect(s.next).toBe(10);
  });

  it('mốc 8 theo từng bộ × hệ số nấc: Bánh Răng Huyền thoại = Tấn công +7,0%, Phòng thủ +4,2%', () => {
    const b = bonus('citadel_gear', Array(8).fill('mythic'));
    const at = (st: string) => b.mods.find((m) => m.source === 'set:citadel_gear:8' && m.stat === st)!.value;
    expect(at('atk')).toBeCloseTo(0.07, 9);
    expect(at('def')).toBeCloseTo(0.042, 9);
  });

  it('bộ nghề giữ hiệu ứng đặc biệt mốc 6, không phụ thuộc nấc', () => {
    expect(bonus('dawn_guard', Array(6).fill('rare')).specials.map((s) => s.id)).toEqual(['periodic_shield']);
  });
});

describe('SET-TIER-COLOR · bảng luôn đủ 6 mốc (§2)', () => {
  it('setBonusTable: mọi bộ có 6 mốc 2/4/6/8/10/12; mốc nào quá số ô của bộ đánh needSlot', () => {
    for (const set of content.sets.values()) {
      if (!content.setTiers.pieces2.stat[set.id]) continue;
      const t = setBonusTable(content, set, true);
      expect(t.bonuses.map((b) => b.pieces)).toEqual([2, 4, 6, 8, 10, 12]);
      expect(t.bonuses.filter((b) => b.needSlot).map((b) => b.pieces)).toEqual(set.slots.length >= 12 ? [] : [10, 12].filter((k) => k > set.slots.length));
    }
  });

  it('mốc 12 phụ theo nấc: Xanh không có, Tím −4% chi phí chiêu, Huyền thoại −10% + hồi mana 1', () => {
    const set = content.sets.get('starlight')!;
    const eff = (tier: string) => setBonusTable(content, set, true, { 12: tier }).bonuses.find((b) => b.pieces === 12)!.effects as { stat: string; value: number }[];
    expect(eff('uncommon').some((e) => e.stat === 'manaRegen')).toBe(false);
    expect(eff('rare').filter((e) => e.stat === 'skillCost').map((e) => e.value)).toContain(-0.04);
    expect(eff('mythic').find((e) => e.stat === 'manaRegen')!.value).toBe(1);
  });

  it('cờ tắt: bảng sets.json cũ (2/4/6), không nấc, hệ số theo độ hiếm trung bình', () => {
    const g = kit('forest_moss', Array(8).fill('common'));
    const s = equipmentBonuses(content, { equipment: g.equipment }, g.items).sets[0]!;
    expect(s.active).toEqual([2, 4, 6]);
    expect(s.color).toBeUndefined();
    expect(s.tiers).toBeUndefined();
    expect(s.multiplier).toBeCloseTo(1.0, 6);
    expect(setBonusTable(content, content.sets.get('forest_moss')!, false).tiered).toBe(false);
  });

  it('Chiến lực 8 ô Xanh Hộ vệ cấp 10: bật cờ ≥ tắt cờ, mọi bộ', () => {
    for (const set of content.sets.values()) {
      const g = kit(set.id, Array(8).fill('uncommon'));
      const ch = { classId: 'guardian' as const, level: 10, equipment: g.equipment };
      const on = characterPower(content, { ...ch, setTier: true }, g.items);
      const off = characterPower(content, ch, g.items);
      expect(on, set.id).toBeGreaterThanOrEqual(off);
    }
  });
});

describe('SET-TIER-COLOR v1.02 · không chỉ số nào lùi so với luật cũ (cùng màu)', () => {
  const TIERS = ['uncommon', 'rare', 'legendary', 'mythic'];
  /** Cộng dồn mọi chỉ số bộ (mods nguồn set:* theo chỉ số/loại + extras). */
  const totals = (b: ReturnType<typeof equipmentBonuses>) => {
    const m: Record<string, number> = {};
    for (const x of b.mods) if (x.source.startsWith('set:')) m[`${x.stat}|${x.kind}`] = (m[`${x.stat}|${x.kind}`] ?? 0) + x.value;
    for (const [k, v] of Object.entries(b.extras)) m[`extra:${k}`] = v;
    return m;
  };
  it('9 bộ × 4 nấc × mọi số món 2..12: mọi chỉ số bật cờ ≥ tắt cờ (hơn cũ đúng phần mốc mới + thưởng nấc)', () => {
    let cells = 0;
    for (const set of content.sets.values()) {
      for (const tier of TIERS) {
        for (let n = 2; n <= Math.min(MAXN, set.slots.length); n++) { // Bóng Đêm Sao có 11 ô (không khiên)
          const g = kit(set.id, Array(n).fill(tier));
          const on = totals(equipmentBonuses(content, { equipment: g.equipment }, g.items, true));
          const off = totals(equipmentBonuses(content, { equipment: g.equipment }, g.items, false));
          // luật cũ của sets.json chỉ có mốc 2/4/6: chỉ so chỉ số có ở bản cũ (sau mốc 6 bản mới còn hơn)
          for (const [k, v] of Object.entries(off)) {
            if (k.startsWith('extra:') && k !== 'extra:cdr' && k !== 'extra:rangedDamage' && k !== 'extra:skillCost') continue;
            if (k === 'extra:skillCost') expect(on[k] ?? 0, `${set.id} ${tier} ${n} món ${k}`).toBeLessThanOrEqual(v + 1e-9); // âm = rẻ hơn = tốt hơn
            else expect(on[k] ?? 0, `${set.id} ${tier} ${n} món ${k}`).toBeGreaterThanOrEqual(v - 1e-9);
          }
          cells++;
        }
      }
    }
    expect(cells).toBe(8 * 4 * 11 + 4 * 10); // 8 bộ 12 ô + Bóng Đêm Sao 11 ô (n = 2..11)
  });
});

// K-251231-611 (AC-096-9-3): Bóng Đêm Sao đổi màu theo hệ Ám qua 4 nấc; bộ khác (gồm 3 bộ nghề cũ) giữ màu nấc chung.
describe('K-251231-611 · màu nấc theo hệ Ám', async () => {
  const { tierColor } = await import('@/ui/setBenefits');
  const app = { content } as unknown as Parameters<typeof tierColor>[0];
  const order = content.setTiers.tierOrder;
  it('Bóng Đêm Sao: 4 màu Ám riêng, khác nhau, khác màu chung', () => {
    const am = order.map((t) => tierColor(app, t, 'shadow_star'));
    expect(am).toEqual(['#8676EA', '#A399FF', '#C6BFFF', '#EEEBFF']);
    expect(new Set(am).size).toBe(4);
    order.forEach((t, i) => expect(am[i]).not.toBe(content.setTiers.tiers[t]!.color));
  });
  it('3 bộ nghề cũ + mọi bộ không hệ giữ nguyên màu nấc chung', () => {
    for (const set of content.sets.values()) {
      if (set.id === 'shadow_star') continue;
      for (const t of order) expect(tierColor(app, t, set.id)).toBe(content.setTiers.tiers[t]!.color);
    }
    for (const id of ['dawn_guard', 'wind_traveler', 'starlight']) expect(tierColor(app, 'rare', id)).toBe('#B266FF');
    expect(tierColor(app, 'mythic')).toBe('#F2FBFF');
  });
});
