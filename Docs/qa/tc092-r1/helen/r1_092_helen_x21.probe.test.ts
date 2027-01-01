// Helen · TC-092 R1 · X-21: kích hoạt (engRun) / phút của Phép Kích Phép + Hạ Một Nổ Nhiều (+ 3 Lối cũ tham chiếu) → phút tới ⭐1 / ⭐4. Mở rộng boss91.probe (TC-091 R2). CHỈ ĐO.
// Chạy: ROOT=<worktree> node node_modules/vitest/vitest.mjs run --root <worktree> --config Docs/qa/tc091-r2/tiara/vitest.tiara.config.ts boss91 --reporter=verbose
// Cách đo như tools/bench-engine.test.ts (World tất định, đồ tham chiếu đúng cấp, bé godMode, chỉ đánh thường mỗi 0,5 s), thêm boss từ bossArena. CHỈ ĐO, không đổi mã sản phẩm.
import { writeFileSync } from 'node:fs';
import { describe, it } from 'vitest';
import { getContent, type ClassId } from '@/content';
import { kitSkillsFor } from '@/domain/character/classKit';
import { skillsFor } from '@/domain/character/skills';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { Enemy } from '@/sim/enemy';
import { parseAsciiLevel } from '@/sim/level';
import { laneOfLoadout } from '@/sim/engines/lanes';
import { NO_INPUT } from '@/sim/types';
import { World } from '@/sim/world';

const content = getContent();
const SEEDS = ['r1', 'r2', 'r3'];
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
const LANES = [
  { id: 'phep_kich_phep', cls: 'mage' as ClassId },
  { id: 'ha_mot_no_nhieu', cls: 'ranger' as ClassId },
  { id: 'khien_day_len', cls: 'guardian' as ClassId },
  { id: 'set_nhay', cls: 'mage' as ClassId },
  { id: 'dau_chong', cls: 'ranger' as ClassId },
];
const OUT = process.env['H369_OUT'] ?? '/tmp/h369-x21.json';
const ROW = '#'.repeat(60);
const MAP = [ROW, ...Array.from({ length: 12 }, (_, i) => '#' + (i === 1 ? '.P' : '..') + '.'.repeat(56) + '#'), ROW];
const wolf = content.enemies.get('moss_wolf')!;
/** Bé + 5 quái thường cùng cấp, 60 s: đếm engRun (kích hoạt đã xử, đúng thứ MazeScene đếm cho ⭐). */
function farm(cls: ClassId, level: number, laneId: string, tier: number, seed: string, cast = false) {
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
describe('X-21', () => {
  it('kích hoạt / phút → phút tới ⭐1 và ⭐4', () => {
    const rows: unknown[] = [];
    for (const L of LANES) {
      const starAt = content.engines.lanes.find((l: { id: string }) => l.id === L.id)!.mastery.starAt as number[];
      for (const [level, tier] of [[10, 1], [20, 2], [30, 3]] as const) {
        const per = SEEDS.map((s) => farm(L.cls, level, L.id, tier, s, L.id === 'phep_kich_phep'));
        const rpm = avg(per);
        const row = { lane: L.id, level, tier, runsPerMin: rpm, star1Min: starAt[0]! / rpm, star4Min: starAt[3]! / rpm, star4Rule1Min: 4 * (starAt[0]! / rpm), starAt0: starAt[0], starAt3: starAt[3] };
        console.log('FARM', JSON.stringify(row));
        rows.push(row);
      }
    }
    writeFileSync(OUT, JSON.stringify(rows, null, 1));
  }, 3_000_000);
});
