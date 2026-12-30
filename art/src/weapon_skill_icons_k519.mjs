// Vẽ lại 53 icon chiêu theo vũ khí còn lại (lô 2 của SKILL-VISUAL-AUDIT §0, Harry duyệt hướng H-46 30/12) theo đúng luật K-395:
// icon = HỌ HÌNH theo hệ (hình dạng + bảng màu) × KÝ HIỆU theo vũ khí (cách bay / bố cục), vũ khí chỉ còn dấu nhỏ góc dưới trái.
//  K-Búa = vòng nện tròn ở đáy + khối nặng · K-Gậy2 = hai vòng quỹ đạo · K-Súng = chuỗi chấm thẳng · K-Pháo = một tia dày + vòng nạp
//  K-Nỏ = mũi ngắn thẳng + vòng ngắm. H-Kim = lục giác thép + cyan · H-Thổ = khối vuông, vết nứt, nâu đất.
// Dom (DES-1), K-251230-519. Ghi đè đúng tên khung cũ (cùng 64×64) → code không đổi. Gọi sau addWeaponSkillIconsK395.
import { C, circle, ellipse, g, line, ngon, path, poly, polyline, rect, star } from './lib.mjs';
import {
  rad, inkLine, inkPath, FIRE, ICE, VOLT, LEAF, WIND, ENERGY, v2Badge, mark, orbits, reticle, shortBolt, dot, flame, fireCore,
  crystal, iceShard, zap, node, leaf, vine, gust,
} from './weapon_skill_icons_k395.mjs';

const KIM = { l: '#FFFFFF', c: C.steelHi, m: C.steelL, d: C.steel, a: C.cyan };
const THO = { l: '#FFF0D0', c: '#D9A45B', m: '#B07A4A', d: '#6E4A2E', a: '#FF9A3C' };
const HEAL = '#7CFF8A';
/** Bông tuyết nhỏ (tinh thể 6 cánh gọn cho cỡ < 8 px). */
const flake = (x, y, r, rot = 0) => [poly(star(x, y, r, r * 0.42, 6, rot - 90), ICE.c, { sw: 1.8 }), circle(x, y, r * 0.3, ICE.l)];

// ---------------------------------------------------------------- dấu chung
/** Dấu vũ khí: búa nhỏ thêm vào bộ dấu của K-395. */
const markW = (kind) => kind !== 'hammer' ? mark(kind)
  : g('translate(9 55) rotate(-40)', line(-7, 0, 5, 0, C.ink, 5), line(-7, 0, 5, 0, C.wood, 2.4),
    poly([[4, -6], [11, -6], [11, 6], [4, 6]], C.steelL, { sw: 2 }));
/** K-Búa: vòng nện tròn ở đáy (ellipse dẹt, viền mực + màu + vòng trong đứt). */
const slamRing = (cx, cy, rx, ry, col, inner = C.white) => [
  ellipse(cx, cy, rx, ry, 'none', { sw: 6, stroke: C.ink }), ellipse(cx, cy, rx, ry, 'none', { sw: 2.8, stroke: col }),
  ellipse(cx, cy, rx * 0.68, ry * 0.62, 'none', { sw: 4.5, stroke: C.ink }), ellipse(cx, cy, rx * 0.68, ry * 0.62, 'none', { sw: 1.8, stroke: inner, dash: '4 3' })];
/** Tấm thép lục giác (H-Kim). */
const hexPlate = (x, y, r, fill = KIM.c, rot = -90) => [poly(ngon(x, y, r, 6, rot), fill, { sw: 2.4 }),
  poly(ngon(x, y, r * 0.55, 6, rot), 'none', { sw: 1.4, stroke: KIM.a }), circle(x - r * 0.25, y - r * 0.3, r * 0.16, C.white)];
/** Khối đá vuông có vết nứt (H-Thổ). */
const block = (x, y, s, rot = 0, fill = THO.c) => g(`translate(${x} ${y}) rotate(${rot})`,
  rect(-s / 2, -s / 2, s, s, fill, { sw: 2.4 }), poly([[-s / 2, s * 0.1], [s / 2, s * 0.1], [s / 2, s / 2], [-s / 2, s / 2]], THO.m, { sw: 0, op: 0.8 }),
  rect(-s / 2, -s / 2, s, s, 'none', { sw: 2.4 }), polyline([[-s * 0.2, -s / 2], [0, -s * 0.1], [-s * 0.1, s * 0.2]], THO.d, 1.5),
  line(-s * 0.35, -s * 0.32, s * 0.15, -s * 0.32, THO.l, 1.6, { op: 0.9 }));
/** Vết nứt đất. */
const crack = (pts_, w = 2.4) => inkLine(pts_, THO.d, w);
const plus = (x, y, r, col = HEAL) => poly([[x - r * 0.35, y - r], [x + r * 0.35, y - r], [x + r * 0.35, y - r * 0.35], [x + r, y - r * 0.35], [x + r, y + r * 0.35],
  [x + r * 0.35, y + r * 0.35], [x + r * 0.35, y + r], [x - r * 0.35, y + r], [x - r * 0.35, y + r * 0.35], [x - r, y + r * 0.35], [x - r, y - r * 0.35], [x - r * 0.35, y - r * 0.35]], col, { sw: 2 });
const stun = (x, y, sp) => [-1, 0, 1].map((k) => poly(star(x + k * sp, y - (k ? 0 : 3), 4, 1.7, 4), C.gold, { sw: 1.6 }));
/** K-Pháo: tia dày (mực + màu + lõi trắng). */
const beam = (x1, y1, x2, y2, col, w = 8) => [polyline([[x1, y1], [x2, y2]], C.ink, w + 4), polyline([[x1, y1], [x2, y2]], col, w), polyline([[x1, y1], [x2, y2]], C.white, w * 0.35)];
/** K-Pháo: vòng nạp năng lượng ở đầu tia. */
const charge = (x, y, r) => [circle(x, y, r, 'none', { sw: 5, stroke: C.ink }), circle(x, y, r, 'none', { sw: 2.4, stroke: ENERGY }), circle(x, y, r * 0.4, C.white, { sw: 1.6 })];
const burst = (x, y, r, col, n = 8) => [poly(star(x, y, r, r * 0.5, n, -90), col, { sw: 2.2 }), poly(star(x, y, r * 0.5, r * 0.25, n, -90), C.white, { sw: 0 })];
/** Xoắn ốc nhìn từ trên (Gió). */
const spiral = (cx, cy, turns, k, sq, col, w = 3) => {
  let d = `M${cx} ${cy}`;
  for (let t = 0.4; t <= turns * Math.PI; t += 0.3) d += ` L${(cx + Math.cos(t) * k * t).toFixed(1)} ${(cy + Math.sin(t) * k * t * sq).toFixed(1)}`;
  return inkPath(d, col, w);
};
/** Chuỗi chấm thẳng (K-Súng) từ (x,y) theo hướng a, n viên, bước st, viên đầu to nhất. */
const dotRow = (x, y, a, n, st, r, col) => {
  const c = Math.cos(rad(a)), s = Math.sin(rad(a)), out = [];
  for (let i = n - 1; i >= 0; i--) out.push(...dot(x + c * st * i, y + s * st * i, i === n - 1 ? r : r * (0.55 + 0.35 * i / n), col));
  return out;
};

