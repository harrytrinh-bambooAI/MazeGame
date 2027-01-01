// GT-5 (K-251231-947, US-099-5): 10 chiêu × 3 vũ khí của Người Gọi Thú, đo theo hành vi. Số theo GOI-THU-SKILL-NUMBERS v1.03 mục 2 (mọi số [TẠM]).
// Chiêu nhập môn cấp 3: introNewClass.test.ts.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getContent, type ClassId, type SkillDef } from '@/content';
import { kitPool, kitSkillsFor, kitSlotFlag, kitVault } from '@/domain/character/classKit';
import { skillsFor } from '@/domain/character/skills';
import { baseStats } from '@/domain/character/stats';
import { bossArena } from './bossArenas';
import type { Enemy } from './enemy';
import { TILE } from './grid';
import type { HeroWeapon } from './hero';
import { parseAsciiLevel } from './level';
import { NO_INPUT, type SimEvent } from './types';
import { STEP_MS, World } from './world';

const content = getContent();
const WEAPONS = ['whistle', 'beaststaff', 'vinewhip'] as const;
const stats = baseStats(content.classes.get('beastmaster')!, content.progression, 50);
const ATK = stats.atk;
const BIG = Array.from({ length: 15 }, (_, y) => (y === 0 || y === 14 ? '#'.repeat(23) : '#' + Array.from({ length: 21 }, (_, x) => (y === 7 && x === 7 ? 'P' : '.')).join('') + '#'));
const ms = (t: number) => Math.ceil(t / STEP_MS);

type Three<T> = [T, T, T];
const three = <T,>(v: T | Three<T>): Three<T> => (Array.isArray(v) ? (v as Three<T>) : [v, v, v]);
interface Row {
  id: string;
  mana: number;
  cd: Three<number>;
  /** Tổng hệ số × ATK lên 1 quái cho cả lần tung, và số lần trúng. */
  total: number | Three<number>;
  hits: number | Three<number>;
  stun: number | Three<number>;
  /** Vật thú: loại, giây sống, bán kính; không có = thú chớp / vùng / đạn. */
  beast?: { kind: string; ms: number; r: Three<number>; pull?: Three<number> };
  heal?: number;
  lan?: Three<number>;
}
const ROWS: Row[] = [
  { id: 'sinhvat_10', mana: 16, cd: [5000, 5500, 5400], total: [2.0, 2.4, 1.8], hits: 1, stun: [0, 0, 600] },
  { id: 'thucvat_10', mana: 14, cd: [5000, 5500, 5400], total: 1.8, hits: 1, stun: [1000, 1000, 1300] },
  { id: 'sinhvat_20', mana: 18, cd: [8000, 8800, 8600], total: 0, hits: 0, stun: [0, 0, 800], beast: { kind: 'bird', ms: 8000, r: [192, 256, 160] } },
  { id: 'thucvat_20', mana: 20, cd: [7000, 7700, 7600], total: [1.2, 1.2, 1.1], hits: 1, stun: [1200, 1000, 1600], lan: [2, 3, 2] },
  { id: 'sinhvat_30', mana: 24, cd: [10000, 11000, 10800], total: 0, hits: 0, stun: [0, 0, 200], beast: { kind: 'bear', ms: 5000, r: [160, 208, 144], pull: [200, 240, 200] } },
  { id: 'thucvat_30', mana: 24, cd: [9000, 9900, 9700], total: [1.0, 1.0, 0.9], hits: 1, stun: [1200, 1000, 1800], beast: { kind: 'treant', ms: 3000, r: [128, 176, 112] }, heal: 0.06 },
  { id: 'sinhvat_40', mana: 34, cd: [14000, 15400, 15100], total: [6.3, 7.2, 5.4], hits: 6, stun: [0, 0, 600] },
  { id: 'thucvat_40', mana: 34, cd: [14000, 15400, 15100], total: [4.0, 4.0, 3.75], hits: 5, stun: [500, 400, 700], beast: { kind: 'grove', ms: 5000, r: [176, 224, 160] } },
  { id: 'sinhvat_50', mana: 44, cd: [20000, 22000, 21600], total: [9.0, 9.5, 8.0], hits: [10, 5, 8], stun: [0, 0, 300], beast: { kind: 'tiger', ms: 8000, r: [112, 144, 112] } },
  { id: 'thucvat_50', mana: 44, cd: [20000, 22000, 21600], total: 3.0, hits: 1, stun: [1500, 1200, 2200], beast: { kind: 'lifetree', ms: 6000, r: [192, 256, 160] }, heal: 0.12 },
];
const skillId = (row: Row, i: number) => `kit_beastmaster_${row.id}${i ? `_${WEAPONS[i]}` : ''}`;

