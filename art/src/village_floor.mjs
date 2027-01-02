#!/usr/bin/env node
// Làng: sàn 5 vùng + biểu tượng giữa làng (K-260101-324, bản 1.0.3) → art/tiles/props_village_floor/*.svg + art/spec/props_village_floor.json
// Thiết kế: Docs/design/LANG-NEN-5-VUNG-103.md. Không vẽ chất liệu mới: lấy đúng ô sàn của từng vùng (tiles_<vùng>/floor_*) và logo public/ui/logo-emblem.svg.
//   <vùng>_0..3    ô sàn của vùng, đã kéo về cùng độ đậm với sàn làng
//   <vùng>_deco_0..5  đồ trang trí của vùng, chép nguyên từ tiles_<vùng>
//   head_<vùng>    huy hiệu đầu lối: tấm sáu cạnh của biển vùng (props_village/sign_<vùng>), bỏ trụ
//   <vùng>_m1..14  ô mép: sàn vùng tan thành mảnh lục giác. Số = góc nào thuộc vùng (1 trái trên, 2 phải trên, 4 phải dưới, 8 trái dưới)
//   rim_m1..14     viền sáng của các mảnh ở ô mép, trắng, game tô tint màu vùng
//   plaza          bệ giữa làng 192×192, thay tower_0..8
//   emblem / emblem_glow   logo game và quầng sáng khi bé tới gần
// Chạy: node art/src/village_floor.mjs && npm run assets -- --only props_village_floor
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ART_ROOT, C, cleanDir, ngon, poly, pts, writeArt } from './lib.mjs';

