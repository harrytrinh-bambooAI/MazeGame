// Họ hình dùng chung cho icon, món đồ, hiệu ứng của NGƯỜI GỌI THÚ (S99-05, K-251231-933) · Heather (DES-2), 01/01/2027.
// Đầu thú, còi, trượng, roi chép tỉ lệ từ hình của Dom (beasts.mjs, beastmaster_rig.mjs) để nút chiêu và con thú ngoài trận là MỘT.
// Tông: giáp đồng hổ phách, lông kem, mắt khe neon; cây có gai. Không tim, không máu, không mặt cười.
import { C, circle, g, line, ngon, path, poly, polyline } from './lib.mjs';

export const A = {
  main: '#C47A22', shade: '#8E4F18', light: '#E8A43A', dk: '#2C1F2B', dk2: '#46303A', ne: '#FFC857', neW: '#FFF6DC', fur: '#FFF1D6', furD: '#D9BE93',
  tiger: '#E8862A', tigerD: '#B85A16', brown: '#6B4130', brownD: '#472A26', wood: '#7A5236', woodD: '#4F3328', leaf: '#4FB560', leafD: '#256B3C', leafL: '#A6EE7A',
};
const at = (x, y, k, o, cx, cy, ...b) => g(`translate(${x} ${y}) rotate(${o.rot ?? 0}) scale(${(o.flip ? -1 : 1) * k} ${k}) translate(${-cx} ${-cy})`, ...b);
const mir = (fn, ax = 64) => fn((a) => a) + fn((a) => a.map(([x, y]) => [2 * ax - x, y]));
const slit = (p) => poly(p, A.neW, { sw: 2.6 });

/** Dấu vuốt (dấu nghề): đệm chân góc cạnh + ba vuốt nhọn; cỡ gốc ~13 × 14. */
export const paw = (x, y, k, fill = A.ne, o = {}) => at(x, y, k, o, 0, 0,
  ...[[[-4.6, 5.4], [-3.4, 0.6], [0, -1.2], [3.4, 0.6], [4.6, 5.4], [0, 7.2]], [[-6.6, 0.6], [-6.6, -6.6], [-3, -1.4]], [[-1.7, -3], [0, -9.4], [1.7, -3]], [[6.6, 0.6], [6.6, -6.6], [3, -1.4]]]
    .map((p) => poly(p, fill, { sw: o.sw ?? 1.5, op: o.op })));

/** Đầu sói giáp nhìn nghiêng, mõm sang phải; cỡ gốc ~52 × 54. jaw = độ há. */
export const wolfHead = (x, y, k, o = {}) => at(x, y, k, o, 100, 44,
  o.mane === false ? '' : poly([[92, 34], [70, 26], [78, 40], [58, 42], [72, 52], [56, 62], [74, 64], [68, 80], [86, 72], [96, 78], [104, 60]], A.fur, { sw: 4 }),
  poly([[94, 42], [76, 14], [106, 32]], A.main, { sw: 4 }), poly([[93, 37], [84, 24], [100, 34]], A.dk, { sw: 0 }),
  g(`rotate(${o.jaw ?? 22} 98 57)`, poly([[97, 55], [120, 57], [114, 68], [99, 67]], A.dk2, { sw: 3.5 }), poly([[104, 58], [108, 50], [112, 58]], A.neW, { sw: 1.8 })),
  poly([[90, 42], [102, 32], [114, 41], [126, 50], [123, 59], [106, 60], [94, 65], [87, 54]], A.main, { sw: 0 }),
  poly([[106, 52], [125, 52], [123, 59], [106, 60], [94, 65], [90, 58]], A.fur, { sw: 0 }),
  poly([[102, 32], [114, 41], [126, 50], [110, 47], [95, 42]], A.light, { sw: 0 }),
  poly([[90, 42], [102, 32], [114, 41], [126, 50], [123, 59], [106, 60], [94, 65], [87, 54]], 'none', { sw: 4.5 }),
  poly([[120, 48], [128, 50], [124, 57]], C.ink, { sw: 0 }), poly([[114, 58], [118, 69], [121, 58]], A.neW, { sw: 1.8 }), slit([[99, 46], [113, 50], [101, 54]]));
