#!/usr/bin/env node
// Bệ Đổi Nghề (Làng) + bù nhìn Phòng Thử Chiêu (US-100, bản 1.0.0) → art/sprites/props_class/<clip>_side/NN.svg + art/spec/props_class.json
// Thiết kế: Docs/design/CLASS-CHANGE-100.md mục 3 (V, D1). Atlas sprite 128 (neo chân (64,112)), bundle core.
//   class_pad         — bệ tròn thép xanh đêm, vành neon lam, bóng người mặc giáp trong cột sáng; 6 khung lặp (vòng quét đi lên). Giảm chuyển động: đứng ở khung 00
//   class_pad_locked  — bệ khoá: tắt cột sáng, vành tối, ổ khoá nổi
//   train_dummy       — bù nhìn tập đứng yên: đế thép nặng, lốp cao su, bia trước ngực (khối máy, không mặt, không tay)
//   train_dummy_hit   — trúng đòn: 4 khung rung quanh chân đế, phát một lần
//   train_dummy_flash — trúng đòn khi giảm chuyển động: cùng dáng đứng yên, sáng lên
// Chạy: node art/src/props_class.mjs && npm run assets
import { C, Svg, circle, cleanDir, ellipse, g, line, mix, ngon, nn, path, poly, polyline, rect, writeArt } from './lib.mjs';

const ATLAS = 'props_class';
const X = 64;
const BLUE = '#3E8BFF', BLUE_L = '#A9D0FF', BLUE_D = '#1C4FA8';
const NIGHT = '#26304F', NIGHT_L = '#3A4870', NIGHT_D = '#1A2140';
const RUB = '#2B2F3D', RUB_L = '#5A627A';

const clips = {}, frames = {};
const clip = (name, n, fps, loop, draw) => {
  clips[name] = { fps, loop, facings: ['side'], frames: n };
  frames[name] = Array.from({ length: n }, (_, i) => {
    const s = new Svg(128);
    draw(s, i);
    return String(s);
  });
};

