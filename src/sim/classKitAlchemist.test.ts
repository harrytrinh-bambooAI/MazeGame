// S97-15 (K-251231-674, C8): 10 chiêu × 3 vũ khí của Dược Sĩ. Số theo DUOC-SI-SKILL-NUMBERS v1.02 mục 3 (mọi số [TẠM], Helen đo ở S97-23).
// Độc: behavior có sẵn + tham số độc (cơ chế độc / nổ / chậm do Hank C3..C5 nối); Y dược: behavior `potion` (Hank C5) → 15 ô Y dược chờ C5 (skipIf).
import { describe, expect, it } from 'vitest';
import { getContent, type ClassId } from '@/content';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { kitCombat, kitSkillsFor, kitSkillsOf, kitSlotFlag, kitVault, type KitSkill } from '@/domain/character/classKit';
import { characterStats } from '@/domain/items/equipment';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { getSkill } from './skills';
import { NO_INPUT } from './types';
import { STEP_MS, World } from './world';

const content = getContent();
const NO = { ...NO_INPUT };
const W = 25;
const H = 13;
const ROWS = Array.from({ length: H }, (_, y) => (y === 0 || y === H - 1 ? '#'.repeat(W) : '#' + Array.from({ length: W - 2 }, (_, x) => (y === 6 && x === 2 ? 'P' : y === 2 && x >= 14 && x < 22 ? 'W' : '.')).join('') + '#'));
const WEAPONS = ['flask', 'cauldron', 'bubbler'] as const;
const hasPotion = (() => {
  try {
    getSkill('potion');
    return true;
  } catch {
    return false;
  }
})();

/** [mana a/b/c, hồi chiêu ms a/b/c, hành vi a/b/c] theo bảng số mục 3. */
const TABLE: Record<string, { mana: [number, number, number]; cd: [number, number, number]; behavior: [string, string, string] }> = {
  doc_10: { mana: [14, 16, 16], cd: [4000, 4400, 4500], behavior: ['power_shot', 'slow_zone', 'power_shot'] },
  yduoc_10: { mana: [14, 16, 16], cd: [6000, 6600, 6800], behavior: ['potion', 'potion', 'potion'] },
  doc_20: { mana: [20, 22, 22], cd: [6000, 6600, 6800], behavior: ['bounce_shot', 'slow_zone', 'power_shot'] },
  yduoc_20: { mana: [18, 20, 20], cd: [6000, 6600, 6800], behavior: ['potion', 'potion', 'potion'] },
  doc_30: { mana: [24, 26, 26], cd: [8000, 8800, 9000], behavior: ['power_shot', 'slow_zone', 'power_shot'] },
  yduoc_30: { mana: [24, 26, 26], cd: [9000, 9900, 10100], behavior: ['potion', 'potion', 'potion'] },
  doc_40: { mana: [34, 36, 36], cd: [14000, 15400, 15800], behavior: ['slow_zone', 'slow_zone', 'slow_zone'] },
  yduoc_40: { mana: [36, 38, 38], cd: [14000, 15400, 15800], behavior: ['potion', 'potion', 'potion'] },
  doc_50: { mana: [46, 48, 48], cd: [20000, 22000, 22600], behavior: ['power_shot', 'slow_zone', 'power_shot'] },
  yduoc_50: { mana: [46, 48, 48], cd: [20000, 22000, 22600], behavior: ['potion', 'potion', 'potion'] },
};
const idOf = (key: string, i: number) => `kit_alchemist_${key}${i === 0 ? '' : '_' + WEAPONS[i]}`;
const CELLS = Object.keys(TABLE).flatMap((k) => [0, 1, 2].map((i) => [idOf(k, i), k, i] as const));
const ALL = () => [...content.classKit.skills, ...content.classKit.weaponSkills];
const get = (id: string) => ALL().find((x) => x.id === id)!;
const n = (id: string, k: string) => get(id).params[k] as number;

