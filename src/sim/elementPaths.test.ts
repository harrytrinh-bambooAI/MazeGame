// 1.0.3 #15 (TECH-103-HE mục 2.2, 3.2): quét MỌI chiêu và mọi đường gây đòn — đòn của chiêu phải mang đúng hệ của chiêu tới `hitEnemy`.
// Chiêu / đường không hệ theo thiết kế khai rõ ở `NO_ELEMENT` / `describe` cuối.
import { describe, expect, it, vi } from 'vitest';
import { getContent, type SkillDef } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { baseStats } from '@/domain/character/stats';
import { laneOfLoadout } from './engines/lanes';
import { parseAsciiLevel } from './level';
import { getSkill } from './skills';
import { NO_INPUT } from './types';
import { World, type WorldOptions } from './world';

const content = getContent();
const ROWS = ['####################', ...Array.from({ length: 12 }, () => '#..................#'), '####################'];
ROWS[6] = '#.....P............#';

type Sweep = SkillDef & { line?: string; weapon?: string };
const kit: Sweep[] = [...content.classKit.skills, ...content.classKit.weaponSkills];
const t4: Sweep[] = content.engines.lanes.map((l) => l.tiers[4]!.skill!);
const base: Sweep[] = [...content.skills.values()];
const ALL = [...kit, ...t4, ...base];

/** Chiêu không hệ theo thiết kế → lý do. Chiêu nào ngoài danh sách này đều phải có hệ. */
const NO_ELEMENT = new Map<string, string>([
  ...kit.filter((s) => s.line === 'yduoc').map((s) => [s.id, 'Y dược đứng ngoài hai vòng (US-103 mục 3)'] as const),
  ...base.map((s) => [s.id, 'chiêu gốc / nhập môn trong skills.json: không thuộc dòng nào (US-103 mục 3, PD chiêu nhập môn không hệ)'] as const),
]);

function mk(classId: string, weapon?: string, extra: Partial<WorldOptions> = {}) {
  const cls = content.classes.get(classId as never)!;
  const w = new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, {
    seed: 'z', classKit: true, elements: true,
    heroStats: { ...baseStats(cls, content.progression, 50), atk: 100 },
    heroKit: kitCombat(content, classId as never, 50),
    ...extra,
  });
  const h = w.hero;
  h.facing = { x: 1, y: 0 };
  h.weapon = (weapon ?? cls.starterWeapon) as typeof h.weapon;
  for (const [dx, dy] of [[1, 0], [2, 0], [3, 0], [4, 1], [2, 1], [3, -1]] as const) {
    const e = w.spawnEnemy('moss_wolf', 6 + dx, 6 + dy);
    e.hp = e.maxHp = 1e9;
  }
  return w;
}

/** Chạy `ticks` nhịp, trả đòn trúng không phải đòn cỗ máy / nhịp độc. */
function run(w: World, ticks: number, input = NO_INPUT) {
  const hits: (string | undefined)[] = [];
  for (let i = 0; i < ticks; i++) {
    w.hero.hp = w.hero.maxHp;
    w.step(input);
    for (const e of w.drainEvents()) if (e.type === 'enemyHit' && !e.eng) hits.push(e.el);
  }
  return hits;
}

const hitting = new Set<string>();

describe('mọi chiêu: đòn trúng mang đúng hệ của chiêu', () => {
  it('chiêu mốc và T4 đều có hệ, trừ Y dược', () => {
    for (const s of ALL) expect(!!s.element, `${s.id}: ${NO_ELEMENT.get(s.id) ?? 'phải có hệ'}`).toBe(!NO_ELEMENT.has(s.id));
  });

  it.each(ALL.map((s) => [s.id, s] as const))('%s', (id, s) => {
    const w = mk(s.classId, s.weapon);
    const poison = vi.spyOn(w, 'applyPoison');
    getSkill(s.behavior).release(w, s, w.hero);
    const hits = run(w, 420);
    if (hits.length) hitting.add(id);
    expect(hits.filter((el) => el !== s.element), `${hits.length} đòn`).toEqual([]);
    for (const [, spec] of poison.mock.calls) expect(spec.element).toBe(s.element);
  });

  it('phép quét không rỗng: ít nhất 166 chiêu mốc + T4 gây đòn thật', () => {
    expect([...kit, ...t4].filter((s) => hitting.has(s.id)).length).toBeGreaterThanOrEqual(166);
  });
});

describe('đường gây đòn đặc biệt', () => {
  it('độc đủ lớp nổ: đòn nổ giữ hệ', () => {
    const w = mk('alchemist');
    const e = w.enemies[0]!;
    w.applyPoison(e, { stacks: 3, ms: 5000, element: 'doc', burstAt: 3, burstMul: 1, burstRadius: 80 }, 0, e);
    const hits = run(w, 2);
    expect(hits.length).toBeGreaterThan(0);
    expect(new Set(hits)).toEqual(new Set(['doc']));
  });

  it('Lối CHUỖI tung chiêu thật của bé → đòn có hệ (Jarvis chốt M2)', () => {
    const lane = laneOfLoadout(content, { id: 'phep_kich_phep', t: 3, s: 0 })!;
    const w = mk('mage', undefined, { engines: { lanes: [lane] } });
    const rain = kit.find((s) => s.classId === 'mage' && s.line === 'lua' && s.behavior === 'bounce_shot')!;
    w.hero.skills = { K: { ...rain, key: 'K', manaCost: 0, cooldownMs: 0 }, L: { ...rain, key: 'L', manaCost: 0, cooldownMs: 0 } };
    for (let i = 0; i < 3; i++) w.engines!.onCast(w, w.hero, w.hero.skills.K!);
    const hits = run(w, 120);
    expect(hits.length).toBeGreaterThan(0);
    expect(new Set(hits)).toEqual(new Set(['lua']));
  });

  // Không hệ theo thiết kế (AC-103E-1-6): đòn thường (mọi vũ khí, gồm xé của vuốt, sói con của còi), sao phép của bộ đồ, thú cưng, đòn cỗ máy.
  const weapons = [...content.classes.values()].flatMap((c) => c.weapons.map((weapon) => [weapon, c.id] as const));
  it.each(weapons)('đòn thường %s (%s) không mang hệ', (weapon, classId) => {
    const w = mk(classId, weapon);
    const hits: (string | undefined)[] = [];
    for (let i = 0; i < 20; i++) hits.push(...run(w, 30, { ...NO_INPUT, attack: true }), ...run(w, 10));
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.filter((el) => el !== undefined)).toEqual([]);
  });

  it('đòn cỗ máy (engine) không khắc chế và không mang hệ', () => {
    const w = mk('guardian');
    const e = w.enemies[0]!;
    e.defense = 0;
    w.hitEnemy(e, 100, w.hero.pos, 0, 0, { seat: 0, engine: true, element: 'am' });
    const ev = w.drainEvents().find((x) => x.type === 'enemyHit')!;
    expect(ev).toMatchObject({ damage: 100, eng: true });
    expect(ev).not.toHaveProperty('el');
  });

  it('cờ tắt: đòn không có khoá `el`', () => {
    const s = kit.find((x) => x.behavior === 'slam' && (x.params.damageMul as number) > 0)!;
    const w = mk(s.classId, s.weapon, { elements: false });
    getSkill(s.behavior).release(w, s, w.hero);
    w.step(NO_INPUT);
    const hits = w.drainEvents().filter((e) => e.type === 'enemyHit');
    expect(hits.length).toBeGreaterThan(0);
    for (const h of hits) expect(h).not.toHaveProperty('el');
  });
});

