#!/usr/bin/env node
// Atlas hiệu ứng đánh thường theo VŨ KHÍ (fx_weapons, bundle core) → art/sprites/fx_weapons/<clip>_side/NN.svg + art/spec/fx_weapons.json.
// Chạy: node art/src/fx_weapons.mjs && npm run assets
// Chuẩn: Docs/design/WEAPON-VFX.md v1.00 (K-251227-146, IN-58) theo mẫu Súng/Cung của Xạ thủ (fx_ranged: arrow / gun_bolt).
//
// Khung sprite 128, neo (64,112) = bóng dưới đất. Mọi clip hướng "side", nhìn sang PHẢI (trái = lật gương; lên/xuống = xoay).
//  - Vệt vung (sword_slash, hammer_swing): tâm anh hùng ở x≈40–44, vệt quét ra phía trước (phải).
//  - Đạn (wand_bolt, scepter_orb): bay ở y≈64 như arrow/gun_bolt.
//  - Trúng/nổ (sword_hit, hammer_hit, wand_hit, scepter_blast): vẽ quanh (64,64) như hit_ranger/hit_magic.
//  - Đập đất (hammer_slam): tâm cú nện trên mặt đất (64,100), sóng chấn là elip dẹt.
// Màu: Hộ vệ kiếm = xanh Hộ vệ #2F6BFF + cyan #2DE2FF lõi trắng; búa = vàng/cam + hệ Thổ (SKILL-VFX §2) cho đá/bụi.
//      Phù thuỷ = ánh sáng vàng (như Cầu Sáng cũ) + tím nghề #6A3DE8 làm mảnh hình thoi (DECISIONS: mảnh Pháp sư = hình thoi).
// Không dùng <filter>; không máu, không khói đen, không hình tròn mềm kiểu em bé (SKILL-VFX §1).
import { pathToFileURL } from 'node:url';
import { C, Svg, circle, cleanDir, ellipse, g, gOp, line, ngon, nn, path, poly, polyline, star, writeArt } from './lib.mjs';

const ATLAS = 'fx_weapons';
const S = 128;
const Y = 64;
const BLUE = '#2F6BFF';
const CYAN = C.cyan;
const ICE = '#DDFBFF';
const GOLD = C.gold;
const GOLD_L = '#FFF6C8';
const ORANGE = C.orange;
const EARTH = { core: '#F2D2A0', main: '#D9A86C', sub: '#A8703F', dark: '#5E4230' };
const VIO = '#6A3DE8';
const VIO_L = '#B79BFF';

export const WEAPON_CLIPS = {
  sword_slash: { fps: 24, loop: false, facings: ['side'], frames: 4 },
  sword_hit: { fps: 24, loop: false, facings: ['side'], frames: 4 },
  hammer_swing: { fps: 16, loop: false, facings: ['side'], frames: 5 },
  hammer_slam: { fps: 18, loop: false, facings: ['side'], frames: 7 },
  hammer_hit: { fps: 24, loop: false, facings: ['side'], frames: 4 },
  wand_bolt: { fps: 18, loop: true, facings: ['side'], frames: 2 },
  wand_hit: { fps: 24, loop: false, facings: ['side'], frames: 4 },
  scepter_orb: { fps: 12, loop: true, facings: ['side'], frames: 6 },
  scepter_blast: { fps: 20, loop: false, facings: ['side'], frames: 7 },
  // K-251227-166 (Heather): Xạ thủ — Nỏ (tên nặng, xuyên) và Pháo tia sáng (đạn năng lượng cyan, nổ lan).
  crossbow_bolt: { fps: 16, loop: true, facings: ['side'], frames: 2 },
  crossbow_hit: { fps: 24, loop: false, facings: ['side'], frames: 4 },
  cannon_shot: { fps: 16, loop: true, facings: ['side'], frames: 4 },
  cannon_hit: { fps: 20, loop: false, facings: ['side'], frames: 6 },
  // K-251231-632 (Heather): Sát Thủ — Phi Tiêu Bóng (sao 4 cánh thép, xoay khi bay, vệt khói chàm hệ Ám).
  shuriken_star: { fps: 16, loop: true, facings: ['side'], frames: 4 },
  // K-251231-640 (Heather): dấu đòn hiểm Sát Thủ (thay glyph chữ '★'); 1 khung tĩnh, nảy/mờ do FxView.backstabStar.
  backstab_star: { fps: 1, loop: false, facings: ['side'], frames: 1 },
  // K-251231-651 (Dom, S97-04): Dược Sĩ — đạn Bình Ném (bình thuốc lime xoay khi bay vòng cung) và Ống Phun (chùm bong bóng lime).
  flask_lob: { fps: 16, loop: true, facings: ['side'], frames: 4 },
  bubble_shot: { fps: 12, loop: true, facings: ['side'], frames: 4 },
  // K-251231-665 (Heather, gộp K-639): trúng riêng của Phi Tiêu (thay hit_ranger chung) — chớp thép + chữ X tím Ám.
  shuriken_hit: { fps: 24, loop: false, facings: ['side'], frames: 4 },
  // K-251231-665 / S97-06 (Heather): hiệu ứng Dược Sĩ theo hướng "anh hùng ngầu" (năng lượng, giáp; không hồng pastel).
  // Khung 00 của mỗi clip đứng một mình được (giảm chuyển động giữ khung đầu).
  alc_bubble_pop: { fps: 20, loop: false, facings: ['side'], frames: 4 },
  alc_buff_ring: { fps: 12, loop: false, facings: ['side'], frames: 4 },
  alc_haste_trail: { fps: 18, loop: true, facings: ['side'], frames: 3 },
  alc_shield: { fps: 10, loop: true, facings: ['side'], frames: 4 },
  // K-251231-725 C9 (Heather): cỗ máy tầng 4 của 2 Lối hệ Kim (Khiên Dày Lên, Giáo Xuyên Nảy). Clip khiên cũ kit_guardian_kim_50 vàng và lặp mãi, chỉ hợp ôm quanh bé.
  // Khung 05 đứng một mình được (giảm chuyển động giữ khung này).
  kit_guardian_kim_50_engine: { fps: 18, loop: false, facings: ['side'], frames: 8 },
  // K-251231-772 (Heather): cỗ máy Sét tầng T0 — thay kit_mage_set_10 (đạn thu còn ~13 px, không thấy ở 667×375).
  kit_mage_set_10_engine: { fps: 16, loop: false, facings: ['side'], frames: 5 },
};

const rad = (d) => (d * Math.PI) / 180;
const shadow = (s, rx = 12, op = 0.22, cx = 64) => s.add(ellipse(cx, 112, rx, rx * 0.24, '#000', { op }));
/** Sao 4 cánh nhọn (chớp "đã trúng"). */
const spark4 = (x, y, r, fill = C.white, o = {}) => poly(star(x, y, r, r * 0.28, 4, -90), fill, { sw: o.sw ?? 2, ...o });
/** Hình thoi (mảnh). */
const rhomb = (x, y, rx, ry, fill, o = {}) => poly([[x, y - ry], [x + rx, y], [x, y + ry], [x - rx, y]], fill, o);
/** Hình thoi xoay góc a (độ). */
const rhombAt = (x, y, rx, ry, a, fill, o = {}) => g(`translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${a.toFixed(1)})`, rhomb(0, 0, rx, ry, fill, o));

/** Vệt lưỡi liềm quanh tâm (cx,cy): góc a0→a1 (độ, 0 = phải, dương = xuống), dày tối đa w, nhọn hai đầu.
 *  bias > 0.5 dồn phần dày về cuối vệt (đầu lưỡi đang tới). */
function crescent(cx, cy, R, a0, a1, w, bias = 0.62, n = 18) {
  const outer = [], inner = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = rad(a0 + (a1 - a0) * t);
    const k = Math.pow(Math.sin(Math.PI * Math.pow(t, Math.log(0.5) / Math.log(bias))), 0.85);
    outer.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]);
    inner.push([cx + (R - w * k) * Math.cos(a), cy + (R - w * k) * Math.sin(a)]);
  }
  return [...outer, ...inner.reverse()];
}

