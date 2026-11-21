// Icon trang bị 5 BỘ VÙNG (sets.json có `regionId`) → khung `set_<setId>_<slot>` trong icons_items.
// Mỗi vùng một bảng vật liệu + họa tiết riêng (không chỉ đổi màu):
//   forest_moss     — vỏ cây + tấm rêu sáng, vây lá, búi rêu lime
//   mine_crystal    — thép mỏ tối + gai pha lê cyan/tím, mũi khoan
//   swamp_mist      — giáp lọc xanh rêu-teal, ống lọc + bình lọc hồng, làn sương
//   citadel_gear    — đồng đỏ đinh tán, bánh răng, đèn đỏ
//   castle_sunmoon  — bạc trắng viền vàng, men chàm, đĩa nhật nguyệt
// Hình dáng từng ô giữ quy ước ô thường (đọc được ở 36–48 px) nhưng thêm "mào"/chi tiết vùng để nhìn là biết bộ.
// Gọi từ icons_items.mjs: addRegionSetIcons(put, icon, { cel, symbol }).
import { C, poly, path, line, polyline, circle, ellipse, rect, g, ngon, star, mix } from './lib.mjs';

export const REGION_SETS = {
  forest_moss: { region: 'forest', m: '#3F9A5C', d: '#25683D', hi: '#B6F08C', dk: '#4A3528', e: C.lime, e2: '#FFD23F', sym: 'leaf', motif: 'moss' },
  mine_crystal: { region: 'crystal_mine', m: '#55618A', d: '#353E5E', hi: '#AEBBE0', dk: '#1E2438', e: C.cyan, e2: '#B266FF', sym: 'crystal', motif: 'crystal' },
  swamp_mist: { region: 'mist_swamp', m: '#2F7A68', d: '#1F5246', hi: '#8FD9C2', dk: '#173830', e: '#FF4D8D', e2: '#BFE3DA', sym: 'drop', motif: 'mist' },
  citadel_gear: { region: 'gear_citadel', m: '#C27A3A', d: '#8A5222', hi: '#F3BE86', dk: '#4E2E16', e: '#FF4D2E', e2: '#FFD23F', sym: 'gear', motif: 'gear' },
  castle_sunmoon: { region: 'sun_moon_castle', m: '#E3E7F4', d: '#AEB5CC', hi: '#FFFFFF', dk: '#2B1E6B', e: '#E6B84A', e2: '#8FA8FF', sym: 'sunmoon', motif: 'sunmoon' },
};
export const REGION_SET_SLOTS = ['helmet', 'armor', 'belt', 'pants', 'gloves', 'boots', 'necklace'];

/** Họa tiết nhỏ theo vùng đặt tại (x,y), cỡ r: búi rêu / gai pha lê / bọt sương / đinh tán / sao vàng. */
function deco(R, x, y, r = 4, a = -90) {
  switch (R.motif) {
    case 'moss':
      return path(`M${x - r * 1.4} ${y + r * 0.6} Q${x - r} ${y - r * 1.2} ${x} ${y - r * 0.4} Q${x + r * 0.6} ${y - r * 1.5} ${x + r * 1.4} ${y + r * 0.6}Z`, R.e, { sw: 1.8 });
    case 'crystal': {
      const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180);
      const px = -s, py = c;
      return poly([[x + c * r * 2.2, y + s * r * 2.2], [x + px * r * 0.8, y + py * r * 0.8], [x - px * r * 0.8, y - py * r * 0.8]], R.e, { sw: 1.8 }) +
        line(x, y, x + c * r * 1.6, y + s * r * 1.6, '#DDFBFF', 1.2);
    }
    case 'mist':
      return circle(x, y, r * 0.75, R.e, { sw: 1.5 }) + circle(x + r * 0.25, y - r * 0.25, r * 0.25, '#FFD0E2');
    case 'gear':
      return circle(x, y, r * 0.7, R.hi, { sw: 1.6 }) + circle(x, y, r * 0.22, R.dk);
    case 'sunmoon':
      return poly(star(x, y, r * 1.1, r * 0.42, 4), R.e, { sw: 1.4 });
  }
  return '';
}

/** Huy hiệu vùng nhỏ (lục giác men + ký hiệu) — dấu "bộ vùng" ở góc icon. */
function emblem(s, R, x, y, r, symbol) {
  s.add(s.glow(x, y, r * 1.9, R.e, 0.45));
  s.add(poly(ngon(x, y, r, 6, -90), R.dk, { sw: 2.5 }));
  s.add(symbol(s, R.sym, x, y, r * 0.62, R.sym === 'sunmoon' ? R.e : R.e));
}

