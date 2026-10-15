#!/usr/bin/env node
// Sinh atlas hiệu ứng đạn Xạ thủ (fx_ranged, bundle core) → art/sprites/fx_ranged/<clip>_side/NN.svg + art/spec/fx_ranged.json.
// Chạy: node art/src/fx_ranged.mjs && npm run assets
//
// Khung sprite 128, neo (64,112) = bóng dưới đất; viên đạn vẽ ở độ cao y≈64, bay sang PHẢI (trái = lật gương trong game).
// Nguồn: Design/02-nhan-vat/2-xa-thu/ranger-skills.dc.html —
//  - Đánh thường cung: tên lõi vàng #FFD23F, vệt đuôi cam #FF7A1A; trúng: tia điện cam + chớp, không máu.
//  - Tên Xuyên Lá: tia tên cam–vàng thẳng tắp, lá năng lượng lime #9BFF3C xoáy dọc đường bay.
//  - Súng ánh sáng: viên tia trắng lõi, viền cyan #2DE2FF, vệt mờ phía sau; trúng: chớp kim cương trắng + vòng sóng nhỏ.
// DECISIONS.md: hiệu ứng nghề Xạ thủ = chữ V cam; đạn súng trắng viền cyan; không máu.
// Không dùng <filter> (lib.mjs): quầng sáng = radialGradient.
import { Svg, C, poly, path, line, circle, ellipse, g, gOp, writeArt, cleanDir, nn } from './lib.mjs';

const ATLAS = 'fx_ranged';
const S = 128;
const Y = 64; // độ cao đường bay
const CLIPS = {
  arrow: { fps: 12, loop: true, facings: ['side'], frames: 2 },
  arrow_pierce: { fps: 16, loop: true, facings: ['side'], frames: 4 },
  gun_bolt: { fps: 18, loop: true, facings: ['side'], frames: 2 },
  hit_ranger: { fps: 24, loop: false, facings: ['side'], frames: 4 },
};

const shadow = (s, rx = 14, op = 0.25) => s.add(ellipse(64, 112, rx, rx * 0.22, '#000', { op }));
/** Vệt đuôi: các dải mờ dần về phía sau (x0 → x1, x1 là phía đầu). */
function trail(s, x0, x1, w, color, op) {
  const n = 5;
  for (let i = 0; i < n; i++) {
    const a = x0 + ((x1 - x0) * i) / n;
    const b = x0 + ((x1 - x0) * (i + 1)) / n;
    const k = (i + 1) / n;
    s.add(poly([[a, Y - w * k * 0.5], [b, Y - w * k * 0.5 - 0.3], [b, Y + w * k * 0.5 + 0.3], [a, Y + w * k * 0.5]], color, { sw: 0, op: op * k }));
  }
}
const chevron = (x, y, s = 1, op = 1, col = C.orange) =>
  path(`M${x - 6 * s} ${y - 7.8 * s} L${x} ${y} L${x - 6 * s} ${y + 7.8 * s}`, 'none', { sw: 3 * Math.max(0.8, s), stroke: col, op });
const diamond = (x, y, r, stroke = C.gold, sw = 2) =>
  poly([[x, y - r], [x + r * 0.3, y - r * 0.3], [x + r, y], [x + r * 0.3, y + r * 0.3], [x, y + r], [x - r * 0.3, y + r * 0.3], [x - r, y], [x - r * 0.3, y - r * 0.3]], C.white, { sw, stroke });
const leaf = (x, y, ang, sc = 1) =>
  g(`translate(${x},${y}) rotate(${ang}) scale(${sc})`, path('M-6 0 C-3 -4.5 3 -4.5 6 0 C3 4.5 -3 4.5 -6 0 Z', C.lime, { sw: 1.5 }), line(-4, 0, 4, 0, '#E9FFC9', 1, { op: 0.8 }));

