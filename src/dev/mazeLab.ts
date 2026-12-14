// Trang xem mê cung sinh theo seed (npm run dev → /maze-lab.html). Dùng để chỉnh thông số vùng bằng mắt.
import { getContent } from '@/content';
import { Tile } from '@/sim/grid';
import { labCsv, labRun } from './mazeLabCore';
import { REGION_MAZE_PARAMS } from '@/sim/maze/params';

const content = getContent();
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const region = $<HTMLSelectElement>('region');
const seed = $<HTMLInputElement>('seed');
const canvas = $<HTMLCanvasElement>('c');
for (const id of Object.keys(REGION_MAZE_PARAMS)) region.add(new Option(content.regionById.get(id)?.name ?? id, id));

let last: Record<string, unknown> = {};

function download(name: string, text: string, type: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

function draw() {
  const r = region.value;
  const range = content.regionById.get(r)!.levelRange!;
  const opts = { id: 'lab', regionId: r, seed: seed.value, level: range[0], params: REGION_MAZE_PARAMS[r]! };
  const t0 = performance.now();
  const { gen: g, path, stats } = labRun(opts);
  stats['sinhMs'] = +(performance.now() - t0).toFixed(1); // gồm cả tìm đường giải
  last = stats;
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
  if ($<HTMLInputElement>('path').checked) {
    ctx.fillStyle = '#ffffff33';
    for (const [x, y] of path) ctx.fillRect(x * px + px / 4, y * px + px / 4, px / 2, px / 2);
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
  $('stats').textContent = JSON.stringify(stats, null, 1);
}

$('go').onclick = draw;
$('export').onclick = () => download(`maze-${region.value}-${seed.value}.json`, JSON.stringify(last, null, 1), 'application/json');
// 20 seed liền nhau từ seed hiện tại → CSV.
$('export20').onclick = () => {
  const r = region.value;
  const base = Number(seed.value) || 0;
  const level = content.regionById.get(r)!.levelRange![0];
  const rows = Array.from({ length: 20 }, (_, i) => labRun({ id: 'lab', regionId: r, seed: String(base + i), level, params: REGION_MAZE_PARAMS[r]! }).stats);
  download(`maze-${r}-${base}-x20.csv`, labCsv(rows), 'text/csv');
};
$('prev').onclick = () => ((seed.value = String((Number(seed.value) || 0) - 1)), draw());
$('next').onclick = () => ((seed.value = String((Number(seed.value) || 0) + 1)), draw());
region.onchange = draw;
$<HTMLInputElement>('path').onchange = draw;
draw();
