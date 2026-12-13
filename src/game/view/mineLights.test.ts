import { generateMaze } from '@/sim/maze/generate';
import { REGION_MAZE_PARAMS } from '@/sim/maze/params';
import { bigBranches } from '@/sim/maze/regions';
import { DAY_NIGHT } from '@/sim/vision';
import { MINE_LIGHTS, bandStartMs, countFlickers, drillFrame, drillPowered, drillsOf, lampLevel, mainRail, mainRoute, stationGlowAlpha, tunnelLamps } from './mineLights';

const mine = (seed: string) => generateMaze({ id: 'm', regionId: 'crystal_mine', seed, level: 15, params: REGION_MAZE_PARAMS.crystal_mine! }).level;
const dusk = (ms: number) => ({ phase: 'dusk' as const, nightness: ms / MINE_LIGHTS.totalMs });

describe('US-M4MINE-01 · ray dọc tuyến chính', () => {
  it('AC-M4MINE-01-1: tuyến chính nối xuất phát → lối thoát; mọi đoạn (giữa hai cửa) có ≥ 1 ô ray (30 màn)', () => {
    for (let i = 0; i < 30; i++) {
      const level = mine(`rail-${i}`);
      const route = mainRoute(level);
      const hero = level.spawns.find((s) => s.kind === 'hero')!;
      const exit = level.spawns.find((s) => s.kind === 'exit')!;
      expect(route[0], `seed ${i}`).toEqual([hero.tx, hero.ty]);
      expect(route[route.length - 1], `seed ${i}`).toEqual([exit.tx, exit.ty]);
      const rail = new Set(mainRail(level, route).map((r) => `${r.tx},${r.ty}`));
      const gates = new Set(level.spawns.filter((s) => s.kind === 'door' || s.kind === 'cdoor').map((s) => `${s.tx},${s.ty}`));
      let seg = 0;
      let hasRail = false;
      for (const [x, y] of route) {
        const k = `${x},${y}`;
        if (gates.has(k)) {
          expect(hasRail, `seed ${i} đoạn ${seg}`).toBe(true);
          seg++;
          hasRail = false;
        } else if (rail.has(k)) hasRail = true;
      }
      expect(hasRail, `seed ${i} đoạn cuối`).toBe(true);
    }
  });

  it('ray không đè ô có vật và không vẽ chồng ray xe mỏ', () => {
    const level = mine('rail-x');
    const route = mainRoute(level);
    const busy = new Set(level.spawns.filter((s) => !s.data?.landmark).map((s) => `${s.tx},${s.ty}`));
    const taken = new Set(route.slice(3, 6).map(([x, y]) => `${x},${y}`));
    for (const r of mainRail(level, route, taken)) {
      expect(busy.has(`${r.tx},${r.ty}`)).toBe(false);
      expect(taken.has(`${r.tx},${r.ty}`)).toBe(false);
    }
  });
});