const skillOf = (id: string, weapon: string): SkillDef => {
  const s = kitPool(content, 'beastmaster', 50, weapon).find((x) => x.id === id);
  expect(s, `${id} không có trong kho của ${weapon}`).toBeDefined();
  return s!;
};
const mk = (weapon: HeroWeapon, id: string) => {
  const w = new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed: 's', heroStats: stats, classKit: true });
  w.enemies.length = 0;
  w.rng.next = () => 0.5; // hệ số dao động = 1, không chí mạng
  w.hero.weapon = weapon;
  // Rời ô P (dấu an toàn hồi đầy máu / mana mỗi tick).
  w.hero.pos = { x: w.hero.pos.x + 2 * TILE, y: w.hero.pos.y };
  w.hero.setFacing(1, 0);
  const row = ROWS.find((r) => id.startsWith(`kit_beastmaster_${r.id}`))!;
  const canon = `kit_beastmaster_${row.id}`;
  const k = kitSkillsFor(content, 'beastmaster', 50, { [kitSlotFlag(1, canon)]: true }, weapon).K!;
  expect(k.id).toBe(id);
  w.hero.skills = { K: k };
  w.hero.manaRegen = 0;
  return w;
};
const run = (w: World, n: number, foes: Enemy[] = []) => {
  const ev: SimEvent[] = [];
  const stun = foes.map(() => 0);
  for (let i = 0; i < n; i++) {
    w.step(NO_INPUT);
    ev.push(...w.drainEvents());
    foes.forEach((e, j) => (stun[j] = Math.max(stun[j]!, e.freezeUntil - w.time)));
  }
  return { ev, stun };
};
const cast = (w: World) => {
  w.step({ ...NO_INPUT, skill: 'K' });
  return w.drainEvents();
};
function foe(w: World, dx: number, dy: number): Enemy {
  const h = w.hero;
  const e = w.spawnEnemy('moss_wolf', Math.floor((h.pos.x + dx) / TILE), Math.floor((h.pos.y + dy) / TILE));
  Object.assign(e, { def: { ...e.def, speed: 0, chaseSpeed: 0, sightTiles: 0.01 } });
  e.pos.x = h.pos.x + dx;
  e.pos.y = h.pos.y + dy;
  e.prev.x = e.pos.x;
  e.prev.y = e.pos.y;
  e.home = { ...e.pos };
  e.hp = e.maxHp = 1e7;
  e.defense = 0;
  return e;
}
/** Quái đứng giữa vùng tác dụng của chiêu (trước mặt `aheadTiles`), hoặc cách 150 px với đạn / chim. */
const spot = (s: SkillDef) => Number(s.params['aheadTiles'] ?? 0) * TILE || 150;

