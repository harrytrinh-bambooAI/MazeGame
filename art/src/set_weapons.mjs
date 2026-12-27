// Icon VŨ KHÍ + KHIÊN của 8 bộ (SET-TIER-COLOR v1.02, mẫu tay K-251227-202b) → khung `set_<setId>_<loại>` trong icons_items.
// K-251227-211 (Dom, đợt 2). Mỗi bộ giữ "ngôn ngữ hình" của đợt 1 (set_class.mjs / set_regions.mjs), không chỉ đổi màu:
//   dawn_guard     — lưỡi VUÔNG vát, chùm TIA NẮNG, mặt trời mọc
//   wind_traveler  — dáng thon, LƯỠI VÂY vuốt ngược, vệt gió
//   starlight      — chóp NHỌN, sao 4 cánh, vòng quỹ đạo
//   forest_moss    — gỗ/vỏ cây + búi rêu, lá
//   mine_crystal   — thép mỏ + gai pha lê, mũi khoan
//   swamp_mist     — ống lọc, lỗ thông hơi, bọt hồng
//   citadel_gear   — đồng đỏ, răng cưa/bánh răng, đinh tán
//   castle_sunmoon — bạc trắng viền vàng, đĩa nhật nguyệt, trăng khuyết
// Gọi từ icons_items.mjs: addSetWeaponIcons(put, icon, { cel, symbol }).
import { C, poly, path, line, polyline, circle, ellipse, rect, g, ngon, star } from './lib.mjs';
import { REGION_SETS } from './set_regions.mjs';

// Bảng màu 3 bộ nghề — cùng giá trị CLASS_SETS của set_class.mjs (K-188).
const CLASS_P = {
  dawn_guard: { m: '#F2A33A', d: '#B8620E', hi: '#FFE3A0', dk: '#2A1A12', e: C.gold, e2: '#FF5A2A' },
  wind_traveler: { m: '#23A58A', d: '#146A5A', hi: '#A8F5DC', dk: '#0F2A24', e: C.lime, e2: C.orange },
  starlight: { m: '#6A3DE8', d: '#4E2BB8', hi: '#B9A4FF', dk: '#1A1240', e: C.gold, e2: '#8FE8FF' },
};
const rad = (a) => (a * Math.PI) / 180;
const dir = (a) => [Math.cos(rad(a)), Math.sin(rad(a))];

/** Chùm tia nhọn tỏa từ (x,y) trong dải góc [a0..a1]. */
function rays(x, y, n, a0, a1, rIn, rOut, w, fill, sw = 2) {
  let o = '';
  for (let k = 0; k < n; k++) {
    const [c, s] = dir(a0 + (n === 1 ? 0 : (k / (n - 1)) * (a1 - a0)));
    const ro = rOut * (k % 2 && n > 3 ? 0.8 : 1);
    o += poly([[x + c * rIn - s * w, y + s * rIn + c * w], [x + c * ro, y + s * ro], [x + c * rIn + s * w, y + s * rIn - c * w]], fill, { sw });
  }
  return o;
}
/** Lưỡi vây cong: gốc (x,y), hướng (dx,dy). */
function fin(x, y, dx, dy, w, fill, hi) {
  const L = Math.hypot(dx, dy) || 1, ox = (-dy / L) * w, oy = (dx / L) * w;
  return path(`M${x - ox} ${y - oy} Q${x + dx * 0.45 - ox * 1.6} ${y + dy * 0.45 - oy * 1.6} ${x + dx} ${y + dy} Q${x + dx * 0.55 + ox * 0.4} ${y + dy * 0.55 + oy * 0.4} ${x + ox} ${y + oy}Z`, fill, { sw: 2.2 }) +
    (hi ? line(x - ox * 0.4, y - oy * 0.4, x + dx * 0.7 - ox * 0.6, y + dy * 0.7 - oy * 0.6, hi, 1.3) : '');
}
const leaf = (x, y, a, r, fill) => {
  const [c, s] = dir(a), ex = x + c * r, ey = y + s * r, px = -s * r * 0.45, py = c * r * 0.45;
  return path(`M${x} ${y} Q${x + c * r * 0.5 + px} ${y + s * r * 0.5 + py} ${ex} ${ey} Q${x + c * r * 0.5 - px} ${y + s * r * 0.5 - py} ${x} ${y}Z`, fill, { sw: 1.8 });
};
const spike = (x, y, a, r, fill) => {
  const [c, s] = dir(a);
  return poly([[x + c * r, y + s * r], [x - s * r * 0.32, y + c * r * 0.32], [x + s * r * 0.32, y - c * r * 0.32]], fill, { sw: 1.8 }) + line(x, y, x + c * r * 0.7, y + s * r * 0.7, '#F0FDFF', 1.1);
};
const gearPts = (x, y, r, n = 8) => {
  const pts = [];
  for (let k = 0; k < n * 4; k++) { const a = (k / (n * 4)) * Math.PI * 2; pts.push([x + Math.cos(a) * (k % 4 < 2 ? r : r * 0.78), y + Math.sin(a) * (k % 4 < 2 ? r : r * 0.78)]); }
  return pts;
};
const crescent = (x, y, r, fill) => path(`M${x} ${y - r} A${r} ${r} 0 0 0 ${x} ${y + r} A${r * 0.55} ${r} 0 0 1 ${x} ${y - r}Z`, fill, { sw: 2 });