/** Mũi tên năng lượng: thân lõi vàng, đầu cam, lông đuôi vàng. tip = x mũi; len = dài thân. */
function arrowBody(s, tip, len, k = 1, fletch = C.gold) {
  const head = 12 * k, hw = 5.5 * k, sw = 2.4 * k, back = tip - head - len;
  s.add(poly([[back, Y - sw], [tip - head + 1, Y - sw], [tip - head + 1, Y + sw], [back, Y + sw]], C.gold, { sw: 2 }));
  s.add(line(back + 2, Y - sw * 0.35, tip - head - 1, Y - sw * 0.35, '#FFF6C8', 1.2));
  s.add(poly([[tip - head, Y - hw], [tip, Y], [tip - head, Y + hw], [tip - head + 3 * k, Y]], C.orange, { sw: 2 }));
  s.add(poly([[back + 9 * k, Y], [back - 2, Y - 7 * k], [back + 4 * k, Y - 1.5]], fletch, { sw: 1.6 }));
  s.add(poly([[back + 9 * k, Y], [back - 2, Y + 7 * k], [back + 4 * k, Y + 1.5]], fletch, { sw: 1.6 }));
}

const frames = {};
const put = (clip, list) => (frames[`${clip}_side`] = list.map(String));

// arrow — 2 · 12 lặp: vệt đuôi cam rung độ dài, tia sáng lóe ở mũi.
put(
  'arrow',
  [0, 1].map((f) => {
    const s = new Svg(S);
    shadow(s, 13);
    s.add(s.glow(70, Y, 26, C.gold, 0.35, 10));
    trail(s, f ? 14 : 20, 50, f ? 9 : 8, C.orange, 0.75);
    trail(s, f ? 26 : 30, 52, 3.5, '#FFF1C2', 0.8);
    arrowBody(s, 90, 34, 1);
    s.add(circle(90, Y, f ? 2.2 : 1.6, C.white, { op: 0.9 }));
    if (f) s.add(chevron(40, Y, 0.7, 0.5));
    return s;
  }),
);

// arrow_pierce — 4 · 16 lặp: tên Xuyên Lá to hơn, tia cam–vàng thẳng, 3 lá lime xoáy quanh đường bay.
put(
  'arrow_pierce',
  [0, 1, 2, 3].map((f) => {
    const s = new Svg(S);
    shadow(s, 18, 0.28);
    s.add(s.glow(68, Y, 40, C.orange, 0.4, 14));
    trail(s, 4, 56, 14, C.orange, 0.7);
    trail(s, 10, 58, 6, C.gold, 0.9);
    s.add(line(12, Y, 56, Y, '#FFF6C8', 2, { op: 0.85 }));
    // Lá xoáy: pha quay theo khung (sau tên = mờ, trước = rõ).
    for (let i = 0; i < 3; i++) {
      const ph = ((f * 45 + i * 120) * Math.PI) / 180;
      const x = 20 + i * 15 + f * 3;
      const y = Y + Math.sin(ph) * 11;
      const front = Math.cos(ph) > 0;
      const lf = leaf(x, y, Math.sin(ph) * 40 - 15, front ? 1.15 : 0.85);
      s.add(front ? lf : gOp(0.6, lf));
    }
    arrowBody(s, 102, 42, 1.35, C.lime);
    s.add(circle(102, Y, 2.6, C.white));
    s.add(chevron(66 - f * 2, Y - 13, 0.6, 0.6), chevron(66 - f * 2, Y + 13, 0.6, 0.6));
    return s;
  }),
);

// gun_bolt — 2 · 18 lặp: viên tia trắng viền cyan, vệt mờ phía sau.
put(
  'gun_bolt',
  [0, 1].map((f) => {
    const s = new Svg(S);
    shadow(s, 10, 0.2);
    s.add(s.glow(68, Y, 22, C.cyan, 0.55, 12));
    s.add(line(f ? 30 : 36, Y, 58, Y, C.cyan, 3, { op: 0.45 }));
    s.add(line(f ? 40 : 44, Y - 4, 58, Y - 4, C.cyan, 1.5, { op: 0.35 }));
    s.add(line(f ? 42 : 46, Y + 4, 58, Y + 4, C.cyan, 1.5, { op: 0.35 }));
    s.add(ellipse(70, Y, f ? 14 : 12.5, f ? 5 : 5.8, C.white, { sw: 3, stroke: C.cyan }));
    s.add(ellipse(73, Y - 1, 5, 1.6, '#E9FDFF'));
    return s;
  }),
);

