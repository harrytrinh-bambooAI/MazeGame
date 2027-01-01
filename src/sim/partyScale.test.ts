// Cân bằng theo số người (`combat.partyScale`, Docs/platform/MULTIPLAYER.md §A): bảng dữ liệu, n = 1 giữ nguyên, màn sinh theo n, mẫu đòn boss, bảo hiểm một phát.
import { getContent, type ClassId } from '@/content';
import { enemyStats } from '@/domain/combat/enemyStats';
import { Bot } from './bot';
import { EXTRA_BY_BOSS, EXTRA_TELEGRAPH_MS } from './boss/partyPatterns';
import { buildWorld, hashString, partyStateKey, scriptedInput, type Scenario } from './golden/scenarios';
import { generateMaze } from './maze/generate';
import { REGION_MAZE_PARAMS } from './maze/params';
import { HELP_COOLDOWN_MS, REVIVE_CHANNEL_MS, REVIVE_HP_PCT, REVIVE_WINDOW_MS, TIMEOUT_HP_PCT, partyScaleRow } from './party';
import { resolveLevel } from './resolveLevel';
import { TILE } from './grid';
import { NO_INPUT, type HeroInput } from './types';
import { World } from './world';
import { baseStats } from '@/domain/character/stats';

const content = getContent();
const ps = content.combat.partyScale;
const gen = (r: string, s: string) => `gen:${r}:${s}`;
const REGIONS = Object.keys(REGION_MAZE_PARAMS);
const LV: Record<string, number> = { forest: 10, crystal_mine: 20, mist_swamp: 30, gear_citadel: 40, sun_moon_castle: 50 };

describe('partyScale · bảng dữ liệu', () => {
  it('n = 1 là hàng đơn vị (nhân 1, không trần, không bảo hiểm)', () => {
    const r = ps['1'];
    expect([r.enemyCountMul, r.enemyHpMul, r.enemyDamageMul, r.enemyCooldownMul, r.guardCountMul, r.spawnerIntervalMul, r.hazardRateMul, r.trapChanceMul, r.mazeSizeMul, r.mergeChanceMul, r.bossHpMul, r.bossDamageMul, r.bossRestMul]).toEqual(Array(13).fill(1));
    expect([r.groupSizeAdd, r.cellSizeAdd, r.bossAdds, r.bossExtraPatterns]).toEqual([0, 0, 0, 0]);
    expect(r.enemyCapLevel).toBeNull();
    expect(r.maxHitPct).toBe(1);
    expect(r.corridorWidthMin).toBe(1);
    expect([r.spawnerAliveMax, r.spawnerTotalMax]).toEqual([2, 5]);
  });

  it('hằng trong party.ts khớp dữ liệu; n tăng thì khó hơn (đơn điệu)', () => {
    for (const k of ['1', '2', '3'] as const) {
      const r = ps[k];
      expect(r.downedMs).toBe(REVIVE_WINDOW_MS);
      expect(r.reviveChannelMs).toBe(REVIVE_CHANNEL_MS);
      expect(r.reviveHpPct).toBe(REVIVE_HP_PCT);
      expect(r.riseHpPct).toBe(TIMEOUT_HP_PCT);
      expect(r.helpCooldownMs).toBe(HELP_COOLDOWN_MS);
    }
    const f = ['enemyCountMul', 'enemyHpMul', 'enemyDamageMul', 'enemyCooldownMul', 'mazeSizeMul', 'bossHpMul', 'bossAdds', 'spawnerTotalMax', 'corridorWidthMin'] as const;
    for (const key of f) {
      expect(ps['2'][key], key).toBeGreaterThanOrEqual(ps['1'][key]);
      expect(ps['3'][key], key).toBeGreaterThanOrEqual(ps['2'][key]);
    }
    expect(() => partyScaleRow(content.combat, 9)).toThrow(/thiếu hàng/); // TECH-101 T3: bỏ kẹp 3
    expect(partyScaleRow(content.combat, 0)).toBe(ps['1']);
  });
});