/** Đá góc cạnh (5 đỉnh) quanh (x,y), cỡ r, xoay a. */
function rock(x, y, r, a, fill = EARTH.main, sw = 2) {
  const pts = [0, 1, 2, 3, 4].map((i) => {
    const ang = rad(a + i * 72);
    const rr = r * [1, 0.75, 0.95, 0.7, 0.88][i];
    return [x + rr * Math.cos(ang), y + rr * Math.sin(ang) * 0.85];
  });
  return poly(pts, fill, { sw });
}
/** Đám bụi góc cạnh (đa giác 7 đỉnh, mờ) — bụi kiểu truyện tranh, không tròn mềm. */
function dust(x, y, r, op, fill = EARTH.core) {
  const pts = [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const ang = rad(-90 + i * (360 / 7));
    const rr = r * (i % 2 ? 0.72 : 1);
    return [x + rr * Math.cos(ang), y + rr * Math.sin(ang) * 0.7];
  });
  return poly(pts, fill, { sw: 1.5, stroke: EARTH.sub, op });
}

// ───────────────────────── HỘ VỆ · KIẾM ─────────────────────────
// sword_slash — 4 · 24 (~167 ms): một nhát lưỡi liềm cyan lõi trắng, nhanh và gọn, quét từ trên-trước xuống dưới-trước.
const SWORD_CX = 40, SWORD_CY = 66, SWORD_R = 50;
function swordSlash(f) {
  const s = new Svg(S);
  shadow(s, 14, 0.18, 72);
  const spans = [[-80, -20], [-78, 62], [-30, 70], [30, 72]];
  const widths = [9, 16, 10, 5];
  const ops = [0.95, 1, 0.75, 0.4];
  const [a0, a1] = spans[f];
  if (f === 1) s.add(s.glow(78, SWORD_CY, 40, CYAN, 0.35, 46));
  s.add(poly(crescent(SWORD_CX, SWORD_CY, SWORD_R + 2, a0, a1, widths[f] + 4), BLUE, { sw: 0, op: ops[f] * 0.55 }));
  s.add(poly(crescent(SWORD_CX, SWORD_CY, SWORD_R, a0, a1, widths[f]), CYAN, { sw: 2.5, op: ops[f] }));
  s.add(poly(crescent(SWORD_CX, SWORD_CY, SWORD_R - 1.5, a0 + 6, a1 - 2, widths[f] * 0.45), C.white, { sw: 0, op: ops[f] }));
  // Đường tốc độ mảnh phía trong vệt.
  if (f <= 2) {
    for (const [dr, dw] of [[-widths[f] - 6, 1.6], [-widths[f] - 12, 1.2]]) {
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        const a = rad(a0 + 10 + (a1 - a0 - 20) * (i / 10));
        pts.push([SWORD_CX + (SWORD_R + dr) * Math.cos(a), SWORD_CY + (SWORD_R + dr) * Math.sin(a)]);
      }
      s.add(polyline(pts, ICE, dw, { op: ops[f] * 0.7 }));
    }
  }
  // Chớp ở đầu lưỡi (khung 1) + vụn sáng khi tan (khung 2–3).
  const tip = rad(a1);
  const tx = SWORD_CX + (SWORD_R - 3) * Math.cos(tip), ty = SWORD_CY + (SWORD_R - 3) * Math.sin(tip);
  if (f === 0) s.add(spark4(tx, ty, 7, C.white, { sw: 1.5 }));
  if (f === 1) s.add(spark4(96, 56, 10, C.white, { sw: 2 }));
  if (f >= 2) for (const [x, y, r] of [[100, 60, 3], [94, 84, 2.4], [86, 98, 2]]) s.add(rhomb(x + (f - 2) * 4, y, r, r * 1.6, ICE, { sw: 1, stroke: BLUE, op: f === 2 ? 0.9 : 0.45 }));
  return s;
}

// sword_hit — 4 · 24 (~167 ms): dấu chém chữ X trắng viền cyan + sao 4 cánh, mảnh thoi xanh bắn ra.
function slashBar(cx, cy, len, w, a, fill, o) {
  return g(`translate(${cx},${cy}) rotate(${a})`, poly([[-len, 0], [-len * 0.2, -w], [len, 0], [-len * 0.2, w]], fill, o));
}
function swordHit(f) {
  const s = new Svg(S);
  const L = [18, 30, 32, 30][f], W = [3, 5, 3.5, 2][f], op = [1, 1, 0.7, 0.35][f];
  s.add(s.glow(64, Y, [24, 36, 30, 22][f], CYAN, [0.7, 0.6, 0.35, 0.15][f]));
  s.add(slashBar(64, Y, L, W, -38, C.white, { sw: 2.5, stroke: BLUE, op }));
  if (f >= 1) s.add(slashBar(64, Y, L * 0.85, W * 0.9, 42, C.white, { sw: 2.5, stroke: BLUE, op }));
  if (f <= 1) s.add(spark4(64, Y, f ? 13 : 9, C.white, { sw: 2, stroke: C.ink }));
  if (f >= 1) {
    const d = [0, 22, 32, 40][f];
    for (const a of [-160, -20, 70, 115, 200]) {
      const x = 64 + d * Math.cos(rad(a)), y = Y + d * Math.sin(rad(a));
      s.add(rhombAt(x, y, 2.5, 5, a + 90, CYAN, { sw: 1.2, op: f === 3 ? 0.4 : 0.9 }));
    }
  }
  if (f === 2) s.add(circle(64, Y, 24, 'none', { sw: 2, stroke: CYAN, op: 0.6 }));
  return s;
}

// ───────────────────────── HỘ VỆ · BÚA ─────────────────────────
// hammer_swing — 5 · 16 (~310 ms): vệt vung nặng, dày, vàng viền cam, quét vòng từ sau-trên qua đỉnh rồi bổ xuống đất phía trước.
const HAM_CX = 52, HAM_CY = 84, HAM_R = 40;
function hammerSwing(f) {
  const s = new Svg(S);
  shadow(s, 18, 0.22, 70);
  const spans = [[-160, -115], [-160, -70], [-150, -20], [-110, 14], [-100, 22]];
  const widths = [10, 16, 20, 22, 9];
  const ops = [0.8, 0.95, 1, 1, 0.4];
  const [a0, a1] = spans[f];
  if (f >= 2 && f <= 3) s.add(s.glow(70, 64, 46, GOLD, 0.3, 40));
  s.add(poly(crescent(HAM_CX, HAM_CY, HAM_R + 3, a0, a1, widths[f] + 6, 0.75), ORANGE, { sw: 0, op: ops[f] * 0.6 }));
  s.add(poly(crescent(HAM_CX, HAM_CY, HAM_R, a0, a1, widths[f], 0.75), GOLD, { sw: 3, op: ops[f] }));
  s.add(poly(crescent(HAM_CX, HAM_CY, HAM_R - 2, a0 + 8, a1 - 3, widths[f] * 0.4, 0.75), GOLD_L, { sw: 0, op: ops[f] }));
  // Đầu búa ánh thép ở mút vệt (khung 1–3) — hình khối vuông, đọc ra "búa" kể cả không màu.
  if (f >= 1 && f <= 3) {
    const a = rad(a1);
    const hx = HAM_CX + (HAM_R - widths[f] * 0.5) * Math.cos(a), hy = HAM_CY + (HAM_R - widths[f] * 0.5) * Math.sin(a);
    s.add(g(`translate(${hx.toFixed(1)},${hy.toFixed(1)}) rotate(${(a1 + 90).toFixed(1)})`,
      poly([[-11, -8], [11, -8], [13, 8], [-13, 8]], C.steelL, { sw: 2.5 }),
      line(-9, -4, 9, -4, C.steelHi, 2),
      poly([[-3, 8], [3, 8], [3, 18], [-3, 18]], C.wood, { sw: 2 })));
  }
  // Khung cuối: chạm đất phía trước — chớp nhỏ + hai vạch nứt.
  if (f === 4) {
    s.add(spark4(84, 104, 9, GOLD_L, { sw: 2 }));
    s.add(polyline([[84, 106], [76, 110], [70, 108]], EARTH.dark, 2), polyline([[84, 106], [94, 110], [100, 109]], EARTH.dark, 2));
  }
  return s;
}

