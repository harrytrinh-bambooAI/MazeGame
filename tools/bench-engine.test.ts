// Đo cỗ máy Lối (AC-091-6-8, B-K-251229-328): chỉ chạy khi BENCH_ENGINE=1 (qua `node tools/bench-engine.mjs`), ghi JSON ra BENCH_ENGINE_OUT.
// Sim tất định, không rút số ngẫu nhiên ngoài rng của World. CHỈ ĐO: không đổi số trong engines.json.
import { writeFileSync } from 'node:fs';
import { describe, it } from 'vitest';
import { getContent, type ClassId } from '@/content';
import { kitSkillsFor } from '@/domain/character/classKit';
import { skillsFor } from '@/domain/character/skills';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { Enemy } from '@/sim/enemy';
import { parseAsciiLevel } from '@/sim/level';
import { laneOfLoadout } from '@/sim/engines/lanes';
import { Engines, type EngineLane } from '@/sim/engines';
import { NO_INPUT } from '@/sim/types';
import { World } from '@/sim/world';

const content = getContent();
const SEEDS = ['b1', 'b2', 'b3', 'b4', 'b5'];
const TICKS = 3600; // 60 s
const FOES = 5;
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand', assassin: 'sword', alchemist: 'wand', beastmaster: 'wand' } as const;
/** CHUỖI (US-092-2, K-251229-345): mọi Lối `chain` trong engines.json; bé bấm K khi đo (`cast`). */
const chainData = content.engines.lanes.filter((l) => l.engine === 'chain').map((l) => ({ id: l.id, cls: l.classId, cast: true }));
const LANES = [
  { id: 'khien_day_len', cls: 'guardian' as ClassId, cast: false },
  { id: 'set_nhay', cls: 'mage' as ClassId, cast: false },
  { id: 'dau_chong', cls: 'ranger' as ClassId, cast: false },
  { id: 'giao_xuyen_nay', cls: 'guardian' as ClassId, cast: false },
  ...chainData,
];
const laneAt = (id: string, t: number, s: number): EngineLane => laneOfLoadout(content, { id, t, s })!;
/** Cấp → tầng + ⭐ (T1 cấp 10, T2 cấp 20, T3 cấp 30, T4 cấp 40; cấp 35 mở sớm T4 khi ⭐ ≥ 4). */
const ROWS = [
  { level: 1, t: 0, s: 0 },
  { level: 10, t: 1, s: 0 },
  { level: 20, t: 2, s: 0 },
  { level: 30, t: 3, s: 0 },
  { level: 35, t: 4, s: 4 },
  { level: 35, t: 3, s: 0 },
  { level: 40, t: 4, s: 0 },
];
const ROW = '#'.repeat(60);
const MAP = [ROW, ...Array.from({ length: 12 }, (_, i) => '#' + (i === 1 ? '.P' : '..') + '.'.repeat(56) + '#'), ROW];
const wolf = content.enemies.get('moss_wolf')!;

/** Một ván 60 s: bé + quái thường cùng cấp (5 con, chết thì thế con mới), bé luôn đuổi quái gần nhất và đánh thường (nhịp cố định). */
/** `cast`: bé bấm K mỗi 1 s (Lối CHUỖI cần tung chiêu; đo cả bật lẫn tắt cùng nhịp). Lối cũ không bấm → số y bản v1.02. */
function run(cls: ClassId, level: number, lane: EngineLane | null, seed: string, foes: number, tank = false, cast = false) {
  const stats = referenceHeroStats(content, cls, level);
  const w = new World(parseAsciiLevel('t', 'forest', level, MAP), content, { seed, heroStats: stats, heroGear: referenceHeroGear(content, cls, level), ...(lane ? { engines: { lanes: [lane] } } : {}) });
  const h = w.heroes[0]!;
  // Lối CHUỖI (K-251229-354): chiêu theo bộ nghề như khi chơi thật (CLASS_KIT_LIVE: Pháp sư cấp 10 có 2 chiêu, cấp 20+ có 3); Lối khác giữ skillsFor (số y bản cũ).
  h.skills = cast ? kitSkillsFor(content, cls, level, undefined, WEAPON[cls]) : skillsFor(content, cls, level);
  h.weapon = WEAPON[cls];
  if (cls === 'guardian') h.hasShield = true;
  w.godMode = true; // bé không ngã: ván đủ 60 s ở mọi cấp
  w.enemies.length = 0;
  h.pos = { x: 600, y: 300 };
  let uid = 1;
  const spawn = (i: number) => {
    const a = (i / foes) * Math.PI * 2;
    const e = new Enemy(uid++, `b${uid}`, wolf, level, { x: 600 + Math.cos(a) * 130, y: 300 + Math.sin(a) * 130 });
    if (tank) e.hp = e.maxHp = 1e9; // đo đơn mục tiêu: quái không chết nên chồng / nhảy không bị cắt
    w.enemies.push(e);
  };
  for (let i = 0; i < foes; i++) spawn(i);
  let total = 0, direct = 0, directN = 0, eng = 0, blocks = 0, kills = 0, engHits = 0, chainCasts = 0;
  // Chiêu kích qua chuỗi = sự kiện skillCast phát ra TRONG bước cỗ máy (chain.run); chiêu bé tự bấm phát trong tryCast.
  const ev = w as unknown as { events: { type: string }[] };
  const orig = Engines.prototype.tick;
  if (cast) Engines.prototype.tick = function (this: Engines, world) {
    const n = ev.events.length;
    orig.call(this, world);
    for (let i = n; i < ev.events.length; i++) if (ev.events[i]!.type === 'skillCast') chainCasts++;
  };
  for (let t = 0; t < TICKS; t++) {
    let near: Enemy | null = null;
    for (const e of w.enemies) if (e.alive && (!near || Math.hypot(e.pos.x - h.pos.x, e.pos.y - h.pos.y) < Math.hypot(near.pos.x - h.pos.x, near.pos.y - h.pos.y))) near = e;
    const d = near ? Math.hypot(near.pos.x - h.pos.x, near.pos.y - h.pos.y) || 1 : 1;
    const mx = near && d > 30 ? (near.pos.x - h.pos.x) / d : 0;
    const my = near && d > 30 ? (near.pos.y - h.pos.y) / d : 0;
    w.step({ ...NO_INPUT, mx, my, attack: t % (tank ? 120 : 30) === 0, ...(cast && t % 60 === 0 ? { skill: 'K' as const } : {}) });
    for (const ev of w.drainEvents()) {
      if (ev.type === 'enemyHit') {
        total += ev.damage;
        if (ev.eng) (eng += ev.damage), engHits++;
        else (direct += ev.damage), directN++;
        if (ev.killed) kills++;
      } else if (ev.type === 'heroBlock') blocks++;
    }
    for (let i = w.enemies.length - 1; i >= 0; i--) if (!w.enemies[i]!.alive) w.enemies.splice(i, 1);
    while (w.enemies.length < foes) spawn(uid);
  }
  Engines.prototype.tick = orig;
  return { dps: total / (TICKS / 60), directPerHit: directN ? direct / directN : 0, engShare: total ? eng / total : 0, blocks, kills, engHits, hitsPerKill: kills ? directN / kills : 0, chainCasts };
}

