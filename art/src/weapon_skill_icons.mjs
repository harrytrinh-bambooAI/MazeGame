// Icon RIÊNG cho bộ chiêu theo loại vũ khí (IN-59 B, Harry 27/12): 10 chiêu Búa (Hộ vệ) + 15 chiêu Gậy 2 tay (Phù thuỷ)
// + 30 chiêu Xạ thủ cầm Súng / Nỏ / Pháo tia sáng (`_gun` / `_crossbow` / `_beam_cannon`, K-251227-162).
// Heather (DES-2), K-251227-157. Tên khung = id chiêu trong classKit.json khối weaponSkills (`<id gốc>_hammer` / `<id gốc>_scepter`).
// Chuẩn: Docs/design/CLASS-KIT-ICONS.md (viền #14122B, cel-shading 2 tông + vệt sáng, màu theo hệ, mỗi chiêu một hình bóng).
// "Cùng họ" với chiêu gốc (giữ ý hình chính) + dấu vũ khí rõ: Búa = đầu búa khối nặng, mảng lớn; Gậy 2 tay = cầu phép to trên ngàm vàng.
// Gọi từ skills_packs.mjs → atlas icons_skills. Dev đổi kitIconFrame ưu tiên khung này nếu có (Designer không sửa src/).
import { C, bolt, circle, ellipse, g, line, ngon, path, poly, polyline, rect, star } from './lib.mjs';

const EARTH = '#B07A4A', EARTH_D = '#6E4A2E', EARTH_L = '#E0B07A';
const ICE = '#7FE9FF', ICE_D = '#2FA8FF', ICE_L = '#DDFBFF';
const WATER = '#2F9BFF', WATER_D = '#1B5FC2';
const VOLT = '#B266FF', VOLT_L = '#D9B3FF', STORM = '#3B2C66';
const GOLD_L = '#FFF6C8', GOLD_D = '#B88400', HEAL = '#7CFF8A';
const rad = (d) => (d * Math.PI) / 180;
const inkLine = (p, color, w = 3.5) => [polyline(p, C.ink, w + 3.5), polyline(p, color, w)];
const inkPath = (d, color, w = 3.5) => [path(d, 'none', { sw: w + 3.5, stroke: C.ink }), path(d, 'none', { sw: w, stroke: color })];
const fatBolt = (x, y, h, w, fill) =>
  poly([[x + w * 0.2, y], [x + w, y], [x + w * 0.55, y + h * 0.42], [x + w * 0.95, y + h * 0.42], [x + w * 0.05, y + h], [x + w * 0.35, y + h * 0.55], [x - w * 0.05, y + h * 0.55]], fill, { sw: 2.5 });
const stunStars = (cx, cy, rx) => [-1, 0, 1].map((k) => poly(star(cx + k * rx, cy - (k === 0 ? 3 : 0), 4.2, 1.8, 4), C.gold, { sw: 1.6 }));

// Bảng màu búa theo hệ: Kim = thép bạc + chỏm vàng + đai cyan; Thổ = búa đá nâu + chỏm nâu đậm + đai cam.
const HAMMER = {
  kim: { hi: C.steelHi, lo: C.steelL, cap: C.gold, capD: GOLD_D, band: C.cyan },
  tho: { hi: EARTH_L, lo: EARTH, cap: EARTH_D, capD: '#4A3020', band: C.orange },
};
/** Búa 2 tay: đầu búa khối nặng (ngang, tâm tại cx,cy) + cán gỗ đi xuống `len`; xoay `rot` độ quanh tâm đầu búa. */
const hammer = (cx, cy, rot, line_, sc = 1, len = 22) => {
  const p = HAMMER[line_];
  const head = [[-18, -11], [-14, -13], [14, -13], [18, -11], [18, 11], [14, 13], [-14, 13], [-18, 11]];
  return g(`translate(${cx} ${cy}) rotate(${rot}) scale(${sc})`,
    ...inkLine([[0, 12], [0, 12 + len]], C.wood, 5.5),
    rect(-4, 10 + len, 8, 6, p.capD, { sw: 2.5 }),
    poly(head, p.hi, { sw: 4 }),
    poly([[-18, 2], [18, 2], [18, 11], [14, 13], [-14, 13], [-18, 11]], p.lo, { sw: 0 }),
    poly([[13, -13], [14, -13], [18, -11], [18, 11], [14, 13], [13, 13]], p.cap, { sw: 0 }),
    poly([[-13, -13], [-14, -13], [-18, -11], [-18, 11], [-14, 13], [-13, 13]], p.cap, { sw: 0 }),
    poly(head, 'none', { sw: 4 }),
    line(-12, -12, -12, 12, C.ink, 2), line(12, -12, 12, 12, C.ink, 2),
    rect(-5, 6, 10, 8, p.band, { sw: 2.5 }),
    line(-9, -7, 4, -7, C.white, 2.4, { op: 0.85 }));
};

// Bảng màu cầu phép theo hệ.
const ORB = {
  lua: { c: C.orange, d: '#B84A00', l: C.gold },
  bang: { c: ICE, d: ICE_D, l: ICE_L },
  nuoc: { c: WATER, d: WATER_D, l: ICE },
  set: { c: VOLT, d: STORM, l: VOLT_L },
};
/** Đầu gậy 2 tay: cầu phép to (r) trên ngàm vàng 3 chấu, cán ngắn chéo xuống trái. Dấu vũ khí chung của 15 icon Gậy 2 tay. */
const orb = (x, y, r, line_) => {
  const o = ORB[line_];
  return [
    ...inkLine([[x - r * 0.15, y + r * 1.1], [x - r * 1.05, y + r * 2.4]], C.wood, 4.5),
    poly([[x - r * 0.75, y + r * 0.45], [x + r * 0.75, y + r * 0.45], [x + r * 0.35, y + r * 1.25], [x - r * 0.35, y + r * 1.25]], C.gold, { sw: 2.5 }),
    poly([[x - r * 1.3, y - r * 0.6], [x - r * 0.5, y + r * 0.75], [x - r * 1.05, y + r * 0.85]], C.gold, { sw: 2.2 }),
    poly([[x + r * 1.3, y - r * 0.6], [x + r * 0.5, y + r * 0.75], [x + r * 1.05, y + r * 0.85]], C.gold, { sw: 2.2 }),
    circle(x, y, r, o.c, { sw: 3.5 }),
    path(`M${x + r * 0.95} ${y - r * 0.2} A${r} ${r} 0 0 1 ${x - r * 0.4} ${y + r * 0.92} A${r * 0.9} ${r * 0.9} 0 0 0 ${x + r * 0.95} ${y - r * 0.2}Z`, o.d, { sw: 0, op: 0.75 }),
    circle(x, y, r, 'none', { sw: 3.5 }),
    circle(x - r * 0.35, y - r * 0.35, r * 0.3, o.l), circle(x - r * 0.42, y - r * 0.45, r * 0.12, C.white),
  ];
};
/** Gậy 2 tay góc dưới trái (vị trí chuẩn của 15 icon). */
const scepter = (line_) => orb(14, 46, 9.5, line_);

// ---------------------------------------------------------------- XẠ THỦ (K-251227-162): Súng / Nỏ / Pháo tia sáng
// Dấu vũ khí cố định góc dưới trái (cùng chỗ cầu phép Gậy 2 tay), hướng lên phải: Súng = nòng súng nhỏ; Nỏ = cánh nỏ + mũi tên nặng; Pháo = nòng pháo tia sáng.
const LEAF = '#9BFF3C', LEAF_D = '#2F8F4E', LEAF_P = '#E6FFB0', WIND = '#A8FFE6', WIND_D = '#3FCFB0', THORN = '#3FAF5E';
const gunMark = () => g('translate(13 49) rotate(-35)',
  poly([[-5, 2], [2, 2], [0, 13], [-7, 13]], C.wood, { sw: 2.2 }),
  rect(-9, -4.5, 25, 9, C.steelL, { sw: 2.5 }), rect(-9, 0.5, 25, 4, C.steel),
  rect(15, -3.5, 6, 7, C.armor, { sw: 2.2 }), rect(-9, -4.5, 25, 9, 'none', { sw: 2.5 }),
  line(-7, -2.2, 12, -2.2, C.white, 1.5, { op: 0.85 }));
const crossbowMark = () => g('translate(14 47) rotate(-45)',
  rect(-14, -3, 22, 6, C.wood, { sw: 2.2 }),
  path('M5 -15 Q13 0 5 15', 'none', { sw: 8.5, stroke: C.ink }), path('M5 -15 Q13 0 5 15', 'none', { sw: 4.5, stroke: C.steelL }),
  polyline([[5, -15], [-5, 0], [5, 15]], C.white, 1.6),
  line(-5, 0, 13, 0, C.ink, 5), line(-5, 0, 13, 0, C.gold, 2.4),
  poly([[22, 0], [12, -6], [14, 0], [12, 6]], C.steelHi, { sw: 2.2 }));
