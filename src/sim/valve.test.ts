// Lô 4 tự động hoá (Docs/qa/AUTOMATION-PLAN.md) — Sven: cần gạt van Đầm Lầy Sương (US-M4SWAMP-07, M4-REGIONS §3 "Cần gạt van").
// S3-c (Hank): có cơ chế `valve` (src/sim/mechanisms/valve.ts) + bộ trang trí Đầm đặt 1 van/màn → bỏ it.skip (BUG-L4-07/08), PD-423.
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { Bot } from './bot';
import { Tile, type Grid } from './grid';
import type { Spawn } from './level';
import { generateMaze } from './maze/generate';
import { REGION_MAZE_PARAMS } from './maze/params';
import { mechanismForKind } from './mechanisms';
import { VALVE_ID, valveLight, type ValveInstance } from './mechanisms/valve';
import { World } from './world';

const content = getContent();
const idle = { mx: 0, my: 0, attack: false, interact: false };
const ctr = (s: { tx: number; ty: number }) => ({ x: s.tx * 64 + 32, y: s.ty * 64 + 32 });

function swampWithValve(from = 0) {
  for (let i = from; i < from + 40; i++) {
    const g = generateMaze({ id: 'm', regionId: 'mist_swamp', seed: `vv-${i}`, level: 25, params: REGION_MAZE_PARAMS.mist_swamp! });
    if (!g.level.spawns.some((s) => s.kind === 'vgate')) continue;
    const w = new World(g.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 45) });
    w.enemies.length = 0;
    const inst = w.mechs.find((m) => m.id === VALVE_ID)!.inst as ValveInstance;
    const v = inst.valves[0]!;
    const outer = v.levers.find((l) => l.data?.opens !== undefined)!;
    const inner = v.levers.find((l) => l.data?.inner)!;
    const pull = (l: Spawn) => {
      w.hero.pos = ctr(l);
      w.step({ ...idle, interact: true });
      w.step(idle);
    };
    return { g, w, v, outer, inner, pull, seed: i };
  }
  throw new Error('không có màn Đầm nào có van');
}
const gateSolid = (w: World, v: { gates: Spawn[] }) => v.gates.every((s) => w.grid.get(s.tx, s.ty) === Tile.Gate);
/** Tới được lối thoát từ chỗ xuất phát (cửa khóa coi như mở được, hố/cổng cơ chế coi như chắn). */
function exitReachable(grid: Grid, from: Spawn, to: Spawn) {
  const ok = (x: number, y: number) => grid.get(x, y) === Tile.Floor || grid.get(x, y) === Tile.Door;
  const seen = new Set([`${from.tx},${from.ty}`]);
  const q: [number, number][] = [[from.tx, from.ty]];
  while (q.length) {
    const [x, y] = q.pop()!;
    if (x === to.tx && y === to.ty) return true;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const k = `${x + dx},${y + dy}`;
      if (!seen.has(k) && ok(x + dx, y + dy)) (seen.add(k), q.push([x + dx, y + dy]));
    }
  }
  return false;
}