// hammer_slam — 7 · 18 (~390 ms): nện đất — chớp, vết nứt, sóng chấn elip lan ra, đá văng, bụi góc cạnh rồi tan.
const GX = 64, GY = 100;
function hammerSlam(f) {
  const s = new Svg(S);
  const ringR = [0, 20, 34, 44, 50, 53, 54][f];
  const ringOp = [0, 1, 0.9, 0.7, 0.5, 0.3, 0.15][f];
  // Vết nứt hình sao trên đất (khung 1–5).
  if (f >= 1 && f <= 5) {
    const op = f <= 3 ? 1 : f === 4 ? 0.6 : 0.3;
    for (const [a, len] of [[0, 30], [180, 28], [160, 18], [20, 20], [-25, 14], [205, 15]]) {
      const ex = GX + len * Math.cos(rad(a)), ey = GY + len * Math.sin(rad(a)) * 0.3;
      const mx = GX + len * 0.5 * Math.cos(rad(a)) + 2, my = GY + len * 0.5 * Math.sin(rad(a)) * 0.3 + (a % 2 ? 2 : -2);
      s.add(polyline([[GX, GY], [mx, my], [ex, ey]], EARTH.dark, 2.5, { op }));
    }
  }
  if (ringR) {
    s.add(ellipse(GX, GY, ringR, ringR * 0.3, 'none', { sw: f <= 2 ? 5 : 3.5, stroke: C.ink, op: ringOp }));
    s.add(ellipse(GX, GY, ringR, ringR * 0.3, 'none', { sw: f <= 2 ? 3 : 2, stroke: GOLD, op: ringOp }));
    if (f >= 2) s.add(ellipse(GX, GY, ringR * 0.7, ringR * 0.21, 'none', { sw: 1.5, stroke: GOLD_L, op: ringOp * 0.8 }));
  }
  // Chớp nện (khung 0–1) + cột sáng đứng.
  if (f <= 1) {
    s.add(s.glow(GX, GY - 10, f ? 40 : 30, GOLD, 0.7, f ? 26 : 22));
    s.add(poly([[GX - 6, GY], [GX, GY - (f ? 46 : 34)], [GX + 6, GY]], GOLD_L, { sw: 2 }));
    s.add(spark4(GX, GY - 4, f ? 16 : 12, C.white, { sw: 2.5 }));
  }
  // Đá văng theo đường parabol (khung 1–5).
  if (f >= 1 && f <= 5) {
    const t = (f - 1) / 4;
    for (const [vx, vy, r, a] of [[-30, -60, 6, 10], [28, -66, 7, 40], [-12, -78, 5, 70], [40, -44, 5.5, 20], [-42, -40, 5, 55]]) {
      const x = GX + vx * t * 1.1, y = GY - 4 + vy * t + 45 * t * t;
      s.add(rock(x, Math.min(y, GY + 4), r * (1 - t * 0.3), a + f * 35, f % 2 ? EARTH.main : EARTH.sub, 1.8));
    }
  }
  // Bụi góc cạnh hai bên, phồng rồi tan (khung 2–6).
  if (f >= 2) {
    const k = (f - 2) / 4;
    const op = [0.85, 0.75, 0.6, 0.4, 0.2][f - 2];
    for (const [dx, dy, r] of [[-30, -4, 11], [30, -4, 12], [-44, 2, 8], [44, 2, 8], [-14, -14, 9], [16, -15, 9]]) {
      s.add(dust(GX + dx * (0.75 + k * 0.2), GY + dy - 4 - k * 14, r * (0.9 + k * 0.5), op));
    }
  }
  return s;
}

// hammer_hit — 4 · 24 (~167 ms): đòn nặng trúng quái — sao 8 cánh vàng to, vòng "bùm" cam, mảnh đá văng.
function hammerHit(f) {
  const s = new Svg(S);
  const R = [16, 26, 24, 18][f], op = [1, 1, 0.65, 0.3][f];
  s.add(s.glow(64, Y, [30, 44, 36, 26][f], ORANGE, [0.75, 0.6, 0.35, 0.15][f]));
  s.add(poly(star(64, Y, R, R * 0.45, 8, -90), GOLD, { sw: 3, op }));
  s.add(poly(star(64, Y, R * 0.55, R * 0.25, 8, -67.5), GOLD_L, { sw: 0, op }));
  if (f >= 1) s.add(circle(64, Y, [0, 30, 40, 46][f], 'none', { sw: [0, 4, 3, 2][f], stroke: ORANGE, op: [0, 0.9, 0.6, 0.3][f] }));
  if (f >= 1) {
    const d = [0, 26, 38, 46][f];
    for (const [a, r] of [[-130, 4.5], [-40, 5], [30, 4], [140, 4.5], [95, 3.5]]) {
      s.add(rock(64 + d * Math.cos(rad(a)), Y + d * Math.sin(rad(a)), r, a + f * 40, EARTH.main, 1.8));
    }
  }
  if (f === 0) s.add(spark4(64, Y, 10, C.white, { sw: 2 }));
  return s;
}

// ───────────────────────── PHÙ THUỶ · GẬY 1 TAY (wand) ─────────────────────────
// wand_bolt — 2 · 18 lặp: tia kim nhỏ nhanh — mũi kim hình thoi dài lõi trắng viền vàng, 2 mảnh thoi tím rơi lại sau.
function wandBolt(f) {
  const s = new Svg(S);
  shadow(s, 9, 0.18);
  s.add(s.glow(74, Y, 20, GOLD, 0.55, 10));
  s.add(line(f ? 34 : 40, Y, 62, Y, GOLD, 2.5, { op: 0.55 }));
  s.add(line(f ? 46 : 50, Y, 64, Y, GOLD_L, 1.5, { op: 0.8 }));
  s.add(rhombAt(f ? 44 : 48, Y + (f ? -5 : 5), 3, 5, 90, VIO_L, { sw: 1.2, stroke: VIO, op: 0.85 }));
  s.add(rhombAt(f ? 30 : 34, Y + (f ? 4 : -4), 2.2, 3.6, 90, VIO_L, { sw: 1, stroke: VIO, op: 0.5 }));
  s.add(poly([[58, Y], [74, Y - 4.5], [92, Y], [74, Y + 4.5]], GOLD_L, { sw: 2.5 }));
  s.add(poly([[66, Y], [76, Y - 2], [88, Y], [76, Y + 2]], C.white, { sw: 0 }));
  s.add(spark4(92, Y, f ? 6 : 4.5, C.white, { sw: 1.2 }));
  return s;
}

// wand_hit — 4 · 24 (~167 ms): trúng nhỏ — sao 4 cánh vàng, vòng lục giác mảnh, 4 mảnh thoi tím bật ra.
function wandHit(f) {
  const s = new Svg(S);
  s.add(s.glow(64, Y, [18, 26, 22, 16][f], GOLD, [0.7, 0.55, 0.3, 0.12][f]));
  if (f <= 2) s.add(spark4(64, Y, [8, 12, 7][f], f === 1 ? GOLD_L : C.white, { sw: 2, op: f === 2 ? 0.7 : 1 }));
  if (f >= 1) {
    const r = [0, 14, 20, 24][f];
    const hex = [0, 1, 2, 3, 4, 5].map((i) => [64 + r * Math.cos(rad(i * 60 - 90)), Y + r * Math.sin(rad(i * 60 - 90))]);
    s.add(polyline([...hex, hex[0]], GOLD, 2, { op: [0, 0.9, 0.55, 0.25][f] }));
    const d = [0, 16, 24, 30][f];
    for (const a of [-135, -45, 45, 135]) s.add(rhombAt(64 + d * Math.cos(rad(a)), Y + d * Math.sin(rad(a)), 2.4, 4.2, a + 90, VIO_L, { sw: 1.2, stroke: VIO, op: f === 3 ? 0.4 : 0.9 }));
  }
  return s;
}