// ------------------------------------------------------------------ từng ô
function helmet(s, R, h) {
  const shell = [[32, 6], [48, 12], [55, 28], [50, 46], [40, 56], [24, 56], [14, 46], [9, 28], [16, 12]];
  // Mào vùng (vẽ trước để vỏ mũ đè chân mào).
  if (R.motif === 'moss') {
    s.add(path('M18 16 Q4 6 2 -2 Q14 2 26 12Z', R.m, { sw: 2.5 }), path('M46 16 Q60 6 62 -2 Q50 2 38 12Z', R.d, { sw: 2.5 }));
    s.add(line(8, 2, 22, 12, R.hi, 1.4), line(56, 2, 42, 12, R.hi, 1.2, { op: 0.7 }));
  } else if (R.motif === 'crystal') {
    for (const [x, ht, col] of [[22, 12, R.e2], [32, 18, R.e], [42, 12, R.e2]]) s.add(poly([[x - 5, 10], [x, 10 - ht], [x + 5, 10]], col, { sw: 2.5 }), line(x - 1, 8, x, 12 - ht, '#F0FDFF', 1.2));
  } else if (R.motif === 'gear') {
    const pts = [];
    for (let k = 0; k < 20; k++) { const a = Math.PI + (k / 19) * Math.PI; const rr = k % 2 ? 9 : 13; pts.push([32 + Math.cos(a) * rr, 9 + Math.sin(a) * rr]); }
    s.add(poly([...pts, [45, 9], [19, 9]], R.hi, { sw: 2.5 }), circle(32, 6, 3, R.e, { sw: 1.5 }));
  } else if (R.motif === 'sunmoon') {
    s.add(path('M14 14 Q8 -2 22 -4 Q14 4 22 12Z', R.e, { sw: 2.5 }), path('M50 14 Q56 -2 42 -4 Q50 4 42 12Z', R.e, { sw: 2.5 }));
    s.add(circle(32, 5, 6, R.e, { sw: 2.5 }), path('M32 -1 A6 6 0 0 0 32 11Z', R.dk, { sw: 0 }));
  } else if (R.motif === 'mist') {
    s.add(path('M32 8 Q40 -4 30 -6 Q36 0 28 6Z', R.e2, { sw: 2 }));
  }
  s.add(h.cel(s, shell, R.m, R.d));
  s.add(polyline([[16, 16], [24, 10], [31, 8]], R.hi, 2));
  s.add(s.glow(32, 32, 22, R.e, 0.45, 10));
  s.add(poly([[11, 27], [53, 27], [50, 38], [14, 38]], R.e, { sw: 3 }), line(16, 30, 36, 30, C.white, 2));
  if (R.motif === 'mist') {
    // Mặt nạ lọc: hai bình lọc ở má.
    s.add(poly([[22, 42], [42, 42], [38, 54], [26, 54]], R.dk, { sw: 2.5 }));
    for (const x of [12, 52]) s.add(circle(x, 47, 7, R.d, { sw: 2.5 }), circle(x, 47, 3.5, R.e, { sw: 1.5 }));
  } else if (R.motif === 'crystal') {
    // Mũi khoan trán.
    s.add(poly([[26, 40], [38, 40], [32, 56]], R.hi, { sw: 2.5 }), line(28, 44, 36, 44, R.dk, 1.5), line(30, 49, 34, 49, R.dk, 1.5));
  } else {
    s.add(poly([[22, 44], [42, 44], [38, 52], [26, 52]], R.dk, { sw: 2.5 }), line(28, 48, 31, 48, R.e, 2), line(33, 48, 36, 48, R.e, 2));
  }
  if (R.motif === 'moss') s.add(deco(R, 12, 44, 4), deco(R, 50, 46, 3.5));
  if (R.motif === 'gear') for (const [x, y] of [[14, 22], [50, 22], [12, 42], [52, 42]]) s.add(circle(x, y, 2.2, R.hi, { sw: 1.4 }));
  if (R.motif === 'sunmoon') s.add(polyline([[9, 28], [14, 46], [24, 56], [40, 56], [50, 46], [55, 28]], R.e, 2.2));
}