describe('partyScale · áp dụng lúc dựng màn', () => {
  it('n = 1: màn, quái và boss y hệt cũ (resolveLevel có/không partyN)', () => {
    for (const r of REGIONS) {
      const a = resolveLevel(content, gen(r, 'u1'), LV[r]!).level;
      const b = resolveLevel(content, gen(r, 'u1'), LV[r]!, undefined, 1).level;
      expect(Array.from(b.grid.tiles)).toEqual(Array.from(a.grid.tiles));
      expect(b.spawns).toEqual(a.spawns);
    }
    const sc: Scenario = { id: 'x', level: gen('forest', 'u2'), cls: 'guardian', seed: 's', mode: 'bot', ticks: 1, heroLevel: 10, mazeLevel: 10 };
    const w = buildWorld(sc, 1);
    for (const e of w.enemies) {
      const s = enemyStats(e.def, e.level);
      expect(e.maxHp).toBe(Math.round(s.hp * (e.elite ? 2.2 : 1)));
      expect(e.cdScale).toBe(1);
    }
    const bw = buildWorld({ ...sc, level: 'boss:forest' }, 1);
    const b3 = buildWorld({ ...sc, level: 'boss:forest' }, 3);
    expect(bw.boss!.extra).toBeNull();
    expect(b3.boss!.extra).not.toBeNull();
    expect(Math.round(bw.boss!.maxHp * ps['3'].bossHpMul)).toBe(b3.boss!.maxHp);
  });

  it('n = 2, 3: quái dày hơn/nhịp thưa hơn, đúng hệ số; boss đúng hệ số', () => {
    const sc: Scenario = { id: 'x', level: gen('mist_swamp', 'u3'), cls: 'guardian', seed: 's', mode: 'bot', ticks: 1, heroLevel: 30, mazeLevel: 30 };
    for (const n of [2, 3]) {
      const w = buildWorld(sc, n);
      const row = ps[String(n) as '2' | '3'];
      for (const e of w.enemies) {
        const s = enemyStats(e.def, e.level);
        expect(e.maxHp).toBe(Math.round(Math.round(s.hp * (e.elite ? 2.2 : 1)) * row.enemyHpMul));
        expect(e.atk).toBe(Math.round(Math.round(s.atk * (e.elite ? 1.45 : 1)) * row.enemyDamageMul));
        expect(e.cdScale).toBe(row.enemyCooldownMul);
      }
    }
  });

  it.each(REGIONS)('%s: mê cung n = 2, 3 hợp lệ (khóa/chìa/cơ chế), to hơn, lối ≥ 2 ô, trần quái', (r) => {
    const base = resolveLevel(content, gen(r, 'q0'), LV[r]!).level;
    for (const n of [2, 3]) {
      const row = ps[String(n) as '2' | '3'];
      const ws: number[] = [];
      for (let i = 0; i < 25; i++) {
        const g = generateMaze({ id: `t${i}`, regionId: r, seed: `${r}-${i}`, level: LV[r]!, params: REGION_MAZE_PARAMS[r]!, party: row });
        expect(g.report.errors).toEqual([]);
        expect(g.metrics.attempts).toBeLessThan(5);
        expect(g.metrics.enemies).toBeLessThanOrEqual(row.enemyCapLevel ?? Infinity);
        expect(g.metrics.locks).toBe(REGION_MAZE_PARAMS[r]!.locks);
        expect(g.level.spawns.filter((s) => s.kind === 'enemy').length).toBe(g.metrics.enemies);
        // Lưới làm tròn theo ô lớn nên từng hạt giống có thể bằng solo; không bao giờ nhỏ hơn, và trung bình to hơn (dưới).
        expect(g.level.grid.w).toBeGreaterThanOrEqual(base.grid.w);
        ws.push(g.level.grid.w);
      }
      const lvl = resolveLevel(content, gen(r, 'q0'), LV[r]!, undefined, n).level;
      expect(lvl.grid.w).toBeGreaterThanOrEqual(base.grid.w);
      // Trung bình 25 hạt giống to hơn solo (n = 2 có thể làm tròn về cùng lưới ở vùng nhỏ).
      const mean = ws.reduce((a, b) => a + b, 0) / ws.length;
      if (n === 3) expect(mean).toBeGreaterThan(base.grid.w);
    }
  });

  it('lối nối thường rộng ≥ corridorWidthMin: không còn khe 1 ô giữa hai ô lớn (trừ cửa khóa)', () => {
    // Đếm "lối 1 ô": ô nền có tường hai bên theo trục ngang hoặc dọc ở ranh giữa hai ô lớn, không phải cửa.
    const lone = (g: ReturnType<typeof generateMaze>, S: number) => {
      let c = 0;
      const grid = g.level.grid;
      for (let y = 1; y < grid.h - 1; y++)
        for (let x = 1; x < grid.w - 1; x++) {
          const onWallCol = x % S === 0 && y % S !== 0;
          const onWallRow = y % S === 0 && x % S !== 0;
          if (grid.isSolid(x, y)) continue;
          if (grid.get(x, y) === 2) continue;
          if (onWallCol && grid.isSolid(x, y - 1) && grid.isSolid(x, y + 1)) c++;
          if (onWallRow && grid.isSolid(x - 1, y) && grid.isSolid(x + 1, y)) c++;
        }
      return c;
    };
    let one = 0;
    let two = 0;
    for (let i = 0; i < 20; i++) {
      const p = REGION_MAZE_PARAMS.forest!;
      one += lone(generateMaze({ id: 'a', regionId: 'forest', seed: `w${i}`, level: 5, params: p }), p.cellSize);
      two += lone(generateMaze({ id: 'a', regionId: 'forest', seed: `w${i}`, level: 5, params: p, party: ps['2'] }), p.cellSize);
    }
    expect(one).toBeGreaterThan(0);
    expect(two).toBe(0);
  });

  it('trần quái: ép cap nhỏ → số quái ≤ cap, vẫn hợp lệ', () => {
    for (const r of REGIONS) {
      const g = generateMaze({ id: 'c', regionId: r, seed: `cap-${r}`, level: LV[r]!, params: REGION_MAZE_PARAMS[r]!, party: { ...ps['3'], enemyCapLevel: 10 } });
      expect(g.report.errors).toEqual([]);
      expect(g.level.spawns.filter((s) => s.kind === 'enemy' && !s.questId).length).toBeLessThanOrEqual(10);
    }
  });

  it('số quái tăng theo n ≈ ×n (PARTY-SCALE-02; đo trung bình 20 hạt giống)', () => {
    const avg = (n: 1 | 2 | 3) => {
      let t = 0;
      for (const r of REGIONS) for (let i = 0; i < 20; i++) t += generateMaze({ id: 'c', regionId: r, seed: `avg-${r}-${i}`, level: LV[r]!, params: REGION_MAZE_PARAMS[r]!, party: n === 1 ? undefined : ps[String(n) as '2' | '3'] }).metrics.enemies;
      return t / (REGIONS.length * 20);
    };
    const a1 = avg(1);
    const a2 = avg(2);
    const a3 = avg(3);
    expect(a2).toBeGreaterThan(a1);
    expect(a3).toBeGreaterThan(a2);
    expect(a2 / a1).toBeGreaterThan(1.6); // PARTY-SCALE-02: ×2 (trần 140 có thể cắt vùng sâu)
    expect(a3 / a1).toBeGreaterThan(2.2); // ×3 (trần 180)
    expect(a3 / a1).toBeLessThan(3.6); // + groupSizeAdd 1 ở n=3
  });
});