describe('Đầm Lầy Sương · cần gạt van (Lô 4 · S3-c)', () => {
  it('có cơ chế van trong sim; bộ sinh Đầm đặt van (cửa + cần gạt ở CẢ HAI phía) và màn vẫn hợp lệ', () => {
    expect(mechanismForKind('valve')).toBeUndefined();
    expect(mechanismForKind('vgate')?.id).toBe(VALVE_ID);
    expect(mechanismForKind('vlever')?.id).toBe(VALVE_ID);
    let n = 0;
    for (let i = 0; i < 30; i++) {
      const g = generateMaze({ id: 'm', regionId: 'mist_swamp', seed: `vv-${i}`, level: 25, params: REGION_MAZE_PARAMS.mist_swamp! });
      expect(g.report.errors).toEqual([]);
      const gates = g.level.spawns.filter((s) => s.kind === 'vgate');
      if (!gates.length) continue;
      n++;
      const levers = g.level.spawns.filter((s) => s.kind === 'vlever');
      expect(levers).toHaveLength(2);
      expect(levers.filter((l) => l.data?.opens !== undefined)).toHaveLength(1);
      expect(levers.filter((l) => l.data?.inner)).toHaveLength(1);
    }
    expect(n).toBeGreaterThan(15);
  });

  it('TC-M4SWAMP-07-1 gạt cần: đèn đỏ → lime, van mở', () => {
    const m = swampWithValve();
    expect(m.v.open).toBe(false);
    expect(valveLight(m.v)).toBe('red');
    expect(gateSolid(m.w, m.v)).toBe(true);
    m.w.hero.pos = ctr(m.outer);
    expect(m.w.nearbyInteractable()?.kind).toBe('vlever');
    m.w.drainEvents();
    m.pull(m.outer);
    expect(m.v.open).toBe(true);
    expect(valveLight(m.v)).toBe('lime');
    for (const s of m.v.gates) expect(m.w.grid.isSolid(s.tx, s.ty)).toBe(false);
    expect(m.w.drainEvents().some((e) => e.type === 'bossFx' && e.fx === 'valve_open')).toBe(true);
  });

  it('TC-M4SWAMP-07-2 gạt lại: về trạng thái đầu, không tính lượt thử hỏng (gạt 10 lần liên tiếp, PD-423), đường không bị khóa', () => {
    const m = swampWithValve();
    m.pull(m.outer);
    m.pull(m.outer);
    expect(m.v.open).toBe(false);
    expect(valveLight(m.v)).toBe('red');
    expect(gateSolid(m.w, m.v)).toBe(true);
    // 10 lần liên tiếp: không giới hạn, không hồi chiêu — mỗi lần đổi trạng thái ngay.
    for (let k = 1; k <= 10; k++) {
      m.pull(k % 2 ? m.outer : m.inner);
      expect(m.v.open).toBe(k % 2 === 1);
    }
    // Đường không bị khóa: mọi trạng thái van đều có đường tới lối thoát (validator theo PD-423), trên nhiều màn.
    const hero = (g: ReturnType<typeof swampWithValve>) => g.g.level.spawns.find((s) => s.kind === 'hero')!;
    const exit = (g: ReturnType<typeof swampWithValve>) => g.g.level.spawns.find((s) => s.kind === 'exit')!;
    let seed = 0;
    for (let k = 0; k < 8; k++) {
      const x = swampWithValve(seed);
      seed = x.seed + 1;
      expect(exitReachable(x.w.grid, hero(x), exit(x)), `vv-${x.seed} van đóng`).toBe(true);
      x.pull(x.outer);
      expect(exitReachable(x.w.grid, hero(x), exit(x)), `vv-${x.seed} van mở`).toBe(true);
    }
  });

  it('PD-423 không bao giờ kẹt: đứng trong ngõ gạt cần phía trong mở được; gạt đóng khi có bé đứng trong ô cửa thì chờ ô trống mới đóng', () => {
    const m = swampWithValve();
    m.pull(m.outer);
    m.pull(m.inner); // đóng từ phía trong
    expect(m.v.open).toBe(false);
    m.pull(m.inner); // vẫn mở lại được từ phía trong
    expect(m.v.open).toBe(true);
    // Đứng giữa ô cửa rồi gạt đóng (bé thứ hai… ở đây đặt tay vị trí): cửa chờ.
    const gate = m.v.gates[0]!;
    m.w.hero.pos = ctr(gate);
    (m.w.mechs.find((x) => x.id === VALVE_ID)!.inst.interact as NonNullable<ValveInstance['interact']>)(m.w, (s) => s === m.outer, m.w.hero);
    expect(m.v.open).toBe(false);
    m.w.step(idle);
    expect(m.w.grid.isSolid(gate.tx, gate.ty)).toBe(false);
    m.w.hero.pos = ctr(m.outer);
    m.w.step(idle);
    expect(gateSolid(m.w, m.v)).toBe(true);
  });

  it('lưu giữa màn: trạng thái van khôi phục đúng', () => {
    const m = swampWithValve();
    m.pull(m.outer);
    const inst = m.w.mechs.find((x) => x.id === VALVE_ID)!.inst;
    const snap = inst.snapshot!();
    const n = swampWithValve(m.seed);
    n.w.mechs.find((x) => x.id === VALVE_ID)!.inst.restore!(n.w, snap);
    expect(n.v.open).toBe(true);
    expect(n.v.gates.every((s) => !n.w.grid.isSolid(s.tx, s.ty))).toBe(true);
  });

  it('bot gạt van để mở rương sau cửa van', () => {
    let done = 0;
    let seed = 0;
    for (let k = 0; k < 6 && done < 2; k++) {
      const m = swampWithValve(seed);
      seed = m.seed + 1;
      // Rương trong ngõ sau cửa van: gần cần phía trong nhất (≤ 3 ô).
      const d = (c: { spawn: Spawn }) => Math.hypot(c.spawn.tx - m.inner.tx, c.spawn.ty - m.inner.ty);
      const chest = [...m.w.chests].sort((a, b) => d(a) - d(b))[0];
      if (!chest || d(chest) > 3) continue;
      const b = new Bot(m.w);
      for (let t = 0; t < 60 * 60 * 6 && !chest.opened; t++) {
        m.w.hero.hp = m.w.hero.maxHp;
        m.w.step(b.input());
      }
      expect(chest.opened, `vv-${m.seed}`).toBe(true);
      done++;
    }
    expect(done).toBeGreaterThan(0);
  });

  it('đứng cạnh rương chưa mở thì phím E mở rương, không gạt van (cần cách rương ≥ 2 ô)', () => {
    const m = swampWithValve();
    const chest = m.w.chests[0]!;
    const inst = m.w.mechs.find((x) => x.id === VALVE_ID)!.inst;
    // Rương và cần cùng trong tầm E → cần nhường.
    expect(inst.interact!(m.w, (s) => s === m.outer || s === chest.spawn, m.w.hero)).toBe(false);
    expect(m.v.open).toBe(false);
    for (const l of m.v.levers)
      for (const c of m.g.level.spawns.filter((s) => s.kind === 'chest')) expect(Math.max(Math.abs(c.tx - l.tx), Math.abs(c.ty - l.ty))).toBeGreaterThanOrEqual(2);
  });
});