// ───────────────────────── PHÙ THUỶ · GẬY 2 TAY (scepter) ─────────────────────────
// scepter_orb — 6 · 12 lặp (~500 ms): cầu phép to (~0,6 ô) lõi trắng–vàng, vành tím nghề, 3 ký tự thoi quay quanh, đuôi tia ngắn.
function scepterOrb(f) {
  const s = new Svg(S);
  shadow(s, 15, 0.24);
  const X = 70, R = 19;
  const pulse = [0, 1, 2, 2, 1, 0][f];
  s.add(s.glow(X - 4, Y, 42 + pulse * 2, GOLD, 0.45, 34));
  // Đuôi tia: 3 vạch thuôn phía sau.
  for (const [dy, len, w, op] of [[0, 40, 6, 0.6], [-9, 28, 3, 0.45], [9, 30, 3, 0.45]]) {
    s.add(poly([[X - R + 2, Y + dy - w / 2], [X - R - len + f * 1.5, Y + dy], [X - R + 2, Y + dy + w / 2]], GOLD, { sw: 0, op }));
  }
  s.add(circle(X, Y, R + 2, VIO, { sw: 3, stroke: C.ink }));
  s.add(circle(X, Y, R - 1.5, GOLD, { sw: 0 }));
  s.add(circle(X + 2, Y - 1, R - 8 + pulse * 0.6, GOLD_L, { sw: 0 }));
  s.add(spark4(X + 3, Y - 2, 7 + pulse, C.white, { sw: 0 }));
  // 3 ký tự thoi quay (bước 20°/khung → lặp liền mạch vì 3 thoi cách 120°). Sau cầu = mờ, trước = rõ.
  for (let i = 0; i < 3; i++) {
    const a = rad(f * 20 + i * 120);
    const x = X + Math.cos(a) * (R + 9), y = Y + Math.sin(a) * (R + 9) * 0.45;
    const front = Math.sin(a) > 0;
    const rh = rhombAt(x, y, 3.4, 5.6, 0, VIO_L, { sw: 1.6, stroke: C.ink });
    s.add(front ? rh : gOp(0.45, rh));
  }
  return s;
}

// scepter_blast — 7 · 20 (~350 ms): nổ vùng nhỏ (vòng ≤ 54 px như chuẩn vùng) — chớp trắng, đĩa vàng, vòng lục giác lan, mảnh thoi tím, vòng đất.
function scepterBlast(f) {
  const s = new Svg(S);
  const r = [10, 26, 38, 46, 52, 54, 54][f];
  const op = [1, 1, 0.9, 0.7, 0.5, 0.3, 0.15][f];
  if (f >= 1) s.add(ellipse(64, 108, r, r * 0.26, 'none', { sw: 2.5, stroke: GOLD, op: op * 0.7 }));
  s.add(s.glow(64, Y, r + 14, GOLD, [0.85, 0.7, 0.55, 0.4, 0.25, 0.15, 0.08][f]));
  if (f <= 2) s.add(circle(64, Y, [12, 20, 14][f], f === 0 ? C.white : GOLD_L, { sw: 2.5, stroke: VIO }));
  if (f >= 1) {
    const hex = [0, 1, 2, 3, 4, 5].map((i) => [64 + r * Math.cos(rad(i * 60 - 90)), Y + r * Math.sin(rad(i * 60 - 90))]);
    s.add(polyline([...hex, hex[0]], C.ink, f <= 3 ? 5 : 3.5, { op }));
    s.add(polyline([...hex, hex[0]], GOLD, f <= 3 ? 3 : 2, { op }));
  }
  if (f <= 1) s.add(spark4(64, Y, f ? 20 : 14, C.white, { sw: 2.5 }));
  if (f >= 2) {
    const d = r * 0.85;
    for (const a of [-150, -90, -30, 30, 90, 150]) {
      s.add(rhombAt(64 + d * Math.cos(rad(a)), Y + d * Math.sin(rad(a)), 3.2, 6.4, a + 90, VIO_L, { sw: 1.5, stroke: C.ink, op: f >= 5 ? op + 0.2 : 1 }));
    }
    for (const a of [-120, 0, 120]) {
      const x0 = 64 + 8 * Math.cos(rad(a)), y0 = Y + 8 * Math.sin(rad(a));
      const x1 = 64 + (r - 6) * Math.cos(rad(a + 12)), y1 = Y + (r - 6) * Math.sin(rad(a + 12));
      s.add(polyline([[x0, y0], [(x0 + x1) / 2 + 4, (y0 + y1) / 2 - 3], [x1, y1]], GOLD_L, 2.2, { op }));
    }
  }
  return s;
}

// ───────────────────────── XẠ THỦ · NỎ (crossbow) ─────────────────────────
// Khác Cung (arrow: tên vàng mảnh, đuôi cam dài): tên nỏ NGẮN và DÀY, đầu thép rộng hình mũi giáo, thân gỗ, lông vuông cam,
// đuôi là vạch tốc độ trắng thẳng (bay nhanh 560) thay vì dải lửa. Màu Xạ thủ: cam #FF7A1A + thép.
const STEEL_D = C.steel, STEEL = C.steelL, STEEL_H = C.steelHi;
/** Tên nỏ: mũi ở x = tip, thân dài len, dày k. */
function heavyBolt(s, tip, len, k = 1) {
  const head = 16 * k, hw = 8 * k, sw = 3.4 * k, back = tip - head - len;
  // Thân gỗ dày + gờ sáng.
  s.add(poly([[back, Y - sw], [tip - head + 2, Y - sw], [tip - head + 2, Y + sw], [back, Y + sw]], C.wood, { sw: 2.2 }));
  s.add(line(back + 3, Y - sw * 0.4, tip - head - 1, Y - sw * 0.4, '#A07A5E', 1.4));
  // Đai thép giữa thân.
  s.add(poly([[back + len * 0.55, Y - sw - 1], [back + len * 0.55 + 4 * k, Y - sw - 1], [back + len * 0.55 + 4 * k, Y + sw + 1], [back + len * 0.55, Y + sw + 1]], STEEL, { sw: 1.6 }));
  // Đầu thép rộng (mũi giáo vát, có ngạnh sau).
  s.add(poly([[tip - head - 2, Y - hw], [tip - head * 0.35, Y - hw * 0.55], [tip, Y], [tip - head * 0.35, Y + hw * 0.55], [tip - head - 2, Y + hw], [tip - head + 4 * k, Y]], STEEL, { sw: 2.4 }));
  s.add(poly([[tip - head + 4 * k, Y - 1.2], [tip - head * 0.35, Y - hw * 0.3], [tip - 2, Y], [tip - head * 0.35, Y + 0.6]], STEEL_H, { sw: 0 }));
  // Lông đuôi vuông cam (2 tấm), khác lông tam giác vàng của tên Cung.
  s.add(poly([[back + 2, Y - sw], [back + 12 * k, Y - sw], [back + 9 * k, Y - sw - 7 * k], [back - 3, Y - sw - 7 * k]], C.orange, { sw: 1.8 }));
  s.add(poly([[back + 2, Y + sw], [back + 12 * k, Y + sw], [back + 9 * k, Y + sw + 7 * k], [back - 3, Y + sw + 7 * k]], C.orange, { sw: 1.8 }));
}

// crossbow_bolt — 2 · 16 lặp: tên nỏ ngắn dày, 3 vạch tốc độ trắng thẳng phía sau (rung độ dài), chớp nhỏ ở mũi.
function crossbowBolt(f) {
  const s = new Svg(S);
  shadow(s, 12, 0.24);
  s.add(s.glow(72, Y, 22, C.orange, 0.3, 10));
  for (const [dy, x0, w, op] of [[0, f ? 12 : 18, 3, 0.7], [-8, f ? 26 : 22, 1.6, 0.5], [8, f ? 22 : 28, 1.6, 0.5]]) {
    s.add(line(x0, Y + dy, 52, Y + dy, ICE, w, { op }));
  }
  heavyBolt(s, 98, 30, 1);
  s.add(spark4(98, Y, f ? 5 : 3.5, C.white, { sw: 1 }));
  return s;
}

