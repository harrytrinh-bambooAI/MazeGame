#!/usr/bin/env node
// Thú của Người Gọi Thú → atlas `beasts` (S99-04, K-251231-927, Dom). Chạy: node art/src/beasts.mjs && npm run assets
// Cỡ: vẽ ĐÚNG cỡ thật (1 đơn vị = 1 px thế giới, 1 ô = 64) → mã chỉ cần setScale(1 / RES) như mọi nhân vật; neo chân (64,112).
//   sói, chim: khung cắt sát, kể cả bóng, ≤ 64 × 64 (K-260101-165) · sói con, sóc nhỏ hơn · gấu, hổ, cây lớn, thú cây ≤ 2 × 2 ô (AC-099-10-4). Hướng side nhìn PHẢI, trái = lật.
// Clip (khoá `beasts.<clip>.<hướng>`):
//   Thú chớp  wolf | cub | squirrel (thú nhỏ của Còi):  <thú>_run (lặp, 3 hướng) · <thú>_bite (3 hướng, `hit` ở khung 1)
//   Vật thú   bird (side) | bear (down) | treant (down) | tiger (side) | lifetree (down):
//             <thú>_spawn (khung 0 đã là hình đủ cỡ) · <thú>_idle (lặp) · <thú>_act (gấu: lặp suốt lúc kéo; hổ: `hit` ở khung 2)
//   Tan       vanish_small (sói, sói con, sóc, chim) · vanish_large (gấu, hổ) · vanish_tree (thú cây, cây lớn):
//             CHỈ còn dấu chân sáng, không còn thân thú — hết tác dụng thì hết hình (AC-099-2-4, 2-10).
// Giảm chuyển động: dùng <thú>_idle/00 hoặc <thú>_bite/01 đứng yên. Rừng Thú (`grove`): nhiều `treant` ở tỉ lệ nhỏ.
// Tông: giáp đồng hổ phách + lông kem + mắt neon hổ phách (quái mắt đỏ, pet mắt lam). Không máu, không vết thương.
import { Svg, C, poly, path, line, polyline, circle, ellipse, g, gOp, ngon, mix, writeArt, cleanDir, nn } from './lib.mjs';

const ATLAS = 'beasts';
const GROUND = 112;
const TAU = Math.PI * 2;
const INK = C.ink;
const A = {
  main: '#C47A22', shade: '#8E4F18', light: '#E8A43A', dk: '#2C1F2B', dk2: '#46303A', ne: '#FFC857', neW: '#FFF6DC', fur: '#FFF1D6', furD: '#D9BE93',
  tiger: '#E8862A', tigerD: '#B85A16', brown: '#6B4130', brownD: '#472A26', wood: '#7A5236', woodD: '#4F3328', leaf: '#3FA35A', leafD: '#1F6B42', leafL: '#7BD36A',
};
const sin = (d) => Math.sin((d * Math.PI) / 180), cos = (d) => Math.cos((d * Math.PI) / 180);
const off = (arr, dx, dy) => arr.map(([x, y]) => [x + dx, y + dy]);
const flipX = (arr) => arr.map(([x, y]) => [128 - x, y]);
const both = (fn) => [fn((a) => a, 1), fn(flipX, -1)].join('');

/** Dấu nghề: đệm chân góc cạnh + ba vuốt nhọn (cùng hình với rig Người Gọi Thú). */
const claw = (x, y, s, fill = A.ne, o = {}) =>
  `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${o.rot ?? 0}) scale(${s})" fill="${fill}" opacity="${o.op ?? 1}"${o.sw === 0 ? '' : ` stroke="${INK}" stroke-width="${o.sw ?? 1.2}" stroke-linejoin="round"`}><path d="M-4 5 L-3 0.5 L0 -1 L3 0.5 L4 5 L0 3.6 Z"/><path d="M-5.6 0 L-6 -4 L-3.4 -1.4 Z"/><path d="M-1.6 -2.6 L0 -8 L1.6 -2.6 Z"/><path d="M5.6 0 L6 -4 L3.4 -1.4 Z"/></g>`;

/** Chân / tay 2 khúc. Góc 0 = thẳng xuống, dương = ra trước (phải). w = bề dày gốc. */
function limb(x, y, a1, a2, l1, l2, w, fill, o = {}) {
  const kx = x + sin(a1) * l1, ky = y + cos(a1) * l1, ex = kx + sin(a2) * l2, ey = ky + cos(a2) * l2;
  const seg = (x0, y0, x1, y1, w0, w1, c) => {
    const d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d, ny = (x1 - x0) / d;
    return poly([[x0 + nx * w0, y0 + ny * w0], [x1 + nx * w1, y1 + ny * w1], [x1 - nx * w1, y1 - ny * w1], [x0 - nx * w0, y0 - ny * w0]], c, { sw: o.sw ?? 4 });
  };
  const pw = o.paw ?? w * 0.62, c2 = o.lower ?? fill, dir = o.dir ?? 1;
  // Bàn chân góc cạnh + vuốt sáng.
  const ang = o.pawA ?? Math.max(-35, Math.min(35, -a2 * 0.5));
  const paw = `<g transform="translate(${ex.toFixed(1)},${ey.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${dir},1)">` +
    poly([[-pw * 0.9, -pw], [pw * 0.8, -pw], [pw * 1.5, pw * 0.1], [pw * 1.5, pw * 0.8], [-pw, pw * 0.8]], o.pawC ?? A.dk2, { sw: (o.sw ?? 4) * 0.85 }) +
    poly([[pw * 0.7, pw * 0.8], [pw * 1, -pw * 0.05], [pw * 2.1, pw * 0.8]], A.fur, { sw: (o.sw ?? 4) * 0.55 }) + '</g>';
  return seg(x, y, kx, ky, w * 0.62, w * 0.46, fill) + seg(kx, ky, ex, ey, w * 0.5, w * 0.34, c2) + paw;
}
/** Mắt neon dạng khe xếch (nghiêm). */
const slit = (s, pts, r = 7) => {
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  return s.glow(cx, cy, r, A.ne, 0.75) + poly(pts, A.neW, { sw: 2.2 });
};
const shadow = (rx, op = 0.28, dx = 0) => ellipse(64 + dx, GROUND, rx, rx * 0.24, '#000', { op });
/** Khung hoàn chỉnh: bóng + thân phóng quanh neo chân. */
function wrap(k, rx, draw, { lift = 0, sh = 0.28 } = {}) {
  const s = new Svg(128, { hd: true });
  s.add(shadow(rx * (1 - lift * 0.01), sh), g(`translate(${64 - 64 * k} ${GROUND - GROUND * k}) scale(${k})`, draw(s)));
  return String(s);
}

