// Vẽ lại 24 icon chiêu theo vũ khí bị máy đo cờ trùng Nặng/Vừa (Docs/design/SKILL-VISUAL-AUDIT.md v1.00 §3–§5, Dom K-251229-391).
// Heather (DES-2), K-251229-395. Luật: icon = HỌ HÌNH theo hệ (hình dạng + bảng màu) × KÝ HIỆU theo vũ khí (cách bay / bố cục),
// bỏ kiểu dán hình vũ khí to vào góc: vũ khí chỉ còn dấu nhỏ ≤ 15% góc dưới trái. Dạng 2 đảo bố cục động tác (một ↔ nhiều, thẳng ↔ vòng).
//  K-Gậy2 = hai vòng quỹ đạo lồng nhau · K-Nỏ = chùm 3 mũi ngắn thẳng + vòng ngắm chữ thập · K-Súng = chuỗi chấm thẳng · K-Pháo = một tia dày + vòng nạp.
// Ghi đè đúng tên khung cũ (cùng 64×64) → code không đổi. Gọi sau addWeaponSkillVariantIcons trong skills_packs.mjs.
import { C, bolt, circle, ellipse, g, line, ngon, path, poly, polyline, star } from './lib.mjs';

const rad = (d) => (d * Math.PI) / 180;
const inkLine = (p, color, w = 3.5) => [polyline(p, C.ink, w + 3.5), polyline(p, color, w)];
const inkPath = (d, color, w = 3.5) => [path(d, 'none', { sw: w + 3.5, stroke: C.ink }), path(d, 'none', { sw: w, stroke: color })];
// Bảng màu họ hình (SKILL-VISUAL-AUDIT §3.1).
const FIRE = { l: '#FFF1B8', c: '#FF7A3D', d: '#C8321E', g: C.gold };
const ICE = { l: '#FFFFFF', c: '#5CC8FF', d: '#1F5FB8', m: '#BFEFFF' };
const VOLT = { l: '#FFFFFF', c: '#B266FF', d: '#6A2BD9', m: '#E2C8FF' };
const LEAF = { l: '#E6FFB0', c: '#9BFF3C', d: '#1F5F38', m: '#3FAF5E' };
const WIND = { l: '#FFFFFF', c: '#B9F0E0', d: '#2E8F7E', m: '#6FD8C0' };
const V2 = '#FF4FD8', V2_D = '#A0208C';
const ENERGY = '#2DE2FF';

// ---------------------------------------------------------------- dấu chung
/** Huy hiệu dạng 2 góc trên trái (giữ như 22 icon `_v1` khác; góc trên phải là nhãn phím). */
const v2Badge = () => g('translate(9.5 9.5) scale(0.85)',
  circle(0, 0, 9.5, V2, { sw: 3 }), path('M0 0 A9.5 9.5 0 0 0 9.5 0 A9.5 9.5 0 0 1 -6.7 6.7 Z', V2_D, { sw: 0, op: 0.6 }), circle(0, 0, 9.5, 'none', { sw: 3 }),
  path('M-3.6 -2.6 Q-3.4 -6 0 -6 Q3.6 -6 3.6 -2.8 Q3.6 -0.6 -3.8 5.2 L4 5.2', 'none', { sw: 5.2, stroke: C.ink }),
  path('M-3.6 -2.6 Q-3.4 -6 0 -6 Q3.6 -6 3.6 -2.8 Q3.6 -0.6 -3.8 5.2 L4 5.2', 'none', { sw: 2.6, stroke: C.white }));
