#!/usr/bin/env node
// Atlas hiệu ứng phép fx_magic (bundle core): đạn + trúng/nổ của Pháp sư, Khiên Sao · Nhập môn của Hộ vệ.
// Chạy: node art/src/fx_magic.mjs && npm run assets
//
// Quy ước khung (sprite 128, neo (64,112) = bóng dưới đất): đạn bay ở độ cao y ≈ 64, hướng sang phải
// (game lật/xoay theo hướng bay). Mỗi clip chỉ hướng "side". 1 ô = 64 px.
// Nguồn thiết kế:
//  - Design/02-nhan-vat/3-phap-su/mage-skills.dc.html — Cầu Sáng: cầu vàng ~0,4 ô, vệt 2 kim cương mờ dần; trúng: vòng xung kích
//    lục giác + 3 tia điện vàng. Tia Lửa: đốm lửa tròn cam lõi vàng, đuôi bọt lửa; nổ: bọt lửa tròn bật ra, tan thành khói vàng nhạt.
//  - Design/_kit/DECISIONS.md — quyền trượng: Cầu Sáng to/chậm (~0,6 ô) có đuôi tia; Cầu Sáng trúng = 3 tia điện vàng;
//    mảnh hiệu ứng Pháp sư = hình thoi; không máu, không khói đen.
//  - Design/02-nhan-vat/1-ho-ve/guardian-skills.dc.html — Khiên Sao · Nhập môn: khiên lục giác bán trong suốt phía trước,
//    mép có tia điện (màu Hộ vệ #2F6BFF / #2DE2FF).
import { C, Svg, bolt, circle, cleanDir, ellipse, g, line, nn, ngon, path, poly, polyline, star, writeArt } from './lib.mjs';

const ATLAS = 'fx_magic';
const CY = 64; // độ cao đạn
const GOLD = C.gold;
const GOLD_L = '#FFF6C8';
const FIRE = C.orange;

const CLIPS = {
  light_orb: { fps: 14, loop: true, facings: ['side'], frames: 4 },
  light_orb_big: { fps: 12, loop: true, facings: ['side'], frames: 4 },
  fire_bolt: { fps: 16, loop: true, facings: ['side'], frames: 4 },
  hit_magic: { fps: 24, loop: false, facings: ['side'], frames: 5 },
  fire_burst: { fps: 20, loop: false, facings: ['side'], frames: 6 },
  star_shield: { fps: 14, loop: true, facings: ['side'], frames: 6 },
};

const groundShadow = (s, rx = 10, op = 0.25) => s.add(ellipse(64, 112, rx, rx * 0.28, '#000', { op }));
const diamond = (x, y, rx, ry, fill, o = {}) => poly([[x, y - ry], [x + rx, y], [x, y + ry], [x - rx, y]], fill, o);

// ── Cầu Sáng (gậy): ~0,4 ô ≈ 26 px. Lõi trắng, cầu vàng, 2 kim cương mờ dần phía sau. ──
function lightOrb(i) {
  const s = new Svg(128);
  groundShadow(s, 9);
  const pulse = [0, 1, 2, 1][i];
  // Vệt 2 kim cương (đuôi), nhấp nháy lệch pha.
  s.add(s.glow(50, CY, 26, GOLD, 0.35, 12));
  s.add(diamond(40 + (i % 2), CY, 5, 4, GOLD, { sw: 1.5, op: 0.55 }));
  s.add(diamond(28 + (i % 2), CY, 3.5, 3, GOLD, { sw: 1.2, op: 0.3 }));
  s.add(s.glow(64, CY, 18 + pulse, GOLD, 0.8));
  s.add(circle(64, CY, 9 + pulse * 0.4, GOLD, { sw: 2.5 }));
  s.add(circle(64, CY, 5, GOLD_L));
  s.add(circle(62.5, CY - 1.5, 2.6, C.white));
  // Tia lấp lánh xoay.
  const a = i * 22;
  s.add(g(`rotate(${a} 64 ${CY})`, line(64, CY - 15, 64, CY - 19, C.white, 2), line(64, CY + 15, 64, CY + 19, C.white, 2), line(49, CY, 45, CY, GOLD_L, 2)));
  return s.toString();
}