const cannonMark = () => g('translate(12 49) rotate(-35)',
  poly([[-6, 4], [2, 4], [0, 13], [-8, 13]], C.armor, { sw: 2.2 }),
  rect(-11, -6, 24, 12, C.armor, { sw: 2.5 }), rect(-11, 1, 24, 5, '#151A30'),
  rect(-5, -6, 3.5, 12, C.cyan, { sw: 1.5 }), rect(3, -6, 3.5, 12, C.cyan, { sw: 1.5 }),
  rect(13, -7.5, 5, 15, C.steelL, { sw: 2.2 }),
  circle(22, 0, 5.5, C.cyan, { sw: 2 }), circle(22, 0, 2.4, C.white));
/** Viên đạn súng (tâm x,y, góc a độ) + vệt khói phía sau. */
const bullet = (x, y, a, trail = WIND) => g(`translate(${x} ${y}) rotate(${a})`,
  line(-16, 0, -6, 0, trail, 2.4, { op: 0.8 }),
  path('M-6 -3.6 L3 -3.6 Q8.5 -3.6 8.5 0 Q8.5 3.6 3 3.6 L-6 3.6Z', C.gold, { sw: 2 }),
  rect(-6, -3.6, 3, 7.2, GOLD_D), line(-3, -1.8, 4, -1.8, C.white, 1.2, { op: 0.9 }));
/** Mũi tên nỏ nặng: thân dày, đầu thép rộng, đuôi cánh vuông. */
const heavyBolt = (x1, y1, x2, y2, fin = C.steelL) => {
  const a = Math.atan2(y2 - y1, x2 - x1), hx = Math.cos(a), hy = Math.sin(a);
  const bx = x2 - hx * 11, by = y2 - hy * 11;
  return [poly([[x1, y1], [x1 + hx * 10 - hy * 6, y1 + hy * 10 + hx * 6], [x1 + hx * 10, y1 + hy * 10], [x1 + hx * 10 + hy * 6, y1 + hy * 10 - hx * 6]], fin, { sw: 1.8 }),
    ...inkLine([[x1, y1], [bx, by]], C.wood, 4),
    poly([[x2, y2], [bx - hy * 7, by + hx * 7], [bx + hx * 3, by + hy * 3], [bx + hy * 7, by - hx * 7]], C.steelHi, { sw: 2.4 })];
};
/** Tia pháo: viền mực + màu hệ + lõi trắng, đầu tia loé. */
const beam = (x1, y1, x2, y2, col, w = 6) => [polyline([[x1, y1], [x2, y2]], C.ink, w + 4), polyline([[x1, y1], [x2, y2]], col, w),
  polyline([[x1, y1], [x2, y2]], C.white, w * 0.35), circle(x2, y2, w * 0.75, C.white, { sw: 2 })];
/** Cầu năng lượng pháo rơi (đạn pháo). */
const shell = (x, y, a, col) => g(`translate(${x} ${y}) rotate(${a})`, line(-14, 0, -4, 0, col, 4, { op: 0.75 }), circle(0, 0, 5, col, { sw: 2.2 }), circle(-1, -1, 2, C.white));
const burst = (x, y, r, col) => [poly(star(x, y, r, r * 0.45, 8), col, { sw: 2.2 }), poly(star(x, y, r * 0.45, r * 0.2, 4), C.white, { sw: 0 })];
// Hình gốc dùng lại (cùng họ với icon chiêu gốc class_kit_icons*.mjs), vẽ trong toạ độ 64 rồi đặt bằng transform.
const leafShape = () => [path('M10 54 Q8 20 38 8 Q56 26 40 52 Q24 62 10 54Z', LEAF, { sw: 4 }), path('M10 54 Q24 34 38 8', 'none', { sw: 3, stroke: LEAF_D }), poly([[26, 30], [38, 38], [26, 46]], LEAF_D, { sw: 0, op: 0.4 })];
const windSpirals = (xs, y0 = 20) => xs.flatMap((x) => inkPath(`M${x} ${y0} Q${x + 10} ${y0 + 6} ${x + 4} ${y0 + 12} Q${x - 2} ${y0 + 18} ${x + 8} ${y0 + 24}`, WIND, 2.5));
const trap = (cx, cy, rx, ry, spikes = 6) => {
  const out = [ellipse(cx, cy, rx, ry, LEAF_D, { sw: 4 }), ellipse(cx, cy, rx * 0.58, ry * 0.5, C.armor, { sw: 3 }),
    ...inkPath(`M${cx - rx * 0.85} ${cy - 2} Q${cx - rx * 0.4} ${cy - ry * 1.5} ${cx} ${cy} Q${cx + rx * 0.45} ${cy - ry * 1.6} ${cx + rx * 0.85} ${cy - 2}`, LEAF, 4)];
  for (let k = 0; k < spikes; k++) { const a = rad(k * (360 / spikes) + 15), x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; out.push(poly([[x - 3, y + 2], [x + Math.cos(a) * 4, y - 9], [x + 3, y + 2]], LEAF_P, { sw: 1.8 })); }
  return out;
};
const body = (dx = 0) => {
  const P = [[20, 8], [44, 8], [48, 26], [44, 58], [20, 58], [16, 26]].map(([x, y]) => [x + dx, y]);
  return [poly(P, C.steel, { sw: 4 }), poly([[32, 8], [44, 8], [48, 26], [44, 58], [32, 58]].map(([x, y]) => [x + dx, y]), C.armor, { sw: 0 }), poly(P, 'none', { sw: 4 })];
};
const TORNADO = 'M4 8 Q32 0 60 10 Q52 20 44 28 Q36 38 40 48 Q42 56 34 61 Q32 52 28 46 Q20 36 18 26 Q12 16 4 8 Z';
const tornado = (tf, ring = C.ink) => g(tf,
  path(TORNADO, WIND, { sw: 3.5 }),
  path('M34 6 Q48 6 60 10 Q52 20 44 28 Q36 38 40 48 Q42 56 34 61 Q36 48 34 40 Q38 28 34 6 Z', WIND_D, { sw: 0, op: 0.75 }),
  path(TORNADO, 'none', { sw: 3.5 }),
  ...[[15, 22, 32], [26, 14, 31], [37, 9, 32], [48, 5, 37]].map(([y, w, cx]) => path(`M${cx - w} ${y - 2} Q${cx} ${y + 5} ${cx + w} ${y - 2}`, 'none', { sw: 2.5, stroke: ring })),
  path('M10 10 Q30 6 50 10', 'none', { sw: 2, stroke: C.white, op: 0.8 }));
const seed = (tf) => g(tf,
  poly(star(32, 34, 29, 15, 8, -90), C.gold, { sw: 3 }), poly(star(32, 34, 20, 11, 8, -67.5), C.orange, { sw: 0 }),
  path('M20 34 Q20 50 32 54 Q44 50 44 34 Z', EARTH, { sw: 3 }), path('M32 34 Q44 34 44 34 Q44 50 32 54 Z', EARTH_D, { sw: 0 }),
  path('M20 34 Q20 50 32 54 Q44 50 44 34 Z', 'none', { sw: 3 }), path('M16 34 Q18 22 32 22 Q46 22 48 34 Z', '#2F8F4E', { sw: 3 }),
  line(32, 22, 34, 14, C.ink, 4), line(32, 22, 34, 14, C.wood, 2), line(24, 38, 25, 46, EARTH_L, 2));
const thorn = (x, top, bend, base = 56, tip = C.lime, sc = 1) => {
  const out = [path(`M${x - 7 * sc} ${base} Q${x + bend - 2} ${(base + top) / 2} ${x + bend * 0.6} ${top} Q${x + bend + 4 * sc} ${(base + top) / 2} ${x + 7 * sc} ${base} Z`, THORN, { sw: 3 }),
    path(`M${x - 2} ${base - 2} Q${x + bend - 1} ${(base + top) / 2} ${x + bend * 0.6} ${top + 6}`, 'none', { sw: 1.8, stroke: tip })];
  for (const t of [0.35, 0.65]) { const y = base - (base - top) * t, cx = x + bend * t, w = 8 * sc; out.push(poly([[cx - 4, y + 1], [cx - 4 - w, y - 4], [cx - 4, y - 4]], tip, { sw: 1.8 }), poly([[cx + 4, y - 1], [cx + 4 + w, y - 6], [cx + 4, y - 6]], tip, { sw: 1.8 })); }
  return out;
};
const storm = (cx, cy, R, core = C.armor) => {
  const out = [];
  for (let k = 0; k < 4; k++) {
    const a = rad(k * 90), p = (r, da) => [cx + Math.cos(a + da) * r, cy + Math.sin(a + da) * r];
    const [x0, y0] = p(R * 0.21, 0), [x1, y1] = p(R * 0.64, 0.9), [x2, y2] = p(R, 1.9);
    out.push(...inkPath(`M${x0} ${y0} Q${x1} ${y1} ${x2} ${y2}`, k % 2 ? WIND_D : WIND, 4));
  }
  out.push(circle(cx, cy, 7, core, { sw: 3 }), circle(cx, cy, 3, core === C.armor ? WIND : C.white));
  return out;
};
const DIR = Math.atan2(22 - 46, 60 - 4) * 180 / Math.PI; // hướng xuyên lá của chiêu gốc