// crossbow_hit — 4 · 24 (~167 ms): trúng nặng và XUYÊN — chớp trắng, vệt xuyên thẳng ra phía sau quái (phải),
// mảnh thép hình thoi văng, vòng va cam nửa trước. Khung 01 đứng một mình được (bản giảm chuyển động).
function crossbowHit(f) {
  const s = new Svg(S);
  const op = [1, 1, 0.65, 0.3][f];
  s.add(s.glow(64, Y, [22, 34, 28, 20][f], C.orange, [0.7, 0.55, 0.3, 0.12][f]));
  // Vệt xuyên: mũi giáo sáng phóng ra phía trước (x tăng dần theo khung), đuôi mảnh.
  const tx = [80, 100, 112, 118][f];
  s.add(poly([[56, Y - 2], [tx - 10, Y - 5], [tx, Y], [tx - 10, Y + 5], [56, Y + 2]], STEEL_H, { sw: 2, stroke: C.ink, op }));
  s.add(line(58, Y, tx - 6, Y, C.white, 1.6, { op }));
  // Vòng va nửa trước (cung 120°) — "cú đập" của tên nặng.
  if (f >= 1) {
    const r = [0, 16, 24, 30][f];
    const pts = [];
    for (let i = 0; i <= 10; i++) { const a = rad(-60 + 12 * i); pts.push([64 + r * Math.cos(a), Y + r * Math.sin(a)]); }
    s.add(polyline(pts, C.orange, [0, 4, 3, 2][f], { op: [0, 0.95, 0.6, 0.3][f] }));
  }
  if (f <= 1) s.add(spark4(64, Y, f ? 13 : 9, C.white, { sw: 2, stroke: C.ink }));
  // Mảnh thép văng ngược + chéo.
  if (f >= 1) {
    const d = [0, 18, 28, 36][f];
    for (const a of [-150, -115, 150, 115, -35, 35]) s.add(rhombAt(64 + d * Math.cos(rad(a)), Y + d * Math.sin(rad(a)), 2.2, 4.6, a + 90, STEEL, { sw: 1.2, op: f === 3 ? 0.4 : 0.95 }));
  }
  return s;
}

// ───────────────────────── XẠ THỦ · PHÁO TIA SÁNG (beam_cannon) ─────────────────────────
// Khác Súng (gun_bolt: viên trắng nhỏ, 2 khung): đạn pháo TO (~r 15), lõi trắng, vỏ cyan, vành mực, 2 vòng năng lượng
// hình elip quay quanh, đuôi ion cyan dày. Khác cầu phép (scepter_orb: vàng–tím, ký tự thoi): chỉ cyan–trắng, không vàng/tím.
// cannon_shot — 4 · 16 lặp (~250 ms): lõi đập nhịp, 2 vòng elip quay (bước 45°/khung, 2 vòng lệch 90° → lặp liền).
function cannonShot(f) {
  const s = new Svg(S);
  shadow(s, 15, 0.24);
  const X = 74, R = 14;
  const pulse = [0, 1, 2, 1][f];
  s.add(s.glow(X - 6, Y, 40 + pulse * 2, CYAN, 0.5, 26));
  // Đuôi ion: 2 dải thuôn + vụn vuông nhỏ rơi lại.
  s.add(poly([[X - R + 2, Y - 9], [X - R - 46 + pulse * 2, Y], [X - R + 2, Y + 9]], CYAN, { sw: 0, op: 0.45 }));
  s.add(poly([[X - R + 2, Y - 4], [X - R - 30 + pulse * 2, Y], [X - R + 2, Y + 4]], ICE, { sw: 0, op: 0.8 }));
  for (const [dx, dy, r, o] of [[-34, -8, 2.4, 0.7], [-44, 7, 2, 0.5], [-26, 10, 1.8, 0.6]]) {
    const x = X + dx - f * 3;
    s.add(poly([[x, Y + dy - r], [x + r, Y + dy], [x, Y + dy + r], [x - r, Y + dy]], ICE, { sw: 0, op: o }));
  }
  // Vòng năng lượng sau đạn (mờ), đạn, vòng trước (rõ).
  const ring = (a, front) => {
    const rx = R + 8, ry = (R + 8) * 0.38;
    return gOp(front ? 0.95 : 0.4, g(`translate(${X},${Y}) rotate(${a.toFixed(1)})`, ellipse(0, 0, rx, ry, 'none', { sw: 2.4, stroke: front ? C.white : CYAN })));
  };
  s.add(ring(f * 45 + 90, false));
  s.add(circle(X, Y, R + 2, CYAN, { sw: 3, stroke: C.ink }));
  s.add(circle(X + 1, Y, R - 4 + pulse * 0.8, ICE, { sw: 0 }));
  s.add(circle(X + 3, Y - 1, R - 9 + pulse * 0.6, C.white, { sw: 0 }));
  s.add(ring(f * 45, true));
  s.add(spark4(X + 5, Y - 3, 5 + pulse, C.white, { sw: 0 }));
  return s;
}

// cannon_hit — 6 · 20 (~300 ms): nổ LAN năng lượng (vòng ≤ 54 px như chuẩn vùng) — chớp trắng, đĩa cyan, vòng sóng
// kép lan ra, 8 tia vuông góc kiểu "nứt năng lượng", vụn vuông cyan, vòng đất. Không vàng/tím (khỏi lẫn scepter_blast).
// Khung 01 đứng một mình được (bản giảm chuyển động).
function cannonHit(f) {
  const s = new Svg(S);
  const r = [12, 28, 40, 48, 53, 54][f];
  const op = [1, 1, 0.85, 0.6, 0.35, 0.15][f];
  if (f >= 1) s.add(ellipse(64, 108, r, r * 0.26, 'none', { sw: 2.5, stroke: CYAN, op: op * 0.7 }));
  s.add(s.glow(64, Y, r + 14, CYAN, [0.9, 0.75, 0.55, 0.35, 0.2, 0.08][f]));
  if (f <= 2) s.add(circle(64, Y, [14, 22, 14][f], f === 0 ? C.white : ICE, { sw: 2.5, stroke: BLUE }));
  if (f >= 1) {
    s.add(circle(64, Y, r, 'none', { sw: f <= 2 ? 5 : 3.5, stroke: C.ink, op }));
    s.add(circle(64, Y, r, 'none', { sw: f <= 2 ? 3 : 2, stroke: CYAN, op }));
    if (f >= 2) s.add(circle(64, Y, r * 0.66, 'none', { sw: 1.6, stroke: ICE, op: op * 0.8 }));
  }
  if (f <= 1) s.add(spark4(64, Y, f ? 22 : 15, C.white, { sw: 2.5 }));
  // Tia năng lượng gãy khúc (8 hướng), dài theo vòng.
  if (f >= 1 && f <= 4) {
    for (const a of [-90, -45, 0, 45, 90, 135, 180, 225]) {
      const r0 = 10, r1 = r * 0.9;
      const x0 = 64 + r0 * Math.cos(rad(a)), y0 = Y + r0 * Math.sin(rad(a));
      const xm = 64 + (r0 + r1) * 0.5 * Math.cos(rad(a + 10)), ym = Y + (r0 + r1) * 0.5 * Math.sin(rad(a + 10));
      const x1 = 64 + r1 * Math.cos(rad(a)), y1 = Y + r1 * Math.sin(rad(a));
      s.add(polyline([[x0, y0], [xm, ym], [x1, y1]], C.white, 2, { op }));
    }
  }
  // Vụn vuông cyan văng ra ngoài vòng.
  if (f >= 2) {
    const d = r + 4;
    for (const a of [-112, -22, 68, 158, -67, 113]) {
      const x = 64 + d * Math.cos(rad(a)), y = Y + d * Math.sin(rad(a));
      s.add(g(`translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${(a + f * 30).toFixed(1)})`, poly([[-3, -3], [3, -3], [3, 3], [-3, 3]], ICE, { sw: 1.4, stroke: BLUE, op: f >= 4 ? op + 0.2 : 1 })));
    }
  }
  return s;
}

