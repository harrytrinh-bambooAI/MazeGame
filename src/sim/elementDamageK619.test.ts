// K-619 / AC-096-9-6 (PD-652): 6 món Bóng Đêm Sao = +8 % sát thương chiêu hệ Ám, chỉ khi `elements` bật; không theo bậc màu; chiến lực không đổi.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { characterPower, powerOfStats } from '@/domain/character/power';
import { characterGear, characterStats, equipmentBonuses, NO_GEAR } from '@/domain/items/equipment';
import { craftItemSpec, getTemplate, makeItemRecord } from '@/domain/items/items';
import type { CharacterRecord, ItemRecord } from '@/domain/records';
import { Enemy } from './enemy';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { NO_INPUT } from './types';
import { World } from './world';

const content = getContent();
const stats = baseStats(content.classes.get('assassin')!, content.progression, 5);
const MAP = ['###################', '#.................#', '#.................#', '#.................#', '#........P........#', '#.................#', '#.................#', '#.................#', '###################'];
const mk = (elements: boolean, elementDamage: number) => {
  const w = new World(parseAsciiLevel('t', 'forest', 1, MAP), content, { seed: 's', heroStats: stats, ...(elements ? { elements: true } : {}) });
  w.hero.applyGear({ ...NO_GEAR, elementDamage });
  return w;
};
function foe(w: World): Enemy {
  const h = w.hero;
  const e = w.spawnEnemy('moss_wolf', Math.floor((h.pos.x + 3 * TILE) / TILE), Math.floor(h.pos.y / TILE));
  e.hp = e.maxHp = 1e9;
  e.defense = 0;
  w.step(NO_INPUT);
  w.drainEvents();
  return e;
}
const dmg = (elements: boolean, elementDamage: number, element?: string) => {
  const w = mk(elements, elementDamage);
  const e = foe(w);
  w.hitEnemy(e, 100000, w.hero.pos, 0, 0, element ? { element } : undefined);
  return e.maxHp - e.hp;
};

let seq = 0;
const make = (templateId: string, rarity: string): ItemRecord =>
  makeItemRecord(craftItemSpec(content, { template: getTemplate(content, templateId), level: 10, rarity: rarity as never, forClass: 'assassin', variant: 'defense' }), { id: `k${++seq}`, charId: 'c1', source: 'DROP', now: seq });
const SLOTS = ['helmet', 'armor', 'belt', 'pants', 'gloves', 'boots'] as const;
const wear = (n: number, rarity: string) => {
  const list = SLOTS.slice(0, n).map((s) => make(`set_shadow_star_${s}`, rarity));
  return { items: new Map(list.map((i) => [i.id, i])), equipment: Object.fromEntries(list.map((it, i) => [SLOTS[i], it.id])) as CharacterRecord['equipment'] };
};

describe('K-619 elementDamage (PD-652)', () => {
  it('dữ liệu: mốc 6 có skillCost −0,05 và elementDamage 0,08 ở sets.json lẫn setTiers', () => {
    const six = content.sets.get('shadow_star')!.bonuses.find((b) => b.pieces === 6)!.effects;
    expect(six).toContainEqual({ stat: 'skillCost', kind: 'pct', value: -0.05 });
    expect(six).toContainEqual({ stat: 'elementDamage', kind: 'pct', value: 0.08 });
    expect(content.setTiers.bySet.shadow_star!['6']).toEqual({ skillCost: -0.05, elementDamage: 0.08 });
  });
  it('đủ 6 món + elements bật: chiêu Ám +8 %', () => {
    expect(dmg(true, 0.08, 'am')).toBe(Math.round((dmg(true, 0, 'am') / 1) * 1.08));
  });
  it('elements tắt → 0', () => {
    expect(dmg(false, 0.08, 'am')).toBe(dmg(false, 0, 'am'));
  });
  it('5 món (gear 0) → 0', () => {
    expect(dmg(true, 0, 'am')).toBe(dmg(true, 0, undefined));
  });
  it('chiêu không phải Ám → 0', () => {
    expect(dmg(true, 0.08, 'set')).toBe(dmg(true, 0, 'set'));
    expect(dmg(true, 0.08, undefined)).toBe(dmg(true, 0, undefined));
  });
  it('trang bị thật: 6 món +0,08, 5 món 0, không đổi theo bậc màu (cờ nấc bật/tắt); chiến lực không đổi', () => {
    for (const r of ['uncommon', 'rare', 'legendary', 'mythic']) {
      const g6 = wear(6, r);
      const g5 = wear(5, r);
      for (const tierOn of [true, false]) {
        expect(characterGear(content, { equipment: g6.equipment }, g6.items, tierOn).elementDamage).toBeCloseTo(0.08, 9);
        expect(characterGear(content, { equipment: g5.equipment }, g5.items, tierOn).elementDamage).toBe(0);
      }
      const b = equipmentBonuses(content, { equipment: g6.equipment }, g6.items, true);
      expect(b.extras.elementDamage).toBeCloseTo(0.08, 9);
      const ch = { classId: 'assassin' as const, level: 10, equipment: g6.equipment };
      // Chiến lực chỉ từ 5 chỉ số chính: khoá phụ mới không lọt vào, sai số 0.
      expect(characterPower(content, ch, g6.items)).toBe(powerOfStats(characterStats(content, ch, g6.items)));
      expect(characterPower(content, { ...ch, setTier: true }, g6.items)).toBe(powerOfStats(characterStats(content, { ...ch, setTier: true }, g6.items)));
    }
  });
});