const OUT = 'tiles/props_village_floor';
cleanDir(OUT);
/** vùng → [màu cổng, lớp phủ kéo độ đậm về gần sàn làng [màu, độ đục]] */
const REGIONS = {
  forest: ['#9BFF3C', ['#3F7A4C', 0.26]],
  crystal_mine: ['#2DE2FF', ['#3A7FB0', 0.26]],
  mist_swamp: ['#FF6FB5', ['#14383C', 0.6]],
  gear_citadel: ['#D08A4E', ['#5A3A22', 0.24]],
  sun_moon_castle: ['#FFD23F', ['#5B4BA8', 0.16]],
};
/** Chỉ đóng khung mức A dùng (bảng ô ở mục 5.2 của spec): ô đầy, ô mép, đồ trang trí. Đổi bảng ô thì tính lại danh sách này. */
const USED = {
  forest: { floor: [0, 1, 2, 3], edge: [1, 2, 3, 6, 9], deco: [0, 1, 2, 5] },
  crystal_mine: { floor: [0, 1, 2, 3], edge: [2, 3, 4, 6, 12], deco: [0, 1, 2, 4] },
  mist_swamp: { floor: [0, 1, 2, 3], edge: [4, 6, 12, 14], deco: [0, 1] },
  gear_citadel: { floor: [0, 1], edge: [8, 9, 12], deco: [0, 4, 5] },
  sun_moon_castle: { floor: [0, 1, 2, 3], edge: [1, 3, 8, 9, 12], deco: [0, 1, 4, 5] },
};
const RIMS = [...new Set(Object.values(USED).flatMap((u) => u.edge))].sort((a, b) => a - b);
const inner = (region, name, pre) => {
  const s = readFileSync(join(ART_ROOT, `tiles/tiles_${region}/${name}.svg`), 'utf8').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  return s.replace(/id="/g, `id="${pre}`).replace(/url\(#/g, `url(#${pre}`);
};
const svg = (body, w = 64, h = w) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>\n`;
const veil = ([c, op]) => `<rect x="0" y="0" width="64" height="64" fill="${c}" opacity="${op}"/>`;

// Lưới lục giác chu kỳ 16 × 32 nên lặp khít qua mép ô 64.
const HEX = [[0, -10], [8, -6], [8, 6], [0, 10], [-8, 6], [-8, -6]];
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function chips(mask) {
  const v = [1, 2, 4, 8].map((b) => (mask & b ? 1 : 0));
  const out = [];
  for (let j = -1; j <= 4; j++)
    for (let i = -1; i <= 4; i++) {
      const x = i * 16 + (j & 1 ? 8 : 0) + 4, y = j * 16 + 8;
      const u = Math.min(1, Math.max(0, x / 64)), w = Math.min(1, Math.max(0, y / 64));
      const f = (v[0] * (1 - u) + v[1] * u) * (1 - w) + (v[3] * (1 - u) + v[2] * u) * w;
      const s = smooth(0.1, 0.72, f);
      if (s > 0.12) out.push({ s, p: HEX.map(([a, b]) => [x + a * s * 1.04, y + b * s * 1.04]) });
    }
  return out;
}
for (const m of RIMS) writeArt(`${OUT}/rim_m${m}.svg`, svg(chips(m).filter((c) => c.s < 0.97).map((c) => poly(c.p, 'none', { sw: 1.3, stroke: '#FFFFFF' })).join('')));
for (const [id, [, tone]] of Object.entries(REGIONS)) {
  for (const n of USED[id].floor) writeArt(`${OUT}/${id}_${n}.svg`, svg(inner(id, `floor_${n}`, 'a') + veil(tone)));
  for (const n of USED[id].deco) writeArt(`${OUT}/${id}_deco_${n}.svg`, readFileSync(join(ART_ROOT, `tiles/tiles_${id}/deco_${n}.svg`), 'utf8'));
  const sign = readFileSync(join(ART_ROOT, `tiles/props_village/sign_${id}.svg`), 'utf8').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  writeArt(`${OUT}/head_${id}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><defs><clipPath id="h"><polygon points="${pts(ngon(40, 42, 40, 6, -90))}"/></clipPath></defs><g transform="translate(0 -1.6) scale(0.8)"><g clip-path="url(#h)">${sign}</g></g></svg>\n`);
  for (const m of USED[id].edge) {
    const cs = chips(m);
    const clip = `<defs><clipPath id="k">${cs.map((c) => `<polygon points="${pts(c.p)}"/>`).join('')}</clipPath></defs>`;
    writeArt(`${OUT}/${id}_m${m}.svg`, svg(`${clip}<g clip-path="url(#k)">${inner(id, 'floor_0', 'a')}${veil(tone)}</g>`));
  }
}

// ------------------------------------------------------------------ Bệ giữa làng: lục giác thép, năm tấm màu chỉ về đầu năm lối, bốn góc trong suốt (game lót ô sàn của bộ map đang dùng)
const Q = 96;
const hx = (r, dy = 0) => ngon(Q, Q - 4 + dy, r, 6, -90);
const DIR = { forest: -90, crystal_mine: 0, mist_swamp: 62, gear_citadel: 118, sun_moon_castle: 206 };
writeArt(`${OUT}/plaza.svg`, svg([
  poly(hx(92, 8), '#0B0A1C', { sw: 0, op: 0.45 }), poly(hx(90, 6), C.steel, { sw: 4 }), poly(hx(90, 0), '#4A5577', { sw: 4 }), poly(hx(82), '#2A3160', { sw: 3 }), poly(hx(80), 'none', { sw: 2, stroke: '#9FB0D0', op: 0.5 }),
  ...Object.entries(DIR).map(([id, a]) => {
    const r = (a * Math.PI) / 180, p = (q, k) => [Q + Math.cos(r + k) * q, Q - 4 + Math.sin(r + k) * q];
    return poly([p(54, -0.24), p(69, -0.19), p(77, 0), p(69, 0.19), p(54, 0.24)], REGIONS[id][0], { sw: 3 });
  }),
  poly(hx(50), '#1B2040', { sw: 3 }),
].join(''), 192));

// Logo: đúng tệp đang dùng ở màn chào, không vẽ lại.
const logo = readFileSync(resolve(ART_ROOT, '../public/ui/logo-emblem.svg'), 'utf8').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<!--[\s\S]*?-->/g, '');
writeArt(`${OUT}/emblem.svg`, svg(logo, 128));
writeArt(`${OUT}/emblem_glow.svg`, svg([[75, 16, 0.16], [70, 9, 0.35], [66, 4, 1]].map(([r, w, op]) => poly(ngon(80, 80, r, 6, -90), 'none', { sw: w, stroke: '#8FF3FF', op })).join(''), 160));
writeArt('spec/props_village_floor.json', JSON.stringify({ atlas: 'props_village_floor', bundle: 'core', sizes: { plaza: [192, 192], emblem: [128, 128], emblem_glow: [160, 160] } }, null, 2) + '\n');
