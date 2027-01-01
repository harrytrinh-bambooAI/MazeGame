// Icon món NGƯỜI GỌI THÚ → atlas icons_items_beastmaster (nhóm icons_items) · S99-05 (K-251231-933) · Heather (DES-2).
//   Khung chung cho mẫu quà / vùng / rèn: `whistle` `beaststaff` `vinewhip` (thép xám, không trang trí).
//   Bộ Bạn Thú Giáp `set_beast_friend_<ô>` 13 món: đồng hổ phách + lông kem + dấu vuốt, khớp bộ đồ Dom vẽ trên người (AC-099-7-7):
//   mũ tai thú, áo choàng có đuôi, bao tay vuốt, giày vuốt in dấu chân.
import { C, circle, line, ngon, path, poly, polyline } from './lib.mjs';
import { A, at, grip, horn, leaf, mir, paw, staff, thorn, tip, vine, wolfFace } from './beast_kit_shapes.mjs';

const m32 = (fn) => mir(fn, 32);
/** Khối hai nửa sáng / tối, viền mực. */
const cel = (p, a = A.main, b = A.shade, sw = 3.4) => poly(p, a, { sw: 0 }) + poly(half(p), b, { sw: 0 }) + poly(p, 'none', { sw });
/** Nửa phải của đa giác đối với x = 32 (cắt đúng đường giữa). */
function half(p) {
  const out = [];
  p.forEach(([x, y], i) => { const [u, v] = p[(i + 1) % p.length]; if (x >= 32) out.push([x, y]); if ((x < 32) !== (u < 32)) out.push([32, y + ((32 - x) / (u - x)) * (v - y)]); });
  return out;
}
const gem = (s, x, y, r) => s.glow(x, y, r * 2.2, A.ne, 0.5) + poly(ngon(x, y, r, 6), A.dk, { sw: 2.6 }) + paw(x, y + r * 0.06, r * 0.092, A.ne, { sw: 0 });
const grey = (t) => t.replaceAll(A.light, '#C9D0E0').replaceAll(A.main, '#8C97AD').replaceAll(A.shade, '#5B6478').replaceAll(A.fur, '#E4ECF8');