/** Dấu vũ khí nhỏ góc dưới trái (≈ 14 px): cho trẻ nhận vũ khí, không phải vật chính. */
const mark = (kind) => {
  const at = (...c) => g('translate(9 55) rotate(-40)', ...c);
  if (kind === 'scepter') return at(line(-6, 0, 6, 0, C.ink, 5), line(-6, 0, 6, 0, C.wood, 2.4), circle(8, 0, 4.2, C.gold, { sw: 2 }), circle(8, 0, 2, C.white));
  if (kind === 'gun') return at(poly([[-7, -2.6], [7, -2.6], [7, 2.6], [-7, 2.6]], C.steelL, { sw: 2 }), poly([[-6, 1], [-2, 1], [-3, 7], [-7, 7]], C.wood, { sw: 1.8 }));
  if (kind === 'xbow') return at(line(-7, 0, 6, 0, C.ink, 4.5), line(-7, 0, 6, 0, C.wood, 2), path('M2 -7 Q7 0 2 7', 'none', { sw: 5, stroke: C.ink }), path('M2 -7 Q7 0 2 7', 'none', { sw: 2.4, stroke: C.steelHi }));
  return at(poly([[-7, -3.5], [6, -3.5], [6, 3.5], [-7, 3.5]], C.armor, { sw: 2 }), circle(8, 0, 3.4, ENERGY, { sw: 1.8 }));
};
/** Hai vòng quỹ đạo lồng nhau (K-Gậy2), elip nghiêng góc a. */
const orbits = (cx, cy, rx, ry, a, col, col2 = C.white) => g(`rotate(${a} ${cx} ${cy})`,
  ellipse(cx, cy, rx, ry, 'none', { sw: 5.5, stroke: C.ink }), ellipse(cx, cy, rx, ry, 'none', { sw: 2.4, stroke: col }),
  ellipse(cx, cy, rx * 0.72, ry * 0.62, 'none', { sw: 4.5, stroke: C.ink }), ellipse(cx, cy, rx * 0.72, ry * 0.62, 'none', { sw: 1.8, stroke: col2, dash: '5 3' }));
/** Vòng ngắm chữ thập (K-Nỏ). */
const reticle = (cx, cy, r, col) => [circle(cx, cy, r, 'none', { sw: 5, stroke: C.ink }), circle(cx, cy, r, 'none', { sw: 2.2, stroke: col }),
  ...[0, 90, 180, 270].flatMap((a) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)); return inkLine([[cx + c * (r - 4), cy + s * (r - 4)], [cx + c * (r + 4), cy + s * (r + 4)]], col, 2); })];
/** Mũi nỏ ngắn thẳng: thân gỗ, đầu thép, đuôi lông theo màu hệ. Từ (x,y) theo hướng a độ, dài L. */
const shortBolt = (x, y, a, L, fin, k = 1.3) => {
  const c = Math.cos(rad(a)), s = Math.sin(rad(a)), tx = x + c * L, ty = y + s * L, bx = tx - c * 8 * k, by = ty - s * 8 * k;
  const px = x + c * 6 * k, py = y + s * 6 * k, chev = (o) => [[x + c * o - s * 4 * k, y + s * o + c * 4 * k], [px + c * o, py + s * o], [x + c * o + s * 4 * k, y + s * o - c * 4 * k]];
  return [...inkLine([[x, y], [bx, by]], C.wood, 2.6 * k),
    ...inkLine(chev(0), fin, 1.8 * k), ...inkLine(chev(3.5 * k), fin, 1.8 * k),
    poly([[tx, ty], [bx - s * 5.5 * k, by + c * 5.5 * k], [bx + c * 2 * k, by + s * 2 * k], [bx + s * 5.5 * k, by - c * 5.5 * k]], C.white, { sw: 2.2 })];
};
/** Viên đạn chấm (K-Súng). */
const dot = (x, y, r, col, core = C.white) => [circle(x, y, r, col, { sw: 2.2 }), circle(x - r * 0.3, y - r * 0.3, r * 0.38, core)];
/** Ngọn lửa cong (giọt) đầu nhọn hướng a. */
const flame = (x, y, r, a = -90) => g(`translate(${x} ${y}) rotate(${a + 90})`,
  path(`M0 ${-r * 1.9} Q${r * 1.1} ${-r * 0.6} ${r} ${r * 0.2} Q${r * 0.9} ${r} 0 ${r} Q${-r * 0.9} ${r} ${-r} ${r * 0.2} Q${-r * 1.1} ${-r * 0.6} 0 ${-r * 1.9}Z`, FIRE.c, { sw: 2.4 }),
  path(`M0 ${-r * 0.9} Q${r * 0.55} ${-r * 0.1} ${r * 0.5} ${r * 0.35} Q${r * 0.4} ${r * 0.75} 0 ${r * 0.75} Q${-r * 0.4} ${r * 0.75} ${-r * 0.5} ${r * 0.35} Q${-r * 0.55} ${-r * 0.1} 0 ${-r * 0.9}Z`, FIRE.g, { sw: 0 }),
  circle(0, r * 0.35, r * 0.25, FIRE.l));