/** Đầu sói giáp nhìn thẳng; cỡ gốc ~56 × 74. */
export const wolfFace = (x, y, k, o = {}) => at(x, y, k, o, 64, 50,
  o.mane === false ? '' : poly([[64, 30], [44, 30], [30, 42], [20, 52], [33, 62], [26, 76], [42, 78], [48, 92], [64, 98], [80, 92], [86, 78], [102, 76], [95, 62], [108, 52], [98, 42], [84, 30]], A.fur, { sw: 4 }),
  mir((m) => poly(m([[44, 48], [33, 8], [61, 36]]), A.main, { sw: 4.5 }) + poly(m([[46, 40], [39, 21], [54, 36]]), A.dk, { sw: 0 })),
  poly([[54, 78], [74, 78], [70, 90], [58, 90]], A.dk2, { sw: 3.5 }),
  poly([[46, 42], [64, 32], [82, 42], [89, 58], [76, 72], [72, 84], [56, 84], [52, 72], [39, 58]], A.main, { sw: 0 }),
  poly([[64, 32], [82, 42], [89, 58], [76, 72], [72, 84], [64, 84]], A.shade, { sw: 0 }),
  poly([[46, 42], [64, 32], [82, 42], [89, 58], [76, 72], [72, 84], [56, 84], [52, 72], [39, 58]], 'none', { sw: 4.5 }),
  poly([[57, 60], [71, 60], [74, 74], [70, 84], [58, 84], [54, 74]], A.fur, { sw: 3 }), poly([[57, 72], [71, 72], [64, 80]], C.ink, { sw: 0 }),
  poly([[59, 35], [69, 35], [66, 55], [62, 55]], A.ne, { sw: 2.4 }), mir((m) => slit(m([[42, 51], [58, 60], [46, 63]]))));
/** Đầu gấu giáp nhìn thẳng; cỡ gốc ~70 × 50. */
export const bearHead = (x, y, k, o = {}) => at(x, y, k, o, 64, 28,
  mir((m) => poly(ngon(m([[40, 11]])[0][0], 11, 11, 6), A.main, { sw: 4 }) + poly(ngon(m([[40, 11]])[0][0], 11, 5, 6), A.dk, { sw: 0 })),
  poly([[54, 44], [74, 44], [76, 57], [52, 57]], A.dk, { sw: 3.5 }), mir((m) => poly(m([[55, 46], [61, 46], [57.5, 54]]), A.neW, { sw: 1.6 })),
  poly([[46, 8], [82, 8], [94, 23], [90, 41], [77, 49], [51, 49], [38, 41], [34, 23]], A.brown, { sw: 4.5 }),
  poly([[46, 8], [82, 8], [94, 23], [85, 29], [70, 24], [64, 33], [58, 24], [43, 29], [34, 23]], A.main, { sw: 3.5 }),
  poly([[52, 32], [76, 32], [81, 42], [75, 49], [53, 49], [47, 42]], A.fur, { sw: 3 }), poly([[57, 32], [71, 32], [64, 40]], C.ink, { sw: 0 }),
  poly([[59, 6], [69, 6], [66, 22], [62, 22]], A.ne, { sw: 2.2 }), mir((m) => slit(m([[41, 27], [56, 33], [45, 37]]))));
/** Đầu hổ giáp nhìn thẳng, nanh kiếm; cỡ gốc ~76 × 74. */
export const tigerHead = (x, y, k, o = {}) => at(x, y, k, o, 64, 44,
  mir((m) => poly(m([[42, 26], [30, 6], [56, 14]]), A.tiger, { sw: 4.5 }) + poly(m([[43, 20], [37, 11], [50, 15]]), A.dk, { sw: 0 })),
  poly([[52, 64], [76, 64], [72, 80], [56, 80]], A.dk, { sw: 3.5 }),
  poly([[48, 14], [80, 14], [94, 30], [104, 44], [94, 50], [96, 64], [78, 70], [50, 70], [32, 64], [34, 50], [24, 44], [34, 30]], A.tiger, { sw: 4.5 }),
  mir((m) => poly(m([[30, 42], [46, 46], [34, 50]]), A.dk, { sw: 0 }) + poly(m([[34, 56], [48, 56], [36, 63]]), A.dk, { sw: 0 }) + poly(m([[46, 15], [54, 15], [52, 28]]), A.dk, { sw: 0 })),
  poly([[56, 12], [72, 12], [70, 34], [64, 44], [58, 34]], A.light, { sw: 3.5 }), line(64, 16, 64, 34, A.ne, 3.4),
  poly([[52, 50], [76, 50], [84, 64], [74, 70], [54, 70], [44, 64]], A.fur, { sw: 3 }), poly([[56, 50], [72, 50], [64, 60]], C.ink, { sw: 0 }),
  mir((m) => poly(m([[48, 66], [57, 68], [51, 88]]), A.neW, { sw: 2.6 }) + slit(m([[38, 36], [56, 45], [43, 48]]))));