// ── Cầu Sáng to (quyền trượng): ~0,6 ô ≈ 38 px, đuôi tia dài phía sau. ──
function lightOrbBig(i) {
  const s = new Svg(128);
  groundShadow(s, 13);
  const pulse = [0, 1, 2, 1][i];
  // Đuôi tia: 3 vệt sáng thuôn nhọn ra sau, dài/ngắn so le.
  const tail = (dy, len, w, op) =>
    path(`M68 ${CY + dy - w} L${68 - len} ${CY + dy} L68 ${CY + dy + w} Z`, GOLD, { sw: 0, op });
  s.add(s.glow(48, CY, 40, GOLD, 0.35, 16));
  s.add(tail(0, 58 + (i % 2) * 6, 9, 0.55), tail(-7, 40 + ((i + 1) % 2) * 6, 4, 0.5), tail(7, 42 + (i % 2) * 5, 4, 0.5));
  s.add(path(`M66 ${CY - 4} L${20 + (i % 2) * 4} ${CY} L66 ${CY + 4} Z`, C.white, { sw: 0, op: 0.8 }));
  s.add(diamond(30 - (i % 2) * 2, CY - 10, 3.5, 3, GOLD_L, { sw: 1.2, op: 0.7 }));
  s.add(diamond(24 + (i % 2) * 2, CY + 10, 3, 2.5, GOLD_L, { sw: 1.2, op: 0.5 }));
  s.add(s.glow(68, CY, 28 + pulse, GOLD, 0.85));
  s.add(circle(68, CY, 14 + pulse * 0.5, GOLD, { sw: 3 }));
  s.add(circle(68, CY, 9, GOLD_L));
  s.add(circle(65.5, CY - 3, 4, C.white));
  // Vòng quỹ đạo nghiêng quanh cầu (Pháp sư: quỹ đạo).
  s.add(ellipse(68, CY, 21, 7, 'none', { sw: 2, stroke: GOLD_L, dash: '6 4', op: 0.9 }).replace('/>', ` transform="rotate(${-20 + i * 12} 68 ${CY})"/>`));
  return s.toString();
}

// ── Tia Lửa: đốm lửa năng lượng cam–vàng, đuôi bọt lửa tròn (không khói). ──
function fireBolt(i) {
  const s = new Svg(128);
  groundShadow(s, 9);
  const flick = [0, 1, 0, -1][i];
  s.add(s.glow(52, CY, 30, FIRE, 0.4, 14));
  // Đuôi lửa: lưỡi lửa cam ngoài + vàng trong, rung theo khung.
  s.add(path(`M70 ${CY - 10} Q50 ${CY - 12 + flick * 2} 30 ${CY - 3 + flick} Q44 ${CY} 30 ${CY + 4 - flick} Q50 ${CY + 12 + flick * 2} 70 ${CY + 10} Z`, FIRE, { sw: 2.5 }));
  s.add(path(`M68 ${CY - 5} Q54 ${CY - 6 + flick} 42 ${CY - 1} Q52 ${CY} 42 ${CY + 2} Q54 ${CY + 6 - flick} 68 ${CY + 5} Z`, GOLD, { sw: 0 }));
  // Bọt lửa nhỏ phía sau.
  const bx = [24, 16][i % 2], by = [CY - 6, CY + 5][i % 2];
  s.add(circle(bx, by, 4, FIRE, { sw: 1.5 }), circle(bx, by, 1.8, GOLD));
  s.add(circle(12 + (i % 2) * 4, CY + (i % 2 ? -4 : 6), 2.5, GOLD, { sw: 1.2, op: 0.7 }));
  // Đầu đốm lửa.
  s.add(s.glow(70, CY, 18, GOLD, 0.8));
  s.add(circle(70, CY, 9.5, FIRE, { sw: 2.5 }));
  s.add(circle(71, CY - 1, 6, GOLD));
  s.add(circle(72, CY - 2, 2.6, GOLD_L));
  return s.toString();
}

