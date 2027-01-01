// GT-2, điều kiện golden của Ben (TECH-099 §2.5): G3 không có thú thì không vào nhánh mới, G7 ảnh mạng phòng không Gọi Thú không có khoá `bt`.
// G1 = src/sim/golden + engines/bitparity · G2 = git diff src/sim/golden · G4, G6 = beasts.test.ts · G5 = bài «G5» cuối tệp này (số ghi sẵn).
import { describe, expect, it, vi } from 'vitest';
import { getContent, type SkillDef } from '@/content';
import { kitSkillsFor } from '@/domain/character/classKit';
import { baseStats } from '@/domain/character/stats';
import * as beasts from './beasts';
import { Bot } from './bot';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { resolveLevel } from './resolveLevel';
import { getSkill } from './skills';
import { NO_INPUT } from './types';
import { World } from './world';

vi.mock('./beasts', async (orig) => {
  const real = await orig<typeof import('./beasts')>();
  const boom = () => {
    throw new Error('không có thú mà vẫn chạy nhánh thú');
  };
  return { ...real, updateBeasts: vi.fn(boom), beastMarkAt: vi.fn(boom), steerHome: vi.fn(boom), spawnCub: vi.fn(boom) };
});

const content = getContent();
const world = (ids: string[]) => Object.assign(new World(resolveLevel(content, 'gen:gear_citadel:c2', 40, undefined, ids.length).level, content, { seed: 'g3', party: ids.map((id) => ({ stats: baseStats(content.classes.get(id as 'guardian')!, content.progression, 40) })) }), { godMode: true });

/** Chiêu THẬT của từng nghề có đạn bay, vùng trói, kéo, choáng (K928 P2: bé cầm kiếm không chiêu thì 0 viên đạn, 0 đợt đòn). */
const CASTS: Record<string, string[]> = {
  guardian: ['kit_guardian_kim_10'],
  ranger: ['kit_ranger_thucvat_30', 'kit_ranger_gio_30'],
  mage: ['kit_mage_set_10', 'kit_mage_set_50_scepter'],
  assassin: ['kit_assassin_gio_30', 'kit_assassin_gio_30_claw', 'kit_assassin_gio_30_shuriken'],
  alchemist: ['kit_alchemist_doc_10'],
};
const skillOf = (id: string): SkillDef => {
  const s = (content.skills.get(id) ?? content.classKit.skills.find((k) => k.id === id) ?? content.classKit.weaponSkills.find((k) => k.id === id)) as SkillDef | undefined;
  if (!s) throw new Error(`không có chiêu ${id}`);
  return s;
};

describe('G3: 5 nghề cũ với vũ khí và chiêu thật không đụng mã thú', () => {
  it.each([[['guardian', 'ranger', 'mage']], [['assassin', 'alchemist', 'ranger']]])('%s', (ids) => {
    const w = world(ids);
    w.heroes.forEach((h, i) => {
      h.weapon = content.classes.get(ids[i] as 'guardian')!.starterWeapon as typeof h.weapon;
      h.skills = kitSkillsFor(content, ids[i] as 'guardian', 40);
    });
    const bots = w.heroes.map((_, i) => new Bot(w, {}, i));
    let shots = 0;
    let strikes = 0;
    for (let t = 0; t < 3600; t++) {
      w.step(bots.map((b) => b.input()));
      // Tung thẳng mỗi 2 s để chắc chắn có đủ loại đòn, không tuỳ bot.
      if (t % 120 === 60) w.heroes.forEach((h, i) => CASTS[ids[i]!]!.forEach((id) => getSkill(skillOf(id).behavior).release(w, skillOf(id), h)));
      shots += w.heroShots.length;
      strikes += (w as unknown as { strikes: unknown[] }).strikes.length;
      w.drainEvents();
    }
    expect(w.tick).toBe(3600);
    expect(shots).toBeGreaterThan(0);
    expect(strikes).toBeGreaterThan(0);
    expect(beasts.updateBeasts).not.toHaveBeenCalled();
    expect(w.beasts).toHaveLength(0);
  }, 200_000);
});

it('G7: 60 s, 3 nghề cũ, không ảnh nào có khoá `bt`', () => {
  const w = world(['guardian', 'ranger', 'mage']);
  const bots = w.heroes.map((_, i) => new Bot(w, {}, i));
  expect(w.netFull()).not.toHaveProperty('bt');
  for (let t = 1; t <= 3600; t++) {
    w.step(bots.map((b) => b.input()));
    w.drainEvents();
    if (t % 3 === 0) expect(w.netSnapshot()).not.toHaveProperty('bt');
  }
}, 200_000);

