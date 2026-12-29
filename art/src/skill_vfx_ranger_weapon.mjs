#!/usr/bin/env node
// Hiệu ứng riêng cho 30 chiêu Xạ thủ THEO VŨ KHÍ (K-251227-170, Dom DES-1): `<id>_gun`, `_crossbow`, `_beam_cannon` trong
// classKit.json khối weaponSkills, trước đây mượn clip chiêu gốc (arrow_pierce / vine / star / kit_ranger_gio_*).
// Atlas RIÊNG `fx_skills_ranger` (bundle core) → atlas fx_skills / fx_weapons giữ nguyên byte, không chia trang lại.
// Chạy: node art/src/skill_vfx_ranger_weapon.mjs && npm run assets
// Chuẩn màu / khung / thời lượng: Docs/design/SKILL-VFX.md §2–3 (PAL hệ Thực vật / Gió từ skill_vfx_lot1.mjs); bảng nối §5d.
// Tên clip = id chiêu; hậu tố `_hit` (trúng) / `_wrap` (quấn trên quái). Hình học như lô 1–2: vùng/đòn rơi quanh (64,64) r 54;
// đạn bay ở y 64 sang phải, bóng (64,112).
// Ngôn ngữ hình theo vũ khí (theo đạn Nỏ/Pháo của Heather ở fx_weapons.mjs):
//  - Súng: NHIỀU viên NHỎ, nhanh — hạt/viên tròn nhỏ, vạch tốc độ, vùng = nhiều chấm nhỏ dày.
//  - Nỏ: mũi NẶNG thân gỗ đầu rộng — bẫy/trói RỘNG, cọc nỏ cắm đất, dây dày.
//  - Pháo tia sáng: năng lượng CYAN lõi trắng — nổ lan vòng kép, LƯỚI ô năng lượng; màu hệ chỉ làm nhấn.
import { pathToFileURL } from 'node:url';
import { C, circle, cleanDir, ellipse, g, line, nn, path, poly, polyline, star, Svg, writeArt } from './lib.mjs';
import { PAL } from './skill_vfx_lot1.mjs';
import { addK398Ranger } from './skill_vfx_k398.mjs';

const ATLAS = 'fx_skills_ranger';
const CX = 64, CY = 64, GY = 112, ZR = 54;
const rad = (d) => (d * Math.PI) / 180;
const f1 = (n) => n.toFixed(1);
const [V0, V1, V2, V3] = PAL.thucvat;
const [G0, G1, G2, G3] = PAL.gio;
const CYN = C.cyan, ICE = '#DDFBFF', BLUE = '#2F6BFF';
const WOOD = C.wood, STEEL = C.steelL, STEEL_H = C.steelHi;

const shadow = (s, rx = 10, op = 0.25) => s.add(ellipse(64, GY, rx, rx * 0.28, '#000', { op }));
const flash = (s, x, y, r, col) => s.add(s.glow(x, y, r * 1.6, col, 0.8), poly(star(x, y, r, r * 0.22, 4, -90), C.white, { sw: 1.5 }));
const ring = (s, r, col, sw, op = 1, dash) => s.add(circle(CX, CY, r, 'none', { sw: sw + 2.5, stroke: C.ink, op: op * 0.5 }), circle(CX, CY, r, 'none', { sw, stroke: col, op, dash }));
const diamond = (x, y, rx, ry, fill, o = {}) => poly([[x, y - ry], [x + rx, y], [x, y + ry], [x - rx, y]], fill, o);
const leaf = (x, y, rot, fill, op = 1, k = 1) => g(`rotate(${f1(rot)} ${f1(x)} ${f1(y)})`, path(`M${f1(x - 5 * k)} ${f1(y)} Q${f1(x)} ${f1(y - 4 * k)} ${f1(x + 5 * k)} ${f1(y)} Q${f1(x)} ${f1(y + 4 * k)} ${f1(x - 5 * k)} ${f1(y)}Z`, fill, { sw: 1.4, op }));
const spike = (x, y, w, h, fill, dark, op = 1, lean = 0) => [
  poly([[x - w, y], [x + lean, y - h], [x + w, y]], fill, { sw: 2.2, op }),
  poly([[x, y], [x + lean, y - h], [x + w, y]], dark, { sw: 0, op: 0.6 * op }),
];
/** Đường cong xoắn (lốc) — trả mảng điểm. */
const spiral = (cx, cy, r0, r1, a0, turns, n = 18, squash = 1) => {
  const pp = [];
  for (let m = 0; m <= n; m++) { const t = m / n, a = a0 + t * turns * Math.PI * 2, r = r0 + (r1 - r0) * t; pp.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * squash]); }
  return pp;
};
const inked = (s, pp, col, sw, op = 1) => s.add(polyline(pp, C.ink, sw + 3, { op: op * 0.7 }), polyline(pp, col, sw, { op }));
const sqAt = (x, y, r, rot, fill, o = {}) => g(`translate(${f1(x)},${f1(y)}) rotate(${f1(rot)})`, poly([[-r, -r], [r, -r], [r, r], [-r, r]], fill, o));

// ======================================================================= DÁNG CHUNG
/** Viên súng nhỏ (hạt / giọt) mũi ở (x,y), dài L. kind 'seed' | 'wind'. */
function pellet(s, x, y, L, kind, i) {
  if (kind === 'seed') {
    s.add(poly([[x, y], [x - L * 0.45, y - L * 0.3], [x - L, y], [x - L * 0.45, y + L * 0.3]], V1, { sw: 2 }));
    s.add(poly([[x, y], [x - L * 0.45, y + L * 0.3], [x - L, y]], V2, { sw: 0, op: 0.8 }));
    s.add(circle(x - L * 0.38, y - L * 0.08, L * 0.1, V0));
  } else {
    s.add(path(`M${f1(x)} ${f1(y)} Q${f1(x - L * 0.5)} ${f1(y - L * 0.38)} ${f1(x - L)} ${f1(y)} Q${f1(x - L * 0.5)} ${f1(y + L * 0.38)} ${f1(x)} ${f1(y)}Z`, G1, { sw: 2 }));
    s.add(circle(x - L * 0.32, y - L * 0.06, L * 0.12, C.white));
    const t = [[x - L, y], [x - L - 6, y - 3 + (i % 2) * 6], [x - L - 13, y + 1]];
    s.add(polyline(t, G2, 1.6, { op: 0.8 }));
  }
}
/** Vạch tốc độ thẳng sau viên đạn. */
const speedLines = (s, x0, x1, ys, col, i) => { for (const [k, dy] of ys.entries()) s.add(line(x0 + ((i + k) % 2) * 5, CY + dy, x1, CY + dy, col, k ? 1.4 : 2, { op: k ? 0.5 : 0.75 })); };

