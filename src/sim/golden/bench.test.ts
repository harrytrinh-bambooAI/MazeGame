// Đo chi phí mỗi tick (chỉ chạy khi BENCH=1): `BENCH=1 BENCH_OUT=/path npx vitest run src/sim/golden/bench`.
// Dùng được cho cả mã cũ (n = 1) lẫn mã N-hero (BENCH_N=1..3, bot cho từng chỗ).
import { appendFileSync } from 'node:fs';
import { Bot } from '../bot';
import { NO_INPUT } from '../types';
import { buildWorld, type Scenario } from './scenarios';

const run = process.env.BENCH === '1';
const N = Number(process.env.BENCH_N ?? 1);
const OUT = process.env.BENCH_OUT ?? '/dev/null';
const CASES: Scenario[] = [
  { id: 'citadel', level: 'gen:gear_citadel:c2', cls: 'guardian', seed: 'x', mode: 'bot', ticks: 4000, heroLevel: 40, mazeLevel: 40 },
  { id: 'castle', level: 'gen:sun_moon_castle:k2', cls: 'ranger', seed: 'y', mode: 'bot', ticks: 4000, heroLevel: 50, mazeLevel: 50 },
  { id: 'mine', level: 'gen:crystal_mine:m1', cls: 'mage', seed: 'z', mode: 'bot', ticks: 4000, heroLevel: 20, mazeLevel: 20 },
];

describe.runIf(run)('bench', () => {
  for (const c of CASES) {
    it(c.id, () => {
      let best = Infinity;
      for (let rep = 0; rep < 4; rep++) {
        const w = buildWorld(c, N);
        const bots = Array.from({ length: N }, (_, i) => new Bot(w, {}, i));
        let t = 0;
        for (let i = 0; i < c.ticks; i++) {
          const inputs = bots.map((b) => b.input());
          const t0 = performance.now();
          if (N === 1) w.step(inputs[0] ?? NO_INPUT);
          else w.step(inputs);
          t += performance.now() - t0;
          w.drainEvents();
        }
        if (rep > 0) best = Math.min(best, t / c.ticks);
      }
      appendFileSync(OUT, `${c.id} n=${N}: ${(best * 1000).toFixed(1)} us/tick\n`);
    }, 300_000);
  }
});