const fireCore = (x, y, r) => [poly(star(x, y, r * 1.35, r * 0.95, 10, -72), FIRE.d, { sw: 2.5 }), circle(x, y, r, FIRE.c, { sw: 3 }),
  circle(x + r * 0.15, y - r * 0.1, r * 0.62, FIRE.g), circle(x + r * 0.2, y - r * 0.15, r * 0.3, FIRE.l)];
/** Tinh thể băng 6 cánh. */
const crystal = (x, y, r, rot = 0) => {
  const out = [];
  for (let k = 0; k < 6; k++) {
    const a = rad(k * 60 + rot), c = Math.cos(a), s = Math.sin(a), w = r * 0.22;
    out.push(poly([[x + c * r, y + s * r], [x + c * r * 0.4 - s * w, y + s * r * 0.4 + c * w], [x, y], [x + c * r * 0.4 + s * w, y + s * r * 0.4 - c * w]], k % 2 ? ICE.c : ICE.m, { sw: 2 }));
  }
  out.push(poly(ngon(x, y, r * 0.28, 6, rot), ICE.l, { sw: 2 }));
  return out;
};
const iceShard = (x1, y1, x2, y2, w) => {
  const a = Math.atan2(y2 - y1, x2 - x1), c = Math.cos(a), s = Math.sin(a), mx = x1 + (x2 - x1) * 0.7, my = y1 + (y2 - y1) * 0.7;
  return [poly([[x2, y2], [mx - s * w, my + c * w], [x1, y1], [mx + s * w, my - c * w]], ICE.c, { sw: 2.6 }),
    poly([[x2, y2], [mx + s * w, my - c * w], [x1, y1]], ICE.l, { sw: 0, op: 0.85 })];
};
/** Tia sét zigzag tím, lõi trắng. */
const zap = (x1, y1, x2, y2, seg, amp, w, seed = 1) => { const p = bolt(x1, y1, x2, y2, seg, amp, seed); return [polyline(p, C.ink, w + 4), polyline(p, VOLT.c, w), polyline(p, VOLT.l, w * 0.35)]; };
const node = (x, y, r) => [circle(x, y, r, VOLT.d, { sw: 2.4 }), circle(x, y, r * 0.55, VOLT.c), circle(x - r * 0.2, y - r * 0.2, r * 0.25, C.white)];
/** Lá nhọn (họ Thực vật). */
const leaf = (x, y, L, a, col = LEAF.c) => g(`translate(${x} ${y}) rotate(${a})`,
  path(`M0 0 Q${L * 0.45} ${-L * 0.34} ${L} 0 Q${L * 0.45} ${L * 0.34} 0 0Z`, col, { sw: 2.4 }),
  line(L * 0.1, 0, L * 0.82, 0, LEAF.d, 1.6));
const vine = (d, w = 3.2) => inkPath(d, LEAF.m, w);
const thornT = (x, base, h, w, lean = 0) => [poly([[x - w, base], [x + lean, base - h], [x + w, base]], LEAF.m, { sw: 2.4 }), polyline([[x - w * 0.3, base - 2], [x + lean * 0.85, base - h + 5]], LEAF.c, 1.5)];
/** Vệt gió mảnh cong. */
const gust = (d, w = 2.4, col = WIND.c) => inkPath(d, col, w);

