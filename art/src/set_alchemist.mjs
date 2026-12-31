// Icon trang bị DƯỢC SĨ + khung vũ khí chung còn thiếu của Sát Thủ → atlas icons_items. K-251231-737 (BUG-K720-06) · Heather (DES-2).
//   addCls23WeaponIcons: `flask` `cauldron` `bubbler` (Dược Sĩ) · `dagger` `claw` `shuriken` (Sát Thủ) — mẫu vùng / rèn không có icon riêng.
//   addAlchemistSetIcons: 13 khung `set_doctor_firefly_*` (hệ Y dược) + 13 khung `set_bubble_lab_*` (hệ Độc dược).
// Tông "anh hùng ngầu" (robot, giáp): không tim, không mặt cười, không máu. Theo DUOC-SI-ART-097 v1.01 (Dom): dấu cộng y tế trong lục giác.
// Hai bộ khác nhau bằng HÌNH DÁNG, không chỉ bằng màu:
//   Thầy Thuốc Đom Đóm = giáp TRẮNG + than chì, cạnh sắc, CÁNH giáp vuốt nhọn (cánh đom đóm), dấu cộng lục giác, neon hồng.
//   Pháp Chế Bong Bóng = THAN CHÌ, khối TRÒN / trụ, bình chứa + ỐNG DẪN cong, cửa kính tròn có bong bóng, neon xanh chanh.
import { C, poly, path, line, polyline, circle, ellipse, rect, g, ngon, star } from './lib.mjs';

const M = { m: '#F1F4FA', d: '#B4BDD0', k: '#454855', kd: '#23242D', e: '#FF4F9A', ed: '#B52C68', l: '#FFD3E6' };
const L = { m: '#5C606F', d: '#363944', hi: '#9AA1B5', k: '#1F2129', e: '#B6F03C', ed: '#6FA61B', l: '#F2FFD6' };
const A = { m: '#5A4A9E', d: '#3A2E6E', e: '#8676EA', l: '#C6BFFF', si: '#C9D0E0', siD: '#8C97AD' };

// ---------------------------------------------------------------- họ hình
const plus = (x, y, r, col, sw = 0) => { const t = r * 0.36; return poly([[x - t, y - r], [x + t, y - r], [x + t, y - t], [x + r, y - t], [x + r, y + t], [x + t, y + t], [x + t, y + r], [x - t, y + r], [x - t, y + t], [x - r, y + t], [x - r, y - t], [x - t, y - t]], col, { sw }); };
/** Dấu bộ Thầy Thuốc: lục giác than chì + dấu cộng neon hồng. */
const medMark = (s, x, y, r) => s.glow(x, y, r * 2, M.e, 0.45) + poly(ngon(x, y, r, 6), M.kd, { sw: 2.4 }) + plus(x, y, r * 0.66, M.e);
/** Dấu bộ Pháp Chế: cửa kính tròn, nước xanh chanh lưng chừng + 2 bong bóng. */
const port = (s, x, y, r, rim = L.hi) => s.glow(x, y, r * 2, L.e, 0.4) + circle(x, y, r, rim, { sw: 2.4 }) + circle(x, y, r * 0.72, L.k) +
  path(`M${x - r * 0.71} ${y - r * 0.12} L${x + r * 0.71} ${y - r * 0.12} A${r * 0.72} ${r * 0.72} 0 0 1 ${x - r * 0.71} ${y - r * 0.12}Z`, L.e, { sw: 0 }) +
  circle(x + r * 0.2, y - r * 0.4, r * 0.15, L.e) + circle(x - r * 0.24, y + r * 0.2, r * 0.17, L.l) + circle(x + r * 0.2, y + r * 0.36, r * 0.12, L.l);
const bub = (x, y, r) => circle(x, y, r, L.e, { sw: 2 }) + circle(x - r * 0.3, y - r * 0.3, r * 0.32, C.white);
/** Ống dẫn neon có viền mực. */
const tube = (d, w = 3.4, col = L.e) => path(d, 'none', { sw: w + 3.4, stroke: C.ink }) + path(d, 'none', { sw: w, stroke: col });
/** Cánh giáp vuốt nhọn (3 phiến), gốc (x,y); f = 1 sang phải, -1 sang trái. */
const wing = (x, y, k, f = 1, rot = 0) => g(`translate(${x} ${y}) scale(${f * k} ${k}) rotate(${rot})`,
  poly([[0, 0], [22, -18], [15, -3], [2, 7]], M.m, { sw: 2.6 / k }), poly([[1, 6], [18, -1], [11, 9], [2, 12]], M.d, { sw: 2.4 / k }),
  line(4, 1, 17, -11, M.e, 1.8 / k));

const plate = (x1, y1, x2, y2, k, fill, o = {}) => poly([[x1 + k, y1], [x2 - k, y1], [x2, y1 + k], [x2, y2 - k], [x2 - k, y2], [x1 + k, y2], [x1, y2 - k], [x1, y1 + k]], fill, o);