export function addWeaponSkillIcons(icon) {
  // ================================================================ HỘ VỆ CẦM BÚA · ⚔️ KIM / ⛰️ THỔ
  // Giáp Búa Kim (Kim 10, giáp 360°): vòng lục giác giáp thép kín quanh búa đứng, sao vàng trên đầu búa (họ Khiên Sao).
  icon('kit_guardian_kim_10_hammer', (s) => {
    s.add(s.glow(32, 32, 30, C.cyan, 0.4));
    s.add(poly(ngon(32, 32, 28, 6, -90), 'none', { sw: 10, stroke: C.ink }), poly(ngon(32, 32, 28, 6, -90), 'none', { sw: 5, stroke: C.steelHi }));
    s.add(poly(ngon(32, 32, 28, 6, -90), 'none', { sw: 1.6, stroke: C.cyan }));
    s.add(hammer(32, 24, 0, 'kim', 0.85, 20));
    s.add(poly(star(32, 24, 6.5, 2.4, 4), C.gold, { sw: 1.8 }));
  });
  // Giáp Đá Nặng (Thổ 10): 6 tảng đá dày ghép vòng kín quanh búa đá đứng (họ Giáp Đá).
  icon('kit_guardian_tho_10_hammer', (s) => {
    s.add(s.glow(32, 32, 30, EARTH_L, 0.4));
    for (let k = 0; k < 6; k++) {
      const a = rad(k * 60 - 90), x = 32 + Math.cos(a) * 23, y = 32 + Math.sin(a) * 23;
      s.add(poly(ngon(x, y, 9.5, 5, k * 60), k % 2 ? EARTH : EARTH_L, { sw: 3 }), poly(ngon(x, y, 9.5, 5, k * 60).slice(1, 4).concat([[x, y]]), EARTH_D, { sw: 0, op: 0.5 }));
    }
    s.add(hammer(32, 25, 0, 'tho', 0.8, 18));
  });
  // Búa Lao (Kim 20, lao ngắn húc văng): búa nằm ngang lao phải, vạch tốc độ cyan, chớp va chạm ở đầu (họ Lao Kim).
  icon('kit_guardian_kim_20_hammer', (s) => {
    s.add(s.glow(40, 32, 28, C.cyan, 0.4));
    for (const [y, x] of [[18, 4], [46, 6]]) s.add(...inkLine([[x, y], [x + 16, y]], C.cyan, 3));
    s.add(poly(star(54, 32, 11, 5, 8), C.gold, { sw: 2.5 }), circle(54, 32, 3.5, C.white));
    s.add(hammer(38, 32, -90, 'kim', 1, 22));
  });
  // Chấn Địa (Thổ 20, nện rộng choáng lâu): búa đá dộng thẳng xuống, sóng chấn elip rộng hết khung + sao choáng (họ Nện Đất).
  icon('kit_guardian_tho_20_hammer', (s) => {
    s.add(s.glow(32, 48, 30, EARTH_L, 0.4));
    s.add(ellipse(32, 52, 30, 9, 'none', { sw: 6.5, stroke: C.ink }), ellipse(32, 52, 30, 9, 'none', { sw: 3, stroke: C.orange }));
    s.add(ellipse(32, 52, 19, 5.5, EARTH, { sw: 3 }));
    for (const [x, y] of [[6, 40], [58, 40]]) s.add(poly(ngon(x, y, 4, 5), EARTH_L, { sw: 2 }));
    s.add(hammer(32, 40, 180, 'tho', 0.95, 22));
  });
  // Búa Neo (Kim 30, chắn rộng phía trước): búa cắm đầu xuống giữa, tấm chắn ngang rất rộng sau lưng (họ Khiên Neo).
  icon('kit_guardian_kim_30_hammer', (s) => {
    s.add(s.glow(32, 30, 30, C.cyan, 0.35));
    s.add(poly([[2, 16], [62, 16], [58, 40], [6, 40]], C.armor, { sw: 4 }), poly([[32, 16], [62, 16], [58, 40], [32, 40]], '#1A2036', { sw: 0 }), poly([[2, 16], [62, 16], [58, 40], [6, 40]], 'none', { sw: 4 }));
    s.add(line(8, 21, 56, 21, C.cyan, 2.2), line(10, 35, 54, 35, C.cyan, 1.6, { op: 0.7 }));
    s.add(poly([[2, 58], [62, 58], [58, 53], [6, 53]], C.steel, { sw: 3 }));
    s.add(hammer(32, 46, 180, 'kim', 0.85, 24));
  });
  // Tường Búa Đá (Thổ 30, tường đá rộng): bức tường đá 2 hàng rộng hết khung, búa đá đập xuống đỉnh tường (họ Tường Đá).
  icon('kit_guardian_tho_30_hammer', (s) => {
    s.add(s.glow(32, 44, 30, EARTH_L, 0.4));
    for (const [y, off] of [[36, 0], [47, 7]]) for (let x = -8 + off; x < 62; x += 15) s.add(rect(x, y, 14, 11, (x + y) % 2 ? EARTH : EARTH_L, { sw: 3 }));
    s.add(poly([[0, 58], [64, 58], [64, 62], [0, 62]], EARTH_D, { sw: 2.5 }));
    s.add(hammer(32, 20, 180, 'tho', 0.85, 18));
    s.add(...inkLine([[16, 30], [10, 24]], C.orange, 2.5), ...inkLine([[48, 30], [54, 24]], C.orange, 2.5));
  });
  // Búa Kim Bổ (Kim 40, bổ lớn đau): búa giơ chéo bổ xuống, vệt trăng khuyết vàng lớn quét theo (họ Chém Kim).
  icon('kit_guardian_kim_40_hammer', (s) => {
    s.add(s.glow(32, 32, 30, C.gold, 0.4));
    s.add(path('M6 50 A30 30 0 0 1 46 6 A24 24 0 0 0 14 50Z', C.gold, { sw: 3.5 }), path('M10 50 A26 26 0 0 1 40 10', 'none', { sw: 2, stroke: GOLD_L }));
    s.add(hammer(42, 22, 45, 'kim', 1, 22));
    s.add(poly(star(20, 54, 7, 3, 4), C.white, { sw: 1.8 }));
  });
  // Địa Chấn (Thổ 40, rung rộng choáng): khe nứt chữ Z xuyên ngang đất, búa đá đập giữa, đá bật lên + sao choáng (họ Động Đất).
  icon('kit_guardian_tho_40_hammer', (s) => {
    s.add(s.glow(32, 44, 30, EARTH_L, 0.4));
    s.add(poly([[0, 46], [64, 46], [64, 62], [0, 62]], EARTH, { sw: 3 }));
    s.add(...inkLine([[2, 54], [20, 50], [28, 58], [40, 50], [48, 58], [62, 52]], C.orange, 3));
    for (const [x, y] of [[8, 38], [56, 36]]) s.add(poly(ngon(x, y, 5, 5, 15), EARTH_L, { sw: 2.2 }));
    s.add(hammer(32, 34, 180, 'tho', 0.8, 18));
    s.add(...stunStars(32, 8, 13));
  });
  // Búa Hộ Thần (Kim 50, hồi đội + giáp ngắn): vòm vàng toả tia, búa đứng giữa, dấu cộng xanh hồi máu (họ Hộ Thần Ánh Sáng).
  icon('kit_guardian_kim_50_hammer', (s) => {
    s.add(s.glow(32, 32, 30, C.gold, 0.5));
    for (let k = 0; k < 8; k++) { const a = rad(k * 45 + 22); s.add(...inkLine([[32 + Math.cos(a) * 21, 32 + Math.sin(a) * 21], [32 + Math.cos(a) * 29, 32 + Math.sin(a) * 29]], C.gold, 3)); }
    s.add(poly(ngon(32, 32, 21, 8, -90 + 22.5), GOLD_L, { sw: 4 }));
    s.add(hammer(32, 25, 0, 'kim', 0.75, 18));
    s.add(poly([[46, 40], [50, 40], [50, 44], [54, 44], [54, 48], [50, 48], [50, 52], [46, 52], [46, 48], [42, 48], [42, 44], [46, 44]], HEAL, { sw: 2.2 }));
  });
  // Núi Đổ (Thổ 50, dộng rộng choáng): ngọn núi đá đỉnh tuyết, búa đá khổng lồ đập đỉnh, đá vỡ văng 2 bên (họ Núi Chắn).
  icon('kit_guardian_tho_50_hammer', (s) => {
    s.add(s.glow(32, 40, 30, EARTH_L, 0.4));
    s.add(poly([[2, 60], [26, 30], [38, 30], [62, 60]], EARTH, { sw: 4 }), poly([[32, 30], [38, 30], [62, 60], [32, 60]], EARTH_D, { sw: 0, op: 0.6 }), poly([[2, 60], [26, 30], [38, 30], [62, 60]], 'none', { sw: 4 }));
    s.add(poly([[22, 35], [42, 35], [46, 41], [18, 41]], C.white, { sw: 2.5 }));
    for (const [x, y] of [[8, 34], [56, 32], [12, 22]]) s.add(poly(ngon(x, y, 4, 5, 10), EARTH_L, { sw: 2 }));
    s.add(hammer(32, 16, 180, 'tho', 0.85, 12));
  });

  // ================================================================ PHÙ THUỶ CẦM GẬY 2 TAY · 🔥 LỬA / ❄️ BĂNG-NƯỚC / ⚡ SÉT
  // Cầu Lửa Khổng Lồ (Lửa 10): cầu lửa rất to góc trên phải, vòng nổ quanh, gậy cầu lửa góc dưới trái (họ Cầu Lửa).
  icon('kit_mage_lua_10_scepter', (s) => {
    s.add(s.glow(40, 26, 30, C.orange, 0.5));
    s.add(poly(star(40, 25, 24, 15, 10, -72), C.gold, { sw: 3 }));
    s.add(circle(40, 25, 16, C.orange, { sw: 4 }), circle(42, 23, 10, C.gold), circle(43, 22, 5, GOLD_L));
    s.add(...scepter('lua'));
  });
  // Tia Băng Nặng (Băng 10, choáng lâu): giáo băng dày phóng chéo lên phải từ gậy, sao choáng ở mũi (họ Tia Băng).
  icon('kit_mage_bang_10_scepter', (s) => {
    s.add(s.glow(36, 28, 30, ICE, 0.45));
    s.add(poly([[22, 40], [50, 8], [60, 4], [56, 14], [28, 46]], ICE_L, { sw: 4 }), poly([[25, 43], [53, 11], [56, 14], [28, 46]], ICE_D, { sw: 0, op: 0.6 }), poly([[22, 40], [50, 8], [60, 4], [56, 14], [28, 46]], 'none', { sw: 4 }));
    s.add(...stunStars(48, 30, 8));
    s.add(...scepter('bang'));
  });
  // Tia Sét Lớn (Sét 10, choáng lâu): tia sét dày từ gậy tới cầu điện lớn góc trên phải, vòng tia choáng (họ Tia Sét).
  icon('kit_mage_set_10_scepter', (s) => {
    s.add(s.glow(42, 22, 30, VOLT, 0.45));
    s.add(...inkLine(bolt(20, 40, 38, 26, 4, 5, 3), C.gold, 4.5));
    for (let k = 0; k < 6; k++) { const a = rad(k * 60); s.add(...inkLine([[44 + Math.cos(a) * 14, 20 + Math.sin(a) * 14], [44 + Math.cos(a) * 20, 20 + Math.sin(a) * 20]], C.gold, 2.2)); }
    s.add(circle(44, 20, 12, VOLT, { sw: 3.5 }), circle(45, 19, 7, VOLT_L), circle(46, 18, 3, C.white));
    s.add(...scepter('set'));
  });
  // Lửa Nảy Nặng (Lửa 20, nảy ít mạnh): 1 cú nảy cung lớn, 2 cầu lửa to (họ Lửa Nảy).
  icon('kit_mage_lua_20_scepter', (s) => {
    s.add(s.glow(38, 30, 30, C.orange, 0.35));
    s.add(...inkPath('M22 38 Q30 4 40 34 Q48 10 58 22', C.orange, 3));
    for (const [x, y, r] of [[40, 34, 10], [54, 18, 9]]) s.add(circle(x, y, r, C.orange, { sw: 3.5 }), circle(x + 1, y - 1, r * 0.6, C.gold), circle(x + 1, y - 1, r * 0.28, GOLD_L));
    s.add(ellipse(40, 58, 10, 2.5, C.ink, { op: 0.4 }));
    s.add(...scepter('lua'));
  });
  // Vòng Băng Rộng (Băng 20): vòng elip băng rộng hết khung, 8 gai băng, gậy cầu băng giữa vòng (họ Vòng Băng).
  icon('kit_mage_bang_20_scepter', (s) => {
    s.add(s.glow(32, 42, 30, ICE, 0.45));
    s.add(ellipse(32, 46, 30, 13, 'none', { sw: 7, stroke: C.ink }), ellipse(32, 46, 30, 13, 'none', { sw: 3.5, stroke: ICE }));
    for (let k = 0; k < 8; k++) { const a = rad(k * 45), x = 32 + Math.cos(a) * 30, y = 46 + Math.sin(a) * 13; s.add(poly([[x - 3.5, y + 2], [x, y - 9], [x + 3.5, y + 2]], k % 2 ? ICE : ICE_L, { sw: 2 })); }
    s.add(...orb(34, 22, 11, 'bang'));
  });
  // Sét Chuỗi Nặng (Sét 20, nảy mạnh): tia sét dày nối 2 quái-mục tiêu lớn (họ Sét Chuỗi).
  icon('kit_mage_set_20_scepter', (s) => {
    s.add(s.glow(40, 28, 30, VOLT, 0.4));
    s.add(...inkLine(bolt(22, 38, 36, 14, 3, 4, 2), C.gold, 4.5), ...inkLine(bolt(36, 14, 54, 40, 3, 4, 5), C.gold, 4.5));
    for (const [x, y] of [[36, 14], [54, 40]]) s.add(poly(ngon(x, y, 8.5, 6), STORM, { sw: 3 }), circle(x, y, 2.6, C.eye));
    s.add(...scepter('set'));
  });
  // Mưa Lửa Lớn (Lửa 30): 4 thiên thạch lửa to rơi xuống vệt đất cháy rộng (họ Mưa Lửa).
  icon('kit_mage_lua_30_scepter', (s) => {
    s.add(s.glow(38, 34, 30, C.orange, 0.4));
    s.add(poly([[26, 58], [64, 58], [62, 52], [28, 52]], '#5A1E0A', { sw: 3 }), line(30, 54, 60, 54, C.orange, 2));
    for (const [x, y, r] of [[30, 16, 6], [44, 10, 7], [58, 20, 6], [46, 34, 7]]) {
      s.add(path(`M${x - r} ${y} Q${x} ${y - r * 3.2} ${x + r} ${y} A${r} ${r} 0 0 1 ${x - r} ${y}Z`, C.orange, { sw: 2.8 }), circle(x, y + 1, r * 0.55, C.gold));
    }
    s.add(...scepter('lua'));
  });
  // Tường Băng Dày (Băng 30): bức tường băng khối dày 2 lớp rộng hết khung, đỉnh 4 mũi nhọn (họ Tường Băng).
  icon('kit_mage_bang_30_scepter', (s) => {
    s.add(s.glow(38, 30, 30, ICE, 0.4));
    s.add(poly([[22, 44], [22, 18], [30, 8], [38, 18], [46, 6], [54, 18], [62, 10], [62, 44]], ICE, { sw: 4 }));
    s.add(poly([[42, 44], [42, 14], [46, 6], [54, 18], [62, 10], [62, 44]], ICE_D, { sw: 0, op: 0.55 }));
    s.add(poly([[22, 44], [22, 18], [30, 8], [38, 18], [46, 6], [54, 18], [62, 10], [62, 44]], 'none', { sw: 4 }));
    s.add(line(28, 22, 28, 38, C.white, 2.2, { op: 0.9 }), line(22, 32, 62, 32, ICE_D, 2));
    s.add(poly([[20, 46], [64, 46], [64, 52], [20, 52]], ICE_D, { sw: 3 }));
    s.add(...scepter('bang'));
  });
  // Lưới Điện Rộng (Sét 30): lưới thoi điện phối cảnh rộng hết khung, cầu điện trên cao chiếu xuống (họ Lưới Điện).
  icon('kit_mage_set_30_scepter', (s) => {
    s.add(s.glow(32, 44, 30, VOLT, 0.4));
    s.add(poly([[32, 32], [64, 46], [32, 62], [0, 46]], STORM, { sw: 3.5 }));
    for (const t of [0.33, 0.66]) {
      s.add(line(32 + 32 * t, 32 + 14 * t, 32 * t, 46 + 16 * t, VOLT_L, 2), line(32 - 32 * t, 32 + 14 * t, 64 - 32 * t, 46 + 16 * t, VOLT_L, 2));
    }
    for (const [x, y] of [[32, 47], [21, 42], [43, 42], [21, 52], [43, 52]]) s.add(poly(star(x, y, 3.6, 1.4, 4), C.gold, { sw: 1.2 }));
    s.add(...inkLine(bolt(32, 26, 32, 40, 2, 3, 4), C.gold, 3));
    s.add(...orb(32, 13, 10, 'set'));
  });
  // Bão Lửa Lớn (Lửa 40): lốc lửa phễu rất rộng 3 tầng chiếm phải khung, tàn lửa bay (họ Bão Lửa).
  icon('kit_mage_lua_40_scepter', (s) => {
    s.add(s.glow(40, 30, 30, C.orange, 0.45));
    const cols = [C.gold, C.orange, C.gold, C.orange];
    [[18, 4, 64, 13], [22, 17, 60, 13], [28, 30, 56, 12], [34, 42, 50, 11]].forEach(([x1, y, x2, h], k) => {
      s.add(poly([[x1, y], [x2, y - 2 * (k % 2)], [x2 - 4, y + h], [x1 + 5, y + h]], cols[k], { sw: 3.2 }));
    });
    s.add(poly([[38, 53], [46, 53], [42, 61]], C.orange, { sw: 2.5 }));
    s.add(...scepter('lua'));
  });
  // Sóng Nước Lớn (Nước 40, rất rộng): con sóng khổng lồ cao vút cuộn bọt, đổ phải hết khung (họ Sóng Nước).
  icon('kit_mage_bang_40_scepter', (s) => {
    s.add(s.glow(38, 30, 30, WATER, 0.45));
    s.add(path('M20 58 Q22 22 44 6 Q64 4 62 22 Q54 14 46 20 Q38 30 46 40 Q56 46 64 40 L64 58Z', WATER, { sw: 4 }));
    s.add(path('M46 20 Q38 30 46 40 Q56 46 64 40 L64 58 L40 58 Q30 40 46 20Z', WATER_D, { sw: 0, op: 0.6 }));
    s.add(path('M20 58 Q22 22 44 6 Q64 4 62 22 Q54 14 46 20 Q38 30 46 40 Q56 46 64 40 L64 58Z', 'none', { sw: 4 }));
    s.add(...inkPath('M44 8 Q60 4 61 18', C.white, 3));
    for (const [x, y] of [[30, 10], [24, 20]]) s.add(circle(x, y, 2.8, ICE_L, { sw: 1.8 }));
    s.add(...scepter('nuoc'));
  });
  // Mưa Sét Lớn (Sét 40): đám mây giông rất rộng, 4 tia sét đặc giáng xuống (họ Mưa Sét).
  icon('kit_mage_set_40_scepter', (s) => {
    s.add(s.glow(38, 28, 30, VOLT, 0.4));
    s.add(path('M4 22 Q4 10 16 12 Q20 2 34 6 Q44 0 52 8 Q64 8 62 20 Q62 26 54 26 L10 26 Q4 26 4 22Z', STORM, { sw: 4 }));
    s.add(path('M10 14 Q18 8 26 12', 'none', { sw: 2, stroke: VOLT }));
    for (const [x, h] of [[24, 22], [36, 30], [48, 24], [58, 18]]) s.add(fatBolt(x - 4, 24, h, 9, C.gold));
    s.add(...scepter('set'));
  });
  // Núi Lửa Khổng Lồ (Lửa 50): núi lửa rộng hết đáy, cột dung nham to phun cao + đá lửa (họ Núi Lửa).
  icon('kit_mage_lua_50_scepter', (s) => {
    s.add(s.glow(40, 26, 30, C.orange, 0.45));
    s.add(poly([[22, 62], [34, 30], [50, 30], [64, 62]], '#6E3A22', { sw: 4 }), poly([[42, 30], [50, 30], [64, 62], [42, 62]], '#4A2414', { sw: 0, op: 0.7 }), poly([[22, 62], [34, 30], [50, 30], [64, 62]], 'none', { sw: 4 }));
    s.add(path('M36 32 Q30 14 38 2 L46 2 Q54 14 48 32Z', C.orange, { sw: 3.5 }), path('M39 30 Q36 16 41 6 L44 6 Q48 16 45 30Z', C.gold, { sw: 0 }));
    s.add(...inkPath('M40 32 Q36 44 30 58', C.orange, 3));
    for (const [x, y] of [[26, 10], [58, 12]]) s.add(circle(x, y, 3.6, C.orange, { sw: 2 }));
    s.add(...scepter('lua'));
  });
  // Bão Tuyết Lớn (Băng 50): bông tuyết 6 nhánh rất to chiếm khung, vòng gió xoáy (họ Bão Tuyết).
  icon('kit_mage_bang_50_scepter', (s) => {
    s.add(s.glow(38, 28, 30, ICE, 0.45));
    s.add(...inkPath('M8 20 A30 30 0 0 1 56 6', ICE, 2.5), ...inkPath('M62 34 A28 28 0 0 1 40 56', ICE, 2.5));
    for (let k = 0; k < 3; k++) { const a = rad(k * 60 + 90); s.add(...inkLine([[38 - Math.cos(a) * 20, 28 - Math.sin(a) * 20], [38 + Math.cos(a) * 20, 28 + Math.sin(a) * 20]], ICE_L, 4.5)); }
    for (let k = 0; k < 6; k++) { const a = rad(k * 60 + 90), x = 38 + Math.cos(a) * 13, y = 28 + Math.sin(a) * 13; s.add(...inkLine([[x + Math.cos(a + 1) * 5, y + Math.sin(a + 1) * 5], [x, y], [x + Math.cos(a - 1) * 5, y + Math.sin(a - 1) * 5]], ICE_L, 2.5)); }
    s.add(circle(38, 28, 4.5, C.white, { sw: 2 }));
    s.add(...scepter('bang'));
  });
  // Thiên Lôi Khổng Lồ (Sét 50): tia sét đặc khổng lồ giáng từ đỉnh, nổ chớp sao lớn ở đất (họ Thiên Lôi).
  icon('kit_mage_set_50_scepter', (s) => {
    s.add(s.glow(42, 32, 30, VOLT, 0.5));
    s.add(poly(star(44, 52, 16, 6, 8), VOLT_L, { sw: 3 }));
    s.add(fatBolt(34, 0, 52, 22, C.gold));
    s.add(poly(star(44, 52, 6, 2.5, 4), C.white, { sw: 1.5 }));
    s.add(...scepter('set'));
  });

  // ================================================================ XẠ THỦ CẦM SÚNG / NỎ / PHÁO TIA SÁNG · 🌿 THỰC VẬT / 💨 GIÓ (K-251227-162)
  // --- Thực vật 10 (Tên Xuyên Lá): lá lớn bị xuyên thủng.
  icon('kit_ranger_thucvat_10_gun', (s) => { // Đạn Xuyên Lá: hai viên đạn xuyên lá.
    s.add(s.glow(34, 30, 30, LEAF, 0.4), ...leafShape());
    s.add(bullet(36, 31, DIR, LEAF_P), bullet(54, 23, DIR, LEAF_P), gunMark());
  });
  icon('kit_ranger_thucvat_10_crossbow', (s) => { // Nỏ Xuyên Lá: mũi nỏ nặng xuyên lá.
    s.add(s.glow(34, 30, 30, LEAF, 0.4), ...leafShape(), ...heavyBolt(8, 44, 62, 21), crossbowMark());
  });
  icon('kit_ranger_thucvat_10_beam_cannon', (s) => { // Tia Pháo Xuyên: tia sáng xuyên qua lá.
    s.add(s.glow(34, 30, 30, LEAF, 0.45), ...leafShape(), ...beam(10, 43, 58, 22, LEAF_P, 7), cannonMark());
  });
  // --- Gió 10 (Tên Gió): đạn bay ngang trong gió cuộn.
  icon('kit_ranger_gio_10_gun', (s) => { // Đạn Gió: hai viên trong xoắn gió.
    s.add(s.glow(36, 28, 30, WIND, 0.4), ...windSpirals([22, 34], 12));
    s.add(bullet(50, 18, 0), bullet(50, 36, 0), ...inkPath('M46 6 Q56 6 60 2', WIND_D, 2.5), gunMark());
  });
  icon('kit_ranger_gio_10_crossbow', (s) => { // Mũi Tên Nỏ: mũi nỏ nặng bay xa trong gió.
    s.add(s.glow(36, 28, 30, WIND, 0.4), ...windSpirals([20, 32], 14), ...heavyBolt(8, 26, 62, 26));
    s.add(...inkPath('M44 10 Q56 10 58 4', WIND_D, 2.5), ...inkPath('M44 42 Q56 42 58 48', WIND_D, 2.5), crossbowMark());
  });
  icon('kit_ranger_gio_10_beam_cannon', (s) => { // Chùm Pháo: tia pháo nổ lan ở đích.
    s.add(s.glow(40, 26, 30, WIND, 0.45), ...windSpirals([16], 14), ...beam(14, 28, 44, 24, WIND, 7), ...burst(50, 24, 13, WIND), cannonMark());
  });
  // --- Thực vật 20 (Bẫy Dây Leo): vòng dây gai trên đất.
  icon('kit_ranger_thucvat_20_gun', (s) => { // Lưới Dây Nhỏ: bẫy nhỏ.
    s.add(s.glow(40, 32, 26, LEAF, 0.4), ...trap(40, 32, 18, 11, 5), circle(40, 32, 2.4, C.eye, { sw: 2 }), gunMark());
  });
  icon('kit_ranger_thucvat_20_crossbow', (s) => { // Bẫy Nỏ Rộng: bẫy rộng, mũi nỏ cắm giữa.
    s.add(s.glow(36, 36, 30, LEAF, 0.4), ...trap(36, 38, 27, 15, 8), ...heavyBolt(58, 2, 38, 34), crossbowMark());
  });
  icon('kit_ranger_thucvat_20_beam_cannon', (s) => { // Lưới Năng Lượng: vòng bẫy đan lưới sáng.
    s.add(s.glow(36, 34, 30, LEAF, 0.45), ellipse(36, 34, 26, 15, LEAF_D, { sw: 4 }));
    const net = [];
    for (const x of [20, 30, 40, 50]) { const dy = 15 * Math.sqrt(1 - ((x - 36) / 26) ** 2) - 1.5; net.push([[x, 34 - dy], [x, 34 + dy]]); }
    for (const y of [27, 34, 41]) { const dx = 26 * Math.sqrt(1 - ((y - 34) / 15) ** 2) - 1.5; net.push([[36 - dx, y], [36 + dx, y]]); }
    for (const p of net) s.add(polyline(p, LEAF_P, 2.2));
    for (const x of [30, 40]) for (const y of [27, 34, 41]) s.add(circle(x, y, 2.2, C.white, { sw: 1.4 }));
    s.add(ellipse(36, 34, 26, 15, 'none', { sw: 2, stroke: LEAF }), cannonMark());
  });
  // --- Gió 20 (Tên Chẻ Ba): quạt đạn từ một điểm.
  icon('kit_ranger_gio_20_gun', (s) => { // Chùm Đạn Gió: quạt 5 viên.
    s.add(s.glow(38, 26, 30, WIND, 0.45));
    for (const d of [-36, -18, 0, 18, 36]) { const a = rad(d); s.add(bullet(12 + Math.cos(a) * 40, 26 + Math.sin(a) * 34, d)); }
    s.add(circle(12, 26, 4, C.steelHi, { sw: 2.5 }), gunMark());
  });
  icon('kit_ranger_gio_20_crossbow', (s) => { // Nỏ Chẻ Đôi: hai mũi nỏ nặng.
    s.add(s.glow(38, 26, 30, WIND, 0.45), ...inkPath('M6 12 Q14 20 8 30', WIND_D, 2.5));
    s.add(...heavyBolt(12, 26, 60, 8), ...heavyBolt(12, 26, 60, 42), circle(12, 26, 4, C.steelHi, { sw: 2.5 }), crossbowMark());
  });
  icon('kit_ranger_gio_20_beam_cannon', (s) => { // Pháo Chẻ Ba: ba tia pháo.
    s.add(s.glow(38, 28, 30, WIND, 0.45));
    for (const [x2, y2] of [[58, 8], [60, 28], [56, 48]]) s.add(...beam(14, 28, x2, y2, WIND, 5));
    s.add(circle(14, 28, 5, C.white, { sw: 2.5 }), cannonMark());
  });
  // --- Thực vật 30 (Dây Trói): thân giáp bị dây quấn.
  icon('kit_ranger_thucvat_30_gun', (s) => { // Dây Trói Nhanh: 2 vòng dây, vạch tốc độ.
    s.add(s.glow(38, 32, 30, LEAF, 0.4), ...body(6));
    for (const y of [22, 40]) s.add(...inkPath(`M18 ${y + 4} Q38 ${y - 8} 58 ${y + 4}`, LEAF, 4));
    s.add(...inkLine([[54, 4], [62, 4]], LEAF_P, 2), ...inkLine([[50, 12], [62, 12]], LEAF_P, 2), gunMark());
  });
  icon('kit_ranger_thucvat_30_crossbow', (s) => { // Dây Trói Dài: 4 vòng dây dày.
    s.add(s.glow(38, 32, 30, LEAF, 0.4), ...body(6));
    for (const y of [14, 26, 38, 50]) s.add(...inkPath(`M16 ${y + 4} Q38 ${y - 8} 60 ${y + 4}`, LEAF, 5), poly([[18, y + 4], [14, y - 4], [23, y + 1]], LEAF_P, { sw: 1.6 }));
    s.add(crossbowMark());
  });
  icon('kit_ranger_thucvat_30_beam_cannon', (s) => { // Dây Trói Năng Lượng: dây sáng + sao choáng.
    s.add(s.glow(38, 32, 30, LEAF, 0.45), ...body(6));
    for (const y of [24, 38, 52]) s.add(...inkPath(`M16 ${y + 4} Q38 ${y - 8} 60 ${y + 4}`, LEAF, 4.5), path(`M16 ${y + 4} Q38 ${y - 8} 60 ${y + 4}`, 'none', { sw: 1.5, stroke: C.white }));
    s.add(...stunStars(38, 8, 10), cannonMark());
  });
  // --- Gió 30 (Lốc Xoáy): phễu lốc.
  icon('kit_ranger_gio_30_gun', (s) => { // Lốc Nhỏ.
    s.add(s.glow(42, 24, 24, WIND, 0.4), tornado('translate(22 2) scale(0.66)'));
    s.add(...inkPath('M24 52 Q30 48 36 52', WIND, 2), gunMark());
  });
  icon('kit_ranger_gio_30_crossbow', (s) => { // Lốc Xoáy Lớn: lốc to chiếm khung, gió quét 2 bên.
    s.add(s.glow(34, 32, 32, WIND, 0.45), tornado('translate(2 1) scale(0.98)'));
    s.add(...inkPath('M50 40 Q58 34 62 40', WIND, 2.5), ...inkPath('M48 54 Q54 50 62 54', WIND, 2.5), crossbowMark());
  });
  icon('kit_ranger_gio_30_beam_cannon', (s) => { // Lốc Pháo: lốc có lõi tia sáng.
    s.add(s.glow(38, 28, 30, WIND, 0.5), tornado('translate(10 0) scale(0.84)', C.cyan));
    s.add(...beam(38, 6, 40, 48, C.cyan, 4), cannonMark());
  });
  // --- Thực vật 40 (Hạt Nổ): hạt giữa vụ nổ gai.
  icon('kit_ranger_thucvat_40_gun', (s) => { // Đạn Nổ: vụ nổ nhỏ.
    s.add(s.glow(40, 28, 24, LEAF, 0.4), seed('translate(17 2) scale(0.72)'), gunMark());
  });
  icon('kit_ranger_thucvat_40_crossbow', (s) => { // Hạt Nổ Nỏ: nổ lớn, mũi nỏ cắm vào hạt.
    s.add(s.glow(34, 32, 30, LEAF, 0.4), seed('translate(2 -2)'), ...heavyBolt(62, 2, 42, 26), crossbowMark());
  });
  icon('kit_ranger_thucvat_40_beam_cannon', (s) => { // Pháo Hạt Nổ: nổ lớn trong vòng năng lượng.
    s.add(s.glow(36, 30, 30, LEAF, 0.45), circle(36, 30, 29, 'none', { sw: 2.5, stroke: C.cyan, dash: '5 4' }), seed('translate(6 -6) scale(0.92)'), cannonMark());
  });
  // --- Gió 40 (Mưa Tên Gió): rơi xuống vòng gió.
  icon('kit_ranger_gio_40_gun', (s) => { // Mưa Đạn: mưa đạn dày.
    s.add(s.glow(38, 40, 28, WIND, 0.4), ellipse(40, 54, 22, 7, WIND, { sw: 3.5, op: 0.9 }), ellipse(40, 54, 12, 3.5, 'none', { sw: 2.5, stroke: WIND_D }));
    for (const [x, y] of [[26, 14], [40, 8], [54, 12], [32, 32], [46, 28], [60, 34]]) s.add(bullet(x, y, 65));
    s.add(gunMark());
  });
  icon('kit_ranger_gio_40_crossbow', (s) => { // Mưa Tên Nỏ: mũi nỏ nặng rơi vùng rộng.
    s.add(s.glow(38, 40, 30, WIND, 0.4), ellipse(38, 54, 26, 8, WIND, { sw: 3.5, op: 0.9 }), ellipse(38, 54, 15, 4, 'none', { sw: 2.5, stroke: WIND_D }));
    for (const [x, y] of [[26, 44], [40, 46], [54, 42]]) s.add(...heavyBolt(x - 12, y - 40, x, y));
    s.add(crossbowMark());
  });
  icon('kit_ranger_gio_40_beam_cannon', (s) => { // Mưa Pháo: cầu năng lượng rơi, nổ trên đất.
    s.add(s.glow(38, 40, 30, WIND, 0.45), ellipse(40, 54, 22, 7, WIND, { sw: 3.5, op: 0.9 }));
    s.add(...burst(32, 52, 8, C.cyan), ...burst(50, 52, 8, C.cyan));
    for (const [x, y] of [[28, 18], [44, 10], [56, 28], [38, 34]]) s.add(shell(x, y, 62, C.cyan));
    s.add(cannonMark());
  });
  // --- Thực vật 50 (Rừng Gai): thân gai mọc từ vòng đất.
  icon('kit_ranger_thucvat_50_gun', (s) => { // Gai Nhỏ Dày: nhiều gai nhỏ sát nhau.
    s.add(s.glow(42, 40, 26, LEAF, 0.4), ellipse(42, 54, 22, 6, C.leafD, { op: 0.6 }), ellipse(42, 54, 22, 6, 'none', { sw: 2.5, stroke: LEAF }));
    for (const [x, top, b] of [[26, 34, -3], [34, 26, 2], [42, 20, 0], [50, 26, 3], [58, 34, 3]]) s.add(...thorn(x, top, b, 55, LEAF, 0.6));
    s.add(gunMark());
  });
  icon('kit_ranger_thucvat_50_crossbow', (s) => { // Rừng Gai Lớn: vùng gai rất rộng.
    s.add(s.glow(34, 36, 32, LEAF, 0.4), ellipse(34, 55, 30, 7, C.leafD, { op: 0.6 }), ellipse(34, 55, 30, 7, 'none', { sw: 2.5, stroke: LEAF }));
    for (const [x, top, b] of [[22, 20, -6], [38, 4, 4], [54, 16, 6]]) s.add(...thorn(x, top, b));
    s.add(crossbowMark());
  });
  icon('kit_ranger_thucvat_50_beam_cannon', (s) => { // Rừng Pháo: gai đầu sáng trên vòng năng lượng.
    s.add(s.glow(36, 36, 30, LEAF, 0.45), ellipse(38, 55, 26, 7, C.leafD, { op: 0.6 }), ellipse(38, 55, 26, 7, 'none', { sw: 2.5, stroke: C.cyan }));
    for (const [x, top, b] of [[26, 22, -4], [40, 8, 3], [54, 20, 5]]) { s.add(...thorn(x, top, b, 56, LEAF_P)); s.add(circle(x + b * 0.6, top, 3.4, C.white, { sw: 2 })); }
    s.add(cannonMark());
  });
  // --- Gió 50 (Bão Gió): mắt bão nhìn từ trên.
  icon('kit_ranger_gio_50_gun', (s) => { // Xả Đạn: bão xả đạn ra 4 phía.
    s.add(s.glow(38, 28, 28, WIND, 0.45), ...storm(38, 28, 24));
    for (const [x, y, a] of [[58, 10, -40], [60, 44, 40], [20, 6, -140]]) s.add(bullet(x, y, a));
    s.add(gunMark());
  });
  icon('kit_ranger_gio_50_crossbow', (s) => { // Bão Nỏ: bão to, mũi nỏ văng ra.
    s.add(s.glow(36, 30, 32, WIND, 0.45), ...storm(36, 30, 28), ...heavyBolt(44, 22, 62, 4), ...heavyBolt(44, 38, 62, 56), crossbowMark());
  });
  icon('kit_ranger_gio_50_beam_cannon', (s) => { // Bão Pháo: mắt bão là lõi năng lượng sáng.
    s.add(s.glow(38, 28, 30, C.cyan, 0.5), ...storm(38, 28, 26, C.cyan), circle(38, 28, 11, 'none', { sw: 2.5, stroke: C.white, dash: '4 3' }), cannonMark());
  });
}