function mk(level: number) {
  const stats = characterStats(content, { classId: 'alchemist', level, equipment: {}, flags: {}, classKit: true }, new Map());
  const w = new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, { seed: 'run', heroStats: { ...stats, mana: 9999, hp: 99999 }, classKit: true, heroKit: kitCombat(content, 'alchemist', level) });
  w.hero.mana = 9999;
  w.hero.critRate = 0;
  w.step(NO);
  w.drainEvents();
  w.hero.mana = 9999;
  w.hero.hp = w.hero.maxHp;
  w.enemies.forEach((e, i) => {
    e.hp = 1e9;
    e.defense = 0;
    e.cooldownUntil = 1e9;
    e.freezeUntil = 1e9;
    e.pos = { x: w.hero.pos.x + 1100, y: w.hero.pos.y + (i - 4) * 36 };
  });
  return w;
}
function setup(id: string) {
  const sk = ALL().find((s) => s.id === id)! as KitSkill & { weapon?: string };
  const w = mk(sk.level);
  w.hero.weapon = (sk.weapon ?? 'flask') as typeof w.hero.weapon;
  const flags = { [kitSlotFlag(1, sk.counterpart ?? sk.id)]: true as const } as Record<string, true>;
  w.hero.skills = { K: kitSkillsFor(content, 'alchemist', sk.level, flags, sk.weapon).K! };
  w.hero.setFacing(1, 0);
  return { w, sk };
}
const run = (w: World, ms: number, first?: boolean) => {
  for (let i = 0; i < Math.ceil(ms / STEP_MS); i++) {
    w.step(i === 0 && first ? { ...NO, skill: 'K' } : NO);
    w.drainEvents();
  }
};