describe('partyScale · bảo hiểm một phát', () => {
  const seats = (n: number) => (['guardian', 'ranger', 'mage'] as ClassId[]).slice(0, n).map((c) => ({ stats: baseStats(content.classes.get(c)!, content.progression, 20) }));
  const arena = ['#########', '#.......#', '#...P...#', '#.......#', '#########'];

  it('đội ≥ 2: một đòn tối đa maxHitPct máu tối đa; một mình: vẫn chết một phát', async () => {
    const { parseAsciiLevel } = await import('./level');
    const mk = (n: number) => new World(parseAsciiLevel('t', 'forest', 1, arena), content, { seed: 's', party: seats(n) });
    for (const n of [2, 3]) {
      const w = mk(n);
      const h = w.heroes[0]!;
      h.def = 0;
      w.damageHero(1e9, { x: h.pos.x + 30, y: h.pos.y }, 0, h);
      expect(h.state).not.toBe('down');
      expect(h.hp).toBe(h.maxHp - Math.round(h.maxHp * ps[String(n) as '2' | '3'].maxHitPct));
    }
    const solo = mk(1);
    solo.damageHero(1e9, { x: solo.hero.pos.x + 30, y: solo.hero.pos.y }, 0, solo.hero);
    expect(solo.hero.state).toBe('down');
  });
});