// shuriken_star — 4 · 16 lặp: phi tiêu sao 4 cánh thép bạc, viền + rãnh tím Ám #8676EA, lỗ tâm chàm; mỗi khung xoay 22,5°
// (sao đối xứng 90° → 4 khung là một vòng liền). Đuôi: 3 vệt khói chàm cong nhẹ + 2 mảnh sao nhỏ, KHÔNG lông đuôi như tên.
// Cỡ như arrow (khung 128, bay ở y=64, thân ≈ 30 px). Giảm chuyển động: đứng ở khung 00 (FxView).
const AM = { l: '#E9E6FF', c: '#8676EA', m: '#4C48C4', d: '#221E66' };
function shurikenStar(f) {
  const s = new Svg(S);
  const X = 82, R = 15;
  shadow(s, 11, 0.24, X);
  s.add(s.glow(X - 6, Y, 26, AM.c, 0.32, 12));
  // Vệt khói chàm phía sau (cong theo chiều xoay), dài/mờ rung theo khung.
  for (const [dy, x0, w, op, bend] of [[0, f % 2 ? 22 : 26, 4, 0.55, -3], [-7, f % 2 ? 36 : 32, 2, 0.45, -2], [7, f % 2 ? 32 : 36, 2, 0.45, 2]]) {
    s.add(path(`M${x0} ${Y + dy} Q${(x0 + X - 14) / 2} ${Y + dy + bend} ${X - 14} ${Y + dy * 0.4}`, 'none', { stroke: dy ? AM.c : AM.m, sw: w, op }));
  }
  for (const [x, y, r] of [[f % 2 ? 40 : 46, Y - 10, 3.8], [f % 2 ? 50 : 44, Y + 11, 3.2]]) s.add(poly(star(x, y, r, r * 0.3, 4, -90 + f * 22.5), AM.l, { sw: 0.8, op: 0.8 }));
  const a = -45 + f * 22.5;
  // Thân sao: 4 cánh thép nhọn (cạnh cong ra) viền mực, rãnh giữa cánh tím Ám.
  s.add(poly(star(X, Y, R, R * 0.34, 4, a), STEEL, { sw: 2.4 }));
  for (let k = 0; k < 4; k++) {
    const t = rad(a + 90 * k);
    s.add(line(X + 4 * Math.cos(t), Y + 4 * Math.sin(t), X + (R - 3) * Math.cos(t), Y + (R - 3) * Math.sin(t), AM.c, 2.2));
    // Mép sáng một bên cánh (cảm giác kim loại xoay).
    const u = rad(a + 90 * k + 30);
    s.add(line(X + 4.5 * Math.cos(u), Y + 4.5 * Math.sin(u), X + (R - 2) * Math.cos(t), Y + (R - 2) * Math.sin(t), STEEL_H, 1.1, { op: 0.9 }));
  }
  s.add(circle(X, Y, 4.2, AM.d, { sw: 1.6 }));
  s.add(circle(X, Y, 1.6, AM.l, { sw: 0 }));
  return s;
}

// backstab_star — 1 khung: sao 5 cánh vàng #FFD23F nhọn sắc, viền mực, mặt cắt sáng/tối như kim loại; điểm nhấn tím Ám
// (vệt chém chéo sau lưng sao + 2 tia hình thoi). Tâm (64,64), bán kính ≈ 21 → rộng ≈ 42 px như glyph cỡ 26 × 1,6 cũ.
function backstabStar() {
  const s = new Svg(S);
  const X = 64, R = 21;
  s.add(s.glow(X, Y, 30, AM.c, 0.38, 26));
  // Vệt chém chéo tím Ám (dao găm) xuyên sau sao: lõi sáng, mép chàm.
  s.add(path(`M${X - 30} ${Y + 22} L${X + 30} ${Y - 24} L${X + 26} ${Y - 18} Z`, AM.m, { sw: 2 }));
  s.add(line(X - 26, Y + 19, X + 27, Y - 21, AM.l, 1.6, { op: 0.9 }));
  // Thân sao: 5 cánh nhọn, nửa sáng / nửa tối theo từng cánh (mặt vát), viền mực dày.
  const P = star(X, Y, R, R * 0.42, 5, -90);
  s.add(poly(P, GOLD, { sw: 3.2 }));
  for (let k = 0; k < 5; k++) {
    const tip = P[2 * k], next = P[(2 * k + 1) % 10];
    s.add(poly([[X, Y], tip, next], '#E0A000', { sw: 0, op: 0.55 }));
  }
  s.add(poly(P, 'none', { sw: 3.2 }));
  s.add(poly(star(X - 2, Y - 3, R * 0.36, R * 0.16, 5, -90), GOLD_L, { sw: 0, op: 0.85 }));
  // Tia Ám hình thoi ở hai góc.
  for (const [x, y, r] of [[X + 24, Y + 14, 5], [X - 23, Y - 15, 4]]) s.add(poly(star(x, y, r, r * 0.3, 4, -90), AM.c, { sw: 1.2 }));
  return s;
}

// flask_lob — 4 · 16 lặp: bình thuốc bầu tròn (thuỷ tinh + thuốc lime + nút bần đào) xoay 90°/khung, quầng lime, vệt chấm lime
// phía sau (vòng cung do code vẽ đường bay, khung chỉ là thân đạn). Cỡ ≈ 26 px như shuriken_star. Không máu, không đầu lâu.
const DS = { lime: '#B6F03C', limeD: '#6FA61B', glass: '#DFF7FF', cork: '#E07A55', pink: '#FF4F9A', w: '#F2FFD6' };
const bubble = (x, y, r, op = 1) => [circle(x, y, r, DS.lime, { sw: r > 4 ? 1.8 : 1.3, op: op * 0.75 }), circle(x - r * 0.35, y - r * 0.35, r * 0.28, '#FFFFFF', { op })];
function flaskLob(f) {
  const s = new Svg(S);
  const X = 80;
  shadow(s, 10, 0.22, X);
  s.add(s.glow(X - 4, Y, 24, DS.lime, 0.3, 14));
  for (const [x, r, op] of [[X - 34, 2.2, 0.6], [X - 26, 3, 0.75], [X - 18, 3.6, 0.9]]) s.add(circle(x, Y + (f % 2 ? 1.5 : -1.5), r, DS.lime, { sw: 1, op }));
  const body = [
    path('M-3 -13 L3 -13 L3 -9 L-3 -9 Z', DS.cork, { sw: 2 }),
    path('M-3.5 -9 L3.5 -9 L3.5 -5 Q11 -1 11 6 Q11 14 0 14 Q-11 14 -11 6 Q-11 -1 -3.5 -5 Z', DS.glass, { sw: 2.4 }),
    path('M-9.5 5 Q-9.5 12.5 0 12.5 Q9.5 12.5 9.5 5 Z', DS.lime, { sw: 1.6 }),
    circle(-4, 1, 2, '#FFFFFF', { op: 0.9 }),
    circle(3, 8, 1.6, DS.w),
    circle(-2, 9.5, 1.1, DS.w),
  ];
  s.add(g(`translate(${X},${Y}) rotate(${f * 90})`, body));
  return s;
}

// bubble_shot — 4 · 12 lặp: chùm 3 bong bóng lime (1 to + 2 nhỏ) lắc lư nhẹ theo khung, viền mực, chấm sáng; đuôi 2 bọt nhỏ.
function bubbleShot(f) {
  const s = new Svg(S);
  const X = 80;
  const w = [0, 1.5, 0, -1.5][f];
  shadow(s, 9, 0.18, X);
  s.add(s.glow(X - 4, Y, 20, DS.lime, 0.25, 12));
  s.add(bubble(X - 30, Y + 2 - w, 2.2, 0.6));
  s.add(bubble(X - 22, Y - 3 + w, 2.8, 0.75));
  s.add(bubble(X - 10, Y + 5 + w, 5, 0.95));
  s.add(bubble(X - 9, Y - 7 - w, 4, 0.95));
  s.add(bubble(X + 2, Y - w * 0.6, 8 + (f % 2 ? 0.6 : 0), 1));
  return s;
}