/** Mũi nỏ nặng (giống crossbow_bolt của Heather) — đầu tuỳ hệ: 'leaf' xanh lá, 'wind' lưỡi gió, 'pod' quả nổ. */
function heavyBolt(s, tip, len, head, k = 1) {
  const Y = CY, hl = 16 * k, hw = 8 * k, sw = 3.4 * k, back = tip - hl - len;
  s.add(poly([[back, Y - sw], [tip - hl + 2, Y - sw], [tip - hl + 2, Y + sw], [back, Y + sw]], WOOD, { sw: 2.2 }));
  s.add(line(back + 3, Y - sw * 0.4, tip - hl - 1, Y - sw * 0.4, '#A07A5E', 1.4));
  s.add(poly([[back + len * 0.55, Y - sw - 1], [back + len * 0.55 + 4 * k, Y - sw - 1], [back + len * 0.55 + 4 * k, Y + sw + 1], [back + len * 0.55, Y + sw + 1]], STEEL, { sw: 1.6 }));
  if (head === 'leaf') {
    s.add(path(`M${f1(tip - hl - 2)} ${Y} Q${f1(tip - hl * 0.5)} ${f1(Y - hw * 1.2)} ${f1(tip)} ${Y} Q${f1(tip - hl * 0.5)} ${f1(Y + hw * 1.2)} ${f1(tip - hl - 2)} ${Y}Z`, V1, { sw: 2.4 }));
    s.add(line(tip - hl, Y, tip - 3, Y, V3, 1.4));
  } else if (head === 'wind') {
    s.add(poly([[tip - hl - 2, Y - hw], [tip - hl * 0.35, Y - hw * 0.55], [tip, Y], [tip - hl * 0.35, Y + hw * 0.55], [tip - hl - 2, Y + hw], [tip - hl + 4 * k, Y]], G1, { sw: 2.4 }));
    s.add(poly([[tip - hl + 4 * k, Y - 1.2], [tip - hl * 0.35, Y - hw * 0.3], [tip - 2, Y]], C.white, { sw: 0 }));
  } else {
    s.add(circle(tip - hl * 0.45, Y, hw * 1.05, V2, { sw: 2.4 }));
    for (let m = 0; m < 4; m++) { const a = rad(m * 90 + 45); s.add(line(tip - hl * 0.45, Y, tip - hl * 0.45 + Math.cos(a) * hw, Y + Math.sin(a) * hw, V3, 1.4)); }
    s.add(circle(tip - hl * 0.3, Y - hw * 0.35, hw * 0.32, V0));
    s.add(poly([[tip - hl * 0.45 + hw * 0.8, Y - 3], [tip + 2, Y], [tip - hl * 0.45 + hw * 0.8, Y + 3]], STEEL_H, { sw: 1.6 }));
  }
  const fin = head === 'wind' ? G2 : V2;
  s.add(poly([[back + 2, Y - sw], [back + 12 * k, Y - sw], [back + 9 * k, Y - sw - 7 * k], [back - 3, Y - sw - 7 * k]], fin, { sw: 1.8 }));
  s.add(poly([[back + 2, Y + sw], [back + 12 * k, Y + sw], [back + 9 * k, Y + sw + 7 * k], [back - 3, Y + sw + 7 * k]], fin, { sw: 1.8 }));
}
/** Cọc nỏ cắm đất, nhìn chéo từ trên: chân (x,y), cao h, nghiêng lean. */
function stake(s, x, y, h, lean, op = 1) {
  s.add(ellipse(x, y + 1, 5, 2, '#000', { op: 0.25 * op }));
  s.add(poly([[x - 2.6, y], [x + lean - 2.6, y - h], [x + lean + 2.6, y - h], [x + 2.6, y]], WOOD, { sw: 1.8, op }));
  s.add(poly([[x + lean - 5, y - h], [x + lean + 5, y - h], [x + lean + 3, y - h - 6], [x + lean - 3, y - h - 6]], V2, { sw: 1.6, op }));
  s.add(line(x - 2.6, y - 3, x + 2.6, y - 3, STEEL_H, 1.6, { op }));
}
/** Đạn pháo cyan (giống cannon_shot) cỡ R, nhấn màu hệ `acc`, lõi kiểu `core`. */
function cannonOrb(s, X, R, i, acc, core) {
  const pulse = [0, 1, 2, 1][i];
  s.add(s.glow(X - 6, CY, R * 2.8 + pulse * 2, CYN, 0.5, R * 1.9));
  s.add(poly([[X - R + 2, CY - R * 0.65], [X - R - 44 + pulse * 2, CY], [X - R + 2, CY + R * 0.65]], CYN, { sw: 0, op: 0.45 }));
  s.add(poly([[X - R + 2, CY - R * 0.3], [X - R - 28 + pulse * 2, CY], [X - R + 2, CY + R * 0.3]], ICE, { sw: 0, op: 0.8 }));
  for (const [dx, dy] of [[-30, -9], [-40, 7], [-24, 11]]) s.add(diamond(X + dx - i * 3, CY + dy, 2.2, 2.2, acc, { sw: 0, op: 0.8 }));
  s.add(circle(X, CY, R + 2, CYN, { sw: 3, stroke: C.ink }));
  s.add(circle(X + 1, CY, R - 4 + pulse * 0.8, ICE));
  if (core === 'leaf') s.add(leaf(X + 1, CY, -20 + i * 8, V1, 1, R * 0.16));
  else if (core === 'wind') { const pp = spiral(X + 1, CY, 1, R - 5, i * 1.2, 1.2, 14); s.add(polyline(pp, G3, 2)); }
  else s.add(circle(X + 3, CY - 1, R - 9 + pulse * 0.6, C.white));
  s.add(g(`translate(${X},${CY}) rotate(${i * 45})`, ellipse(0, 0, R + 8, (R + 8) * 0.38, 'none', { sw: 2.4, stroke: acc, op: 0.9 })));
}

/** Trúng chung: tâm (64,64), bán kính tối đa rMax, n khung. kind: 'seed' | 'wind' | 'pierce' | 'cannon' | 'pod'. */
function hit(P, i, n, rMax, kind, acc) {
  const [p0, p1, p2, p3] = P;
  const s = new Svg(128);
  const u = (i + 1) / n;
  const r = rMax * (0.3 + 0.7 * u);
  const op = u > 0.6 ? 1 - ((u - 0.6) / 0.4) * 0.8 : 1;
  const main = kind === 'cannon' ? CYN : p2;
  s.add(s.glow(CX, CY, r + 12, main, 0.55 * op));
  if (kind === 'cannon' || kind === 'pod') {
    if (i >= 1) s.add(ellipse(CX, 108, r, r * 0.26, 'none', { sw: 2.5, stroke: main, op: op * 0.6 }));
    s.add(circle(CX, CY, r, kind === 'cannon' ? CYN : p3, { op: 0.16 * op }));
    ring(s, r, kind === 'cannon' ? CYN : p1, 3, op);
    if (i >= 2) ring(s, r * 0.62, kind === 'cannon' ? ICE : p0, 1.6, op * 0.8);
  } else {
    ring(s, r, p1, 2, op);
  }
  const N = kind === 'seed' ? (rMax > 40 ? 16 : 10) : kind === 'pierce' ? 6 : 8;
  const ds = kind === 'seed' ? Math.sqrt(rMax / 24) * 2.2 : 2.2;
  for (let k = 0; k < N; k++) {
    const a = rad(k * (360 / N) + 14 + u * 20), L = r * (k % 2 ? 0.7 : 0.95);
    const x = CX + Math.cos(a) * L, y = CY + Math.sin(a) * L;
    if (kind === 'seed') s.add(diamond(x, y, ds, ds * 1.3, k % 2 ? p1 : p0, { sw: 1.2, op }));
    else if (kind === 'wind') { const pp = spiral(CX, CY, r * 0.4, L, a, 0.12, 6); inked(s, pp, k % 2 ? p0 : p1, 2, op); }
    else if (kind === 'pierce') s.add(sqAt(x, y, 2.6, a * 57 + 45, k % 2 ? STEEL : p1, { sw: 1.2, op }));
    else if (kind === 'pod') s.add(leaf(x, y, (a * 180) / Math.PI, k % 2 ? p1 : p2, op, 1.6));
    else {
      const xm = CX + Math.cos(a + 0.18) * L * 0.55, ym = CY + Math.sin(a + 0.18) * L * 0.55;
      s.add(polyline([[CX + Math.cos(a) * 8, CY + Math.sin(a) * 8], [xm, ym], [x, y]], C.white, 2, { op }));
      if (i >= 2) s.add(sqAt(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 2.6, k * 30 + i * 30, k % 2 ? ICE : acc, { sw: 1.2, stroke: BLUE, op }));
    }
  }
  if (kind === 'pierce') {
    // vệt xuyên ra phía sau quái (phải), như crossbow_hit
    const tx = 72 + u * 46;
    s.add(poly([[56, CY - 2], [tx - 10, CY - 5], [tx, CY], [tx - 10, CY + 5], [56, CY + 2]], acc, { sw: 2, op }));
    s.add(line(58, CY, tx - 6, CY, C.white, 1.6, { op }));
  }
  if (i <= 1) flash(s, CX, CY, kind === 'cannon' || kind === 'pod' ? 16 : 10, kind === 'cannon' ? CYN : p1);
  return s.toString();
}

