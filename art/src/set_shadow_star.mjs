// Icon trang bị bộ BÓNG ĐÊM SAO (sets.json `shadow_star`, Sát Thủ, hệ Ám) → khung `set_shadow_star_<ô>` trong icons_items.
// K-251231-577 (Dom, S96-04 phần còn lại · US-096-9 AC-096-9-8 · Q-PO-5: 10 đồ + 3 vũ khí).
// 12 khung: 9 ô đồ mặc + 3 vũ khí. Ô `ring2` (Nhẫn Sao Chàm Đôi) dùng chung khung `set_shadow_star_ring` (dữ liệu trỏ icon).
// Ngôn ngữ hình riêng của bộ (khác Tinh Tú của Pháp sư: không chóp nhọn, không quỹ đạo, không sao vàng):
//   TRĂNG LIỀM chàm ôm SAO 4 cánh tím nhạt (dấu bộ), KHÓI CHÀM cuộn ở mép, DẢI VẢI quấn chéo, LƯỠI BẠC cong.
// Màu = bảng màu atlas assassin (assassin_rig.mjs, sắc độ ~290°): chàm #732882 / tối #4F1A5A / đen chàm #2F1434,
// neon tím nhạt #F1AAFF, bạc #C9D0E0. Mũ trùm KHÔNG có tai / chóp nhọn (H-50 chờ Harry, mặc định bỏ tai).
// Gọi từ icons_items.mjs: addShadowStarIcons(put, icon, { cel }).
import { C, poly, path, line, polyline, circle, ellipse, rect, g, star } from './lib.mjs';

export const SHADOW_STAR = { m: '#732882', d: '#4F1A5A', hi: '#A246B4', dk: '#2F1434', e: '#F1AAFF', ew: '#F7EAFF', si: '#C9D0E0', siD: '#8C97AD' };
const P = SHADOW_STAR;

/** Dấu bộ: đĩa đêm + trăng liềm neon + sao 4 cánh nhỏ trong lòng trăng. */
function mark(s, x, y, r, disc = true) {
  let o = s.glow(x, y, r * 2.1, P.e, 0.5);
  if (disc) o += circle(x, y, r, P.dk, { sw: 2.4 });
  const rc = r * 0.86;
  o += path(`M${x + rc * 0.25} ${y - rc} A${rc} ${rc} 0 1 0 ${x + rc * 0.25} ${y + rc} A${rc * 0.78} ${rc * 0.78} 0 1 1 ${x + rc * 0.25} ${y - rc}Z`, P.e, { sw: 1.4 });
  o += poly(star(x + rc * 0.42, y - rc * 0.05, rc * 0.5, rc * 0.17, 4), P.ew, { sw: 1 });
  return o;
}
/** Cuộn khói chàm: chuỗi vòng xoắn nhỏ dọc đường (x0,y0)→(x1,y1). */
function smoke(x0, y0, x1, y1, n, r, col = P.hi) {
  let o = '';
  for (let k = 0; k < n; k++) {
    const t = n === 1 ? 0 : k / (n - 1), x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, rr = r * (1 - t * 0.45);
    o += path(`M${x - rr} ${y} A${rr} ${rr} 0 1 1 ${x + rr * 0.2} ${y + rr * 0.9}`, 'none', { sw: 2, stroke: col, op: 1 - t * 0.35 });
  }
  return o;
}
const dot = (x, y, r = 1.8, col = P.e) => poly(star(x, y, r * 1.6, r * 0.5, 4), col, { sw: 0.9 });
/** Lưỡi bạc cong (móng): gốc (x,y), độ dài L, góc a (độ), độ cong k. */
function claw(x, y, L, a, w, k = 0.35, col = P.si) {
  const c = Math.cos((a * Math.PI) / 180), sn = Math.sin((a * Math.PI) / 180), px = -sn, py = c;
  const ex = x + c * L, ey = y + sn * L;
  const mx = x + c * L * 0.55 + px * L * k, my = y + sn * L * 0.55 + py * L * k;
  return path(`M${x - px * w} ${y - py * w} Q${mx - px * w * 0.6} ${my - py * w * 0.6} ${ex} ${ey} Q${mx + px * w * 0.2} ${my + py * w * 0.2} ${x + px * w} ${y + py * w}Z`, col, { sw: 2.2 }) +
    path(`M${x - px * w * 0.3} ${y - py * w * 0.3} Q${mx - px * w * 0.4} ${my - py * w * 0.4} ${x + c * L * 0.85 + px * L * k * 0.4} ${y + sn * L * 0.85 + py * L * k * 0.4}`, 'none', { sw: 1.2, stroke: P.ew });
}