// ── Cầu Sáng trúng: vòng xung kích lục giác + 3 tia điện vàng + chớp sao, 5 khung. ──
function hitMagic(i) {
  const s = new Svg(128);
  const cx = 64, cy = CY;
  const t = i / 4;
  const r = [8, 16, 23, 28, 31][i];
  const op = [1, 1, 0.85, 0.55, 0.25][i];
  s.add(s.glow(cx, cy, 20 + r, GOLD, 0.7 * op));
  if (i <= 1) s.add(circle(cx, cy, [12, 9][i], C.white, { op: 0.95 }));
  // Vòng lục giác.
  s.add(poly(ngon(cx, cy, r, 6, -90 + i * 6), 'none', { sw: [5, 4.5, 4, 3, 2][i], stroke: GOLD, op }));
  if (i >= 1) s.add(poly(ngon(cx, cy, r * 0.6, 6, -60 - i * 6), 'none', { sw: 2, stroke: GOLD_L, op: op * 0.8 }));
  // 3 tia điện vàng tỏa 120°.
  if (i <= 3) {
    const L = [18, 30, 36, 34][i];
    for (let k = 0; k < 3; k++) {
      const a = ((-80 + k * 120 + i * 8) * Math.PI) / 180;
      const x0 = cx + Math.cos(a) * 6, y0 = cy + Math.sin(a) * 6;
      const x1 = cx + Math.cos(a) * L, y1 = cy + Math.sin(a) * L;
      const pts = bolt(x0, y0, x1, y1, 4, 4, k + 1);
      s.add(polyline(pts, C.ink, 5.5, { op }), polyline(pts, GOLD, 3.5, { op }), polyline(pts, C.white, 1.3, { op }));
    }
  }
  // Chớp sao 4 cánh + mảnh thoi văng.
  if (i <= 2) s.add(poly(star(cx, cy, [14, 12, 8][i], [4, 3.5, 2.5][i], 4, -90 + i * 15), C.white, { sw: 1.5 }));
  if (i >= 1) {
    const d = 18 + t * 26;
    for (const [ang, sz] of [[-35, 1], [70, 0.8], [190, 0.9]]) {
      const a = (ang * Math.PI) / 180;
      s.add(diamond(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 3 * sz, 4.5 * sz, '#B266FF', { sw: 1.2, op }));
    }
  }
  return s.toString();
}

// ── Tia Lửa nổ: vùng nhỏ ~1,2 ô (≈ 77 px), vòng sáng cam + bọt lửa tròn bật ra rồi tan thành khói vàng nhạt, 6 khung. ──
function fireBurst(i) {
  const s = new Svg(128);
  const cx = 64, cy = 80;
  const R = [12, 24, 33, 38, 39, 39][i];
  const op = [1, 1, 1, 0.85, 0.55, 0.25][i];
  // Vòng vùng trên mặt đất (bán kính ~0,6 ô).
  s.add(ellipse(64, 108, [14, 28, 36, 38, 39, 39][i], [4, 8, 10, 11, 11, 11][i], FIRE, { op: 0.18 * op }));
  s.add(ellipse(64, 108, [14, 28, 36, 38, 39, 39][i], [4, 8, 10, 11, 11, 11][i], 'none', { sw: 3, stroke: FIRE, op: op * 0.9 }));
  // Quả cầu sáng cam–vàng, lõi trắng ở đầu, rồi phai thành khói vàng nhạt (không khói đen).
  s.add(s.glow(cx, cy, R + 14, i < 4 ? FIRE : GOLD_L, 0.75 * op));
  if (i <= 2) {
    s.add(circle(cx, cy, R * 0.75, FIRE, { sw: 3 }));
    s.add(circle(cx, cy - 1, R * 0.5, GOLD));
    s.add(circle(cx, cy - 2, R * 0.25, i === 0 ? C.white : GOLD_L));
  } else {
    // Khói vàng nhạt: các bọt tròn mờ.
    const k = i - 3;
    for (const [dx, dy, r] of [[-12, -6, 12], [10, -10, 11], [0, 6, 13], [-4, -18, 9]]) {
      s.add(circle(cx + dx * (1 + k * 0.25), cy + dy * (1 + k * 0.25) - k * 4, r * (1 - k * 0.15), '#FFE9A8', { op: [0.75, 0.5, 0.25][k] }));
    }
  }
  // Bọt lửa tròn bật ra mép vùng (8 bọt).
  if (i >= 1 && i <= 4) {
    const d = [0, 22, 32, 38, 40][i];
    const r = [0, 6, 5.5, 4.5, 3][i];
    for (let k = 0; k < 8; k++) {
      const a = ((k * 45 + 20) * Math.PI) / 180;
      const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.75;
      s.add(circle(x, y, r, FIRE, { sw: 1.5, op }), circle(x - r * 0.2, y - r * 0.2, r * 0.5, GOLD, { op }));
    }
  }
  if (i === 1) s.add(poly(star(cx, cy, 16, 4, 4, -45), C.white, { sw: 1.5 }));
  return s.toString();
}

