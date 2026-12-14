// US-MAZE-06: phần thuần của Maze Lab (đường giải + số liệu) — test được ngoài trình duyệt.
import { Grid, Tile } from '@/sim/grid';
import type { MazeGenOptions } from '@/sim/maze/generate';
import { generateMaze } from '@/sim/maze/generate';

export type Cell = [number, number];

/** BFS ngắn nhất từ `from` tới `to` (cửa/cơ chế coi như mở). Rỗng nếu không tới được. Kết quả đi từ `to` về `from`. */
export function shortestPath(grid: Grid, from: Cell, to: Cell): Cell[] {
  const g = new Grid(grid.w, grid.h, [...grid.tiles]);
  // Cửa và cơ chế vùng (Gate: cửa pha lê, cầu gãy…) đều mở được khi chơi → coi như sàn.
  for (let i = 0; i < g.tiles.length; i++) if (g.tiles[i] === Tile.Door || g.tiles[i] === Tile.Gate) g.tiles[i] = Tile.Floor;
  const prev = new Int32Array(g.w * g.h).fill(-2);
  const start = from[1] * g.w + from[0];
  const goal = to[1] * g.w + to[0];
  const q = [start];
  prev[start] = -1;
  for (let h = 0; h < q.length; h++) {
    const c = q[h]!;
    if (c === goal) break;
    const x = c % g.w;
    const y = (c - x) / g.w;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nx = x + dx;
      const ny = y + dy;
      const ni = ny * g.w + nx;
      if (g.isSolid(nx, ny) || prev[ni] !== -2) continue;
      prev[ni] = c;
      q.push(ni);
    }
  }
  if (prev[goal] === -2) return [];
  const out: Cell[] = [];
  for (let c = goal; c >= 0; c = prev[c]!) out.push([c % g.w, Math.floor(c / g.w)]);
  return out;
}

export interface LabResult {
  gen: ReturnType<typeof generateMaze>;
  path: Cell[];
  stats: Record<string, unknown>;
}

/** Sinh 1 mê cung + đường giải + số liệu xuất (JSON). `ms` do trang đo (không đo trong hàm thuần). */
export function labRun(opts: MazeGenOptions, ms = 0): LabResult {
  const gen = generateMaze(opts);
  const { grid, spawns } = gen.level;
  const hero = spawns.find((s) => s.kind === 'hero')!;
  const exit = spawns.find((s) => s.kind === 'exit')!;
  const path = shortestPath(grid, [hero.tx, hero.ty], [exit.tx, exit.ty]);
  const count = (k: string) => spawns.filter((s) => s.kind === k).length;
  const stats = {
    vung: opts.regionId,
    seed: opts.seed,
    capDo: opts.level,
    kichThuoc: `${grid.w}x${grid.h}`,
    duongGiai: Math.max(0, path.length - 1),
    /** false = lưới thuần không nối bé ↔ lối thoát (Mỏ: phải phá đá/cơ chế vùng mới qua). */
    coDuong: path.length > 0,
    quai: count('enemy'),
    ruong: count('chest'),
    chia: count('key'),
    cua: count('door'),
    bay: count('spike'),
    ...gen.metrics,
    sinhMs: +ms.toFixed(1),
    loi: gen.report.errors,
  };
  return { gen, path, stats };
}

/** Xuất nhiều seed liền nhau thành CSV (một dòng một seed) để so trong bảng tính. */
export function labCsv(rows: Record<string, unknown>[]): string {
  if (!rows.length) return '';
  const keys = Object.keys(rows[0]!);
  const cell = (v: unknown) => {
    const s = typeof v === 'object' ? JSON.stringify(v) : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [keys.join(','), ...rows.map((r) => keys.map((k) => cell(r[k])).join(','))].join('\n');
}