describe('partyScale · mẫu đòn phối hợp của boss', () => {
  const BOSSES = [
    ['moss_bear', 'boss:forest', 10],
    ['crystal_crab', 'boss:crystal_mine', 20],
    ['giant_mushroom', 'boss:mist_swamp', 30],
    ['mech_knight', 'boss:gear_citadel', 40],
    ['eclipse_dragon', 'boss:sun_moon_castle', 50],
  ] as const;

  it('mỗi boss vùng có đúng một mẫu riêng', () => {
    expect(Object.keys(EXTRA_BY_BOSS).sort()).toEqual(BOSSES.map((b) => b[0]).sort());
  });

  it.each(BOSSES)('%s: n = 1 không mẫu; n = 2, 3 có báo trước ≥ 1 s trước khi nện, đúng số vùng, không NaN', (id, level, lv) => {
    const sc: Scenario = { id, level, cls: 'guardian', seed: 'x', mode: 'idle', ticks: 1, heroLevel: lv, mazeLevel: lv };
    expect(buildWorld(sc, 1).boss!.extra).toBeNull();
    for (const n of [2, 3]) {
      const w = buildWorld(sc, n);
      const b = w.boss!;
      expect(b.extra).not.toBeNull();
      // Bé ở sát boss, bất tử (chỉ đo thời điểm báo trước → nện).
      w.heroes.forEach((h, i) => {
        h.maxHp = h.hp = 1e9;
        const a = (i / n) * Math.PI * 2;
        h.pos = { x: b.pos.x + Math.cos(a) * 3.5 * TILE, y: b.pos.y + Math.sin(a) * 3.5 * TILE };
        h.prev = { ...h.pos };
      });
      let warnedAt = -1;
      let firedAt = -1;
      let zones = 0;
      for (let t = 0; t < 60 * 90 && firedAt < 0; t++) {
        w.step(Array.from({ length: n }, () => NO_INPUT));
        const pend = (b.extra as unknown as { pending: { at: number; shapes: unknown[] } | null }).pending;
        if (pend && warnedAt < 0) {
          warnedAt = w.time;
          zones = pend.shapes.length;
          expect(pend.at - w.time).toBeGreaterThanOrEqual(EXTRA_TELEGRAPH_MS - 20);
          expect(w.dangers.length).toBeGreaterThanOrEqual(zones);
        }
        for (const e of w.drainEvents()) if (e.type === 'bossFx' && e.fx === 'party_extra') firedAt = w.time;
        expect([b.pos.x, b.pos.y, b.hp].every(Number.isFinite)).toBe(true);
      }
      expect(warnedAt).toBeGreaterThan(0);
      expect(firedAt - warnedAt).toBeGreaterThanOrEqual(EXTRA_TELEGRAPH_MS - 20);
      const kind = EXTRA_BY_BOSS[id]!;
      expect(zones).toBe(kind === 'split' ? n : kind === 'star' ? 2 * n : 1);
    }
  });

  it('không bé nào bị hạ trong một nhát của mẫu phối hợp (maxHitPct)', () => {
    for (const [id, level, lv] of BOSSES) {
      const sc: Scenario = { id, level, cls: 'guardian', seed: 'x', mode: 'idle', ticks: 1, heroLevel: lv, mazeLevel: lv };
      const w = buildWorld(sc, 3);
      const b = w.boss!;
      w.heroes.forEach((h, i) => {
        h.pos = { x: b.pos.x + (i - 1) * 1.2 * TILE, y: b.pos.y + 3 * TILE };
        h.prev = { ...h.pos };
      });
      const hp0 = w.heroes.map((h) => h.hp);
      const extra = b.extra!;
      let hurtByExtra = 0;
      for (let t = 0; t < 60 * 60 && extra.fired < 1; t++) {
        w.step([NO_INPUT, NO_INPUT, NO_INPUT]);
        for (const e of w.drainEvents()) if (e.type === 'heroHurt') hurtByExtra = Math.max(hurtByExtra, e.damage / (w.heroes[e.seat ?? 0]!.maxHp));
        if (w.heroes.some((h) => h.state === 'down')) break;
      }
      expect(hurtByExtra, id).toBeLessThanOrEqual(ps['3'].maxHitPct + 0.01);
      expect(hp0.length).toBe(3);
    }
  });

  it('quái phụ ở giai đoạn 2: n = 1 không, n = 2 thêm bossAdds, n = 3 thêm bossAdds', () => {
    for (const n of [1, 2, 3]) {
      const sc: Scenario = { id: 'a', level: 'boss:forest', cls: 'guardian', seed: 'x', mode: 'idle', ticks: 1, heroLevel: 10, mazeLevel: 10 };
      const w = buildWorld(sc, n);
      const b = w.boss!;
      const before = w.enemies.length;
      w.heroes[0]!.pos = { ...b.pos };
      for (let i = 0; i < 400 && b.state === 'dormant'; i++) w.step(Array.from({ length: n }, () => NO_INPUT));
      expect(b.state).not.toBe('dormant');
      b.hp = Math.round(b.maxHp * 0.4); // dưới ngưỡng pha 2 (0,5)
      b.takeHit(w, 1, 0);
      expect(b.phase).toBe(2);
      const added = w.enemies.length - before;
      expect(added).toBe(ps[String(n) as '1' | '2' | '3'].bossAdds);
    }
  });
});