describe.each(ROWS)('GT-5 · $id', (row) => {
  it.each(WEAPONS.map((w, i) => [w, i] as const))('%s: phím, mana, hồi chiêu, đúng loại, sát thương, trói, thời gian', (weapon, i) => {
    const id = skillId(row, i);
    const s = skillOf(id, weapon);
    expect([s.manaCost, s.cooldownMs, (s as { weapon?: string }).weapon]).toEqual([row.mana + (i ? 2 : 0), row.cd[i], i ? weapon : undefined]);
    const w = mk(weapon, id);
    const d = spot(s);
    // Gấu kéo: đặt lệch tâm để thấy bị hút vào.
    const e = foe(w, d, row.beast?.pull ? 60 : 0);
    const mana0 = w.hero.mana;
    const first = cast(w);
    expect(first.filter((x) => x.type === 'skillCast')).toMatchObject([{ skillId: id }]);
    const a = run(w, ms(s.castMs) + 2, [e]);
    expect(mana0 - w.hero.mana).toBe(s.manaCost);
    const beast = row.beast;
    if (beast) {
      expect(w.beasts).toHaveLength(1);
      const b = w.beasts[0]!;
      expect([b.kind, b.form, b.r]).toEqual([beast.kind, i, beast.r[i]]);
      expect(b.until - b.from).toBeCloseTo(beast.ms, 3);
      expect(b.pull).toBe(beast.pull?.[i] ?? 0);
    } else expect(w.beasts).toHaveLength(0);
    const b = run(w, ms((beast?.ms ?? 1500) + 600), [e]);
    const ev = [...a.ev, ...b.ev];
    const hits = three(row.hits)[i]!;
    const total = three(row.total)[i]! * ATK;
    expect(ev.filter((x) => x.type === 'enemyHit')).toHaveLength(hits);
    expect(Math.abs(e.maxHp - e.hp - total), `sát thương ${e.maxHp - e.hp} ≠ ${total}`).toBeLessThanOrEqual(hits);
    const stun = Math.max(a.stun[0]!, b.stun[0]!);
    const want = three(row.stun)[i]!;
    if (want) expect(Math.abs(stun - want), `trói ${stun} ≠ ${want}`).toBeLessThanOrEqual(40);
    else expect(stun).toBeLessThanOrEqual(100); // khựng do trúng đòn (hitstop), không phải trói
    if (beast) expect(w.beasts).toHaveLength(0); // hết giờ thì tan
    if (beast?.pull) expect(Math.hypot(e.pos.x - (w.hero.pos.x + d), e.pos.y - w.hero.pos.y)).toBeLessThan(45);
  });

  if (row.heal)
    it.each(WEAPONS.map((w, i) => [w, i] as const))('%s: bé đứng trong vùng hồi đúng phần máu tối đa, không quá máu', (weapon, i) => {
      const w = mk(weapon, skillId(row, i));
      cast(w);
      run(w, ms(300) + 2);
      const b = w.beasts[0]!;
      w.hero.pos = { x: b.x, y: b.y };
      w.hero.hp = Math.round(w.hero.maxHp / 2);
      const hp0 = w.hero.hp;
      run(w, ms(row.beast!.ms + 600));
      expect(w.hero.hp - hp0).toBe(Math.round(w.hero.maxHp * 0.01) * Math.round(row.heal! / 0.01));
    });

  if (row.lan)
    it.each(WEAPONS.map((w, i) => [w, i] as const))('%s: dây lan đúng số quái kề, mỗi quái trói một lần', (weapon, i) => {
      const w = mk(weapon, skillId(row, i));
      const foes = [foe(w, 150, 0), foe(w, 150, 60), foe(w, 150, -60), foe(w, 210, 0), foe(w, 210, 60)];
      cast(w);
      const { ev } = run(w, ms(2500), foes);
      expect(foes.filter((e) => e.hp < e.maxHp)).toHaveLength(row.lan![i]! + 1);
      const stunned = ev.filter((x) => x.type === 'enemyStunned').map((x) => (x as { uid: number }).uid);
      expect(stunned).toHaveLength(row.lan![i]! + 1);
      expect(new Set(stunned).size).toBe(stunned.length);
    });
});

describe('trần vật thú với chiêu thật (AC-099-2-6)', () => {
  it.each(WEAPONS.map((w, i) => [w, i] as const))('%s: tung 3 lần, một bé còn 2', (weapon, i) => {
    const w = mk(weapon, skillId(ROWS.find((r) => r.id === 'sinhvat_50')!, i));
    for (let n = 0; n < 3; n++) {
      w.hero.mana = stats.mana;
      w.hero.cooldownUntil.K = 0;
      cast(w);
      run(w, ms(700));
    }
    expect(w.beasts).toHaveLength(2);
  });
});