// ======================================================================= SÚNG (gun) — nhiều viên nhỏ, nhanh
// Hạt Xuyên (thucvat_10_gun): 2 hạt xanh nhọn bay song song, vạch tốc độ trắng.
function gunSeed2(i) {
  const s = new Svg(128);
  shadow(s, 8, 0.2);
  s.add(s.glow(84, CY, 18, V1, 0.3));
  speedLines(s, 30, 70, [-7, 7, 0], C.white, i);
  pellet(s, 96 + (i % 2) * 2, CY - 7, 18, 'seed', i);
  pellet(s, 90 - (i % 2) * 2, CY + 7, 18, 'seed', i);
  return s.toString();
}
const gunSeed2Hit = (i) => hit(PAL.thucvat, i, 5, 24, 'seed');
// Giọt Gió (gio_10_gun): 2 giọt gió trắng-ngọc, đuôi gió xoắn ngắn.
function gunGust2(i) {
  const s = new Svg(128);
  shadow(s, 8, 0.2);
  s.add(s.glow(84, CY, 18, G2, 0.35));
  pellet(s, 98, CY - 6 + (i % 2), 17, 'wind', i);
  pellet(s, 88, CY + 7 - (i % 2), 17, 'wind', i + 1);
  for (let k = 0; k < 3; k++) s.add(line(32 + k * 8 + (i % 2) * 4, CY - 10 + k * 10, 54 + k * 6, CY - 10 + k * 10, G1, 1.4, { op: 0.6 }));
  return s.toString();
}
const gunGust2Hit = (i) => hit(PAL.gio, i, 5, 24, 'wind');
// Lưới Hạt (thucvat_20_gun, vùng giữ): hạt bắn rải kín vòng rồi nảy tua dây mảnh nối nhau thành lưới chấm.
function gunSeedNet(i) {
  const s = new Svg(128);
  const u = Math.min(1, (i + 1) / 6);
  s.add(circle(CX, CY, ZR, V3, { op: 0.12 * u }));
  const pts = [];
  for (let ring_ = 0; ring_ < 3; ring_++) {
    const n = [1, 7, 12][ring_], r = [0, 26, 48][ring_];
    for (let k = 0; k < n; k++) { const a = rad(k * (360 / n) + ring_ * 13); pts.push([CX + Math.cos(a) * r, CY + Math.sin(a) * r * 0.92]); }
  }
  const shown = Math.ceil(pts.length * Math.min(1, (i + 1) / 4));
  if (i >= 3) {
    const op = Math.min(1, (i - 2) / 3);
    for (let a = 0; a < pts.length; a++) for (let b = a + 1; b < pts.length; b++) {
      const d = Math.hypot(pts[a][0] - pts[b][0], pts[a][1] - pts[b][1]);
      if (d < 27) s.add(line(pts[a][0], pts[a][1], pts[b][0], pts[b][1], V2, 1.6, { op: op * 0.9 }));
    }
  }
  for (let k = 0; k < shown; k++) {
    const [x, y] = pts[k];
    s.add(circle(x, y, 3.4, V1, { sw: 1.4 }), circle(x - 1, y - 1, 1.2, V0));
    if (i >= 4 && k % 3 === 0) s.add(leaf(x + 4, y - 4, -30 + k * 20, V1, 1, 0.8));
  }
  ring(s, ZR, V2, 1.6, 0.55, '3 4');
  if (i <= 1) flash(s, CX, CY, 10, V1);
  return s.toString();
}
// Viên Gió Chùm (gio_20_gun, 1 trong 5 viên): viên gió mảnh có vòng gió nhỏ quanh, rất ngắn.
function gunGustDart(i) {
  const s = new Svg(128);
  shadow(s, 7, 0.2);
  s.add(s.glow(86, CY, 14, G1, 0.4));
  pellet(s, 98, CY, 20, 'wind', i);
  s.add(g(`translate(86,${CY}) rotate(${i * 40})`, ellipse(0, 0, 12, 5, 'none', { sw: 1.6, stroke: G2, op: 0.9 })));
  speedLines(s, 40, 66, [0, -5, 5], G1, i);
  return s.toString();
}
const gunGustDartHit = (i) => hit(PAL.gio, i, 5, 18, 'wind');
// Trói Chớp (thucvat_30_gun, vùng): 6 hạt bắn vào tâm, nảy dây mảnh quấn nhanh (vòng nhỏ r ~40).
function gunSnare(i) {
  const s = new Svg(128);
  const u = Math.min(1, (i + 1) / 5), R = 40 - u * 18;
  s.add(circle(CX, CY, 40, V3, { op: 0.1 }), circle(CX, CY, 40, 'none', { sw: 1.6, stroke: V2, op: 0.5, dash: '2 4' }));
  if (i < 3) for (let k = 0; k < 6; k++) { const a = rad(k * 60 + 15), d = 52 - i * 14; s.add(diamond(CX + Math.cos(a) * d, CY + Math.sin(a) * d, 2.6, 2.6, V1, { sw: 1.2 })); }
  if (i >= 2) for (let k = 0; k < 4; k++) inked(s, spiral(CX, CY, R + 6, R, rad(k * 90), 0.7, 14, 0.9), k % 2 ? V1 : V2, 2.2);
  if (i >= 3) for (let k = 0; k < 6; k++) { const a = rad(k * 60); s.add(circle(CX + Math.cos(a) * R, CY + Math.sin(a) * R * 0.9, 2.4, V0, { sw: 1 })); }
  if (i <= 1) flash(s, CX, CY, 9, V1);
  return s.toString();
}
// Quấn Mảnh (thucvat_30_gun_wrap, lặp): 4 vòng dây MẢNH quanh thân + hạt nhỏ (khác bản gốc: dây dày + lá to).
function gunSnareWrap(i) {
  const s = new Svg(128);
  const sw = Math.sin((i / 6) * Math.PI * 2);
  for (let k = 0; k < 4; k++) {
    const y = CY - 18 + k * 12, pp = [];
    for (let m = 0; m <= 16; m++) { const a = rad(m * 22.5); pp.push([CX + Math.cos(a) * (16 + sw * 1.5), y + Math.sin(a) * 4.5 + (m / 16) * 5 * (k % 2 ? 1 : -1)]); }
    inked(s, pp, k % 2 ? V1 : V2, 2.2);
  }
  for (let k = 0; k < 5; k++) s.add(diamond(CX - 18 + k * 9, CY - 24 + ((k + i) % 3) * 22, 2, 2, V0, { sw: 1 }));
  return s.toString();
}
// Lốc Nhỏ (gio_30_gun, vùng giữ): 3 lốc mini chạy vòng trong vùng, bụi gió chấm.
function gunMiniCyclones(i) {
  const s = new Svg(128);
  const u = Math.min(1, (i + 1) / 5);
  s.add(circle(CX, CY, ZR, G3, { op: 0.1 * u }));
  ring(s, ZR, G2, 1.6, 0.5, '4 4');
  for (let k = 0; k < 3; k++) {
    const a = rad(k * 120 + i * 24), d = 28 * u, x = CX + Math.cos(a) * d, y = CY + Math.sin(a) * d * 0.9;
    const h = 24 * u + 4;
    for (let m = 0; m < 4; m++) {
      const yy = y + 8 - m * (h / 4), w = 4 + m * 3;
      s.add(ellipse(x + Math.sin(i + m) * 1.5, yy, w, w * 0.35, 'none', { sw: 3.4, stroke: C.ink, op: 0.45 }), ellipse(x + Math.sin(i + m) * 1.5, yy, w, w * 0.35, 'none', { sw: 1.8, stroke: m % 2 ? G1 : C.white }));
    }
  }
  for (let k = 0; k < 8; k++) { const a = rad(k * 45 + i * 30), r = 18 + (k % 3) * 12; s.add(circle(CX + Math.cos(a) * r, CY + Math.sin(a) * r, 1.6, G1, { op: 0.8 })); }
  if (i <= 1) flash(s, CX, CY, 9, G1);
  return s.toString();
}
// Hạt Nổ (thucvat_40_gun): quả hạt nhỏ có vỏ sọc, đuôi tia; trúng = vỡ vỏ, hạt văng kín vòng.
function gunPod(i) {
  const s = new Svg(128);
  shadow(s, 9, 0.22);
  s.add(s.glow(84, CY, 20, V1, 0.35));
  speedLines(s, 30, 70, [0, -6, 6], C.white, i);
  s.add(circle(84, CY, 10, V2, { sw: 2.4 }));
  for (let m = 0; m < 3; m++) { const a = rad(m * 60 + i * 30); s.add(line(84 - Math.cos(a) * 9, CY - Math.sin(a) * 9, 84 + Math.cos(a) * 9, CY + Math.sin(a) * 9, V3, 1.4)); }
  s.add(circle(81, CY - 3, 3, V0), poly(star(95, CY, 4 + (i % 2) * 2, 1.2, 4, 0), C.white, { sw: 0 }));
  return s.toString();
}
function gunPodHit(i) {
  const svg = hit(PAL.thucvat, i, 6, ZR, 'seed');
  return svg;
}
// Mưa Đạn Dày (gio_40_gun, mỗi đợt): 9 viên nhỏ cắm chéo xuống vùng, mỗi viên một chớp nhỏ.
function gunPelletRain(i) {
  const s = new Svg(128);
  const u = (i + 1) / 7;
  const spots = [[-30, -18], [-8, -30], [18, -22], [34, 0], [-36, 10], [-12, 4], [12, 14], [-20, 30], [24, 30]];
  s.add(circle(CX, CY, ZR, G3, { op: 0.1 }));
  ring(s, ZR, G2, 1.6, 0.6 * (1 - u * 0.5), '3 3');
  for (const [k, [dx, dy]] of spots.entries()) {
    const t = Math.min(1, Math.max(0, u * 2.2 - (k % 4) * 0.25));
    const x = CX + dx, y = CY + dy;
    if (t < 1) {
      const yy = y - 40 * (1 - t), xx = x - 18 * (1 - t);
      s.add(line(xx - 8, yy - 14, xx, yy, G1, 1.6, { op: 0.8 }));
      s.add(circle(xx, yy, 2.6, C.white, { sw: 1.2 }));
    } else {
      const op = Math.max(0, 1 - (u - 0.5) * 1.6);
      s.add(ellipse(x, y, 6, 2.4, 'none', { sw: 1.8, stroke: G1, op }), poly(star(x, y, 4, 1, 4, -90), C.white, { sw: 0, op }));
    }
  }
  return s.toString();
}
// Gai Dày (thucvat_50_gun, vùng giữ): ~26 gai NHỎ mọc dày khắp vòng, mọc từ ngoài vào.
function gunThornCarpet(i) {
  const s = new Svg(128);
  const u = Math.min(1, (i + 1) / 6);
  s.add(circle(CX, CY, ZR, V3, { op: 0.14 * u }));
  ring(s, ZR, V2, 1.6, 0.55, '3 4');
  const list = [];
  for (let ring_ = 0; ring_ < 3; ring_++) {
    const n = [14, 9, 4][ring_], r = [44, 28, 11][ring_];
    for (let k = 0; k < n; k++) { const a = rad(k * (360 / n) + ring_ * 17); list.push([CX + Math.cos(a) * r, CY + 6 + Math.sin(a) * r * 0.8, ring_]); }
  }
  list.sort((a, b) => a[1] - b[1]);
  for (const [x, y, rg] of list) {
    const t = Math.min(1, Math.max(0, u * 1.6 - rg * 0.25));
    if (t <= 0) continue;
    s.add(...spike(x, y, 3.6, 12 * t, V1, V2, 0.95, (x - CX) * 0.04), circle(x + (x - CX) * 0.04, y - 12 * t, 1.2, V0));
  }
  if (i <= 1) flash(s, CX, CY, 9, V1);
  return s.toString();
}
// Xả Sáu Đợt (gio_50_gun, mỗi đợt): 3 hàng viên gió quét chéo + vòng gió xoay.
function gunGustSweep(i) {
  const s = new Svg(128);
  const u = (i + 1) / 7, op = u > 0.7 ? 1 - (u - 0.7) / 0.3 * 0.8 : 1;
  s.add(circle(CX, CY, ZR, G3, { op: 0.1 * op }));
  inked(s, spiral(CX, CY, ZR * 0.5, ZR * 0.95, u * 3, 0.8, 18), G1, 2, op * 0.9);
  for (let row = 0; row < 3; row++) {
    const off = (u * 80 - 30) - row * 14;
    for (let k = 0; k < 5; k++) {
      const x = CX - 44 + k * 22 + off * 0.6, y = CY - 30 + row * 26 + off * 0.3;
      if (Math.hypot(x - CX, y - CY) > ZR - 2) continue;
      s.add(line(x - 10, y - 5, x, y, G1, 1.4, { op: op * 0.7 }), circle(x, y, 2.6, C.white, { sw: 1.2, op }));
    }
  }
  if (i <= 1) flash(s, CX, CY, 11, G1);
  return s.toString();
}