const ITEMS = {
  whistle: (s) => s.add(s.glow(40, 24, 26, A.ne, 0.35), grey(horn(31, 33, 0.95))),
  beaststaff: (s) => s.add(s.glow(44, 18, 24, A.ne, 0.4), grey(staff(34, 31, 0.84, { rot: 36 }))),
  vinewhip: (s) => s.add(s.glow(34, 28, 28, C.lime, 0.35), vine('M20 46 Q6 28 20 14 Q38 0 52 16 Q62 32 46 44 Q30 52 23 38 Q20 24 34 21 Q48 20 46 33', 5.4), thorn(20, 13, -40), thorn(54, 19, 55), thorn(45, 46, 155), grey(grip(14, 53, -48, 0.95)), tip(45.5, 37, 95, 1)),

  set_beast_friend_helmet: (s) => s.add(s.glow(32, 30, 30, A.ne, 0.35), wolfFace(32, 30, 0.72)),
  set_beast_friend_armor: (s) => s.add(
    cel([[18, 14], [46, 14], [50, 30], [45, 44], [50, 61], [32, 56], [14, 61], [19, 44], [14, 30]]),
    m32((m) => poly(m([[20, 10], [6, 8], [0, 18], [6, 32], [18, 27]]), A.light, { sw: 3 }) + poly(m([[6, 32], [18, 27], [12, 42]]), A.neW, { sw: 2.2 }) + line(m([[5, 18]])[0][0], 18, m([[16, 17]])[0][0], 17, A.ne, 2.6)),
    poly([[16, 11], [20, 3], [27, 7], [32, 1], [37, 7], [44, 3], [48, 11], [41, 14], [38, 23], [32, 17], [26, 23], [23, 14]], A.fur, { sw: 2.8 }), gem(s, 32, 35, 10.5)),
  set_beast_friend_belt: (s) => s.add(
    poly([[1, 23], [63, 23], [61, 38], [3, 38]], A.dk2, { sw: 3 }), line(6, 30.5, 58, 30.5, A.ne, 2, { dash: '4 5' }),
    m32((m) => poly(m([[5, 18], [18, 18], [19, 42], [12, 50], [4, 42]]), A.main, { sw: 2.8 }) + poly(m([[3, 16], [20, 16], [18, 28], [11.5, 32], [5, 28]]), A.light, { sw: 2.6 })), poly([[32, 9], [51, 20], [48, 42], [32, 55], [16, 42], [13, 20]], A.main, { sw: 3.2 }), gem(s, 32, 32, 12.5)),
  set_beast_friend_pants: (s) => s.add(
    cel([[12, 6], [52, 6], [56, 34], [50, 61], [36, 61], [33, 30], [31, 30], [28, 61], [14, 61], [8, 34]], A.dk2, A.dk),
    m32((m) => poly(m([[8, 16], [22, 13], [26, 30], [9, 33]]), A.light, { sw: 2.6 }) + line(m([[11, 20]])[0][0], 20, m([[20, 27]])[0][0], 27, A.ne, 2.4) + poly(m([[11, 42], [27, 40], [26, 54], [20, 60], [13, 54]]), A.main, { sw: 2.6 }) + line(m([[19.5, 45]])[0][0], 45, m([[19.5, 54]])[0][0], 54, A.ne, 2.4)),
    poly([[10, 3], [54, 3], [54, 12], [40, 13], [32, 22], [24, 13], [10, 12]], A.fur, { sw: 2.8 }), poly([[32, 5], [37, 11], [32, 17], [27, 11]], A.ne, { sw: 2 })),
  set_beast_friend_gloves: (s) => s.add(s.glow(32, 14, 26, A.ne, 0.35),
    ...[[17, 24, -14], [27.5, 20, -4], [38, 20, 5], [48, 25, 15]].map(([x, y, r]) => at(x, y, 1, { rot: r }, 0, 0, poly([[-5, 12], [-5, 0], [5, 0], [5, 12]], A.dk2, { sw: 2.6 }), poly([[-5.5, 1], [-1, -18], [5.5, 1]], A.neW, { sw: 2.8 }))),
    poly([[8, 48], [2, 34], [9, 25], [17, 38]], A.neW, { sw: 2.8 }), cel([[12, 30], [52, 30], [54, 44], [46, 52], [18, 52], [9, 44]]), poly([[14, 49], [20, 53], [26, 49], [32, 53], [38, 49], [44, 53], [50, 49], [52, 62], [12, 62]], A.fur, { sw: 2.8 }), gem(s, 32, 40, 8.5)),
  set_beast_friend_boots: (s) => s.add(
    poly([[16, 8], [40, 8], [40, 30], [56, 39], [60, 54], [12, 54], [14, 32]], A.main, { sw: 0 }), poly([[30, 8], [40, 8], [40, 30], [56, 39], [60, 54], [34, 54], [30, 34]], A.shade, { sw: 0 }), poly([[16, 8], [40, 8], [40, 30], [56, 39], [60, 54], [12, 54], [14, 32]], 'none', { sw: 3.4 }),
    poly([[11, 10], [14, 1], [22, 5], [28, 0], [34, 5], [43, 1], [45, 10], [41, 18], [35, 14], [28, 20], [21, 14], [15, 18]], A.fur, { sw: 2.8 }), poly([[10, 51], [46, 51], [46, 59], [10, 59]], A.dk2, { sw: 2.8 }),
    ...[43, 51, 59].map((v) => poly([[v - 5, 59], [v, 45], [v + 4.5, 59]], A.neW, { sw: 2.2 })), gem(s, 26, 33, 9)),
  set_beast_friend_necklace: (s) => s.add(
    polyline([[8, 2], [14, 20], [32, 30], [50, 20], [56, 2]], C.ink, 7), polyline([[8, 2], [14, 20], [32, 30], [50, 20], [56, 2]], A.light, 3.2),
    m32((m) => poly(m([[10, 18], [19, 22], [11, 37]]), A.neW, { sw: 2.4 }) + poly(m([[20, 24], [28, 27], [21, 40]]), A.neW, { sw: 2.4 })), s.glow(32, 46, 20, A.ne, 0.5), cel([[32, 29], [44, 41], [42, 53], [32, 63], [22, 53], [20, 41]], A.leaf, A.leafD, 3), line(32, 54, 32, 59, A.leafL, 2), poly(ngon(32, 44, 7, 4), A.ne, { sw: 2.6 })),
  set_beast_friend_ring: (s) => s.add(circle(32, 44, 15.5, 'none', { sw: 10 }), circle(32, 44, 15.5, 'none', { sw: 5.4, stroke: A.main }), path('M19 40 A14 14 0 0 1 28 30', 'none', { sw: 2.2, stroke: A.neW }),
    m32((m) => poly(m([[22, 24], [9, 14], [14, 30], [24, 33]]), A.fur, { sw: 2.6 })), s.glow(32, 18, 24, A.ne, 0.55), poly(ngon(32, 18, 14.5, 6), A.light, { sw: 3 }), poly(ngon(32, 18, 10.5, 6), A.dk, { sw: 2 }), paw(32, 19, 1, A.ne, { sw: 0 })),
  set_beast_friend_ring2: (s) => s.add(...[[43, 43, 49, 19, A.shade], [22, 46, 16, 20, A.main]].map(([x, y, gx, gy, c]) => circle(x, y, 13, 'none', { sw: 9 }) + circle(x, y, 13, 'none', { sw: 4.8, stroke: c }) + s.glow(gx, gy, 18, A.ne, 0.5) + poly(ngon(gx, gy, 12.5, 6), A.dk, { sw: 2.8 }) + poly(ngon(gx, gy, 12.5, 6), 'none', { sw: 1.8, stroke: A.light }) + paw(gx, gy + 0.6, 1.05, A.ne, { sw: 0 }))),
  set_beast_friend_cloak: (s) => s.add(
    poly([[34, 42], [46, 50], [55, 46], [58, 30], [50, 20], [62, 24], [64, 42], [58, 56], [44, 62], [32, 56]], A.main, { sw: 3 }), poly([[50, 20], [62, 24], [63, 33], [57.5, 33]], A.fur, { sw: 2.4 }),
    cel([[16, 9], [44, 9], [50, 44], [43, 54], [39, 47], [32, 61], [25, 48], [18, 57], [14, 46], [5, 51]], A.dk2, A.dk), line(17, 24, 12, 42, A.ne, 2.6), line(44, 24, 46, 40, A.ne, 2.6), paw(31, 35, 1.55, A.ne, { sw: 1.4 }),
    poly([[7, 14], [12, 3], [21, 7], [30, 1], [39, 7], [48, 3], [53, 14], [45, 15], [41, 23], [30, 16], [19, 23], [15, 15]], A.fur, { sw: 2.8 })),
  set_beast_friend_whistle: (s) => s.add(s.glow(38, 28, 30, A.ne, 0.5), horn(31, 34, 0.98), poly([[46, 30], [60, 22], [56, 34], [63, 36], [52, 43]], A.fur, { sw: 2.6 }), poly([[16, 50], [14, 62], [22, 56]], A.fur, { sw: 2.2 }), gem(s, 35, 45, 9)),
  set_beast_friend_beaststaff: (s) => s.add(s.glow(42, 20, 28, A.ne, 0.5), staff(35, 30, 0.9, { rot: 34 }), leaf(28, 40, 110, 0.75), leaf(22, 47, -60, 0.75), vine('M30 34 Q20 36 24 44 Q28 50 18 52', 2.6, { hi: false })),
  set_beast_friend_vinewhip: (s) => s.add(s.glow(34, 28, 30, C.lime, 0.5), vine('M23 43 Q10 28 23 15 Q39 2 53 17 Q61 34 46 45 Q32 51 26 37 Q24 24 36 22 Q46 22 46 33 Q50 42 59 40', 5.2), leaf(16, 27, -75, 0.72), leaf(36, 7, 0, 0.55), leaf(57, 21, 62, 0.6), leaf(45, 46, 150, 0.72), tip(59, 39.5, 10, 1.05), grip(15, 52, -48, 1), poly([[17, 40], [27, 48], [21, 46], [20, 53]], A.fur, { sw: 1.8 })),
};

/** put(tên, hàm vẽ) cho 16 khung. */
export function addBeastItems(put) {
  for (const [n, fn] of Object.entries(ITEMS)) put(n, fn);
}