// ================================================================ BỘ THẦY THUỐC ĐOM ĐÓM (Y dược)
const DOCTOR = {
  helmet(s, h) {
    s.add(wing(46, 24, 0.8, 1, -12), wing(18, 24, 0.8, -1, -12));
    s.add(h.cel(s, [[32, 3], [46, 10], [52, 26], [49, 46], [38, 60], [26, 60], [15, 46], [12, 26], [18, 10]], M.m, M.d));
    s.add(poly([[14, 26], [32, 34], [50, 26], [48, 44], [38, 57], [26, 57], [16, 44]], M.kd, { sw: 2.4 }));
    s.add(s.glow(32, 34, 20, M.e, 0.5, 9));
    s.add(poly([[16, 27], [32, 35], [48, 27], [46, 36], [32, 43], [18, 36]], M.e, { sw: 2.2 }), polyline([[20, 31], [32, 37], [44, 31]], M.l, 1.6));
    s.add(line(28, 49, 36, 49, M.d, 2), line(29, 53, 35, 53, M.d, 2));
    s.add(medMark(s, 32, 16, 7));
  },
  armor(s, h) {
    // Áo giáp bác sĩ robot: vai cánh nhọn, eo thắt, vạt trước xẻ ngắn.
    s.add(h.cel(s, [[18, 8], [46, 8], [49, 24], [45, 40], [56, 60], [37, 62], [32, 54], [27, 62], [8, 60], [19, 40], [15, 24]], M.m, M.d));
    s.add(poly([[21, 8], [43, 8], [41, 30], [32, 40], [23, 30]], M.kd, { sw: 2.4 }), polyline([[21, 9], [23.5, 29], [32, 38.5]], M.e, 2), polyline([[43, 9], [40.5, 29], [32, 38.5]], M.e, 2));
    s.add(poly([[18, 39], [46, 39], [49, 47], [15, 47]], M.k, { sw: 2.6 }), line(20, 43, 27, 43, M.e, 2.2), line(37, 43, 44, 43, M.e, 2.2));
    s.add(poly([[22, 6], [8, 4], [0, 10], [7, 28], [17, 24]], M.m, { sw: 3 }), poly([[42, 6], [56, 4], [64, 10], [57, 28], [47, 24]], M.d, { sw: 3 }));
    s.add(line(6, 11, 16, 11, M.e, 2.4), line(48, 11, 58, 11, M.e, 2.4), medMark(s, 32, 20, 9));
  },
  belt(s, h) {
    s.add(poly([[1, 24], [63, 24], [61, 38], [3, 38]], M.k, { sw: 3 }));
    for (const x of [6, 49]) s.add(poly([[x, 17], [x + 9, 17], [x + 9, 42], [x + 4.5, 48], [x, 42]], M.m, { sw: 2.6 }), rect(x + 2.6, 22, 3.8, 15, M.e));
    s.add(poly([[32, 12], [50, 20], [46, 42], [32, 52], [18, 42], [14, 20]], M.m, { sw: 3 }), poly([[32, 12], [50, 20], [46, 42], [32, 52]], M.d, { sw: 0 }), poly([[32, 12], [50, 20], [46, 42], [32, 52], [18, 42], [14, 20]], 'none', { sw: 3 }));
    s.add(medMark(s, 32, 31, 11));
  },
  pants(s, h) {
    s.add(poly([[13, 6], [51, 6], [54, 34], [48, 60], [36, 60], [33, 28], [31, 28], [28, 60], [16, 60], [10, 34]], M.k, { sw: 3.4 }));
    for (const f of [1, -1]) {
      const X = (x) => 32 + f * x, c = f > 0 ? M.d : M.m;
      s.add(poly([[X(6), 13], [X(19), 13], [X(20), 28], [X(6), 26]], c, { sw: 2.4 }));
      s.add(poly([[X(4), 32], [X(14), 26], [X(25), 32], [X(15), 44]], c, { sw: 2.6 }), line(X(9), 33, X(20), 33, M.e, 2.2));
      s.add(poly([[X(6), 45], [X(17), 45], [X(15), 59], [X(6), 59]], c, { sw: 2.4 }), line(X(11), 48, X(11), 56, M.e, 1.8));
    }
    s.add(poly([[11, 3], [53, 3], [53, 12], [37, 12], [32, 18], [27, 12], [11, 12]], M.kd, { sw: 2.8 }), plus(32, 9, 4.6, M.e));
  },
  gloves(s, h) {
    // Bàn tay giáp mở, lòng bàn tay phát sáng (chữa lành); cánh nhọn ở cổ tay.
    s.add(wing(42, 50, 0.8, 1, -4), wing(22, 50, 0.8, -1, -4));
    for (const [x, y] of [[17, 10], [25.5, 4], [34, 4], [42.5, 9]]) s.add(plate(x, y, x + 8, 30, 2, M.m, { sw: 2.6 }), line(x + 1, y + 11, x + 7, y + 11, M.k, 2.2));
    s.add(poly([[50, 34], [58, 20], [62, 25], [56, 42], [48, 48]], M.d, { sw: 2.6 }));
    s.add(h.cel(s, [[16, 24], [51, 24], [51, 42], [44, 50], [22, 50], [16, 42]], M.m, M.d));
    s.add(poly([[21, 49], [45, 49], [48, 61], [18, 61]], M.k, { sw: 2.8 }), line(22, 56, 44, 56, M.e, 2.2));
    s.add(medMark(s, 33, 36, 9.5));
  },
  boots(s, h) {
    s.add(s.glow(8, 46, 12, M.e, 0.5));
    s.add(poly([[17, 30], [1, 22], [9, 36], [2, 38], [12, 46], [18, 46]], M.d, { sw: 2.6 }), line(6, 27, 16, 34, M.e, 2));
    s.add(h.cel(s, [[18, 6], [28, 2], [42, 8], [41, 32], [50, 36], [62, 50], [62, 58], [16, 58], [16, 34]], M.m, M.d, 36));
    s.add(poly([[41, 32], [50, 36], [54, 42], [42, 46], [32, 40]], M.k, { sw: 2.4 }));
    s.add(poly([[14, 54], [63, 54], [60, 61], [16, 61]], M.kd, { sw: 2.4 }), line(20, 57.5, 58, 57.5, M.e, 2));
    s.add(line(19, 12, 41, 14, M.e, 2.2), medMark(s, 29, 26, 7.5));
  },
  necklace(s, h) {
    const ch = [[10, 3], [22, 28], [32, 34], [42, 28], [54, 3]];
    s.add(polyline(ch, C.ink, 6), polyline(ch, M.d, 2.8));
    s.add(wing(40, 44, 0.85, 1, -6), wing(24, 44, 0.85, -1, -6));
    s.add(s.glow(32, 46, 20, M.e, 0.5));
    s.add(poly(ngon(32, 46, 15, 6), M.m, { sw: 3 }), poly(ngon(32, 46, 11, 6), M.kd, { sw: 1.8 }), plus(32, 46, 7.5, M.e), plus(32, 46, 3.6, M.l));
  },
  ring(s, h) {
    s.add(poly(ngon(32, 44, 17, 6, 0), 'none', { sw: 9 }), poly(ngon(32, 44, 17, 6, 0), 'none', { sw: 4.6, stroke: M.d }), polyline([[17, 42], [23, 31]], C.white, 2));
    s.add(wing(40, 22, 0.8, 1, 0), wing(24, 22, 0.8, -1, 0));
    s.add(medMark(s, 32, 18, 13), poly(ngon(32, 18, 13, 6), 'none', { sw: 2, stroke: M.m }));
  },
  ring2(s, h) {
    // Nhẫn đôi: hai vòng lục giác lồng chéo, hai mặt hồng.
    for (const [x, y, gx, gy, c] of [[42, 40, 48, 18, M.d], [23, 42, 17, 19, M.m]]) {
      s.add(poly(ngon(x, y, 14, 6, 0), 'none', { sw: 8 }), poly(ngon(x, y, 14, 6, 0), 'none', { sw: 4, stroke: c }));
      s.add(s.glow(gx, gy, 14, M.e, 0.5), poly([[gx, gy - 13], [gx + 9, gy - 3], [gx + 5, gy + 9], [gx - 5, gy + 9], [gx - 9, gy - 3]], M.e, { sw: 2.6 }), plus(gx, gy - 0.5, 4.6, C.white));
    }
  },
  cloak(s, h) {
    // Hai cánh giáp đom đóm xếp dọc lưng, khe năng lượng hồng ở giữa.
    s.add(s.glow(32, 38, 26, M.e, 0.5, 30), poly([[26, 12], [38, 12], [40, 44], [32, 58], [24, 44]], M.kd, { sw: 2.4 }));
    for (const y of [24, 33, 42]) s.add(poly([[26, y], [32, y + 4], [38, y], [38, y + 4], [32, y + 8], [26, y + 4]], M.e, { sw: 0 }));
    s.add(poly([[25, 10], [29, 24], [22, 48], [8, 62], [2, 44], [10, 18]], M.m, { sw: 3.2 }), poly([[39, 10], [35, 24], [42, 48], [56, 62], [62, 44], [54, 18]], M.d, { sw: 3.2 }));
    s.add(polyline([[23, 18], [16, 38], [9, 54]], M.e, 2), polyline([[41, 18], [48, 38], [55, 54]], M.e, 2));
    s.add(poly([[14, 6], [50, 6], [44, 17], [20, 17]], M.k, { sw: 2.8 }), medMark(s, 32, 11, 8));
  },
  // ---------------------------------------------------------------- 3 vũ khí
  flask(s, h) {
    // Bình Hồi Sức: ống tiêm giáp tự động hai đầu, thân trắng, khoang hồng, tay nắm có cánh.
    s.add(s.glow(32, 32, 28, M.e, 0.35));
    s.add(g('rotate(38 32 32)',
      poly([[28, 1], [36, 1], [38, 9], [26, 9]], M.e, { sw: 2.4 }), rect(20, 9, 24, 7, M.k, { sw: 2.6 }),
      plate(18, 16, 46, 54, 5, M.m, { sw: 3 }), poly([[33, 16], [41, 16], [46, 21], [46, 49], [41, 54], [33, 54]], M.d),
      plate(18, 16, 46, 54, 5, 'none', { sw: 3 }), plate(23, 21, 41, 49, 3, M.e, { sw: 2.4 }), line(27, 25, 27, 45, M.l, 2.4),
      poly([[18, 26], [9, 20], [11, 42], [18, 44]], M.d, { sw: 2.4 }), poly([[46, 26], [55, 20], [53, 42], [46, 44]], M.d, { sw: 2.4 }),
      rect(22, 54, 20, 7, M.k, { sw: 2.6 })));
    s.add(poly(ngon(32, 32, 9, 6), M.kd, { sw: 2.2 }), plus(32, 32, 6, C.white));
  },
  cauldron(s, h) {
    // Hộp Thuốc Thần: va-li giáp bật nắp, ánh hồng toả lên, 3 ống thuốc dựng.
    s.add(s.glow(32, 22, 30, M.e, 0.55));
    s.add(poly([[10, 26], [16, 5], [48, 5], [54, 26]], M.k, { sw: 3 }), poly([[16, 24], [20, 9], [44, 9], [48, 24]], M.ed, { sw: 1.8 }));
    for (const x of [19, 28.5, 38]) s.add(poly([[x, 14], [x + 3.5, 10], [x + 7, 14], [x + 7, 32], [x, 32]], M.e, { sw: 2.2 }), line(x + 2, 16, x + 2, 26, M.l, 1.6));
    s.add(h.cel(s, [[4, 27], [60, 27], [62, 34], [56, 59], [8, 59], [2, 34]], M.m, M.d));
    s.add(line(5, 34, 59, 34, M.k, 2.6), poly([[7, 40], [15, 40], [15, 59], [10, 59]], M.k, { sw: 2 }), poly([[57, 40], [49, 40], [49, 59], [54, 59]], M.k, { sw: 2 }));
    s.add(medMark(s, 32, 44, 11));
  },
  bubbler(s, h) {
    // Ống Phun hồng: súng trắng, 2 cánh vuốt sau, nòng hai ngạnh kẹp lõi hồng.
    s.add(s.glow(52, 24, 14, M.e, 0.6));
    s.add(poly([[20, 36], [33, 36], [29, 58], [16, 58]], M.k, { sw: 2.8 }), line(20, 49, 28, 49, M.e, 2));
    s.add(poly([[16, 18], [1, 6], [6, 22], [1, 28], [10, 36], [18, 36]], M.d, { sw: 2.6 }), line(6, 13, 15, 23, M.e, 2));
    s.add(poly([[42, 18], [64, 24.5], [42, 31]], M.e, { sw: 2.2 }));
    s.add(poly([[12, 16], [40, 14], [60, 10], [56, 18], [44, 22], [44, 28], [56, 31], [60, 39], [40, 36], [12, 38]], M.m, { sw: 3 }), poly([[14, 28], [44, 28], [55, 31], [58, 36.5], [40, 34], [14, 36]], M.d));
    s.add(line(17, 20, 40, 18.5, C.white, 1.8), medMark(s, 27, 26, 8.5));
  },
};

