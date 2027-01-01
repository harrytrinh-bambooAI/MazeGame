// Helen · TC-092 R2 (bản sửa probe: bỏ xác khỏi w.enemies) · gốc R1 · X-4 (vòng chéo CHUỖI × LAN × TÍCH: depth, trần, tất định, 0 rng) + X-7 (6 Lối cùng seed: băm 5/5, 0 rng, ms / tick 3 bé 200 quái). Dùng testkit + dữ liệu Lối THẬT (engines.json T3). CHỈ ĐO.
import { createHash } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { describe, expect, it, vi } from 'vitest';
import type { SkillDef } from '@/content';
import { Engines, ENGINE_CAP } from '@/sim/engines';
import { laneOfLoadout } from '@/sim/engines/lanes';
import type { EnginesOptions } from '@/sim/engines/types';
import { addEnemy, content, idle, mkWorld, strike } from '@/sim/engines/testkit';
import type { World } from '@/sim/world';

const base = [...content.skills.values()].find((s) => s.behavior === 'shield')!;
const sk = (key: SkillDef['key'], cooldownMs = 0, manaCost = 0): SkillDef => ({ ...base, id: `t_${key}`, key, cooldownMs, manaCost });
const lane = (id: string, t = 3) => laneOfLoadout(content, { id, t, s: 0 })!;
const SEEDS = ['s1', 's2', 's3', 's4', 's5'];
const hash = (a: string[]) => createHash('sha1').update(a.join('\n')).digest('hex');

function run(seed: string, opts: EnginesOptions | undefined, seats: number, foes: number, ticks: number, castEvery: number, timing?: number[], hp = 400) {
  const w = mkWorld(opts, seats, seed);
  for (const h of w.heroes) {
    h.skills = { K: sk('K', 0), L: sk('L', 0) };
    h.mana = h.maxMana = 1e9;
  }
  let uid = 1;
  const es = Array.from({ length: foes }, (_, i) => addEnemy(w, uid++, 200 + (i % 40) * 40, 200 + Math.floor(i / 40) * 40, hp));
  const spy = vi.spyOn(w.rng, 'next');
  let maxDepth = 0;
  if (w.engines) {
    const orig = w.engines.enqueue.bind(w.engines);
    w.engines.enqueue = (a, f) => {
      const ok = orig(a, f);
      if (ok) maxDepth = Math.max(maxDepth, a.depth);
      return ok;
    };
  }
  const origTick = Engines.prototype.tick;
  if (timing)
    Engines.prototype.tick = function (this: Engines, world) {
      const t0 = performance.now();
      origTick.call(this, world);
      timing.push(performance.now() - t0);
    };
  const log: string[] = [];
  const perTickMax = new Array(seats).fill(0) as number[];
  const bySec: Map<number, number>[] = Array.from({ length: seats }, () => new Map());
  for (let t = 0; t < ticks; t++) {
    for (let s = 0; s < seats; s++) {
      if (t % castEvery === s) w.engines?.onCast(w, w.heroes[s]!, w.heroes[s]!.skills.K!);
      const e = es[(t * seats + s) % foes]!;
      if (e.alive) strike(w, e, s);
    }
    idle(w);
    const perSeatTick = new Array(seats).fill(0) as number[];
    for (const ev of w.drainEvents()) {
      if (ev.type === 'skillCast' || ev.type === 'engRun' || ev.type === 'enemyHit') log.push(JSON.stringify(ev));
      if (ev.type === 'engRun') {
        const s = (ev as { seat?: number }).seat ?? 0;
        perSeatTick[s]!++;
        bySec[s]!.set(Math.floor(w.tick / 60), (bySec[s]!.get(Math.floor(w.tick / 60)) ?? 0) + 1);
      }
    }
    perSeatTick.forEach((n, s) => (perTickMax[s] = Math.max(perTickMax[s]!, n)));
    for (let i = 0; i < es.length; i++)
      if (!es[i]!.alive) {
        // R2 (Ben K-376): bỏ xác khỏi w.enemies trước khi thế quái mới (R1 để xác tích tụ → 17 ms/tick giả)
        const k = w.enemies.indexOf(es[i]!);
        if (k >= 0) w.enemies.splice(k, 1);
        es[i] = addEnemy(w, uid++, 200 + (i % 40) * 40, 200 + Math.floor(i / 40) * 40, hp);
      }
  }
  Engines.prototype.tick = origTick;
  const calls = spy.mock.calls.length;
  spy.mockRestore();
  return { calls, rngState: w.rng.state, hash: hash(log), logLen: log.length, maxDepth, perTickMax: Math.max(...perTickMax), perSecMax: Math.max(0, ...bySec.flatMap((m) => [...m.values()])) };
}