describe('partyScale · tất định và an toàn', () => {
  it('3 chuỗi input chạy hai lần trên màn n = 3 đã co giãn → cùng băm; không NaN; quái ≤ cap', () => {
    const sc: Scenario = { id: 'd', level: gen('gear_citadel', 'det'), cls: 'ranger', seed: 'det', mode: 'script', ticks: 1, heroLevel: 40, mazeLevel: 40 };
    const run = () => {
      const w = buildWorld(sc, 3);
      const ins = [0, 1, 2].map((i) => scriptedInput(`d${i}`));
      for (let t = 0; t < 1500; t++) w.step(ins.map((f) => f(t) as HeroInput));
      expect(w.enemies.length).toBeLessThanOrEqual(ps['3'].enemyCapLevel!);
      for (const h of w.heroes) expect([h.pos.x, h.pos.y, h.hp, h.mana].every(Number.isFinite)).toBe(true);
      return hashString(partyStateKey(w));
    };
    expect(run()).toBe(run());
  });

  it('partyN cố định: gỡ/nối lại chỗ không đổi hệ số', () => {
    const sc: Scenario = { id: 'd', level: gen('forest', 'rj'), cls: 'guardian', seed: 'rj', mode: 'idle', ticks: 1, heroLevel: 10, mazeLevel: 10 };
    const w = buildWorld(sc, 3);
    const s0 = w.scale;
    w.removeSeat(2);
    for (let i = 0; i < 30; i++) w.step([NO_INPUT, NO_INPUT, NO_INPUT]);
    w.rejoinSeat(2);
    expect(w.partyN).toBe(3);
    expect(w.scale).toBe(s0);
  });

  it('bot n = 3 vẫn xong màn rừng đã co giãn, không NaN', () => {
    const sc: Scenario = { id: 'b', level: gen('forest', 'pb0'), cls: 'guardian', seed: 'pb0', mode: 'bot', ticks: 1, heroLevel: 10, mazeLevel: 10 };
    const w = buildWorld(sc, 3);
    const bots = [0, 1, 2].map((i) => new Bot(w, {}, i));
    let done = false;
    for (let t = 0; t < 60 * 60 * 10 && !done; t++) {
      w.step(bots.map((b) => b.input()));
      for (const e of w.drainEvents()) if (e.type === 'exitReached' && w.allAtExit()) done = true;
    }
    expect(done).toBe(true);
  });
});