describe('US-M4MINE-06 · đèn hầm tắt dần, trạm đèn 2,5 ô', () => {
  it('AC-M4MINE-06-1: số liệu khớp sim — tắt trong 45 s = thời gian co tầm nhìn 9 → 4,5 ô', () => {
    expect(MINE_LIGHTS.totalMs).toBe(DAY_NIGHT.transitionMs);
    expect([DAY_NIGHT.dayRadius, DAY_NIGHT.nightRadius]).toEqual([9, 4.5]);
  });

  it('AC-M4MINE-06-1: ngày sáng, đêm tắt; mỗi dãy chập chờn đúng 3 lần rồi tắt; tắt hết trong 45 s; dãy trái tắt trước', () => {
    for (let b = 0; b < MINE_LIGHTS.bands; b++) {
      expect(lampLevel({ phase: 'day', nightness: 0 }, b, false)).toBe(1);
      expect(lampLevel({ phase: 'night', nightness: 1 }, b, false)).toBe(0);
      expect(lampLevel(dusk(0), b, false)).toBe(1);
      expect(lampLevel(dusk(MINE_LIGHTS.totalMs), b, false), `dãy ${b}`).toBe(0);
      expect(countFlickers(b, false), `dãy ${b}`).toBe(3);
      if (b > 0) expect(bandStartMs(b)).toBeGreaterThan(bandStartMs(b - 1));
    }
    // Giữa chừng: dãy đầu đã tắt, dãy cuối còn sáng.
    expect(lampLevel(dusk(20_000), 0, false)).toBe(0);
    expect(lampLevel(dusk(20_000), MINE_LIGHTS.bands - 1, false)).toBe(1);
  });

  it('PD-419: nhấp nháy ≤ 3 lần/s; giảm chuyển động → 0 lần chập chờn, mờ dần đơn điệu', () => {
    expect(1000 / MINE_LIGHTS.flickerMs).toBeLessThanOrEqual(3);
    for (let b = 0; b < MINE_LIGHTS.bands; b++) {
      expect(countFlickers(b, true)).toBe(0);
      let prev = 1;
      for (let ms = 0; ms <= MINE_LIGHTS.totalMs; ms += 250) {
        const v = lampLevel(dusk(ms), b, true);
        expect(v).toBeLessThanOrEqual(prev);
        prev = v;
      }
      expect(prev).toBe(0);
    }
  });

  it('bình minh: đèn sáng lại theo nightness', () => {
    expect(lampLevel({ phase: 'dawn', nightness: 0.25 }, 3, false)).toBeCloseTo(0.75);
  });

  it('đèn hầm rải dọc tuyến chính, chia dãy trái → phải', () => {
    const level = mine('lamp-1');
    const lamps = tunnelLamps(mainRoute(level), level.grid.w);
    expect(lamps.length).toBeGreaterThan(3);
    for (const l of lamps) expect(l.band).toBe(Math.min(MINE_LIGHTS.bands - 1, Math.floor((l.tx * MINE_LIGHTS.bands) / level.grid.w)));
  });

  it('AC-M4MINE-06-2: vòng sáng trạm bán kính 2,5 ô, chỉ hiện khi tối', () => {
    expect(MINE_LIGHTS.stationRadius).toBe(2.5);
    expect(stationGlowAlpha(0)).toBe(0);
    expect(stationGlowAlpha(1)).toBeGreaterThan(0);
  });
});

describe('US-M4MINE-07 · máy khoan quay khi có điện', () => {
  it('nhánh lớn: cụm ô ngoài tuyến chính, ≥ 3 ô, lớn trước, tối đa 4', () => {
    // 0-1-2 tuyến chính; nhánh A: 3-4-5 (từ 1), nhánh B: 6 (từ 2, nhỏ), nhánh C: 7-8-9-10 (từ 0).
    const edges = [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [2, 6], [0, 7], [7, 8], [8, 9], [9, 10]];
    const adj = Array.from({ length: 11 }, () => new Set<number>());
    for (const [a, b] of edges) (adj[a!]!.add(b!), adj[b!]!.add(a!));
    expect(bigBranches(adj, new Set([0, 1, 2]))).toEqual([[7, 8, 9, 10], [3, 4, 5]]);
  });

  it('AC-M4MINE-07-2: có điện → clip drill_idle chạy (drill_0/drill_1 luân phiên); mất điện → đứng yên', () => {
    const on = new Set(Array.from({ length: 12 }, (_, i) => drillFrame(i * 100, true, false)));
    expect(on).toEqual(new Set(['drill_0', 'drill_1']));
    const off = new Set(Array.from({ length: 12 }, (_, i) => drillFrame(i * 100, false, false)));
    expect(off).toEqual(new Set(['drill_0']));
    // Giảm chuyển động: không quay (PD-419).
    expect(new Set(Array.from({ length: 12 }, (_, i) => drillFrame(i * 100, true, true)))).toEqual(new Set(['drill_0']));
  });

  it('điện theo dãy đèn: ngày có điện, đêm mất điện', () => {
    const level = mine('drill-1');
    const drills = drillsOf(level);
    expect(drills.length).toBeGreaterThan(0);
    for (const d of drills) {
      expect(drillPowered(lampLevel({ phase: 'day', nightness: 0 }, d.band, false))).toBe(true);
      expect(drillPowered(lampLevel({ phase: 'night', nightness: 1 }, d.band, false))).toBe(false);
    }
  });
});