// hit_ranger — 4 · 24 không lặp: chớp kim cương trắng + tia điện cam + chữ V bật ra, không máu.
const RAYS = [-150, -100, -40, 10, 60, 120, 170];
function rays(s, r0, r1, w, op) {
  for (const [i, a] of RAYS.entries()) {
    const rr = r1 * (i % 2 ? 0.75 : 1);
    const c = Math.cos((a * Math.PI) / 180), si = Math.sin((a * Math.PI) / 180);
    s.add(line(64 + c * r0, Y + si * r0, 64 + c * rr, Y + si * rr, C.orange, w, { op }));
  }
}
function zig(s, a, r0, r1, op) {
  const c = Math.cos((a * Math.PI) / 180), si = Math.sin((a * Math.PI) / 180);
  const nx = -si, ny = c;
  const pts = [0, 1, 2, 3].map((i) => {
    const t = r0 + ((r1 - r0) * i) / 3;
    const o = i % 2 ? 4 : -4;
    return `${(64 + c * t + nx * o).toFixed(1)} ${(Y + si * t + ny * o).toFixed(1)}`;
  });
  s.add(path(`M${pts.join(' L')}`, 'none', { sw: 2.5, stroke: C.orange, op }));
}
put('hit_ranger', [
  (() => {
    const s = new Svg(S);
    s.add(s.glow(64, Y, 26, C.orange, 0.7));
    rays(s, 8, 20, 3, 1);
    s.add(diamond(64, Y, 12));
    return s;
  })(),
  (() => {
    const s = new Svg(S);
    s.add(s.glow(64, Y, 38, C.orange, 0.6));
    s.add(circle(64, Y, 18, 'none', { sw: 3, stroke: C.gold, op: 0.8 }));
    rays(s, 14, 34, 3.5, 1);
    zig(s, -60, 18, 40, 1);
    zig(s, 150, 18, 38, 1);
    s.add(diamond(64, Y, 17));
    s.add(chevron(96, Y - 10, 1, 0.9), chevron(98, Y + 12, 0.85, 0.7));
    return s;
  })(),
  (() => {
    const s = new Svg(S);
    s.add(s.glow(64, Y, 30, C.orange, 0.35));
    s.add(circle(64, Y, 28, 'none', { sw: 2.5, stroke: C.orange, op: 0.6 }));
    rays(s, 26, 40, 2.5, 0.6);
    zig(s, 40, 22, 42, 0.6);
    s.add(diamond(64, Y, 8, C.gold, 1.5));
    s.add(chevron(104, Y - 12, 0.9, 0.5), chevron(106, Y + 13, 0.75, 0.35));
    return s;
  })(),
  (() => {
    const s = new Svg(S);
    s.add(circle(64, Y, 36, 'none', { sw: 1.5, stroke: C.orange, op: 0.25 }));
    for (const [x, y, r] of [[30, 44, 2], [100, 50, 1.6], [42, 92, 1.8], [92, 86, 1.4], [64, 26, 1.5]]) s.add(circle(x, y, r, C.gold, { op: 0.6 }));
    s.add(circle(64, Y, 3, C.white, { op: 0.6 }));
    return s;
  })(),
].map(String));

// Kiểm khớp spec, ghi file.
for (const [clip, c] of Object.entries(CLIPS)) {
  const list = frames[`${clip}_side`];
  if (!list || list.length !== c.frames) throw new Error(`${clip}_side: sinh ${list?.length ?? 0} khung, spec cần ${c.frames}`);
}
cleanDir(`sprites/${ATLAS}`);
let n = 0;
for (const [dir, list] of Object.entries(frames)) list.forEach((svg, i) => (writeArt(`sprites/${ATLAS}/${dir}/${nn(i)}.svg`, svg), n++));
writeArt(`spec/${ATLAS}.json`, JSON.stringify({ atlas: ATLAS, bundle: 'core', clips: CLIPS }, null, 2) + '\n');
console.log(`✓ ${ATLAS}: ${n} khung SVG → art/sprites/${ATLAS}/, spec → art/spec/${ATLAS}.json`);