function armor(s, R, h) {
  const t = [[16, 10], [48, 10], [52, 30], [44, 58], [20, 58], [12, 30]];
  s.add(h.cel(s, t, R.m, R.d));
  s.add(polyline([[20, 14], [32, 30], [44, 14]], C.ink, 2.2), polyline([[22, 46], [42, 46]], C.ink, 2), line(26, 12, 38, 12, R.hi, 2));
  const lp = [[2, 18], [18, 12], [24, 22], [20, 32], [6, 32]];
  const rp = [[62, 18], [46, 12], [40, 22], [44, 32], [58, 32]];
  s.add(poly(lp, R.hi, { sw: 3 }), poly(rp, R.m, { sw: 3 }));
  if (R.motif === 'crystal') for (const [x, y, a] of [[8, 16, -120], [14, 13, -95], [56, 16, -60], [50, 13, -85]]) s.add(deco(R, x, y, 3.4, a));
  if (R.motif === 'moss') s.add(deco(R, 10, 17, 4.5), deco(R, 54, 17, 4.5), deco(R, 30, 58, 3.5));
  if (R.motif === 'gear') for (const [x, y] of [[8, 24], [14, 26], [50, 26], [56, 24], [20, 52], [44, 52]]) s.add(circle(x, y, 2, R.hi, { sw: 1.3 }));
  if (R.motif === 'mist') {
    // Ống lọc chéo ngực + bình lọc.
    s.add(path('M18 20 Q26 40 44 50', 'none', { sw: 5, stroke: C.ink }), path('M18 20 Q26 40 44 50', 'none', { sw: 2.5, stroke: R.e2 }));
    s.add(rect(42, 44, 10, 12, R.d, { sw: 2.5, rx: 3 }), rect(45, 47, 4, 6, R.e));
  }
  if (R.motif === 'sunmoon') s.add(polyline([[12, 30], [20, 58], [44, 58], [52, 30]], R.e, 2.4), polyline([[2, 18], [18, 12]], R.e, 2.2), polyline([[62, 18], [46, 12]], R.e, 2.2));
  // Lõi ngực = ký hiệu vùng.
  s.add(s.glow(32, 33, 15, R.e, 0.5));
  s.add(poly(ngon(32, 33, 9, 6, -90), R.dk, { sw: 2.5 }));
  s.add(h.symbol(s, R.sym, 32, 33, 6, R.e));
  s.add(rect(26, 49, 12, 5, R.dk, { sw: 2 }));
}

function belt(s, R, h) {
  s.add(rect(4, 25, 56, 15, R.dk, { sw: 3.5 }), line(6, 28.5, 58, 28.5, mix(R.dk, '#FFFFFF', 0.25), 2));
  s.add(rect(4, 22, 14, 21, R.m, { sw: 3 }), rect(46, 22, 14, 21, R.d, { sw: 3 }));
  s.add(line(8, 30, 14, 30, R.e, 2), line(50, 30, 56, 30, R.e, 2));
  if (R.motif === 'mist') for (const x of [8, 50]) s.add(rect(x - 1, 42, 8, 12, R.d, { sw: 2.2, rx: 2 }), rect(x + 1.5, 45, 3, 6, R.e));
  if (R.motif === 'moss') s.add(deco(R, 11, 22, 3.5), deco(R, 53, 22, 3.5));
  if (R.motif === 'crystal') s.add(deco(R, 11, 44, 3, 100), deco(R, 53, 44, 3, 80));
  if (R.motif === 'gear') for (const x of [8, 14, 50, 56]) s.add(circle(x, 37, 1.8, R.hi, { sw: 1.2 }));
  // Khóa đai = huy hiệu vùng.
  const buckle = R.motif === 'gear' ? null : ngon(32, 32, 14, 6, 0);
  if (buckle) s.add(poly(buckle, R.m, { sw: 3.5 }));
  else {
    const pts = [];
    for (let k = 0; k < 20; k++) { const a = (k / 20) * Math.PI * 2; const rr = k % 2 ? 11 : 15; pts.push([32 + Math.cos(a) * rr, 32 + Math.sin(a) * rr]); }
    s.add(poly(pts, R.m, { sw: 3 }));
  }
  if (R.motif === 'sunmoon') s.add(poly(ngon(32, 32, 14, 6, 0), 'none', { sw: 2, stroke: R.e }));
  s.add(s.glow(32, 32, 14, R.e, 0.5), poly(ngon(32, 32, 9, 6, 0), R.dk, { sw: 2.5 }), h.symbol(s, R.sym, 32, 32, 6.5, R.e));
}