/** Ưng giáp sải cánh nhìn từ trên-trước, mỏ hướng lên; cỡ gốc ~112 × 76. */
export const hawk = (x, y, k, o = {}) => at(x, y, k, o, 64, 56,
  mir((m) => poly(m([[58, 50], [44, 34], [8, 20], [16, 34], [6, 40], [20, 48], [14, 58], [30, 60], [28, 70], [44, 66], [58, 70]]), A.fur, { sw: 4.5 }) + poly(m([[8, 20], [16, 34], [6, 40], [20, 48], [32, 42], [28, 28]]), A.main, { sw: 3.4 }) + line(m([[34, 42]])[0][0], 42, m([[54, 58]])[0][0], 58, A.ne, 3.4)),
  poly([[56, 74], [72, 74], [80, 96], [68, 88], [64, 98], [60, 88], [48, 96]], A.main, { sw: 4 }),
  poly([[52, 46], [64, 38], [76, 46], [74, 72], [64, 82], [54, 72]], A.main, { sw: 4.5 }), poly([[64, 40], [76, 46], [74, 72], [64, 82]], A.shade, { sw: 0 }), poly([[64, 54], [70, 62], [64, 70], [58, 62]], A.ne, { sw: 2.4 }),
  poly([[52, 30], [64, 22], [76, 30], [74, 42], [64, 48], [54, 42]], A.light, { sw: 4 }), poly([[59, 24], [64, 10], [69, 24], [64, 30]], A.ne, { sw: 3 }), mir((m) => slit(m([[54, 32], [62, 37], [56, 39]]))));

/** Còi Thú: sừng chiến cong, miệng loe bọc đồng, chuỗi 3 đốt; đầu thổi dưới trái, miệng trên phải; cỡ gốc 60 × 56. */
export const horn = (x, y, k, o = {}) => at(x, y, k, o, 32, 32,
  path('M4 44 Q24 58 40 44 Q50 34 46 10 L60 8 Q66 40 48 54 Q26 70 2 52 Z', A.light, { sw: 3.6 }),
  path('M3.5 48 Q26 62 44 48 Q56 36 54 9 L60 8 Q66 40 48 54 Q26 70 2 52 Z', A.shade, { sw: 0 }),
  path('M4 44 Q24 58 40 44 Q50 34 46 10 L60 8 Q66 40 48 54 Q26 70 2 52 Z', 'none', { sw: 3.6 }),
  poly([[41, 12], [64, 8], [65, 16], [43, 20]], A.fur, { sw: 3 }), poly([[21, 49], [28, 49], [27, 61], [20, 61]], A.ne, { sw: 2.6 }), poly([[42, 35], [50, 41], [55, 48], [47, 41]], A.ne, { sw: 2.6 }),
  poly([[-3, 40], [6, 42], [5, 54], [-4, 51]], A.dk2, { sw: 3 }));
/** Trượng Bạn Thú: cán gỗ, đầu sọ thú giáp ngậm lõi hổ phách, hai sừng cong; dựng đứng, đầu ở trên; cỡ gốc 44 × 76 (tâm đầu (32,16)). */
export const staff = (x, y, k, o = {}) => at(x, y, k, o, 32, o.head ? 16 : 32,
  o.head ? '' : line(32, 28, 32, 66, C.ink, 9) + line(32, 28, 32, 66, A.wood, 4.6) + [38, 46, 54].map((v) => line(29.5, v + 2, 34.5, v - 2, A.fur, 2.2)).join('') + poly([[32, 74], [27.5, 66], [32, 61], [36.5, 66]], A.ne, { sw: 2.6 }),
  path('M22 22 Q4 20 7 -3 Q12 10 24 10Z', A.fur, { sw: 3.2 }), path('M42 22 Q60 20 57 -3 Q52 10 40 10Z', A.fur, { sw: 3.2 }),
  poly([[20, 8], [32, 0], [44, 8], [46, 18], [39, 30], [25, 30], [18, 18]], A.main, { sw: 3.6 }), poly([[32, 0], [44, 8], [46, 18], [39, 30], [32, 30]], A.shade, { sw: 0 }),
  poly([[32, 6], [39, 15], [32, 25], [25, 15]], A.ne, { sw: 2.8 }), poly([[32, 10], [35.5, 15], [32, 20], [28.5, 15]], A.neW, { sw: 0 }),
  poly([[25, 30], [29, 30], [27, 36]], A.neW, { sw: 1.8 }), poly([[39, 30], [35, 30], [37, 36]], A.neW, { sw: 1.8 }));

