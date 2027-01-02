// K-251231-707: sửa soát của Ben (REVIEW-DUOC-SI-C3C11 v1.00) — P1 trần nổ cả lần dùng, P5 thưởng hệ lên boss ở vùng, P6 đòn nổ / nổ lan giữ hệ.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { kitCombat, kitSkillsFor, kitSlotFlag, type KitSkill } from '@/domain/character/classKit';
import { characterStats } from '@/domain/items/equipment';
import type { Enemy } from './enemy';
import { parseAsciiLevel } from './level';
import { NO_INPUT, type SimEvent } from './types';
import { STEP_MS, World } from './world';

const content = getContent();
const NO = { ...NO_INPUT };
const W = 25;
const H = 13;
const rows = (boss: boolean) => Array.from({ length: H }, (_, y) => (y === 0 || y === H - 1 ? '#'.repeat(W) : '#' + Array.from({ length: W - 2 }, (_, x) => (y === 6 && x === 2 ? 'P' : boss && y === 10 && x === 18 ? 'G' : y === 2 && x >= 14 && x < 22 ? 'W' : '.')).join('') + '#'));
const ALL = () => [...content.classKit.skills, ...content.classKit.weaponSkills];

function mk(level = 50, boss = false) {
  const stats = characterStats(content, { classId: 'alchemist', level, equipment: {}, flags: {}, classKit: true }, new Map());
  const w = new World(parseAsciiLevel('t', 'forest', 1, rows(boss)), content, { seed: 'rv', heroStats: { ...stats, mana: 9999, hp: 99999 }, classKit: true, elements: true, heroKit: kitCombat(content, 'alchemist', level) });
  w.step(NO);
  w.drainEvents();
  w.hero.mana = 9999;
  w.hero.hp = w.hero.maxHp;
  w.hero.critRate = 0;
  w.enemies.forEach((e, i) => park(w, e, 1100, (i - 4) * 36));
  return w;
}
function park(w: World, e: Enemy, dx: number, dy: number) {
  e.hp = e.maxHp = 1e9;
  e.defense = 0;
  e.cooldownUntil = 1e9;
  e.freezeUntil = 1e9;
  e.pos = { x: w.hero.pos.x + dx, y: w.hero.pos.y + dy };
  e.prev = { ...e.pos };
  e.home = { ...e.pos };
}
function cast(w: World, id: string) {
  const sk = ALL().find((s) => s.id === id)! as KitSkill & { weapon?: string };
  w.hero.weapon = (sk.weapon ?? 'flask') as typeof w.hero.weapon;
  w.hero.skills = { K: kitSkillsFor(content, 'alchemist', sk.level, { [kitSlotFlag(1, sk.counterpart ?? sk.id)]: true }, sk.weapon).K! };
  w.hero.setFacing(1, 0);
}
function run(w: World, ms: number): SimEvent[] {
  const out: SimEvent[] = [];
  for (let i = 0; i < Math.ceil(ms / STEP_MS); i++) {
    w.step(i === 0 ? { ...NO, skill: 'K' } : NO);
    out.push(...w.drainEvents());
  }
  return out;
}

describe('P1 · Dịch Bùng Phát: tối đa 3 lần nổ cho CẢ lần dùng (AC-097-7-10)', () => {
  const primed = (id: string) => {
    const w = mk();
    cast(w, id);
    const foes = Array.from({ length: 10 }, (_, i) => w.spawnEnemy('moss_wolf', 3 + i, 3));
    foes.forEach((e, i) => {
      park(w, e, 140 + (i % 5) * 22, (Math.floor(i / 5) - 0.5) * 30);
      e.poisonStacks = 4;
      e.poisonUntil = w.time + 60_000;
      e.poisonNextAt = w.time + 60_000;
    });
    return w;
  };
  const bursts = (ev: SimEvent[]) => ev.filter((e) => e.type === 'strike' && e.radius === 192).length;

  it('dạng b (Vạc), 10 quái sẵn 4 lớp → đúng 3 lần nổ', () => {
    expect(bursts(run(primed('kit_alchemist_doc_50_cauldron'), 8000))).toBe(3);
  });
  it.each(['kit_alchemist_doc_50', 'kit_alchemist_doc_50_bubbler'])('%s: cũng không quá 3 lần nổ một lần dùng', (id) => {
    const n = bursts(run(primed(id), 8000));
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThanOrEqual(3);
  });
  it('lần dùng kế có chuỗi mới (không dùng chung giữa hai lần dùng)', () => {
    const w = primed('kit_alchemist_doc_50_cauldron');
    expect(bursts(run(w, 8000))).toBe(3);
    w.hero.cooldownUntil = { K: 0, L: 0, SPACE: 0 };
    w.hero.mana = 9999;
    for (const e of w.enemies) if (e.pos.x < w.hero.pos.x + 600) Object.assign(e, { poisonStacks: 4, poisonUntil: w.time + 60_000, poisonNextAt: w.time + 60_000 });
    expect(bursts(run(w, 8000))).toBe(3);
  });
  it('chainMax = 1 (Độc Tích Lớp): mỗi quái đủ 3 lớp đều nổ, không gộp (AC-097-7-6)', () => {
    const w = primed('kit_alchemist_doc_30_cauldron');
    for (const e of w.enemies) if (e.poisonStacks) e.poisonStacks = 1;
    const n = run(w, 8000).filter((e) => e.type === 'strike' && e.radius === 96).length;
    expect(n).toBeGreaterThan(3);
  });
});