describe('S97-15 · dữ liệu 10 chiêu + 30 ô (AC-097-7-1, 7-2, 5-5)', () => {
  it('đúng 10 chiêu kho: 5 Độc + 5 Y dược, mốc 10..50, unlock kit_N', () => {
    const s = kitSkillsOf(content, 'alchemist');
    expect(s).toHaveLength(10);
    for (const line of ['doc', 'yduoc']) expect(s.filter((x) => x.line === line).map((x) => [x.level, x.unlock])).toEqual([10, 20, 30, 40, 50].map((l) => [l, `kit_${l}`]));
  });
  it('30 ô: mana + hồi chiêu + hành vi đúng bảng, không ô trống, không chữ "giết"', () => {
    expect(CELLS).toHaveLength(30);
    for (const [id, k, i] of CELLS) {
      const s = get(id);
      expect(s, id).toBeTruthy();
      expect([s.manaCost, s.cooldownMs, s.behavior], id).toEqual([TABLE[k]!.mana[i], TABLE[k]!.cd[i], TABLE[k]!.behavior[i]]);
      expect(s.desc.length, id).toBeGreaterThan(0);
      expect(/giết/i.test(`${s.name} ${s.desc} ${s.descShort}`), id).toBe(false);
    }
  });
  it('AC-097-5-5: 5 chiêu Độc mang hệ doc, 5 chiêu Y dược không mang hệ (AC-103E-1-4); đủ 30 ô', () => {
    for (const [id, k] of CELLS) expect(get(id).element, id).toBe(k.startsWith('doc') ? 'doc' : undefined);
    expect(content.classKit.classes.find((c) => c.id === 'alchemist')!.lines.map((l) => l.id)).toEqual(['doc', 'yduoc']);
  });
  it('30 / 30 ô có tầm > 0; 15 ô Y dược không có sát thương trực tiếp, 0 chiêu hồi tức thì (AC-097-3-8)', () => {
    for (const [id, k] of CELLS) {
      const p = get(id).params;
      expect(Math.max(Number(p['rangeTiles'] ?? 0), Number(p['radius'] ?? 0)), id).toBeGreaterThan(0);
      if (k.startsWith('yduoc')) expect(p['damageMul'] ?? 0, id).toBe(0);
      expect(p['healPct'] ?? 0, id).toBe(0);
    }
  });
  it('spreadDeg: chùm Độc và đòn thường Ống Phun ≤ 3° toàn phần (góc giữa hai viên 0,75), chỉ bong bóng giữa mang độc; chùm buff `spreadDeg` 60 = góc TOÀN PHẦN (nửa góc 30°) [TẠM]', () => {
    for (const k of ['doc_10', 'doc_20', 'doc_30', 'doc_50']) {
      const p = get(idOf(k, 2)).params;
      expect([p['count'], p['spreadDeg'], p['poisonMiddleOnly']], k).toEqual([5, 0.75, 1]);
    }
    expect(content.combat.ranged.bubbler!.spreadDeg!).toBeLessThanOrEqual(3);
    for (const k of ['yduoc_10', 'yduoc_20', 'yduoc_30', 'yduoc_40']) expect(get(idOf(k, 2)).params, k).toMatchObject({ pick: 'cone', spreadDeg: 60 });
  });
  it('sát thương tổng một mục tiêu khớp bảng: trực tiếp + lớp × 0,1 × nhịp (+ nổ cho combo)', () => {
    const poison = (id: string) => n(id, 'poisonStacks') * 0.1 * (n(id, 'poisonMs') / 500);
    const direct = (id: string) => n(id, 'damageMul') * (n(id, 'count') || 1);
    const one: Record<string, [number, number, number]> = { doc_10: [2, 1.9, 2], doc_20: [2.2, 2.1, 2.2], doc_30: [2.6, 2.5, 2.6], doc_50: [3, 2.8, 2.8] };
    for (const [k, v] of Object.entries(one)) for (let i = 0; i < 3; i++) expect(direct(idOf(k, i)) + poison(idOf(k, i)), `${k}/${i}`).toBeCloseTo(v[i]!, 6);
    const combo: Record<string, [number, number, number]> = { doc_30: [3.6, 3.5, 3.6], doc_50: [6.5, 6.3, 6.3] };
    for (const [k, v] of Object.entries(combo)) for (let i = 0; i < 3; i++) expect(direct(idOf(k, i)) + poison(idOf(k, i)) + n(idOf(k, i), 'burstMul'), `${k}/${i}`).toBeCloseTo(v[i]!, 6);
  });
  it('chiêu chốt: Truyền Nhiễm a nảy 2 trong 192 (bán kính 3 ô); Vạc Lớn a 6 lớp / 950 ms / 6000 ms, b c 5 lớp / 1150 ms (TECH v1.04 D1); Dịch Bùng Phát nổ 3,5 chuyền ≤ 3; Phước trần 5', () => {
    expect(get(idOf('doc_20', 0)).params).toMatchObject({ bounces: 2, bounceRangeTiles: 3, poisonMs: 6000 });
    expect(get(idOf('doc_40', 0)).params).toMatchObject({ radius: 256, durationMs: 6000, poisonEveryMs: 950, poisonMax: 6, slowMul: 0.45 });
    for (const i of [1, 2]) expect(get(idOf('doc_40', i)).params).toMatchObject({ durationMs: 6000, poisonEveryMs: 1150, poisonMax: 5 });
    expect(get(idOf('doc_40', 1)).params).toMatchObject({ follow: 1 }); // dạng b đi theo Dược Sĩ (AC-097-7-8)
    for (const i of [0, 2]) expect(get(idOf('doc_40', i)).params['follow']).toBeUndefined();
    for (let i = 0; i < 3; i++) expect(get(idOf('doc_50', i)).params).toMatchObject({ burstAt: 5, burstRadius: 192, burstMul: 3.5, chainMax: 3 });
    for (let i = 0; i < 3; i++) expect(get(idOf('yduoc_40', i)).params).toMatchObject({ perAlly: 1, maxAllies: 5 });
    for (const i of [0, 1, 2]) expect(get(idOf('doc_30', i)).params).toMatchObject({ burstAt: 3, burstRadius: 96, burstMul: 1, chainMax: 1 });
  });
  it('buff: giá trị theo PD-666 / 669 (dạng b 80 %, dạng c thời gian 70 %), mỗi loại dưới trần 0,30', () => {
    for (const k of ['yduoc_10', 'yduoc_20', 'yduoc_30']) {
      const [a, b, c] = [0, 1, 2].map((i) => get(idOf(k, i)).params);
      const key = k === 'yduoc_10' ? 'buffDamage' : k === 'yduoc_20' ? 'buffSpeed' : 'buffDef';
      expect(b![key] as number, k).toBeCloseTo(Number(a![key]) * 0.8, 9);
      expect(c!['buffMs'], k).toBeCloseTo(Number(a!['buffMs']) * 0.7, 0);
    }
    for (let i = 0; i < 3; i++) expect(get(idOf('yduoc_50', i)).params).toMatchObject({ buffDamage: i === 1 ? 0.12 : 0.15, buffSpeed: i === 1 ? 0.12 : 0.15, buffDef: i === 1 ? 0.12 : 0.15, buffMs: i === 2 ? 3500 : 5000 });
  });
  it('kho theo vũ khí: mỗi vũ khí đủ 2 dòng × 5 mốc; 4 nghề cũ không thấy chiêu Dược Sĩ (AC-097-7-15)', () => {
    for (const wp of WEAPONS) {
      const vault = kitVault(content, 'alchemist', 50, {}, wp);
      expect(vault.map((l) => l.id)).toEqual(['doc', 'yduoc']);
      for (const l of vault) expect(l.skills.map((x) => x.level)).toEqual([10, 20, 30, 40, 50]);
    }
    for (const c of ['guardian', 'ranger', 'mage', 'assassin'] as ClassId[]) expect(kitSkillsOf(content, c).some((s) => s.id.includes('alchemist'))).toBe(false);
  });
});