// ======================================================================= NỎ (crossbow) — mũi nặng, bẫy/trói rộng
// Nỏ Lá Xuyên (thucvat_10_crossbow): mũi nỏ đầu lá xanh, dây leo quấn thân, vạch tốc độ.
function xbLeafBolt(i) {
  const s = new Svg(128);
  shadow(s, 12, 0.24);
  s.add(s.glow(78, CY, 22, V1, 0.3));
  speedLines(s, 10 + (i % 2) * 6, 46, [0, -8, 8], C.white, i);
  heavyBolt(s, 104, 32, 'leaf');
  inked(s, spiral(70, CY, 6, 6, i * 1.5, 1.5, 16, 0.9).map(([x, y], m) => [x - 16 + m * 1.6, y]), V1, 1.8);
  return s.toString();
}
const xbLeafBoltHit = (i) => hit(PAL.thucvat, i, 5, 30, 'pierce', V1);
// Nỏ Gió (gio_10_crossbow): mũi lưỡi gió trắng, 2 vòng gió xoắn quanh thân.
function xbWindBolt(i) {
  const s = new Svg(128);
  shadow(s, 12, 0.24);
  s.add(s.glow(78, CY, 22, G2, 0.35));
  for (let k = 0; k < 2; k++) s.add(g(`translate(${62 - k * 16},${CY}) rotate(${i * 45 + k * 90})`, ellipse(0, 0, 7, 12, 'none', { sw: 2, stroke: k ? G2 : G1, op: 0.9 })));
  heavyBolt(s, 104, 32, 'wind');
  speedLines(s, 10, 40, [0, -6, 6], G1, i);
  return s.toString();
}
const xbWindBoltHit = (i) => hit(PAL.gio, i, 5, 30, 'pierce', G1);
// Bẫy Cọc Rộng (thucvat_20_crossbow, vùng giữ): 5 cọc nỏ cắm quanh mép, dây leo dày căng giữa cọc + chéo qua tâm.
function xbStakeTrap(i) {
  const s = new Svg(128);
  const u = Math.min(1, (i + 1) / 5);
  s.add(circle(CX, CY, ZR, V3, { op: 0.13 * u }));
  const pos = [0, 1, 2, 3, 4].map((k) => { const a = rad(k * 72 - 90); return [CX + Math.cos(a) * 46, CY + 8 + Math.sin(a) * 40]; });
  const shown = Math.min(5, i + 1);
  if (i >= 4) {
    const op = Math.min(1, (i - 3) / 3);
    for (let k = 0; k < 5; k++) {
      const [a, b] = [pos[k], pos[(k + 1) % 5]], [c] = [pos[(k + 2) % 5]];
      inked(s, [[a[0], a[1] - 10], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 6], [b[0], b[1] - 10]], V2, 3.2, op);
      inked(s, [[a[0], a[1] - 10], [c[0], c[1] - 10]], V1, 1.8, op * 0.8);
    }
  }
  for (let k = 0; k < shown; k++) {
    const [x, y] = pos[k];
    const drop = k === shown - 1 && i < 5 ? 1 : 0;
    stake(s, x, y, 20, 0);
    if (drop) s.add(poly(star(x, y - 2, 7, 1.6, 4, -90), C.white, { sw: 1 }));
  }
  if (i <= 1) flash(s, CX, CY, 11, V1);
  ring(s, ZR, V2, 1.6, 0.5, '6 4');
  return s.toString();
}
// Nỏ Đôi Gió (gio_20_crossbow, 1 trong 2 mũi): mũi gió nặng, cánh đuôi kép, lốc vạch.
function xbTwinBolt(i) {
  const s = new Svg(128);
  shadow(s, 12, 0.24);
  s.add(s.glow(78, CY, 20, G1, 0.35));
  heavyBolt(s, 104, 28, 'wind', 0.95);
  for (let k = 0; k < 2; k++) inked(s, [[50 - k * 12, CY - 12 + k * 24], [34 - k * 12 - (i % 2) * 4, CY - 6 + k * 12], [18 - k * 10, CY - 12 + k * 24]], G1, 2);
  return s.toString();
}
const xbTwinBoltHit = (i) => hit(PAL.gio, i, 5, 36, 'pierce', G1);
// Trói Cọc (thucvat_30_crossbow, vùng): mũi nỏ cắm tâm, 6 dây DÀY bung tới mép rồi cuộn vào (vòng rộng).
function xbRootStake(i) {
  const s = new Svg(128);
  const u = Math.min(1, (i + 1) / 4), back = i >= 4 ? (i - 3) / 4 : 0;
  s.add(circle(CX, CY, ZR, V3, { op: 0.12 }), circle(CX, CY, ZR, 'none', { sw: 2, stroke: V2, op: 0.55, dash: '6 5' }));
  for (let k = 0; k < 6; k++) {
    const a = rad(k * 60 + 20), L = (ZR - 4) * u * (1 - back * 0.45);
    const pp = [];
    for (let m = 0; m <= 10; m++) { const t = m / 10, aa = a + Math.sin(t * 3) * 0.25 + back * t * 1.2; pp.push([CX + Math.cos(aa) * L * t, CY + Math.sin(aa) * L * t * 0.9]); }
    inked(s, pp, k % 2 ? V1 : V2, 4.2);
    const e = pp[pp.length - 1];
    s.add(leaf(e[0], e[1], k * 60 + 20, V1, 1, 1.3));
  }
  stake(s, CX, CY + 6, 24, 4);
  if (i <= 1) flash(s, CX, CY, 13, V1);
  return s.toString();
}
// Quấn Cọc (thucvat_30_crossbow_wrap, lặp): 3 dây dày + kẹp thép ngang thân.
function xbRootWrap(i) {
  const s = new Svg(128);
  const sw = Math.sin((i / 6) * Math.PI * 2);
  for (let k = 0; k < 3; k++) {
    const y = CY - 14 + k * 14, pp = [];
    for (let m = 0; m <= 16; m++) { const a = rad(m * 22.5); pp.push([CX + Math.cos(a) * (21 + sw * 1.5), y + Math.sin(a) * 6.5 + (m / 16) * 6 * (k % 2 ? 1 : -1)]); }
    inked(s, pp, k === 1 ? V1 : V2, 5.2);
  }
  s.add(poly([[CX - 25, CY - 3], [CX + 25, CY - 3], [CX + 25, CY + 3], [CX - 25, CY + 3]], STEEL, { sw: 2 }));
  s.add(circle(CX - 25, CY, 4, STEEL_H, { sw: 1.6 }), circle(CX + 25, CY, 4, STEEL_H, { sw: 1.6 }));
  s.add(leaf(CX + 24, CY - 18 + sw * 2, 30, V1, 1, 1.5), leaf(CX - 24, CY + 16 - sw * 2, -150, V1, 1, 1.5));
  return s.toString();
}
// Lốc Lớn Cọc (gio_30_crossbow, vùng giữ): một lốc phễu TO neo bởi mũi nỏ cắm tâm, 3 tay xoắn dày quét hết vòng.
function xbBigTornado(i) {
  const s = new Svg(128);
  const u = Math.min(1, (i + 1) / 5);
  s.add(circle(CX, CY, ZR, G3, { op: 0.12 * u }));
  for (let k = 0; k < 3; k++) inked(s, spiral(CX, CY, 8, ZR * u, rad(k * 120) + i * 0.6, 0.6, 18, 0.92), k ? G1 : C.white, 3.4);
  for (let m = 0; m < 5; m++) {
    const yy = CY + 10 - m * 9 * u, w = (8 + m * 6) * u;
    s.add(ellipse(CX + Math.sin(i * 0.9 + m) * 2, yy, w, w * 0.3, 'none', { sw: 4, stroke: C.ink, op: 0.4 }), ellipse(CX + Math.sin(i * 0.9 + m) * 2, yy, w, w * 0.3, 'none', { sw: 2.2, stroke: m % 2 ? G1 : G0 }));
  }
  stake(s, CX, CY + 14, 16, 0);
  ring(s, ZR, G2, 1.8, 0.55, '6 4');
  if (i <= 1) flash(s, CX, CY, 12, G1);
  return s.toString();
}
// Nỏ Hạt Nổ (thucvat_40_crossbow): mũi nỏ buộc quả hạt nổ ở đầu; trúng = nổ lớn lá văng + cọc ở tâm.
function xbPodBolt(i) {
  const s = new Svg(128);
  shadow(s, 12, 0.24);
  s.add(s.glow(84, CY, 24, V1, 0.35));
  speedLines(s, 10 + (i % 2) * 5, 44, [0, -8, 8], C.white, i);
  heavyBolt(s, 106, 28, 'pod', 1.05);
  return s.toString();
}
function xbPodBoltHit(i) {
  const s = hit(PAL.thucvat, i, 6, ZR, 'pod');
  if (i < 2) return s;
  const t = new Svg(128);
  stake(t, CX, CY + 10, 18, 3, i >= 5 ? 0.5 : 1);
  return s.replace('</svg>', t.toString().replace(/^<svg[^>]*>/, '').replace('</svg>\n', '') + '</svg>');
}
// Mưa Nỏ Rộng (gio_40_crossbow, mỗi đợt): 3 mũi nỏ nặng cắm chéo xuống rộng, đất nứt + vòng gió.
function xbBoltRain(i) {
  const s = new Svg(128);
  const u = (i + 1) / 7;
  s.add(circle(CX, CY, ZR, G3, { op: 0.1 }));
  ring(s, ZR, G2, 1.6, 0.6 * (1 - u * 0.4), '6 4');
  for (const [k, [dx, dy]] of [[-26, -8], [22, -20], [6, 26]].entries()) {
    const t = Math.min(1, Math.max(0, u * 2 - k * 0.3));
    const x = CX + dx, y = CY + dy;
    if (t < 1) {
      const L = 30, xx = x - 20 * (1 - t), yy = y - 50 * (1 - t);
      s.add(line(xx - 14, yy - 30, xx, yy, C.ink, 7, { op: 0.6 }), line(xx - 14, yy - 30, xx, yy, WOOD, 4));
      s.add(poly([[xx, yy + 4], [xx - 6, yy - 6], [xx + 2, yy - 8]], G1, { sw: 1.6 }));
      s.add(line(xx - 30, yy - 50, xx - 16, yy - 32, G1, 1.4, { op: 0.6 }));
      void L;
    } else {
      const op = Math.max(0.3, 1 - (u - 0.6) * 1.5);
      s.add(ellipse(x, y + 2, 12, 4, 'none', { sw: 2.4, stroke: G1, op }));
      for (const a of [-20, 30, 160, 200]) s.add(line(x, y + 2, x + Math.cos(rad(a)) * 12, y + 2 + Math.sin(rad(a)) * 4, '#5E4230', 1.6, { op }));
      stake(s, x, y + 2, 14, -4, op + 0.2);
    }
  }
  return s.toString();
}
// Gai Rất Rộng (thucvat_50_crossbow, vùng giữ): 8 gai TO cao quanh mép + 1 cọc nỏ ở tâm, dây nối gai.
function xbGiantThorns(i) {
  const s = new Svg(128);
  const u = Math.min(1, (i + 1) / 6);
  s.add(circle(CX, CY, ZR, V3, { op: 0.15 * u }));
  ring(s, ZR, V2, 1.8, 0.55, '6 4');
  const list = [];
  for (let k = 0; k < 8; k++) { const a = rad(k * 45 + 22); list.push([CX + Math.cos(a) * 42, CY + 10 + Math.sin(a) * 34, k]); }
  list.sort((a, b) => a[1] - b[1]);
  if (i >= 4) inked(s, [...list.map(([x, y]) => [x, y - 8])].sort((a, b) => Math.atan2(a[1] - CY, a[0] - CX) - Math.atan2(b[1] - CY, b[0] - CX)).concat([]), V2, 2.4, 0.8);
  for (const [x, y, k] of list) {
    const t = Math.min(1, Math.max(0, u * 1.5 - (k % 3) * 0.2));
    if (t > 0) s.add(...spike(x, y, 7, 30 * t, V1, V3, 1, (x - CX) * 0.08));
  }
  stake(s, CX, CY + 10, 18, 0);
  if (i <= 1) flash(s, CX, CY, 12, V1);
  return s.toString();
}
// Bão Nỏ (gio_50_crossbow, mỗi đợt): xoáy bão rộng, 4 mũi nỏ xoay vòng rồi cắm vào tâm.
function xbBoltStorm(i) {
  const s = new Svg(128);
  const u = (i + 1) / 7, op = u > 0.75 ? 1 - (u - 0.75) / 0.25 * 0.7 : 1;
  s.add(circle(CX, CY, ZR, G3, { op: 0.12 * op }));
  for (let k = 0; k < 2; k++) inked(s, spiral(CX, CY, 10, ZR, rad(k * 180) + u * 4, 0.9, 20, 0.92), k ? G1 : G0, 3, op);
  for (let k = 0; k < 4; k++) {
    const a = rad(k * 90) + u * 3, d = ZR * 0.85 * (1 - Math.min(1, u * 1.2));
    const x = CX + Math.cos(a) * d, y = CY + Math.sin(a) * d * 0.92, dir = a + Math.PI / 2 + 0.6;
    if (d > 6) {
      s.add(line(x - Math.cos(dir) * 14, y - Math.sin(dir) * 14, x, y, C.ink, 6.5, { op: op * 0.6 }), line(x - Math.cos(dir) * 14, y - Math.sin(dir) * 14, x, y, WOOD, 3.6, { op }));
      s.add(poly([[x + Math.cos(dir) * 6, y + Math.sin(dir) * 6], [x - Math.sin(dir) * 4, y + Math.cos(dir) * 4], [x + Math.sin(dir) * 4, y - Math.cos(dir) * 4]], G1, { sw: 1.6, op }));
    }
  }
  if (u >= 0.85 || i === 6) stake(s, CX, CY + 6, 18, 0, op + 0.3);
  if (i <= 1) flash(s, CX, CY, 13, G1);
  return s.toString();
}

