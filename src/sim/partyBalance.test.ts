// Đo cân bằng theo số người bằng bot (Docs/platform/MULTIPLAYER.md §A.7). CHỈ CHẠY khi PARTY_BALANCE=1 (tốn vài phút):
//   PARTY_BALANCE=1 PARTY_OUT=/tmp/pb.md npx vitest run src/sim/partyBalance
// Biến: PARTY_SEEDS (mặc định 4), PARTY_ONLY=forest,boss:castle (lọc), PARTY_PASSIVE=1 (thêm lượt bot thụ động).
// Mỗi (vùng, n, hạt giống) chạy một ván; nghề chỗ 0 xoay vòng theo hạt giống để n = 1 đo đủ ba nghề.
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { Bot } from './bot';
import { buildWorld, type Scenario } from './golden/scenarios';
import { NO_INPUT, type HeroInput } from './types';

const ON = process.env.PARTY_BALANCE === '1';
const OUT = process.env.PARTY_OUT ?? '/dev/null';
const SEEDS = Number(process.env.PARTY_SEEDS ?? 4);
const ONLY = process.env.PARTY_ONLY?.split(',');
const PASSIVE = process.env.PARTY_PASSIVE === '1';
// Kết quả máy đọc được, ghi lại SAU MỖI (ca, n): sống sót khi bị ngắt giữa chừng. PARTY_JSON=đường dẫn (mặc định không ghi).
const JSON_OUT = process.env.PARTY_JSON;
const TICK_CAP = Number(process.env.PARTY_TICK_CAP ?? 0); // 0 = dùng maxTicks của ca
function saveJson(key: string, runs: RunStat[]) {
  if (!JSON_OUT) return;
  const all: Record<string, RunStat[]> = existsSync(JSON_OUT) ? JSON.parse(readFileSync(JSON_OUT, 'utf8')) : {};
  all[key] = runs;
  writeFileSync(JSON_OUT, JSON.stringify(all, null, 1));
}
const CLS = ['guardian', 'ranger', 'mage'] as const;

interface Case {
  id: string;
  level: (seed: string) => string;
  lv: number;
  maxTicks: number;
  boss: boolean;
}
const CASES: Case[] = [
  { id: 'forest', level: (s) => `gen:forest:${s}`, lv: 10, maxTicks: 60 * 60 * 10, boss: false },
  { id: 'mine', level: (s) => `gen:crystal_mine:${s}`, lv: 20, maxTicks: 60 * 60 * 10, boss: false },
  { id: 'swamp', level: (s) => `gen:mist_swamp:${s}`, lv: 30, maxTicks: 60 * 60 * 10, boss: false },
  { id: 'citadel', level: (s) => `gen:gear_citadel:${s}`, lv: 40, maxTicks: 60 * 60 * 10, boss: false },
  { id: 'castle', level: (s) => `gen:sun_moon_castle:${s}`, lv: 50, maxTicks: 60 * 60 * 10, boss: false },
  { id: 'boss:forest', level: () => 'boss:forest', lv: 10, maxTicks: 60 * 60 * 8, boss: true },
  { id: 'boss:mine', level: () => 'boss:crystal_mine', lv: 20, maxTicks: 60 * 60 * 8, boss: true },
  { id: 'boss:swamp', level: () => 'boss:mist_swamp', lv: 30, maxTicks: 60 * 60 * 8, boss: true },
  { id: 'boss:citadel', level: () => 'boss:gear_citadel', lv: 40, maxTicks: 60 * 60 * 8, boss: true },
  { id: 'boss:castle', level: () => 'boss:sun_moon_castle', lv: 50, maxTicks: 60 * 60 * 8, boss: true },
];

export interface RunStat {
  done: boolean;
  secs: number;
  downs: number;
  wipes: number;
  revives: number;
  dmg: number[];
  enemies: number;
  awakeMax: number;
  mapW: number;
  msPerTick: number;
  bad: string | null;
  extraFired: number;
}

const passive = (i: HeroInput): HeroInput => ({ ...i, attack: false, skill: null });

