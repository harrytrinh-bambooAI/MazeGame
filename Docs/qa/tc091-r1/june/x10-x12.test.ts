// June · TC-091-X-10 (tất định đầu-cuối) + X-12 (tải nặng, đếm kích hoạt / tick / bé) + 15-7 (băng thông tuyến tính, sát thương không nhân theo số bé).
import { appendFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { getContent } from '@/content';
import { engineParamsAt } from '@/domain/character/mastery';
import { Engines } from '@/sim/engines';
import { addEnemy, idle, mkWorld, strike } from '@/sim/engines/testkit';
import { hashString, partyStateKey } from '@/sim/golden/scenarios';

const content = getContent();
const out = (...a: unknown[]) => appendFileSync(process.env['JUNE_OUT'] ?? '/dev/null', a.join(' ') + '\n');
const lane = (id: string, tier: number, stars: number) => {
  const l = content.engines.lanes.find((x) => x.id === id)!;
  return { kind: l.engine, params: engineParamsAt(content, id, tier, stars) as never };
};
const IDS = ['khien_day_len', 'set_nhay', 'dau_chong'];

function run(seed: string, on: boolean, tier: number, ticks: number) {
  const w = mkWorld(on ? { lanes: IDS.map((i) => lane(i, tier, 3)) } : undefined, 3, seed);
  const es = Array.from({ length: 24 }, (_, i) => addEnemy(w, i + 1, 260 + (i % 8) * 40, 260 + Math.floor(i / 8) * 40));
  const spy = vi.spyOn(w.rng, 'next');
  const hs: number[] = [];
  for (let t = 0; t < ticks; t++) {
    for (let s = 0; s < 3; s++) if (t % (4 + s) === 0) strike(w, es[(t + s * 5) % 24]!, s);
    idle(w);
    if (t % 150 === 149) hs.push(hashString(partyStateKey(w) + JSON.stringify(w.drainEvents().map((e) => [e.type]))));
  }
  const calls = spy.mock.calls.length;
  spy.mockRestore();
  return { hs: hs.join(','), calls, next: w.rng.next() };
}

describe('X-10 tất định đầu-cuối', () => {
  for (const tier of [3, 4]) {
    it(`T${tier}: 10 seed × 5 lần × 1800 tick → băm 5/5 bằng nhau; số gọi rng = bản tắt`, () => {
      const seeds = Array.from({ length: 10 }, (_, i) => `x10-${i}`);
      let runs = 0;
      for (const sd of seeds) {
        const a = run(sd, true, tier, 1800);
        for (let k = 0; k < 4; k++) { expect(run(sd, true, tier, 1800)).toEqual(a); runs++; }
        const off = run(sd, false, tier, 1800);
        expect(a.calls).toBe(off.calls);
        expect(a.next).toBe(off.next);
      }
      out(`X-10 T${tier}: ${seeds.length} seed × 5 lần lặp, ${runs + seeds.length} ván có cỗ máy bằng nhau`);
    });
  }
});

describe('X-12 tải nặng 3 bé × T4 × 200 quái × 3600 tick (60 s)', () => {
  it('≤ 8 kích hoạt / tick / bé, ≤ 64 / giây / bé; đo ms / tick', () => {
    const w = mkWorld({ lanes: IDS.map((i) => lane(i, 4, 5)) }, 3, 'x12');
    const es = Array.from({ length: 200 }, (_, i) => addEnemy(w, i + 1, 200 + (i % 40) * 40, 200 + Math.floor(i / 40) * 40));
    let maxTick = 0, maxSec = 0;
    const perSec = new Map<string, number>();
    const ms: number[] = [];
    const orig = Engines.prototype.tick;
    Engines.prototype.tick = function (this: Engines, world) {
      const t = performance.now();
      orig.call(this, world);
      ms.push(performance.now() - t);
      // Cửa sổ 1 giây theo ĐÚNG đồng hồ của cỗ máy (world.tick / 60), không theo vòng lặp của probe.
      for (let s = 0; s < 3; s++) {
        const n = this.tickProcessed[s] ?? 0;
        maxTick = Math.max(maxTick, n);
        const k = `${Math.floor(world.tick / 60)}:${s}`;
        perSec.set(k, (perSec.get(k) ?? 0) + n);
      }
    };
    for (let t = 0; t < 3600; t++) {
      for (let s = 0; s < 3; s++) strike(w, es[(t * 3 + s) % 200]!, s);
      idle(w);
    }
    Engines.prototype.tick = orig;
    maxSec = Math.max(...perSec.values());
    ms.sort((a, b) => a - b);
    const avg = ms.reduce((a, b) => a + b, 0) / ms.length;
    out(`X-12 bench: avg ${avg.toFixed(3)} ms/tick · p95 ${ms[Math.floor(ms.length * 0.95)]!.toFixed(3)} · max ${ms[ms.length - 1]!.toFixed(3)} · maxPerTick/bé ${maxTick} · maxPerSec/bé ${maxSec} · processed ${w.engines!.stats.processed} dropped ${w.engines!.stats.dropped}`);
    expect(maxTick).toBeLessThanOrEqual(8);
    expect(maxSec).toBeLessThanOrEqual(64);
    expect(avg).toBeLessThanOrEqual(2);
  });
});

describe('15-7 sát thương cỗ máy không nhân theo số bé', () => {
  it('cùng một đòn: tổng sát thương cỗ máy của ghế 0 khi có 1 / 2 / 3 bé giống nhau', () => {
    const dmg = (seats: number) => {
      const w = mkWorld({ lanes: [lane('set_nhay', 4, 3), lane('set_nhay', 4, 3), lane('set_nhay', 4, 3)].slice(0, seats) }, seats, 'p157');
      const es = Array.from({ length: 6 }, (_, i) => addEnemy(w, i + 1, 300 + i * 30, 300));
      strike(w, es[0]!, 0);
      let sum = 0;
      for (let i = 0; i < 30; i++) { idle(w); for (const ev of w.drainEvents()) if (ev.type === 'enemyHit' && ev.eng && (ev as { seat?: number }).seat === 0) sum += ev.damage; }
      return sum;
    };
    const d = [1, 2, 3].map(dmg);
    out('15-7 tổng sát thương cỗ máy ghế 0 (1/2/3 bé):', d.join(' / '));
    expect(d[1]).toBe(d[0]);
    expect(d[2]).toBe(d[0]);
    expect(d[0]).toBeGreaterThan(0);
  });
});