// ================================================================ BIẾN THỂ CHIÊU THEO VŨ KHÍ (dạng 2) · K-251227-182
// Nguồn: Docs/product/WEAPON-SKILL-VARIANTS.md v1.00 mục 3 + bảng mục 2. Tên khung = id biến thể `<id chiêu vũ khí>_v1` (22 icon).
// Cùng khuôn + dấu vũ khí với chiêu gốc, hình chính vẽ lại theo điểm khác (2 viên / quạt 3 / nổ thay xuyên / vùng nhỏ choáng lâu…).
// Dấu "dạng 2" đồng nhất cho cả 22: huy hiệu tròn hồng-tím góc trên TRÁI (góc trên phải là chỗ nhãn phím K/L trên nút cảm ứng), số 2 trắng nét đậm (đọc được ở 44 px, không cần biết chữ).
const V2 = '#FF4FD8', V2_D = '#A0208C';
const v2Badge = () => g('translate(10.5 10.5)',
  circle(0, 0, 9.5, V2, { sw: 3 }), path('M0 0 A9.5 9.5 0 0 0 9.5 0 A9.5 9.5 0 0 1 -6.7 6.7 Z', V2_D, { sw: 0, op: 0.6 }), circle(0, 0, 9.5, 'none', { sw: 3 }),
  path('M-3.6 -2.6 Q-3.4 -6 0 -6 Q3.6 -6 3.6 -2.8 Q3.6 -0.6 -3.8 5.2 L4 5.2', 'none', { sw: 5.2, stroke: C.ink }),
  path('M-3.6 -2.6 Q-3.4 -6 0 -6 Q3.6 -6 3.6 -2.8 Q3.6 -0.6 -3.8 5.2 L4 5.2', 'none', { sw: 2.6, stroke: C.white }));