// Hướng bố cục chốt sau khi đo (xoay / lật phần hình chính quanh tâm, giữ dấu vũ khí + huy hiệu tại chỗ) để mọi cặp < ngưỡng Vừa 73,7%.
const LAT = 'matrix(-1 0 0 1 64 0)', UP_DOWN = 'matrix(1 0 0 -1 0 64)';
const TURN = {
  kit_ranger_gio_10_crossbow_v1: LAT, kit_ranger_gio_30_crossbow: UP_DOWN, kit_mage_bang_10_scepter_v1: UP_DOWN,
  kit_mage_set_20_scepter: `rotate(270 32 32) ${LAT}`, kit_ranger_gio_10_crossbow: UP_DOWN, kit_mage_bang_10_scepter: UP_DOWN,
  kit_mage_set_10_scepter: 'rotate(270 32 32)',
};
const turned = (id, draw) => (s) => {
  draw(s);
  if (!TURN[id]) return;
  const mk = s.body.pop(); // dấu vũ khí luôn vẽ cuối
  s.body = [g(TURN[id], ...s.body), mk];
};

export function addWeaponSkillIconsK395(icon0) {
  const icon = (id, draw) => icon0(id, turned(id, draw));
  const v = (id, draw) => icon0(id, (s) => { turned(id, draw)(s); s.add(v2Badge()); });

  // ============================================================ PHÁP SƯ · GẬY 2 TAY (K-Gậy2: hai vòng quỹ đạo)
  // Cầu Lửa Lớn: MỘT cầu lửa to giữa, hai vòng quỹ đạo nghiêng ôm quanh.
  icon('kit_mage_lua_10_scepter', (s) => {
    s.add(s.glow(34, 30, 30, FIRE.c, 0.45));
    s.add(orbits(34, 30, 27, 11, -28, FIRE.g));
    s.add(...fireCore(34, 30, 12));
    s.add(mark('scepter'));
  });
  // Lửa Đôi: HAI cầu lửa nhỏ đuổi nhau trên một vòng dọc (một ↔ nhiều).
  v('kit_mage_lua_10_scepter_v1', (s) => {
    s.add(s.glow(38, 34, 26, FIRE.c, 0.35));
    s.add(orbits(38, 34, 13, 26, 18, FIRE.g));
    s.add(...fireCore(46, 14, 7.5), ...fireCore(30, 52, 7.5));
    s.add(...inkPath('M50 22 Q56 34 50 44', FIRE.c, 2.2));
    s.add(mark('scepter'));
  });
  // Bão Lửa Lớn: vòng quỹ đạo dẹt trên cao làm mây, giọt lửa cong rơi xiên xuống.
  icon('kit_mage_lua_40_scepter', (s) => {
    s.add(s.glow(34, 18, 30, FIRE.c, 0.35, 16));
    s.add(orbits(34, 15, 27, 8, 0, FIRE.g));
    s.add(flame(20, 34, 5.5, 115), flame(36, 40, 6.5, 115), flame(52, 32, 5, 115), flame(44, 56, 4.5, 115), flame(26, 54, 4, 115));
    s.add(mark('scepter'));
  });
  // Tia Băng Nặng: khối tinh thể băng lớn (lăng trụ kim cương) giữa hai vòng quỹ đạo.
  icon('kit_mage_bang_10_scepter', (s) => {
    s.add(s.glow(36, 30, 28, ICE.c, 0.45));
    s.add(orbits(36, 32, 27, 10, -20, ICE.m));
    s.add(poly([[36, 4], [50, 24], [44, 56], [28, 56], [22, 24]], ICE.c, { sw: 3 }));
    s.add(poly([[36, 4], [36, 56], [28, 56], [22, 24]], ICE.d, { sw: 0, op: 0.8 }), poly([[36, 4], [50, 24], [36, 30]], ICE.l, { sw: 0, op: 0.9 }));
    s.add(poly([[36, 4], [50, 24], [44, 56], [28, 56], [22, 24]], 'none', { sw: 3 }));
    s.add(mark('scepter'));
  });
  // Băng Xuyên: mũi băng dài xuyên NGANG qua hai vòng nhìn nghiêng (thẳng ↔ vòng) và 2 mảnh vỡ.
  v('kit_mage_bang_10_scepter_v1', (s) => {
    s.add(s.glow(40, 26, 26, ICE.c, 0.3, 16));
    s.add(...crystal(26, 26, 10, 0), ...crystal(46, 26, 10, 30));
    s.add(...iceShard(6, 26, 63, 26, 6));
    s.add(orbits(42, 47, 16, 6, 0, ICE.m));
    s.add(mark('scepter'));
  });
  // Tia Sét Lớn: tia sét dọc to xuyên tâm hai vòng quỹ đạo.
  icon('kit_mage_set_10_scepter', (s) => {
    s.add(s.glow(36, 32, 28, VOLT.c, 0.45));
    s.add(orbits(36, 34, 25, 9, -12, VOLT.m));
    s.add(...zap(40, 2, 32, 60, 5, 7, 6, 3));
    s.add(mark('scepter'));
  });
  // Sét Lan: lõi sét giữa, 6 tia ngắn toả ra vòng chấm (dồn ↔ toả).
  v('kit_mage_set_10_scepter_v1', (s) => {
    s.add(s.glow(40, 30, 30, VOLT.c, 0.35));
    s.add(circle(40, 30, 17, VOLT.d, { sw: 3 }), circle(40, 30, 17, 'none', { sw: 2, stroke: VOLT.m, dash: '4 3' }));
    for (let k = 0; k < 5; k++) { const a = rad(k * 72 - 54); s.add(...zap(40 + Math.cos(a) * 12, 30 + Math.sin(a) * 12, 40 + Math.cos(a) * 29, 30 + Math.sin(a) * 29, 3, 3, 3, k + 2)); }
    s.add(...node(40, 30, 7));
    s.add(mark('scepter'));
  });
  // Sét Chuỗi Nặng: 3 nút lớn nối mạch zigzag dọc theo một vòng quỹ đạo cung.
  icon('kit_mage_set_20_scepter', (s) => {
    s.add(s.glow(34, 16, 22, VOLT.c, 0.35, 14));
    s.add(orbits(34, 14, 14, 6, 8, VOLT.m));
    s.add(...zap(8, 46, 34, 14, 3, 4, 3.4, 2), ...zap(34, 14, 60, 46, 3, 4, 3.4, 5));
    s.add(...node(10, 46, 6.5), ...node(34, 14, 8), ...node(58, 46, 6.5));
    s.add(mark('scepter'));
  });
  // Sét Tập Trung: MỘT tia sét chéo rất dày, vòng hội tụ nhỏ dồn vào điểm trúng (không nảy).
  v('kit_mage_set_20_scepter_v1', (s) => {
    s.add(s.glow(46, 46, 22, VOLT.c, 0.45));
    s.add(...zap(58, 4, 44, 46, 4, 5, 9, 7));
    s.add(orbits(44, 48, 16, 7, 0, VOLT.m));
    s.add(poly(star(44, 48, 8, 3.5, 4, -45), C.white, { sw: 2 }));
    s.add(mark('scepter'));
  });

  // ============================================================ XẠ THỦ · SÚNG · THỰC VẬT (K-Súng: chuỗi chấm thẳng)
  // Đạn Xuyên Lá: chuỗi 2 hạt đạn + chấm nhỏ bay thẳng ngang, xuyên chiếc lá bên phải.
  icon('kit_ranger_thucvat_10_gun', (s) => {
    s.add(s.glow(44, 32, 24, LEAF.c, 0.4));
    s.add(leaf(44, 56, 50, -90));
    s.add(...[8, 16].flatMap((x) => dot(x, 32, 2.4, LEAF.l, LEAF.l)));
    s.add(...dot(28, 32, 6, LEAF.c), ...dot(58, 32, 5, LEAF.c));
    s.add(...inkLine([[34, 32], [52, 32]], C.white, 2.4));
    s.add(mark('gun'));
  });
  // Đạn Lá Nổ: hai viên bay chéo lên, nổ thành chùm lá ở chỗ trúng (xuyên ↔ nổ).
  v('kit_ranger_thucvat_10_gun_v1', (s) => {
    s.add(s.glow(44, 22, 22, LEAF.c, 0.35));
    s.add(...[[18, 52], [24, 44], [30, 36]].flatMap(([x, y]) => dot(x, y, 2.4, LEAF.c)));
    s.add(...[[34, 54], [42, 46]].flatMap(([x, y]) => dot(x, y, 2.4, LEAF.c)));
    for (let k = 0; k < 6; k++) s.add(leaf(42, 22, 17, k * 60 - 10, k % 2 ? LEAF.c : LEAF.l));
    s.add(poly(star(42, 22, 8, 3.4, 4, -45), C.white, { sw: 1.8 }));
    for (let k = 0; k < 5; k++) s.add(leaf(54, 48, 9, k * 72 + 20, LEAF.m));
    s.add(mark('gun'));
  });
  // Lưới Dây Nhỏ: lưới dây kim cương nhỏ góc trên phải, chuỗi chấm thẳng bắn tới.
  icon('kit_ranger_thucvat_20_gun', (s) => {
    s.add(s.glow(42, 24, 20, LEAF.c, 0.3));
    const D = [[42, 6], [60, 24], [42, 42], [24, 24]];
    s.add(poly(D, LEAF.d, { sw: 3, op: 0.6 }));
    s.add(...vine('M33 15 L51 33'), ...vine('M51 15 L33 33'), ...vine('M42 6 L60 24 L42 42 L24 24 Z', 3));
    s.add(...[[33, 15], [51, 15], [51, 33], [33, 33], [42, 24]].flatMap(([x, y]) => dot(x, y, 2.2, LEAF.l)));
    s.add(...[[14, 52], [20, 46], [26, 40]].flatMap(([x, y]) => dot(x, y, 2.4, LEAF.c)));
    s.add(mark('gun'));
  });
  // Lưới Dây Trói: vòng đất dẹt ở đáy, dây leo mọc lên cuộn thành 2 vòng trói (nhỏ ↔ trói đứng yên).
  v('kit_ranger_thucvat_20_gun_v1', (s) => {
    s.add(s.glow(38, 30, 24, LEAF.c, 0.3));
    s.add(...vine('M38 30 Q48 14 58 22 Q64 30 58 38 Q48 46 38 30 Q28 14 18 22 Q12 30 18 38 Q28 46 38 30', 4));
    s.add(leaf(58, 22, 9, -40), leaf(18, 38, 9, 140, LEAF.m));
    s.add(poly(star(38, 30, 6, 2.6, 4, 0), C.white, { sw: 1.8 }));
    s.add(...[[38, 46], [38, 56]].flatMap(([x, y]) => dot(x, y, 2.6, LEAF.c)));
    s.add(mark('gun'));
  });
  // Dây Trói Nhanh: cột dây xoắn dọc bên trái + 3 chấm đạn dồn dọc bên phải.
  icon('kit_ranger_thucvat_30_gun', (s) => {
    s.add(s.glow(26, 30, 18, LEAF.c, 0.35, 28));
    s.add(...vine('M26 6 Q40 12 26 18 Q12 24 26 30 Q40 36 26 42 Q14 48 24 54', 4));
    s.add(leaf(26, 6, 10, -60), leaf(24, 54, 9, 150, LEAF.m));
    s.add(...[[50, 12], [50, 26], [50, 40]].flatMap(([x, y]) => dot(x, y, 3.8, LEAF.c)));
    s.add(...inkLine([[50, 46], [50, 58]], LEAF.l, 2));
    s.add(mark('gun'));
  });

  // ============================================================ XẠ THỦ · PHÁO TIA · THỰC VẬT (K-Pháo: một tia dày + vòng nạp)
  // Trói Năng Lượng: vòng nạp năng lượng ở đầu nòng, tia dày chéo lên, cuối tia dây năng lượng quấn thành vòng trói.
  icon('kit_ranger_thucvat_30_beam_cannon', (s) => {
    s.add(s.glow(42, 22, 22, ENERGY, 0.3));
    s.add(circle(20, 44, 8, 'none', { sw: 5, stroke: C.ink }), circle(20, 44, 8, 'none', { sw: 2.4, stroke: ENERGY }));
    s.add(polyline([[22, 42], [40, 24]], C.ink, 12), polyline([[22, 42], [40, 24]], LEAF.c, 8), polyline([[22, 42], [40, 24]], C.white, 3));
    s.add(...inkPath('M42 8 Q60 12 56 26 Q52 38 38 34 Q26 30 32 18 Q38 8 50 14', ENERGY, 3), ...vine('M30 22 Q40 4 56 16', 2.6));
    s.add(poly(star(42, 22, 7, 3, 4, 0), C.white, { sw: 1.8 }));
    s.add(mark('cannon'));
  });

  // ============================================================ XẠ THỦ · NỎ · THỰC VẬT (K-Nỏ: 3 mũi ngắn thẳng + vòng ngắm)
  // Nỏ Xuyên Lá: 3 mũi bay THẲNG LÊN song song, xuyên lá ngang ở trên.
  icon('kit_ranger_thucvat_10_crossbow', (s) => {
    s.add(s.glow(38, 20, 22, LEAF.c, 0.35));
    s.add(leaf(16, 22, 44, 0));
    s.add(...shortBolt(28, 50, -90, 40, LEAF.c), ...shortBolt(38, 56, -90, 44, LEAF.c), ...shortBolt(48, 50, -90, 40, LEAF.c));
    s.add(mark('xbow'));
  });
  // Nỏ Lá Nổ: 3 mũi DỒN vào tâm vòng ngắm lớn, nổ chùm lá (song song ↔ dồn; xuyên ↔ nổ).
  v('kit_ranger_thucvat_10_crossbow_v1', (s) => {
    s.add(s.glow(38, 28, 24, LEAF.c, 0.35));
    s.add(...reticle(38, 28, 18, LEAF.l));
    for (let k = 0; k < 4; k++) s.add(leaf(38, 28, 11, k * 90 + 45, LEAF.c));
    s.add(poly(star(38, 28, 6, 2.5, 4, 0), C.white, { sw: 1.8 }));
    s.add(...shortBolt(14, 60, -60, 16, LEAF.m), ...shortBolt(38, 62, -90, 14, LEAF.m), ...shortBolt(62, 60, -120, 16, LEAF.m));
    s.add(mark('xbow'));
  });
  // Dây Trói Dài: 3 mũi cắm xuống đất giữ dây leo dài quấn ngang (vùng rộng).
  icon('kit_ranger_thucvat_30_crossbow', (s) => {
    s.add(s.glow(36, 44, 30, LEAF.c, 0.3, 16));
    s.add(ellipse(36, 50, 28, 8, LEAF.d, { sw: 3, op: 0.8 }));
    s.add(...shortBolt(16, 12, 90, 36, LEAF.c), ...shortBolt(36, 8, 90, 42, LEAF.c), ...shortBolt(56, 12, 90, 36, LEAF.c));
    s.add(...vine('M6 46 Q16 32 26 44 Q36 56 46 42 Q56 30 62 44', 3.4));
    s.add(mark('xbow'));
  });
  // Rừng Gai Lớn: vòng gai toả tròn (nhìn từ trên), vòng ngắm giữa, 3 mũi nằm ngang.
  icon('kit_ranger_thucvat_50_crossbow', (s) => {
    s.add(s.glow(36, 30, 30, LEAF.c, 0.3));
    for (let k = 0; k < 9; k++) {
      const a = rad(k * 40 - 90), c = Math.cos(a), sn = Math.sin(a), x = 36 + c * 16, y = 30 + sn * 16;
      s.add(poly([[x - sn * 5, y + c * 5], [36 + c * 30, 30 + sn * 30], [x + sn * 5, y - c * 5]], k % 2 ? LEAF.m : LEAF.d, { sw: 2.2 }));
    }
    s.add(circle(36, 30, 15, LEAF.d, { sw: 3 }));
    s.add(...shortBolt(24, 24, 0, 22, LEAF.c), ...shortBolt(24, 36, 0, 22, LEAF.c));
    s.add(mark('xbow'));
  });

  // ============================================================ XẠ THỦ · NỎ · GIÓ
  // Mũi Tên Nỏ: 3 mũi song song bay chéo lên phải vào vòng ngắm, vệt gió phía sau.
  icon('kit_ranger_gio_10_crossbow', (s) => {
    s.add(s.glow(50, 32, 18, WIND.c, 0.4));
    s.add(...gust('M4 14 Q14 8 26 12'), ...gust('M6 56 Q18 60 28 54'));
    s.add(...reticle(51, 32, 10, WIND.c));
    s.add(...shortBolt(8, 22, 0, 32, WIND.m), ...shortBolt(12, 32, 0, 36, WIND.m), ...shortBolt(8, 42, 0, 32, WIND.m));
    s.add(mark('xbow'));
  });
  // Nỏ Gió Nhanh: 3 mũi nối đuôi nhau trên MỘT đường ngang + vệt tốc độ (song song ↔ nối đuôi).
  v('kit_ranger_gio_10_crossbow_v1', (s) => {
    s.add(s.glow(38, 32, 18, WIND.c, 0.3, 30));
    s.add(...gust('M24 30 L24 58', 2, WIND.l), ...gust('M52 22 L52 54', 2, WIND.l), ...gust('M58 8 L58 30', 1.8, WIND.c));
    s.add(...shortBolt(38, 60, -90, 16, WIND.m), ...shortBolt(38, 41, -90, 16, WIND.m), ...shortBolt(38, 22, -90, 17, WIND.m));
    s.add(mark('xbow'));
  });
  // Nỏ Chẻ Đôi: 2 mũi nặng xòe chữ V từ đáy, lông vũ gió ở giữa.
  icon('kit_ranger_gio_20_crossbow', (s) => {
    s.add(s.glow(32, 22, 26, WIND.c, 0.35));
    s.add(...shortBolt(30, 58, -112, 50, WIND.m), ...shortBolt(34, 58, -68, 50, WIND.m));
    s.add(...gust('M32 50 Q24 36 32 26 Q40 16 32 8', 2.6, WIND.c));
    s.add(mark('xbow'));
  });
  // Nỏ Chẻ Ba: 3 mũi toả quạt ngang sang phải từ một điểm bên trái (đôi ↔ ba, dọc ↔ ngang).
  v('kit_ranger_gio_20_crossbow_v1', (s) => {
    s.add(s.glow(42, 32, 24, WIND.c, 0.35));
    s.add(...gust('M14 32 Q28 14 52 10', 1.8, WIND.c), ...gust('M14 32 Q28 50 52 54', 1.8, WIND.c));
    s.add(...shortBolt(16, 32, -30, 42, WIND.m), ...shortBolt(16, 32, 0, 44, WIND.m), ...shortBolt(16, 32, 30, 42, WIND.m));
    s.add(mark('xbow'));
  });
  // Lốc Xoáy Lớn: xoáy ốc tròn nhìn từ trên (không phải phễu như chiêu gốc), 3 mũi bay vòng theo xoáy.
  icon('kit_ranger_gio_30_crossbow', (s) => {
    s.add(s.glow(36, 36, 30, WIND.c, 0.4, 20));
    let d = 'M36 30';
    for (let t = 0.4; t <= 4.6 * Math.PI; t += 0.3) { const r = 2.0 * t; d += ` L${(36 + Math.cos(t) * r).toFixed(1)} ${(36 + Math.sin(t) * r * 0.55).toFixed(1)}`; }
    s.add(...inkPath(d, WIND.c, 4));
    s.add(circle(36, 36, 4, WIND.d, { sw: 2.2 }));
    s.add(...shortBolt(30, 14, 10, 16, WIND.m), ...shortBolt(40, 6, 10, 16, WIND.m), ...shortBolt(46, 18, 10, 14, WIND.m));
    s.add(mark('xbow'));
  });
}

// Dùng lại cho lô 2 (53 icon còn lại, Dom K-251230-519): cùng họ hình + ký hiệu vũ khí.
export { rad, inkLine, inkPath, FIRE, ICE, VOLT, LEAF, WIND, ENERGY, v2Badge, mark, orbits, reticle, shortBolt, dot, flame, fireCore, crystal, iceShard, zap, node, leaf, vine, thornT, gust };