/** Ký hiệu bộ (vẽ trên lõi tối). */
function sym(id, P, x, y, r, h) {
  if (id === 'dawn_guard') {
    return rays(x, y, 5, -162, -18, r * 0.95, r * 1.7, r * 0.22, P.e, 1.4) + path(`M${x - r * 0.8} ${y} A${r * 0.8} ${r * 0.8} 0 0 1 ${x + r * 0.8} ${y}Z`, P.e, { sw: 1.8 }) +
      line(x - r * 1.3, y + 0.5, x + r * 1.3, y + 0.5, C.ink, 2.6) + line(x - r * 1.05, y + 0.5, x + r * 1.05, y + 0.5, P.e2, 1.3);
  }
  if (id === 'wind_traveler') {
    return path(`M${x - r} ${y - r * 0.55} Q${x} ${y - r * 0.9} ${x + r * 0.9} ${y - r * 0.1}`, 'none', { sw: 2.4, stroke: P.e }) +
      path(`M${x - r} ${y + r * 0.35} Q${x - r * 0.1} ${y} ${x + r * 0.5} ${y + r * 0.6}`, 'none', { sw: 2.2, stroke: P.e }) +
      poly([[x + r * 0.3, y - r * 0.7], [x + r * 1.15, y - r * 0.05], [x + r * 0.25, y + r * 0.35]], P.e2, { sw: 1.4 });
  }
  if (id === 'starlight') return poly(star(x, y, r * 1.15, r * 0.38, 4), P.e, { sw: 1.6 }) + circle(x, y, r * 0.22, '#FFF6C8');
  return h.symbol(null, REGION_SETS[id].sym, x, y, r, P.e);
}
/** Lõi huy hiệu tối + ký hiệu bộ. */
function core(s, id, P, x, y, r, h) {
  s.add(s.glow(x, y, r * 2, P.e, 0.5), poly(ngon(x, y, r, 6, -90), P.dk, { sw: 2.5 }));
  s.add(sym(id, P, x, id === 'dawn_guard' ? y + r * 0.3 : y, r * 0.62, h));
}
/** Trang trí đặc trưng bộ ở điểm (x,y), hướng ra ngoài a (độ), cỡ r. */
function crest(id, P, x, y, a, r) {
  const [c, s] = dir(a);
  switch (id) {
    case 'dawn_guard': return rays(x, y, 3, a - 38, a + 38, r * 0.25, r, r * 0.22, P.e);
    case 'wind_traveler': return fin(x, y, c * r - s * r * 0.5, s * r + c * r * 0.5, r * 0.22, P.hi, C.white) + fin(x, y, c * r * 0.7 - s * r * 0.75, s * r * 0.7 + c * r * 0.75, r * 0.16, P.m);
    case 'starlight': return ellipse(x, y, r * 0.95, r * 0.38, 'none', { sw: 1.6, stroke: P.e2, dash: '3 2' }) + poly(star(x + c * r * 0.35, y + s * r * 0.35, r * 0.6, r * 0.2, 4), P.e, { sw: 1.4 });
    case 'forest_moss': return leaf(x, y, a - 32, r, P.e) + leaf(x, y, a + 32, r * 0.85, P.m) + circle(x, y, r * 0.22, P.e2, { sw: 1.2 });
    case 'mine_crystal': return spike(x, y, a - 30, r * 0.75, P.e2) + spike(x, y, a + 30, r * 0.75, P.e2) + spike(x, y, a, r, P.e);
    case 'swamp_mist': return circle(x + c * r * 0.3, y + s * r * 0.3, r * 0.32, P.e, { sw: 1.4 }) + circle(x + c * r * 0.75 - s * r * 0.3, y + s * r * 0.75 + c * r * 0.3, r * 0.22, P.e2, { sw: 1.2 }) + circle(x + c * r * 0.9 + s * r * 0.25, y + s * r * 0.9 - c * r * 0.25, r * 0.16, P.e, { sw: 1 });
    case 'citadel_gear': return poly(gearPts(x + c * r * 0.35, y + s * r * 0.35, r * 0.55, 6), P.hi, { sw: 1.6 }) + circle(x + c * r * 0.35, y + s * r * 0.35, r * 0.2, P.e);
    case 'castle_sunmoon': return crescent(x + c * r * 0.4, y + s * r * 0.4, r * 0.5, P.e) + poly(star(x + c * r * 0.9 - s * r * 0.3, y + s * r * 0.9 + c * r * 0.3, r * 0.3, r * 0.11, 4), P.e2, { sw: 1 });
  }
  return '';
}