const foe = (x, y, r = 7) => [poly(ngon(x, y, r, 6), '#6B4FB0', { sw: 2.6 }), circle(x - r * 0.3, y - r * 0.1, r * 0.22, C.eye), circle(x + r * 0.3, y - r * 0.1, r * 0.22, C.eye)];
const loopArrow = (cx, cy, r, col) => {
  const out = [];
  for (const a0 of [200, 20]) {
    const p = (a) => [cx + Math.cos(rad(a)) * r, cy + Math.sin(rad(a)) * r];
    const [x0, y0] = p(a0), [x1, y1] = p(a0 + 120);
    out.push(...inkPath(`M${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1}`, col, 3));
    const t = rad(a0 + 120 + 90), n = rad(a0 + 120);
    out.push(poly([[x1 + Math.cos(t) * 6, y1 + Math.sin(t) * 6], [x1 + Math.cos(n) * 5, y1 + Math.sin(n) * 5], [x1 - Math.cos(n) * 5, y1 - Math.sin(n) * 5]], col, { sw: 2 }));
  }
  return out;
};
const fireball = (x, y, r) => [poly(star(x, y, r * 1.45, r * 0.95, 8, -70), C.gold, { sw: 2.5 }), circle(x, y, r, C.orange, { sw: 3 }), circle(x + 1, y - 1, r * 0.6, C.gold), circle(x + 1, y - 1, r * 0.28, GOLD_L)];

