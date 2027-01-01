// K-251231-595 (N1 + luật 14): nút Trấn Phái đi ĐÚNG đường thật characterGear → Hero.applyGear → kitCombat → Hero.applyKit; mỗi khoá EFFECT_PARAMS vào hero đúng MỘT lần.
import { describe, expect, it } from 'vitest';
import { getContent, type ClassId } from '@/content';
import { EFFECT_PARAMS } from '@/content/talentSchemas';
import { baseStats } from '@/domain/character/stats';
import { kitCombat } from '@/domain/character/classKit';
import { talentEffectsOf, talentFlag, talentTreeOf } from '@/domain/character/talents';
import { characterGear, characterStats } from '@/domain/items/equipment';
import type { ItemRecord } from '@/domain/records';
import { Hero } from './hero';

const content = getContent();
type F = Record<string, true>;
const own = (cls: ClassId, ...ids: string[]): F => Object.fromEntries(ids.map((i) => [talentFlag(cls, i), true as const]));
const tplOf = (weaponType: string) => [...content.itemTemplates.values()].find((t) => t.weaponType === weaponType)!.id;
const items = (weaponType: string) => new Map([['w1', { id: 'w1', templateId: tplOf(weaponType), state: 'OWNED', stats: [], affixes: [] } as unknown as ItemRecord]]);
const ch = (classId: ClassId, flags: F) => ({ classId, level: 30, flags, equipment: { weapon: 'w1' } });

/** Đường thật như World: applyGear(characterGear) rồi applyKit(kitCombat với talentEffectsOf). */
function heroOf(cls: ClassId, weapon: string, flags: F): Hero {
  const h = new Hero({ x: 0, y: 0 }, baseStats(content.classes.get(cls)!, content.progression, 30), content.combat);
  h.applyGear(characterGear(content, ch(cls, flags), items(weapon)));
  h.applyKit(kitCombat(content, cls, 30, talentEffectsOf(content, cls, flags, weapon))!);
  return h;
}

describe('K-595 · đường thật cdr / manaRegen (N1: không cộng hai lần)', () => {
  const d = (cls: ClassId, weapon: string, ...ids: string[]) => ({ a: heroOf(cls, weapon, {}), b: heroOf(cls, weapon, own(cls, ...ids)) });
  it('Hộ Vệ cầm kiếm vk1.2: hồi chiêu giảm đúng 6 %', () => {
    const { a, b } = d('guardian', 'sword', 'vk1.2');
    expect(a.cdMul - b.cdMul).toBeCloseTo(0.06, 6);
  });
  it('Pháp Sư: vk1.2 (gậy) và ht1.1 mỗi nút +0,5 mana; ht1.2 giảm hồi chiêu 3 %', () => {
    const w = d('mage', 'wand', 'vk1.2');
    expect(w.b.manaRegen - w.a.manaRegen).toBeCloseTo(0.5, 6);
    const h1 = d('mage', 'wand', 'ht1.1');
    expect(h1.b.manaRegen - h1.a.manaRegen).toBeCloseTo(0.5, 6);
    const h2 = d('mage', 'wand', 'ht1.2');
    expect(h2.a.cdMul - h2.b.cdMul).toBeCloseTo(0.03, 6);
  });
  it('Sát Thủ cầm dao găm vk1.2 (Đao Nhanh): hồi chiêu giảm đúng 6 %', () => {
    const { a, b } = d('assassin', 'dagger', 'vk1.2');
    expect(a.cdMul - b.cdMul).toBeCloseTo(0.06, 6);
  });
});

/** Khoá → trường hero đọc được (delta kỳ vọng = đúng một lần). Khoá không có trường hero = thuộc stats (hp/def/baseSpeed) hoặc Lối / chiêu phụ. */
const FIELD: Record<string, (h: Hero) => number> = {
  cdr: (h) => -h.cdMul, manaRegen: (h) => h.manaRegen, rangedDamage: (h) => h.rangedMul, 'crit.rate': (h) => h.critRate, 'crit.mul': (h) => h.critMul,
  hpRegenPct: (h) => h.hpRegenPct, basicMul: (h) => h.basicMul, projSpeed: (h) => h.projSpeed, bounces: (h) => h.bounceAdd,
};
const STAT: Record<string, 'hp' | 'def' | 'speed'> = { hp: 'hp', def: 'def', baseSpeed: 'speed' };

describe('K-595 · luật 14: mọi khoá effect của nút Trấn Phái đi hero đúng một lần', () => {
  const classes: ClassId[] = ['guardian', 'mage', 'ranger', 'assassin', 'alchemist'];
  const seen = new Map<string, number>();
  it('mỗi nút V / H / Dòng-không-Lối: delta hero = δ (|δ| ≤ cap), không gấp đôi, không bằng 0', () => {
    for (const cls of classes) {
      const tree = talentTreeOf(content, cls)!;
      for (const b of tree.branches) {
        if (!(b.dir === 'V' || b.dir === 'H' || (b.dir === 'L' && !b.laneId))) continue;
        const weapon = (b.dir === 'V' ? b.weapon : cls === 'assassin' ? 'dagger' : cls === 'guardian' ? 'sword' : cls === 'mage' ? 'wand' : cls === 'alchemist' ? 'flask' : 'bow')!;
        for (const n of b.nodes) {
          if (!n.effect) continue;
          const e = n.effect;
          const want = Math.sign(e.delta) * Math.min(Math.abs(e.delta), e.cap);
          const label = `${cls} ${n.id} ${e.param}`;
          seen.set(e.param, (seen.get(e.param) ?? 0) + 1);
          if (FIELD[e.param]) {
            const a = heroOf(cls, weapon, {});
            const h = heroOf(cls, weapon, own(cls, n.id));
            expect(FIELD[e.param]!(h) - FIELD[e.param]!(a), label).toBeCloseTo(want, 6);
          } else if (STAT[e.param]) {
            const s0 = characterStats(content, ch(cls, {}), items(weapon))[STAT[e.param]!];
            const s1 = characterStats(content, ch(cls, own(cls, n.id)), items(weapon))[STAT[e.param]!];
            expect(s1 / s0 - 1, label).toBeCloseTo(want, 1);
          } else {
            // Khoá của Lối / chiêu phụ / hệ (dur, slow, jumps…): không vào Hero, đi qua weaponFx / lineFx; không được rò vào gear hay kit.
            const h = heroOf(cls, weapon, own(cls, n.id));
            const a = heroOf(cls, weapon, {});
            expect([h.cdMul, h.manaRegen, h.rangedMul, h.critRate, h.hpRegenPct, h.basicMul], label).toEqual([a.cdMul, a.manaRegen, a.rangedMul, a.critRate, a.hpRegenPct, a.basicMul]);
          }
        }
      }
    }
    // Báo cáo luật 14: khoá EFFECT_PARAMS đã có nút dùng.
    expect(EFFECT_PARAMS).toEqual(expect.arrayContaining([...seen.keys()]));
  });
});