// ---------------------------------------------------------------- hình riêng theo bộ
// Lưỡi kiếm (dựng đứng, mũi y=0, chân y=40, tâm x=32).
const BLADE = {
  dawn_guard: [[25, 5], [39, 0], [39, 40], [25, 40]],
  wind_traveler: [[29, 0], [37, 12], [36, 40], [28, 40], [26, 9]],
  starlight: [[32, -2], [36, 12], [36, 40], [28, 40], [28, 12]],
  forest_moss: [[32, 0], [40, 14], [37, 40], [27, 40], [24, 14]],
  mine_crystal: [[32, -1], [39, 9], [36, 21], [39, 30], [38, 40], [26, 40], [25, 30], [28, 21], [25, 9]],
  swamp_mist: [[32, 0], [38, 7], [38, 40], [26, 40], [26, 7]],
  citadel_gear: [[32, 0], [38, 6], [41, 12], [38, 17], [41, 23], [38, 28], [41, 34], [38, 40], [26, 40], [26, 7]],
  castle_sunmoon: [[32, 0], [37, 9], [36, 40], [28, 40], [27, 9]],
};
// Đầu búa: kiểu khối.
const HAMMER = {
  dawn_guard: 'block', wind_traveler: 'wedge', starlight: 'diamond', forest_moss: 'log',
  mine_crystal: 'drill', swamp_mist: 'canister', citadel_gear: 'gear', castle_sunmoon: 'disk',
};
// Khiên: viền ngoài.
const SHIELD = {
  wind_traveler: [[30, 3], [52, 12], [48, 40], [32, 62], [16, 42], [12, 14]],
  starlight: [[32, 1], [44, 14], [56, 20], [50, 38], [32, 62], [14, 38], [8, 20], [20, 14]],
  forest_moss: ngon(32, 33, 27, 12, -90),
  mine_crystal: ngon(32, 32, 28, 6, -90),
  swamp_mist: ngon(32, 32, 27, 10, -90),
  citadel_gear: gearPts(32, 32, 29, 10),
  castle_sunmoon: [[10, 8], [32, 4], [54, 8], [54, 34], [32, 62], [10, 34]],
};