describe('boss: chiêu trói / gấu / cây không dời, sát thương vẫn nhận (AC-099-5-16)', () => {
  const cases = ROWS.filter((r) => ['thucvat_10', 'sinhvat_30', 'thucvat_30', 'thucvat_40', 'thucvat_50'].includes(r.id)).flatMap((r) => WEAPONS.map((w, i) => [skillId(r, i), w, three(r.total)[i]! > 0] as const));
  it.each(cases)('%s', (id, weapon, damages) => {
    const w = new World(bossArena('forest', 10)!.level, content, { seed: 's', heroStats: stats, classKit: true });
    w.enemies.length = 0;
    const b = w.boss!;
    (b as unknown as { update: () => void }).update = () => {};
    (b as unknown as { shieldBlocks: () => boolean }).shieldBlocks = () => false;
    Object.defineProperty(b, 'invulnerable', { get: () => false });
    b.state = 'idle' as never;
    const s = skillOf(id, weapon);
    w.hero.weapon = weapon;
    w.hero.pos = { x: b.pos.x - spot(s), y: b.pos.y };
    w.hero.setFacing(1, 0);
    w.hero.skills = { K: { ...s, key: 'K' } };
    const at = { ...b.pos };
    const hp0 = b.hp;
    cast(w);
    run(w, ms(Number(s.params['durationMs']) + 900));
    expect(b.pos).toEqual(at);
    expect(b.hp < hp0).toBe(damages);
  });
});

describe('kho chiêu theo cấp (AC-099-5-15) và cờ tắt', () => {
  it.each(WEAPONS)('%s: 3–9 một chiêu nhập môn; mỗi mốc 10..50 thêm đúng 1 Sinh Vật + 1 Thực vật', (weapon) => {
    expect(kitPool(content, 'beastmaster', 2, weapon)).toEqual([]);
    expect(kitPool(content, 'beastmaster', 9, weapon).map((s) => s.id)).toEqual(['wolf_call_intro']);
    for (const lv of [10, 20, 30, 40, 50]) {
      const pool = kitPool(content, 'beastmaster', lv, weapon) as (SkillDef & { line: string })[];
      expect(pool.filter((s) => s.line === 'sinhvat')).toHaveLength(lv / 10);
      expect(pool.filter((s) => s.line === 'thucvat')).toHaveLength(lv / 10);
      expect(pool).toHaveLength(lv / 5);
    }
    expect(Object.values(kitSkillsFor(content, 'beastmaster', 10, {}, weapon)).map((s) => s.name.replace(/ (Trượng|Roi)$/, ''))).toEqual(['Gọi Sói', 'Roi Dây']);
  });

  const mine = [...content.classKit.skills, ...content.classKit.weaponSkills, ...content.skills.values()].filter((s) => s.classId === 'beastmaster').map((s) => s.id);

  it('5 nghề cũ: kho, ô chiêu, sách không bao giờ thấy chiêu Gọi Thú', () => {
    expect(mine).toHaveLength(31);
    for (const c of ['guardian', 'ranger', 'mage', 'assassin', 'alchemist'] as ClassId[])
      for (const weapon of content.classes.get(c)!.weapons)
        for (const lv of [3, 10, 50]) {
          const seen = [
            ...kitPool(content, c, lv, weapon),
            ...kitVault(content, c, lv, {}, weapon).flatMap((l) => l.skills.map((s) => s.skill)),
            ...Object.values(skillsFor(content, c, lv, {})),
          ].map((s) => s!.id);
          expect(seen.filter((id) => mine.includes(id))).toEqual([]);
        }
  });

  it('cửa hàng, đồ rơi, máy trứng: không bảng dữ liệu nào khác nhắc tới chiêu Gọi Thú; không có biến thể (sách) nào', () => {
    const dir = new URL('../content/data/', import.meta.url);
    for (const f of readdirSync(dir, { recursive: true }) as string[]) {
      if (!f.endsWith('.json') || ['classKit.json', 'skills.json'].includes(f)) continue;
      const text = readFileSync(new URL(f, dir), 'utf8');
      expect(mine.filter((id) => text.includes(`"${id}"`) || text.includes(`:${id}"`)), f).toEqual([]);
    }
    expect([...content.skills.values(), ...content.classKit.weaponSkills].filter((s) => s.variantOf && mine.includes(s.variantOf))).toEqual([]);
  });
});
