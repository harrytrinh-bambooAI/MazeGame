// K-251231-744 U1 (REVIEW-DUOC-SI-C12): nhịp THÊM LỚP của vùng độc không lệch một khung theo pha tung (mốc cộng dồn số thực).
import { describe, expect, it } from 'vitest';
import { getContent, type SkillDef } from '@/content';
import { kitCombat, talentSkillsOf } from '@/domain/character/classKit';
import { talentFlag } from '@/domain/character/talents';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { getSkill } from './skills';
import { NO_INPUT } from './types';
import { STEP_MS, World } from './world';

const content = getContent();
const BIG = ['#########################', '#.......................#', '#.......................#', '#.......................#', '#.......................#', '#.........P.............#', '#.......................#', '#.......................#', '#.......................#', '#.......................#', '#########################'];
const PHASES = 120;
const talent = talentSkillsOf(content, 'alchemist', { [talentFlag('alchemist', 'loi1.1')]: true, [talentFlag('alchemist', 'loi1.2')]: true, [talentFlag('alchemist', 'loi1.f0')]: true })[0]!;
const big = (id: string) => [...content.classKit.skills, ...content.classKit.weaponSkills].find((s) => s.id === id) as SkillDef;

/** Tung chiêu sau `phase` khung; trả về tổng hệ số ATK và số nhịp độc mà quái đứng trong vùng phải chịu. */
function measure(skill: SkillDef, phase: number) {
  const w = new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed: 'zone', classKit: true, party: [{ stats: referenceHeroStats(content, 'alchemist', 30, undefined, undefined, true), gear: referenceHeroGear(content, 'alchemist', 30), kit: kitCombat(content, 'alchemist', 30, {}) }] });
  const run = (n: number) => {
    for (let i = 0; i < n; i++) {
      w.step(NO_INPUT);
      w.drainEvents();
    }
  };
  run(1 + phase);
  const h = w.hero;
  h.atk = 1000;
  h.setFacing(1, 0);
  const e = w.spawnEnemy('moss_wolf', Math.floor((h.pos.x + 64) / TILE), Math.floor(h.pos.y / TILE));
  e.pos = { x: h.pos.x + 64, y: h.pos.y };
  e.prev = { ...e.pos };
  e.home = { ...e.pos };
  e.hp = e.maxHp = 1e9;
  e.defense = 0;
  e.cooldownUntil = e.freezeUntil = 1e9;
  let ticks = 0;
  let dmg = 0;
  const hit = w.hitEnemy.bind(w);
  w.hitEnemy = (...a) => {
    if (a[5]?.dot) {
      ticks++;
      dmg += a[1];
    }
    return hit(...a);
  };
  getSkill(skill.behavior).release(w, skill, h);
  run(Math.ceil(13_000 / STEP_MS));
  return { ticks, mul: Math.round((dmg / (h.atk * h.kitDmgMul)) * 10) / 10 };
}

describe('vùng độc: cùng một kết quả ở mọi pha tung', () => {
  it('Vạc Độc: đủ 12 nhịp, tổng 2,3 × ATK', () => {
    const bad: string[] = [];
    for (let p = 0; p < PHASES; p++) {
      const r = measure(talent, p);
      if (r.ticks !== 12 || r.mul !== 2.3) bad.push(`${p}:${r.ticks}/${r.mul}`);
    }
    expect(bad).toEqual([]);
  });
  it.each([
    ['kit_alchemist_doc_40', 8.9],
    ['kit_alchemist_doc_40_cauldron', 7.4],
    ['kit_alchemist_doc_40_bubbler', 7.4],
  ])('Vạc Bong Bóng Lớn %s: đủ 19 nhịp, tổng %f × ATK', (id, mul) => {
    const bad: string[] = [];
    for (let p = 0; p < PHASES; p++) {
      const r = measure(big(id), p);
      if (r.ticks !== 19 || r.mul !== mul) bad.push(`${p}:${r.ticks}/${r.mul}`);
    }
    expect(bad).toEqual([]);
  });
});