// ── Khiên Sao · Nhập môn (Hộ vệ): khiên lục giác năng lượng đứng trước người, nhìn sang phải, sao ở giữa, tia điện mép. ──
function starShield(i) {
  const s = new Svg(128);
  const cx = 96, cy = 66, R = 34, sx = 0.42; // lục giác dựng đứng, nhìn nghiêng (thu hẹp ngang)
  const pulse = [0, 1, 2, 2, 1, 0][i];
  const hex = (r) => ngon(cx, cy, r, 6, -90).map(([x, y]) => [cx + (x - cx) * sx, y]);
  // Ánh sáng đổ dưới chân khiên.
  s.add(ellipse(cx, 108, 16, 4, C.cyan, { op: 0.35 }));
  s.add(s.glow(cx, cy, R + 12 + pulse, C.cyan, 0.45, R + 14));
  // Mặt khiên bán trong suốt + viền.
  s.add(poly(hex(R + pulse * 0.5), '#2F6BFF', { sw: 0, op: 0.38 }));
  s.add(poly(hex(R + pulse * 0.5), 'none', { sw: 5, stroke: C.ink, op: 0.6 }));
  s.add(poly(hex(R + pulse * 0.5), 'none', { sw: 3.5, stroke: C.cyan }));
  s.add(poly(hex(R * 0.66), 'none', { sw: 2, stroke: '#2F6BFF', op: 0.9 }));
  // Vệt phản quang chạy dọc mặt khiên.
  const hy = cy - R * 0.7 + i * (R * 1.4 / 5);
  s.add(line(cx - 6, hy, cx + 6, hy - 6, C.white, 2, { op: 0.7 }));
  // Sao ở giữa (thu hẹp theo phối cảnh).
  s.add(g(`translate(${cx},${cy}) scale(${sx + 0.1},1) translate(${-cx},${-cy})`, poly(star(cx, cy, 13 + pulse, 5.5, 5, -90), C.white, { sw: 2 }), poly(star(cx, cy, 7, 3, 5, -90), C.cyan, { sw: 0 })));
  // Tia điện chạy quanh mép: 2 đoạn đổi chỗ mỗi khung.
  const P = hex(R + pulse * 0.5);
  for (const k of [i % 6, (i + 3) % 6]) {
    const [x0, y0] = P[k], [x1, y1] = P[(k + 1) % 6];
    const pts = bolt(x0, y0, x1, y1, 4, 3, i + k);
    s.add(polyline(pts, C.white, 2.2), polyline(pts, C.cyan, 1, { op: 0.9 }));
  }
  // Hạt sáng lục giác nhỏ bay lên.
  const py = 100 - ((i * 9) % 54);
  s.add(poly(ngon(cx - 14, py, 3, 6), C.cyan, { sw: 1, op: 0.8 }), poly(ngon(cx + 13, py - 24 < 30 ? py + 30 : py - 24, 2.5, 6), C.white, { sw: 1, op: 0.7 }));
  return s.toString();
}

const GEN = { light_orb: lightOrb, light_orb_big: lightOrbBig, fire_bolt: fireBolt, hit_magic: hitMagic, fire_burst: fireBurst, star_shield: starShield };

cleanDir(`sprites/${ATLAS}`);
let n = 0;
for (const [clip, c] of Object.entries(CLIPS)) {
  for (let i = 0; i < c.frames; i++) {
    writeArt(`sprites/${ATLAS}/${clip}_side/${nn(i)}.svg`, GEN[clip](i));
    n++;
  }
}
writeArt(`spec/${ATLAS}.json`, JSON.stringify({ atlas: ATLAS, bundle: 'core', clips: CLIPS }, null, 2) + '\n');
console.log(`✓ ${ATLAS}: ${n} khung SVG → art/sprites/${ATLAS}/, spec → art/spec/${ATLAS}.json`);