// shuriken_hit — 4 · 24 (~167 ms, K-639): Phi Tiêu cắm vào — chớp sao 4 cánh trắng/thép, chữ X chém tím Ám, mảnh thép
// hình thoi văng chéo. Khác hit_ranger (vàng tròn) và crossbow_hit (vệt xuyên cam). Khung 00 đứng một mình được.
function shurikenHit(f) {
  const s = new Svg(S);
  const op = [1, 1, 0.6, 0.28][f];
  s.add(s.glow(64, Y, [24, 32, 30, 22][f], AM.c, [0.6, 0.5, 0.28, 0.12][f]));
  const L = [16, 24, 28, 30][f];
  for (const a of [45, -45]) {
    const c = Math.cos(rad(a)), n = Math.sin(rad(a));
    s.add(poly([[64 - c * L, Y - n * L], [64 + n * 3, Y - c * 3], [64 + c * L, Y + n * L], [64 - n * 3, Y + c * 3]], AM.m, { sw: 2, op }));
    s.add(line(64 - c * (L - 4), Y - n * (L - 4), 64 + c * (L - 4), Y + n * (L - 4), AM.l, 1.4, { op }));
  }
  if (f <= 1) s.add(poly(star(64, Y, f ? 15 : 11, (f ? 15 : 11) * 0.26, 4, 0), STEEL_H, { sw: 2.2 }), circle(64, Y, 3, C.white, { sw: 0 }));
  if (f >= 1) {
    const d = [0, 16, 26, 34][f];
    for (const a of [-20, 70, 160, 250]) s.add(rhombAt(64 + d * Math.cos(rad(a)), Y + d * Math.sin(rad(a)), 2, 4.4, a + 90, STEEL, { sw: 1.2, op: f === 3 ? 0.4 : 0.95 }));
  }
  return s;
}

// ───────────────────────── DƯỢC SĨ (S97-06, K-251231-665) ─────────────────────────
// Hướng Harry: siêu nhân / robot / giáp kim loại, KHÔNG dễ thương; không máu, không đầu lâu. Độc = lime năng lượng
// (#B6F03C, cùng họ icon alchemist_icons_s97), Y dược = hồng neon #FF4F9A + trắng (K-679 phần C, khớp Dom a7c4b702; neon nhấn, không tim).
const ALC = { l: '#F2FFC4', c: '#B6F03C', m: '#86C81E', d: '#3B4250' };
const MED = { l: '#FFFFFF', c: '#FF4F9A', m: '#D6337A', d: '#7A1F4A' };
// alc_bubble_pop — 4 · 20 (200 ms): quả cầu khí độc năng lượng nổ "bụp": khung 00 = sao nổ 8 cánh sắc lõi trắng
// (đọc được khi đứng yên), rồi vòng sóng + mảnh lục giác văng, mờ dần.
function alcBubblePop(f) {
  const s = new Svg(S);
  s.add(s.glow(64, Y, [34, 40, 38, 30][f], ALC.c, [0.6, 0.45, 0.25, 0.1][f]));
  if (f <= 1) {
    const r = f ? 26 : 20;
    s.add(poly(star(64, Y, r, r * 0.44, 8, -90 + f * 22.5), ALC.c, { sw: 2.6 }));
    s.add(poly(star(64, Y, r * 0.55, r * 0.26, 8, -90 + f * 22.5), ALC.l, { sw: 0 }));
    s.add(circle(64, Y, r * 0.22, C.white, { sw: 0 }));
  }
  if (f >= 1) {
    const r = [0, 30, 38, 44][f];
    s.add(circle(64, Y, r, 'none', { sw: [0, 4, 3, 2][f], stroke: ALC.c, op: [0, 0.9, 0.6, 0.3][f] }));
    const d = [0, 24, 34, 42][f];
    for (let k = 0; k < 6; k++) {
      const a = rad(-60 + 60 * k + f * 8);
      s.add(poly(ngon(64 + d * Math.cos(a), Y + d * Math.sin(a), [0, 5, 4, 3][f], 6, 0), k % 2 ? ALC.m : ALC.c, { sw: 1.4, op: f === 3 ? 0.45 : 0.95 }));
    }
  }
  return s;
}
// alc_buff_ring — 4 · 12 (~330 ms): vòng năng lượng bạc hà dưới chân (elip, neo đất y=100), 3 chữ thập năng lượng
// bay lên + 2 cột sáng mảnh. Khung 00 = vòng đầy + 3 chữ thập (đứng một mình được).
const medCross = (x, y, r, op = 1) => g(null,
  poly([[x - r * 0.35, y - r], [x + r * 0.35, y - r], [x + r * 0.35, y - r * 0.35], [x + r, y - r * 0.35], [x + r, y + r * 0.35], [x + r * 0.35, y + r * 0.35],
    [x + r * 0.35, y + r], [x - r * 0.35, y + r], [x - r * 0.35, y + r * 0.35], [x - r, y + r * 0.35], [x - r, y - r * 0.35], [x - r * 0.35, y - r * 0.35]], MED.c, { sw: 1.8, op }),
  poly([[x - r * 0.15, y - r * 0.6], [x + r * 0.15, y - r * 0.6], [x + r * 0.15, y - r * 0.15], [x + r * 0.6, y - r * 0.15], [x + r * 0.6, y + r * 0.15], [x + r * 0.15, y + r * 0.15],
    [x + r * 0.15, y + r * 0.6], [x - r * 0.15, y + r * 0.6], [x - r * 0.15, y + r * 0.15], [x - r * 0.6, y + r * 0.15], [x - r * 0.6, y - r * 0.15], [x - r * 0.15, y - r * 0.15]], C.white, { sw: 0, op }));
function alcBuffRing(f) {
  const s = new Svg(S);
  const GY0 = 100, rx = [40, 44, 46, 48][f], ry = rx * 0.3, op = [1, 0.9, 0.6, 0.3][f];
  s.add(s.glow(64, GY0, rx + 6, MED.c, 0.45 * op, ry + 4));
  s.add(ellipse(64, GY0, rx, ry, 'none', { sw: 5, stroke: C.ink, op }), ellipse(64, GY0, rx, ry, 'none', { sw: 2.6, stroke: MED.c, op }));
  s.add(ellipse(64, GY0, rx * 0.7, ry * 0.7, 'none', { sw: 1.6, stroke: MED.l, op: 0.7 * op, dash: '6 4' }));
  for (const [x, h] of [[30, 40], [98, 34]]) s.add(line(x, GY0 - 2, x, GY0 - h - f * 6, MED.c, 2.2, { op: 0.75 * op }));
  for (const [x, y0, r] of [[46, 74, 7], [64, 58, 9], [84, 70, 6]]) s.add(medCross(x, y0 - f * 8, r, op));
  return s;
}
// alc_haste_trail — 3 · 18 lặp: vệt tốc độ sau lưng (bé nhìn sang PHẢI → vệt ở bên trái, x 8..56), 3 tia năng lượng
// bạc hà lõi trắng + 2 chữ V ">>" thép. Lật gương khi bé quay trái (do FxView).
function alcHasteTrail(f) {
  const s = new Svg(S);
  const rows = [[72, 44, 3.6], [86, 52, 4.4], [100, 40, 3.2]];
  rows.forEach(([y, len, w], i) => {
    const x1 = 56 - ((f + i) % 3) * 3, x0 = x1 - len + ((f + i) % 3) * 4;
    s.add(line(x0, y, x1, y, C.ink, w + 2.6), line(x0, y, x1, y, MED.c, w), line(x0 + len * 0.35, y, x1 - 2, y, C.white, w * 0.4, { op: 0.9 }));
  });
  for (const [x, op] of [[22 + f * 3, 0.5], [36 + f * 3, 0.85]]) s.add(polyline([[x - 5, 78], [x + 2, 86], [x - 5, 94]], STEEL_H, 2.6, { op }));
  return s;
}
// alc_shield — 4 · 10 lặp: khiên năng lượng lục giác mờ bao quanh bé (tâm 64,70, r 46): nền bạc hà rất mờ, viền sáng,
// lưới lục giác trong, vệt bóng sáng chạy quanh viền (45°/khung). Không hồng, không tròn mềm.
function alcShield(f) {
  const s = new Svg(S);
  const X = 64, YC = 70, R = 46;
  const H = ngon(X, YC, R, 6, -90);
  s.add(poly(H, MED.c, { sw: 0, op: 0.16 }));
  s.add(poly(ngon(X, YC, R * 0.55, 6, -90), 'none', { sw: 1.4, stroke: MED.l, op: 0.35 }));
  for (let k = 0; k < 6; k++) s.add(line(X + R * 0.55 * Math.cos(rad(-90 + 60 * k)), YC + R * 0.55 * Math.sin(rad(-90 + 60 * k)), H[k][0], H[k][1], MED.l, 1.2, { op: 0.3 }));
  s.add(poly(H, 'none', { sw: 4.4, stroke: C.ink, op: 0.55 }), poly(H, 'none', { sw: 2.4, stroke: MED.c, op: 0.95 }));
  const a = k => [X + R * Math.cos(rad(k)), YC + R * Math.sin(rad(k))];
  const a0 = -150 + f * 60;
  s.add(polyline([a(a0), a(a0 + 30), a(a0 + 60)].map(([x, y]) => [x, y]), C.white, 3, { op: 0.85 }));
  return s;
}

