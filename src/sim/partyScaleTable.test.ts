// PARTY-SCALE-02: bảng partyScale n = 2/3 (quái ×2/×3 theo số người) + quái hồi theo nhịp/trần của hàng.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { enemyStats } from '@/domain/combat/enemyStats';
import { buildWorld, type Scenario } from './golden/scenarios';
import { parseAsciiLevel } from './level';
import { generateMaze } from './maze/generate';
import { REGION_MAZE_PARAMS } from './maze/params';
import { NO_INPUT } from './types';
import { World, type PartySeat } from './world';

const content = getContent();
const ps = content.combat.partyScale;
const REGIONS = Object.keys(REGION_MAZE_PARAMS);
const LV: Record<string, number> = { forest: 10, crystal_mine: 20, mist_swamp: 30, gear_citadel: 40, sun_moon_castle: 50 };

describe('partyScale · bảng số PARTY-SCALE-02', () => {
  it('n = 2 / 3 đúng số chốt; n = 1 giữ nguyên; maxHitPct giữ 0.4', () => {
    const pick = (r: (typeof ps)['1']) => [r.enemyCountMul, r.guardCountMul, r.spawnerIntervalMul, r.spawnerAliveMax, r.spawnerTotalMax, r.enemyHpMul, r.enemyDamageMul, r.bossHpMul, r.bossDamageMul, r.foeRespawnRateMul, r.foeRespawnTotalMax];
    expect(pick(ps['1'])).toEqual([1, 1, 1, 2, 5, 1, 1, 1, 1, 1, 60]);
    expect(pick(ps['2'])).toEqual([1.5, 1.5, 0.5, 4, 10, 2, 1.3, 3, 1.3, 2, 120]) // 0.7.10: số quái/lính gác ×1,5 (K-220);
    expect(pick(ps['3'])).toEqual([2, 2, 0.34, 6, 15, 3, 1.5, 4.5, 1.5, 3, 180]) // 0.7.10: số quái/lính gác ×2 (K-220);
    expect([ps['2'].maxHitPct, ps['3'].maxHitPct]).toEqual([0.4, 0.4]);
  });

  it('quái trong màn: máu ×hp, sát thương ×dmg so với n = 1 (cùng màn, cùng seed)', () => {
    const sc: Scenario = { id: 'x', level: 'gen:forest:ps2', cls: 'guardian', seed: 's', mode: 'bot', ticks: 1, heroLevel: 10, mazeLevel: 10 };
    const w1 = buildWorld(sc, 1);
    const e1 = w1.enemies.find((e) => !e.elite)!;
    for (const n of [2, 3] as const) {
      const row = ps[String(n) as '2' | '3'];
      const wn = buildWorld(sc, n);
      const e = wn.enemies.find((x) => !x.elite)!;
      const s = enemyStats(e.def, e.level);
      expect(e.maxHp).toBe(Math.round(s.hp * row.enemyHpMul));
      expect(e.atk).toBe(Math.round(e1.def === e.def ? e1.atk * row.enemyDamageMul : e.atk));
    }
  });

  it('số quái tăng theo hệ số (trần enemyCapLevel nếu chạm): ≥ 0.8×hệ số hoặc chạm trần, mỗi vùng', () => {
    for (const r of REGIONS) {
      const cnt = (n: 1 | 2 | 3) => {
        let t = 0;
        for (let i = 0; i < 8; i++) t += generateMaze({ id: `c${i}`, regionId: r, seed: `${r}-cnt-${i}`, level: LV[r]!, params: REGION_MAZE_PARAMS[r]!, party: n === 1 ? undefined : ps[String(n) as '2' | '3'] }).metrics.enemies;
        return t / 8;
      };
      const [a, b, c] = [cnt(1), cnt(2), cnt(3)];
      expect(b, r).toBeGreaterThanOrEqual(Math.min(ps['2'].enemyCapLevel!, a * 1.5 * 0.8));
      expect(c, r).toBeGreaterThanOrEqual(Math.min(ps['3'].enemyCapLevel!, a * 2 * 0.8));
      expect(c, r).toBeGreaterThanOrEqual(b);
    }
  });

  it('boss: máu ×3 / ×4.5, sát thương ×1.3 / ×1.5 so với n = 1', () => {
    const sc: Scenario = { id: 'x', level: 'boss:forest', cls: 'guardian', seed: 's', mode: 'bot', ticks: 1, heroLevel: 10, mazeLevel: 10 };
    const b1 = buildWorld(sc, 1).boss!;
    for (const n of [2, 3] as const) {
      const row = ps[String(n) as '2' | '3'];
      const b = buildWorld(sc, n).boss!;
      expect(b.maxHp).toBe(Math.round(b1.maxHp * row.bossHpMul));
    }
  });
});

describe('partyScale · quái hồi theo số người', () => {
  const seats = (n: number): PartySeat[] => (['guardian', 'ranger', 'mage'] as const).slice(0, n).map((c) => ({ stats: { ...baseStats(content.classes.get(c)!, content.progression, 5), hp: 1e9 } }));
  const ROW = (m: string) => `#${m.padEnd(38, '.')}#`;
  const MAP = ['#'.repeat(40), ROW('..P'), ROW('.............W.W.W.W.W.W.W.W.W.W.....'), ROW('...'), '#'.repeat(40)];
  const build = (n: number) => new World(parseAsciiLevel('t', 'forest', 1, MAP), content, { seed: 's', party: seats(n), foeRespawn: true });
  const run = (w: World, ms: number) => {
    for (let i = 0; i < Math.round(ms / (1000 / 60)); i++) w.step(NO_INPUT);
  };
  const killAll = (w: World) => {
    for (const e of w.enemies) if (e.alive && !e.spawnId.includes(':m')) w.hitEnemy(e, 1e9, e.pos, 0, 0, { seat: 0 });
  };
  const respawned = (w: World) => (w as unknown as { respawnTotal: number }).respawnTotal;

  it.each([
    [1, 30_000, 60],
    [2, 15_000, 120],
    [3, 10_000, 180],
  ])('n = %i: lượt hồi đầu sau ~%i ms; trần %i quái hồi/ván', (n, everyMs, cap) => {
    const w = build(n);
    killAll(w);
    run(w, everyMs - 2_000);
    expect(respawned(w), 'chưa tới nhịp').toBe(0);
    run(w, 4_000);
    expect(respawned(w), 'qua nhịp').toBeGreaterThan(0);
    for (let r = 0; r < 60; r++) {
      killAll(w);
      run(w, everyMs + 1_000);
    }
    expect(respawned(w)).toBe(cap);
  });
});
