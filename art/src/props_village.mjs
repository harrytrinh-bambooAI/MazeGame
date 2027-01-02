#!/usr/bin/env node
// Làng: biển khu + tấm thảm khu (#60, bản 1.0.3) → art/tiles/props_village/*.svg + art/spec/props_village.json (bundle core)
// Thiết kế: Docs/design/LANG-BIEN-KHU-103.md. Hình trên biển, không chữ. Dịch vụ dùng lại hình icons_ui đã có; năm vùng vẽ mới.
//   sign_<khu>    biển 80×112: trụ thép + tấm sáu cạnh viền màu khu; chân biển ở giữa cạnh dưới
//   rug_corner    góc TRÁI TRÊN của thảm (64×64), xoay 90° cho ba góc kia; game tô tint màu khu
//   rug_edge      cạnh TRÊN của thảm, xoay 90° cho ba phía kia
//   rug_mid       lòng thảm
// Lối sáng không có hình mới: dải vẽ bằng Graphics, mũi tên là props_hold/road_arrow.
// Chạy: node art/src/props_village.mjs && npm run assets -- --only props_village
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ART_ROOT, C, circle, cleanDir, ellipse, g, line, mix, ngon, path, poly, polyline, rect, star, writeArt } from './lib.mjs';

const OUT = 'tiles/props_village';
cleanDir(OUT);
const W = 80, H = 112, X = 40, Y = 42;
const NIGHT = '#1B2040', NIGHT_L = '#2A3160';