function pants(s, R, h) {
  const p = [[14, 6], [50, 6], [52, 58], [36, 58], [33, 26], [31, 26], [28, 58], [12, 58]];
  s.add(h.cel(s, p, R.m, R.d));
  s.add(rect(12, 4, 40, 8, R.dk, { sw: 3 }), rect(28, 5, 8, 6, R.e, { sw: 2 }));
  s.add(poly([[15, 14], [28, 14], [28, 28], [16, 28]], R.hi, { sw: 2.5 }), poly([[36, 14], [49, 14], [48, 28], [36, 28]], R.m, { sw: 2.5 }));
  s.add(rect(13, 38, 16, 7, R.dk, { sw: 2.5 }), rect(36, 38, 16, 7, R.dk, { sw: 2.5 }));
  s.add(line(16, 41.5, 26, 41.5, R.e, 2), line(39, 41.5, 49, 41.5, R.e, 2));
  if (R.motif === 'moss') s.add(deco(R, 20, 58, 3.5), deco(R, 44, 58, 3.5), deco(R, 50, 20, 3));
  if (R.motif === 'crystal') s.add(deco(R, 12, 34, 3.2, 180), deco(R, 52, 34, 3.2, 0));
  if (R.motif === 'mist') s.add(path('M2 56 Q12 50 22 56 T44 56 T62 54', 'none', { sw: 2.5, stroke: R.e2, op: 0.9 }), deco(R, 22, 32, 2.6), deco(R, 42, 50, 2.2));
  if (R.motif === 'gear') s.add(deco(R, 21, 21, 6), deco(R, 42, 21, 6));
  if (R.motif === 'sunmoon') s.add(polyline([[12, 58], [14, 12]], R.e, 2.2), polyline([[52, 58], [50, 12]], R.e, 2.2), deco(R, 21.5, 21, 4));
}

function gloves(s, R, h) {
  const f = [[8, 22], [40, 12], [52, 18], [54, 36], [28, 46], [12, 40]];
  s.add(poly([[50, 18], [60, 14], [62, 30], [54, 34]], R.d, { sw: 3 }));
  s.add(h.cel(s, f, R.m, R.d, 36));
  s.add(line(12, 26, 38, 17, R.hi, 2));
  // Đốt ngón theo vùng.
  if (R.motif === 'crystal') for (const [x, y] of [[14, 20], [24, 16], [34, 12]]) s.add(deco(R, x, y, 3, -110));
  if (R.motif === 'moss') s.add(deco(R, 18, 22, 4), deco(R, 34, 16, 3.5));
  if (R.motif === 'gear') for (const [x, y] of [[16, 26], [26, 22], [36, 19]]) s.add(circle(x, y, 2.2, R.hi, { sw: 1.4 }));
  s.add(s.glow(30, 30, 14, R.e, 0.5), poly(ngon(30, 30, 7, 6, -90), R.dk, { sw: 2.5 }), h.symbol(s, R.sym, 30, 30, 5, R.e));
  s.add(poly([[16, 44], [34, 40], [38, 58], [18, 60]], R.dk, { sw: 3 }), line(20, 50, 34, 47, R.e, 2));
  if (R.motif === 'mist') s.add(rect(40, 40, 9, 12, R.d, { sw: 2.2, rx: 2 }), rect(43, 43, 3, 6, R.e));
  if (R.motif === 'sunmoon') s.add(polyline([[8, 22], [40, 12], [52, 18]], R.e, 2.2), line(18, 56, 37, 53, R.e, 2));
}

function boots(s, R, h) {
  const trail = R.motif === 'mist' ? R.e2 : R.motif === 'moss' ? R.e : R.motif === 'crystal' ? R.e : R.motif === 'gear' ? C.orange : R.e;
  s.add(s.glow(16, 58, 10, trail, 0.7), poly([[12, 54], [16, 63], [20, 54]], trail, { sw: 1.5 }));
  const b = [[20, 4], [42, 4], [42, 34], [58, 44], [58, 56], [10, 56], [12, 38]];
  s.add(rect(18, 2, 26, 6, R.hi, { sw: 3 }));
  s.add(h.cel(s, b, R.m, R.d, 34));
  s.add(poly([[6, 30], [14, 28], [14, 46], [6, 48]], R.d, { sw: 3 }));
  s.add(rect(10, 50, 50, 8, R.dk, { sw: 3 }));
  s.add(line(20, 54, 30, 54, R.e, 2), line(36, 54, 50, 54, R.e, 2));
  if (R.motif === 'crystal') s.add(deco(R, 54, 46, 3.6, -30), deco(R, 44, 6, 3, -60));
  if (R.motif === 'moss') s.add(deco(R, 24, 4, 4), deco(R, 50, 44, 3.5));
  if (R.motif === 'gear') s.add(deco(R, 50, 46, 6), circle(24, 24, 2, R.hi, { sw: 1.3 }), circle(36, 24, 2, R.hi, { sw: 1.3 }));
  if (R.motif === 'mist') s.add(path('M0 60 Q10 54 20 60 T40 60 T62 58', 'none', { sw: 2.5, stroke: R.e2, op: 0.9 }));
  if (R.motif === 'sunmoon') s.add(path('M44 34 Q60 30 62 18 Q52 26 44 26Z', R.e, { sw: 2 }), polyline([[20, 4], [42, 4]], R.e, 2.2));
  s.add(s.glow(28, 20, 12, R.e, 0.5), poly(ngon(28, 20, 7, 6, -90), R.dk, { sw: 2.5 }), h.symbol(s, R.sym, 28, 20, 5, R.e));
}