/** Dây leo: mực ngoài, thân xanh, sống sáng. */
export const vine = (d, w = 4.6, o = {}) => path(d, 'none', { sw: w + (o.ink ?? 4), stroke: C.ink, op: o.op }) + path(d, 'none', { sw: w, stroke: o.col ?? A.leaf, op: o.op }) + (o.hi === false ? '' : path(d, 'none', { sw: w * 0.3, stroke: A.leafL, op: o.op }));
/** Gai nhọn mọc theo hướng r (độ, 0 = lên). */
export const thorn = (x, y, r, k = 1, col = A.leafL, sw = 1.9) => poly([[-3.4, 1.5], [0, -8], [3.4, 1.5]].map(([a, b]) => { const t = (r * Math.PI) / 180; return [x + (a * Math.cos(t) - b * Math.sin(t)) * k, y + (a * Math.sin(t) + b * Math.cos(t)) * k]; }), col, { sw });
/** Mũi roi hổ phách hình thoi. */
export const tip = (x, y, r, k = 1) => at(x, y, k, { rot: r }, 0, 0, poly([[-4, -4], [9, 0], [-4, 4], [-7, 0]], A.ne, { sw: 2.2 }));
/** Cán roi (gốc ở giữa cán, +x ra phía dây). */
export const grip = (x, y, r, k = 1) => at(x, y, k, { rot: r }, 0, 0, poly([[-13, -4.6], [13, -4.6], [13, 4.6], [-13, 4.6]], A.wood, { sw: 2.8 }), line(-6, -4, -6, 4, A.fur, 2.2), line(1, -4, 1, 4, A.fur, 2.2), poly([[-18, -6], [-11, -6], [-11, 6], [-18, 6]], A.main, { sw: 2.4 }), poly([[9, -6.4], [17, -5], [17, 5], [9, 6.4]], A.ne, { sw: 2.4 }));
/** Roi cuộn: hai vòng dây + gai, cán chéo dưới trái; cỡ gốc 60 × 60. */
export const whip = (x, y, k, o = {}) => at(x, y, k, o, 32, 32,
  vine('M23 43 Q12 28 24 16 Q40 4 52 18 Q60 34 46 44 Q32 50 26 36 Q24 24 36 22 Q46 22 46 32 Q52 42 61 40', 5), thorn(18, 26, -75), thorn(34, 8, 0), thorn(55, 22, 60), thorn(47, 46, 150), tip(60, 39, 15, 0.95), grip(15, 52, -48, 0.95));
/** Lá nhọn. */
export const leaf = (x, y, r, k = 1, col = A.leaf) => at(x, y, k, { rot: r }, 0, 0, path('M0 0 Q-8 -10 0 -22 Q8 -10 0 0Z', col, { sw: 2.6 }), line(0, -2, 0, -15, A.leafL, 1.7));
/** Dấu cộng dày. */
export const plus = (x, y, r, col = C.white, sw = 2.4) => { const t = r * 0.36; return poly([[x - t, y - r], [x + t, y - r], [x + t, y - t], [x + r, y - t], [x + r, y + t], [x + t, y + t], [x + t, y + r], [x - t, y + r], [x - t, y + t], [x - r, y + t], [x - r, y - t], [x - t, y - t]], col, { sw }); };
/** Vệt gió (tốc độ). */
export const streak = (x1, y, x2, col = A.ne, w = 2.8) => line(x1, y, x2, y, C.ink, w + 3) + line(x1, y, x2, y, col, w);
/** Ba vết vuốt song song, vuốt nhọn hai đầu. */
export const slash3 = (x, y, L, r = 0, col = A.ne, o = {}) => at(x, y, 1, { rot: r }, 0, 0, ...[-1, 0, 1].map((j) => { const l = L * (j ? 0.78 : 1), w = L * 0.13, c = j * L * 0.34; return poly([[c - L * 0.1, -l / 2], [c + w, -l * 0.05], [c + L * 0.02, l / 2], [c - w * 0.4, l * 0.02]], col, { sw: o.sw ?? 2.4, op: o.op }); }));
export { at, mir, polyline, circle };