// ======================================================================= PHÁO TIA SÁNG (beam_cannon) — năng lượng cyan, nổ lan, lưới
// Pháo Lá Xuyên (thucvat_10_beam_cannon): cầu năng lượng cyan, lõi lá lime, vòng quay lime.
const bcLeafOrb = (i) => { const s = new Svg(128); shadow(s, 14, 0.22); cannonOrb(s, 76, 13, i, V1, 'leaf'); return s.toString(); };
function bcLeafOrbHit(i) {
  const s = hit(PAL.thucvat, i, 6, 44, 'cannon', V1);
  if (i < 2) return s;
  const t = new Svg(128);
  const r = 44 * (0.3 + 0.7 * (i + 1) / 6);
  for (let k = 0; k < 5; k++) { const a = rad(k * 72 + 36 + i * 12); t.add(leaf(CX + Math.cos(a) * r * 0.55, CY + Math.sin(a) * r * 0.55, k * 72 + i * 12, V1, i >= 5 ? 0.45 : 1, 1.4)); }
  return s.replace('</svg>', t.toString().replace(/^<svg[^>]*>/, '').replace('</svg>\n', '') + '</svg>');
}
// Pháo Gió Lan (gio_10_beam_cannon): cầu cyan lõi xoắn gió, vòng trắng-ngọc.
const bcWindOrb = (i) => { const s = new Svg(128); shadow(s, 14, 0.22); cannonOrb(s, 76, 13, i, G1, 'wind'); return s.toString(); };
function bcWindOrbHit(i) {
  const s = hit(PAL.gio, i, 6, ZR, 'cannon', G1);
  if (i < 1) return s;
  const t = new Svg(128);
  const r = ZR * (0.3 + 0.7 * (i + 1) / 6);
  for (let k = 0; k < 4; k++) inked(t, spiral(CX, CY, r * 0.4, r * 0.85, rad(k * 90) + i * 0.4, 0.25, 8), G0, 2, i >= 4 ? 0.5 : 0.9);
  return s.replace('</svg>', t.toString().replace(/^<svg[^>]*>/, '').replace('</svg>\n', '') + '</svg>');
}
// Lưới Năng Lượng (thucvat_20_beam_cannon, vùng giữ): lưới ô vuông cyan phủ vòng, nút giao là mầm lime, chớp chạy dọc dây.
function bcEnergyNet(i) {
  const s = new Svg(128);
  const u = Math.min(1, (i + 1) / 6);
  s.add(s.glow(CX, CY, ZR, CYN, 0.25 * u));
  const step = 15, L = ZR * u;
  for (let k = -3; k <= 3; k++) {
    const o = k * step, h = Math.sqrt(Math.max(0, L * L - o * o));
    if (h <= 0) continue;
    s.add(line(CX + o, CY - h, CX + o, CY + h, C.ink, 4, { op: 0.4 }), line(CX + o, CY - h, CX + o, CY + h, CYN, 2));
    s.add(line(CX - h, CY + o, CX + h, CY + o, C.ink, 4, { op: 0.4 }), line(CX - h, CY + o, CX + h, CY + o, CYN, 2));
  }
  if (i >= 3) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) {
    const x = CX + a * step, y = CY + b * step;
    if (Math.hypot(a, b) * step > L - 6) continue;
    s.add(diamond(x, y, 3, 3, (a + b + i) % 2 ? V1 : ICE, { sw: 1.2 }));
  }
  if (i >= 2) { const k = (i % 5) - 2, h = Math.sqrt(Math.max(0, L * L - (k * step) ** 2)); s.add(line(CX + k * step, CY - h, CX + k * step, CY + h, C.white, 1.2, { op: 0.9 })); }
  ring(s, ZR * Math.max(u, 0.4), CYN, 2.4, 0.9);
  if (i <= 1) flash(s, CX, CY, 12, CYN);
  return s.toString();
}
// Tia Pháo Ba (gio_20_beam_cannon, 1 trong 3 tia): tia năng lượng thuôn dài cyan, viền gió trắng.
function bcBeamDart(i) {
  const s = new Svg(128);
  shadow(s, 12, 0.2);
  s.add(s.glow(78, CY, 30, CYN, 0.45, 14));
  s.add(poly([[104, CY], [84, CY - 8], [34 + (i % 2) * 4, CY], [84, CY + 8]], CYN, { sw: 2.6 }));
  s.add(poly([[100, CY], [84, CY - 4], [46, CY], [84, CY + 4]], ICE, { sw: 0 }));
  s.add(line(60, CY, 98, CY, C.white, 1.6));
  for (let k = 0; k < 2; k++) inked(s, [[78 - k * 18, CY - 12 + (i % 2) * 2], [66 - k * 18, CY - 8], [54 - k * 18, CY - 13]], G1, 1.6);
  return s.toString();
}
const bcBeamDartHit = (i) => hit(PAL.gio, i, 6, 40, 'cannon', G1);
// Lồng Năng Lượng (thucvat_30_beam_cannon, vùng): 6 cột năng lượng cyan quanh vòng, tia nối co vào tâm + dây lime.
function bcCage(i) {
  const s = new Svg(128);
  const u = Math.min(1, (i + 1) / 5), R = 46 - u * 16;
  s.add(s.glow(CX, CY, 46, CYN, 0.2));
  const pos = [0, 1, 2, 3, 4, 5].map((k) => { const a = rad(k * 60 + 30); return [CX + Math.cos(a) * R, CY + Math.sin(a) * R * 0.88]; });
  for (let k = 0; k < 6; k++) {
    const [a, b] = [pos[k], pos[(k + 1) % 6]];
    s.add(polyline([a, [(a[0] + b[0]) / 2 + ((k + i) % 2 ? 3 : -3), (a[1] + b[1]) / 2], b], C.ink, 4.4, { op: 0.5 }), polyline([a, [(a[0] + b[0]) / 2 + ((k + i) % 2 ? 3 : -3), (a[1] + b[1]) / 2], b], CYN, 2));
  }
  if (i >= 3) inked(s, spiral(CX, CY, R - 6, 6, i * 0.5, 0.8, 14), V1, 2.4);
  for (const [x, y] of pos) s.add(poly([[x - 3, y + 6], [x - 3, y - 8], [x, y - 12], [x + 3, y - 8], [x + 3, y + 6]], ICE, { sw: 1.8 }), circle(x, y - 6, 2, CYN));
  if (i <= 1) flash(s, CX, CY, 12, CYN);
  return s.toString();
}
// Quấn Năng Lượng (thucvat_30_beam_cannon_wrap, lặp): 2 vòng năng lượng cyan quay + dây lime + tia choáng nhỏ.
function bcCageWrap(i) {
  const s = new Svg(128);
  for (let k = 0; k < 2; k++) {
    const y = CY - 10 + k * 20;
    s.add(g(`translate(${CX},${y}) rotate(${(k ? -1 : 1) * (i * 30) % 360 * 0.15})`, ellipse(0, 0, 22, 7, 'none', { sw: 5, stroke: C.ink, op: 0.5 }), ellipse(0, 0, 22, 7, 'none', { sw: 2.6, stroke: k ? CYN : ICE })));
  }
  const pp = [];
  for (let m = 0; m <= 16; m++) { const a = rad(m * 22.5 + i * 15); pp.push([CX + Math.cos(a) * 18, CY - 16 + (m / 16) * 32 + Math.sin(a) * 4]); }
  inked(s, pp, V1, 2.2);
  for (let k = 0; k < 3; k++) { const a = rad(k * 120 + i * 60); s.add(poly(star(CX + Math.cos(a) * 20, CY - 24 + Math.sin(a) * 4, 4, 1, 4, -90), C.white, { sw: 0.8, stroke: CYN })); }
  return s.toString();
}
// Lốc Năng Lượng (gio_30_beam_cannon, vùng giữ): lốc là chồng vòng năng lượng cyan xoay lệch, trục sáng ở tâm.
function bcEnergyTornado(i) {
  const s = new Svg(128);
  const u = Math.min(1, (i + 1) / 5);
  s.add(s.glow(CX, CY, ZR, CYN, 0.2 * u));
  ring(s, ZR, CYN, 2, 0.6, '5 4');
  s.add(line(CX, CY + 14, CX, CY + 14 - 46 * u, ICE, 4, { op: 0.8 }), line(CX, CY + 14, CX, CY + 14 - 46 * u, C.white, 1.6));
  for (let m = 0; m < 6; m++) {
    const yy = CY + 14 - m * 8.5 * u, w = (10 + m * 7) * u;
    s.add(g(`translate(${f1(CX + Math.sin(i + m * 0.8) * 3)},${f1(yy)}) rotate(${(m % 2 ? 1 : -1) * (6 + i * 2)})`, ellipse(0, 0, w, w * 0.28, 'none', { sw: 4.2, stroke: C.ink, op: 0.4 }), ellipse(0, 0, w, w * 0.28, 'none', { sw: 2.2, stroke: m % 2 ? CYN : G1 })));
  }
  for (let k = 0; k < 6; k++) { const a = rad(k * 60 + i * 35), r = 30 + (k % 2) * 16; s.add(sqAt(CX + Math.cos(a) * r, CY + Math.sin(a) * r * 0.9, 2.2, k * 30 + i * 40, ICE, { sw: 1, stroke: BLUE })); }
  if (i <= 1) flash(s, CX, CY, 12, CYN);
  return s.toString();
}
// Đạn Pháo Lớn (thucvat_40_beam_cannon): đạn pháo TO cyan, 3 cánh lá lime đằng sau; trúng = nổ vòng kép + cánh lá.
function bcBigShell(i) {
  const s = new Svg(128);
  shadow(s, 16, 0.24);
  for (const [dy, r] of [[-12, -30], [12, 30], [0, 0]]) s.add(leaf(52 - (i % 2) * 2, CY + dy, r, V1, 1, 2));
  cannonOrb(s, 80, 16, i, V1, 'core');
  return s.toString();
}
function bcBigShellHit(i) {
  const s = hit(PAL.thucvat, i, 6, ZR, 'cannon', V1);
  if (i < 2) return s;
  const t = new Svg(128);
  const r = ZR * (0.3 + 0.7 * (i + 1) / 6), op = i >= 5 ? 0.4 : 1;
  for (let k = 0; k < 6; k++) { const a = rad(k * 60 + i * 10); t.add(leaf(CX + Math.cos(a) * r * 0.8, CY + Math.sin(a) * r * 0.8, k * 60 + i * 10, V1, op, 1.8)); }
  return s.replace('</svg>', t.toString().replace(/^<svg[^>]*>/, '').replace('</svg>\n', '') + '</svg>');
}
// Mưa Pháo (gio_40_beam_cannon, mỗi đợt): 3 cột tia sáng cyan rọi thẳng xuống, mỗi cột nổ vòng nhỏ + gió tạt.
function bcBeamRain(i) {
  const s = new Svg(128);
  const u = (i + 1) / 7;
  s.add(circle(CX, CY, ZR, CYN, { op: 0.08 }));
  ring(s, ZR, CYN, 1.8, 0.6 * (1 - u * 0.4), '4 4');
  for (const [k, [dx, dy]] of [[-24, -14], [22, -8], [0, 22]].entries()) {
    const t = u * 2.4 - k * 0.35;
    if (t <= 0) continue;
    const x = CX + dx, y = CY + dy, on = t < 1.6, op = on ? 1 : Math.max(0, 1 - (t - 1.6));
    if (on) s.add(poly([[x - 5, 0], [x + 5, 0], [x + 3, y], [x - 3, y]], CYN, { sw: 2, op: 0.85 }), line(x, 0, x, y, C.white, 1.6));
    const rr = Math.min(16, 6 + t * 7);
    s.add(ellipse(x, y, rr, rr * 0.4, 'none', { sw: 3.6, stroke: C.ink, op: 0.4 * op }), ellipse(x, y, rr, rr * 0.4, 'none', { sw: 2, stroke: CYN, op }));
    inked(s, [[x - rr, y - 4], [x - rr - 6, y - 9], [x - rr - 2, y - 14]], G1, 1.6, op);
    if (t < 1.1) s.add(poly(star(x, y, 7, 1.6, 4, -90), C.white, { sw: 1 }));
  }
  return s.toString();
}
// Vùng Pháo Rộng (thucvat_50_beam_cannon, vùng giữ): lưới lục giác cyan phủ rộng, tinh thể gai lime mọc ở nút, vòng nhịp.
function bcHexField(i) {
  const s = new Svg(128);
  const u = Math.min(1, (i + 1) / 6);
  s.add(s.glow(CX, CY, ZR, CYN, 0.25 * u));
  const R = 11, cells = [];
  for (let q = -3; q <= 3; q++) for (let r = -3; r <= 3; r++) {
    const x = CX + R * 1.5 * q, y = CY + R * Math.sqrt(3) * (r + q / 2);
    if (Math.hypot(x - CX, y - CY) <= ZR * u - 6) cells.push([x, y]);
  }
  for (const [x, y] of cells) {
    const pts = [0, 1, 2, 3, 4, 5].map((k) => [x + Math.cos(rad(k * 60)) * R, y + Math.sin(rad(k * 60)) * R]);
    s.add(poly(pts, 'none', { sw: 1.8, stroke: CYN, op: 0.9 }));
  }
  if (i >= 3) for (const [k, [x, y]] of cells.entries()) if (k % 3 === 0) s.add(...spike(x, y + 5, 4.2, 17 * Math.min(1, (i - 2) / 3), V1, V2));
  ring(s, ZR * Math.max(0.4, u), CYN, 2.6, 0.9);
  if (i >= 5) ring(s, ZR * (0.6 + ((i - 5) % 3) * 0.12), ICE, 1.4, 0.7);
  if (i <= 1) flash(s, CX, CY, 13, CYN);
  return s.toString();
}
// Bão Pháo (gio_50_beam_cannon, mỗi đợt): xoáy năng lượng cyan rộng, 6 tia phóng điện cyan ra mép, chớp tâm.
function bcEnergyStorm(i) {
  const s = new Svg(128);
  const u = (i + 1) / 7, op = u > 0.75 ? 1 - (u - 0.75) / 0.25 * 0.7 : 1;
  s.add(s.glow(CX, CY, ZR + 6, CYN, 0.4 * op));
  for (let k = 0; k < 3; k++) inked(s, spiral(CX, CY, 8, ZR * Math.min(1, u * 1.4), rad(k * 120) + u * 5, 0.75, 18, 0.92), k ? CYN : G1, 2.6, op);
  if (i >= 2) for (let k = 0; k < 6; k++) {
    const a = rad(k * 60 + i * 17), r1 = ZR * 0.95;
    const pp = [[CX + Math.cos(a) * 10, CY + Math.sin(a) * 10], [CX + Math.cos(a + 0.2) * r1 * 0.5, CY + Math.sin(a + 0.2) * r1 * 0.5], [CX + Math.cos(a - 0.1) * r1 * 0.75, CY + Math.sin(a - 0.1) * r1 * 0.75], [CX + Math.cos(a) * r1, CY + Math.sin(a) * r1]];
    s.add(polyline(pp, C.ink, 4.4, { op: op * 0.6 }), polyline(pp, k % 2 ? CYN : C.white, 2, { op }));
  }
  s.add(circle(CX, CY, 9, ICE, { sw: 2.4, stroke: BLUE, op }));
  if (i <= 1) flash(s, CX, CY, 15, CYN);
  return s.toString();
}