// ================================================================ BỘ PHÁP CHẾ BONG BÓNG (Độc dược)
const LAB = {
  helmet(s, h) {
    // Mặt nạ phòng độc: mũ vòm tròn liền hàm, 2 tròng kính tròn có gờ mày xéo, 1 bầu lọc trụ + ống dẫn bên má.
    const d = 'M9 30 A24 25 0 0 1 57 30 V42 Q54 58 42 61 H24 Q12 58 9 42Z';
    s.add(path(d, L.m, { sw: 3.4 }), path('M33 5 A24 25 0 0 1 57 30 V42 Q54 58 42 61 H33Z', L.d, { sw: 0 }), path(d, 'none', { sw: 3.4 }), path('M16 19 A19 19 0 0 1 28 9', 'none', { sw: 2.4, stroke: L.hi }));
    s.add(s.glow(33, 29, 26, L.e, 0.4, 12), path('M10 28 H56 V36 Q33 46 10 36Z', L.k, { sw: 2.2 }));
    for (const x of [22, 44]) s.add(circle(x, 30, 9, L.hi, { sw: 2.4 }), circle(x, 30, 6.4, L.e, { sw: 1.8 }));
    s.add(poly([[8, 16], [33, 26], [58, 16], [57, 24], [33, 33], [9, 24]], L.d, { sw: 2.4 }), line(33, 7, 33, 21, L.e, 2.6));
    s.add(tube('M48 49 Q62 50 61 36 Q61 24 57 20', 2.8));
    s.add(rect(20, 43, 26, 16, L.hi, { sw: 2.8, rx: 7 }), rect(24, 46.5, 18, 9, L.k, { rx: 4 }));
    for (const x of [28, 33, 38]) s.add(line(x, 48.5, x, 53.5, L.e, 2.2));
  },
  armor(s, h) {
    // Áo giáp thùng: 2 bình trụ sau vai, ống dẫn cong vào lò tròn giữa ngực.
    for (const x of [7, 45]) s.add(rect(x, 1, 12, 24, L.e, { sw: 2.8, rx: 5 }), rect(x, 12, 12, 13, L.ed, { rx: 3 }), rect(x, 1, 12, 24, 'none', { sw: 2.8, rx: 5 }), line(x + 3.5, 5, x + 3.5, 11, L.l, 1.8));
    s.add(path('M16 13 H48 Q58 18 57 34 Q56 54 48 61 H16 Q8 54 7 34 Q6 18 16 13Z', L.m, { sw: 3.6 }), path('M32 13 H48 Q58 18 57 34 Q56 54 48 61 H32Z', L.d, { sw: 0 }), path('M16 13 H48 Q58 18 57 34 Q56 54 48 61 H16 Q8 54 7 34 Q6 18 16 13Z', 'none', { sw: 3.6 }));
    s.add(path('M23 13 Q32 24 41 13Z', L.k, { sw: 2.4 }), tube('M13 24 Q12 36 22 38', 3), tube('M51 24 Q52 36 42 38', 3));
    s.add(line(17, 55, 47, 55, L.k, 3), line(20, 55, 26, 55, L.e, 2), line(38, 55, 44, 55, L.e, 2));
    s.add(port(s, 32, 38, 13));
  },
  belt(s, h) {
    // Đai 4 bình trụ bo tròn cắm đứng, khoá cửa kính tròn, ống nối thẳng dưới.
    s.add(tube('M9 45 V54 H55 V45', 3));
    s.add(path('M1 24 Q32 31 63 24 V38 Q32 45 1 38Z', L.d, { sw: 3.2 }), path('M4 28 Q32 34 60 28', 'none', { sw: 1.8, stroke: L.hi }));
    for (const x of [4, 14.5, 41.5, 52]) s.add(rect(x, 14, 8.5, 33, L.hi, { sw: 2.4, rx: 4 }), rect(x + 2, 22, 4.5, 20, L.e, { rx: 2.2 }), circle(x + 4.2, 26, 1.2, L.l));
    s.add(port(s, 32, 32, 14));
  },
  pants(s, h) {
    s.add(path('M12 5 H52 Q58 26 53 60 H36 Q38 40 32 27 Q26 40 28 60 H11 Q6 26 12 5Z', L.m, { sw: 3.6 }), path('M32 5 H52 Q58 26 53 60 H36 Q38 40 32 27Z', L.d, { sw: 0 }), path('M12 5 H52 Q58 26 53 60 H36 Q38 40 32 27 Q26 40 28 60 H11 Q6 26 12 5Z', 'none', { sw: 3.6 }));
    s.add(rect(10, 3, 44, 9, L.k, { sw: 2.8, rx: 3 }), circle(32, 8, 4.4, L.e, { sw: 2 }));
    s.add(tube('M13 14 Q4 24 12 34', 2.6), tube('M51 14 Q60 24 52 34', 2.6));
    for (const x of [18.5, 45.5]) s.add(circle(x, 38, 8, L.hi, { sw: 2.6 }), circle(x, 38, 4.6, L.k), circle(x, 38, 2.6, L.e));
    s.add(rect(10, 53, 18, 7, L.k, { sw: 2.4, rx: 2 }), rect(36, 53, 18, 7, L.k, { sw: 2.4, rx: 2 }), line(14, 56.5, 24, 56.5, L.e, 2), line(40, 56.5, 50, 56.5, L.e, 2));
  },
  gloves(s, h) {
    // Nắm đấm giáp to: 4 đốt ngón bo tròn cạnh, ngón cái khoá ngang, bình trụ + ống dẫn ở cẳng tay.
    s.add(rect(14, 42, 34, 19, L.d, { sw: 3, rx: 4 }), rect(19, 46.5, 24, 10.5, L.e, { sw: 2.2, rx: 5 }), line(23, 49.5, 36, 49.5, L.l, 2));
    s.add(tube('M47 53 Q62 52 58 34', 3));
    const d = 'M7 16 Q8 8 16 7 H50 Q58 8 58 17 V32 Q56 43 44 44 H18 Q8 42 7 32Z';
    s.add(path(d, L.m, { sw: 3.4 }), path('M33 7 H50 Q58 8 58 17 V32 Q56 43 44 44 H33Z', L.d, { sw: 0 }), path(d, 'none', { sw: 3.4 }));
    for (const x of [7, 20, 33, 46]) s.add(rect(x, 4, 12, 16, x < 32 ? L.hi : L.m, { sw: 2.6, rx: 3.5 }), line(x + 3, 14.5, x + 9, 14.5, L.e, 2));
    s.add(port(s, 32, 32, 10.5));
  },
  boots(s, h) {
    // Ủng mũi tròn đế dày, ống dẫn quấn cổ, cửa kính bên hông.
    s.add(path('M16 5 H42 V28 Q61 28 61 47 V52 H14 V26Z', L.m, { sw: 3.4 }), path('M34 5 H42 V28 Q61 28 61 47 V52 H34Z', L.d, { sw: 0 }), path('M16 5 H42 V28 Q61 28 61 47 V52 H14 V26Z', 'none', { sw: 3.4 }));
    s.add(rect(10, 50, 53, 11, L.k, { sw: 2.8, rx: 4 }));
    for (const x of [18, 29, 40, 51]) s.add(circle(x, 55.5, 2.6, L.e));
    s.add(rect(12, 3, 34, 8, L.hi, { sw: 2.6, rx: 4 }), tube('M44 14 Q54 17 44 21 Q36 24 46 28', 2.6), path('M47 34 Q55 36 56 44', 'none', { sw: 2.4, stroke: L.hi }));
    s.add(port(s, 26, 31, 9.5));
  },
  necklace(s, h) {
    s.add(path('M8 3 Q10 30 32 30 Q54 30 56 3', 'none', { sw: 8, stroke: C.ink }), path('M8 3 Q10 30 32 30 Q54 30 56 3', 'none', { sw: 4.4, stroke: L.m }), path('M8 3 Q10 30 32 30 Q54 30 56 3', 'none', { sw: 1.6, stroke: L.e, extra: ' stroke-dasharray="4 5"' }));
    s.add(s.glow(32, 46, 19, L.e, 0.5));
    s.add(rect(26, 24, 12, 8, L.hi, { sw: 2.6, rx: 2 }), path('M32 30 Q46 42 45 49 A13 12.5 0 0 1 19 49 Q18 42 32 30Z', L.k, { sw: 3 }));
    s.add(path('M21.5 47 Q27 43 32 47 T42.5 47 A10.6 10 0 0 1 21.5 47Z', L.e, { sw: 0 }), circle(34, 40, 2, L.e), circle(29, 53, 2.2, L.l), path('M25 44 Q26 40 30 37', 'none', { sw: 1.8, stroke: L.hi }));
  },
  ring(s, h) {
    s.add(circle(32, 45, 14, 'none', { sw: 10 }), circle(32, 45, 14, 'none', { sw: 5.6, stroke: L.m }), path('M20 41 A13 13 0 0 1 27 33', 'none', { sw: 2, stroke: L.hi }));
    s.add(path('M20 26 Q32 36 44 26 L41 34 Q32 38 23 34Z', L.hi, { sw: 2.4 }), port(s, 32, 17, 14.5));
  },
  ring2(s, h) {
    // Nhẫn đôi: hai vòng tròn chồng chéo, một cầu lớn + một cầu nhỏ lệch tầng, nối ống dẫn.
    s.add(circle(43, 47, 11.5, 'none', { sw: 9 }), circle(43, 47, 11.5, 'none', { sw: 5, stroke: L.hi }), circle(22, 43, 13, 'none', { sw: 9.6 }), circle(22, 43, 13, 'none', { sw: 5.4, stroke: L.m }), path('M12 38 A12 12 0 0 1 20 31.5', 'none', { sw: 1.8, stroke: L.hi }));
    s.add(tube('M28 9 Q48 4 50 26', 3), port(s, 20, 16, 13.5), rect(43, 32, 14, 6, L.m, { sw: 2.4, rx: 2 }), port(s, 50, 27, 8.5));
  },
  cloak(s, h) {
    // Áo choàng than chì xoè lệch, gấu vòm tròn, bình trụ lớn sau lưng nối cổ bằng một ống dẫn.
    const d = 'M20 9 H44 Q50 26 62 46 Q60 57 51 52 Q45 62 36 55 Q28 64 20 55 Q10 62 3 51 Q12 30 20 9Z';
    s.add(path(d, L.m, { sw: 3.4 }), path('M35 9 H44 Q50 26 62 46 Q60 57 51 52 Q45 62 36 55Z', L.d, { sw: 0 }), path(d, 'none', { sw: 3.4 }));
    s.add(path('M16 24 Q13 38 9 48', 'none', { sw: 2.2, stroke: L.hi }), path('M48 26 Q51 38 56 46', 'none', { sw: 2.2, stroke: L.e }), line(8, 53, 14, 53, L.e, 2.2), line(48, 49, 42, 54, L.e, 2.2));
    s.add(rect(22, 16, 20, 34, L.k, { sw: 3, rx: 9 }), rect(26, 21, 12, 24, L.d, { sw: 0, rx: 5 }), rect(26, 29, 12, 16, L.e, { rx: 5 }), circle(30, 38, 2, L.l), circle(34.5, 33.5, 1.6, L.l), circle(33, 25, 1.7, L.e));
    s.add(tube('M42 24 Q50 18 43 8', 2.8), rect(15, 3, 34, 9, L.hi, { sw: 2.8, rx: 4.5 }), circle(32, 7.5, 2.4, L.e, { sw: 1.6 }));
  },
  // ---------------------------------------------------------------- 3 vũ khí
  flask(s, h) {
    // Bình Bong Bóng: bình CẦU trong lồng thép dọc, cổ có van vặn, mức thuốc phẳng.
    s.add(s.glow(30, 40, 27, L.e, 0.45));
    s.add(g('rotate(20 32 36)',
      rect(26, 7, 12, 16, L.d, { sw: 2.8 }), rect(18, 3, 28, 6.5, L.hi, { sw: 2.6, rx: 3 }), rect(22, 16, 20, 6, L.hi, { sw: 2.4, rx: 2 }),
      circle(32, 41, 20.5, L.k, { sw: 3.4 }), path('M14.2 38 H49.8 A18 18 0 1 1 14.2 38Z', L.e, { sw: 0 }), path('M16 46 A17 17 0 0 0 48 46 A17.5 17.5 0 0 1 16 46Z', L.ed, { sw: 0 }),
      circle(24, 44, 2.6, L.l), circle(40, 46, 2.2, L.l), circle(39, 32, 2.2, L.e),
      path('M32 21 V61', 'none', { sw: 7, stroke: C.ink }), path('M32 21 V61', 'none', { sw: 3.4, stroke: L.hi }), circle(32, 41, 5, L.hi, { sw: 2.4 }), circle(32, 41, 2, L.k),
      path('M17.5 34 A15.5 15.5 0 0 1 25 26.5', 'none', { sw: 2.6, stroke: C.white })));
    s.add(bub(57, 18, 4.6), bub(54, 7, 3));
  },
  cauldron(s, h) {
    // Vạc tròn 3 chân, cửa kính giữa bụng, sóng chanh + bong bóng trào miệng.
    s.add(s.glow(32, 18, 28, L.e, 0.5));
    for (const [x1, x2] of [[16, 9], [48, 55]]) s.add(line(x1, 50, x2, 60, C.ink, 8), line(x1, 50, x2, 60, L.hi, 3.6));
    s.add(bub(20, 14, 6.5), bub(35, 9, 5), bub(46, 16, 5.5));
    s.add(path('M8 26 H56 Q62 58 32 59 Q2 58 8 26Z', L.m, { sw: 3.4 }), path('M32 26 H56 Q62 58 32 59Z', L.d, { sw: 0 }), path('M8 26 H56 Q62 58 32 59 Q2 58 8 26Z', 'none', { sw: 3.4 }));
    s.add(ellipse(32, 25, 27, 6.5, L.hi, { sw: 3 }), ellipse(32, 25, 21, 3.8, L.e, { sw: 1.6 }));
    s.add(port(s, 32, 44, 10.5));
  },
  bubbler(s, h) {
    // Ống phun 3 nòng tròn kiểu pháo vai, bình trụ chanh nằm trên, ống dẫn vòng.
    s.add(poly([[14, 40], [26, 40], [23, 58], [11, 58]], L.k, { sw: 2.8 }));
    s.add(rect(9, 6, 26, 14, L.e, { sw: 2.8, rx: 7 }), rect(12, 13, 20, 5, L.ed, { rx: 2.5 }), line(15, 10, 25, 10, L.l, 2.2));
    s.add(tube('M34 13 Q45 12 43 22', 3));
    s.add(rect(3, 20, 42, 22, L.m, { sw: 3.2, rx: 5 }), rect(4.5, 32, 39, 8.5, L.d, { rx: 3 }), rect(3, 20, 42, 22, 'none', { sw: 3.2, rx: 5 }));
    s.add(ellipse(47, 31, 9, 17, L.hi, { sw: 3 }), ellipse(48, 31, 6.5, 14, L.k));
    for (const y of [22, 31, 40]) s.add(circle(48.5, y, 3.6, L.e, { sw: 1.6 }));
    s.add(port(s, 20, 31, 8), bub(60, 20, 3.4), bub(61, 38, 2.8));
  },
};

