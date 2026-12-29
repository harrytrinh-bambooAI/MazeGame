// Helen · TC-091 R2 · đo thêm (a) thời gian hạ boss Rừng / Mỏ (+ Đầm tham khảo) với mỗi Lối T3 so với bé không Lối; (b) số kích hoạt (engRun) mỗi phút để suy ⭐1 / ⭐4.
// Chạy: ROOT=<worktree> node node_modules/vitest/vitest.mjs run --root <worktree> --config Docs/qa/tc091-r2/tiara/vitest.tiara.config.ts boss91 --reporter=verbose
// Cách đo như tools/bench-engine.test.ts (World tất định, đồ tham chiếu đúng cấp, bé godMode, chỉ đánh thường mỗi 0,5 s), thêm boss từ bossArena. CHỈ ĐO, không đổi mã sản phẩm.
import { writeFileSync } from 'node:fs';
import { describe, it } from 'vitest';
import { getContent, type ClassId } from '@/content';
import { skillsFor } from '@/domain/character/skills';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { Bot } from '@/sim/bot';
import { bossArena } from '@/sim/bossArenas';
import { Enemy } from '@/sim/enemy';
import { parseAsciiLevel } from '@/sim/level';
import { laneOfLoadout } from '@/sim/engines/lanes';
import { NO_INPUT } from '@/sim/types';
import { World } from '@/sim/world';

const content = getContent();
const SEEDS = ['r1', 'r2', 'r3'];
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
const LANES = [
  { id: 'khien_day_len', cls: 'guardian' as ClassId },
  { id: 'set_nhay', cls: 'mage' as ClassId },
  { id: 'dau_chong', cls: 'ranger' as ClassId },
];
const BOSSES = ['forest', 'crystal_mine', 'mist_swamp'] as const;
const OUT = process.env['H333_OUT'] ?? '/tmp/h333-boss.json';

function fight(region: string, cls: ClassId, heroLevel: number, laneId: string | null, tier: number, seed: string) {
  const bossLevel = content.regionById.get(region)!.levelRange![1];
  const lane = laneId ? laneOfLoadout(content, { id: laneId, t: tier, s: 0 })! : null;
  const w = new World(bossArena(region, bossLevel)!.level, content, {
    seed,
    heroStats: referenceHeroStats(content, cls, heroLevel),
    heroGear: referenceHeroGear(content, cls, heroLevel),
    creepLive: true,
    ...(lane ? { engines: { lanes: [lane] } } : {}),
  });
  const h = w.heroes[0]!;
  h.skills = skillsFor(content, cls, heroLevel);
  h.weapon = WEAPON[cls];
  if (cls === 'guardian') h.hasShield = true;
  w.godMode = true;
  const bot = new Bot(w, {}, 0);
  let runs = 0, engDmg = 0, total = 0, blocks = 0, bossDmg = 0;
  const MAX = 60 * 60 * 10;
  for (let t = 0; t < MAX; t++) {
    const b = w.boss;
    if (b && !b.alive) return { sec: t / 60, killed: true, runs, engShare: total ? engDmg / total : 0, blocks, bossDmg };
    w.step(bot.input());
    for (const ev of w.drainEvents()) {
      if (ev.type === 'enemyHit') { total += ev.damage; if (ev.eng) engDmg += ev.damage; }
      else if (ev.type === 'bossHit') bossDmg += ev.damage;
      else if (ev.type === 'engRun') runs++;
      else if (ev.type === 'heroBlock') blocks++;
    }
    if (h.state === 'down') h.setState('idle', w.time);
  }
  return { sec: MAX / 60, killed: false, runs, engShare: total ? engDmg / total : 0, blocks, bossDmg, bossHpLeft: w.boss ? w.boss.hp / w.boss.maxHp : 0 };
}

const ROW = '#'.repeat(60);
const MAP = [ROW, ...Array.from({ length: 12 }, (_, i) => '#' + (i === 1 ? '.P' : '..') + '.'.repeat(56) + '#'), ROW];
const wolf = content.enemies.get('moss_wolf')!;
/** Bé + 5 quái thường cùng cấp, 60 s: đếm engRun (kích hoạt đã xử, đúng thứ MazeScene đếm cho ⭐). */
function farm(cls: ClassId, level: number, laneId: string, tier: number, seed: string) {
  const lane = laneOfLoadout(content, { id: laneId, t: tier, s: 0 })!;
  const w = new World(parseAsciiLevel('t', 'forest', level, MAP), content, { seed, heroStats: referenceHeroStats(content, cls, level), heroGear: referenceHeroGear(content, cls, level), engines: { lanes: [lane] } });
  const h = w.heroes[0]!;
  h.skills = skillsFor(content, cls, level);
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
    w.step({ ...NO_INPUT, mx: near && d > 30 ? (near.pos.x - h.pos.x) / d : 0, my: near && d > 30 ? (near.pos.y - h.pos.y) / d : 0, attack: t % 30 === 0 });
    for (const ev of w.drainEvents()) if (ev.type === 'engRun') runs++;
    for (let i = w.enemies.length - 1; i >= 0; i--) if (!w.enemies[i]!.alive) w.enemies.splice(i, 1);
    while (w.enemies.length < 5) spawn(uid);
  }
  return runs;
}

const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
describe('R2 đo thêm', () => {
  it('(a) thời gian hạ boss: T3 so với không Lối', () => {
    const rows: unknown[] = [];
    for (const region of BOSSES) {
      const top = content.regionById.get(region)!.levelRange![1];
      for (const heroLevel of [...new Set([top, 30])]) {
        for (const L of LANES) {
          const off = SEEDS.map((s) => fight(region, L.cls, heroLevel, null, 0, s));
          const on = SEEDS.map((s) => fight(region, L.cls, heroLevel, L.id, 3, s));
          const row = { region, bossLevel: top, heroLevel, lane: L.id, offSec: avg(off.map((r) => r.sec)), onSec: avg(on.map((r) => r.sec)), offKilled: off.every((r) => r.killed), onKilled: on.every((r) => r.killed), runs: avg(on.map((r) => r.runs)), engShare: avg(on.map((r) => r.engShare)), blocks: avg(on.map((r) => r.blocks)), bossDmgOff: avg(off.map((r) => r.bossDmg)), bossDmgOn: avg(on.map((r) => r.bossDmg)), left: avg(on.map((r) => (r as any).bossHpLeft ?? 0)) };
          console.log('BOSS', JSON.stringify(row));
          rows.push(row);
        }
      }
    }
    writeFileSync(OUT, JSON.stringify(rows, null, 1));
  }, 3_000_000);
  it('(b) kích hoạt / phút cho ⭐', () => {
    const rows: unknown[] = [];
    for (const L of LANES)
      for (const [level, tier] of [[10, 1], [20, 2], [30, 3]] as const) {
        const per = SEEDS.map((s) => farm(L.cls, level, L.id, tier, s));
        const row = { lane: L.id, level, tier, runsPerMin: avg(per), minTo150: 150 / avg(per) };
        console.log('FARM', JSON.stringify(row));
        rows.push(row);
      }
    writeFileSync(OUT.replace('.json', '-farm.json'), JSON.stringify(rows, null, 1));
  }, 3_000_000);
});
