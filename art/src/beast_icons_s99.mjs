// Icon nghề NGƯỜI GỌI THÚ (hệ Sinh Vật + Thực vật) cho 0.9.9 · S99-05 (K-251231-933) · Heather (DES-2), 01/01/2027.
// Nguồn: GOI-THU-SKILL-NUMBERS v1.01 (10 chiêu, 3 vũ khí) · TRAN-PHAI-ASCENDANCY mục 7 (16 nút) · hình của Dom (ART-099-BEASTMASTER).
// Luật đọc ở 28–48 px: mỗi icon MỘT hình lớn; cùng con thú thì khác phụ hoạ và khác hướng. Sinh Vật = hổ phách, Thực vật = xanh lá gai.
// Khung (64×64, atlas icons_skills): class_beastmaster · atk_<vũ khí> · kit_beastmaster_<hệ>_<mốc> · tp_beastmaster_<nút> · mark_root, mark_prey · kit_line_sinhvat.
import { C, circle, ellipse, g, line, ngon, path, poly, polyline, star } from './lib.mjs';
import { A, bearHead, hawk, horn, leaf, paw, plus, slash3, staff, streak, thorn, tigerHead, tip, vine, whip, wolfFace, wolfHead, at, mir } from './beast_kit_shapes.mjs';

const STEEL = '#E4ECF8', STEEL_D = '#8C97AD';
const wave = (x, y, r, a0, a1, col = A.ne, w = 3.6) => {
  const p = (a) => [x + Math.cos((a * Math.PI) / 180) * r, y + Math.sin((a * Math.PI) / 180) * r].map((n) => n.toFixed(1)).join(' ');
  const d = `M${p(a0)} A${r} ${r} 0 0 1 ${p(a1)}`;
  return path(d, 'none', { sw: w + 3.4, stroke: C.ink }) + path(d, 'none', { sw: w, stroke: col });
};
const zone = (x, y, rx, ry, col) => ellipse(x, y, rx, ry, col, { sw: 0, op: 0.3 }) + ellipse(x, y, rx, ry, 'none', { sw: 5.4, stroke: C.ink }) + ellipse(x, y, rx, ry, 'none', { sw: 2.6, stroke: col });
/** Mũi tên đặc hướng r (0 = sang phải). */
const arrow = (x, y, k, r, col = A.ne) => at(x, y, k, { rot: r }, 0, 0, poly([[-10, -3.4], [1, -3.4], [1, -8.5], [11, 0], [1, 8.5], [1, 3.4], [-10, 3.4]], col, { sw: 2.6 / k }));
/** Đồng hồ nhanh: vòng tròn hở + kim. */
const clock = (x, y, r, col = STEEL) => circle(x, y, r, A.dk, { sw: 2.8 }) + circle(x, y, r - 2.6, 'none', { sw: 2.2, stroke: col }) + line(x, y, x, y - r * 0.52, col, 2.4) + line(x, y, x + r * 0.4, y, col, 2.4);
/** Cây lớn: ba tầng tán rộng xếp vảy + đèn lục giác hổ phách, thân bọc giáp (cùng dáng `lifetree` của Dom). */
const TIER = [[[-1, 39], [5, 25], [32, 16], [59, 25], [65, 39], [54, 44], [43, 39], [32, 47], [21, 39], [10, 44], A.leafD], [[7, 27], [13, 15], [32, 7], [51, 15], [57, 27], [47, 31], [39, 26], [32, 33], [25, 26], [17, 31], A.leaf], [[16, 14], [22, 4], [32, -2], [42, 4], [48, 14], [39, 17], [32, 22], [25, 17], A.leafL]];
const tree = (x, y, k, o = {}) => at(x, y, k, o, 32, 32,
  poly([[25, 38], [39, 38], [41, 52], [52, 62], [40, 63], [32, 58], [24, 63], [12, 62], [23, 52]], A.woodD, { sw: 3.2 }), poly([[23, 42], [41, 42], [42, 52], [32, 58], [22, 52]], A.main, { sw: 2.8 }),
  TIER.map((t) => poly(t.slice(0, -1), t.at(-1), { sw: 3.4 })), ...[[32, 11], [20, 21], [44, 21], [10, 34], [54, 34]].map(([a, b]) => poly(ngon(a, b, 3.7, 6), A.ne, { sw: 2.2 })));
