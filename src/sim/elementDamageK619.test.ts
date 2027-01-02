// K-619 / AC-096-9-6 (PD-652): 6 món Bóng Đêm Sao = +8 % sát thương chiêu hệ Ám, chỉ khi `elements` bật; không theo bậc màu; chiến lực không đổi.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { characterPower, powerOfStats } from '@/domain/character/power';
import { characterGear, characterStats, equipmentBonuses, NO_GEAR } from '@/domain/items/equipment';
import { craftItemSpec, getTemplate, makeItemRecord } from '@/domain/items/items';
import type { CharacterRecord, ItemRecord } from '@/domain/records';
import { bossArena } from './bossArenas';
import { Enemy } from './enemy';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { getSkill } from './skills';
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
  (e as { def: unknown }).def = { ...e.def, element: undefined }; // bài này đo thưởng bộ, không đo khắc chế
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

  // K-626 (Ben K-623 L1): thưởng hệ Ám phải áp cả lên BOSS, qua cả đạn lẫn chiêu strike.
  const bossDmg = (via: 'strike' | 'shot', elements: boolean, elementDamage: number, element?: string) => {
    const w = new World(bossArena('forest', 10)!.level, content, { seed: 'k626', heroStats: stats, ...(elements ? { elements: true } : {}) });
    w.hero.applyGear({ ...NO_GEAR, elementDamage });
    const b = w.boss!;
    b.hp = b.maxHp = 1e9;
    w.hero.pos.x = b.pos.x - 150;
    w.hero.pos.y = b.pos.y;
    for (let i = 0; i < 1800 && b.invulnerable; i++) {
      w.hero.hp = w.hero.maxHp;
      w.step(NO_INPUT);
    }
    expect(b.invulnerable).toBe(false);
    w.drainEvents();
    const before = b.hp;
    if (via === 'strike') w.strikes.push({ at: w.time, x: b.pos.x, y: b.pos.y, r: 40, dmg: 100000, fx: 'slash', seat: 0, ...(element ? { element } : {}) } as never);
    else w.heroShots.push({ id: 99, ownerSeat: 0, pos: { ...b.pos }, prev: { ...b.pos }, vel: { x: 0, y: 0 }, radius: 6, damage: 100000, rangeLeft: 600, pierceLeft: 0, hit: new Set<number>(), fx: 'x', aoeRadius: 0, aoeDamage: 0, stunMs: 0, healPct: 0, bounceLeft: 0, bounceDamage: 0, bounceRange: 0, pierceMul: 1, ...(element ? { element } : {}) } as never);
    w.step(NO_INPUT);
    return before - b.hp;
  };
  it.each(['strike', 'shot'] as const)('K-626 boss qua %s: Ám +8 %, elements tắt / không phải Ám → 0', (via) => {
    const base = bossDmg(via, true, 0, 'am');
    expect(base).toBeGreaterThan(0);
    expect(bossDmg(via, true, 0.08, 'am')).toBeGreaterThan(base);
    expect(bossDmg(via, true, 0.08, 'am') / base).toBeCloseTo(1.08, 2);
    expect(bossDmg(via, false, 0.08, 'am')).toBe(bossDmg(via, false, 0, 'am'));
    expect(bossDmg(via, true, 0.08, 'set')).toBe(bossDmg(via, true, 0, 'set'));
    expect(bossDmg(via, true, 0.08, undefined)).toBe(bossDmg(via, true, 0, undefined));
  });

  // S97-14 (AC-097-8-5 / 8-7, PD-670): thưởng 6 món Pháp Chế Bong Bóng = +8 % chiêu Độc dược (`doc`), áp cả boss; Y dược không có hệ nhận thưởng.
  it('S97-14 Độc dược: elementDamage +8 % lên quái, elements tắt / Y dược / không hệ → 0', () => {
    const base = dmg(true, 0, 'doc');
    expect(dmg(true, 0.08, 'doc')).toBe(Math.round(base * 1.08));
    expect(dmg(false, 0.08, 'doc')).toBe(dmg(false, 0, 'doc'));
    expect(dmg(true, 0.08, 'yduoc')).toBe(dmg(true, 0, 'yduoc'));
    expect(dmg(true, 0.08, undefined)).toBe(dmg(true, 0, undefined));
  });
  it.each(['strike', 'shot'] as const)('S97-14 Độc dược lên boss qua %s: ×1,08 như quái thường; tắt elements / Y dược → ×1', (via) => {
    const base = bossDmg(via, true, 0, 'doc');
    expect(base).toBeGreaterThan(0);
    expect(bossDmg(via, true, 0.08, 'doc') / base).toBeCloseTo(1.08, 2);
    expect(bossDmg(via, false, 0.08, 'doc')).toBe(bossDmg(via, false, 0, 'doc'));
    expect(bossDmg(via, true, 0.08, 'yduoc')).toBe(bossDmg(via, true, 0, 'yduoc'));
  });

  // K-260101-304: Sấm Rền (`slam`) và lướt đánh (`dash`, cả ngang qua lẫn sau lưng) lên boss cũng phải ăn thưởng bộ theo hệ.
  const skillBossDmg = (behavior: 'slam' | 'dash', behind: boolean, elements: boolean, elementDamage: number, element?: string) => {
    const w = new World(bossArena('forest', 10)!.level, content, { seed: 'k304', heroStats: stats, ...(elements ? { elements: true } : {}) });
    w.hero.applyGear({ ...NO_GEAR, elementDamage });
    const b = w.boss!;
    b.hp = b.maxHp = 1e9;
    w.hero.pos.x = b.pos.x - 150;
    w.hero.pos.y = b.pos.y;
    for (let i = 0; i < 1800 && b.invulnerable; i++) {
      w.hero.hp = w.hero.maxHp;
      w.step(NO_INPUT);
    }
    expect(b.invulnerable).toBe(false);
    w.drainEvents();
    w.hero.pos.x = b.pos.x - (b.radius + 40);
    w.hero.pos.y = b.pos.y;
    w.hero.setFacing(1, 0);
    const before = b.hp;
    const params = behavior === 'slam' ? { radius: 96, damageMul: 20 } : { tiles: 2, damageMul: 20, ...(behind ? { behind: 1 } : {}) };
    getSkill(behavior).release(w, { id: 'k304', behavior, params, ...(element ? { element } : {}) } as never, w.hero);
    return before - b.hp;
  };
  it.each([
    ['slam', false],
    ['dash', false],
    ['dash', true],
  ] as const)('K-304 boss qua %s (sau lưng: %s): Ám / Độc dược +8 %; tắt / hệ khác / không hệ → ×1', (behavior, behind) => {
    for (const el of ['am', 'doc', 'sinhvat']) {
      const base = skillBossDmg(behavior, behind, true, 0, el);
      expect(base).toBeGreaterThan(0);
      expect(skillBossDmg(behavior, behind, true, 0.08, el) / base).toBeCloseTo(1.08, 2);
      expect(skillBossDmg(behavior, behind, false, 0.08, el)).toBe(skillBossDmg(behavior, behind, false, 0, el));
    }
    expect(skillBossDmg(behavior, behind, true, 0.08, 'set')).toBe(skillBossDmg(behavior, behind, true, 0, 'set'));
    expect(skillBossDmg(behavior, behind, true, 0.08, undefined)).toBe(skillBossDmg(behavior, behind, true, 0, undefined));
  });
});
