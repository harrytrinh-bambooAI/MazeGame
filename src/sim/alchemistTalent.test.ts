// S97-17 C10 · đường sim của cây Dược Sĩ: Vạc Độc (tổng 2,2 ± 0,1), Vùng Hồi (vùng hồi theo nhịp mốc chung), Ống Dài (đòn thường 6 bong bóng).
import { describe, expect, it } from 'vitest';
import { getContent, type SkillDef } from '@/content';
import { kitCombat, kitLoadout, kitSlotFlag, talentSkillsOf } from '@/domain/character/classKit';
import { talentFlag } from '@/domain/character/talents';
import { storyFlag } from '@/domain/story/story';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import type { Enemy } from './enemy';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { getSkill } from './skills';
import { NO_INPUT } from './types';
import { STEP_MS, World } from './world';

const content = getContent();
const BIG = ['#########################', '#.......................#', '#.......................#', '#.......................#', '#.......................#', '#.........P.............#', '#.......................#', '#.......................#', '#.......................#', '#.......................#', '#########################'];
const seat = (tal: Record<string, number> = {}) => ({ stats: referenceHeroStats(content, 'alchemist', 30, undefined, undefined, true), gear: referenceHeroGear(content, 'alchemist', 30), kit: kitCombat(content, 'alchemist', 30, tal) });
const mk = (n = 1, tal: Record<string, number> = {}) => new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed: 'tal', classKit: true, party: Array.from({ length: n }, () => seat(tal)) });
const aux = (node: 'loi1.f0' | 'loi1.f1') => talentSkillsOf(content, 'alchemist', { [talentFlag('alchemist', 'loi1.1')]: true, [talentFlag('alchemist', 'loi1.2')]: true, [talentFlag('alchemist', node)]: true })[0]!;
const cast = (w: World, s: SkillDef, i = 0) => getSkill(s.behavior).release(w, s, w.heroes[i]!);
const run = (w: World, ms: number) => {
  for (let t = 0; t < ms; t += STEP_MS) w.step(NO_INPUT);
};
function foe(w: World, dx: number): Enemy {
  const h = w.hero;
  const e = w.spawnEnemy('moss_wolf', Math.floor((h.pos.x + dx) / TILE), Math.floor(h.pos.y / TILE));
  e.pos = { x: h.pos.x + dx, y: h.pos.y };
  e.prev = { ...e.pos };
  e.home = { ...e.pos };
  e.hp = e.maxHp = 1e9;
  e.defense = 0;
  e.cooldownUntil = 1e9;
  e.freezeUntil = 1e9;
  return e;
}

describe('Vạc Độc (loi1.f0)', () => {
  it('lớp 0 → 1 (+1 s) → 2 (+2 s); tổng 2,2 ± 0,1 hệ số ATK; không làm chậm', () => {
    const w = mk();
    w.step(NO_INPUT);
    const h = w.hero;
    h.atk = 1000;
    h.setFacing(1, 0);
    const e = foe(w, 64);
    cast(w, aux('loi1.f0'));
    expect(w.slowAt(e.pos)).toBe(1);
    expect(e.poisonStacks).toBe(0);
    run(w, 1100);
    expect(e.poisonStacks).toBe(1);
    run(w, 1000);
    expect(e.poisonStacks).toBe(2);
    run(w, 7000);
    const mul = (1e9 - e.hp) / (h.atk * h.kitDmgMul);
    expect(mul).toBeGreaterThanOrEqual(2.1 - 1e-6);
    expect(mul).toBeLessThanOrEqual(2.3 + 1e-6);
    expect(e.poisonStacks).toBe(0);
  });
  it('bản sai: vắng slowMul thì slow_zone mặc định 0,5', () => {
    const w = mk();
    w.hero.setFacing(1, 0);
    const s = aux('loi1.f0');
    const { slowMul: _drop, ...params } = s.params;
    cast(w, { ...s, params });
    expect(w.slowAt({ x: w.hero.pos.x + TILE, y: w.hero.pos.y })).toBe(0.5);
  });
});