// Hướng bố cục chốt sau khi đo (xoay / lật phần hình chính, giữ dấu vũ khí + huy hiệu).
const LAT = 'matrix(-1 0 0 1 64 0)', UP_DOWN = 'matrix(1 0 0 -1 0 64)';
const TURN = {
  kit_ranger_gio_10_gun_v1: 'rotate(270 32 32)',
  kit_guardian_kim_10_hammer_v1: LAT,
  kit_guardian_kim_20_hammer: LAT,
  kit_guardian_kim_20_hammer_v1: 'rotate(270 32 32)',
  kit_guardian_kim_30_hammer: LAT,
  kit_guardian_kim_40_hammer: LAT,
  kit_guardian_tho_20_hammer: LAT,
  kit_guardian_tho_20_hammer_v1: LAT,
  kit_guardian_tho_30_hammer: LAT,
  kit_mage_bang_20_scepter: LAT,
  kit_mage_bang_20_scepter_v1: LAT,
  kit_mage_lua_20_scepter_v1: UP_DOWN,
  kit_mage_lua_30_scepter: LAT,
  kit_mage_lua_50_scepter: LAT,
  kit_mage_set_30_scepter: LAT,
  kit_mage_set_50_scepter: LAT,
  kit_ranger_gio_10_beam_cannon: UP_DOWN,
  kit_ranger_gio_10_beam_cannon_v1: 'rotate(90 32 32)',
  kit_ranger_gio_10_gun: 'rotate(180 32 32)',
  kit_ranger_gio_20_beam_cannon_v1: LAT,
  kit_ranger_gio_20_gun: 'rotate(180 32 32)',
  kit_ranger_gio_30_beam_cannon: LAT,
  kit_ranger_gio_30_gun: UP_DOWN,
  kit_ranger_gio_40_beam_cannon: LAT,
  kit_ranger_gio_40_gun: LAT,
  kit_ranger_gio_50_beam_cannon: LAT,
  kit_ranger_gio_50_crossbow: LAT,
  kit_ranger_gio_50_gun: LAT,
  kit_ranger_thucvat_10_beam_cannon: 'rotate(270 32 32)',
  kit_ranger_thucvat_10_beam_cannon_v1: UP_DOWN,
  kit_ranger_thucvat_20_beam_cannon: LAT,
  kit_ranger_thucvat_20_beam_cannon_v1: LAT,
  kit_ranger_thucvat_20_crossbow_v1: 'rotate(90 32 32)',
  kit_ranger_thucvat_40_beam_cannon: UP_DOWN,
  kit_ranger_thucvat_40_crossbow: 'rotate(180 32 32)',
  kit_ranger_thucvat_40_gun: 'rotate(180 32 32)',
  kit_ranger_thucvat_50_beam_cannon: LAT,
  kit_ranger_thucvat_50_gun: LAT,
};
const turned = (id, draw) => (s) => {
  draw(s);
  if (!TURN[id]) return;
  const mk = s.body.pop();
  s.body = [g(TURN[id], ...s.body), mk];
};

