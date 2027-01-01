// K-251231-963 (GT-6): thưởng 6 món bộ Bạn Thú Giáp (AC-099-7-3; đòn không hệ không cộng, PD-848).
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { kitPool } from '@/domain/character/classKit';
import { baseStats } from '@/domain/character/stats';
import { NO_GEAR, characterGear } from '@/domain/items/equipment';
import { craftItemSpec, getTemplate, makeItemRecord } from '@/domain/items/items';
import { parseAsciiLevel } from './level';
import { getSkill } from './skills';
import { NO_INPUT } from './types';
import { World } from './world';

const content = getContent();
const SET = { id: 'beast_friend' };

describe('bộ Bạn Thú Giáp', () => {
  it('AC-099-7-3: đủ 6 món = +8 % chiêu hệ Sinh Vật khi `elements` bật; 5 món, `elements` tắt hoặc đòn không hệ = 0', () => {
    const slots = ['helmet', 'armor', 'belt', 'pants', 'gloves', 'boots'] as const;
    const bonus = (n: number) => {
      const list = slots.slice(0, n).map((s) => makeItemRecord(craftItemSpec(content, { template: getTemplate(content, `set_${SET.id}_${s}`), level: 10, rarity: 'rare', forClass: 'beastmaster', variant: 'energy' }), { id: s, charId: 'c', source: 'DROP', now: 1 }));
      return characterGear(content, { equipment: Object.fromEntries(list.map((i) => [i.id, i.id])) }, new Map(list.map((i) => [i.id, i])), true).elementDamage;
    };
    expect([bonus(5), bonus(6)]).toEqual([0, 0.08]);
    const mul = (elements: boolean, element?: string) => {
      const w = new World(parseAsciiLevel('t', 'forest', 1, ['#####', '#.P.#', '#####']), content, { seed: 's', heroStats: baseStats(content.classes.get('beastmaster')!, content.progression, 10), ...(elements ? { elements: true } : {}) });
      w.hero.applyGear({ ...NO_GEAR, elementDamage: bonus(6) });
      return w.elementGearMul(element ? { element } : {});
    };
    expect([mul(true, 'sinhvat'), mul(false, 'sinhvat'), mul(true)]).toEqual([1.08, 1, 1]);
  });

  // K-260101-11 (K993 BT-10, TC-099-7-3): đòn chiêu thật, ATK 100.
  it.each([[5, true, 200], [6, true, 216], [6, false, 200]] as const)('%i món, elements %s: Gọi Sói thật trúng %i', (n, elements, want) => {
    const slots = ['helmet', 'armor', 'belt', 'pants', 'gloves', 'boots'] as const;
    const list = slots.slice(0, n).map((s) => makeItemRecord(craftItemSpec(content, { template: getTemplate(content, `set_${SET.id}_${s}`), level: 10, rarity: 'rare', forClass: 'beastmaster', variant: 'energy' }), { id: s, charId: 'c', source: 'DROP', now: 1 }));
    const gear = characterGear(content, { equipment: Object.fromEntries(list.map((i) => [i.id, i.id])) }, new Map(list.map((i) => [i.id, i])), true);
    const ground = ['###########', '#.........#', '#.P.......#', '#.........#', '###########'];
    const w = new World(parseAsciiLevel('t', 'forest', 1, ground), content, { seed: 's', classKit: true, heroStats: { ...baseStats(content.classes.get('beastmaster')!, content.progression, 50), atk: 100 }, ...(elements ? { elements: true } : {}) });
    w.enemies.length = 0;
    w.rng.next = () => 0.5;
    w.hero.applyGear({ ...NO_GEAR, elementDamage: gear.elementDamage });
    w.hero.atk = 100;
    const e = w.spawnEnemy('moss_wolf', 7, 2);
    Object.assign(e, { def: { ...e.def, speed: 0, chaseSpeed: 0, sightTiles: 0.01 }, hp: 1e7, maxHp: 1e7, defense: 0 });
    const skill = kitPool(content, 'beastmaster', 50, 'whistle').find((s) => s.id === 'kit_beastmaster_sinhvat_10')!;
    getSkill('beast_rush').release(w, skill, w.hero);
    for (let i = 0; i < 90; i++) w.step(NO_INPUT);
    expect(e.maxHp - e.hp).toBe(want);
  });
});