// G5 (K928 P3): Lốc Dao (kéo + đòn theo nhịp) so với số ghi sẵn: vị trí và SỐ LẦN RÚT ngẫu nhiên. Lệch điểm dừng kéo 1 px (quái 0,8 ô chạm điểm dừng) hay rút thừa một lần là đỏ (K943 N2). Tham số chiêu chép tại đây để bảng số đổi không làm đỏ bài.
describe('G5: Lốc Dao không đổi', () => {
  const ROOM = ['###################', '#.................#', '#.................#', '#.................#', '#........P........#', '#.................#', '#.................#', '#.................#', '###################'];
  const run = (params: Record<string, number>) => {
    const w = new World(parseAsciiLevel('t', 'forest', 1, ROOM), content, { seed: 'g5', heroStats: baseStats(content.classes.get('assassin')!, content.progression, 40) });
    w.enemies.length = 0;
    w.step(NO_INPUT);
    let draws = 0;
    w.rng.next = () => (draws++, 0.5);
    const es = [[2.2, 0], [0, -1.6], [-1.2, 1], [0.8, 0]].map(([dx, dy]) => {
      const e = w.spawnEnemy('moss_wolf', 1, 1);
      Object.assign(e, { def: { ...e.def, speed: 0, chaseSpeed: 0, sightTiles: 0.01 }, pos: { x: w.hero.pos.x + dx! * TILE, y: w.hero.pos.y + dy! * TILE }, hp: 1e7, maxHp: 1e7 });
      return e;
    });
    getSkill('rain').release(w, { id: 'g5', key: 'K', behavior: 'rain', castMs: 0, params } as unknown as SkillDef, w.hero);
    const trace: number[][] = [];
    for (let i = 1; i <= 90; i++) {
      w.step(NO_INPUT);
      if (i % 15 === 0) trace.push(es.flatMap((e) => [Math.round((e.pos.x - w.hero.pos.x) * 100) / 100, Math.round((e.pos.y - w.hero.pos.y) * 100) / 100]));
    }
    return [...trace, [draws]];
  };
  it('kéo mạnh (dạng gốc)', () => {
    expect(run({ aheadTiles: 0, waves: 4, intervalMs: 250, radius: 160, damageMul: 0.7, pull: 160 })).toMatchInlineSnapshot(`
      [
        [
          140.8,
          0,
          0,
          -102.4,
          -76.8,
          64,
          51.2,
          0,
        ],
        [
          122.13,
          0,
          0,
          -83.73,
          -62.46,
          52.05,
          36.83,
          0,
        ],
        [
          108.8,
          0,
          0,
          -70.4,
          -52.22,
          43.51,
          33.57,
          0,
        ],
        [
          95.47,
          0,
          0,
          -57.07,
          -41.97,
          34.98,
          32.63,
          0,
        ],
        [
          82.13,
          0,
          0,
          -43.73,
          -31.73,
          26.44,
          32.26,
          0,
        ],
        [
          82.13,
          0,
          0,
          -43.73,
          -31.73,
          26.44,
          32.26,
          0,
        ],
        [
          16,
        ],
      ]
    `);
  });
  it('vuốt (bản _claw)', () => {
    expect(run({ aheadTiles: 0, waves: 2, intervalMs: 250, radius: 192, damageMul: 1.4, pull: 160 })).toMatchInlineSnapshot(`
      [
        [
          140.8,
          0,
          0,
          -102.4,
          -76.8,
          64,
          51.2,
          0,
        ],
        [
          122.13,
          0,
          0,
          -83.73,
          -62.46,
          52.05,
          36.83,
          0,
        ],
        [
          108.8,
          0,
          0,
          -70.4,
          -52.22,
          43.51,
          33.57,
          0,
        ],
        [
          108.8,
          0,
          0,
          -70.4,
          -52.22,
          43.51,
          33.57,
          0,
        ],
        [
          108.8,
          0,
          0,
          -70.4,
          -52.22,
          43.51,
          33.57,
          0,
        ],
        [
          108.8,
          0,
          0,
          -70.4,
          -52.22,
          43.51,
          33.57,
          0,
        ],
        [
          8,
        ],
      ]
    `);
  });
});
