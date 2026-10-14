// Trang xem mê cung sinh theo seed (npm run dev → /maze-lab.html). Dùng để chỉnh thông số vùng bằng mắt.
import { getContent } from '@/content';
import { Grid, Tile } from '@/sim/grid';
import { generateMaze } from '@/sim/maze/generate';
import { REGION_MAZE_PARAMS } from '@/sim/maze/params';

const content = getContent();
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const region = $<HTMLSelectElement>('region');
const seed = $<HTMLInputElement>('seed');
const canvas = $<HTMLCanvasElement>('c');
for (const id of Object.keys(REGION_MAZE_PARAMS)) region.add(new Option(content.regionById.get(id)?.name ?? id, id));

function shortestPath(grid: Grid, from: [number, number], to: [number, number]): [number, number][] {
  const g = new Grid(grid.w, grid.h, grid.tiles);
  for (let i = 0; i < g.tiles.length; i++) if (g.tiles[i] === Tile.Door) g.tiles[i] = Tile.Floor;
  const prev = new Int32Array(g.w * g.h).fill(-2);
  const q = [from[1] * g.w + from[0]];
  prev[q[0]!] = -1;
  for (let h = 0; h < q.length; h++) {
    const c = q[h]!;
    if (c === to[1] * g.w + to[0]) break;
    const x = c % g.w;
    const y = (c - x) / g.w;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx!;
      const ny = y + dy!;
      const ni = ny * g.w + nx;
      if (g.isSolid(nx, ny) || prev[ni] !== -2) continue;
      prev[ni] = c;
      q.push(ni);
    }
  }
  const out: [number, number][] = [];
  for (let c = to[1] * g.w + to[0]; c >= 0; c = prev[c]!) out.push([c % g.w, Math.floor(c / g.w)]);
  return out;
}

function draw() {
  const r = region.value;
  const range = content.regionById.get(r)!.levelRange!;
  const t0 = performance.now();
  const g = generateMaze({ id: 'lab', regionId: r, seed: seed.value, level: range[0], params: REGION_MAZE_PARAMS[r]! });
  const ms = performance.now() - t0;
  const { grid, spawns } = g.level;
  const px = Math.max(6, Math.floor(860 / grid.w));
  canvas.width = grid.w * px;
  canvas.height = grid.h * px;
  const ctx = canvas.getContext('2d')!;
  for (let y = 0; y < grid.h; y++)
    for (let x = 0; x < grid.w; x++) {
      const t = grid.get(x, y);
      ctx.fillStyle = t === Tile.Wall ? '#2f5a2a' : t === Tile.Door ? '#ff7a1a' : '#16241a';
      ctx.fillRect(x * px, y * px, px, px);
    }
  const hero = spawns.find((s) => s.kind === 'hero')!;
  const exit = spawns.find((s) => s.kind === 'exit')!;
  if ($<HTMLInputElement>('path').checked) {
    ctx.fillStyle = '#ffffff33';
    for (const [x, y] of shortestPath(grid, [hero.tx, hero.ty], [exit.tx, exit.ty])) ctx.fillRect(x * px + px / 4, y * px + px / 4, px / 2, px / 2);
  }
  const color: Record<string, string> = { safe: '#2de2ff', exit: '#9bff3c', chest: '#ffd23f', key: '#7fff7f', enemy: '#ff4d4d', spike: '#c08bff', hero: '#ffffff' };
  for (const s of spawns) {
    if (s.kind === 'door') continue;
    ctx.fillStyle = color[s.kind] ?? '#fff';
    const cx = s.tx * px + px / 2;
    const cy = s.ty * px + px / 2;
    ctx.beginPath();
    if (s.kind === 'enemy') ctx.arc(cx, cy, px * 0.3, 0, Math.PI * 2);
    else if (s.kind === 'key') ctx.moveTo(cx, cy - px * 0.4), ctx.lineTo(cx + px * 0.4, cy), ctx.lineTo(cx, cy + px * 0.4), ctx.lineTo(cx - px * 0.4, cy);
    else if (s.kind === 'spike') ctx.moveTo(cx, cy - px * 0.35), ctx.lineTo(cx + px * 0.35, cy + px * 0.3), ctx.lineTo(cx - px * 0.35, cy + px * 0.3);
    else ctx.rect(s.tx * px + 1, s.ty * px + 1, px - 2, px - 2);
    ctx.fill();
  }
  $('stats').textContent = JSON.stringify({ ...g.metrics, sinhMs: +ms.toFixed(1), loi: g.report.errors }, null, 1);
}

$('go').onclick = draw;
$('prev').onclick = () => ((seed.value = String((Number(seed.value) || 0) - 1)), draw());
$('next').onclick = () => ((seed.value = String((Number(seed.value) || 0) + 1)), draw());
region.onchange = draw;
$<HTMLInputElement>('path').onchange = draw;
draw();