// ───────────────────────── Sói / sói con
// Phi nước đại 6 khung: 0 co · 1 đạp · 2 vươn · 3 bay · 4 chạm · 5 thu.
const GALLOP = {
  hind: [[40, -25], [5, -50], [-50, -70], [-60, -40], [-15, -45], [30, -40]],
  front: [[-25, -75], [20, -30], [65, 60], [70, 40], [25, 5], [-10, -35]],
  bob: [2, -2, -7, -8, -2, 3], pitch: [3, -4, -4, 1, 5, 4], tail: [6, 0, -8, -4, 6, 10],
};
const BITE = { lunge: [-4, 8, 8, 3], jaw: [10, 32, 8, 0], pitch: [-8, 4, 2, 0], bob: [2, -4, 0, 0], head: [-10, 4, 8, 0] };

function wolfSide(s, W, run, i) {
  const q = run
    ? { h: GALLOP.hind[i], f: GALLOP.front[i], bob: GALLOP.bob[i], pitch: GALLOP.pitch[i], tail: GALLOP.tail[i], jaw: 6, dx: 0, head: 0 }
    : { h: [[20, -25], [-35, -50], [-25, -35], [0, -20]][i], f: [[10, -45], [70, 50], [50, 15], [10, 0]][i], bob: BITE.bob[i], pitch: BITE.pitch[i], tail: [14, -10, -4, 0][i], jaw: BITE.jaw[i], dx: BITE.lunge[i], head: BITE.head[i] };
  const by = q.bob;
  const out = [];
  // Đuôi lửa góc cạnh.
  out.push(g(`rotate(${q.tail} 32 62)`, poly([[36, 56], [18, 50], [5, 30], [20, 38], [25, 32], [30, 46], [44, 54], [40, 68]], W.body), poly([[18, 50], [5, 30], [20, 38], [25, 32], [27, 41]], A.fur, { sw: 3 })));
  const far = { paw: 5.5, lower: A.dk, sw: 4 };
  out.push(limb(44, 74, q.h[0] + 16, q.h[1] + 10, 18, 20, 13, A.dk2, far), limb(82, 76, q.f[0] - 18, q.f[1] - 12, 17, 19, 12, A.dk2, far));
  const body = [[28, 64], [40, 53], [62, 56], [82, 50], [96, 62], [92, 80], [76, 88], [56, 78], [36, 82]];
  out.push(poly(body, W.body, { sw: 4.5 }), poly([[30, 70], [56, 70], [76, 78], [92, 76], [90, 82], [76, 88], [56, 78], [36, 82]], W.bodyD, { sw: 0 }), poly(body, 'none', { sw: 4.5 }));
  out.push(polyline([[50, 60], [44, 74]], A.ne, 3), polyline([[59, 61], [54, 74]], A.ne, 3));
  out.push(limb(40, 72, q.h[0], q.h[1], 19, 21, 16, W.armor, { paw: 6.5, lower: W.body }));
  out.push(limb(84, 76, q.f[0], q.f[1], 18, 20, 14, W.body, { paw: 6.5, lower: W.body }));
  // Bờm kem nhọn + giáp vai.
  out.push(poly([[98, 36], [84, 30], [84, 39], [66, 36], [74, 47], [58, 50], [70, 58], [62, 69], [77, 69], [76, 83], [88, 74], [98, 80], [102, 60]], A.fur, { sw: 4 }));
  if (W.plate) out.push(poly([[66, 52], [80, 46], [91, 56], [86, 74], [72, 72]], W.armorL, { sw: 3.5 }), claw(79, 61, 1.25));
  // Đầu: mũ giáp, mõm nhọn, tai vuốt ngược.
  out.push(g(`translate(96 52) rotate(${q.head}) scale(${W.head}) translate(-96 -52)`,
    poly([[94, 42], [76, 16], [104, 34]], W.armor, { sw: 4 }), poly([[93, 38], [84, 25], [100, 35]], A.dk, { sw: 0 }),
    g(`rotate(${q.jaw} 100 58)`, poly([[98, 56], [119, 58], [114, 67], [100, 66]], A.dk, { sw: 3.5 }), poly([[108, 59], [112, 53], [115, 59]], A.fur, { sw: 1.8 })),
    poly([[90, 42], [102, 32], [114, 41], [126, 51], [123, 59], [106, 60], [94, 64], [88, 54]], W.armor, { sw: 4.5 }),
    poly([[106, 53], [125, 53], [123, 59], [106, 60], [94, 64], [92, 58]], A.fur, { sw: 0 }),
    poly([[102, 32], [114, 41], [126, 51], [110, 47], [96, 42]], W.armorL, { sw: 0 }),
    poly([[90, 42], [102, 32], [114, 41], [126, 51], [123, 59], [106, 60], [94, 64], [88, 54]], 'none', { sw: 4.5 }),
    poly([[121, 50], [127, 51], [124, 56]], INK, { sw: 0 }), poly([[116, 58], [119, 66], [121, 58]], A.neW, { sw: 1.8 }),
    slit(s, [[101, 47], [113, 50], [103, 53]], 9)));
  return g(`translate(${q.dx} ${by}) rotate(${q.pitch} 64 70)`, ...out);
}
function wolfFront(s, W, run, i) {
  const ph = (i / 6) * TAU;
  const st = run ? [Math.max(0, Math.sin(ph)) * 13, Math.max(0, Math.sin(ph + Math.PI * 0.8)) * 13] : [[6, 6], [18, 18], [4, 4], [0, 0]][i];
  const by = run ? [0, -3, -6, -6, -2, 1][i] : [3, -8, 2, 0][i], jaw = run ? 2 : [3, 12, 4, 0][i], K = run ? 1 : [0.95, 1.1, 1.06, 1][i];
  const out = [];
  const tw = run ? Math.sin(ph) * 8 : 0;
  out.push(poly([[56, 50], [52 + tw, 20], [62 + tw, 30], [68 + tw, 14], [74 + tw, 32], [72, 52]], A.fur, { sw: 3.5 }));
  out.push(both((m) => poly(m([[34, 66], [50, 66], [47, 98], [34, 98]]), A.dk2)));
  out.push(poly([[32, 58], [48, 48], [80, 48], [96, 58], [92, 86], [36, 86]], W.body, { sw: 4.5 }));
  out.push([[1, st[0]], [-1, st[1]]].map(([d, l]) => { const m = d > 0 ? (a) => a : flipX; return poly(m([[41, 74], [57, 74], [55, 104 - l], [43, 104 - l]]), W.body) + poly(m([[38, 102 - l], [58, 102 - l], [60, 112 - l], [36, 112 - l]]), A.dk2, { sw: 3.5 }) + poly(m([[39, 112 - l], [43, 104 - l], [47, 112 - l]]), A.fur, { sw: 1.8 }) + poly(m([[49, 112 - l], [53, 104 - l], [57, 112 - l]]), A.fur, { sw: 1.8 }); }).join(''));
  const hy = by + (run ? 2 : 4);
  out.push(poly([[64, 30], [50, 34], [30, 32], [36, 46], [20, 52], [33, 62], [24, 76], [40, 76], [44, 90], [56, 84], [64, 96], [72, 84], [84, 90], [88, 76], [104, 76], [95, 62], [108, 52], [92, 46], [98, 32], [78, 34]], A.fur, { sw: 4 }));
  out.push(g(`translate(64 ${62 + hy}) scale(${(W.head * K).toFixed(3)}) translate(-64 -62)`,
    both((m) => poly(m([[44, 46], [32, 12], [60, 38]]), W.armor) + poly(m([[46, 41], [39, 24], [54, 38]]), A.dk, { sw: 0 })),
    poly([[54, 78], [74, 78], [70, 88 + jaw], [58, 88 + jaw]], A.dk, { sw: 3.5 }), jaw > 2 ? both((m) => poly(m([[57, 80], [62, 80], [59, 87]]), A.neW, { sw: 1.5 })) : '',
    poly([[46, 42], [64, 34], [82, 42], [88, 58], [76, 72], [72, 82], [56, 82], [52, 72], [40, 58]], W.armor, { sw: 4.5 }),
    poly([[64, 34], [82, 42], [88, 58], [76, 72], [72, 82], [64, 82]], W.armorD, { sw: 0 }),
    poly([[57, 58], [71, 58], [74, 72], [71, 82], [57, 82], [54, 72]], A.fur, { sw: 3 }), poly([[58, 70], [70, 70], [64, 77]], INK, { sw: 0 }),
    poly([[60, 36], [68, 36], [66, 54], [62, 54]], A.ne, { sw: 2 }),
    both((m) => slit(s, m([[43, 52], [57, 59], [47, 62]]), 9))));
  return g(`translate(0 ${by})`, ...out);
}
function wolfBack(s, W, run, i) {
  const ph = (i / 6) * TAU;
  const st = run ? [Math.max(0, Math.sin(ph)) * 13, Math.max(0, Math.sin(ph + Math.PI * 0.8)) * 13] : [[0, 0], [14, 14], [4, 4], [0, 0]][i];
  const by = run ? [0, -3, -6, -6, -2, 1][i] : [3, -8, 0, 0][i];
  const out = [];
  out.push(both((m) => poly(m([[38, 62], [52, 62], [50, 94], [40, 94]]), A.dk2)));
  out.push(g(`translate(64 46) scale(${W.head}) translate(-64 -46)`, both((m) => poly(m([[46, 44], [36, 10], [60, 34]]), W.armor)), poly([[46, 38], [64, 30], [82, 38], [84, 54], [44, 54]], W.armor, { sw: 4.5 }), line(64, 34, 64, 50, A.ne, 3.5)));
  out.push(poly([[48, 40], [64, 46], [80, 40], [96, 44], [90, 54], [104, 62], [90, 70], [64, 78], [38, 70], [24, 62], [38, 54], [32, 44]], A.fur, { sw: 4 }));
  out.push(poly([[40, 62], [64, 70], [88, 62], [94, 84], [82, 98], [46, 98], [34, 84]], W.body, { sw: 4.5 }), poly([[64, 70], [88, 62], [94, 84], [82, 98], [64, 98]], W.bodyD, { sw: 0 }));
  if (W.plate) out.push(poly([[52, 68], [64, 62], [76, 68], [72, 84], [56, 84]], W.armorL, { sw: 3.5 }), claw(64, 75, 1.2));
  out.push([[1, st[0]], [-1, st[1]]].map(([d, l]) => { const m = d > 0 ? (a) => a : flipX; return poly(m([[36, 84], [54, 84], [52, 104 - l], [39, 104 - l]]), W.armor) + poly(m([[36, 102 - l], [54, 102 - l], [55, 112 - l], [34, 112 - l]]), A.dk2, { sw: 3.5 }); }).join(''));
  const tw = run ? Math.sin(ph) * 10 : [0, -6, 4, 0][i];
  out.push(poly([[58, 82], [70, 82], [76 + tw, 96], [70 + tw, 92], [66 + tw, 110], [58 + tw, 94], [52 + tw, 98]], A.fur, { sw: 3.5 }));
  return g(`translate(0 ${by})`, ...out);
}
/** Vệt cắn: 2 cung răng sáng khép lại (không máu, không vết thương). */
function snap(facing, i, k = 1) {
  if (i < 1 || i > 2) return '';
  const o = i === 1 ? 1 : 0.5, [x, y, r] = facing === 'side' ? [116, 60, 0] : facing === 'down' ? [64, 100, 90] : [64, 18, -90];
  const arc = (d) => path(d, 'none', { sw: 9, stroke: INK, op: o * 0.8 }) + path(d, 'none', { sw: 5, stroke: A.ne, op: o }) + path(d, 'none', { sw: 2, stroke: A.neW, op: o });
  const a = i === 1 ? 4 : 9;
  return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${arc(`M-16 ${-18 - a} Q8 ${-20 - a} 10 ${-3 - a * 0.4}`)}${arc(`M-16 ${18 + a} Q8 ${20 + a} 10 ${3 + a * 0.4}`)}</g>`;
}
const WOLF = { body: A.brown, bodyD: A.brownD, armor: A.main, armorD: A.shade, armorL: A.light, head: 1, plate: true };
const CUB = { body: A.light, bodyD: A.main, armor: A.light, armorD: A.main, armorL: A.light, head: 1.32, plate: false };
const canine = (W, k, rx) => (facing, run, i) =>
  wrap(k, rx, (s) => [(facing === 'side' ? wolfSide : facing === 'down' ? wolfFront : wolfBack)(s, W, run, i), run ? '' : snap(facing, i)].join(''), { sh: run ? [0.3, 0.26, 0.2, 0.2, 0.26, 0.3][i] : 0.28 });

// ───────────────────────── Sóc Giáp: thú nhỏ của Còi (đuôi cuộn lớn hơn thân)
function squirrel(s, facing, run, i) {
  const hop = run ? [0, -8, -16, -18, -10, -2][i] : [2, -10, -4, 0][i];
  const a = run ? [20, 45, 60, 40, 10, 0][i] : [0, 55, 30, 0][i], t = run ? [6, 0, -10, -6, 4, 10][i] : [0, -8, 0, 0][i];
  const out = [];
  if (facing === 'side') {
    out.push(g(`rotate(${t} 44 84)`, poly([[48, 92], [26, 90], [8, 72], [6, 44], [20, 22], [44, 18], [56, 32], [50, 46], [38, 40], [30, 50], [32, 64], [46, 74], [58, 78]], A.fur, { sw: 5 }), polyline([[40, 84], [22, 72], [17, 50], [28, 32], [44, 29]], A.main, 7), polyline([[40, 84], [22, 72], [17, 50], [28, 32], [44, 29]], A.ne, 2.6)));
    out.push(limb(56, 88, -a * 0.8 + 20, -a - 20, 12, 13, 15, A.dk2, { paw: 6, sw: 5 }), limb(80, 84, a - 12, a * 0.6, 9, 10, 10, A.dk2, { paw: 5, sw: 5 }));
    out.push(poly([[44, 88], [52, 70], [74, 62], [90, 72], [88, 88], [66, 98]], A.brown, { sw: 5 }), poly([[56, 72], [74, 62], [84, 72], [74, 84], [60, 84]], A.main, { sw: 4 }));
    out.push(limb(52, 90, -a * 0.8, -a - 30, 12, 13, 17, A.brown, { paw: 6, sw: 5 }), limb(84, 84, a, a * 0.7, 9, 10, 11, A.brown, { paw: 5, sw: 5 }));
    out.push(poly([[78, 50], [74, 26], [92, 42]], A.main, { sw: 5 }), poly([[74, 56], [84, 40], [102, 42], [118, 60], [110, 70], [90, 76], [76, 70]], A.main, { sw: 5 }), poly([[94, 62], [118, 61], [110, 70], [90, 76], [84, 70]], A.fur, { sw: 0 }), poly([[74, 56], [84, 40], [102, 42], [118, 60], [110, 70], [90, 76], [76, 70]], 'none', { sw: 5 }));
    out.push(slit(s, [[92, 52], [106, 56], [95, 61]], 10), poly([[104, 68], [112, 67], [108, 77]], A.neW, { sw: 2 }));
  } else {
    const up = facing === 'up';
    const tail = g(`rotate(${t * 0.6} 64 84)`, poly([[56, 92], [46, 70], [30, 54], [26, 32], [36, 12], [60, 2], [86, 8], [100, 26], [96, 42], [80, 46], [78, 34], [66, 28], [60, 40], [72, 62], [74, 92]], A.fur, { sw: 5 }), polyline([[66, 88], [56, 60], [46, 40], [52, 22], [70, 16], [86, 28]], A.main, 8), polyline([[66, 88], [56, 60], [46, 40], [52, 22], [70, 16], [86, 28]], A.ne, 3));
    const l = run ? [Math.max(0, sin(i * 60)) * 8, Math.max(0, sin(i * 60 + 180)) * 8] : [0, 0];
    const legs = [[1, l[0]], [-1, l[1]]].map(([d, h]) => poly((d > 0 ? (q) => q : flipX)([[40, 94], [56, 94], [58, 110 - h], [34, 110 - h]]), A.dk2, { sw: 5 })).join('');
    const body = poly([[42, 82], [52, 70], [76, 70], [86, 82], [82, 102], [46, 102]], A.brown, { sw: 5 });
    const hy = up ? 2 : 0;
    const head = both((m) => poly(m([[44, 54], [34, 28], [58, 44]]), A.main, { sw: 5 })) + poly(off([[42, 52], [64, 42], [86, 52], [88, 68], [64, 84], [40, 68]], 0, hy), A.main, { sw: 5 });
    if (up) out.push(legs, body, head, tail);
    else out.push(tail, legs, body, poly([[52, 82], [76, 82], [72, 98], [56, 98]], A.fur, { sw: 3 }), head, poly([[54, 68], [74, 68], [64, 80]], A.fur, { sw: 3 }), poly([[60, 69], [68, 69], [64, 74]], INK, { sw: 0 }), both((m) => slit(s, m([[44, 56], [59, 63], [48, 68]]), 10)));
  }
  return g(`translate(${facing === 'side' && !run ? [-3, 8, 5, 0][i] : 0} ${hop})`, ...out);
}

// ───────────────────────── Chim Sáng: ưng giáp bay, lông vũ góc cạnh
function bird(s, clip, i) {
  const fl = clip === 'idle' ? [78, 58, 22, -26, 8, 48][i] : clip === 'act' ? [84, 92, 74, 80][i] : [88, 60, 10, 50][i];
  const by = clip === 'idle' ? [3, 0, -4, -6, -3, 1][i] : [0, -4, 2, 0][i];
  const out = [];
  if (clip === 'act') { // đánh dấu: vòng sáng toả từ lõi ngực
    const r = [14, 26, 40, 52][i], o = [0.9, 0.9, 0.6, 0.3][i];
    out.push(circle(66, 62, r, 'none', { sw: 7, stroke: INK, op: o * 0.6 }), circle(66, 62, r, 'none', { sw: 4, stroke: A.ne, op: o }));
  }
  out.push(s.glow(66, 62, 34, A.ne, 0.4));
  // Cánh: 4 lông dài xếp quạt, gốc ở vai; xoay quanh vai theo nhịp vỗ.
  const wing = (x, y, rot, col, tip, k) => g(`translate(${x} ${y}) rotate(${rot}) scale(${k})`,
    poly([[8, 4], [-4, -4], [-58, -14], [-46, -4], [-54, 4], [-38, 7], [-42, 16], [-26, 15], [-26, 24], [-8, 16]], col, { sw: 4.5 }),
    poly([[-58, -14], [-46, -4], [-54, 4], [-38, 7], [-30, -8]], tip, { sw: 3 }), line(-4, 2, -30, -3, A.ne, 3));
  out.push(wing(74, 54, fl + 30, A.furD, A.shade, 0.96));
  // Đuôi
  out.push(poly([[40, 64], [12, 66], [22, 72], [10, 80], [26, 80], [24, 90], [48, 76]], A.main, { sw: 4.5 }), line(40, 70, 22, 76, A.ne, 3));
  // Thân + giáp ngực + đầu
  out.push(poly([[36, 66], [56, 52], [84, 46], [98, 56], [86, 74], [62, 82]], A.fur, { sw: 4.5 }), poly([[66, 56], [88, 52], [88, 68], [68, 78]], A.main, { sw: 3.5 }), claw(79, 64, 1.1));
  out.push(poly([[84, 44], [72, 28], [96, 36]], A.shade, { sw: 4 }), poly([[82, 46], [92, 34], [108, 38], [114, 48], [102, 58], [88, 58]], A.main, { sw: 4.5 }), poly([[106, 42], [126, 50], [114, 54], [112, 62], [102, 56]], A.ne, { sw: 3.5 }), slit(s, [[92, 43], [106, 47], [95, 50]], 9));
  // Móng
  out.push(polyline([[66, 80], [72, 90], [80, 88]], INK, 7), polyline([[66, 80], [72, 90], [80, 88]], A.ne, 3));
  out.push(wing(62, 57, fl, A.fur, A.main, 1.12));
  return g(`translate(0 ${by - 14})`, ...out);
}

// ───────────────────────── Gấu: đứng chắn, hai tay kéo quái lại
function bear(s, clip, i) {
  const br = clip === 'idle' ? [0, 0.8, 1.6, 2, 1.4, 0.6][i] : 0;
  // act (lặp): giơ vuốt → ghì vào ngực; vòng kéo co dần vào chân gấu. Tư thế tay giơ: [khuỷu, bàn tay, góc vuốt (0 = chĩa lên)].
  const UP = [[[12, 62], [14, 37], -10], [[11, 58], [18, 25], 0], [[12, 64], [18, 44], 25], [[17, 77], [41, 64], 78], [[20, 79], [49, 72], 98], [[14, 71], [27, 56], 40]];
  const hold = clip === 'act' ? UP[i] : clip === 'spawn' && (i === 1 || i === 2) ? UP[i === 1 ? 1 : 2] : null;
  const P = [22 + br * 2, 10 + br * 2];
  const roar = clip === 'act' ? [5, 7, 6, 3, 1, 3][i] : clip === 'spawn' ? [0, 8, 7, 3, 0][i] : 0;
  const out = [];
  if (clip === 'act') for (const j of [0, 1]) { const q = ((i / 6 + j / 2) % 1), rx = 64 - q * 40; out.push(ellipse(64, 104, rx, rx * 0.26, 'none', { sw: 4, stroke: A.ne, op: +(0.25 + q * 0.6).toFixed(2) })); }
  out.push(both((m) => poly(m([[34, 82], [60, 82], [59, 104], [34, 104]]), A.brownD) + poly(m([[28, 101], [60, 101], [60, 112], [26, 112]]), A.main) + [30, 39, 48].map((x) => poly(m([[x, 112], [x + 3.5, 104], [x + 7, 112]]), A.fur, { sw: 1.6 })).join('')));
  out.push(poly([[30, 44], [98, 44], [106, 70], [98, 94], [30, 94], [22, 70]], A.brown, { sw: 4 }), poly([[64, 44], [98, 44], [106, 70], [98, 94], [64, 94]], A.brownD, { sw: 0 }));
  out.push(poly([[42, 50], [86, 50], [90, 72], [64, 90], [38, 72]], A.main, { sw: 3.5 }), poly([[64, 50], [86, 50], [90, 72], [64, 90]], A.shade, { sw: 0 }), poly(ngon(64, 68, 12.5, 6), A.dk, { sw: 3 }), s.glow(64, 68, 16, A.ne, 0.55), claw(64, 69, 1.5), poly([[30, 86], [98, 86], [98, 94], [30, 94]], A.dk, { sw: 3 }));
  // Tay hai bên
  if (!hold) out.push(both((m, d) => limb(m([[30, 54]])[0][0], 54, -P[0] * d, -P[1] * d, 19, 18, 23, A.brown, { paw: 10, lower: A.main, pawC: A.dk2, dir: -d, pawA: 0, sw: 4 })));
  out.push(both((m) => poly(m([[12, 34], [20, 22], [30, 31], [44, 32], [46, 50], [30, 60], [10, 56]]), A.light, { sw: 4 }) + poly(m([[14, 50], [44, 45], [45, 50], [30, 60], [10, 56]]), A.main, { sw: 0 }) + line(m([[17, 42]])[0][0], 42, m([[40, 38]])[0][0], 38, A.neW, 2.4)));
  // Đầu: mũ giáp gấu, tai lục giác, mõm kem
  const hy = -br * 0.5 - roar * 0.3;
  out.push(g(`translate(0 ${hy.toFixed(2)})`,
    both((m) => poly(ngon(m([[41, 14]])[0][0], 14, 10, 6), A.main, { sw: 4 }) + poly(ngon(m([[41, 14]])[0][0], 14, 4.5, 6), A.dk, { sw: 0 })),
    poly([[56, 42], [72, 42], [74, 50 + roar], [54, 50 + roar]], A.dk, { sw: 3 }), roar > 2 ? both((m) => poly(m([[56, 43], [61, 43], [58, 50]]), A.neW, { sw: 1.4 })) : '',
    poly([[46, 10], [82, 10], [92, 24], [88, 40], [76, 48], [52, 48], [40, 40], [36, 24]], A.brown, { sw: 4 }),
    poly([[46, 10], [82, 10], [92, 24], [84, 28], [70, 24], [64, 32], [58, 24], [44, 28], [36, 24]], A.main, { sw: 3.5 }),
    poly([[52, 32], [76, 32], [80, 42], [74, 48], [54, 48], [48, 42]], A.fur, { sw: 3 }), poly([[58, 32], [70, 32], [64, 39]], INK, { sw: 0 }),
    poly([[60, 8], [68, 8], [66, 22], [62, 22]], A.ne, { sw: 2 }),
    both((m) => slit(s, m([[42, 27], [56, 32], [46, 35]]), 9))));
  if (hold) { // tay giơ nằm trên cùng để đọc rõ bộ vuốt
    const [[ex, ey], [hx, hy2], rot] = hold;
    const armL = polyline([[27, 52], [ex, ey]], INK, 25) + polyline([[27, 52], [ex, ey]], A.brown, 17) + polyline([[ex, ey], [hx, hy2]], INK, 24) + polyline([[ex, ey], [hx, hy2]], A.main, 16) +
      g(`translate(${hx} ${hy2}) rotate(${rot})`, [-9, 0, 9].map((x) => poly([[x - 4.5, -6], [x + x * 0.25, -22 + Math.abs(x) * 0.35], [x + 4.5, -6]], A.fur, { sw: 3 })).join(''), poly([[-13, -8], [13, -8], [12, 7], [6, 11], [-6, 11], [-12, 7]], A.dk2, { sw: 4 }), line(-7, 1, 7, 1, A.ne, 3));
    out.push(armL, `<g transform="translate(128 0) scale(-1 1)">${armL}</g>`);
  }
  return out.join('');
}

// ───────────────────────── Hổ giáp: thú lớn nhất nhóm chạy, vằn đậm + nanh kiếm
function tiger(s, clip, i) {
  const b = clip === 'idle' ? [0, 0.6, 1.2, 1.6, 1, 0.4][i] : 0;
  const act = clip === 'act';
  const fr = act ? [[40, 110], [95, 120], [58, 34], [42, 18], [20, 0], [6, 0]][i] : clip === 'spawn' ? [[6, 0], [70, 110], [50, 50], [20, 5], [6, 0]][i] : [6, 0];
  const pitch = act ? [-3, -8, 3, 3, 1, 0][i] : clip === 'spawn' ? [0, -9, 2, 1, 0][i] : 0;
  const dx = act ? [2, 6, 4, 3, 2, 0][i] : clip === 'spawn' && i === 1 ? 5 : 0, jaw = act ? [10, 24, 26, 12, 4, 0][i] : clip === 'spawn' ? [0, 24, 18, 6, 0][i] : 0;
  const tail = clip === 'idle' ? [0, 4, 8, 10, 7, 3][i] : act ? [10, 18, 12, 8, 4, 0][i] : clip === 'spawn' && i === 1 ? 14 : 0;
  const out = [];
  out.push(g(`rotate(${tail} 24 66)`, polyline([[28, 68], [13, 64], [7, 46], [14, 28], [9, 16]], INK, 15), polyline([[28, 68], [13, 64], [7, 46], [14, 28], [9, 16]], A.tiger, 8), polyline([[9, 55], [7, 46], [10, 38]], INK, 8), polyline([[13, 28], [9, 16]], A.dk, 8)));
  const fl = { paw: 8, lower: A.tigerD, sw: 4, pawC: A.dk2 };
  out.push(limb(44, 80, -4, -12, 15, 14, 18, A.tigerD, fl), limb(88, 80, 14, 2, 14, 14, 16, A.tigerD, fl));
  const body = [[20, 66], [34, 50], [60, 54], [84, 46], [98, 58], [98, 80], [82, 92], [56, 84], [30, 88]];
  const up = [];
  up.push(poly(body, A.tiger, { sw: 4.5 }), poly([[28, 80], [56, 76], [82, 84], [97, 78], [82, 92], [56, 84], [30, 88]], A.fur, { sw: 0 }));
  for (const [x, y] of [[38, 51], [49, 52.5], [60, 54]]) up.push(poly([[x - 3.5, y], [x + 4, y], [x + 1, y + 23]], A.dk, { sw: 0 }));
  up.push(poly(body, 'none', { sw: 4.5 }));
  out.push(up.join(''));
  out.push(limb(34, 76, 14, -14, 20, 15, 25, A.tiger, { paw: 9, lower: A.main }), poly([[24, 70], [37, 73], [23, 78]], A.dk, { sw: 0 }), poly([[25, 82], [39, 82], [28, 88]], A.dk, { sw: 0 }));
  // Giáp vai
  const sho = poly([[68, 52], [76, 34], [84, 44], [98, 46], [100, 66], [84, 78], [68, 70]], A.light, { sw: 4 }) + poly([[68, 62], [100, 58], [100, 66], [84, 78], [68, 70]], A.main, { sw: 0 }) + claw(85, 61, 1.6);
  const leg = limb(86, 74, fr[0], fr[1], 18, 18, 20, A.tiger, { paw: 9.5, lower: A.main, pawA: fr[1] > 80 ? -50 : 0 });
  out.push(leg, sho);
  // Đầu lớn, má nhọn, nanh kiếm
  out.push(g(`translate(0 ${b})`,
    poly([[88, 30], [86, 12], [100, 24]], A.tiger, { sw: 4 }),
    g(`rotate(${jaw} 98 56)`, poly([[98, 54], [116, 56], [112, 66], [100, 66]], A.dk, { sw: 3.5 })),
    poly([[80, 62], [84, 50], [76, 46], [84, 36], [90, 26], [106, 24], [116, 36], [125, 46], [123, 57], [108, 60], [98, 68]], A.tiger, { sw: 4.5 }),
    poly([[80, 62], [84, 50], [96, 52], [106, 48], [125, 48], [123, 57], [108, 60], [98, 68]], A.fur, { sw: 0 }),
    poly([[90, 26], [106, 24], [116, 36], [125, 46], [110, 42], [98, 34]], A.main, { sw: 3 }),
    poly([[84, 38], [95, 41], [83, 45]], A.dk, { sw: 0 }), poly([[84, 53], [94, 53], [82, 59]], A.dk, { sw: 0 }), poly([[120, 44], [126, 46], [123, 51]], INK, { sw: 0 }),
    poly([[80, 62], [84, 50], [76, 46], [84, 36], [90, 26], [106, 24], [116, 36], [125, 46], [123, 57], [108, 60], [98, 68]], 'none', { sw: 4.5 }),
    poly([[111, 57], [119, 57], [113, 73]], A.neW, { sw: 2.4 }), slit(s, [[99, 41], [113, 45], [101, 49]], 10)));
  if (act && (i === 2 || i === 3)) for (const k of [0, 9, 18]) { const d = `M${92 + k * 0.5} ${58 + k} Q${124} ${64 + k} ${104 + k * 0.4} ${92 + k * 0.7}`, o = i === 2 ? 1 : 0.45; out.push(path(d, 'none', { sw: 7.5, stroke: INK, op: o * 0.75 }), path(d, 'none', { sw: 4.2, stroke: A.ne, op: o }), path(d, 'none', { sw: 1.6, stroke: '#FFFFFF', op: o })); }
  return g(`translate(${dx} 0) rotate(${pitch} 34 ${GROUND})`, ...out);
}

/** Mảng lá góc cạnh. */
const foliage = (pts2, c, cD, sw = 4) => poly(pts2, c, { sw }) + poly(pts2.slice(Math.floor(pts2.length / 2)), cD, { sw: 0 }) + poly(pts2, 'none', { sw });

// ───────────────────────── Thú Cây: gốc cây biết đi, tay cành, trói bằng rễ
function treant(s, clip, i) {
  const sw = clip === 'idle' ? [0, 1, 2, 2.4, 1.6, 0.6][i] : 0;
  const arm = clip === 'act' ? [[120, 150], [60, 40], [38, 10], [46, 30]][i] : clip === 'spawn' ? [[40, 30], [118, 165], [56, 44], [54, 46], [50, 40]][i] : [50 + sw * 3, 40 + sw * 4];
  const out = [];
  if (clip === 'act') { // rễ bung quanh chân = nhịp trói
    const r = [0, 0.6, 1, 0.8][i];
    if (r) out.push(both((m) => [[[40, 108], [22, 102], [14, 110], [4, 100]], [[46, 110], [32, 118], [20, 117], [10, 121]]].map((v) => { const p = m(v.map(([x, y]) => [64 + (x - 64) * (0.5 + r * 0.5), y])); return polyline(p, INK, 9) + polyline(p, A.leaf, 4.6); }).join('')));
  }
  // Rễ chân
  out.push(both((m) => poly(m([[46, 84], [62, 84], [60, 112], [48, 106], [42, 112], [38, 104], [26, 112], [36, 96]]), A.woodD)));
  // Cành vai sau lưng + tán lá dựng ngược (bờm)
  const lx = sw * 0.8;
  out.push(foliage([[64 + lx, 2], [52 + lx, 16], [38 + lx, 10], [40, 26], [24, 26], [34, 42], [94, 42], [104, 26], [88, 26], [90 + lx, 10], [76 + lx, 16]].map(([x, y]) => [x, y]), A.leaf, A.leafD));
  out.push(polyline([[46, 32], [42, 20]], A.leafL, 3), polyline([[64, 30], [64 + lx, 12]], A.leafL, 3), polyline([[82, 32], [86, 20]], A.leafL, 3));
  const body = [[38, 38], [64, 32], [90, 38], [96, 62], [86, 92], [42, 92], [32, 62]];
  out.push(poly(body, A.wood, { sw: 4.5 }), poly([[64, 32], [90, 38], [96, 62], [86, 92], [64, 92]], A.woodD, { sw: 0 }), poly(body, 'none', { sw: 4.5 }));
  out.push(polyline([[44, 74], [48, 88]], INK, 2.4), polyline([[83, 72], [80, 88]], INK, 2.4));
  // Giáp đồng ôm thân + lõi dấu chân
  out.push(poly([[40, 70], [88, 70], [84, 86], [64, 94], [44, 86]], A.main, { sw: 3.5 }), s.glow(64, 80, 13, A.ne, 0.5), claw(64, 81, 1.35));
  // Mặt: trán gỗ nhô + mắt khe + miệng răng cưa
  out.push(poly([[38, 42], [64, 52], [90, 42], [88, 52], [64, 60], [40, 52]], A.shade, { sw: 3 }), both((m) => slit(s, m([[43, 53], [58, 59], [48, 64]]), 10)), polyline([[52, 67], [58, 64], [64, 67], [70, 64], [76, 67]], INK, 3));
  // Tay cành + nắm lá
  out.push(both((m, d) => { const x = m([[34, 54]])[0][0]; const a1 = -arm[0] * d, a2 = -arm[1] * d; const kx = x + sin(a1) * 20, ky = 54 + cos(a1) * 20, ex = kx + sin(a2) * 20, ey = ky + cos(a2) * 20;
    return polyline([[x, 54], [kx, ky], [ex, ey]], INK, 17) + polyline([[x, 54], [kx, ky], [ex, ey]], A.wood, 9) + poly(ngon(ex, ey, 12, 5, a2 * -1 + 90), A.leaf, { sw: 4 }) + poly(ngon(ex, ey, 5, 5, a2 * -1 + 90), A.leafL, { sw: 0 }) + poly(off([[-11, 6], [-9, -9], [6, -10], [10, 4]], x - 1 * d, 50), A.light, { sw: 3.5 }); }));
  return out.join('');
}

// ───────────────────────── Cây Sinh Mệnh: thân cao, tán rộng ba tầng, lõi sáng
function lifetree(s, clip, i) {
  const q = clip === 'idle' ? [0, 1, 2, 2.4, 1.6, 0.6][i] : 0, pulse = clip === 'act' ? [0.4, 1, 0.7, 0.3][i] : clip === 'spawn' ? [1, 0.9, 0.6, 0.4, 0.2][i] : 0.2 + q * 0.08;
  const out = [];
  if (clip === 'act') { const rx = [22, 38, 52, 61][i], o = [1, 0.9, 0.6, 0.3][i]; out.push(ellipse(64, 108, rx, rx * 0.24, 'none', { sw: 6, stroke: INK, op: o * 0.6 }), ellipse(64, 108, rx, rx * 0.24, 'none', { sw: 3.4, stroke: A.leafL, op: o })); }
  // Rễ + thân xoắn
  out.push(both((m) => poly(m([[54, 84], [64, 84], [64, 108], [52, 104], [44, 112], [40, 105], [24, 112], [38, 98]]), A.woodD)));
  const trunk = [[54, 46], [74, 46], [76, 70], [82, 96], [72, 104], [56, 104], [46, 96], [52, 70]];
  out.push(poly(trunk, A.wood, { sw: 4.5 }), poly([[64, 46], [74, 46], [76, 70], [82, 96], [72, 104], [64, 104]], A.woodD, { sw: 0 }), poly(trunk, 'none', { sw: 4.5 }));
  // Tán: 2 tầng dưới + tầng trên, mép răng nhọn
  const tier = (cy, w, h, c, cD, d) => foliage([[64 - w, cy + h * 0.35], [64 - w * 0.86, cy - h * 0.25], [64 - w * 0.5, cy - h * 0.42], [64 + d, cy - h], [64 + w * 0.5, cy - h * 0.42], [64 + w * 0.86, cy - h * 0.25], [64 + w, cy + h * 0.35], [64 + w * 0.7, cy + h * 0.25], [64 + w * 0.48, cy + h * 0.62], [64 + w * 0.22, cy + h * 0.3], [64, cy + h * 0.7], [64 - w * 0.22, cy + h * 0.3], [64 - w * 0.48, cy + h * 0.62], [64 - w * 0.7, cy + h * 0.25]], c, cD, 4.5);
  out.push(tier(50, 59, 26, A.leafD, '#17523A', 0), tier(35, 46, 24, A.leaf, A.leafD, q * 0.5), tier(20, 30, 18, A.leafL, A.leaf, q));
  // Quả sáng hổ phách
  for (const [x, y, r] of [[22, 54, 5], [106, 54, 5], [44, 42, 4.4], [86, 41, 4.4], [64, 24, 4.8]]) out.push(s.glow(x, y + q * 0.3, r * (2.2 + pulse), A.ne, 0.55 + pulse * 0.3), poly(ngon(x, y + q * 0.3, r, 6), A.ne, { sw: 2.6 }));
  // Giáp đồng + lõi lục giác ở thân
  out.push(poly([[48, 72], [80, 72], [84, 86], [64, 98], [44, 86]], A.main, { sw: 3.5 }), poly([[64, 72], [80, 72], [84, 86], [64, 98]], A.shade, { sw: 0 }), s.glow(64, 82, 16 + pulse * 10, A.ne, 0.5 + pulse * 0.3), poly(ngon(64, 82, 10, 6), A.dk, { sw: 2.6 }), claw(64, 83, 1.25));
  return out.join('');
}

// ───────────────────────── Tan: dấu chân sáng (không còn thân thú)
function vanish(kind, i) {
  const s = new Svg(128);
  const big = kind !== 'vanish_small', o = [1, 0.85, 0.55, 0.25][i], up = [0, 5, 11, 18][i];
  const spots = big ? [[40, 100, -14, 2], [86, 102, 12, 2], [62, 76, -4, 2.4], [32, 62, -20, 1.4], [96, 64, 18, 1.4]] : [[52, 104, -12, 1.25], [74, 100, 14, 1.25], [62, 84, 0, 1.5]];
  s.add(s.glow(64, big ? 84 : 94, (big ? 56 : 30) * (1 + i * 0.05), A.ne, 0.5 * o));
  spots.forEach(([x, y, r, k], j) => {
    const yy = y - up * (1 + (j % 3) * 0.35), kk = k * [0.8, 1.1, 1, 0.85][i];
    if (kind === 'vanish_tree' && j % 2) s.add(g(`translate(${x} ${yy}) rotate(${r * 3 + i * 20}) scale(${kk})`, poly([[0, -9], [5, -2], [4, 5], [0, 9], [-4, 5], [-5, -2]], A.leafL, { sw: 1.6, op: o }), line(0, -6, 0, 7, A.leafD, 1.4, { op: o })));
    else s.add(claw(x, yy, kk, i ? A.ne : A.neW, { rot: r, op: o, sw: 1.5 }));
  });
  for (let j = 0; j < (big ? 8 : 5); j++) { const a = j * 2.4, R = (big ? 26 : 13) + i * (big ? 7 : 4); s.add(poly(ngon(64 + Math.cos(a) * R, (big ? 80 : 92) + Math.sin(a) * R * 0.6 - up, (big ? 3 : 2.2) * (1 - i * 0.18), 4), j % 2 ? A.neW : A.ne, { sw: 1, op: o })); }
  return String(s);
}

/** Khung hiện hình: khung 0 = bóng sáng hổ phách đủ cỡ (tác dụng chạy từ tick đầu nên hình phải có ngay). */
const SPAWN_K = [0.94, 1.03, 1.02, 1, 1];
function spawnFx(s, i, rx, top) {
  const o = [1, 0.8, 0.5, 0.25, 0][i];
  if (!o) return ['', ''];
  const r = rx * (0.7 + i * 0.12);
  return [s.glow(64, GROUND - top * 0.45, rx * 1.25, A.ne, 0.75 * o, top * 0.62) + ellipse(64, GROUND - 2, r, r * 0.24, 'none', { sw: 4, stroke: A.ne, op: o }), i < 3 ? [[-0.8, 0.5], [0.85, 0.42], [-0.5, 0.95], [0.55, 0.9]].map(([x, y]) => poly(ngon(64 + x * rx, GROUND - y * top - i * 4, 3.4 - i * 0.6, 4), A.neW, { sw: 1.4 })).join('') : ''];
}
const still = (draw, k, rx, top) => (clip, i) =>
  wrap(1, rx, (s) => {
    const K = k * (clip === 'spawn' ? SPAWN_K[i] : 1);
    const [back, front] = clip === 'spawn' ? spawnFx(s, i, rx * 1.05, top) : ['', ''];
    return back + g(`translate(${64 - 64 * K} ${GROUND - GROUND * K}) scale(${K})`, draw(s, clip, i)) + front;
  });

const wolf = canine(WOLF, 0.455, 22), cub = canine(CUB, 0.36, 16);
const sq = (f, run, i) => wrap(0.4, 15, (s) => squirrel(s, f, run, i) + (run ? '' : snap(f, i, 0.9)), { sh: run ? [0.3, 0.24, 0.18, 0.18, 0.24, 0.3][i] : 0.28 });
const birdF = (clip, i) => wrap(0.47, 12, (s) => g(`translate(0 12)`, bird(s, clip, i)) + (clip === 'spawn' && i < 3 ? s.glow(66, 60, 58, A.ne, [0.9, 0.6, 0.3][i]) : ''), { sh: 0.22 });
const bearF = still(bear, 0.9, 38, 98), treantF = still(treant, 0.84, 36, 92), tigerF = still(tiger, 0.86, 42, 86), treeF = still(lifetree, 0.95, 44, 108);

const ALL3 = ['down', 'side', 'up'];
const CLIPS = {};
const DRAW = {};
for (const [n, f] of [['wolf', wolf], ['cub', cub], ['squirrel', sq]]) {
  CLIPS[`${n}_run`] = { fps: 14, loop: true, facings: ALL3, frames: 6, events: { 0: 'step' } };
  DRAW[`${n}_run`] = (fc, i) => f(fc, true, i);
  CLIPS[`${n}_bite`] = { fps: 16, loop: false, facings: ALL3, frames: 4, events: { 1: 'hit' } };
  DRAW[`${n}_bite`] = (fc, i) => f(fc, false, i);
}
for (const [n, f, fc, spawnN, actN, actLoop, ev] of [['bird', birdF, 'side', 4, 4, false], ['bear', bearF, 'down', 5, 6, true], ['treant', treantF, 'down', 5, 4, false, { 2: 'hit' }], ['tiger', tigerF, 'side', 5, 6, false, { 2: 'hit' }], ['lifetree', treeF, 'down', 5, 4, false]]) {
  CLIPS[`${n}_spawn`] = { fps: 16, loop: false, facings: [fc], frames: spawnN };
  CLIPS[`${n}_idle`] = { fps: n === 'bird' ? 12 : 7, loop: true, facings: [fc], frames: 6 };
  CLIPS[`${n}_act`] = { fps: 12, loop: actLoop, facings: [fc], frames: actN, ...(ev && { events: ev }) };
  for (const c of ['spawn', 'idle', 'act']) DRAW[`${n}_${c}`] = (_, i) => f(c, i);
}
for (const v of ['vanish_small', 'vanish_large', 'vanish_tree']) {
  CLIPS[v] = { fps: 14, loop: false, facings: ['down'], frames: 4 };
  DRAW[v] = (_, i) => vanish(v, i);
}

cleanDir(`sprites/${ATLAS}`);
let n = 0;
for (const [c, v] of Object.entries(CLIPS)) for (const fc of v.facings) for (let i = 0; i < v.frames; i++) { writeArt(`sprites/${ATLAS}/${c}_${fc}/${nn(i)}.svg`, DRAW[c](fc, i)); n++; }
writeArt(`spec/${ATLAS}.json`, JSON.stringify({ atlas: ATLAS, bundle: 'core', clips: CLIPS }, null, 2) + '\n');
console.log(`✓ ${ATLAS}: ${Object.keys(CLIPS).length} clip, ${n} khung`);