// ------------------------------------------------------------------ Bệ Đổi Nghề (128 × 112)
const CY = 92;
const ring = (rx, ry, cy = CY) => ngon(X, cy, rx, 12, -75, ry);
function padBase(s, on) {
  const rim = on ? BLUE : '#46527A';
  s.add(ellipse(X, 104, 62, 13, '#000', { op: 0.32 }));
  if (on) s.add(s.glow(X, CY + 4, 63, BLUE, 0.5, 24));
  // Thành bệ: hai tầng thép vát.
  const wall = (rx, ry, y0, h, fill, hi) => {
    const t = ring(rx, ry, y0);
    const left = Math.min(...t.map((p) => p[0]));
    const low = t.filter(([, y]) => y >= y0 - 0.01).sort((a, b) => b[0] - a[0]);
    s.add(poly([...low, ...[...low].reverse().map(([x, y]) => [x, y + h])], fill, { sw: 2.5 }));
    s.add(line(left + 1.5, low[low.length - 1][1] + 1.5, left + 1.5, low[low.length - 1][1] + h - 1.5, hi, 1.2));
    s.add(poly(t, fill, { sw: 2.5 }));
  };
  wall(61, 17, CY + 3, 6, NIGHT_D, C.steel);
  wall(54, 14.5, CY - 4, 6, NIGHT, C.steelL);
  // Mặt bệ + vành neon.
  s.add(poly(ring(54, 14.5, CY - 4), NIGHT_L, { sw: 2.5 }));
  s.add(poly(ring(46, 12, CY - 4), 'none', { sw: 5, stroke: C.ink }), poly(ring(46, 12, CY - 4), 'none', { sw: 2.8, stroke: rim }));
  s.add(poly(ring(36, 9, CY - 4), NIGHT, { sw: 1.5 }));
  if (on) s.add(s.glow(X, CY - 4, 34, BLUE_L, 0.75, 8.5));
  // Biển trước: hai mũi tên vòng = đổi.
  s.add(poly([[X - 17, CY + 7], [X + 17, CY + 7], [X + 13, CY + 20], [X - 13, CY + 20]], C.steel, { sw: 2.5 }), line(X - 14, CY + 9, X + 14, CY + 9, C.steelHi, 1.4));
  const ic = on ? C.white : C.steelL, y = CY + 14.2;
  s.add(polyline([[X - 8, y - 2], [X + 5, y - 2]], ic, 2), poly([[X + 4, y - 5], [X + 9.5, y - 2], [X + 4, y - 0.2]], ic, { sw: 0 }));
  s.add(polyline([[X + 8, y + 2.4], [X - 5, y + 2.4]], ic, 2), poly([[X - 4, y + 0.6], [X - 9.5, y + 2.4], [X - 4, y + 5.2]], ic, { sw: 0 }));
}
/** Hai trụ chiếu hai bên bệ: thép vát, đầu nghiêng vào trong. */
function pylons(s, on) {
  for (const k of [-1, 1]) {
    const p = (a) => a.map(([x, y]) => [X + k * x, y]);
    s.add(poly(p([[44, 92], [58, 92], [60, 72], [54, 56], [46, 62], [50, 74]]), k < 0 ? C.steelL : C.steel, { sw: 2.5 }));
    s.add(poly(p([[44, 92], [58, 92], [59, 82], [47, 82]]), NIGHT, { sw: 1.8 }));
    s.add(polyline(p([[53, 60], [55.5, 72], [55, 79]]), k < 0 ? C.steelHi : C.steelL, 1.4));
    if (on) s.add(s.glow(X + k * 47, 62, 10, BLUE, 0.8));
    s.add(poly(p([[46, 57], [52, 53], [53, 60], [46.5, 66]]), on ? BLUE_L : '#46527A', { sw: 2 }));
  }
}
/** Bóng người mặc giáp đứng vững (vai rộng, tay buông, chân dạng): không mặt, chỉ vạch kính sáng. */
function silhouette(s) {
  const half = [[0, 19], [4, 19], [8.5, 23], [9.5, 30], [6, 36], [3.5, 38], [11, 38], [16, 36], [23, 40], [24, 48], [21, 51], [24.5, 62], [22.5, 69], [17, 69], [14.5, 53], [11, 60], [14.5, 72], [18.5, 88], [6.5, 88], [4, 76], [0, 67]];
  const pts = [...half.map(([x, y]) => [X + x, y]), ...half.slice(1, -1).reverse().map(([x, y]) => [X - x, y])];
  s.add(poly(pts, 'none', { sw: 6, stroke: BLUE, op: 0.55 }), poly(pts, '#132352', { sw: 2.4, stroke: BLUE_L }));
  s.add(polyline([[X - 6, 27.5], [X, 29.5], [X + 6, 27.5]], C.white, 2.6));
  s.add(poly(ngon(X, 48, 4.2, 6), BLUE_L, { sw: 0 }), line(X - 9.5, 61, X + 9.5, 61, BLUE, 1.8));
  for (const k of [-1, 1]) s.add(polyline([[X + k * 13, 39.5], [X + k * 15, 50], [X + k * 21, 50.5]], BLUE, 1.6), line(X + k * 9.5, 76, X + k * 14.5, 75, BLUE, 1.6));
}
clip('class_pad', 6, 8, true, (s, i) => {
  padBase(s, true);
  const grad = s.vgrad([[0, BLUE, 0], [0.35, BLUE, 0.28], [1, BLUE_L, 0.78]]);
  s.add(poly([[X - 33, 6], [X + 33, 6], [X + 35, CY - 4], [X + 20, CY + 3], [X - 20, CY + 3], [X - 35, CY - 4]], grad, { sw: 0 }));
  for (const k of [-1, 1]) s.add(line(X + k * 33, 22, X + k * 35, CY - 5, BLUE_L, 1.4, { op: 0.6 }));
  silhouette(s);
  // Vòng quét đi từ mặt bệ lên đỉnh cột; mờ ở hai đầu để lặp không giật.
  const t = i / 6, y = 80 - t * 62, op = [0.35, 0.8, 1, 0.9, 0.6, 0.3][i];
  s.add(`<path d="M${X - 34} ${y} A34 7 0 0 0 ${X + 34} ${y}" fill="none" stroke="${C.white}" stroke-width="2.4" stroke-linecap="round" opacity="${op}"/>`);
  s.add(`<path d="M${X - 34} ${y} A34 7 0 0 1 ${X + 34} ${y}" fill="none" stroke="${BLUE}" stroke-width="1.6" opacity="${op * 0.6}"/>`);
  pylons(s, true);
});
clip('class_pad_locked', 1, 1, false, (s) => {
  padBase(s, false);
  pylons(s, false);
  s.add(ellipse(X, CY - 4, 17, 4, '#000', { op: 0.35 }));
  s.add(path(`M${X - 10} 56 V46 a10 10 0 0 1 20 0 V56`, 'none', { sw: 9 }), path(`M${X - 10} 56 V46 a10 10 0 0 1 20 0 V56`, 'none', { sw: 4.5, stroke: C.steelL }));
  s.add(poly([[X - 17, 54], [X + 17, 54], [X + 17, 74], [X + 12, 79], [X - 12, 79], [X - 17, 74]], C.gold, { sw: 3 }));
  s.add(poly([[X + 3, 55.5], [X + 15.5, 55.5], [X + 15.5, 73.5], [X + 11.5, 77.5], [X + 3, 77.5]], '#D99A1E', { sw: 0 }), line(X - 13, 57.5, X + 9, 57.5, '#FFF1B0', 1.8));
  s.add(poly(ngon(X, 64, 4, 6), C.ink, { sw: 0 }), rect(X - 1.7, 65, 3.4, 8, C.ink));
});