/** Mặt thú cây: trán gỗ, mắt khe, bờm lá. */
const treant = (x, y, k, o = {}) => at(x, y, k, o, 32, 32,
  poly([[32, 0], [25, 9], [13, 3], [15, 15], [3, 16], [12, 28], [52, 28], [61, 16], [49, 15], [51, 3], [39, 9]], A.leaf, { sw: 3.4 }), line(32, 6, 32, 16, A.leafL, 2.6), line(18, 9, 23, 18, A.leafL, 2.6), line(46, 9, 41, 18, A.leafL, 2.6),
  poly([[13, 22], [32, 17], [51, 22], [55, 40], [45, 58], [32, 63], [19, 58], [9, 40]], A.wood, { sw: 3.6 }), poly([[32, 17], [51, 22], [55, 40], [45, 58], [32, 63]], A.woodD, { sw: 0 }),
  poly([[12, 26], [32, 34], [52, 26], [50, 34], [32, 41], [14, 34]], A.main, { sw: 2.6 }), mir((m) => poly(m([[15, 36], [29, 42], [19, 46]]), A.neW, { sw: 2.4 }), 32), polyline([[21, 53], [26.5, 50], [32, 54], [37.5, 50], [43, 53]], C.ink, 3.2));
/** Giày giáp vuốt, mũi sang phải. */
const boot = (x, y, k) => at(x, y, k, {}, 32, 32,
  poly([[16, 4], [38, 4], [39, 28], [56, 38], [60, 54], [12, 54], [14, 30]], A.main, { sw: 3.4 }), poly([[39, 28], [56, 38], [60, 54], [34, 54], [30, 34]], A.shade, { sw: 0 }), poly([[16, 4], [38, 4], [39, 28], [56, 38], [60, 54], [12, 54], [14, 30]], 'none', { sw: 3.4 }),
  poly([[12, 2], [20, 6], [27, 1], [34, 6], [42, 2], [41, 15], [13, 15]], A.fur, { sw: 2.8 }), line(18, 36, 34, 32, A.ne, 3), ...[40, 49, 58].map((v) => poly([[v - 5, 55], [v + 1, 43], [v + 5, 56]], A.neW, { sw: 2 })));