describe('S97-15 · 30 ô tung được (AC-097-7-12)', () => {
  // TBD (PIC Hank, C5): behavior `potion` chưa đăng ký thì 15 ô Y dược bị skip (hiện "skipped", không báo xanh giả).
  const cast = (id: string, k: string, i: number) => {
    const { w } = setup(id);
    const before = w.hero.mana;
    run(w, 400, true);
    expect(w.hero.mana).toBeLessThanOrEqual(before - TABLE[k]!.mana[i] + 3);
    expect(w.hero.mana).toBeGreaterThan(before - TABLE[k]!.mana[i] - 1);
    expect(w.hero.cooldownUntil.K ?? 0).toBeGreaterThan(w.time);
  };
  const OK = CELLS.filter(([, k]) => hasPotion || !k.startsWith('yduoc'));
  const WAIT = CELLS.filter(([, k]) => !hasPotion && k.startsWith('yduoc'));
  it.each(OK)('%s · tung không lỗi, trừ đúng mana, vào hồi chiêu', cast);
  it.skip.each(WAIT)('%s · TBD chờ behavior `potion` (Hank C5)', cast);
});

// Phước Vô Tận (PD-669, B10): đếm bé trong vòng (gồm mình, trần 5, không pet) chốt lúc ném; Mưa Thuốc Thần a / c: vùng trước mặt; chùm Độc chỉ bong bóng giữa mang độc.
describe.skipIf(!hasPotion)('S97-15 · Phước Vô Tận, Mưa Thuốc Thần, chùm Độc (đường thật qua behavior)', () => {
  const LV = 40;
  const seat = () => ({ stats: referenceHeroStats(content, 'alchemist', LV, undefined, undefined, true), gear: referenceHeroGear(content, 'alchemist', LV), kit: kitCombat(content, 'alchemist', LV), weapon: 'flask' as const });
  const party = (n: number) => {
    const w = new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, { seed: 'ph', classKit: true, party: Array.from({ length: n }, seat) });
    w.heroes.forEach((h, i) => {
      h.pos = { x: w.heroes[0]!.pos.x + i * 8, y: w.heroes[0]!.pos.y };
      h.prev = { ...h.pos };
    });
    w.heroes[0]!.setFacing(1, 0);
    return w;
  };
  const cast = (w: World, id: string) => getSkill('potion').release(w, { ...get(id), id } as never, w.heroes[0]!);
  it.each([[1, 0.06], [2, 0.12], [3, 0.18]])('Phước a, %i bé trong vòng → +%d sát thương và giáp', (n, want) => {
    const w = party(n);
    cast(w, idOf('yduoc_40', 0));
    expect(w.heroes[0]!.alchAmt('damage', w.time)).toBeCloseTo(want, 9);
    expect(w.heroes[0]!.alchAmt('def', w.time)).toBeCloseTo(want, 9);
    expect(w.heroes[0]!.alchAmt('speed', w.time)).toBe(0);
  });
  it('Phước b (5 % mỗi bạn): 3 bé = +15 %; trần theo `maxAllies` (ván hiện tối đa 3 bé nên ép trần 2 để đo): 3 bé, trần 2 → chỉ đếm 2', () => {
    const w = party(3);
    cast(w, idOf('yduoc_40', 1));
    expect(w.heroes[0]!.alchAmt('damage', w.time)).toBeCloseTo(0.15, 9);
    const w2 = party(3);
    getSkill('potion').release(w2, { ...get(idOf('yduoc_40', 0)), params: { ...get(idOf('yduoc_40', 0)).params, maxAllies: 2 } } as never, w2.heroes[0]!);
    expect(w2.heroes[0]!.alchAmt('damage', w2.time)).toBeCloseTo(0.12, 9);
  });
  it('Mưa Thuốc Thần a: bé trong vùng trước mặt nhận cả 3 buff +15 %; bé ngoài vùng không nhận', () => {
    const w = party(2);
    w.heroes[1]!.pos = { x: w.heroes[0]!.pos.x + 2 * TILE, y: w.heroes[0]!.pos.y };
    cast(w, idOf('yduoc_50', 0));
    for (const k of ['damage', 'speed', 'def'] as const) expect(w.heroes[1]!.alchAmt(k, w.time), k).toBeCloseTo(0.15, 9);
    w.heroes[1]!.pos = { x: w.heroes[0]!.pos.x + 9 * TILE, y: w.heroes[0]!.pos.y };
    const w2 = party(2);
    w2.heroes[1]!.pos = { x: w2.heroes[0]!.pos.x + 9 * TILE, y: w2.heroes[0]!.pos.y };
    cast(w2, idOf('yduoc_50', 0));
    expect(w2.heroes[1]!.alchAmt('damage', w2.time)).toBe(0);
  });
  it('chùm Độc (10c): 5 bong bóng, chỉ bong bóng giữa mang độc; đòn thường là 1 lớp tối đa', () => {
    const w = party(1);
    getSkill('power_shot').release(w, get(idOf('doc_10', 2)) as never, w.heroes[0]!);
    const shots = w.heroShots as unknown as { poison?: unknown }[];
    expect(shots).toHaveLength(5);
    expect(shots.filter((x) => x.poison)).toHaveLength(1);
    expect(shots[2]!.poison).toBeTruthy();
  });
});