// ---------------------------------------------------------------- vũ khí
const W = {
  sword(s, id, P, h) {
    s.add(s.glow(36, 28, 28, P.e, 0.35));
    const b = BLADE[id];
    s.add(g('rotate(45 32 32)',
      poly(b, P.hi, { sw: 3.5 }),
      poly(b.map(([x, y]) => [Math.max(x, 32), y]), P.m, { sw: 0, op: 0.75 }),
      poly(b, 'none', { sw: 3.5 }),
      line(32, 8, 32, 38, P.e, 2), line(28.8, 12, 28.8, 36, C.white, 1.4),
      id === 'swamp_mist' ? [circle(32, 16, 1.8, P.dk), circle(32, 24, 1.8, P.dk), circle(32, 32, 1.8, P.dk)].join('') : '',
      crest(id, P, 18, 43.5, 180, 9), crest(id, P, 46, 43.5, 0, 9),
      rect(18, 40, 28, 7, P.m, { sw: 3 }), rect(19, 40.5, 26, 2, P.hi),
      rect(28.5, 47, 7, 10, P.dk, { sw: 3 }), line(29, 51, 35, 51, P.e2, 1.5),
    ));
    core(s, id, P, 32 - 28 * Math.SQRT1_2, 32 + 28 * Math.SQRT1_2, 5.5, h); // chuôi (32,60) đã xoay 45°
  },
  hammer(s, id, P, h) {
    const kind = HAMMER[id];
    const head = {
      block: () => [rect(10, 5, 44, 26, P.m, { sw: 3.5 }), rect(32, 5, 22, 26, P.d, { op: 0.55 }), rect(10, 5, 44, 26, 'none', { sw: 3.5 }), rays(32, 5, 5, -160, -20, 6, 16, 3, P.e)],
      wedge: () => [poly([[12, 10], [46, 4], [58, 18], [46, 32], [12, 28]], P.m, { sw: 3.5 }), fin(14, 8, -6, -10, 3, P.hi, C.white), fin(14, 28, -8, 8, 2.6, P.d)],
      diamond: () => [poly([[6, 18], [20, 6], [46, 6], [60, 18], [46, 30], [20, 30]], P.m, { sw: 3.5 }), poly([[33, 18], [46, 6], [60, 18], [46, 30]], P.d, { sw: 0, op: 0.55 }), poly(star(6, 18, 6, 2, 4), P.e, { sw: 1.4 }), poly(star(60, 18, 6, 2, 4), P.e, { sw: 1.4 })],
      log: () => [rect(10, 6, 44, 24, P.dk, { sw: 3.5, rx: 6 }), ellipse(12, 18, 5, 12, '#7A5A3A', { sw: 2.5 }), ellipse(12, 18, 2.5, 6, '#4A3528'), line(20, 12, 50, 12, '#6B4A32', 1.6), line(20, 24, 50, 24, '#6B4A32', 1.6), path('M18 8 Q24 -2 32 6 Q38 -3 46 7Z', P.e, { sw: 2 })],
      drill: () => [rect(16, 6, 26, 24, P.m, { sw: 3.5 }), poly([[42, 8], [62, 18], [42, 28]], P.e, { sw: 3 }), line(46, 12, 50, 23, C.ink, 1.5), line(52, 14, 55, 21, C.ink, 1.5), spike(16, 10, -150, 10, P.e2), spike(16, 26, 150, 8, P.e2)],
      canister: () => [rect(12, 6, 40, 24, P.m, { sw: 3.5, rx: 8 }), rect(8, 10, 6, 16, P.d, { sw: 2.5 }), rect(50, 10, 6, 16, P.d, { sw: 2.5 }), line(18, 12, 46, 12, P.hi, 1.6), circle(22, 22, 2, P.dk), circle(28, 22, 2, P.dk), circle(34, 22, 2, P.dk)],
      gear: () => [poly(gearPts(32, 18, 17, 8), P.m, { sw: 3.2 }), circle(32, 18, 9, P.d, { sw: 2.5 }), circle(20, 10, 1.6, P.hi), circle(44, 10, 1.6, P.hi), circle(20, 26, 1.6, P.hi), circle(44, 26, 1.6, P.hi)],
      disk: () => [rect(12, 8, 40, 20, P.d, { sw: 3.5 }), line(14, 11, 50, 11, P.e, 2), circle(32, 18, 14, P.m, { sw: 3.5 }), circle(32, 18, 14, 'none', { sw: 2, stroke: P.e })],
    }[kind]();
    s.add(g('rotate(-35 32 32)',
      rect(29, 28, 7, 32, P.dk, { sw: 3 }), line(29.5, 40, 35.5, 40, P.e2, 2.5), line(29.5, 46, 35.5, 46, P.e2, 2.5),
      poly(ngon(32.5, 61, 4, 6), P.m, { sw: 2.5 }),
      ...head,
      kind === 'log' || kind === 'drill' || kind === 'gear' ? '' : line(14, 26, 50, 26, C.ink, 1.6, { op: 0.6 }),
    ));
    // Lõi ở mặt búa (tọa độ đã xoay).
    const [cx, cy] = (() => { const a = rad(-35), x = (kind === 'drill' ? 29 : 32) - 32, y = 18 - 32; return [32 + x * Math.cos(a) - y * Math.sin(a), 32 + x * Math.sin(a) + y * Math.cos(a)]; })();
    core(s, id, P, cx, cy, kind === 'gear' || kind === 'disk' ? 6.5 : 6, h);
  },
  gun(s, id, P, h) {
    s.add(s.glow(54, 26, 14, P.e, 0.6));
    const body = [[6, 18], [42, 16], [50, 22], [50, 32], [30, 34], [26, 54], [12, 54], [15, 34], [6, 32]];
    s.add(crest(id, P, 22, 17, -100, 16), crest(id, P, 7, 25, 180, 11));
    s.add(poly(body, P.m, { sw: 3.5 }));
    s.add(poly([[6, 27], [50, 27], [50, 32], [30, 34], [26, 54], [20, 54], [22, 34], [6, 32]], P.d, { sw: 0 }));
    s.add(poly(body, 'none', { sw: 3.5 }), line(10, 21, 40, 19.5, P.hi, 1.8));
    s.add(circle(54, 26, 8, P.d, { sw: 3 }), circle(54, 26, 4.5, C.white, { sw: 2, stroke: P.e }));
    core(s, id, P, 19, 42, 5.5, h);
    s.add(rect(32, 19, 10, 6, P.dk, { sw: 2 }), line(34, 22, 40, 22, P.e2, 1.8));
  },
  bow(s, id, P, h) {
    s.add(s.glow(40, 32, 20, P.e, 0.35, 30));
    s.add(line(40, 5, 40, 59, P.e, 3), line(40, 5, 40, 59, C.white, 1));
    const limb = [[40, 5], [26, 14], [20, 26], [20, 38], [26, 50], [40, 59]];
    s.add(polyline(limb, C.ink, 9), polyline(limb, P.m, 5), polyline([[38, 7], [27, 15], [22, 26]], P.hi, 1.6));
    s.add(crest(id, P, 37, 7, -150, 14), crest(id, P, 37, 57, 150, 14));
    s.add(line(8, 32, 54, 32, C.ink, 5), line(9, 32, 52, 32, P.hi, 2.5));
    s.add(poly([[50, 26], [62, 32], [50, 38]], P.e, { sw: 2.5 }), poly([[4, 27], [12, 32], [4, 37], [8, 32]], P.d, { sw: 2 }));
    core(s, id, P, 20, 32, 6, h);
  },
  crossbow(s, id, P, h) {
    s.add(line(30, 26, 60, 26, C.ink, 5), line(31, 26, 56, 26, P.hi, 2.5), poly([[55, 22], [62, 26], [55, 30]], P.e, { sw: 2 }));
    const limb = [[44, 6], [50, 18], [50, 34], [44, 46]];
    s.add(polyline([[44, 7], [34, 26], [44, 45]], P.e, 2));
    s.add(polyline(limb, C.ink, 8), polyline(limb, P.m, 4.5));
    s.add(crest(id, P, 45, 7, -100, 13), crest(id, P, 45, 45, 100, 13));
    const st = [[4, 34], [46, 28], [52, 34], [48, 40], [26, 41], [18, 52], [8, 52], [12, 41], [4, 40]];
    s.add(poly(st, P.m, { sw: 3.5 }), poly([[4, 37], [50, 37], [48, 40], [26, 41], [18, 52], [8, 52], [12, 41], [4, 40]], P.d, { sw: 0 }), poly(st, 'none', { sw: 3.5 }));
    s.add(rect(18, 30, 30, 4, P.hi, { sw: 2 }));
    core(s, id, P, 25, 43, 6.5, h);
  },
  beam_cannon(s, id, P, h) {
    s.add(s.glow(56, 33, 14, P.e, 0.7));
    s.add(crest(id, P, 26, 16, -95, 18), crest(id, P, 5, 33, 180, 12));
    const body = [[4, 22], [42, 16], [50, 20], [50, 46], [42, 50], [4, 44]];
    s.add(h.cel(s, body, P.m, P.d, 0, 4).replace('x="0"', 'x="0" y="33"'));
    s.add(line(14, 20, 14, 46, C.ink, 2), line(38, 18, 38, 48, C.ink, 2), line(8, 25, 36, 20.5, P.hi, 1.8));
    s.add(rect(48, 20, 9, 26, P.dk, { sw: 3 }), ellipse(58, 33, 4, 10, P.e, { sw: 2.5 }), ellipse(58, 33, 1.6, 5, C.white));
    core(s, id, P, 26, 33, 7.5, h);
  },
  wand(s, id, P, h) {
    s.add(g('rotate(30 32 34)',
      rect(29, 26, 6, 34, P.d, { sw: 3 }), line(29.5, 46, 34.5, 46, P.e, 2),
      poly([[25, 24], [39, 24], [36, 31], [28, 31]], P.m, { sw: 3 }),
      poly(ngon(32, 61, 3.5, 6), P.e, { sw: 2 }),
    ));
    s.add(s.glow(26, 14, 16, P.e, 0.6));
    s.add(crest(id, P, 33, 7, -40, 14), crest(id, P, 19, 7, -140, 12));
    s.add(circle(26, 14, 10.5, P.dk, { sw: 3 }), circle(26, 14, 10.5, 'none', { sw: 1.6, stroke: P.m }));
    s.add(sym(id, P, 26, id === 'dawn_guard' ? 16 : 14, 6.5, h));
  },
  scepter(s, id, P, h) {
    s.add(g('rotate(28 32 32)',
      rect(29, 26, 6, 36, P.m, { sw: 3 }), line(29.5, 38, 34.5, 38, P.e, 2.5), line(29.5, 50, 34.5, 50, P.e, 2.5),
      poly([[30, 62], [34, 62], [32, 66]], P.e, { sw: 2 }),
      crest(id, P, 32, 8, -90, 16),
      poly([[20, 6], [26, 18], [32, 26], [38, 18], [44, 6], [46, 22], [37, 30], [27, 30], [18, 22]], P.e, { sw: 3 }),
      line(22, 12, 25, 20, C.white, 1.4),
    ));
    const a = rad(28), x = 0, y = 15 - 32;
    core(s, id, P, 32 + x * Math.cos(a) - y * Math.sin(a), 32 + x * Math.sin(a) + y * Math.cos(a), 8, h);
  },
  shield(s, id, P, h) {
    const o = SHIELD[id];
    if (id === 'wind_traveler') s.add(fin(14, 18, -12, 22, 4, P.hi, C.white), fin(12, 30, -10, 22, 3, P.m));
    if (id === 'starlight') s.add(ellipse(32, 30, 30, 9, 'none', { sw: 2, stroke: P.e2, dash: '4 3' }));
    if (id === 'mine_crystal') for (const k of [0, 2, 4]) { const [c, sn] = dir(-90 + k * 60); s.add(spike(32 + c * 22, 32 + sn * 22, -90 + k * 60, 16, k ? P.e2 : P.e)); }
    s.add(h.cel(s, o, P.m, P.d));
    if (id === 'forest_moss') s.add(path('M10 22 Q14 6 28 10 Q36 0 50 12 Q58 16 56 24 Q46 16 34 20 Q22 14 10 22Z', P.e, { sw: 2.2 }), leaf(50, 14, -40, 10, P.e2));
    if (id === 'mine_crystal') for (const k of [1, 3, 5]) { const [c, sn] = dir(-90 + k * 60); s.add(spike(32 + c * 20, 32 + sn * 20, 90 + k * 60, 7, P.e)); }
    if (id === 'forest_moss') s.add(line(18, 22, 46, 22, P.dk, 1.6, { op: 0.6 }), line(14, 34, 50, 34, P.dk, 1.6, { op: 0.6 }), line(18, 46, 46, 46, P.dk, 1.6, { op: 0.6 }));
    if (id === 'swamp_mist') for (const y of [20, 44]) s.add(line(18, y, 46, y, P.dk, 2.4), line(20, y - 4, 44, y - 4, P.dk, 1.4, { op: 0.6 }));
    if (id === 'citadel_gear') s.add(circle(32, 32, 19, 'none', { sw: 2.5, stroke: P.dk }));
    if (id === 'castle_sunmoon') s.add(poly([[14, 11], [32, 7.5], [50, 11], [50, 33], [32, 57], [14, 33]], 'none', { sw: 2.5, stroke: P.e }));
    if (id === 'starlight') s.add(polyline([[32, 6], [32, 56]], P.hi, 1.6, { op: 0.6 }));
    s.add(polyline(o.slice(0, 2), P.hi, 2));
    core(s, id, P, 32, 32, 10, h);
    if (id === 'swamp_mist') s.add(crest(id, P, 44, 50, -30, 12));
    if (id === 'castle_sunmoon') s.add(poly(star(32, 8, 5, 1.8, 4), P.e2, { sw: 1.2 }));
  },
};

/** Danh sách loại theo bộ (khớp mẫu tay trong items.json; khiên Vệ Binh đã có ở set_class.mjs). */
export const SET_WEAPONS = {
  dawn_guard: ['sword', 'hammer'],
  wind_traveler: ['gun', 'bow', 'crossbow', 'beam_cannon', 'shield'],
  starlight: ['wand', 'scepter', 'shield'],
};
for (const id of Object.keys(REGION_SETS)) SET_WEAPONS[id] = ['sword', 'hammer', 'gun', 'bow', 'crossbow', 'beam_cannon', 'wand', 'scepter', 'shield'];

export function addSetWeaponIcons(put, icon, h) {
  for (const [id, kinds] of Object.entries(SET_WEAPONS)) {
    const P = CLASS_P[id] ?? REGION_SETS[id];
    for (const k of kinds) put(`set_${id}_${k}`, icon((s) => W[k](s, id, P, h)));
  }
}
