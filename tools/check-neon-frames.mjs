#!/usr/bin/env node
// Kiểm các bộ map (B-K-251229-297 Neon; B-K-251229-305 Robot / Pha Lê / Nhà Cây + BUG-090-R1-01): đọc mọi tileset trong
// src/content/data/mapSkins.json. Mỗi atlas bộ phải có ĐÚNG 30 khung nền SKIN_FRAMES (sàn / tường / mặt tường / trang trí),
// cùng sourceSize với tiles_<vùng> (1× và 2×), và KHÔNG chứa khung tín hiệu nào (cửa, chìa, rương, cổng, bẫy…) — game lấy
// khung tín hiệu từ bộ Gốc nên luôn là hình mới nhất (AC-090-6-2). Thêm: tương phản tường / sàn ≥ 3:1 (R3).
// Chạy: node tools/check-neon-frames.mjs [bộ…]   (vd `robot crystal treebase`; bỏ trống = mọi bộ)
//       → in bảng đối chiếu, thoát 1 nếu thiếu khung nền / có khung tín hiệu / lệch cỡ / tương phản thấp.
import { readFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import { SKIN_FRAMES } from '../art/src/neon.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const AT = join(ROOT, 'public/assets/atlases');
const only = process.argv.slice(2);
const SKINS = JSON.parse(readFileSync(join(ROOT, 'src/content/data/mapSkins.json'), 'utf8')).filter((s) => !only.length || only.includes(s.id));
const frames = (name) => JSON.parse(readFileSync(join(AT, `${name}.json`), 'utf8')).frames;

/** Độ sáng tương đối trung bình (WCAG) của một SVG 64×64. */
function lum(svgPath) {
  const r = new Resvg(readFileSync(svgPath, 'utf8')).render();
  const px = r.pixels;
  let sum = 0;
  const lin = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  for (let i = 0; i < px.length; i += 4) sum += 0.2126 * lin(px[i]) + 0.7152 * lin(px[i + 1]) + 0.0722 * lin(px[i + 2]);
  return sum / (px.length / 4);
}

let bad = 0;
const rows = [];
for (const skin of SKINS) {
  for (const [r, { tileset }] of Object.entries(skin.regions)) {
    const orig = `tiles_${r}`;
    for (const s of ['', '@2x']) {
      if (!existsSync(join(AT, `${tileset}${s}.json`))) {
        rows.push(`| ${tileset}${s} | THIẾU ATLAS | | | | |`);
        bad++;
        continue;
      }
      const a = frames(`${orig}${s}`), b = frames(`${tileset}${s}`);
      const missing = SKIN_FRAMES.filter((k) => !(k in b));
      const signal = Object.keys(b).filter((k) => !SKIN_FRAMES.includes(k));
      const size = SKIN_FRAMES.filter((k) => k in a && k in b && (a[k].sourceSize.w !== b[k].sourceSize.w || a[k].sourceSize.h !== b[k].sourceSize.h));
      bad += missing.length + signal.length + size.length;
      rows.push(`| ${tileset}${s} | ${SKIN_FRAMES.length} | ${Object.keys(b).length} | ${missing.length}${missing.length ? ` (${missing.join(', ')})` : ''} | ${signal.length}${signal.length ? ` (${signal.join(', ')})` : ''} | ${size.length} |`);
    }
    const dir = join(ROOT, 'art/tiles', tileset);
    // Trường hợp xấu nhất: ô sàn sáng nhất (floor_0..3, floor_path) so với khối tường tối nhất (wall_top_0..15).
    const lf = Math.max(...['floor_0', 'floor_1', 'floor_2', 'floor_3', 'floor_path'].map((f) => lum(join(dir, `${f}.svg`))));
    const lw = Math.min(...Array.from({ length: 16 }, (_, i) => lum(join(dir, `wall_top_${i}.svg`))));
    const cr = (Math.max(lf, lw) + 0.05) / (Math.min(lf, lw) + 0.05);
    if (cr < 3) bad++;
    rows.push(`| ↳ tương phản tường/sàn ${skin.id} · ${r} | | | ${cr.toFixed(2)}:1 | | ${cr < 3 ? 'DƯỚI 3:1' : 'đạt'} |`);
  }
}
console.log('| Atlas | Khung nền cần | Khung trong atlas | Thiếu khung nền | Khung tín hiệu (phải 0) | Lệch cỡ |');
console.log('|---|---|---|---|---|---|');
for (const r of rows) console.log(r);
console.log(bad ? `✗ ${bad} lỗi` : '✓ 0 thiếu khung nền, 0 khung tín hiệu, 0 lệch cỡ, tương phản đạt');
process.exit(bad ? 1 : 0);