describe('X-4', () => {
  it('Sét Nhảy (LAN) + Khiên Dày Lên (TÍCH) + Phép Kích Phép (CHUỖI), 3 bé, 60 s, seed ×5', () => {
    const opts: EnginesOptions = { lanes: [lane('set_nhay'), lane('khien_day_len'), lane('phep_kich_phep')] };
    const rows = SEEDS.map((s) => {
      const a = run(s, opts, 3, 40, 3600, 20);
      const b = run(s, opts, 3, 40, 3600, 20);
      const off = run(s, { lanes: [] }, 3, 40, 3600, 20);
      return { seed: s, equal: a.hash === b.hash, logLen: a.logLen, rngCalls: a.calls, rngCallsOff: off.calls, rngStateSame: a.rngState === off.rngState, maxDepth: a.maxDepth, perTickMax: a.perTickMax, perSecMax: a.perSecMax };
    });
    console.log('X4', JSON.stringify(rows));
    for (const r of rows) {
      expect(r.equal).toBe(true);
      expect(r.logLen).toBeGreaterThan(0);
      expect(r.rngCalls).toBe(r.rngCallsOff);
      expect(r.maxDepth).toBeLessThanOrEqual(4);
      expect(r.perTickMax).toBeLessThanOrEqual(ENGINE_CAP.perTick);
      expect(r.perSecMax).toBeLessThanOrEqual(ENGINE_CAP.perSecond);
    }
  }, 600_000);
});

describe('X-7', () => {
  const LANES = ['khien_day_len', 'set_nhay', 'dau_chong', 'giao_xuyen_nay', 'phep_kich_phep', 'ha_mot_no_nhieu'];
  it('6 Lối: cùng seed băm bằng nhau 5/5, 0 gọi rng thêm; ms / tick (3 bé, 200 quái, 60 s)', () => {
    const out: unknown[] = [];
    for (const id of LANES) {
      let eq = 0;
      let rngOk = 0;
      let len = 0;
      for (const s of SEEDS) {
        const o: EnginesOptions = { lanes: [lane(id), lane(id), lane(id)] };
        const a = run(s, o, 3, 200, 1200, 20);
        const b = run(s, o, 3, 200, 1200, 20);
        const off = run(s, { lanes: [] }, 3, 200, 1200, 20);
        if (a.hash === b.hash) eq++;
        if (a.calls === off.calls) rngOk++;
        len += a.logLen;
      }
      const stat = (hp: number) => {
        const tm: number[] = [];
        run('bench', { lanes: [lane(id), lane(id), lane(id)] }, 3, 200, 3600, 20, tm, hp);
        tm.sort((x, y) => x - y);
        return { avgMs: +(tm.reduce((x, y) => x + y, 0) / tm.length).toFixed(3), p95Ms: +tm[Math.floor(tm.length * 0.95)]!.toFixed(3) };
      };
      const row = { lane: id, hashEq: `${eq}/5`, rngSame: `${rngOk}/5`, events: len, 'quái bất tử (như bench.test)': stat(1e7), 'quái chết + thế (hp 400)': stat(400) };
      console.log('X7', JSON.stringify(row));
      out.push(row);
      expect(eq).toBe(5);
      expect(rngOk).toBe(5);
    }
  }, 1_800_000);
});
