// Kiểm màn chơi luôn hoàn thành được (Input 8.3, MAZE-01). Bản E3: chìa dùng chung cho mọi cửa,
// lặp "đi hết chỗ tới được → nhặt chìa → mở cửa kề" cho tới khi không mở thêm được.
// E5 mở rộng thành tìm kiếm trên không gian trạng thái (chìa riêng, công tắc, tường động).
import { Grid, Tile } from './grid';
import type { LevelDef } from './level';

export interface ValidationReport {
  ok: boolean;
  errors: string[];
  /** Số ô đi được cuối cùng — dùng tính độ khó. */
  reachableTiles: number;
  /** Độ dài đường ngắn nhất (ô) từ xuất phát tới lối thoát khi mọi cửa đã mở. */
  pathToExit: number;
}

function bfs(grid: Grid, sx: number, sy: number): Int32Array {
  const dist = new Int32Array(grid.w * grid.h).fill(-1);
  const q: number[] = [sy * grid.w + sx];
  dist[q[0]!] = 0;
  for (let head = 0; head < q.length; head++) {
    const cur = q[head]!;
    const x = cur % grid.w;
    const y = (cur - x) / grid.w;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      const nx = x + dx;
      const ny = y + dy;
      if (grid.isSolid(nx, ny)) continue;
      const ni = ny * grid.w + nx;
      if (dist[ni] !== -1) continue;
      dist[ni] = dist[cur]! + 1;
      q.push(ni);
    }
  }
  return dist;
}

export function validateLevel(level: LevelDef): ValidationReport {
  const errors: string[] = [];
  const grid = new Grid(level.grid.w, level.grid.h, level.grid.tiles);
  const at = (x: number, y: number) => y * grid.w + x;
  const hero = level.spawns.find((s) => s.kind === 'hero')!;
  for (const s of level.spawns) {
    if (s.kind !== 'door' && s.kind !== 'pillar' && s.data?.blocks === undefined && grid.isSolid(s.tx, s.ty)) errors.push(`${s.id} nằm trong tường`);
  }
  // Viền ngoài phải kín.
  for (let x = 0; x < grid.w; x++) if (!grid.isWall(x, 0) || !grid.isWall(x, grid.h - 1)) errors.push(`Viền hở tại cột ${x}`);
  for (let y = 0; y < grid.h; y++) if (!grid.isWall(0, y) || !grid.isWall(grid.w - 1, y)) errors.push(`Viền hở tại hàng ${y}`);

  const keys = level.spawns.filter((s) => s.kind === 'key');
  const doors = level.spawns.filter((s) => s.kind === 'door');
  const taken = new Set<string>();
  let keysInHand = 0;
  let dist = bfs(grid, hero.tx, hero.ty);
  // Cơ chế vùng: ô chắn `data.blocks = nhóm` mở khi MỌI vật `data.opens = nhóm` đã tới được (công tắc, ván cầu, gương…).
  const blockers = level.spawns.filter((s) => s.data?.blocks !== undefined);
  const openers = level.spawns.filter((s) => s.data?.opens !== undefined);
  const groups = new Set(blockers.map((b) => String(b.data!.blocks)));
  const reached = (s: { tx: number; ty: number }) =>
    [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => (dist[at(s.tx + dx!, s.ty + dy!)] ?? -1) >= 0);
  for (let guard = 0; guard < 200; guard++) {
    let opened = false;
    for (const g of groups) {
      const ops = openers.filter((o) => String(o.data!.opens) === g);
      if (ops.length === 0 || !ops.every(reached)) continue;
      groups.delete(g);
      for (const b of blockers) if (String(b.data!.blocks) === g) grid.set(b.tx, b.ty, Tile.Floor);
      opened = true;
    }
    if (opened) {
      dist = bfs(grid, hero.tx, hero.ty);
      continue;
    }
    for (const k of keys) {
      if (!taken.has(k.id) && dist[at(k.tx, k.ty)]! >= 0) {
        taken.add(k.id);
        keysInHand++;
      }
    }
    const reachableDoor = doors.find(
      (d) =>
        grid.get(d.tx, d.ty) === Tile.Door &&
        [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ].some(([dx, dy]) => (dist[at(d.tx + dx!, d.ty + dy!)] ?? -1) >= 0),
    );
    if (!reachableDoor || keysInHand === 0) break;
    keysInHand--;
    grid.set(reachableDoor.tx, reachableDoor.ty, Tile.Floor);
    dist = bfs(grid, hero.tx, hero.ty);
  }
  if (keys.length < doors.length) errors.push(`Thiếu chìa: ${keys.length} chìa cho ${doors.length} cửa`);
  for (const d of doors) if (grid.get(d.tx, d.ty) === Tile.Door) errors.push(`Cửa ${d.id} không mở được`);
  for (const g of groups) errors.push(`Nhóm chắn ${g} không mở được`);
  let pathToExit = -1;
  for (const s of level.spawns) {
    if (s.kind === 'door' || s.kind === 'pillar' || s.data?.blocks !== undefined || s.data?.decor) continue;
    const d = dist[at(s.tx, s.ty)]!;
    if (d < 0) errors.push(`${s.id} (${s.kind}) không tới được`);
    if (s.kind === 'exit') pathToExit = Math.max(pathToExit, d);
  }
  if (!level.spawns.some((s) => s.kind === 'exit')) errors.push('Thiếu lối thoát');
  return { ok: errors.length === 0, errors, reachableTiles: dist.filter((d) => d >= 0).length, pathToExit };
}