function necklace(s, R, h) {
  const chain = [[10, 4], [18, 26], [32, 36], [46, 26], [54, 4]];
  s.add(polyline(chain, C.ink, 6), polyline(chain, R.motif === 'sunmoon' ? R.e : R.hi, 3, { dash: '4 2.5' }));
  s.add(rect(29, 32, 6, 6, R.d, { sw: 2 }));
  s.add(s.glow(32, 50, 18, R.e, 0.55));
  switch (R.motif) {
    case 'moss':
      // Mặt lá lớn, gân lime.
      s.add(path('M32 36 Q50 46 32 63 Q14 46 32 36Z', R.m, { sw: 3.5 }), path('M32 36 Q50 46 32 63Z', R.d, { sw: 0 }), path('M32 36 Q50 46 32 63 Q14 46 32 36Z', 'none', { sw: 3.5 }));
      s.add(line(32, 40, 32, 60, R.e, 2), line(32, 48, 39, 44, R.e, 1.5), line(32, 54, 25, 50, R.e, 1.5));
      break;
    case 'crystal':
      s.add(poly([[32, 36], [42, 46], [36, 63], [28, 63], [22, 46]], R.e, { sw: 3 }), poly([[32, 36], [42, 46], [36, 63], [32, 63]], '#1597B8', { sw: 0 }), poly([[32, 36], [42, 46], [36, 63], [28, 63], [22, 46]], 'none', { sw: 3 }));
      s.add(poly([[22, 46], [16, 42], [24, 54]], R.e2, { sw: 2 }), line(29, 42, 28, 58, '#F0FDFF', 1.5));
      break;
    case 'mist':
      // Lọ lọc sương: ống thủy tinh, chất lỏng hồng.
      s.add(rect(24, 38, 16, 24, R.d, { sw: 3, rx: 5 }), rect(27, 46, 10, 13, R.e, { rx: 3 }), line(28, 42, 28, 58, C.white, 1.5, { op: 0.7 }));
      s.add(rect(25, 36, 14, 5, R.hi, { sw: 2 }), circle(34, 50, 1.8, '#FFD0E2'));
      break;
    case 'gear': {
      const pts = [];
      for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; const rr = k % 2 ? 10 : 13.5; pts.push([32 + Math.cos(a) * rr, 50 + Math.sin(a) * rr]); }
      s.add(poly(pts, R.m, { sw: 3 }), circle(32, 50, 6, R.dk, { sw: 2 }), circle(32, 50, 3, R.e));
      break;
    }
    case 'sunmoon':
      for (let k = 0; k < 8; k++) s.add(g(`rotate(${k * 45} 32 50)`, poly([[30, 36], [34, 36], [32, 40]], R.e, { sw: 1.5 })));
      s.add(circle(32, 50, 10, R.dk, { sw: 3 }), path('M32 40 A10 10 0 0 0 32 60Z', R.e, { sw: 0 }), circle(32, 50, 10, 'none', { sw: 3 }), circle(36, 47, 2, R.e2));
      break;
  }
}

const DRAW = { helmet, armor, belt, pants, gloves, boots, necklace };

export function addRegionSetIcons(put, icon, h) {
  for (const [setId, R] of Object.entries(REGION_SETS)) {
    for (const slot of REGION_SET_SLOTS) {
      put(`set_${setId}_${slot}`, icon((s) => {
        DRAW[slot](s, R, h);
        // Mũ có mào nhô lên trên mép khung → thu nhỏ cả mũ cho vừa ô.
        if (slot === 'helmet') s.body = [g('translate(4.8 9.6) scale(0.85)', s.body)];
        // Dấu bộ vùng (góc dưới phải) cho ô chưa có lõi ký hiệu (mũ, quần).
        if (slot === 'helmet' || slot === 'pants') emblem(s, R, 54, 54, 8, h.symbol);
      }));
    }
  }
}
