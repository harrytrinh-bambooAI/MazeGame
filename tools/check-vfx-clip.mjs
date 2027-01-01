#!/usr/bin/env node
// Đo hình hiệu ứng bị khung cắt mép (K-251231-901). Kết xuất lại từng khung SVG với lề rộng thêm PAD px mỗi phía,
// rồi đếm điểm ảnh ĐẬM (alpha ≥ 0,35; quầng sáng mờ không tính) nằm ngoài khung 128×128 = phần người chơi không thấy.
// "mất" = bề sâu xa nhất (px) tính từ mép; "điểm" = số điểm ảnh đậm bị mất; "chạm" = số điểm đậm trên hàng / cột mép trong khung.
// Chạy: node tools/check-vfx-clip.mjs [--all] [--json tệp] [--alpha 0.35] [clip hoặc tiền tố…]
//   thoát 1 nếu có clip mất ≥ 2 px mà không nằm trong danh sách đã biết ở tools/vfx-clip-known.json.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SIZE = 128, PAD = 64, W = SIZE + PAD * 2;
const ATLASES = ['fx_skills', 'fx_skills_ranger', 'fx_weapons', 'fx_magic', 'fx_ranged', 'beasts', 'beastmaster_m', 'beastmaster_f', 'fx_beastmaster'];
const argv = process.argv.slice(2);
const opt = (k) => (argv.includes(k) ? argv.splice(argv.indexOf(k), 2)[1] : undefined);
const jsonOut = opt('--json');
const ALPHA = Number(opt('--alpha') ?? 0.35) * 255;
const all = argv.includes('--all');
const only = argv.filter((a) => !a.startsWith('--'));
const knownFile = join(ROOT, 'tools/vfx-clip-known.json');
const known = existsSync(knownFile) ? JSON.parse(readFileSync(knownFile, 'utf8')) : {};

/** Đo một khung SVG: { trên, dưới, trái, phải: {mất, điểm, chạm} }. */
function measure(svg) {
  const big = svg.replace(/viewBox="0 0 128 128" width="128" height="128"/, `viewBox="${-PAD} ${-PAD} ${W} ${W}" width="${W}" height="${W}"`);
  if (big === svg) throw new Error('khung không phải 128×128');
  const px = new Resvg(big, { font: { loadSystemFonts: false }, shapeRendering: 2 }).render().pixels;
  const out = {};
  for (const e of ['trên', 'dưới', 'trái', 'phải']) out[e] = { mat: 0, diem: 0, cham: 0 };
  for (let yy = 0; yy < W; yy++)
    for (let xx = 0; xx < W; xx++) {
      if (px[(yy * W + xx) * 4 + 3] < ALPHA) continue;
      const x = xx - PAD, y = yy - PAD;
      const inX = x >= 0 && x < SIZE, inY = y >= 0 && y < SIZE;
      for (const [e, d, ok] of [['trên', -y, inX], ['dưới', y - SIZE + 1, inX], ['trái', -x, inY], ['phải', x - SIZE + 1, inY]]) {
        if (d > 0) { out[e].mat = Math.max(out[e].mat, d); out[e].diem++; }
        else if (d === 0 && ok) out[e].cham++;
      }
    }
  return out;
}

const rows = [];
let frames = 0, clips = 0;
for (const atlas of ATLASES) {
  const dir = join(ROOT, 'art/sprites', atlas);
  for (const clip of readdirSync(dir).sort()) {
    if (only.length && !only.some((o) => clip.startsWith(o))) continue;
    clips++;
    for (const f of readdirSync(join(dir, clip)).filter((n) => n.endsWith('.svg')).sort()) {
      frames++;
      const m = measure(readFileSync(join(dir, clip, f), 'utf8'));
      for (const [mep, v] of Object.entries(m)) if (v.mat || (all && v.cham)) rows.push({ atlas, clip, khung: f.slice(0, 2), mep, ...v });
    }
  }
}
if (jsonOut) writeFileSync(jsonOut, JSON.stringify(rows, null, 1));

// Gộp theo clip + mép.
const by = new Map();
for (const r of rows) {
  const k = `${r.clip}|${r.mep}`;
  const o = by.get(k) ?? { ...r, khungs: [], mat: 0, diem: 0, cham: 0 };
  o.khungs.push(`${r.khung}(${r.mat})`);
  o.mat = Math.max(o.mat, r.mat);
  o.diem = Math.max(o.diem, r.diem);
  o.cham = Math.max(o.cham, r.cham);
  by.set(k, o);
}
console.log('| Clip | Mép | Khung (px mất) | Mất sâu nhất | Điểm ảnh mất | Ghi chú |\n|---|---|---|---|---|---|');
const bad = new Set();
for (const o of [...by.values()].sort((a, b) => b.diem - a.diem)) {
  const note = known[o.clip];
  if (!note && o.mat >= 2) bad.add(o.clip);
  console.log(`| ${o.clip} | ${o.mep} | ${o.khungs.join(' ')} | ${o.mat} | ${o.diem} | ${note ?? (o.mat >= 2 ? 'CHƯA PHÂN LOẠI' : 'sai số nét')} |`);
}
console.log(`${clips} clip, ${frames} khung · ${bad.size} clip bị cắt ngoài danh sách đã biết`);
process.exit(bad.size ? 1 : 0);