/** Icon đã có, bỏ quầng sáng và (với npc_*) khung sáu cạnh cũ, để chỉ còn một khung là tấm biển. */
function icon(name, size, dx = 0, dy = 0) {
  let s = readFileSync(join(ART_ROOT, `icons/icons_ui/${name}.svg`), 'utf8');
  s = s.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<defs>[\s\S]*?<\/defs>/, '').replace(/<ellipse[^>]*url\(#[^>]*\/>/g, '');
  if (name.startsWith('npc_')) s = s.replace(/<polygon points="32,3 [^>]*\/>/, '').replace(/<polygon points="32,8 [^>]*\/>/, '');
  const k = size / 64;
  return g(`translate(${X - size / 2 + dx} ${Y - size / 2 + dy}) scale(${k})`, s);
}

// ------------------------------------------------------------------ Hình năm vùng (vẽ mới, trong vòng tròn bán kính 24 quanh (X, Y))
const EMBLEM = {
  // Rừng: hai tầng tán nhọn, thân thép.
  forest: (c, d) => [
    rect(X - 4, Y + 12, 8, 12, C.wood, { sw: 3 }),
    poly([[X, Y - 8], [X + 22, Y + 15], [X - 22, Y + 15]], c, { sw: 3.5 }), poly([[X, Y - 8], [X + 22, Y + 15], [X, Y + 15]], d, { sw: 0 }),
    poly([[X, Y - 25], [X + 16, Y - 3], [X - 16, Y - 3]], c, { sw: 3.5 }), poly([[X, Y - 22], [X + 13.5, Y - 4.6], [X, Y - 4.6]], d, { sw: 0 }),
  ],
  // Mỏ: cụm ba tinh thể.
  crystal_mine: (c, d) => [
    ...[[-14, 2, 8, 20, -18], [14, 4, 8, 18, 18]].map(([x, y, w, h, r]) => g(`rotate(${r} ${X + x} ${Y + y + h})`, poly([[X + x, Y + y - 6], [X + x + w, Y + y + 3], [X + x + w - 2, Y + y + h], [X + x - w + 2, Y + y + h], [X + x - w, Y + y + 3]], d, { sw: 3 }))),
    poly([[X, Y - 25], [X + 11, Y - 12], [X + 8, Y + 23], [X - 8, Y + 23], [X - 11, Y - 12]], c, { sw: 3.5 }),
    poly([[X, Y - 22], [X + 9, Y - 11.5], [X + 6.3, Y + 21], [X, Y + 21]], d, { sw: 0 }),
    line(X - 6, Y - 10, X - 4.5, Y + 12, C.white, 2.6, { op: 0.8 }),
  ],
  // Đầm lầy: nấm giáp thép, đốm lục giác.
  mist_swamp: (c, d) => [
    poly([[X - 8, Y + 2], [X + 8, Y + 2], [X + 11, Y + 22], [X - 11, Y + 22]], C.steelL, { sw: 3.5 }), rect(X - 8, Y + 9, 16, 4, C.steel, { sw: 0 }),
    path(`M${X - 25} ${Y + 4} L${X - 20} ${Y - 11} L${X - 9} ${Y - 21} L${X + 9} ${Y - 21} L${X + 20} ${Y - 11} L${X + 25} ${Y + 4} Z`, c, { sw: 3.5 }),
    poly([[X - 23, Y + 2], [X + 23, Y + 2], [X + 21, Y - 5], [X - 21, Y - 5]], d, { sw: 0 }),
    ...[[-11, -11, 4], [3, -14, 4.6], [14, -7, 3.4]].map(([x, y, r]) => poly(ngon(X + x, Y + y, r, 6), C.white, { sw: 2 })),
  ],
  // Thành Cổ: bánh răng tám răng.
  gear_citadel: (c, d) => [
    poly(Array.from({ length: 32 }, (_, i) => { const r = [18, 25, 25, 18][i % 4], a = ((Math.floor(i / 4) * 45 + [-14, -9, 9, 14][i % 4] - 90) * Math.PI) / 180; return [X + Math.cos(a) * r, Y + Math.sin(a) * r]; }), c, { sw: 3.5 }),
    circle(X, Y, 13, d, { sw: 2.5 }), poly(ngon(X, Y, 7, 6), NIGHT, { sw: 2.5 }),
  ],
  // Lâu Đài: nửa mặt trời, nửa trăng khuyết.
  sun_moon_castle: (c, d) => [
    ...[-90, -126, -162, 162, 126, 90].map((a) => { const r = (a * Math.PI) / 180, p = (q, k) => [X + Math.cos(r + k) * q, Y + Math.sin(r + k) * q]; return poly([p(17, -0.2), p(26, 0), p(17, 0.2)], c, { sw: 2.5 }); }),
    path(`M${X} ${Y - 16} A16 16 0 0 0 ${X} ${Y + 16} Z`, c, { sw: 3.5 }),
    path(`M${X + 1} ${Y - 22} A22 22 0 0 1 ${X + 1} ${Y + 22} A27 27 0 0 0 ${X + 1} ${Y - 22} Z`, '#C9D1FF', { sw: 3.5 }),
    poly(star(X + 4.5, Y, 4.5, 1.8, 4), C.white, { sw: 0 }),
  ],
};

// ------------------------------------------------------------------ Biển
/** khu → [màu khu, hình]. Màu vùng = gateColor trong regions.json. */
export const ZONES = {
  shop: ['#FF9A3C', () => icon('npc_shop', 56)],
  craft: ['#FF5A5A', () => icon('npc_smith', 56)],
  board: ['#F4F1E8', () => icon('npc_quest', 54)],
  help: ['#7FE0C2', () => icon('help', 48, 0, 1)],
  bag: ['#8FA8FF', () => icon('tb_quicksell', 46, -1, 0)],
  pet: ['#C08BFF', () => icon('pet', 46, 0, 0)],
  class: ['#3E8BFF', () => icon('switch_player', 48)],
  forest: ['#9BFF3C'], crystal_mine: ['#2DE2FF'], mist_swamp: ['#FF6FB5'], gear_citadel: ['#D08A4E'], sun_moon_castle: ['#FFD23F'],
};
const hex = (r) => ngon(X, Y, r, 6, -90);
for (const [id, [col, pic]] of Object.entries(ZONES)) {
  const dark = mix(col, C.ink, 0.45);
  const body = [
    ellipse(X, 106, 20, 5, '#000', { op: 0.3, sw: 0 }),
    // Trụ và đế thép.
    rect(X - 5, 72, 10, 32, C.steel, { sw: 3 }), rect(X - 5, 72, 4, 32, C.steelL, { sw: 0 }), rect(X - 5, 90, 10, 4, col, { sw: 2 }),
    poly([[X - 14, 100], [X + 14, 100], [X + 18, 108], [X - 18, 108]], C.steel, { sw: 3 }), line(X - 12, 102, X + 12, 102, C.steelHi, 1.6),
    // Tấm biển sáu cạnh: viền mực, viền màu, lòng tối.
    poly(hex(40), C.ink, { sw: 0 }), poly(hex(37.5), col, { sw: 0 }), poly([[X, Y], ...[30, 90, 150].map((a) => [X + 37.5 * Math.cos((a * Math.PI) / 180), Y + 37.5 * Math.sin((a * Math.PI) / 180)])], dark, { sw: 0 }),
    poly(hex(32), NIGHT, { sw: 2.5 }), poly([...hex(30).slice(0, 2), [X, Y], hex(30)[5]], NIGHT_L, { sw: 0 }),
    ...(pic ? [pic()] : EMBLEM[id](col, mix(col, C.ink, 0.38))),
  ];
  writeArt(`${OUT}/sign_${id}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${body.join('')}</svg>\n`);
}

// ------------------------------------------------------------------ Thảm (sáng trung tính, game tô tint)
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">${body.join('')}</svg>\n`;
const F = '#3A3E50', F2 = '#4D5268', RIM = '#FFFFFF';
const weave = (x0, y0) => [8, 24, 40, 56].flatMap((y) => [8, 24, 40, 56].filter((x) => (x + y) % 32 === 0 && x >= x0 && y >= y0).map((x) => poly([[x, y - 5], [x + 5, y], [x, y + 5], [x - 5, y]], F2, { sw: 0 })));
writeArt(`${OUT}/rug_mid.svg`, svg([rect(0, 0, 64, 64, F, { sw: 0 }), ...weave(0, 0)]));
writeArt(`${OUT}/rug_edge.svg`, svg([rect(0, 6, 64, 58, F, { sw: 0 }), ...weave(0, 24), rect(0, 4, 64, 3, C.ink, { sw: 0 }), rect(0, 7, 64, 6, RIM, { sw: 0 }), rect(0, 13, 64, 2, C.ink, { sw: 0 })]));
writeArt(`${OUT}/rug_corner.svg`, svg([
  poly([[20, 5], [64, 5], [64, 64], [5, 64], [5, 20]], F, { sw: 0 }), ...weave(24, 24),
  polyline([[64, 9.5], [21, 9.5], [9.5, 21], [9.5, 64]], C.ink, 11), polyline([[64, 10], [21, 10], [10, 21], [10, 64]], RIM, 6),
]));
writeArt('spec/props_village.json', JSON.stringify({ atlas: 'props_village', bundle: 'core', sizes: Object.fromEntries(Object.keys(ZONES).map((k) => [`sign_${k}`, [W, H]])) }, null, 2) + '\n');