export function addBeastmasterIcons(icon) {
  const amber = (s, x = 32, y = 32, r = 30, op = 0.45) => s.glow(x, y, r, A.ne, op);
  const green = (s, x = 32, y = 34, r = 30, op = 0.45) => s.glow(x, y, r, C.lime, op);

  // ============================================================ NGHỀ + DÒNG
  icon('class_beastmaster', (s) => {
    s.add(amber(s), poly(ngon(32, 32, 30, 6), A.dk, { sw: 3.4 }), poly(ngon(32, 32, 24.5, 6), 'none', { sw: 2.8, stroke: A.main }), paw(32, 34, 2.55, A.ne, { sw: 1.1 }));
  });
  icon('kit_line_sinhvat', (s) => {
    s.add(s.glow(32, 32, 32, A.ne, 0.35), circle(32, 32, 27, '#4A2A10', { sw: 3.5 }), circle(32, 32, 23.5, 'none', { sw: 2, stroke: A.ne, op: 0.85 }), paw(32, 34, 2.2, A.ne, { sw: 1.3 }));
  });

  // ============================================================ VŨ KHÍ (đòn J)
  icon('atk_whistle', (s) => s.add(amber(s, 44, 18, 24), horn(25, 38, 0.82), wave(44, 16, 12, -75, 15), wave(44, 16, 19, -70, 10, A.neW, 3)));
  icon('atk_beaststaff', (s) => s.add(amber(s, 44, 20, 24), zone(20, 53, 18, 7, A.ne), staff(36, 32, 0.86, { rot: 32 }), paw(17, 45, 1.45)));
  icon('atk_vinewhip', (s) => s.add(green(s, 34, 28, 28), whip(32, 32, 0.98)));

  // ============================================================ 10 CHIÊU · Sinh Vật
  // 10 Gọi Sói: một đầu sói há nanh lao sang phải, vệt gió.
  icon('kit_beastmaster_sinhvat_10', (s) => s.add(amber(s, 38, 32, 28), streak(2, 20, 15), streak(0, 47, 13), wolfHead(37, 31, 0.95, { jaw: 26 })));
  // 20 Gọi Chim Sáng: ưng sải cánh, vòng soi phía sau.
  icon('kit_beastmaster_sinhvat_20', (s) => s.add(amber(s, 32, 30, 32, 0.6), circle(32, 32, 27, 'none', { sw: 5, stroke: C.ink }), circle(32, 32, 27, 'none', { sw: 2.4, stroke: A.ne, dash: '9 5' }), hawk(32, 33, 0.56)));
  // 30 Gọi Gấu Giữ Quái: đầu gấu, hai mũi tên kéo VÀO.
  icon('kit_beastmaster_sinhvat_30', (s) => s.add(amber(s, 32, 28, 28), bearHead(32, 26, 0.83), arrow(12, 55, 0.95, 0), arrow(52, 55, 0.95, 180), poly([[32, 49], [37, 55], [32, 61], [27, 55]], A.neW, { sw: 2.2 })));
  // 40 Bầy Sói: ba sói, con đầu đàn nhìn thẳng.
  icon('kit_beastmaster_sinhvat_40', (s) => s.add(amber(s, 32, 32, 32), wolfFace(32, 24, 0.6), wolfHead(48, 48, 0.58, { jaw: 24, mane: false }), wolfHead(16, 48, 0.58, { jaw: 24, mane: false, flip: true })));
  // 50 Gọi Thú Lớn: đầu hổ nanh kiếm chiếm trọn ô.
  icon('kit_beastmaster_sinhvat_50', (s) => s.add(s.glow(32, 32, 34, A.tiger, 0.6), tigerHead(32, 30, 0.76)));

  // ============================================================ 10 CHIÊU · Thực vật
  // 10 Roi Dây: ba dây gai quất lên từ đất thành vuốt.
  icon('kit_beastmaster_thucvat_10', (s) => s.add(green(s), zone(32, 54, 27, 7.5, A.leafL), vine('M16 54 Q4 32 22 12', 5.6), vine('M48 54 Q62 34 42 14', 5.6), vine('M32 55 Q24 34 34 5', 6.4), thorn(11, 36, -80), thorn(54, 36, 80), thorn(28.5, 32, -85), thorn(31, 20, 85), thorn(17, 20, -60), thorn(48, 20, 60)));
  // 20 Dây Trói Lan: dây nảy qua ba mắt khoá.
  icon('kit_beastmaster_thucvat_20', (s) => s.add(green(s), vine('M8 50 Q14 20 30 34 Q44 48 54 14', 5), ...[[10, 48, 9], [32, 36, 8.5], [53, 14, 9]].map(([x, y, r]) => poly(ngon(x, y, r, 6), A.leafD, { sw: 3 }) + poly(ngon(x, y, r * 0.5, 4), A.ne, { sw: 2 })), thorn(18, 29, -40), thorn(46, 34, 110), arrow(52, 50, 0.8, 60, A.leafL)));
  // 30 Thú Cây Nở: mặt thú cây.
  icon('kit_beastmaster_thucvat_30', (s) => s.add(green(s), treant(32, 32, 0.94)));
  // 40 Rừng Thú: ba thú cây nhỏ đứng trong vòng rừng.
  icon('kit_beastmaster_thucvat_40', (s) => s.add(green(s), zone(32, 47, 30, 14, A.leafL), treant(32, 18, 0.52), treant(14, 40, 0.48), treant(50, 40, 0.48), thorn(32, 60, 0, 1.3), thorn(25, 58, -25), thorn(39, 58, 25)));
  // 50 Cây Sinh Mệnh: cây lớn lõi sáng, dấu cộng hồi.
  icon('kit_beastmaster_thucvat_50', (s) => s.add(s.glow(32, 28, 34, A.leafL, 0.6), tree(32, 31, 0.92), plus(51, 52, 9.5, A.neW, 2.8)));

  // ============================================================ 16 NÚT CÂY
  const tp = (id, draw) => icon(`tp_beastmaster_${id}`, draw);
  // Lối Sói: Sói Con (+) · Sói Nhanh (đồng hồ) · Sói Đàn (hai đầu lệch).
  tp('loi1_1', (s) => s.add(amber(s, 28, 36, 26), wolfFace(27, 38, 0.62, { mane: false }), plus(52, 15, 10, A.neW, 2.6)));
  tp('loi1_2', (s) => s.add(amber(s, 26, 34, 26), wolfHead(32, 26, 0.68, { jaw: 8, rot: -10, flip: true }), streak(40, 51, 60), streak(46, 59, 62), clock(14, 51, 10.5)));
  tp('loi1_3', (s) => s.add(amber(s, 32, 32, 30), wolfHead(23, 20, 0.6, { mane: false, jaw: 16 }), wolfHead(37, 43, 0.7, { jaw: 24 })));
  // Lối Chim: chim + tâm ngắm con mồi.
  tp('loi2_1', (s) => s.add(amber(s, 24, 24, 26), hawk(23, 23, 0.42, { rot: 128 }), circle(47, 47, 12, 'none', { sw: 6.4 }), circle(47, 47, 12, 'none', { sw: 3, stroke: A.ne }), ...[0, 90, 180, 270].map((r) => at(47, 47, 1, { rot: r }, 0, 0, line(9, 0, 17, 0, C.ink, 5.4), line(9, 0, 17, 0, A.neW, 2.4))), poly(ngon(47, 47, 4, 4), A.neW, { sw: 1.8 })));
  // Hệ: Gấu Chắn (khiên mặt gấu) / Dây Siết (dây siết cột đá thành nút).
  tp('he1_f0', (s) => s.add(amber(s), poly([[32, 2], [58, 10], [55, 40], [32, 62], [9, 40], [6, 10]], A.dk2, { sw: 3.6 }), poly([[32, 7], [53, 14], [50.5, 38], [32, 56], [13.5, 38], [11, 14]], 'none', { sw: 2.8, stroke: A.light }), bearHead(32, 31, 0.56)));
  tp('he1_f1', (s) => s.add(green(s), poly([[24, 4], [40, 4], [44, 20], [38, 32], [44, 46], [40, 61], [24, 61], [20, 46], [26, 32], [20, 20]], STEEL_D, { sw: 3 }), poly([[32, 4], [40, 4], [44, 20], [38, 32], [44, 46], [40, 61], [32, 61]], '#5B6478', { sw: 0 }), vine('M8 22 Q32 32 56 18', 5), vine('M6 34 Q32 42 58 31', 6), vine('M8 47 Q32 52 56 43', 5), thorn(14, 24, -10), thorn(50, 20, 15), thorn(12, 48, 190), thorn(51, 45, 170)));
  // Vũ khí Còi: Còi Vang (sóng xa) · Còi Gấp (còi + tia nhanh).
  tp('vk1_1', (s) => s.add(amber(s, 40, 24, 28), horn(18, 46, 0.56), wave(32, 32, 11, -80, 15), wave(32, 32, 20, -78, 10), wave(32, 32, 29, -76, 6, A.neW)));
  tp('vk1_2', (s) => s.add(amber(s, 32, 32, 28), streak(2, 14, 26), streak(0, 24, 22, A.neW), streak(3, 34, 18), horn(36, 29, 0.78), clock(51, 51, 10.5, A.ne)));
  // Vũ khí Trượng: Chỉ Thú (đầu trượng lớn, dấu vuốt) · Chỉ Rộng (trượng + vòng nổ ra).
  tp('vk2_1', (s) => s.add(amber(s, 32, 26, 28), staff(32, 24, 1.12, { head: true }), ...[[12, 52, -18], [32, 55, 0], [52, 52, 18]].map(([x, y, r]) => paw(x, y, 0.95, A.ne, { rot: r, sw: 1.9 }))));
  tp('vk2_2', (s) => s.add(amber(s), zone(32, 46, 29, 14, A.ne), staff(32, 23, 0.62), arrow(10, 22, 0.8, 200), arrow(54, 22, 0.8, -20)));
  // Vũ khí Roi: Roi Dài (roi vươn thẳng) · Roi Trói (roi siết vòng khoá) · Roi Hoa (roi nở hoa gai, dấu cộng).
  tp('vk3_1', (s) => s.add(green(s), g('rotate(-38 32 32)', vine('M10 32 Q22 20 34 32 Q46 44 62 31', 5.4), thorn(22, 25, 0), thorn(44, 39, 180), thorn(36, 32, 30), tip(64, 30, -15, 1.3)), at(11, 49, 0.95, { rot: -40 }, 0, 0, poly([[-12, -5], [12, -5], [12, 5], [-12, 5]], A.wood, { sw: 2.8 }), line(-4, -4, -4, 4, A.fur, 2.2), line(4, -4, 4, 4, A.fur, 2.2)), arrow(50, 48, 0.95, -38, A.neW)));
  tp('vk3_f0', (s) => s.add(green(s), path('M21 30 V19 Q21 6 32 6 Q43 6 43 19 V30', 'none', { sw: 11.5, stroke: C.ink }), path('M21 30 V19 Q21 6 32 6 Q43 6 43 19 V30', 'none', { sw: 6, stroke: A.ne }), poly([[13, 27], [51, 27], [54, 32], [51, 60], [13, 60], [10, 32]], A.main, { sw: 3.4 }), poly([[32, 27], [51, 27], [54, 32], [51, 60], [32, 60]], A.shade, { sw: 0 }),
    vine('M2 36 Q18 30 34 44 Q48 56 62 50', 6), vine('M62 32 Q46 32 32 46 Q18 58 2 54', 6), thorn(15, 31, -20, 1.2), thorn(50, 32, 20, 1.2), thorn(12, 58, 190, 1.2), thorn(52, 57, 170, 1.2), poly(ngon(32, 45, 7.5, 4), A.ne, { sw: 2.8 })));
  tp('vk3_f1', (s) => s.add(s.glow(36, 26, 28, '#FFB3E0', 0.4), vine('M6 60 Q10 40 30 34', 5), leaf(14, 47, -60, 0.8), ...[0, 60, 120, 180, 240, 300].map((r) => at(38, 27, 1, { rot: r }, 0, 0, poly([[0, 0], [-8, -12], [0, -25], [8, -12]], r % 120 ? '#F06CB4' : '#FFB3E0', { sw: 2.6 }))), poly(ngon(38, 27, 8.5, 6), A.dk, { sw: 2.4 }), plus(38, 27, 5.6, A.neW, 0)));
  // Hỗ trợ: Lông Dày (áo lông giáp) · Bước Thú (giày vuốt) · Hồi Thú (dấu vuốt trong vòng hồi).
  tp('ht1_1', (s) => s.add(amber(s), poly([[18, 16], [46, 16], [60, 26], [52, 36], [50, 60], [14, 60], [12, 36], [4, 26]], A.main, { sw: 3.4 }), poly([[32, 16], [46, 16], [60, 26], [52, 36], [50, 60], [32, 60]], A.shade, { sw: 0 }), poly([[32, 30], [41, 40], [32, 52], [23, 40]], A.dk, { sw: 2.6 }), paw(32, 41, 0.85, A.ne, { sw: 0 }), poly([[10, 20], [14, 8], [24, 12], [32, 4], [40, 12], [50, 8], [54, 20], [45, 21], [41, 31], [32, 24], [23, 31], [19, 21]], A.fur, { sw: 3 })));
  tp('ht1_2', (s) => s.add(amber(s, 36, 34, 28), streak(1, 22, 13), streak(0, 36, 11, A.neW), streak(2, 50, 11), boot(38, 32, 0.84)));
  tp('ht1_3', (s) => s.add(s.glow(32, 32, 32, C.lime, 0.35), ...[0, 180].map((r) => at(32, 32, 1, { rot: r }, 0, 0, path('M-25 6 A26 26 0 0 1 16 -20', 'none', { sw: 8.6, stroke: C.ink }), path('M-25 6 A26 26 0 0 1 16 -20', 'none', { sw: 4.6, stroke: A.leafL }), poly([[11, -30], [28, -16], [8, -9]], A.leafL, { sw: 2.6 }))), paw(32, 34, 1.75, A.ne, { sw: 1.5 })));

  // ============================================================ DẤU TRÊN QUÁI
  // Trói: còng dây gai khép kín, khoá hổ phách.
  icon('mark_root', (s) => s.add(green(s), ellipse(32, 36, 23, 15, 'none', { sw: 14 }), ellipse(32, 36, 23, 15, 'none', { sw: 8.4, stroke: A.leaf }), ellipse(32, 36, 23, 15, 'none', { sw: 2.4, stroke: A.leafL, dash: '7 6' }), thorn(13, 24, -45, 1.7), thorn(32, 17, 0, 1.9), thorn(51, 24, 45, 1.7), poly([[32, 39], [43, 50], [32, 62], [21, 50]], A.ne, { sw: 3.2 })));
  // Con mồi: dấu vuốt trong bốn móc ngắm.
  icon('mark_prey', (s) => s.add(amber(s, 32, 32, 32, 0.6), ...[0, 90, 180, 270].map((r) => at(32, 32, 1, { rot: r }, 0, 0, polyline([[-28, -12], [-28, -28], [-12, -28]], C.ink, 10), polyline([[-28, -12], [-28, -28], [-12, -28]], A.ne, 5))), paw(32, 34, 2.3, A.neW, { sw: 1.5 })));
}