// kit_guardian_kim_50_engine — 8 · 18: lõi thép lục giác bật mở thành 6 tấm giáp, 6 mũi giáo năng lượng cyan phóng ra 6 hướng rồi tách, mờ.
// Vòng ngoài r 54 = mép vùng (game phóng theo 54). Giữa để rỗng cho thấy quái. Kim = cyan #2DE2FF, 0 vàng (AC-092-17-8).
function kimEngine(f) {
  const s = new Svg(S);
  const X = 64;
  const p = (r, a) => [X + r * Math.cos(rad(a)), Y + r * Math.sin(rad(a))];
  const plateR = [12, 22, 31, 36, 38, 40, 42, 44][f];
  const tip = [0, 34, 50, 58, 60, 61, 62, 63][f];
  const tail = [0, 14, 22, 28, 30, 33, 44, 52][f];
  const op = [1, 1, 1, 1, 1, 1, 0.6, 0.25][f];
  const out = [];
  if (f >= 2) out.push(circle(X, Y, 54, 'none', { sw: 5, stroke: C.ink, op: 0.45 }), circle(X, Y, 54, 'none', { sw: 2.4, stroke: CYAN, op: 0.9 }));
  // 6 tấm giáp: mảnh vòng lục giác, vát hai mặt (thép sáng / cyan)
  for (let k = 0; k < 6; k++) {
    const a = -60 + 60 * k;
    const w = 24;
    const q = [p(plateR, a - w), p(plateR + 8, a - w + 4), p(plateR + 8, a), p(plateR + 8, a + w - 4), p(plateR, a + w), p(plateR - 4, a)];
    out.push(poly(q, '#B9D3E6', { sw: 2.6 }), poly([p(plateR + 8, a), p(plateR + 8, a + w - 4), p(plateR, a + w), p(plateR - 4, a)], '#6E93B4', { sw: 0 }));
    out.push(line(...p(plateR + 3, a - w + 7), ...p(plateR + 3, a + w - 7), CYAN, 2.2));
  }
  // 6 mũi giáo giữa các tấm: hai mặt cắt cyan / băng, viền mực
  if (tip) for (let k = 0; k < 6; k++) {
    const a = -90 + 60 * k;
    const mid = tip - (tip - tail) * 0.35;
    const L = p(mid, a - 9), R = p(mid, a + 9);
    out.push(poly([p(tip, a), R, p(tail, a), L], CYAN, { sw: 3 }), poly([p(tip, a), L, p(tail, a)], ICE, { sw: 0 }));
  }
  if (f <= 3) out.push(poly(star(X, Y, [20, 26, 18, 10][f], [6, 7, 5, 3][f], 4), C.white, { sw: 2.4, stroke: CYAN }));
  s.add(gOp(op, out));
  return s;
}

// kit_mage_set_10_engine — 5 · 16 (~310 ms): một tia sét đậm đánh từ trên xuống rồi vỡ mảnh.
// Vẽ ở bán kính 20 (tỉ lệ 0,37) nên nét rất dày: viền mực 9, tím Sét, lõi trắng. Dáng ĐỨNG và hẹp để không che quái;
// T1 là chuỗi sét NẰM NGANG, dài gấp đôi. Khung 01 đứng một mình được (giảm chuyển động).
function setEngineT0(f) {
  const s = new Svg(S);
  const out = [];
  const add = (...p) => out.push(...p);
  // Thu quanh tâm: diện tích thấy được phải nhỏ hơn T1 (kit_mage_set_20 ở bán kính 28).
  const done = () => s.add(g('translate(64 64) scale(0.69) translate(-66 -64)', ...out));
  const SET = '#B266FF', SET_D = '#7746C2';
  const op = [1, 1, 1, 0.85, 0.45][f];
  s.add(s.glow(64, 66, [44, 58, 54, 44, 34][f], SET, [0.55, 0.75, 0.55, 0.35, 0.15][f]));
  const B = [[70, 6], [32, 66], [56, 66], [42, 122], [100, 50], [76, 50], [98, 6]];
  if (f === 0) {
    // Mũi sét chạm: nửa trên của tia + chớp 4 cánh ở điểm đánh.
    const H = [[72, 6], [38, 60], [62, 60], [98, 48], [74, 48], [96, 6]];
    add(poly(H, SET, { sw: 10 }), poly(H, SET, { sw: 0 }), poly([[80, 8], [54, 54], [66, 54], [68, 46], [88, 8]], C.white, { sw: 0 }));
    add(poly(star(58, 78, 28, 9, 4), C.white, { sw: 7 }));
    return done();
  }
  if (f <= 2) {
    add(poly(B, SET, { sw: 10 }), poly(B, SET, { sw: 0 }), poly([[98, 6], [76, 50], [100, 50], [42, 122], [66, 60], [62, 56], [86, 6]], SET_D, { sw: 0 }));
    add(poly(f === 1 ? [[78, 8], [46, 60], [66, 60], [52, 104], [84, 55], [66, 55], [90, 8]] : [[80, 10], [54, 58], [68, 58], [58, 92], [76, 56], [64, 54], [86, 10]], C.white, { sw: 0 }));
    return done();
  }
  // Vỡ: năm mảnh thoi tím lõi trắng văng ra, thu nhỏ rồi tắt.
  const k = f === 3 ? 1 : 0.75, d = f === 3 ? 0 : 6;
  for (const [x, y, a, r] of [[84, 22 - d, 28, 20], [62, 64, 28, 17], [50, 104 + d, 28, 15], [22 - d, 66, 70, 13], [108 + d, 78, -60, 13]]) {
    const q = (m) => [[0, -r * m], [r * 0.5 * m, 0], [0, r * m], [-r * 0.5 * m, 0]];
    add(g(`translate(${x} ${y}) rotate(${a}) scale(${k})`, poly(q(1), SET, { sw: 8, op }), poly(q(1), SET, { sw: 0, op }), poly(q(0.55), C.white, { sw: 0, op })));
  }
  return done();
}

export const WEAPON_GEN = {
  sword_slash: swordSlash,
  sword_hit: swordHit,
  hammer_swing: hammerSwing,
  hammer_slam: hammerSlam,
  hammer_hit: hammerHit,
  wand_bolt: wandBolt,
  wand_hit: wandHit,
  scepter_orb: scepterOrb,
  scepter_blast: scepterBlast,
  crossbow_bolt: crossbowBolt,
  crossbow_hit: crossbowHit,
  cannon_shot: cannonShot,
  cannon_hit: cannonHit,
  shuriken_star: shurikenStar,
  backstab_star: backstabStar,
  flask_lob: flaskLob,
  bubble_shot: bubbleShot,
  shuriken_hit: shurikenHit,
  alc_bubble_pop: alcBubblePop,
  alc_buff_ring: alcBuffRing,
  alc_haste_trail: alcHasteTrail,
  alc_shield: alcShield,
  kit_guardian_kim_50_engine: kimEngine,
  kit_mage_set_10_engine: setEngineT0,
};

// Ghi file khi chạy trực tiếp (import để soát sheet thì không ghi).
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  cleanDir(`sprites/${ATLAS}`);
  let n = 0;
  for (const [clip, c] of Object.entries(WEAPON_CLIPS)) {
    for (let i = 0; i < c.frames; i++) (writeArt(`sprites/${ATLAS}/${clip}_side/${nn(i)}.svg`, String(WEAPON_GEN[clip](i))), n++);
  }
  writeArt(`spec/${ATLAS}.json`, JSON.stringify({ atlas: ATLAS, bundle: 'core', clips: WEAPON_CLIPS }, null, 2) + '\n');
  console.log(`✓ ${ATLAS}: ${n} khung SVG → art/sprites/${ATLAS}/, spec → art/spec/${ATLAS}.json`);
}