// ======================================================================= Bảng clip / hàm vẽ
const P4 = (fps = 16) => ({ fps, loop: true, facings: ['side'], frames: 4 });
const H = (frames, fps = 22) => ({ fps, loop: false, facings: ['side'], frames });
const Z = { fps: 14, loop: false, facings: ['side'], frames: 8 };
const R7 = { fps: 18, loop: false, facings: ['side'], frames: 7 };
const W6 = { fps: 12, loop: true, facings: ['side'], frames: 6 };
const T = 'kit_ranger_thucvat_', W = 'kit_ranger_gio_';

export const WSKILL_CLIPS = {
  // Súng
  [`${T}10_gun`]: P4(18), [`${T}10_gun_hit`]: H(5), [`${W}10_gun`]: P4(18), [`${W}10_gun_hit`]: H(5),
  [`${T}20_gun`]: Z, [`${W}20_gun`]: P4(18), [`${W}20_gun_hit`]: H(5),
  [`${T}30_gun`]: Z, [`${T}30_gun_wrap`]: W6, [`${W}30_gun`]: Z,
  [`${T}40_gun`]: P4(16), [`${T}40_gun_hit`]: H(6), [`${W}40_gun`]: R7,
  [`${T}50_gun`]: Z, [`${W}50_gun`]: R7,
  // Nỏ
  [`${T}10_crossbow`]: P4(14), [`${T}10_crossbow_hit`]: H(5), [`${W}10_crossbow`]: P4(14), [`${W}10_crossbow_hit`]: H(5),
  [`${T}20_crossbow`]: Z, [`${W}20_crossbow`]: P4(14), [`${W}20_crossbow_hit`]: H(5),
  [`${T}30_crossbow`]: Z, [`${T}30_crossbow_wrap`]: W6, [`${W}30_crossbow`]: Z,
  [`${T}40_crossbow`]: P4(14), [`${T}40_crossbow_hit`]: H(6, 20), [`${W}40_crossbow`]: R7,
  [`${T}50_crossbow`]: Z, [`${W}50_crossbow`]: R7,
  // Pháo tia sáng
  [`${T}10_beam_cannon`]: P4(16), [`${T}10_beam_cannon_hit`]: H(6, 20), [`${W}10_beam_cannon`]: P4(16), [`${W}10_beam_cannon_hit`]: H(6, 20),
  [`${T}20_beam_cannon`]: Z, [`${W}20_beam_cannon`]: P4(16), [`${W}20_beam_cannon_hit`]: H(6, 20),
  [`${T}30_beam_cannon`]: Z, [`${T}30_beam_cannon_wrap`]: W6, [`${W}30_beam_cannon`]: Z,
  [`${T}40_beam_cannon`]: P4(16), [`${T}40_beam_cannon_hit`]: H(6, 20), [`${W}40_beam_cannon`]: R7,
  [`${T}50_beam_cannon`]: Z, [`${W}50_beam_cannon`]: R7,
};
export const WSKILL_GEN = {
  [`${T}10_gun`]: gunSeed2, [`${T}10_gun_hit`]: gunSeed2Hit, [`${W}10_gun`]: gunGust2, [`${W}10_gun_hit`]: gunGust2Hit,
  [`${T}20_gun`]: gunSeedNet, [`${W}20_gun`]: gunGustDart, [`${W}20_gun_hit`]: gunGustDartHit,
  [`${T}30_gun`]: gunSnare, [`${T}30_gun_wrap`]: gunSnareWrap, [`${W}30_gun`]: gunMiniCyclones,
  [`${T}40_gun`]: gunPod, [`${T}40_gun_hit`]: gunPodHit, [`${W}40_gun`]: gunPelletRain,
  [`${T}50_gun`]: gunThornCarpet, [`${W}50_gun`]: gunGustSweep,
  [`${T}10_crossbow`]: xbLeafBolt, [`${T}10_crossbow_hit`]: xbLeafBoltHit, [`${W}10_crossbow`]: xbWindBolt, [`${W}10_crossbow_hit`]: xbWindBoltHit,
  [`${T}20_crossbow`]: xbStakeTrap, [`${W}20_crossbow`]: xbTwinBolt, [`${W}20_crossbow_hit`]: xbTwinBoltHit,
  [`${T}30_crossbow`]: xbRootStake, [`${T}30_crossbow_wrap`]: xbRootWrap, [`${W}30_crossbow`]: xbBigTornado,
  [`${T}40_crossbow`]: xbPodBolt, [`${T}40_crossbow_hit`]: xbPodBoltHit, [`${W}40_crossbow`]: xbBoltRain,
  [`${T}50_crossbow`]: xbGiantThorns, [`${W}50_crossbow`]: xbBoltStorm,
  [`${T}10_beam_cannon`]: bcLeafOrb, [`${T}10_beam_cannon_hit`]: bcLeafOrbHit, [`${W}10_beam_cannon`]: bcWindOrb, [`${W}10_beam_cannon_hit`]: bcWindOrbHit,
  [`${T}20_beam_cannon`]: bcEnergyNet, [`${W}20_beam_cannon`]: bcBeamDart, [`${W}20_beam_cannon_hit`]: bcBeamDartHit,
  [`${T}30_beam_cannon`]: bcCage, [`${T}30_beam_cannon_wrap`]: bcCageWrap, [`${W}30_beam_cannon`]: bcEnergyTornado,
  [`${T}40_beam_cannon`]: bcBigShell, [`${T}40_beam_cannon_hit`]: bcBigShellHit, [`${W}40_beam_cannon`]: bcBeamRain,
  [`${T}50_beam_cannon`]: bcHexField, [`${W}50_beam_cannon`]: bcEnergyStorm,
};

addK398Ranger(WSKILL_CLIPS, WSKILL_GEN); // K-251229-398: vẽ lại 8 clip trùng + 12 clip dạng 2 riêng

// Ghi file khi chạy trực tiếp (import để soát sheet thì không ghi).
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  cleanDir(`sprites/${ATLAS}`);
  let n = 0;
  for (const [clip, c] of Object.entries(WSKILL_CLIPS)) {
    for (let i = 0; i < c.frames; i++) (writeArt(`sprites/${ATLAS}/${clip}_side/${nn(i)}.svg`, String(WSKILL_GEN[clip](i))), n++);
  }
  writeArt(`spec/${ATLAS}.json`, JSON.stringify({ atlas: ATLAS, bundle: 'core', clips: WSKILL_CLIPS }, null, 2) + '\n');
  console.log(`✓ ${ATLAS}: ${Object.keys(WSKILL_CLIPS).length} clip · ${n} khung SVG → art/sprites/${ATLAS}/, spec → art/spec/${ATLAS}.json`);
}
