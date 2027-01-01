// Helen · TC-092 R2 (gốc June R1) · TC-092-16-2/X-21/ca 12 · thêm T0 cấp 1: phút để ⭐1 = starAt[0] / engRun-mỗi-phút (bot 60 s, 5 quái liên tục), ⭐4 = 4 ván × ⭐1 (PD-523: +1 ⭐ mỗi ván qua starAt[0], capPerRun 1).
// Mọi 6 Lối × T1/T2/T3. CHỈ ĐO. Đếm sự kiện `engRun` (đúng thứ MazeScene đếm). Lối CHUỖI: bé bấm K mỗi 1 s như bench-engine.
// Chạy: node node_modules/vitest/vitest.mjs run --root <worktree> --config Docs/qa/tc092-r1/june/vitest.june.config.ts r1_092_june_star
import { writeFileSync } from 'node:fs';
import { describe, it } from 'vitest';
import { getContent, type ClassId } from '@/content';
import { kitSkillsFor } from '@/domain/character/classKit';
import { skillsFor } from '@/domain/character/skills';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { Enemy } from '@/sim/enemy';
import { laneOfLoadout } from '@/sim/engines/lanes';
import { parseAsciiLevel } from '@/sim/level';
import { NO_INPUT } from '@/sim/types';
import { World } from '@/sim/world';

const content = getContent();
const OUT = process.env['R2_OUT'] ?? '/tmp/r2-star.json';
const SEEDS = ['r1', 'r2', 'r3'];
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
const ROW = '#'.repeat(60);
const MAP = [ROW, ...Array.from({ length: 12 }, (_, i) => '#' + (i === 1 ? '.P' : '..') + '.'.repeat(56) + '#'), ROW];
const wolf = content.enemies.get('moss_wolf')!;
const LANES = content.engines.lanes.map((l) => ({ id: l.id, cls: l.classId as ClassId, chain: l.engine === 'chain', starAt0: l.mastery.starAt[0]! }));

function farm(cls: ClassId, level: number, laneId: string, tier: number, seed: string, cast: boolean) {
  const lane = laneOfLoadout(content, { id: laneId, t: tier, s: 0 })!;
  const w = new World(parseAsciiLevel('t', 'forest', level, MAP), content, { seed, heroStats: referenceHeroStats(content, cls, level), heroGear: referenceHeroGear(content, cls, level), engines: { lanes: [lane] } });
  const h = w.heroes[0]!;
  h.skills = cast ? kitSkillsFor(content, cls, level, undefined, WEAPON[cls]) : skillsFor(content, cls, level);
  h.weapon = WEAPON[cls];
  if (cls === 'guardian') h.hasShield = true;
  w.godMode = true;
  w.enemies.length = 0;
  h.pos = { x: 600, y: 300 };
  let uid = 1;
  const spawn = (i: number) => { const a = (i / 5) * Math.PI * 2; w.enemies.push(new Enemy(uid++, `b${uid}`, wolf, level, { x: 600 + Math.cos(a) * 130, y: 300 + Math.sin(a) * 130 })); };
  for (let i = 0; i < 5; i++) spawn(i);
  let runs = 0;
  for (let t = 0; t < 3600; t++) {
    let near: Enemy | null = null;
    for (const e of w.enemies) if (e.alive && (!near || Math.hypot(e.pos.x - h.pos.x, e.pos.y - h.pos.y) < Math.hypot(near.pos.x - h.pos.x, near.pos.y - h.pos.y))) near = e;
    const d = near ? Math.hypot(near.pos.x - h.pos.x, near.pos.y - h.pos.y) || 1 : 1;
    w.step({ ...NO_INPUT, mx: near && d > 30 ? (near.pos.x - h.pos.x) / d : 0, my: near && d > 30 ? (near.pos.y - h.pos.y) / d : 0, attack: t % 30 === 0, ...(cast && t % 60 === 0 ? { skill: 'K' as const } : {}) });
    for (const ev of w.drainEvents()) if (ev.type === 'engRun') runs++;
    for (let i = w.enemies.length - 1; i >= 0; i--) if (!w.enemies[i]!.alive) w.enemies.splice(i, 1);
    while (w.enemies.length < 5) spawn(uid);
  }
  return runs;
}
const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
describe('TC-092-16-2 · phút tới ⭐1 / ⭐4 mọi Lối', () => {
  it('đo', () => {
    const rows: unknown[] = [];
    for (const L of LANES)
      for (const [level, tier] of [[1, 0], [10, 1], [20, 2], [30, 3]] as const) {
        const rpm = avg(SEEDS.map((s) => farm(L.cls, level, L.id, tier, s, L.chain)));
        const min1 = L.starAt0 / rpm;
        const row = { lane: L.id, level, tier, starAt0: L.starAt0, runsPerMin: rpm, min1, min4: min1 * 4, ok1: min1 >= 8 && min1 <= 12, ok4: min1 * 4 >= 32 && min1 * 4 <= 48, active: rpm > 0 };
        console.log('STAR', JSON.stringify(row));
        rows.push(row);
      }
    writeFileSync(OUT, JSON.stringify(rows, null, 1));
  }, 3_000_000);
});