// ------------------------------------------------------------------ Bù nhìn tập (60 × 62)
function dummy(s, { rot = 0, dx = 0, lit = 0, spark = 0 } = {}) {
  const c = (hex) => (lit ? mix(hex, '#FFFFFF', lit) : hex);
  s.add(ellipse(X, 111, 31, 5, '#000', { op: 0.32 }));
  // Đế thép nặng, bắt bu lông.
  s.add(poly([[36, 105], [42, 98], [86, 98], [92, 105], [92, 110], [86, 114], [42, 114], [36, 110]], c(C.armor), { sw: 2.5 }));
  s.add(poly([[36, 105], [42, 98], [86, 98], [92, 105], [86, 108], [42, 108]], c(C.steel), { sw: 1.8 }), line(43, 100, 84, 100, c(C.steelL), 1.4));
  for (const x of [43, 85]) s.add(poly(ngon(x, 104, 2.6, 6, -90, 1.9), c(C.steelHi), { sw: 1.2 }));
  s.add(rect(57, 109.6, 14, 2.4, c(C.orange)));
  const b = [];
  // Lò xo + trục.
  b.push(rect(59, 92, 10, 11, c(C.steelL), { sw: 2 }), line(59, 96, 69, 94.5, C.ink, 1.6), line(59, 100, 69, 98.5, C.ink, 1.6));
  // Ba lốp cao su chồng nhau.
  for (const [y, w] of [[84, 25.5], [74.5, 27], [65, 25.5]]) {
    b.push(rect(X - w, y - 5, w * 2, 11, c(RUB), { sw: 2.4, rx: 5 }), rect(X - w + 3, y - 3.4, w * 2 - 6, 2.6, c(RUB_L), { rx: 1.3 }));
    for (const x of [-21, -17, 17, 21]) b.push(line(X + x, y + 0.8, X + x, y + 4, c(RUB_L), 1.8));
  }
  // Nắp thép + đèn báo (dẹt, không thành đầu).
  b.push(poly([[48, 60], [53, 54.5], [75, 54.5], [80, 60]], c(C.steel), { sw: 2.4 }), line(54.5, 56.5, 73.5, 56.5, c(C.steelHi), 1.3));
  // Bia bát giác.
  const oct = (r) => ngon(X, 75, r, 8, -67.5);
  b.push(poly(oct(14.5), c(C.steelHi), { sw: 2.6 }), poly(oct(10.8), c(C.orange), { sw: 0 }), poly(oct(7.2), c(C.steelHi), { sw: 0 }), poly(oct(3.8), c(C.orange), { sw: 0 }));
  b.push(polyline([[X - 11.6, 69.6], [X - 5.6, 63.6]], C.white, 1.5));
  s.add(g(`translate(${dx} 0) rotate(${rot} 64 102)`, ...b));
  if (spark) {
    const r0 = 17, r1 = 17 + spark;
    for (const a of [-150, -115, -65, -30, 20, 160]) {
      const q = (a * Math.PI) / 180;
      s.add(line(X + dx + r0 * Math.cos(q), 75 + r0 * Math.sin(q), X + dx + r1 * Math.cos(q), 75 + r1 * Math.sin(q), C.gold, 2.6));
    }
  }
}
clip('train_dummy', 1, 1, false, (s) => dummy(s));
clip('train_dummy_hit', 4, 16, false, (s, i) => dummy(s, [{ rot: 7, dx: 1, lit: 0.55, spark: 7 }, { rot: -5, dx: -1, lit: 0.15, spark: 10 }, { rot: 3 }, { rot: -1.5 }][i]));
clip('train_dummy_flash', 1, 1, false, (s) => dummy(s, { lit: 0.38 }));

cleanDir(`sprites/${ATLAS}`);
let n = 0;
for (const [name, list] of Object.entries(frames)) list.forEach((svg, i) => (writeArt(`sprites/${ATLAS}/${name}_side/${nn(i)}.svg`, svg), n++));
writeArt(`spec/${ATLAS}.json`, JSON.stringify({ atlas: ATLAS, bundle: 'lazy', clips }, null, 2) + '\n');
console.log(`✓ ${ATLAS}: ${n} khung`);