export function runOnce(c: Case, n: number, k: number, mode: 'bot' | 'passive' = 'bot'): RunStat {
  const seed = `pb${k}`;
  const sc: Scenario = { id: `${c.id}-${n}-${k}`, level: c.level(seed), cls: CLS[k % 3]!, seed, mode: 'bot', ticks: TICK_CAP || c.maxTicks, heroLevel: c.lv, mazeLevel: c.lv };
  const w = buildWorld(sc, n);
  const bots = Array.from({ length: n }, (_, i) => new Bot(w, {}, i));
  const st: RunStat = { done: false, secs: 0, downs: 0, wipes: 0, revives: 0, dmg: [0, 0, 0], enemies: w.enemies.length, awakeMax: 0, mapW: w.grid.w, msPerTick: 0, bad: null, extraFired: 0 };
  let t = 0;
  let cpu = 0;
  const cap = TICK_CAP || c.maxTicks;
  for (; t < cap && !st.done; t++) {
    const inputs = bots.map((b, i) => (mode === 'passive' && i > 0 ? NO_INPUT : mode === 'passive' ? passive(b.input()) : b.input()));
    const t0 = performance.now();
    w.step(n === 1 ? inputs[0]! : inputs);
    cpu += performance.now() - t0;
    for (const e of w.drainEvents()) {
      if (e.type === 'heroDown') st.downs++;
      else if (e.type === 'partyWipe') st.wipes++;
      else if (e.type === 'heroRevived') st.revives++;
      else if (e.type === 'heroHurt') st.dmg[e.seat ?? 0]! += e.damage;
      else if (e.type === 'exitReached' && w.allAtExit()) st.done = true;
      else if (e.type === 'bossDefeated') st.done = true;
    }
    if (t % 30 === 0) {
      let awake = 0;
      for (const e of w.enemies) if (e.alive && e.aggro) awake++;
      st.awakeMax = Math.max(st.awakeMax, awake);
      for (const h of w.heroes) if (![h.pos.x, h.pos.y, h.hp].every(Number.isFinite)) st.bad = `NaN hero @${t}`;
    }
  }
  st.secs = Math.round(t / 60);
  st.msPerTick = cpu / Math.max(1, t);
  st.extraFired = w.boss?.extra?.fired ?? 0;
  return st;
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);

describe.runIf(ON)('cân bằng theo số người (bot)', () => {
  if (OUT !== '/dev/null' && !process.env.PARTY_APPEND) writeFileSync(OUT, '');
  const res: Record<string, Record<number, RunStat[]>> = {};
  for (const c of CASES) {
    if (ONLY && !ONLY.includes(c.id)) continue;
    it(c.id, () => {
      const row: Record<number, RunStat[]> = (res[c.id] = {});
      const modes: ('bot' | 'passive')[] = PASSIVE ? ['bot', 'passive'] : ['bot'];
      for (const mode of modes) {
        for (const n of [1, 2, 3]) {
          const runs: RunStat[] = [];
          for (let k = 0; k < SEEDS; k++) runs.push(runOnce(c, n, k, mode));
          row[n] = runs;
          saveJson(`${c.id}${mode === 'passive' ? ':passive' : ''}:n${n}`, runs);
          const dn = runs.filter((r) => r.done);
          const base = mode === 'bot' ? mean(res[c.id]![1]!.filter((r) => r.done).map((r) => r.secs)) : NaN;
          const line = `| ${c.id}${mode === 'passive' ? ' (thụ động)' : ''} | ${n} | ${dn.length}/${runs.length} | ${mean(dn.map((r) => r.secs)).toFixed(0)} s${n > 1 && mode === 'bot' ? ` (${(((mean(dn.map((r) => r.secs)) / base) - 1) * 100).toFixed(0)}%)` : ''} | ${(mean(runs.map((r) => r.downs)) / n).toFixed(2)} | ${runs.reduce((a, r) => a + r.wipes, 0)} | ${mean(runs.map((r) => r.enemies)).toFixed(0)} | ${Math.max(...runs.map((r) => r.awakeMax))} | ${mean(runs.map((r) => r.mapW)).toFixed(0)} | ${mean(runs.map((r) => r.dmg.slice(0, n).reduce((a, b) => a + b, 0) / n)).toFixed(0)} | ${mean(runs.map((r) => r.msPerTick)).toFixed(2)} | ${mean(runs.map((r) => r.extraFired)).toFixed(1)} |`;
          appendFileSync(OUT, line + '\n');
          console.log(line);
          for (const r of runs) expect(r.bad).toBeNull();
        }
      }
    }, 3_600_000);
  }
});