const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
function measure(cls: ClassId, level: number, lane: EngineLane | null, foes: number, tank = false, cast = false) {
  const rs = SEEDS.map((s) => run(cls, level, lane, s, foes, tank, cast));
  return { per: rs.map((r) => r.dps), hitsPerKill: avg(rs.map((r) => r.hitsPerKill)), engHits: avg(rs.map((r) => r.engHits)), dps: avg(rs.map((r) => r.dps)), directPerHit: avg(rs.map((r) => r.directPerHit)), engShare: avg(rs.map((r) => r.engShare)), blocks: avg(rs.map((r) => r.blocks)), kills: avg(rs.map((r) => r.kills)), chainCasts: avg(rs.map((r) => r.chainCasts)) };
}

describe.runIf(process.env.BENCH_ENGINE === '1')('bench-engine', () => {
  it('đo mọi Lối × cấp, và đơn mục tiêu theo ⭐', () => {
    const rows: unknown[] = [];
    for (const L of LANES)
      for (const r of ROWS) {
        const lane = laneAt(L.id, r.t, r.s);
        const off = measure(L.cls, r.level, null, FOES, false, L.cast);
        const on = measure(L.cls, r.level, lane, FOES, false, L.cast);
        const idx = on.per.map((d, i) => (d / off.per[i]!) * 100); // cùng seed bật / tắt
        rows.push({ lane: L.id, cls: L.cls, level: r.level, tier: r.t, stars: r.s, dpsOff: off.dps, dpsOn: on.dps, index: (on.dps / off.dps) * 100, idxMin: Math.min(...idx), idxMax: Math.max(...idx), engShare: on.engShare, engHits: on.engHits, blocks: on.blocks, kills: on.kills, hitsPerKill: off.hitsPerKill, chainCasts: on.chainCasts });
      }
    // Tầng theo cấp (O-5 TC-091 R2, B-K-251229-335): cùng cấp, đo T0..T3 (⭐0) để kiểm mỗi tầng không yếu hơn tầng trước. T4 khoá (t4Live=false) nên không đo.
    const tiers: unknown[] = [];
    for (const L of LANES)
      for (const level of [1, 10, 20, 30, 35, 40]) {
        const off = measure(L.cls, level, null, FOES, false, L.cast);
        for (const t of [0, 1, 2, 3]) {
          const on = measure(L.cls, level, laneAt(L.id, t, 0), FOES, false, L.cast);
          tiers.push({ lane: L.id, level, tier: t, index: (on.dps / off.dps) * 100, engShare: on.engShare, engHits: on.engHits, chainCasts: on.chainCasts });
        }
      }
    const single: unknown[] = [];
    for (const L of LANES)
      for (const s of [0, 5]) {
        const lane = laneAt(L.id, 4, s);
        const m = measure(L.cls, 40, lane, 1, true, L.cast);
        single.push({ lane: L.id, level: 40, tier: 4, stars: s, directPerHit: m.directPerHit, dps: m.dps, engShare: m.engShare, engHits: m.engHits, blocks: m.blocks });
      }
    writeFileSync(process.env.BENCH_ENGINE_OUT!, JSON.stringify({ seeds: SEEDS, ticks: TICKS, foes: FOES, rows, tiers, single }, null, 1));
  }, 3_000_000);
});