// ================================================================ KHUNG CHUNG (mẫu vùng / rèn)
const S = { m: '#A9B4CA', d: '#6E7891', hi: '#E4ECF8', k: '#3A4258' };
const GENERIC = {
  flask(s, h) {
    // Bình Ném: bình NÓN thép, cửa sổ thuốc chanh, đai hồng (màu nghề).
    s.add(s.glow(32, 44, 24, L.e, 0.4));
    s.add(g('rotate(14 32 34)',
      rect(25, 4, 14, 7, S.k, { sw: 2.8 }), h.cel(s, [[27, 11], [37, 11], [37, 25], [55, 54], [51, 61], [13, 61], [9, 54], [27, 25]], S.m, S.d),
      poly([[30, 30], [34, 30], [47, 53], [45, 56], [19, 56], [17, 53]], L.k, { sw: 2.2 }), poly([[25.5, 40], [38.5, 40], [46, 53], [44.5, 55], [19.5, 55], [18, 53]], L.e),
      circle(28, 49, 2.6, L.l), circle(36, 46, 2, L.l), line(27, 19, 37, 19, M.e, 3.4)));
  },
  cauldron(s, h) {
    // Vạc Thuốc: lò thép vát góc, 2 quai, cầu năng lượng chanh nổi trên miệng, đai hồng.
    s.add(s.glow(32, 16, 26, L.e, 0.5));
    s.add(line(16, 50, 11, 61, C.ink, 8), line(16, 50, 11, 61, S.d, 3.6), line(48, 50, 53, 61, C.ink, 8), line(48, 50, 53, 61, S.d, 3.6));
    for (const [a, b, c] of [[10, 4, 12], [54, 60, 52]]) s.add(polyline([[a, 30], [b, 30], [b, 42], [c, 42]], C.ink, 6.5), polyline([[a, 30], [b, 30], [b, 42], [c, 42]], S.m, 2.8));
    s.add(poly(ngon(32, 14, 12.5, 8, 22.5), L.e, { sw: 2.8 }), poly(ngon(32, 14, 6, 8, 22.5), L.l), poly(ngon(12, 12, 4, 6), L.e, { sw: 2 }), poly(ngon(52, 11, 4, 6), L.e, { sw: 2 }));
    s.add(h.cel(s, [[9, 27], [55, 27], [52, 47], [43, 58], [21, 58], [12, 47]], S.m, S.d));
    s.add(poly([[10.5, 39], [53.5, 39], [52.5, 46], [11.5, 46]], S.k, { sw: 2 }), line(15, 42.5, 25, 42.5, M.e, 2.8), line(39, 42.5, 49, 42.5, M.e, 2.8), poly(ngon(32, 42.5, 6.5, 6), M.e, { sw: 2.4 }));
    s.add(poly([[7, 20], [57, 20], [60, 25], [57, 31], [7, 31], [4, 25]], S.hi, { sw: 3 }), line(12, 25.5, 52, 25.5, L.e, 3));
  },
  bubbler(s, h) {
    // Ống Phun: súng thép nòng loe, 1 bình chanh cắm trên, vạch hồng.
    s.add(s.glow(53, 26, 14, L.e, 0.55));
    s.add(poly([[13, 36], [26, 36], [22, 58], [9, 58]], S.k, { sw: 2.8 }), line(13, 47, 22, 47, M.e, 2.2));
    s.add(poly([[20, 20], [18, 7], [22, 3], [34, 3], [38, 7], [36, 20]], L.e, { sw: 2.8 }), line(24, 8, 25, 16, L.l, 2.4));
    s.add(poly([[4, 20], [42, 18], [42, 36], [28, 38], [4, 36]], S.m, { sw: 3.2 }), poly([[5.5, 29], [42, 29], [42, 34.5], [28, 36.5], [5.5, 34.5]], S.d));
    s.add(poly([[42, 20], [56, 11], [56, 43], [42, 34]], S.k, { sw: 3 }), poly([[54, 11], [61, 15], [61, 39], [54, 43]], L.e, { sw: 2.6 }));
    s.add(line(10, 24, 18, 24, M.e, 3), line(30, 21, 30, 34, C.ink, 2.2));
  },
  dagger(s, h) {
    // Dao găm đơn: lưỡi ngắn vát một bên, rãnh tím Ám, chuôi vòng tròn.
    s.add(s.glow(38, 24, 24, A.e, 0.45));
    s.add(g('rotate(42 32 32)',
      circle(32, 60, 4.6, 'none', { sw: 6.4 }), circle(32, 60, 4.6, 'none', { sw: 2.8, stroke: A.si }),
      poly([[25, 38], [24, 12], [34, -4], [40, 14], [39, 38]], A.si, { sw: 3.2 }), poly([[33, 0], [38.5, 14], [37.5, 36.5], [33, 36.5]], A.siD), line(29, 12, 29, 33, A.e, 3),
      poly([[17, 34], [25, 38], [39, 38], [47, 34], [44, 44], [20, 44]], A.m, { sw: 3 }), rect(28, 44, 8, 12, A.d, { sw: 2.8 }), line(28.5, 48, 35.5, 48, A.l, 1.8), line(28.5, 52, 35.5, 52, A.l, 1.8)));
  },
  claw(s, h) {
    // Vuốt: bao tay thép tím, 3 lưỡi thẳng gập.
    s.add(s.glow(46, 16, 20, A.e, 0.4));
    for (const [x, y, k] of [[20, 32, 0], [30, 36, 5], [40, 41, 11]]) s.add(poly([[x - 4, y], [x + 5, y - 19 + k * 0.4], [x + 20, y - 30 + k * 0.6], [x + 13, y - 14 + k * 0.4], [x + 5, y + 4]], A.si, { sw: 2.6 }), line(x + 3, y - 4, x + 11, y - 17 + k * 0.4, A.e, 1.8));
    s.add(h.cel(s, [[10, 32], [24, 28], [48, 42], [44, 54], [24, 62], [6, 50]], A.m, A.d, 28), line(13, 39, 38, 52, A.l, 2), poly(ngon(25, 47, 6, 6), A.e, { sw: 2.2 }));
  },
  shuriken(s, h) {
    // Phi tiêu 6 cánh (bộ Bóng Đêm Sao là 4 cánh), lỗ giữa.
    s.add(s.glow(32, 32, 30, A.e, 0.45));
    s.add(poly(star(32, 32, 31, 14, 6, -80), A.si, { sw: 2.8 }));
    for (let k = 0; k < 6; k++) { const a = ((-80 + k * 60) * Math.PI) / 180, b = a + Math.PI / 6; s.add(poly([[32 + 27 * Math.cos(a), 32 + 27 * Math.sin(a)], [32 + 13 * Math.cos(b), 32 + 13 * Math.sin(b)], [32, 32]], A.siD)); }
    s.add(circle(32, 32, 10.5, A.m, { sw: 2.8 }), circle(32, 32, 5, C.ink), circle(32, 32, 7.4, 'none', { sw: 1.8, stroke: A.l }));
  },
};

export function addCls23WeaponIcons(put, icon, h) {
  for (const [w, fn] of Object.entries(GENERIC)) put(w, icon((s) => fn(s, h)));
}
export function addAlchemistSetIcons(put, icon, h, sets = { doctor_firefly: DOCTOR, bubble_lab: LAB }) {
  for (const [id, slots] of Object.entries(sets)) for (const [slot, fn] of Object.entries(slots)) put(`set_${id}_${slot}`, icon((s) => fn(s, h)));
}