export function addWeaponSkillVariantIcons(icon) {
  const v = (id, draw) => icon(id, (s) => { draw(s); s.add(v2Badge()); });
  // ---- Búa
  // Giáp Búa Nhanh: giáp lục giác nhỏ hơn + mũi tên vòng "dùng lại nhanh".
  v('kit_guardian_kim_10_hammer_v1', (s) => {
    s.add(s.glow(30, 34, 28, C.cyan, 0.4), ...loopArrow(30, 34, 26, C.cyan));
    s.add(poly(ngon(30, 34, 19, 6, -90), 'none', { sw: 9, stroke: C.ink }), poly(ngon(30, 34, 19, 6, -90), 'none', { sw: 4.5, stroke: C.steelHi }));
    s.add(hammer(30, 28, 0, 'kim', 0.62, 14), poly(star(30, 28, 5, 2, 4), C.gold, { sw: 1.6 }));
  });
  // Giáp Đá Hồi: vòng đá nhỏ hơn + dấu cộng hồi máu xanh.
  v('kit_guardian_tho_10_hammer_v1', (s) => {
    s.add(s.glow(30, 34, 28, HEAL, 0.35));
    for (let k = 0; k < 6; k++) { const a = rad(k * 60 - 90), x = 30 + Math.cos(a) * 19, y = 36 + Math.sin(a) * 19; s.add(poly(ngon(x, y, 7.5, 5, k * 60), k % 2 ? EARTH : EARTH_L, { sw: 2.8 })); }
    s.add(hammer(30, 32, 0, 'tho', 0.62, 12));
    s.add(poly([[52, 4], [58, 4], [58, 10], [64, 10], [64, 16], [58, 16], [58, 22], [52, 22], [52, 16], [46, 16], [46, 10], [52, 10]].map(([x, y]) => [x - 2, y + 1]), HEAL, { sw: 2.8 }), line(51, 8, 51, 20, C.white, 1.6, { op: 0.8 }));
  });
  // Búa Lao Xa: búa nhỏ hơn ở xa bên phải, vạch tốc độ dài hết khung, chớp va chạm nhỏ.
  v('kit_guardian_kim_20_hammer_v1', (s) => {
    s.add(s.glow(44, 36, 24, C.cyan, 0.4));
    for (const [y, x0, x1] of [[26, 2, 30], [36, 0, 28], [46, 4, 32]]) s.add(...inkLine([[x0, y], [x1, y]], C.cyan, 3));
    s.add(poly(star(58, 36, 7, 3, 8), C.gold, { sw: 2 }));
    s.add(hammer(44, 36, -90, 'kim', 0.78, 16));
  });
  // Chấn Địa Hẹp: vòng chấn nhỏ, búa nện, nhiều sao choáng to.
  v('kit_guardian_tho_20_hammer_v1', (s) => {
    s.add(s.glow(30, 46, 26, EARTH_L, 0.4));
    s.add(ellipse(30, 52, 17, 6, 'none', { sw: 6.5, stroke: C.ink }), ellipse(30, 52, 17, 6, 'none', { sw: 3, stroke: C.orange }), ellipse(30, 52, 11, 3.5, EARTH, { sw: 2.5 }));
    s.add(hammer(30, 34, 180, 'tho', 0.85, 18));
    for (const [x, y] of [[8, 34], [52, 34], [56, 50]]) s.add(poly(star(x, y, 6, 2.5, 4), C.gold, { sw: 1.8 }));
  });
  // ---- Gậy 2 tay
  // Lửa Đôi: hai cầu lửa vừa song song.
  v('kit_mage_lua_10_scepter_v1', (s) => {
    s.add(s.glow(40, 28, 28, C.orange, 0.45), ...fireball(30, 22, 9), ...fireball(48, 36, 9), ...scepter('lua'));
  });
  // Băng Xuyên: giáo băng mảnh dài xuyên qua 2 quái.
  v('kit_mage_bang_10_scepter_v1', (s) => {
    s.add(s.glow(38, 28, 30, ICE, 0.4), ...foe(32, 34, 6.5), ...foe(46, 21, 6.5));
    s.add(poly([[20, 42], [56, 8], [62, 4], [60, 11], [23, 45]], ICE_L, { sw: 3.2 }), line(24, 41, 56, 11, ICE_D, 1.6, { op: 0.8 }));
    s.add(...scepter('bang'));
  });
  // Sét Lan: tia sét tới cầu điện + vòng nổ lan nét đứt rộng.
  v('kit_mage_set_10_scepter_v1', (s) => {
    s.add(s.glow(40, 28, 30, VOLT, 0.45));
    s.add(circle(40, 26, 20, 'none', { sw: 6, stroke: C.ink }), circle(40, 26, 20, 'none', { sw: 3, stroke: VOLT_L, dash: '5 4' }));
    s.add(...inkLine(bolt(20, 40, 36, 30, 3, 4, 3), C.gold, 4));
    for (let k = 0; k < 4; k++) { const a = rad(k * 90 + 45); s.add(...inkLine(bolt(40 + Math.cos(a) * 9, 26 + Math.sin(a) * 9, 40 + Math.cos(a) * 19, 26 + Math.sin(a) * 19, 2, 2, k + 1), C.gold, 2)); }
    s.add(circle(40, 26, 8.5, VOLT, { sw: 3 }), circle(41, 25, 4, C.white));
    s.add(...scepter('set'));
  });
  // Lửa Lan Xa: 4 cú nảy, cầu lửa nhỏ dần.
  v('kit_mage_lua_20_scepter_v1', (s) => {
    s.add(s.glow(38, 30, 30, C.orange, 0.35), ...inkPath('M22 38 Q26 14 32 34 Q38 14 44 32 Q50 16 54 28 Q58 18 62 24', C.orange, 2.6));
    for (const [x, y, r] of [[32, 34, 7], [44, 32, 6], [54, 28, 5], [62, 24, 3.8]]) s.add(circle(x, y, r, C.orange, { sw: 2.6 }), circle(x, y - 0.5, r * 0.5, C.gold));
    s.add(...scepter('lua'));
  });
  // Băng Đóng: vùng băng nhỏ, khối băng đóng quái đứng yên.
  v('kit_mage_bang_20_scepter_v1', (s) => {
    s.add(s.glow(36, 42, 26, ICE, 0.45), ellipse(38, 50, 18, 7, 'none', { sw: 6.5, stroke: C.ink }), ellipse(38, 50, 18, 7, ICE_D, { sw: 0, op: 0.5 }), ellipse(38, 50, 18, 7, 'none', { sw: 3, stroke: ICE }));
    s.add(...foe(38, 38, 7.5), poly([[26, 28], [50, 26], [52, 50], [28, 52]], ICE_L, { sw: 3, op: 0.55 }), poly([[26, 28], [50, 26], [52, 50], [28, 52]], 'none', { sw: 3 }), line(30, 32, 34, 30, C.white, 2.2));
    s.add(...scepter('bang'));
  });
  // Sét Tập Trung: một tia sét rất dày vào một mục tiêu, nổ to.
  v('kit_mage_set_20_scepter_v1', (s) => {
    s.add(s.glow(42, 28, 30, VOLT, 0.45), ...inkLine(bolt(20, 40, 44, 24, 3, 4, 2), C.gold, 7), ...burst(46, 22, 16, VOLT_L), ...foe(46, 22, 7), ...scepter('set'));
  });
  // ---- Súng
  // Đạn Lá Nổ: 2 viên chạm lá nổ tại chỗ (không xuyên).
  v('kit_ranger_thucvat_10_gun_v1', (s) => {
    s.add(s.glow(34, 30, 30, LEAF, 0.4), ...leafShape(), ...burst(30, 30, 11, LEAF_P), ...burst(42, 20, 9, LEAF_P), bullet(22, 38, DIR, LEAF_P), gunMark());
  });
  // Quạt Đạn Gió: 3 viên tỏa quạt rộng.
  v('kit_ranger_gio_10_gun_v1', (s) => {
    s.add(s.glow(36, 30, 30, WIND, 0.4), ...windSpirals([24], 22));
    for (const d of [-40, -8, 24]) { const a = rad(d); s.add(bullet(14 + Math.cos(a) * 38, 34 + Math.sin(a) * 30, d)); }
    s.add(gunMark());
  });
  // Lưới Dây Trói: bẫy nhỏ, quái bị dây quấn chặt.
  v('kit_ranger_thucvat_20_gun_v1', (s) => {
    s.add(s.glow(40, 34, 26, LEAF, 0.4), ...trap(40, 46, 15, 8, 5), ...foe(40, 30, 9));
    for (const y of [26, 34]) s.add(...inkPath(`M29 ${y} Q40 ${y + 7} 51 ${y - 1}`, LEAF, 3));
    s.add(gunMark());
  });
  // Tia Gió Dài: 1 viên to, vệt bay dài hết khung.
  v('kit_ranger_gio_20_gun_v1', (s) => {
    s.add(s.glow(40, 28, 28, WIND, 0.4), ...inkLine([[10, 34], [40, 26]], WIND, 3), ...inkLine([[14, 24], [36, 20]], WIND_D, 2.4));
    s.add(g('translate(48 24) rotate(-15) scale(1.7)', bullet(0, 0, 0)), gunMark());
  });
  // ---- Nỏ
  // Nỏ Lá Nổ: mũi nỏ cắm lá, nổ lớn ở giữa lá.
  v('kit_ranger_thucvat_10_crossbow_v1', (s) => {
    s.add(s.glow(34, 30, 30, LEAF, 0.4), ...leafShape(), ...heavyBolt(8, 44, 34, 33), ...burst(36, 30, 14, LEAF_P), crossbowMark());
  });
  // Nỏ Gió Nhanh: 2 mũi nỏ mảnh nối đuôi + vạch tốc độ.
  v('kit_ranger_gio_10_crossbow_v1', (s) => {
    s.add(s.glow(36, 28, 30, WIND, 0.4), ...heavyBolt(14, 22, 44, 22), ...heavyBolt(26, 36, 60, 36));
    for (const [y, x] of [[12, 26], [30, 10], [44, 18]]) s.add(...inkLine([[x, y], [x + 12, y]], WIND_D, 2.4));
    s.add(crossbowMark());
  });
  // Bẫy Nỏ Gai: bẫy nhỏ gọn, gai to dày, mũi nỏ cắm giữa.
  v('kit_ranger_thucvat_20_crossbow_v1', (s) => {
    s.add(s.glow(38, 38, 26, LEAF, 0.4), ...trap(38, 42, 17, 9, 10), ...heavyBolt(56, 6, 40, 36));
    for (const x of [24, 38, 52]) s.add(poly([[x - 4, 46], [x, 30], [x + 4, 46]], LEAF_P, { sw: 2.2 }));
    s.add(crossbowMark());
  });
  // Nỏ Chẻ Ba: ba mũi nỏ tỏa quạt.
  v('kit_ranger_gio_20_crossbow_v1', (s) => {
    s.add(s.glow(38, 28, 30, WIND, 0.45), ...heavyBolt(12, 30, 52, 6), ...heavyBolt(12, 30, 60, 30), ...heavyBolt(12, 30, 54, 54), circle(12, 30, 4, C.steelHi, { sw: 2.5 }), crossbowMark());
  });
  // ---- Pháo tia sáng
  // Pháo Lá Nặng: quả pháo lớn chạm lá, nổ rất rộng.
  v('kit_ranger_thucvat_10_beam_cannon_v1', (s) => {
    s.add(s.glow(36, 28, 30, LEAF, 0.45), ...leafShape(), ...burst(36, 28, 22, LEAF_P), g('translate(26 36) scale(1.6)', shell(0, 0, DIR, LEAF)), cannonMark());
  });
  // Pháo Gió Nhanh: 2 phát tia ngắn nối nhau, nổ nhỏ, vạch tốc độ.
  v('kit_ranger_gio_10_beam_cannon_v1', (s) => {
    s.add(s.glow(40, 28, 30, WIND, 0.4), ...beam(20, 30, 34, 26, WIND, 5), ...beam(36, 34, 50, 30, WIND, 5), ...burst(54, 30, 7, WIND));
    for (const [y, x] of [[16, 14], [44, 22]]) s.add(...inkLine([[x, y], [x + 14, y]], WIND_D, 2.4));
    s.add(cannonMark());
  });
  // Lưới Choáng: lưới năng lượng nhỏ + sao choáng.
  v('kit_ranger_thucvat_20_beam_cannon_v1', (s) => {
    s.add(s.glow(38, 40, 24, LEAF, 0.45), ellipse(38, 42, 17, 9, LEAF_D, { sw: 4 }));
    for (const x of [30, 38, 46]) s.add(polyline([[x, 35], [x, 49]], LEAF_P, 2.2));
    for (const y of [38, 46]) s.add(polyline([[24, y], [52, y]], LEAF_P, 2.2));
    s.add(ellipse(38, 42, 17, 9, 'none', { sw: 2, stroke: LEAF }), ...stunStars(38, 24, 10), cannonMark());
  });
  // Pháo Gió Nổ: một tia dày, nổ to ở đích.
  v('kit_ranger_gio_20_beam_cannon_v1', (s) => {
    s.add(s.glow(42, 28, 30, WIND, 0.45), ...beam(16, 36, 38, 28, WIND, 9), ...burst(44, 26, 18, WIND), cannonMark());
  });
}