const SLOT = {
  helmet(s, h) {
    // Mũ trùm tròn (không tai), khăn che mặt, khe mắt neon; khói chàm bay sau đầu.
    s.add(smoke(50, 20, 62, 8, 3, 4.2));
    const hood = [[32, 4], [46, 9], [54, 24], [54, 44], [46, 58], [18, 58], [10, 44], [10, 24], [18, 9]];
    s.add(h.cel(s, hood, P.m, P.d));
    s.add(path('M18 12 Q32 5 44 11', 'none', { sw: 2, stroke: P.hi }));
    // Mặt tối + khăn che nửa dưới.
    s.add(path('M17 26 Q32 18 47 26 L47 40 Q32 46 17 40Z', P.dk, { sw: 2.6 }));
    s.add(s.glow(32, 31, 16, P.e, 0.45, 6));
    s.add(poly([[20, 29], [29, 31], [28.5, 34], [21, 33]], P.e, { sw: 1.4 }), poly([[44, 29], [35, 31], [35.5, 34], [43, 33]], P.e, { sw: 1.4 }));
    s.add(path('M15 38 Q32 46 49 38 L50 50 Q32 57 14 50Z', P.d, { sw: 2.6 }), path('M18 44 Q32 50 46 44', 'none', { sw: 1.4, stroke: P.e }));
    // Đuôi khăn buộc lệch phải.
    s.add(path('M48 46 Q58 50 60 60 L54 58 Q52 52 46 50Z', P.m, { sw: 2.2 }));
    s.add(mark(s, 32, 15, 5.2));
  },
  armor(s, h) {
    // Áo khói chàm vạt chéo kiểu áo quấn, đai lưng, điểm sao; 1 giáp vai bạc bên trái (lệch).
    const t = [[18, 10], [46, 10], [54, 26], [50, 60], [14, 60], [10, 26]];
    s.add(h.cel(s, t, P.m, P.d));
    s.add(poly([[18, 10], [30, 10], [46, 44], [50, 60], [40, 60]], P.dk, { sw: 2.4 }));
    s.add(polyline([[30, 11], [46, 44]], P.e, 2));
    s.add(rect(11, 40, 42, 7, P.d, { sw: 2.4 }), line(13, 43.5, 51, 43.5, P.hi, 1.4));
    s.add(poly([[4, 14], [20, 8], [24, 22], [8, 28]], P.si, { sw: 2.8 }), line(8, 16, 20, 12, P.ew, 1.6), line(9, 22, 22, 17, P.siD, 1.8));
    for (const [x, y, r] of [[20, 30, 1.8], [24, 53, 1.6], [42, 26, 1.5], [36, 54, 1.4]]) s.add(dot(x, y, r));
    s.add(smoke(14, 62, 30, 62, 3, 3, P.hi));
    s.add(mark(s, 38, 28, 6));
  },
  belt(s, h) {
    // Đai vải quấn (obi) có nút thắt lệch, hai dải đuôi xéo; khoá trăng liềm; bao phi tiêu nhỏ.
    s.add(path('M3 22 Q32 17 61 22 L61 36 Q32 31 3 36Z', P.dk, { sw: 3.2 }), path('M5 26 Q32 21 59 26', 'none', { sw: 1.6, stroke: P.hi }));
    s.add(poly([[40, 32], [46, 60], [38, 56], [34, 34]], P.m, { sw: 2.4 }), poly([[44, 31], [58, 56], [50, 56], [40, 34]], P.d, { sw: 2.4 }));
    s.add(line(42, 40, 44, 52, P.e, 1.4));
    s.add(rect(8, 33, 11, 14, P.d, { sw: 2.4, rx: 2 }), poly(star(13.5, 41, 4.6, 1.6, 4), P.si, { sw: 1.2 }));
    s.add(circle(32, 28, 10.5, P.si, { sw: 3 }), path('M23 24 A10 10 0 0 1 36 18.5', 'none', { sw: 1.6, stroke: P.ew }));
    s.add(mark(s, 32, 28, 7));
  },
  pants(s, h) {
    // Quần ống rộng bó gối, xà cạp quấn chéo (vạch neon), sao ở gối.
    const p = [[12, 6], [52, 6], [56, 34], [50, 58], [36, 58], [33, 28], [31, 28], [28, 58], [14, 58], [8, 34]];
    s.add(h.cel(s, p, P.m, P.d));
    s.add(path('M10 4 Q32 1 54 4 L54 12 Q32 9 10 12Z', P.dk, { sw: 2.8 }));
    for (const x0 of [14, 36]) {
      s.add(rect(x0, 40, 14, 18, P.dk, { sw: 2.2 }));
      for (const y of [44, 50, 56]) s.add(line(x0 + 1, y, x0 + 13, y - 4, P.e, 1.4));
    }
    s.add(dot(20, 32, 2.2), dot(43, 32, 2.2, P.ew));
    s.add(mark(s, 32, 8, 3.6, false));
  },
  gloves(s, h) {
    // Bao tay chàm nắm chặt dựng đứng, đầu ngón móng bạc ngắn, dải băng cổ tay neon.
    const keep = s.body; s.body = [];
    const f = [[10, 24], [38, 14], [52, 20], [54, 38], [30, 46], [12, 40]];
    s.add(h.cel(s, f, P.m, P.d, 34));
    for (const [x, y] of [[40, 18], [46, 22], [50, 28], [52, 34]]) s.add(claw(x, y, 9, -20, 2, 0.3));
    s.add(line(20, 26, 40, 20, P.hi, 1.6));
    s.add(poly([[12, 40], [30, 46], [28, 60], [8, 56]], P.si, { sw: 2.6 }));
    for (const y of [48, 54]) s.add(line(10, y - 2, 29, y + 2, P.siD, 2));
    s.add(mark(s, 28, 31, 6.2));
    const inner = s.body; s.body = keep;
    s.add(g('rotate(-58 32 34) translate(0 2)', ...inner));
  },
  boots(s, h) {
    // Giày vải tách mũi (2 ngón), ống quấn dải, vệt khói "bước khẽ" sau gót.
    s.add(smoke(10, 56, 2, 44, 3, 3.4));
    const b = [[20, 4], [42, 4], [42, 34], [54, 40], [62, 48], [60, 56], [16, 56], [14, 34]];
    s.add(h.cel(s, b, P.m, P.d, 34));
    s.add(line(50, 44, 50, 56, C.ink, 2.4));
    for (const y of [10, 17, 24]) s.add(line(19, y + 3, 43, y - 2, P.e, 1.5));
    s.add(rect(18, 2, 26, 6, P.si, { sw: 2.4 }));
    s.add(path('M16 54 L60 54 L60 58 L16 60Z', P.si, { sw: 2.4 }), poly([[50, 42], [58, 46], [62, 52], [56, 54]], P.siD, { sw: 2 }));
    s.add(mark(s, 30, 40, 5.4));
  },
  necklace(s, h) {
    // Dây hạt chàm, mặt giọt nước đen chàm có sao, nắp trăng liềm bạc.
    const chain = [[8, 4], [16, 22], [32, 30], [48, 22], [56, 4]];
    s.add(polyline(chain, C.ink, 5));
    for (let k = 0; k <= 10; k++) {
      const t = k / 10, i = Math.min(3, Math.floor(t * 4)), u = t * 4 - i, a = chain[i], b = chain[i + 1];
      s.add(circle(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 2.2, k % 2 ? P.hi : P.e, { sw: 1.2 }));
    }
    s.add(s.glow(32, 48, 17, P.e, 0.5));
    s.add(path('M32 34 Q44 46 42 52 A10 10 0 0 1 22 52 Q20 46 32 34Z', P.dk, { sw: 2.8 }));
    s.add(path('M24 34 A9 9 0 0 0 40 34 A7 6 0 0 1 24 34Z', P.si, { sw: 2 }));
    s.add(poly(star(32, 50, 7, 2.2, 4), P.e, { sw: 1.4 }), circle(32, 50, 1.6, P.ew));
  },
  ring(s, h) {
    // Vòng mảnh bạc + mặt trăng liềm chàm lớn ôm viên sao neon (khác vòng bát giác của 8 bộ).
    s.add(circle(32, 44, 15, 'none', { sw: 8 }), circle(32, 44, 15, 'none', { sw: 4.4, stroke: P.siD }), path('M19 40 A14 14 0 0 1 30 30', 'none', { sw: 1.6, stroke: P.ew }));
    s.add(s.glow(32, 18, 18, P.e, 0.55));
    s.add(path('M40 4 A15 15 0 1 0 40 32 A11.5 11.5 0 1 1 40 4Z', P.m, { sw: 2.8 }), path('M30 8 A12 12 0 0 0 28 28', 'none', { sw: 1.4, stroke: P.hi }));
    s.add(poly(star(38, 18, 9, 3, 4), P.e, { sw: 1.8 }), circle(38, 18, 2, P.ew));
  },
  cloak(s, h) {
    // Áo choàng khói chàm bay lệch về phải, mép tan thành cuộn khói, sao rắc; cài cổ trăng liềm bạc.
    const body = [[22, 8], [40, 8], [52, 22], [63, 34], [58, 42], [60, 52], [48, 50], [40, 60], [30, 54], [18, 60], [10, 50], [12, 30]];
    s.add(h.cel(s, body, P.d, P.dk, 30));
    s.add(path('M16 50 Q24 30 28 12', 'none', { sw: 2, stroke: P.hi }), path('M36 12 Q46 26 58 38', 'none', { sw: 2.4, stroke: P.m }));
    s.add(smoke(14, 60, 40, 62, 3, 3, P.hi), smoke(60, 46, 62, 56, 2, 2.6, P.hi));
    for (const [x, y, r] of [[22, 30, 2.2], [44, 36, 2], [30, 46, 1.7], [50, 26, 1.5], [18, 44, 1.5]]) s.add(dot(x, y, r));
    s.add(path('M18 10 Q31 16 44 10 L42 4 Q31 9 20 4Z', P.m, { sw: 2.6 }));
    s.add(s.glow(31, 10, 9, P.e, 0.6), path('M34 1.5 A8 8 0 1 0 34 17.5 A6 6 0 1 1 34 1.5Z', P.si, { sw: 2 }), dot(33, 9.5, 2.2, P.e));
  },
  // ---------------------------------------------------------------- 3 vũ khí (Q-PO-5)
  dagger(s, h) {
    // Song đoản đao bắt chéo, lưỡi chàm viền neon, chuôi quấn vải, nắp trăng liềm.
    s.add(s.glow(32, 30, 26, P.e, 0.35));
    for (const sg of [1, -1]) {
      const tf = `rotate(${sg * 38} 32 34)`;
      s.add(g(tf,
        poly([[32, 2], [37, 12], [36, 38], [28, 38], [27, 12]], sg > 0 ? P.m : P.d, { sw: 2.6 }),
        line(33.5, 8, 33.5, 36, P.e, 1.6),
        rect(23, 38, 18, 4, P.si, { sw: 2.2 }),
        rect(29, 42, 6, 13, P.dk, { sw: 2.2 }),
        line(29.5, 46, 34.5, 44, P.e, 1.2), line(29.5, 51, 34.5, 49, P.e, 1.2),
      ));
    }
    s.add(mark(s, 32, 56, 5));
  },
  shuriken(s, h) {
    // Phi tiêu 4 cánh bạc có lõi chàm + trăng liềm khoét giữa; hai phi tiêu nhỏ bay sau, vệt khói.
    s.add(smoke(14, 50, 4, 60, 3, 3));
    for (const [x, y, r, a] of [[12, 46, 7, 10], [22, 56, 5.5, 30]]) s.add(g(`rotate(${a} ${x} ${y})`, poly(star(x, y, r, r * 0.32, 4), P.siD, { sw: 1.8 })));
    s.add(s.glow(36, 28, 24, P.e, 0.45));
    s.add(g('rotate(18 36 28)', poly(star(36, 28, 24, 6.5, 4), P.si, { sw: 2.8 }), polyline([[36, 6], [36, 22]], P.ew, 1.4), polyline([[58, 28], [42, 28]], P.siD, 1.6)));
    s.add(mark(s, 36, 28, 8));
  },
  claw(s, h) {
    // Móng vuốt: bao cổ tay chàm, ba lưỡi bạc dài cong vút lên; vệt cào neon.
    s.add(s.glow(48, 14, 14, P.e, 0.4));
    for (const [x, y, ex, ey] of [[46, 4, 60, 20], [52, 2, 62, 12]]) s.add(line(x, y, ex, ey, P.e, 1.6, { op: 0.8 }));
    s.add(claw(26, 34, 30, -62, 3.2, 0.22), claw(32, 38, 30, -50, 3.2, 0.22), claw(38, 42, 26, -38, 3, 0.2));
    const br = [[8, 38], [30, 28], [44, 44], [22, 58], [6, 52]];
    s.add(h.cel(s, br, P.m, P.d, 26));
    s.add(line(12, 44, 34, 34, P.dk, 2), line(14, 52, 38, 42, P.dk, 2), line(10, 40, 28, 32, P.hi, 1.4));
    s.add(mark(s, 25, 44, 5.2));
  },
};

export function addShadowStarIcons(put, icon, h) {
  for (const [slot, fn] of Object.entries(SLOT)) put(`set_shadow_star_${slot}`, icon((s) => fn(s, h)));
}