describe('Vùng Hồi (loi1.f1)', () => {
  const setup = (n = 1, maxHp = 200) => {
    const w = mk(n);
    w.step(NO_INPUT);
    for (const h of w.heroes) {
      h.hpRegenPct = 0; // chỉ đo phần hồi của vùng
      h.maxHp = maxHp;
      h.hp = 1;
    }
    return w;
  };
  it.each([[200, 20], [100, 10], [150, 20], [40, 10]])('maxHp %i: 10 nhịp, hồi đúng %i', (maxHp, total) => {
    const w = setup(1, maxHp);
    w.hero.lastSkillHealAt = w.time; // khoá 1 s của Ấn Hồi không được nuốt nhịp
    cast(w, aux('loi1.f1'));
    run(w, 7000);
    expect(w.hero.hp).toBe(1 + total);
  });
  it('2 Dược Sĩ, 2 vùng chồng: lấy lớn nhất, không cộng', () => {
    const w = setup(2);
    w.heroes[1]!.pos = { ...w.hero.pos };
    cast(w, aux('loi1.f1'), 0);
    run(w, 200);
    cast(w, aux('loi1.f1'), 1);
    run(w, 7000);
    expect(w.heroes[0]!.hp).toBeLessThanOrEqual(1 + 22); // 10 nhịp + tối đa 1 nhịp do vùng 2 đặt trễ 200 ms
    expect(w.heroes[0]!.hp).toBeGreaterThanOrEqual(1 + 20);
  });
  it('bé ngã, bé đầy máu, bé ngoài vùng: hồi 0', () => {
    const w = setup(3);
    const [a, b, c] = w.heroes as [World['hero'], World['hero'], World['hero']];
    b.pos = { x: a.pos.x + 400, y: a.pos.y };
    b.prev = { ...b.pos };
    c.pos = { x: a.pos.x - 150, y: a.pos.y }; // trong vùng 160 nhưng ngoài tầm đỡ dậy
    c.prev = { ...c.pos };
    c.hp = c.maxHp;
    cast(w, aux('loi1.f1'));
    a.hp = 0;
    (w as unknown as { downHero(h: World['hero'], now: number): void }).downHero(a, w.time);
    run(w, 1500);
    expect([a.hp, b.hp, c.hp]).toEqual([0, 1, 200]);
  });
  it('vùng chậm thường không hồi (đường cũ)', () => {
    const w = setup();
    const s = aux('loi1.f1');
    const { healTeamPct: _p, healEveryMs: _e, ...params } = s.params;
    cast(w, { ...s, params });
    run(w, 6000);
    expect(w.hero.hp).toBe(1);
  });
});

describe('Ống Dài: đòn thường Ống Phun', () => {
  const shots = (tal: Record<string, number>) => {
    const w = mk(1, tal);
    w.hero.weapon = 'bubbler';
    w.hero.setFacing(1, 0);
    w.step({ ...NO_INPUT, attack: true });
    for (let i = 0; i < 30 && !w.heroShots.length; i++) w.step(NO_INPUT);
    return w.heroShots;
  };
  it('vắng nút: 5 bong bóng tầm 4; có nút: 6 bong bóng tầm 4,2', () => {
    const a = shots({});
    const b = shots({ count: 1, range: 0.05 });
    expect([a.length, b.length]).toEqual([5, 6]);
    expect(b[0]!.rangeLeft / a[0]!.rangeLeft).toBeCloseTo(1.05, 1);
  });
});

// K-251231-722 (REVIEW-DUOC-SI-C10 T1, bảng số v1.07 mục 3.2): Độc Chồng không được làm ô nào yếu đi hay vượt biên khi dùng lẻ.
describe('Độc Chồng (loi2.1) · 15 ô chiêu Độc, 1 lần dùng lên 1 quái', () => {
  const BAND: Record<number, [number, number]> = { 10: [1.8, 4.4], 20: [0.8, 5.7], 30: [0.9, 5.0], 40: [3.6, 10.5], 50: [3.0, 14.0] };
  const damage = (mark: number, weapon: 'flask' | 'cauldron' | 'bubbler', node: boolean) => {
    const base = `kit_alchemist_doc_${mark}`;
    const flags = { ...Object.fromEntries([10, 20, 30, 40].map((m) => [storyFlag(`TL-alchemist-${m}`), true as const])), ...(node ? { [talentFlag('alchemist', 'loi2.1')]: true as const } : {}), [kitSlotFlag(1, base)]: true as const };
    const s = kitLoadout(content, 'alchemist', 50, flags, weapon)[0]!;
    expect(s.id).toBe(weapon === 'flask' ? base : `${base}_${weapon}`);
    const w = mk();
    w.step(NO_INPUT);
    const h = w.hero;
    h.atk = 1000;
    h.setFacing(1, 0);
    const e = foe(w, weapon === 'cauldron' ? 56 : 128);
    cast(w, s);
    run(w, 14000);
    return (1e9 - e.hp) / (h.atk * h.kitDmgMul);
  };
  for (const mark of [10, 20, 30, 40, 50])
    for (const weapon of ['flask', 'cauldron', 'bubbler'] as const)
      it(`mốc ${mark} · ${weapon}`, () => {
        const off = damage(mark, weapon, false);
        const on = damage(mark, weapon, true);
        expect(on).toBeGreaterThanOrEqual(off - 1e-6);
        expect(on).toBeGreaterThanOrEqual(BAND[mark]![0]);
        expect(on).toBeLessThanOrEqual(BAND[mark]![1]);
      });
});
