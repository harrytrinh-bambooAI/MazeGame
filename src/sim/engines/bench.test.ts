// US-091-2 · AC-091-2-8 (TC-091-2-8): bước cỗ máy ≤ 2 ms / tick (3 bé, 200 quái, 60 s). Chỉ chạy khi BENCH=1; in số, không hạ ngưỡng.
import { performance } from 'node:perf_hooks';
import { Engines } from './index';
import { addEnemy, idle, mkWorld, strike } from './testkit';

describe.skipIf(process.env.BENCH !== '1')('bench cỗ máy', () => {
  it('3 bé × LAN/TÍCH × 200 quái × 3600 tick: trung bình ≤ 2 ms / tick', () => {
    const lane = { kind: 'spread', params: { jumps: 6, growMul: 1.3, decay: 0.05, range: 8 } };
    const w = mkWorld({ lanes: [lane, { kind: 'stack', params: { threshold: 3, radius: 4, burstMul: 1 } }, lane] }, 3);
    const es = Array.from({ length: 200 }, (_, i) => addEnemy(w, i + 1, 200 + (i % 40) * 40, 200 + Math.floor(i / 40) * 40));
    const ms: number[] = [];
    const orig = Engines.prototype.tick;
    Engines.prototype.tick = function (this: Engines, world) {
      const t = performance.now();
      orig.call(this, world);
      ms.push(performance.now() - t);
    };
    for (let t = 0; t < 3600; t++) {
      for (let s = 0; s < 3; s++) strike(w, es[(t * 3 + s) % 200]!, s);
      idle(w);
    }
    Engines.prototype.tick = orig;
    ms.sort((a, b) => a - b);
    const avg = ms.reduce((a, b) => a + b, 0) / ms.length;
    console.log(`BENCH engines: avg ${avg.toFixed(3)} ms/tick, p95 ${ms[Math.floor(ms.length * 0.95)]!.toFixed(3)}, cells/query ~${(w.engines!.stats.cells / Math.max(1, w.engines!.stats.processed)).toFixed(1)}`);
    expect(avg).toBeLessThanOrEqual(2);
  }, 120_000);
});