export function addWeaponSkillIconsK519(icon0) {
  const icon = (id, draw) => icon0(id, turned(id, draw));
  const v = (id, draw) => icon0(id, (s) => { turned(id, draw)(s); s.add(v2Badge()); });

  // ============================================================ HỘ VỆ · BÚA · KIM (K-Búa: vòng nện ở đáy · H-Kim: lục giác thép)
  // Giáp Búa Kim: vòm 7 tấm lục giác thép ôm quanh, đứng trên vòng nện.
  icon('kit_guardian_kim_10_hammer', (s) => {
    s.add(s.glow(36, 30, 30, KIM.a, 0.35));
    s.add(...slamRing(36, 52, 26, 8, KIM.a));
    for (let k = 0; k < 6; k++) { const a = rad(k * 60 - 90); s.add(...hexPlate(36 + Math.cos(a) * 17, 28 + Math.sin(a) * 17, 8.5)); }
    s.add(...hexPlate(36, 28, 9, KIM.a, -90));
    s.add(markW('hammer'));
  });
  // Giáp Búa Nhanh: MỘT tấm lục giác nhỏ + mũi tên quay vòng nhanh (vòm ↔ một tấm, lâu ↔ nhanh).
  v('kit_guardian_kim_10_hammer_v1', (s) => {
    s.add(s.glow(46, 36, 30, KIM.a, 0.35));
    s.add(...slamRing(38, 54, 20, 6, KIM.a));
    s.add(...inkPath('M18 30 A20 20 0 0 1 56 22', KIM.a, 3), poly([[50, 14], [60, 22], [50, 28]], KIM.a, { sw: 2 }));
    s.add(...inkPath('M58 38 A20 20 0 0 1 22 44', KIM.c, 3), poly([[26, 50], [16, 44], [26, 38]], KIM.c, { sw: 2 }));
    s.add(...hexPlate(38, 32, 11, KIM.c));
    s.add(markW('hammer'));
  });
  // Búa Lao: mũi nêm lục giác thép lao sang phải, vòng nện dựng đứng ở đầu (húc văng).
  icon('kit_guardian_kim_20_hammer', (s) => {
    s.add(s.glow(46, 30, 22, KIM.a, 0.35));
    s.add(...inkLine([[6, 22], [22, 22]], KIM.a, 2.4), ...inkLine([[4, 32], [24, 32]], KIM.a, 2.4), ...inkLine([[6, 42], [22, 42]], KIM.a, 2.4));
    s.add(...hexPlate(30, 22, 8), ...hexPlate(30, 42, 8), ...hexPlate(42, 32, 10, KIM.c, 0));
    s.add(ellipse(56, 32, 6, 22, 'none', { sw: 6, stroke: C.ink }), ellipse(56, 32, 6, 22, 'none', { sw: 2.8, stroke: KIM.a }));
    s.add(...stun(52, 8, 7));
    s.add(markW('hammer'));
  });
  // Búa Lao Xa: MỘT tấm lục giác nhỏ ở đầu vệt lao rất dài chéo lên (ngắn mạnh ↔ xa nhẹ).
  v('kit_guardian_kim_20_hammer_v1', (s) => {
    s.add(s.glow(48, 18, 18, KIM.a, 0.35));
    s.add(...inkLine([[14, 50], [42, 22]], KIM.a, 4), ...inkLine([[22, 56], [46, 32]], KIM.m, 2), ...inkLine([[8, 42], [34, 16]], KIM.m, 2));
    s.add(...hexPlate(48, 17, 9, KIM.c, 0));
    s.add(ellipse(56, 10, 4, 10, 'none', { sw: 5, stroke: C.ink, op: 0.9 }), ellipse(56, 10, 4, 10, 'none', { sw: 2.2, stroke: KIM.a }));
    s.add(markW('hammer'));
  });
  // Búa Neo: bức chắn cong rộng 5 tấm lục giác phía trên, cọc neo cắm xuống vòng nện.
  icon('kit_guardian_kim_30_hammer', (s) => {
    s.add(s.glow(34, 22, 30, KIM.a, 0.3, 16));
    s.add(...slamRing(34, 54, 18, 6, KIM.a));
    s.add(...inkLine([[34, 26], [34, 52]], KIM.m, 4));
    for (let k = 0; k < 5; k++) { const a = rad(-160 + k * 35); s.add(...hexPlate(34 + Math.cos(a) * 24, 34 + Math.sin(a) * 22, 8)); }
    s.add(poly([[29, 48], [39, 48], [34, 56]], KIM.c, { sw: 2 }));
    s.add(markW('hammer'));
  });
  // Búa Kim Bổ: khối lục giác lớn bổ xuống giữa vòng nện rộng, mảnh thép văng hai bên.
  icon('kit_guardian_kim_40_hammer', (s) => {
    s.add(s.glow(36, 40, 30, KIM.a, 0.35));
    s.add(...slamRing(36, 50, 28, 10, KIM.a));
    s.add(...inkLine([[36, 4], [36, 16]], KIM.l, 2.4), ...inkLine([[24, 6], [28, 16]], KIM.m, 2), ...inkLine([[48, 6], [44, 16]], KIM.m, 2));
    s.add(...hexPlate(36, 32, 15, KIM.c, 0));
    s.add(poly([[8, 38], [14, 30], [16, 40]], KIM.m, { sw: 2 }), poly([[60, 36], [56, 28], [52, 38]], KIM.m, { sw: 2 }), poly([[58, 20], [62, 14], [52, 16]], KIM.l, { sw: 2 }));
    s.add(markW('hammer'));
  });
  // Búa Hộ Thần: vầng lục giác sáng trên cao, 3 dấu hồi máu bên dưới quanh vòng nện (cả đội).
  icon('kit_guardian_kim_50_hammer', (s) => {
    s.add(s.glow(36, 20, 28, C.gold, 0.45));
    s.add(poly(ngon(36, 20, 16, 6, -90), 'none', { sw: 6, stroke: C.ink }), poly(ngon(36, 20, 16, 6, -90), 'none', { sw: 3, stroke: C.gold }));
    s.add(...hexPlate(36, 20, 8, '#FFF6C8'));
    for (let k = 0; k < 6; k++) { const a = rad(k * 60 - 60); s.add(...inkLine([[36 + Math.cos(a) * 19, 20 + Math.sin(a) * 19], [36 + Math.cos(a) * 25, 20 + Math.sin(a) * 25]], C.gold, 2)); }
    s.add(...slamRing(36, 52, 24, 7, KIM.a));
    s.add(plus(18, 46, 5), plus(36, 52, 5.5), plus(54, 46, 5));
    s.add(markW('hammer'));
  });

  // ============================================================ HỘ VỆ · BÚA · THỔ (H-Thổ: khối vuông, vết nứt, nâu đất)
  // Giáp Đá Nặng: vòm 7 khối đá xếp bán nguyệt dày che trên đầu, vành giáp cam ôm ngoài, khối lõi lớn giữa, đứng trên vòng nện.
  icon('kit_guardian_tho_10_hammer', (s) => {
    s.add(s.glow(46, 26, 30, THO.a, 0.45));
    s.add(...slamRing(36, 54, 26, 7, THO.a, THO.l));
    s.add(...inkPath('M6 50 A30 34 0 0 1 66 50', THO.a, 4));
    for (let k = 0; k < 5; k++) { const a = rad(180 + k * 45); s.add(block(36 + Math.cos(a) * 21, 46 + Math.sin(a) * 24, 13, k * 45 - 90, k % 2 ? THO.m : THO.c)); }
    s.add(block(36, 42, 14, 0, THO.l));
    s.add(markW('hammer'));
  });
  // Giáp Đá Hồi: 3 khối đá xếp tam giác thưa, dấu hồi máu lớn ở giữa (dày ↔ hồi).
  v('kit_guardian_tho_10_hammer_v1', (s) => {
    s.add(s.glow(38, 32, 26, HEAL, 0.3));
    s.add(...slamRing(38, 54, 22, 6, THO.a, THO.l));
    s.add(block(38, 12, 13, 12), block(20, 42, 13, -10), block(56, 42, 13, 18));
    s.add(plus(38, 32, 9));
    s.add(markW('hammer'));
  });
  // Chấn Địa: búa nện tạo hố đất tối rộng, vết nứt toả xa ra mép, sao choáng trên hố.
  icon('kit_guardian_tho_20_hammer', (s) => {
    s.add(s.glow(16, 46, 30, THO.d, 0.45));
    s.add(ellipse(32, 44, 31, 15, THO.d, { sw: 3 }), ellipse(32, 46, 18, 8, '#3A2618', { sw: 0 }));
    s.add(...crack([[32, 46], [16, 52], [4, 46]], 3), ...crack([[32, 46], [48, 54], [62, 48]], 3), ...crack([[32, 46], [26, 34], [30, 30]], 2.4), ...crack([[32, 46], [42, 34]], 2.4));
    s.add(...slamRing(32, 46, 12, 5, THO.a, THO.l));
    s.add(...stun(32, 18, 11));
    s.add(markW('hammer'));
  });
  // Chấn Địa Hẹp: MỘT cột đá vuông cao đâm lên giữa vòng nện nhỏ (rộng ↔ hẹp sâu).
  v('kit_guardian_tho_20_hammer_v1', (s) => {
    s.add(s.glow(40, 30, 22, THO.c, 0.4, 28));
    s.add(...slamRing(40, 52, 14, 5, THO.a, THO.l));
    s.add(poly([[32, 52], [34, 16], [40, 8], [46, 16], [48, 52]], THO.c, { sw: 3 }), poly([[40, 8], [46, 16], [48, 52], [40, 52]], THO.m, { sw: 0, op: 0.8 }));
    s.add(poly([[32, 52], [34, 16], [40, 8], [46, 16], [48, 52]], 'none', { sw: 3 }), ...crack([[38, 20], [42, 30], [38, 40]], 1.8));
    s.add(...stun(56, 26, 0).slice(0, 1), ...stun(24, 22, 0).slice(0, 1));
    s.add(markW('hammer'));
  });
  // Tường Búa Đá: hàng 2 tầng khối đá ngang, vết nứt dọc, vòng nện dưới chân tường.
  icon('kit_guardian_tho_30_hammer', (s) => {
    s.add(s.glow(34, 30, 30, THO.c, 0.3, 18));
    s.add(...slamRing(34, 50, 30, 7, THO.a, THO.l));
    for (let i = 0; i < 4; i++) s.add(block(13 + i * 14, 40, 13));
    for (let i = 0; i < 3; i++) s.add(block(20 + i * 14, 26, 13));
    s.add(block(34, 12, 11, 8));
    s.add(...crack([[34, 20], [30, 30], [36, 40], [32, 48]], 2));
    s.add(markW('hammer'));
  });
  // Búa Địa Chấn: ba lớp sóng đất gãy khúc ngang cả ô, cục đá bật lên giữa.
  icon('kit_guardian_tho_40_hammer', (s) => {
    s.add(s.glow(36, 40, 30, THO.a, 0.3));
    for (const [y, c] of [[22, THO.l], [36, THO.a], [50, THO.c]]) s.add(...inkLine([[2, y], [12, y - 6], [22, y + 4], [32, y - 6], [42, y + 4], [52, y - 6], [62, y + 2]], c, 3.2));
    s.add(...slamRing(36, 58, 18, 4, THO.a, THO.l));
    s.add(block(36, 8, 11, 30, THO.c));
    s.add(markW('hammer'));
  });
  // Núi Đổ: giáp đá chóp nhọn giữa, 6 tảng đá rơi dồn vào vòng nện quanh mình.
  icon('kit_guardian_tho_50_hammer', (s) => {
    s.add(s.glow(36, 38, 30, THO.a, 0.3));
    s.add(...slamRing(36, 46, 28, 12, THO.a, THO.l));
    s.add(poly([[26, 46], [36, 24], [46, 46]], THO.c, { sw: 3 }), poly([[36, 24], [46, 46], [36, 46]], THO.m, { sw: 0, op: 0.8 }), poly([[26, 46], [36, 24], [46, 46]], 'none', { sw: 3 }));
    for (const [x, y, r] of [[10, 20, 20], [22, 6, -10], [50, 6, 15], [60, 22, -20]]) { s.add(block(x, y, 10, r)); }
    s.add(...inkLine([[14, 28], [20, 36]], THO.l, 1.8), ...inkLine([[56, 30], [52, 36]], THO.l, 1.8));
    s.add(...stun(36, 16, 8));
    s.add(markW('hammer'));
  });

  // ============================================================ PHÁP SƯ · GẬY 2 TAY · BĂNG (K-Gậy2: hai vòng quỹ đạo · H-Băng: tinh thể)
  // Vòng Băng Rộng: vòng tinh thể dẹt rất rộng sát đáy, tinh thể lớn ở tâm, quỹ đạo dẹt.
  icon('kit_mage_bang_20_scepter', (s) => {
    s.add(s.glow(34, 40, 30, ICE.c, 0.35, 16));
    s.add(ellipse(34, 44, 29, 12, ICE.d, { sw: 3, op: 0.5 }));
    s.add(orbits(34, 44, 29, 12, 0, ICE.m));
    for (let k = 0; k < 6; k++) { const a = rad(k * 60); s.add(...flake(34 + Math.cos(a) * 26, 44 + Math.sin(a) * 10, 6, 15)); }
    s.add(...crystal(34, 22, 12, 0));
    s.add(mark('scepter'));
  });
  // Băng Đóng: một khối băng vuông nhỏ đóng kín, quỹ đạo dựng đứng ôm quanh (rộng ↔ nhỏ đứng yên).
  v('kit_mage_bang_20_scepter_v1', (s) => {
    s.add(s.glow(38, 32, 22, ICE.c, 0.45));
    s.add(orbits(38, 32, 12, 27, 25, ICE.m));
    s.add(poly([[26, 22], [50, 20], [52, 44], [28, 46]], ICE.c, { sw: 3 }), poly([[26, 22], [50, 20], [38, 30]], ICE.l, { sw: 0, op: 0.85 }), poly([[52, 44], [28, 46], [38, 34]], ICE.d, { sw: 0, op: 0.6 }));
    s.add(poly([[26, 22], [50, 20], [52, 44], [28, 46]], 'none', { sw: 3 }));
    s.add(...crystal(39, 33, 6, 0));
    s.add(mark('scepter'));
  });
  // Tường Băng Dày: hàng 5 lăng trụ băng nhọn đứng, quỹ đạo nằm ngang cắt qua chân tường.
  icon('kit_mage_bang_30_scepter', (s) => {
    s.add(s.glow(36, 32, 30, ICE.c, 0.35, 22));
    for (const [x, h, w] of [[12, 26, 6], [24, 38, 7], [36, 46, 8], [48, 38, 7], [60, 26, 6]]) {
      s.add(poly([[x - w, 50], [x - w, 50 - h * 0.7], [x, 50 - h], [x + w, 50 - h * 0.7], [x + w, 50]], ICE.c, { sw: 2.6 }), poly([[x, 50 - h], [x + w, 50 - h * 0.7], [x + w, 50], [x, 50]], ICE.d, { sw: 0, op: 0.55 }));
    }
    s.add(orbits(36, 50, 30, 7, 0, ICE.m));
    s.add(mark('scepter'));
  });
  // Sóng Nước Lớn: sóng băng gãy góc (răng cưa) cuộn từ trái sang, quỹ đạo nghiêng phía sau.
  icon('kit_mage_bang_40_scepter', (s) => {
    s.add(s.glow(38, 30, 30, ICE.c, 0.35));
    s.add(orbits(38, 30, 26, 10, -35, ICE.m));
    s.add(poly([[6, 50], [14, 36], [24, 24], [38, 12], [54, 10], [62, 18], [52, 18], [46, 26], [50, 34], [40, 30], [36, 40], [30, 50]], ICE.c, { sw: 3 }));
    s.add(poly([[24, 24], [38, 12], [54, 10], [62, 18], [52, 18], [46, 26], [40, 22]], ICE.l, { sw: 0, op: 0.85 }));
    s.add(poly([[6, 50], [14, 36], [24, 24], [30, 50]], ICE.d, { sw: 0, op: 0.6 }));
    s.add(...crystal(54, 46, 7, 15));
    s.add(mark('scepter'));
  });
  // Bão Tuyết Lớn: quỹ đạo dẹt trên cao làm mây, tinh thể 6 cánh rơi thẳng thành 3 cột.
  icon('kit_mage_bang_50_scepter', (s) => {
    s.add(s.glow(36, 16, 30, ICE.c, 0.35, 14));
    s.add(orbits(36, 13, 28, 8, 0, ICE.m));
    for (const [x, y, r] of [[16, 30, 8], [36, 28, 9], [56, 30, 8], [26, 46, 7.5], [46, 46, 7.5], [36, 59, 6], [58, 54, 6]]) s.add(...flake(x, y, r, 0));
    s.add(mark('scepter'));
  });

  // ============================================================ PHÁP SƯ · GẬY 2 TAY · LỬA
  // Lửa Nảy Nặng: MỘT cầu lửa lớn nảy hai cung dài dưới đất (vòng quỹ đạo là đường nảy).
  icon('kit_mage_lua_20_scepter', (s) => {
    s.add(s.glow(48, 20, 22, FIRE.c, 0.45));
    s.add(...inkPath('M6 46 Q16 22 28 46', FIRE.g, 2.6), ...inkPath('M28 46 Q38 14 48 26', FIRE.g, 2.6));
    s.add(ellipse(16, 50, 10, 3.5, 'none', { sw: 4.5, stroke: C.ink }), ellipse(16, 50, 10, 3.5, 'none', { sw: 2, stroke: FIRE.c }));
    s.add(ellipse(30, 50, 8, 3, 'none', { sw: 4.5, stroke: C.ink }), ellipse(30, 50, 8, 3, 'none', { sw: 2, stroke: FIRE.c }));
    s.add(...fireCore(48, 22, 12));
    s.add(mark('scepter'));
  });
  // Lửa Lan Xa: 4 cầu lửa nhỏ dần nối nhau bằng cung nảy liên tiếp lên phải (một nặng ↔ nhiều lan).
  v('kit_mage_lua_20_scepter_v1', (s) => {
    s.add(s.glow(40, 30, 28, FIRE.c, 0.3));
    s.add(...inkPath('M20 50 Q26 36 32 42 Q38 26 44 30 Q50 16 56 16', FIRE.g, 2));
    s.add(...fireCore(20, 50, 7.5), ...fireCore(33, 41, 6.5), ...fireCore(45, 29, 5.5), ...fireCore(56, 15, 4.5));
    s.add(mark('scepter'));
  });
  // Mưa Lửa Lớn: 3 cầu lửa to rơi thẳng xuống, vòng quỹ đạo rộng nằm dưới đất làm vùng cháy.
  icon('kit_mage_lua_30_scepter', (s) => {
    s.add(s.glow(36, 46, 30, FIRE.c, 0.35, 14));
    s.add(orbits(36, 50, 28, 8, 0, FIRE.g));
    for (const [x, y] of [[18, 26], [36, 18], [54, 26]]) { s.add(...inkLine([[x, y - 14], [x, y - 4]], FIRE.g, 2.4)); s.add(...fireCore(x, y + 4, 6.5)); }
    s.add(mark('scepter'));
  });
  // Núi Lửa Lớn: núi đá đen gãy góc phun cột lửa, hai vòng quỹ đạo quanh miệng núi.
  icon('kit_mage_lua_50_scepter', (s) => {
    s.add(s.glow(38, 20, 28, FIRE.c, 0.45));
    s.add(poly([[8, 60], [28, 28], [48, 28], [64, 60]], '#3A2A3E', { sw: 3 }), poly([[28, 28], [48, 28], [40, 40], [34, 36]], FIRE.d, { sw: 0 }));
    s.add(...inkLine([[30, 40], [24, 54]], FIRE.c, 2.4), ...inkLine([[46, 40], [52, 56]], FIRE.c, 2.4));
    s.add(orbits(38, 22, 22, 7, 0, FIRE.g));
    s.add(flame(38, 16, 8, -90), flame(24, 10, 4.5, -120), flame(52, 10, 4.5, -60));
    s.add(mark('scepter'));
  });

  // ============================================================ PHÁP SƯ · GẬY 2 TAY · SÉT
  // Lưới Điện Rộng: lưới kim cương nút sét nằm dẹt dưới đất, quỹ đạo bao quanh.
  icon('kit_mage_set_30_scepter', (s) => {
    s.add(s.glow(36, 40, 30, VOLT.c, 0.35, 16));
    s.add(orbits(36, 40, 30, 14, 0, VOLT.m));
    const P = [[12, 40], [24, 32], [36, 24], [48, 32], [60, 40], [48, 48], [36, 56], [24, 48], [36, 40]];
    s.add(...zap(12, 40, 36, 24, 3, 2, 2.4, 1), ...zap(36, 24, 60, 40, 3, 2, 2.4, 2), ...zap(60, 40, 36, 56, 3, 2, 2.4, 3), ...zap(36, 56, 12, 40, 3, 2, 2.4, 4));
    s.add(...zap(24, 32, 48, 48, 3, 2, 2, 5), ...zap(48, 32, 24, 48, 3, 2, 2, 6));
    for (const [x, y] of P) s.add(...node(x, y, 3.6));
    s.add(mark('scepter'));
  });
  // Mưa Sét Lớn: quỹ đạo trên cao làm mây, 3 tia sét gãy rơi song song xiên.
  icon('kit_mage_set_40_scepter', (s) => {
    s.add(s.glow(36, 14, 30, VOLT.c, 0.4, 14));
    s.add(orbits(36, 12, 28, 8, 0, VOLT.m));
    s.add(...zap(20, 18, 12, 54, 4, 4, 3.4, 1), ...zap(38, 18, 30, 60, 4, 4, 3.4, 2), ...zap(56, 18, 48, 54, 4, 4, 3.4, 3));
    s.add(mark('scepter'));
  });
  // Thiên Lôi Lớn: một cột sét khổng lồ dọc giữa rơi vào vòng nổ rộng có 4 nút.
  icon('kit_mage_set_50_scepter', (s) => {
    s.add(s.glow(36, 46, 30, VOLT.c, 0.4, 18));
    s.add(orbits(36, 48, 28, 10, 0, VOLT.m));
    s.add(...zap(30, 0, 36, 44, 5, 6, 9, 9));
    for (const [x, y] of [[10, 48], [62, 48], [22, 40], [50, 40]]) s.add(...node(x, y, 4));
    s.add(poly(star(36, 46, 9, 4, 8, -90), C.white, { sw: 2 }));
    s.add(mark('scepter'));
  });

  // ============================================================ XẠ THỦ · PHÁO TIA · GIÓ (K-Pháo: tia dày + vòng nạp · H-Gió: xoáy, vệt mảnh)
  // Chùm Pháo: vòng nạp trái, tia dày ngang, nổ thành xoáy gió ở đích.
  icon('kit_ranger_gio_10_beam_cannon', (s) => {
    s.add(s.glow(48, 30, 20, WIND.c, 0.4));
    s.add(...beam(18, 30, 40, 30, WIND.m, 8));
    s.add(...charge(16, 30, 9));
    s.add(...spiral(50, 30, 3.4, 1.3, 1, WIND.c, 2.4));
    s.add(...gust('M40 12 Q52 8 60 16', 2), ...gust('M40 48 Q52 54 60 46', 2));
    s.add(mark('cannon'));
  });
  // Pháo Gió Nhanh: HAI tia ngắn mảnh nối đuôi (một dày ↔ hai nhanh), nổ nhỏ.
  v('kit_ranger_gio_10_beam_cannon_v1', (s) => {
    s.add(s.glow(40, 40, 20, WIND.c, 0.35));
    s.add(...charge(20, 44, 7));
    s.add(...beam(26, 40, 38, 32, WIND.m, 5), ...beam(42, 30, 54, 22, WIND.m, 5));
    s.add(...burst(57, 20, 6, WIND.c, 6));
    s.add(...gust('M14 24 L30 16', 1.8, WIND.l), ...gust('M30 58 L48 50', 1.8, WIND.l));
    s.add(mark('cannon'));
  });
  // Đạn Gió: HAI viên đạn gió lớn nhọn đầu (giọt gió quấn) nối nhau thẳng ngang.
  icon('kit_ranger_gio_10_gun', (s) => {
    s.add(s.glow(42, 30, 22, WIND.d, 0.4));
    for (const x of [30, 52]) {
      s.add(path(`M${x + 9} 30 Q${x} 18 ${x - 10} 24 Q${x - 6} 30 ${x - 10} 36 Q${x} 42 ${x + 9} 30Z`, WIND.d, { sw: 2.6 }));
      s.add(...dot(x + 1, 30, 4, WIND.l));
    }
    s.add(...gust('M4 24 Q12 30 18 30', 2, WIND.m), ...gust('M4 36 Q12 30 18 30', 2, WIND.m));
    s.add(mark('gun'));
  });
  // Quạt Đạn Gió: 3 viên đạn gió nhọn đầu toả quạt từ một điểm (hai nối ↔ ba toả).
  v('kit_ranger_gio_10_gun_v1', (s) => {
    s.add(s.glow(46, 16, 22, WIND.c, 0.3));
    for (const a of [-60, -25, 10]) {
      const c = Math.cos(rad(a)), sn = Math.sin(rad(a)), x = 18 + c * 34, y = 46 + sn * 34;
      s.add(...inkLine([[18 + c * 8, 46 + sn * 8], [x - c * 8, y - sn * 8]], WIND.c, 1.8));
      s.add(g(`translate(${x} ${y}) rotate(${a})`, path('M9 0 Q0 -10 -10 -5 Q-6 0 -10 5 Q0 10 9 0Z', WIND.m, { sw: 2.4 }), circle(1, 0, 3.4, WIND.d)));
    }
    s.add(circle(18, 46, 5, WIND.c, { sw: 2.4 }));
    s.add(mark('gun'));
  });
  // Pháo Chẻ Ba: vòng nạp dưới, ba tia dày xoè lên, mỗi đầu một xoáy nhỏ.
  icon('kit_ranger_gio_20_beam_cannon', (s) => {
    s.add(s.glow(36, 20, 28, WIND.c, 0.35));
    for (const [x, y] of [[14, 16], [36, 8], [58, 16]]) { s.add(...beam(36, 46, x, y, WIND.m, 5)); s.add(...spiral(x, y, 2.6, 1.1, 1, WIND.c, 2)); }
    s.add(...charge(36, 48, 9));
    s.add(mark('cannon'));
  });
  // Pháo Gió Nổ: MỘT quả pháo lớn nổ thành vòng xoáy rộng (ba ↔ một lớn).
  v('kit_ranger_gio_20_beam_cannon_v1', (s) => {
    s.add(s.glow(38, 32, 30, WIND.c, 0.35));
    s.add(...spiral(38, 32, 4.2, 1.9, 0.85, WIND.c, 3.2));
    s.add(circle(38, 32, 9, WIND.m, { sw: 3 }), circle(36, 30, 3.5, C.white));
    s.add(...charge(58, 54, 5));
    s.add(mark('cannon'));
  });
  // Chùm Đạn Gió: 5 chuỗi chấm ngắn toả nửa vòng từ nòng xoáy dưới giữa.
  icon('kit_ranger_gio_20_gun', (s) => {
    s.add(s.glow(36, 34, 28, WIND.d, 0.3));
    for (let k = 0; k < 5; k++) s.add(...dotRow(36, 46, -170 + k * 40, 2, 12, 5, k % 2 ? C.white : WIND.c).map((x) => x));
    for (let k = 0; k < 5; k++) { const a = rad(-170 + k * 40); s.add(...dot(36 + Math.cos(a) * 34, 46 + Math.sin(a) * 30, 3, WIND.m)); }
    s.add(circle(36, 46, 6, WIND.d, { sw: 2.6 }));
    s.add(mark('gun'));
  });
  // Tia Gió Dài: MỘT viên đạn trắng lớn bay chéo lên, vệt gió teal dài phía sau (chùm ↔ một xa).
  v('kit_ranger_gio_20_gun_v1', (s) => {
    s.add(s.glow(46, 20, 18, C.white, 0.3));
    s.add(...inkLine([[20, 50], [40, 28]], WIND.d, 6), ...inkLine([[26, 54], [42, 36]], WIND.m, 2), ...inkLine([[14, 42], [32, 22]], WIND.m, 2));
    s.add(g('translate(48 20) rotate(-48)', path('M14 0 Q8 -10 -10 -9 Q-16 0 -10 9 Q8 10 14 0Z', C.white, { sw: 3 }),
      path('M-6 -6 Q2 0 -6 6', 'none', { sw: 2.4, stroke: WIND.d })));
    s.add(mark('gun'));
  });
  // Lốc Pháo: phễu lốc gió từ trên xuống, tia dày bắn từ vòng nạp ở đỉnh vào tâm phễu.
  icon('kit_ranger_gio_30_beam_cannon', (s) => {
    s.add(s.glow(38, 34, 28, WIND.c, 0.35));
    for (const [y, rx] of [[20, 24], [30, 19], [40, 14], [50, 9]]) s.add(ellipse(38, y, rx, rx * 0.28, 'none', { sw: 5.5, stroke: C.ink }), ellipse(38, y, rx, rx * 0.28, 'none', { sw: 2.4, stroke: WIND.c }));
    s.add(...inkLine([[38, 50], [36, 60]], WIND.m, 2.4));
    s.add(...beam(54, 6, 40, 24, ENERGY, 5));
    s.add(...charge(56, 6, 5));
    s.add(mark('cannon'));
  });
  // Lốc Nhỏ: xoắn ốc teal đậm dựng đứng, chuỗi chấm trắng bay vòng quanh.
  icon('kit_ranger_gio_30_gun', (s) => {
    s.add(s.glow(38, 30, 22, WIND.d, 0.4));
    s.add(...spiral(38, 30, 3.6, 1.6, 1.2, WIND.d, 3.4));
    for (let k = 0; k < 6; k++) { const a = rad(k * 50 - 140); s.add(...dot(38 + Math.cos(a) * 24, 30 + Math.sin(a) * 22, 1.8 + k * 0.6, C.white, WIND.c)); }
    s.add(mark('gun'));
  });
  // Mưa Pháo: 3 tia dày rơi thẳng từ vòng nạp trên cao xuống vùng đất.
  icon('kit_ranger_gio_40_beam_cannon', (s) => {
    s.add(s.glow(36, 48, 28, WIND.c, 0.3, 12));
    s.add(ellipse(36, 52, 28, 8, WIND.d, { sw: 3, op: 0.6 }));
    for (const x of [16, 36, 56]) { s.add(...charge(x, 9, 5.5)); s.add(...beam(x, 16, x, 46, WIND.m, 5)); s.add(...burst(x, 50, 5, WIND.c, 6)); }
    s.add(mark('cannon'));
  });
  // Mưa Tên Nỏ: 3 mũi nỏ rơi thẳng xuống vòng ngắm dẹt dưới đất, vệt gió đuôi.
  icon('kit_ranger_gio_40_crossbow', (s) => {
    s.add(s.glow(36, 48, 28, WIND.c, 0.3, 12));
    s.add(ellipse(38, 50, 24, 8, 'none', { sw: 5, stroke: C.ink }), ellipse(38, 50, 24, 8, 'none', { sw: 2.2, stroke: WIND.c }));
    s.add(...inkLine([[38, 40], [38, 60]], WIND.c, 1.8), ...inkLine([[16, 50], [60, 50]], WIND.c, 1.8));
    s.add(...shortBolt(20, 6, 75, 36, WIND.m), ...shortBolt(36, 2, 80, 40, WIND.m), ...shortBolt(52, 6, 85, 36, WIND.m));
    s.add(mark('xbow'));
  });
  // Mưa Đạn: 3 cột chấm rơi thẳng vào 3 vòng tóe nước nhỏ dưới đất.
  icon('kit_ranger_gio_40_gun', (s) => {
    s.add(s.glow(36, 30, 30, WIND.c, 0.3));
    for (const x of [16, 36, 56]) {
      s.add(...dotRow(x, 4, 90, 4, 10, 3.8, x === 36 ? C.white : WIND.m));
      s.add(ellipse(x, 54, 8, 3, 'none', { sw: 4.5, stroke: C.ink }), ellipse(x, 54, 8, 3, 'none', { sw: 2, stroke: WIND.c }));
    }
    s.add(mark('gun'));
  });
  // Bão Pháo: mây xoáy lớn trên cao, 4 tia dày xiên xuống.
  icon('kit_ranger_gio_50_beam_cannon', (s) => {
    s.add(s.glow(36, 18, 30, WIND.c, 0.35, 16));
    for (const x of [14, 28, 42, 56]) s.add(...beam(x + 2, 22, x - 6, 54, WIND.m, 4.5));
    s.add(...spiral(36, 14, 4.2, 1.9, 0.42, WIND.c, 3.4));
    s.add(...charge(36, 14, 5));
    s.add(mark('cannon'));
  });
  // Bão Nỏ: vệt gió cuộn ngang trên cao, 2 hàng mũi nỏ xiên chéo xuống trái.
  icon('kit_ranger_gio_50_crossbow', (s) => {
    s.add(s.glow(36, 46, 14, WIND.c, 0.3));
    s.add(...gust('M4 12 Q18 2 32 10 Q46 18 60 8', 2.6, WIND.c), ...gust('M8 22 Q22 14 36 22 Q50 30 62 22', 2, WIND.m));
    s.add(...shortBolt(58, 28, 135, 22, WIND.m, 1.1), ...shortBolt(44, 28, 135, 22, WIND.m, 1.1), ...shortBolt(30, 28, 135, 22, WIND.m, 1.1));
    s.add(...shortBolt(62, 42, 135, 20, WIND.m, 1.1), ...shortBolt(48, 42, 135, 20, WIND.m, 1.1));
    s.add(mark('xbow'));
  });
  // Xả Đạn: 6 chuỗi chấm xen trắng / teal song song chéo xuống phải, sát nhau.
  icon('kit_ranger_gio_50_gun', (s) => {
    s.add(s.glow(46, 16, 14, WIND.d, 0.35));
    for (let k = 0; k < 6; k++) s.add(...dotRow(4 + k * 10, 2, 62, 5, 8, 3.4, k % 2 ? WIND.d : C.white));
    s.add(mark('gun'));
  });

  // ============================================================ XẠ THỦ · PHÁO TIA · THỰC VẬT (H-Thực vật: lá, dây, vòng ngắm)
  // Tia Pháo Xuyên: tia dày ngang xuyên qua chiếc lá đứng, vòng nạp trái.
  icon('kit_ranger_thucvat_10_beam_cannon', (s) => {
    s.add(s.glow(40, 30, 24, LEAF.c, 0.35));
    s.add(leaf(44, 58, 52, -90));
    s.add(...beam(20, 30, 62, 30, LEAF.c, 7));
    s.add(...charge(16, 30, 9));
    s.add(mark('cannon'));
  });
  // Pháo Lá Nặng: hạt pháo tròn to bay chậm (vệt ngắn) nổ thành vòng lá rộng (xuyên ↔ nổ rộng).
  v('kit_ranger_thucvat_10_beam_cannon_v1', (s) => {
    s.add(s.glow(40, 36, 28, LEAF.c, 0.35));
    for (let k = 0; k < 8; k++) s.add(leaf(40, 36, 22, k * 45 + 22, k % 2 ? LEAF.c : LEAF.m));
    s.add(circle(40, 36, 9, LEAF.d, { sw: 3 }), circle(38, 34, 3.5, LEAF.l));
    s.add(...charge(56, 56, 5));
    s.add(mark('cannon'));
  });
  // Lưới Năng Lượng: lưới dây lục giác dẹt dưới đất, tia dày rót từ trên vào tâm lưới.
  icon('kit_ranger_thucvat_20_beam_cannon', (s) => {
    s.add(s.glow(36, 44, 30, LEAF.c, 0.3, 14));
    const H = ngon(36, 46, 28, 6, 0, 12);
    s.add(poly(H, LEAF.d, { sw: 3, op: 0.7 }));
    s.add(...vine(`M${H[0]} L${H[3]}`, 2.4), ...vine(`M${H[1]} L${H[4]}`, 2.4), ...vine(`M${H[2]} L${H[5]}`, 2.4));
    s.add(poly(H, 'none', { sw: 3, stroke: LEAF.m }));
    s.add(...beam(36, 12, 36, 42, ENERGY, 6), ...charge(36, 10, 7));
    s.add(mark('cannon'));
  });
  // Lưới Choáng: lồng năng lượng nhỏ (ô vuông 4 nút) + sao choáng, tia ngắn (rộng ↔ nhỏ choáng).
  v('kit_ranger_thucvat_20_beam_cannon_v1', (s) => {
    s.add(s.glow(40, 34, 20, ENERGY, 0.35));
    s.add(poly([[40, 20], [54, 34], [40, 48], [26, 34]], LEAF.d, { sw: 3 }));
    s.add(...inkLine([[33, 27], [47, 41]], ENERGY, 2), ...inkLine([[47, 27], [33, 41]], ENERGY, 2));
    for (const [x, y] of [[40, 20], [54, 34], [40, 48], [26, 34]]) s.add(circle(x, y, 3.5, ENERGY, { sw: 2 }));
    s.add(...stun(40, 10, 9));
    s.add(...beam(12, 48, 22, 40, LEAF.c, 4), ...charge(56, 54, 4.5));
    s.add(mark('cannon'));
  });
  // Bẫy Nỏ Rộng: vòng gai dây leo dẹt rất rộng, 3 mũi cắm quanh viền.
  icon('kit_ranger_thucvat_20_crossbow', (s) => {
    s.add(s.glow(36, 40, 30, LEAF.c, 0.3, 14));
    s.add(ellipse(36, 42, 28, 13, LEAF.d, { sw: 3, op: 0.7 }));
    s.add(...vine('M8 42 Q14 28 36 29 Q58 28 64 42 Q58 56 36 55 Q14 56 8 42', 3.2));
    for (let k = 0; k < 8; k++) { const a = rad(k * 45), x = 36 + Math.cos(a) * 28, y = 42 + Math.sin(a) * 13; s.add(poly([[x - 3, y], [x, y - 7], [x + 3, y]], LEAF.c, { sw: 1.8 })); }
    s.add(...shortBolt(20, 6, 70, 30, LEAF.c, 1.1), ...shortBolt(36, 4, 90, 32, LEAF.c, 1.1), ...shortBolt(52, 6, 110, 30, LEAF.c, 1.1));
    s.add(mark('xbow'));
  });
  // Bẫy Nỏ Gai: hàm gai nhỏ khép lại quanh vòng ngắm, 1 mũi nỏ cắm giữa (rộng ↔ nhỏ đau).
  v('kit_ranger_thucvat_20_crossbow_v1', (s) => {
    s.add(s.glow(40, 34, 22, LEAF.c, 0.35));
    s.add(...reticle(40, 36, 13, LEAF.l));
    for (let k = 0; k < 5; k++) { const x = 26 + k * 7; s.add(poly([[x - 3.5, 20], [x, 30], [x + 3.5, 20]], LEAF.m, { sw: 2 }), poly([[x - 3.5, 52], [x, 42], [x + 3.5, 52]], LEAF.m, { sw: 2 })); }
    s.add(...shortBolt(58, 8, 125, 26, LEAF.c));
    s.add(mark('xbow'));
  });
  // Pháo Hạt Nổ: tia dày chéo lên phải kết thúc bằng hạt giống nổ tung lớn.
  icon('kit_ranger_thucvat_40_beam_cannon', (s) => {
    s.add(s.glow(44, 22, 24, LEAF.c, 0.4));
    s.add(...beam(16, 48, 36, 30, LEAF.c, 7), ...charge(14, 50, 8));
    s.add(...burst(46, 20, 17, FIRE.g, 10));
    s.add(path('M46 12 Q54 20 46 30 Q38 20 46 12Z', LEAF.d, { sw: 2.4 }), line(46, 14, 46, 28, LEAF.c, 1.6));
    s.add(mark('cannon'));
  });
  // Hạt Nổ Nỏ: 3 mũi nỏ dồn vào vòng ngắm, giữa vòng là hạt giống nổ.
  icon('kit_ranger_thucvat_40_crossbow', (s) => {
    s.add(s.glow(40, 26, 24, LEAF.c, 0.35));
    s.add(...reticle(40, 26, 17, LEAF.c));
    s.add(...burst(40, 26, 11, FIRE.g, 8));
    s.add(path('M40 20 Q45 26 40 32 Q35 26 40 20Z', LEAF.d, { sw: 2 }));
    s.add(...shortBolt(14, 58, -50, 18, LEAF.m), ...shortBolt(40, 62, -90, 14, LEAF.m), ...shortBolt(64, 56, -130, 16, LEAF.m));
    s.add(mark('xbow'));
  });
  // Đạn Nổ: chuỗi chấm ngắn thẳng vào hạt nổ nhỏ phía trên phải.
  icon('kit_ranger_thucvat_40_gun', (s) => {
    s.add(s.glow(46, 22, 20, LEAF.c, 0.4));
    s.add(...dotRow(14, 44, -35, 3, 10, 4.2, LEAF.c));
    s.add(...burst(48, 20, 12, FIRE.g, 7));
    s.add(path('M48 14 Q53 20 48 26 Q43 20 48 14Z', LEAF.d, { sw: 2 }));
    s.add(leaf(54, 44, 10, 30, LEAF.m), leaf(30, 14, 9, -150, LEAF.m));
    s.add(mark('gun'));
  });
  // Rừng Pháo: rừng cột năng lượng (tia dày dựng đứng) cao thấp mọc từ vùng đất rộng.
  icon('kit_ranger_thucvat_50_beam_cannon', (s) => {
    s.add(s.glow(36, 40, 30, LEAF.c, 0.3, 18));
    s.add(ellipse(36, 50, 29, 9, LEAF.d, { sw: 3 }));
    for (const [x, h] of [[12, 18], [24, 30], [36, 40], [48, 30], [60, 18]]) { s.add(...beam(x, 50, x, 50 - h, LEAF.c, 5)); s.add(leaf(x, 50 - h, 8, -90, LEAF.m)); }
    s.add(mark('cannon'));
  });
  // Gai Nhỏ Dày: bãi nhiều gai nhỏ thấp phủ kín đáy, chuỗi chấm ngắn rơi xuống.
  icon('kit_ranger_thucvat_50_gun', (s) => {
    s.add(s.glow(36, 46, 30, LEAF.c, 0.3, 14));
    s.add(ellipse(36, 50, 28, 9, LEAF.d, { sw: 3 }));
    for (let k = 0; k < 9; k++) { const x = 10 + k * 6.6, b = 50 + (k % 2 ? 3 : -1); s.add(poly([[x - 3.5, b], [x, b - 10 - (k % 3) * 2], [x + 3.5, b]], k % 2 ? LEAF.c : LEAF.m, { sw: 2 })); }
    s.add(...dotRow(26, 8, 70, 3, 9, 3.6, LEAF.c), ...dotRow(46, 8, 110, 3, 9, 3.6, LEAF.c));
    s.add(mark('gun'));
  });
}
