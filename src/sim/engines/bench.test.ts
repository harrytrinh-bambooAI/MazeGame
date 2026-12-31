// US-091-2 · AC-091-2-8 (TC-091-2-8): bước cỗ máy ≤ 2 ms / tick (3 bé, 200 quái, 60 s). Chỉ chạy khi BENCH=1; in số, không hạ ngưỡng.
import { performance } from 'node:perf_hooks';
import { getContent } from '@/content';
import { engineParamsAt } from '@/domain/character/mastery';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { resolveLevel } from '../resolveLevel';
import { World } from '../world';
import { Engines } from './index';
import { addEnemy, idle, mkWorld, strike } from './testkit';
import type { LaneParams } from './types';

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

// S97-19 C6 · B7 (TECH-GIAP-T4-097): 6 ghế cỗ máy, Lối T4, 1 boss + 1 tinh anh, có Giáp, 3600 tick ≤ 2 ms / tick (PD-518).
// Trận boss tối đa MAX_PARTY = 3 anh hùng (`party6` chỉ ở làng): tải "6 ghế" = 6 Lối T4 xoay vòng trên 3 chỗ, 6 lượt đánh mỗi tick.
describe.skipIf(process.env.BENCH !== '1')('bench Giáp', () => {
  it('6 Lối T4 × boss + tinh anh × 3600 tick: trung bình ≤ 2 ms / tick', () => {
    const c = getContent();
    const lanes = c.engines.lanes.slice(0, 6).map((l) => ({ kind: l.engine, params: engineParamsAt(c, l.id, 4, 0) as LaneParams }));
    expect(lanes.length).toBe(6);
    const level = resolveLevel(c, 'boss:forest', 40, undefined, 3).level;
    const stats = referenceHeroStats(c, 'guardian', 40, undefined, undefined, true);
    const w = new World(level, c, { seed: 'b7', engines: { lanes, armor: c.combat.engineArmor }, party: Array.from({ length: 3 }, () => ({ stats, petId: null })) });
    const boss = w.boss!;
    boss.set('idle', 0, 1e9);
    boss.hp = boss.maxHp = 1e9;
    w.enemies.length = 0;
    const elite = addEnemy(w, 900, boss.pos.x + 40, boss.pos.y, 1e9);
    Object.assign(elite, { elite: true });
    const ms: number[] = [];
    let engineRuns = 0;
    const orig = Engines.prototype.tick;
    Engines.prototype.tick = function (this: Engines, world) {
      const t = performance.now();
      orig.call(this, world);
      ms.push(performance.now() - t);
    };
    for (let t = 0; t < 3600; t++) {
      for (const h of w.heroes) h.hp = h.maxHp;
      for (let i = 0; i < 6; i++) {
        const s = i % 3;
        const target = (t + i) % 2 ? boss : elite;
        w.engines!.lanes[s] = lanes[i]!;
        w.engines!.onHit(w, target, s, 100, false);
        w.engines!.damage(w, target, 1000, s, target.pos);
      }
      idle(w);
      engineRuns += w.drainEvents().filter((e) => e.type === 'engRun').length;
    }
    Engines.prototype.tick = orig;
    ms.sort((a, b) => a - b);
    const avg = ms.reduce((a, b) => a + b, 0) / ms.length;
    console.log(`BENCH armor: avg ${avg.toFixed(3)} ms/tick, p95 ${ms[Math.floor(ms.length * 0.95)]!.toFixed(3)}, engRun ${engineRuns}, ticks ${ms.length}`);
    expect(boss.alive).toBe(true);
    expect(avg).toBeLessThanOrEqual(2);
  }, 400_000);
});