describe('P5 · 4 chiêu Độc dạng Vạc: đòn lúc đặt vùng lên boss nhận thưởng hệ (PD-670)', () => {
  const bossHit = (id: string, elementMul: number) => {
    const w = mk(50, true);
    const b = w.boss!;
    b.pos = { x: w.hero.pos.x + 160, y: w.hero.pos.y };
    for (let i = 0; i < 5; i++) w.step(NO);
    w.drainEvents();
    w.hero.elementMul = elementMul;
    w.hero.mana = 9999;
    cast(w, id);
    b.pos = { x: w.hero.pos.x + 160, y: w.hero.pos.y };
    const hit = run(w, 1500).find((e) => e.type === 'bossHit');
    return hit && hit.type === 'bossHit' ? hit.damage : 0;
  };
  it.each(['10', '20', '30', '50'])('chiêu %s: hệ số 1,5 → đòn lên boss ×1,5', (lv) => {
    const id = `kit_alchemist_doc_${lv}_cauldron`;
    const base = bossHit(id, 1);
    expect(base).toBeGreaterThan(0);
    expect(bossHit(id, 1.5) / base).toBeCloseTo(1.5, 1);
  });
});

describe('P6 · đòn nổ và nổ lan của độc giữ hệ Độc dược (AC-097-5-10)', () => {
  const pair = (elementMul: number) => {
    const w = mk();
    w.hero.elementMul = elementMul;
    const [a, b] = [w.spawnEnemy('moss_wolf', 3, 3), w.spawnEnemy('moss_wolf', 4, 3)];
    park(w, a, 150, 0);
    park(w, b, 190, 0);
    return { w, a, b };
  };
  const burst = (m: number) => {
    const { w, a, b } = pair(m);
    w.applyPoison(a, { stacks: 1, ms: 5000, element: 'doc', burstAt: 1, burstRadius: 96, burstMul: 3 }, 0, a);
    w.step(NO);
    return 1e9 - b.hp;
  };
  const splash = (m: number, poison: boolean) => {
    const { w, a, b } = pair(m);
    w.fireHeroShot({ x: 1, y: 0 }, { speed: 500, rangeTiles: 6, radius: 9, damageMul: 3, fx: 'light', pierce: 0, aoeRadius: 96, aoeMul: 1, element: poison ? 'doc' : 'am', ...(poison ? { poison: { stacks: 1, ms: 5000, element: 'doc' } } : {}) });
    void a;
    for (let i = 0; i < 40 && b.hp === 1e9; i++) w.step(NO);
    return 1e9 - b.hp;
  };
  it('strike của lần nổ: ×1,5', () => {
    expect(burst(1)).toBeGreaterThan(0);
    expect(burst(1.5) / burst(1)).toBeCloseTo(1.5, 1);
  });
  it('phần nổ lan của đạn độc (Bong Bóng Ngủ Gật a): ×1,5', () => {
    expect(splash(1, true)).toBeGreaterThan(0);
    expect(splash(1.5, true) / splash(1, true)).toBeCloseTo(1.5, 1);
  });
  it('đạn nổ không mang độc: nổ lan cũng giữ hệ (1.0.3 #15), chiêu Ám ăn thưởng bộ ×1,5', () => {
    expect(splash(1.5, false) / splash(1, false)).toBeCloseTo(1.5, 1);
  });
});

describe('D-5 (Helen) · chùm Ống Phun toàn phần ≤ 3° (AC-097-6-5): `spreadDeg` của đạn là góc giữa HAI viên', () => {
  const SOURCES = ['basic', 'kit_alchemist_doc_10_bubbler', 'kit_alchemist_doc_20_bubbler', 'kit_alchemist_doc_30_bubbler', 'kit_alchemist_doc_50_bubbler'];
  const volley = (src: string, tiles: number) => {
    const w = mk();
    const foe = w.spawnEnemy('moss_wolf', 3, 3);
    park(w, foe, tiles * 64, 0);
    Object.defineProperty(foe, 'radius', { value: 15 });
    w.hero.setFacing(1, 0);
    if (src === 'basic') w.hero.weapon = 'bubbler';
    else cast(w, src);
    let direct = 0;
    const hit = w.hitEnemy.bind(w);
    w.hitEnemy = (...a) => {
      if (a[0] === foe && !a[5]?.dot && !a[5]?.shadow) direct++;
      return hit(...a);
    };
    let angles: number[] = [];
    for (let i = 0; i < 90; i++) {
      w.step(i === 0 ? { ...NO, ...(src === 'basic' ? { attack: true } : { skill: 'K' as const }) } : NO);
      if (!angles.length && w.heroShots.length) angles = w.heroShots.map((s) => (Math.atan2(s.vel.y, s.vel.x) * 180) / Math.PI);
      w.drainEvents();
    }
    return { angles, direct };
  };
  it.each(SOURCES)('%s: 5 viên, max − min ≤ 3°, quái bán kính 15 trúng 5 / 5 ở 2 ô và 3,9 ô', (src) => {
    for (const tiles of [2, 3.9]) {
      const { angles, direct } = volley(src, tiles);
      expect(angles).toHaveLength(5);
      expect(Math.max(...angles) - Math.min(...angles)).toBeLessThanOrEqual(3 + 1e-9);
      expect(direct, `${tiles} ô`).toBe(5);
    }
  });
});
