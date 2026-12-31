// S97-15 (K-251231-674, C9): 2 bộ đồ Dược Sĩ × 13 mẫu (AC-097-8-1..5, 8-8, 8-9). Số thưởng bộ là [TẠM] (chưa có bảng riêng S97-04); chỉ Pháp Chế Bong Bóng có elementDamage 0,08 (Q-PO-7).
import { describe, expect, it } from 'vitest';
import { Rng } from '@/core/rng';
import { getContent, type ClassId } from '@/content';
import { characterGear, characterStats, NO_GEAR } from '@/domain/items/equipment';
import { craftItemSpec, getTemplate, makeItemRecord, pickTemplate, usableByClass } from '@/domain/items/items';
import { characterPower, powerOfStats } from '@/domain/character/power';
import type { CharacterRecord, ItemRecord } from '@/domain/records';

const content = getContent();
const SETS = { doctor_firefly: 'yduoc', bubble_lab: 'doc' } as const;
const SLOTS = ['helmet', 'armor', 'belt', 'pants', 'gloves', 'boots'] as const;
let seq = 0;
const make = (templateId: string, rarity: string): ItemRecord =>
  makeItemRecord(craftItemSpec(content, { template: getTemplate(content, templateId), level: 10, rarity: rarity as never, forClass: 'alchemist', variant: 'energy' }), { id: `a${++seq}`, charId: 'c1', source: 'DROP', now: seq });
const wear = (set: string, n: number, rarity: string) => {
  const list = SLOTS.slice(0, n).map((s) => make(`set_${set}_${s}`, rarity));
  return { items: new Map(list.map((i) => [i.id, i])), equipment: Object.fromEntries(list.map((it, i) => [SLOTS[i], it.id])) as CharacterRecord['equipment'] };
};

describe('S97-15 · 2 bộ đồ Dược Sĩ', () => {
  it.each(Object.entries(SETS))('%s: classAffinity alchemist, hệ %s, 10 ô đồ mặc + 3 vũ khí = 13 mẫu', (id, el) => {
    const set = content.sets.get(id)!;
    expect(set.classAffinity).toBe('alchemist');
    expect((set as { element?: string }).element).toBe(el);
    const mine = content.itemTemplateList.filter((t) => t.setId === id);
    expect(mine).toHaveLength(13);
    expect(mine.filter((t) => t.slot !== 'weapon').map((t) => t.id).sort()).toEqual(['armor', 'belt', 'boots', 'cloak', 'gloves', 'helmet', 'necklace', 'pants', 'ring', 'ring2'].map((s) => `set_${id}_${s}`).sort());
    expect(mine.filter((t) => t.slot === 'weapon').map((t) => t.weaponType).sort()).toEqual(['bubbler', 'cauldron', 'flask']);
    expect(content.setTiers.bySet[id]).toBeTruthy();
    for (const m of ['2', '4', '6', '8', '10', '12']) expect(content.setTiers.bySet[id]![m], `${id}/${m}`).toBeTruthy();
    expect(content.setTiers.pieces2.stat[id]).toBeTruthy();
  });
  it('tổng 2 bộ = 26 mẫu, đều cls3Only', () => {
    const mine = content.itemTemplateList.filter((t) => t.setId === 'doctor_firefly' || t.setId === 'bubble_lab');
    expect(mine).toHaveLength(26);
    for (const t of mine) expect(t.cls3Only, t.id).toBe(true);
  });
  it('4 nghề cũ không mặc / không rơi mẫu Dược Sĩ (AC-097-8-2, 8-8); Dược Sĩ rơi được ≥ 1 mẫu mỗi bộ', () => {
    for (const c of ['guardian', 'ranger', 'mage', 'assassin'] as ClassId[]) {
      for (const id of Object.keys(SETS)) for (const wp of ['flask', 'cauldron', 'bubbler']) expect(usableByClass(content, getTemplate(content, `set_${id}_${wp}`), c), `${c}/${id}/${wp}`).toBe(false); // vũ khí khoá theo loại; đồ mặc khoá bằng cờ cls3Only ở bảng rơi, như bộ Sát Thủ
      for (let lv = 5; lv <= 50; lv += 5) for (let i = 0; i < 150; i++) expect(pickTemplate(content, new Rng(`s${c}${lv}${i}`), { level: lv, classId: i % 2 ? c : null })?.cls3Only, `${c}${lv}`).toBeFalsy();
    }
    const got = new Set<string>();
    for (let lv = 10; lv <= 50; lv += 10) for (let i = 0; i < 400; i++) got.add(pickTemplate(content, new Rng(`a${lv}${i}`), { level: lv, classId: 'alchemist' })!.id);
    for (const id of Object.keys(SETS)) expect([...got].some((x) => x.startsWith(`set_${id}_`)), id).toBe(true);
  });
  it('Pháp Chế Bong Bóng 6 món = +0,08 elementDamage (mọi bậc màu); 5 món 0; Thầy Thuốc Đom Đóm không có elementDamage; chiến lực = chỉ số chính', () => {
    for (const r of ['uncommon', 'rare', 'legendary', 'mythic']) {
      const g6 = wear('bubble_lab', 6, r);
      const g5 = wear('bubble_lab', 5, r);
      const f6 = wear('doctor_firefly', 6, r);
      for (const tierOn of [true, false]) {
        expect(characterGear(content, { equipment: g6.equipment }, g6.items, tierOn).elementDamage).toBeCloseTo(0.08, 9);
        expect(characterGear(content, { equipment: g5.equipment }, g5.items, tierOn).elementDamage).toBe(0);
        expect(characterGear(content, { equipment: f6.equipment }, f6.items, tierOn).elementDamage).toBe(0);
      }
      const ch = { classId: 'alchemist' as const, level: 10, equipment: g6.equipment };
      expect(characterPower(content, ch, g6.items)).toBe(powerOfStats(characterStats(content, ch, g6.items)));
    }
    expect(NO_GEAR.elementDamage).toBe(0);
  });
});
