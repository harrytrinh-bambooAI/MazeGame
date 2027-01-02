// Sinh icon vật phẩm → art/icons/icons_items/*.svg + art/spec/icons_items.json (bundle core)
// Nguồn thiết kế (option đã chốt, DECISIONS.md):
//   vũ khí  — Design/07-trang-bi/1-vu-khi/weapons.dc.html (giữ màu nghề chủ: Hộ vệ xanh+cyan, Xạ thủ xanh lá+cam, Pháp sư tím+vàng)
//   giáp    — Design/07-trang-bi/2-giap/armor-accessories.dc.html option A, vẽ THÉP TRUNG TÍNH + điểm cyan để game tô màu nghề
//   bộ      — Design/07-trang-bi/3-bo-trang-bi/equipment-sets.dc.html (huy hiệu góc của bộ)
//   tiêu hao — Design/06-vat-pham/1-tieu-hao/* option A (ống năng lượng, thiết bị công nghệ)
//   nguyên liệu/sách — Design/06-vat-pham/2-nguyen-lieu/materials-books.dc.html option A
// Khung 64×64, nền trong suốt, đọc rõ ở 48px (viền #14122B dày 3,5–4).
// Chạy: node art/src/icons_items.mjs
import { manaFlask } from './icons_ui_fullhd.mjs';
import { Svg, C, poly, path, line, polyline, circle, ellipse, rect, g, ngon, star, writeArt, cleanDir, mix } from './lib.mjs';
import { addCollectibleIcons } from './collectibles.mjs';
import { addRegionSetIcons } from './set_regions.mjs';
import { addClassSetIcons, addRegionSetRings, addCloakIcons } from './set_class.mjs';
import { addSetWeaponIcons } from './set_weapons.mjs';
import { addShadowStarIcons } from './set_shadow_star.mjs';
import { addAlchemistSetIcons, addCls23WeaponIcons } from './set_alchemist.mjs';

const ATLAS = 'icons_items';
const OUT = `icons/${ATLAS}`;
const S = 64;
const files = {};
const put = (n, s) => (files[n] = String(s));
const icon = (fn) => { const s = new Svg(S); fn(s); return s; };

// Thép trung tính (giáp) + điểm cyan
const ST = { m: '#8C97AD', d: '#5B6478', hi: '#DDE6F5', dk: '#3A4258' };
const GUARD = { m: '#2F6BFF', d: '#1E4BC2', e: C.cyan };
const RANGER = { m: '#2E8B57', d: '#1F6B42', e: C.orange };
const MAGE = { m: '#6A3DE8', d: '#4E2BB8', e: C.gold };

/** Đa giác có mảng tối nửa phải (cel) cắt bằng clipPath theo trục x = cx. */
function cel(s, pts, fill, dark, cx = 32, sw = 4) {
  const id = s.id('cl');
  s.defs.push(`<clipPath id="${id}"><rect x="${cx}" y="0" width="${64 - cx}" height="64"/></clipPath>`);
  return poly(pts, fill, { sw }) + `<g clip-path="url(#${id})">${poly(pts, dark, { sw: 0 })}</g>` + poly(pts, 'none', { sw });
}
const hexGem = (s, x, y, r, col, glow = true) =>
  (glow ? s.glow(x, y, r * 2.4, col, 0.55) : '') + poly(ngon(x, y, r, 6), col, { sw: 2.5 }) + poly(ngon(x, y, r * 0.45, 6), mix(col, '#FFFFFF', 0.6), { sw: 0 });

// =============================================================== VŨ KHÍ
put('sword', icon((s) => {
  s.add(s.glow(36, 28, 28, C.cyan, 0.35));
  s.add(g('rotate(45 32 32)',
    poly([[32, 0], [38, 7], [38, 40], [26, 40], [26, 7]], '#BFF6FF', { sw: 3.5 }),
    poly([[32, 0], [38, 7], [38, 40], [32, 40]], '#7FDDF0', { sw: 0 }),
    poly([[32, 0], [38, 7], [38, 40], [26, 40], [26, 7]], 'none', { sw: 3.5 }),
    line(32, 6, 32, 38, C.cyan, 2), line(28.5, 10, 28.5, 36, C.white, 1.5),
    rect(18, 40, 28, 7, GUARD.m, { sw: 3 }), rect(19, 40.5, 26, 2, '#6E9BFF'),
    rect(28.5, 47, 7, 10, '#232A45', { sw: 3 }), line(29, 51, 35, 51, C.orange, 1.5),
    poly(ngon(32, 60, 4.5, 6), C.cyan, { sw: 2.5 }),
  ));
}));
put('hammer', icon((s) => {
  s.add(g('rotate(-35 32 32)',
    rect(29, 26, 7, 34, '#3A4258', { sw: 3 }), line(29.5, 40, 35.5, 40, C.orange, 2.5), line(29.5, 46, 35.5, 46, C.orange, 2.5),
    poly(ngon(32.5, 61, 4, 6), GUARD.m, { sw: 2.5 }),
    rect(10, 8, 6, 20, GUARD.d, { sw: 3 }), rect(49, 8, 6, 20, GUARD.d, { sw: 3 }),
    rect(15, 5, 35, 26, ST.m, { sw: 3.5 }), rect(32.5, 5, 17.5, 26, ST.d, { op: 0.6 }), rect(15, 5, 35, 26, 'none', { sw: 3.5 }),
    line(18, 9, 30, 9, ST.hi, 2), line(15, 24, 50, 24, C.ink, 1.8),
    s.glow(32.5, 15, 12, C.orange, 0.6), poly(ngon(32.5, 15, 6, 6), C.orange, { sw: 2.5 }), poly(ngon(32.5, 15, 2.6, 6), '#FFE0B0', { sw: 0 }),
  ));
}));
put('bow', icon((s) => {
  s.add(s.glow(40, 32, 20, C.orange, 0.35, 30));
  s.add(line(40, 5, 40, 59, C.orange, 3), line(40, 5, 40, 59, '#FFE0B0', 1.2));
  const limb = [[40, 5], [26, 14], [20, 26], [20, 38], [26, 50], [40, 59]];
  s.add(polyline(limb, C.ink, 9), polyline(limb, RANGER.m, 5), polyline([[38, 7], [27, 15], [22, 26]], '#5FD07F', 1.6));
  s.add(rect(15, 26, 9, 12, RANGER.d, { sw: 3 }), line(16, 32, 23, 32, C.orange, 2));
  s.add(line(8, 32, 54, 32, C.ink, 5), line(9, 32, 52, 32, '#FFD9A0', 2.5));
  s.add(poly([[50, 26], [62, 32], [50, 38]], C.orange, { sw: 2.5 }));
  s.add(poly([[4, 27], [12, 32], [4, 37], [8, 32]], RANGER.m, { sw: 2 }));
}));
put('crossbow', icon((s) => {
  s.add(line(30, 26, 60, 26, C.ink, 5), line(31, 26, 56, 26, C.gold, 2.5), poly([[55, 22], [62, 26], [55, 30]], C.orange, { sw: 2 }));
  const limb = [[44, 6], [50, 18], [50, 34], [44, 46]];
  s.add(polyline([[44, 7], [34, 26], [44, 45]], C.orange, 2));
  s.add(polyline(limb, C.ink, 8), polyline(limb, RANGER.m, 4.5));
  s.add(poly([[4, 34], [46, 28], [52, 34], [48, 40], [26, 41], [18, 52], [8, 52], [12, 41], [4, 40]], RANGER.m, { sw: 3.5 }));
  s.add(poly([[4, 37], [50, 37], [48, 40], [26, 41], [18, 52], [8, 52], [12, 41], [4, 40]], RANGER.d, { sw: 0 }));
  s.add(poly([[4, 34], [46, 28], [52, 34], [48, 40], [26, 41], [18, 52], [8, 52], [12, 41], [4, 40]], 'none', { sw: 3.5 }));
  s.add(rect(18, 30, 30, 4, ST.m, { sw: 2 }));
  s.add(circle(26, 41, 8, ST.m, { sw: 3 }), circle(26, 41, 3, C.orange, { sw: 1.5 }));
  for (const a of [0, 60, 120, 180, 240, 300]) { const r = (a * Math.PI) / 180; s.add(line(26 + Math.cos(r) * 4.5, 41 + Math.sin(r) * 4.5, 26 + Math.cos(r) * 7, 41 + Math.sin(r) * 7, C.ink, 1.5)); }
}));
put('beam_cannon', icon((s) => {
  s.add(s.glow(56, 33, 14, C.orange, 0.7));
  const body = [[4, 22], [42, 16], [50, 20], [50, 46], [42, 50], [4, 44]];
  s.add(cel(s, body, RANGER.m, RANGER.d, 0, 4).replace('x="0"', 'x="0" y="33"'));
  s.add(rect(14, 12, 18, 7, ST.m, { sw: 3 }), line(16, 14.5, 28, 14.5, ST.hi, 1.5));
  s.add(line(20, 20, 20, 46, C.ink, 2), line(36, 18, 36, 48, C.ink, 2));
  s.add(poly(ngon(28, 33, 7, 6), C.orange, { sw: 2.5 }), poly(ngon(28, 33, 3, 6), '#FFE0B0', { sw: 0 }));
  s.add(rect(48, 20, 9, 26, ST.d, { sw: 3 }), ellipse(58, 33, 4, 10, C.orange, { sw: 2.5 }), ellipse(58, 33, 1.6, 5, '#FFF2D0'));
  s.add(line(8, 25, 38, 20.5, '#5FD07F', 1.8));
}));
put('gun', icon((s) => {
  s.add(s.glow(54, 26, 14, C.cyan, 0.65));
  const body = [[6, 18], [42, 16], [50, 22], [50, 32], [30, 34], [26, 54], [12, 54], [15, 34], [6, 32]];
  s.add(poly(body, RANGER.m, { sw: 3.5 }));
  s.add(poly([[6, 27], [50, 27], [50, 32], [30, 34], [26, 54], [20, 54], [22, 34], [6, 32]], RANGER.d, { sw: 0 }));
  s.add(poly(body, 'none', { sw: 3.5 }));
  s.add(line(10, 21, 40, 19.5, '#5FD07F', 1.8));
  s.add(rect(28, 18, 4, 12, C.orange, { sw: 2 }), rect(34, 18, 4, 12, C.orange, { sw: 2 }));
  s.add(rect(16, 38, 6, 6, C.cyan, { sw: 2 }));
  s.add(circle(54, 26, 8, ST.m, { sw: 3 }), circle(54, 26, 4.5, C.white, { sw: 2, stroke: C.cyan }));
}));
put('wand', icon((s) => {
  s.add(g('rotate(30 32 34)',
    rect(29, 24, 6, 36, MAGE.d, { sw: 3 }), line(29.5, 46, 34.5, 46, C.gold, 2),
    poly([[25, 22], [39, 22], [36, 30], [28, 30]], ST.m, { sw: 3 }),
    poly(ngon(32, 61, 3.5, 6), C.gold, { sw: 2 }),
  ));
  s.add(s.glow(26, 14, 16, C.gold, 0.6));
  s.add(ellipse(26, 15, 13, 4.5, 'none', { sw: 2, stroke: C.gold, dash: '5 3' }));
  s.add(poly([[26, 3], [33, 13], [26, 25], [19, 13]], C.gold, { sw: 3 }), poly([[26, 3], [33, 13], [26, 25]], '#E0A800', { sw: 0 }), poly([[26, 3], [33, 13], [26, 25], [19, 13]], 'none', { sw: 3 }));
  s.add(line(22, 12, 25, 7, C.white, 1.8));
}));
put('scepter', icon((s) => {
  s.add(g('rotate(28 32 32)',
    rect(29, 24, 6, 38, MAGE.m, { sw: 3 }), line(29.5, 36, 34.5, 36, C.gold, 2.5), line(29.5, 50, 34.5, 50, C.gold, 2.5),
    poly([[30, 62], [34, 62], [32, 66]], C.gold, { sw: 2 }),
    s.glow(32, 13, 16, '#B266FF', 0.6),
    poly([[32, 1], [38, 12], [32, 24], [26, 12]], '#B266FF', { sw: 3 }), poly([[32, 1], [38, 12], [32, 24]], MAGE.m, { sw: 0 }), poly([[32, 1], [38, 12], [32, 24], [26, 12]], 'none', { sw: 3 }),
    poly([[22, 8], [26, 18], [32, 24], [38, 18], [42, 8], [44, 22], [36, 28], [28, 28], [20, 22]], C.gold, { sw: 3 }),
    line(29, 9, 31, 5, C.white, 1.6),
  ));
}));

// =============================================================== GIÁP (thép trung tính + cyan)
put('helmet', icon((s) => {
  const h = [[32, 6], [48, 12], [55, 28], [50, 46], [40, 56], [24, 56], [14, 46], [9, 28], [16, 12]];
  s.add(poly([[29, 2], [35, 2], [36, 12], [28, 12]], ST.d, { sw: 2.5 }));
  s.add(cel(s, h, ST.m, ST.d));
  s.add(polyline([[16, 16], [24, 10], [31, 8]], ST.hi, 2));
  s.add(s.glow(32, 32, 22, C.cyan, 0.4, 10));
  s.add(poly([[11, 27], [53, 27], [50, 38], [14, 38]], C.cyan, { sw: 3 }), line(16, 30, 36, 30, C.white, 2));
  s.add(poly([[22, 44], [42, 44], [38, 52], [26, 52]], ST.dk, { sw: 2.5 }), line(28, 48, 31, 48, C.cyan, 2), line(33, 48, 36, 48, C.cyan, 2));
}));
put('armor', icon((s) => {
  const t = [[16, 10], [48, 10], [52, 30], [44, 58], [20, 58], [12, 30]];
  s.add(cel(s, t, ST.m, ST.d));
  s.add(polyline([[20, 14], [32, 30], [44, 14]], C.ink, 2.2), polyline([[22, 46], [42, 46]], C.ink, 2), line(26, 12, 38, 12, ST.hi, 2));
  s.add(poly([[2, 18], [18, 12], [24, 22], [20, 32], [6, 32]], ST.hi, { sw: 3 }), poly([[62, 18], [46, 12], [40, 22], [44, 32], [58, 32]], ST.m, { sw: 3 }));
  s.add(line(6, 24, 20, 20, ST.d, 1.8), line(58, 24, 44, 20, ST.dk, 1.8));
  s.add(hexGem(s, 32, 34, 6, C.cyan));
  s.add(rect(26, 49, 12, 5, ST.dk, { sw: 2 }));
}));
put('belt', icon((s) => {
  s.add(rect(4, 25, 56, 15, ST.dk, { sw: 3.5 }), line(6, 28.5, 58, 28.5, ST.d, 2));
  s.add(rect(4, 22, 14, 21, ST.m, { sw: 3 }), rect(46, 22, 14, 21, ST.d, { sw: 3 }));
  s.add(line(8, 30, 14, 30, C.cyan, 2), line(50, 30, 56, 30, C.cyan, 2));
  s.add(poly(ngon(32, 32, 14, 6, 0), ST.m, { sw: 3.5 }));
  s.add(hexGem(s, 32, 32, 8, C.cyan));
}));
put('pants', icon((s) => {
  const p = [[14, 6], [50, 6], [52, 58], [36, 58], [33, 26], [31, 26], [28, 58], [12, 58]];
  s.add(cel(s, p, ST.m, ST.d));
  s.add(rect(12, 4, 40, 8, ST.dk, { sw: 3 }), rect(28, 5, 8, 6, C.cyan, { sw: 2 }));
  s.add(poly([[15, 14], [28, 14], [28, 28], [16, 28]], ST.hi, { sw: 2.5 }), poly([[36, 14], [49, 14], [48, 28], [36, 28]], ST.m, { sw: 2.5 }));
  s.add(rect(13, 38, 16, 7, ST.dk, { sw: 2.5 }), rect(36, 38, 16, 7, ST.dk, { sw: 2.5 }));
  s.add(line(16, 41.5, 26, 41.5, C.cyan, 2), line(39, 41.5, 49, 41.5, C.cyan, 2));
}));
put('gloves', icon((s) => {
  const f = [[8, 22], [40, 12], [52, 18], [54, 36], [28, 46], [12, 40]];
  s.add(poly([[50, 18], [60, 14], [62, 30], [54, 34]], ST.d, { sw: 3 }));
  s.add(cel(s, f, ST.m, ST.d, 36));
  s.add(line(12, 26, 38, 17, ST.hi, 2));
  s.add(hexGem(s, 30, 30, 6.5, C.cyan));
  s.add(poly([[16, 44], [34, 40], [38, 58], [18, 60]], ST.dk, { sw: 3 }), line(20, 50, 34, 47, C.cyan, 2));
}));
put('boots', icon((s) => {
  s.add(s.glow(16, 58, 10, C.orange, 0.7), poly([[12, 54], [16, 63], [20, 54]], C.orange, { sw: 1.5 }));
  const b = [[20, 4], [42, 4], [42, 34], [58, 44], [58, 56], [10, 56], [12, 38]];
  s.add(rect(18, 2, 26, 6, ST.hi, { sw: 3 }));
  s.add(cel(s, b, ST.m, ST.d, 34));
  s.add(poly([[6, 30], [14, 28], [14, 46], [6, 48]], ST.d, { sw: 3 }));
  s.add(rect(10, 50, 50, 8, ST.dk, { sw: 3 }));
  s.add(line(24, 16, 38, 16, C.cyan, 2.2), line(24, 26, 38, 26, C.cyan, 2.2), line(20, 54, 30, 54, C.cyan, 2), line(36, 54, 50, 54, C.cyan, 2));
}));
put('shield', icon((s) => {
  const h = ngon(32, 32, 28, 6, -90);
  s.add(cel(s, h, ST.m, ST.d));
  s.add(polyline([h[5], h[0], h[1]], ST.hi, 2));
  s.add(poly(ngon(32, 32, 18, 6, -90), 'none', { sw: 3, stroke: C.cyan }));
  s.add(hexGem(s, 32, 32, 8, C.cyan));
}));
put('ring', icon((s) => {
  const o = ngon(32, 40, 20, 8, -67.5);
  const i = ngon(32, 40, 12, 8, -67.5);
  const d = `M${o.map((p) => p.join(' ')).join(' L')}Z M${i.map((p) => p.join(' ')).join(' L')}Z`;
  s.add(`<path d="${d}" fill="${ST.m}" fill-rule="evenodd" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"/>`);
  s.add(polyline([o[5], o[6], o[7]], ST.hi, 2));
  s.add(rect(24, 14, 16, 8, ST.d, { sw: 3 }));
  s.add(s.glow(32, 12, 16, C.cyan, 0.6), poly(ngon(32, 12, 9, 6), C.cyan, { sw: 3 }), poly(ngon(32, 12, 4, 6), '#C8F7FF', { sw: 0 }));
}));
put('necklace', icon((s) => {
  s.add(polyline([[10, 4], [18, 26], [32, 38], [46, 26], [54, 4]], C.ink, 6), polyline([[10, 4], [18, 26], [32, 38], [46, 26], [54, 4]], ST.m, 3, { dash: '4 2.5' }));
  s.add(rect(29, 34, 6, 6, ST.d, { sw: 2 }));
  s.add(s.glow(32, 50, 18, C.cyan, 0.55));
  s.add(poly([[32, 38], [44, 50], [32, 62], [20, 50]], ST.m, { sw: 3.5 }));
  s.add(poly([[32, 42], [40, 50], [32, 58], [24, 50]], C.cyan, { sw: 2.5 }), poly([[32, 46], [36, 50], [32, 54], [28, 50]], '#C8F7FF', { sw: 0 }));
}));

// =============================================================== HUY HIỆU BỘ
function setBadge(s, frame, frameD, inner, glowCol) {
  s.add(s.glow(32, 32, 30, glowCol, 0.35));
  const h = ngon(32, 32, 29, 6, -90);
  s.add(cel(s, h, frame, frameD));
  s.add(poly(ngon(32, 32, 22, 6, -90), inner, { sw: 3 }));
  s.add(polyline([h[5], h[0], h[1]], mix(frame, '#FFFFFF', 0.5), 2));
}
put('set_dawn_guard', icon((s) => {
  setBadge(s, '#E58A1F', '#B8620E', '#2A1A12', C.gold);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    s.add(g(`rotate(${(k * 45)} 32 32)`, poly([[29, 15], [35, 15], [34, 21], [30, 21]], C.gold, { sw: 2 })));
  }
  s.add(circle(32, 32, 10, C.gold, { sw: 3 }), circle(32, 32, 5, '#FFF2B0'));
  s.add(poly([[22, 44], [42, 44], [40, 48], [24, 48]], '#E58A1F', { sw: 2 }));
}));
put('set_wind_traveler', icon((s) => {
  setBadge(s, '#1E8F7A', '#146A5A', '#0F2A24', C.lime);
  s.add(path('M16 26 Q30 20 42 26 Q50 30 46 36', 'none', { sw: 3.5, stroke: C.lime }));
  s.add(path('M14 34 Q28 30 40 36', 'none', { sw: 3.5, stroke: C.lime }));
  s.add(path('M20 42 Q32 40 44 44 Q50 46 48 50', 'none', { sw: 3, stroke: '#D8FFB0' }));
  s.add(poly([[42, 18], [52, 24], [44, 28]], C.orange, { sw: 2 }));
}));
put('set_star', icon((s) => {
  setBadge(s, MAGE.m, MAGE.d, '#1A1240', C.gold);
  s.add(ellipse(32, 34, 20, 7, 'none', { sw: 2, stroke: C.gold, dash: '5 3' }));
  s.add(poly(star(32, 31, 15, 5, 4), C.gold, { sw: 2.5 }), poly(star(32, 31, 6, 2.2, 4), '#FFF2B0', { sw: 0 }));
  for (const [x, y] of [[14, 36], [50, 32], [32, 41]]) s.add(circle(x, y, 2.6, C.gold, { sw: 1.5 }));
}));

// =============================================================== TIÊU HAO
function tube(s, liquid, dark, sym) {
  s.add(s.glow(32, 36, 26, liquid, 0.35));
  s.add(rect(18, 4, 28, 9, ST.m, { sw: 3.5 }), line(21, 7, 34, 7, ST.hi, 1.8));
  s.add(rect(14, 50, 36, 10, ST.m, { sw: 3.5 }), rect(32, 51, 17, 8, ST.d, { op: 0.6 }));
  s.add(rect(17, 13, 30, 37, '#2A3350', { sw: 3.5 }));
  s.add(rect(20, 20, 24, 28, liquid), rect(32, 20, 12, 28, dark));
  s.add(line(20, 20, 44, 20, mix(liquid, '#FFFFFF', 0.6), 2));
  s.add(rect(17, 13, 30, 37, 'none', { sw: 3.5 }));
  s.add(line(22, 24, 22, 44, C.white, 2, { op: 0.75 }));
  s.add(sym);
}
put('potion_hp', icon((s) => tube(s, '#FF5A3C', '#C8341E', poly([[29, 26], [35, 26], [35, 31], [40, 31], [40, 37], [35, 37], [35, 42], [29, 42], [29, 37], [24, 37], [24, 31], [29, 31]], C.white, { sw: 2.5 }))));
// K-260101-364: cùng dáng thoi với bình năng lượng trên HUD (icons_core) để bé nhận ra cùng một món; không viền sáng như các hình Balo khác.
put('potion_mana', icon((s) => { s.add(s.glow(32, 38, 28, C.cyan, 0.35)); s.body.push('<g transform="translate(32 33) scale(0.92) translate(-32 -32)">'); manaFlask(s, { rim: false, sw: 4, cap: ST.m }); s.body.push('</g>'); }));
put('lantern', icon((s) => {
  s.add(s.glow(52, 30, 22, C.gold, 0.55));
  s.add(poly([[44, 18], [62, 10], [62, 50], [44, 42]], C.gold, { sw: 0, op: 0.35 }));
  s.add(line(18, 6, 34, 6, C.ink, 5), line(18, 6, 34, 6, ST.d, 2.5), line(18, 6, 18, 14, C.ink, 4), line(34, 6, 34, 14, C.ink, 4));
  const b = [[6, 14], [44, 14], [46, 18], [46, 46], [44, 50], [6, 50], [4, 46], [4, 18]];
  s.add(cel(s, b, ST.m, ST.d, 26, 3.5));
  s.add(rect(10, 22, 22, 18, '#2A3350', { sw: 2.5 }));
  for (const y of [27, 31, 35]) s.add(line(13, y, 29, y, ST.m, 2));
  s.add(poly([[44, 18], [54, 14], [54, 50], [44, 46]], C.gold, { sw: 3 }), line(48, 20, 48, 42, '#FFF2B0', 2));
  s.add(rect(8, 50, 6, 8, ST.dk, { sw: 2.5 }), rect(36, 50, 6, 8, ST.dk, { sw: 2.5 }));
  s.add(circle(37, 30, 2.4, C.gold, { sw: 1.5 }));
}));
put('wind_boots', icon((s) => {
  for (const [y, x0] of [[20, 2], [28, 6], [36, 2]]) s.add(line(x0, y, x0 + 10, y, C.orange, 3));
  s.add(s.glow(12, 50, 12, C.orange, 0.7), poly([[4, 42], [16, 46], [16, 54], [2, 56], [8, 50]], C.gold, { sw: 2 }));
  const b = [[22, 4], [42, 4], [42, 32], [58, 42], [60, 54], [16, 54], [18, 34]];
  s.add(cel(s, b, ST.m, ST.d, 36, 3.5));
  s.add(rect(20, 2, 24, 6, ST.hi, { sw: 3 }));
  s.add(poly([[26, 14], [40, 10], [40, 14], [26, 18]], C.orange, { sw: 2 }), poly([[26, 22], [40, 18], [40, 22], [26, 26]], C.orange, { sw: 2 }));
  s.add(poly([[44, 26], [58, 18], [56, 30]], C.orange, { sw: 2.5 }));
  s.add(rect(14, 52, 48, 8, ST.dk, { sw: 3 }), line(20, 56, 54, 56, C.orange, 2));
}));
put('bubble_shield', icon((s) => {
  s.add(s.glow(32, 34, 30, C.cyan, 0.4));
  s.add(path('M6 46 Q6 8 32 8 Q58 8 58 46Z', C.cyan, { sw: 3.5, op: 0.35 }));
  for (const [x, y] of [[22, 22], [42, 22], [32, 32], [16, 36], [48, 36]]) s.add(poly(ngon(x, y, 7, 6, 0), 'none', { sw: 1.8, stroke: '#C8F7FF' }));
  s.add(path('M6 46 Q6 8 32 8 Q58 8 58 46', 'none', { sw: 3.5 }), path('M12 34 Q14 16 30 13', 'none', { sw: 2.5, stroke: C.white }));
  s.add(poly([[4, 46], [60, 46], [56, 58], [8, 58]], ST.m, { sw: 3.5 }), poly([[32, 46], [60, 46], [56, 58], [32, 58]], ST.d, { sw: 0, op: 0.6 }), poly([[4, 46], [60, 46], [56, 58], [8, 58]], 'none', { sw: 3.5 }));
  s.add(poly([[24, 50], [40, 50], [38, 54], [26, 54]], C.cyan, { sw: 2 }));
}));
put('firefly_compass', icon((s) => {
  s.add(line(46, 10, 52, 2, C.ink, 4), line(46, 10, 52, 2, ST.m, 2));
  const b = [[6, 12], [58, 12], [58, 56], [6, 56]];
  s.add(cel(s, b, ST.m, ST.d, 40, 3.5));
  s.add(rect(11, 17, 42, 28, '#0F2418', { sw: 2.5 }));
  s.add(s.glow(32, 31, 18, C.lime, 0.4));
  s.add(circle(32, 31, 11, 'none', { sw: 1.8, stroke: C.lime }), circle(32, 31, 5, 'none', { sw: 1.4, stroke: C.lime, op: 0.6 }));
  s.add(line(19, 31, 45, 31, C.lime, 1.2, { op: 0.7 }), line(32, 19, 32, 43, C.lime, 1.2, { op: 0.7 }));
  s.add(line(32, 31, 42, 21, C.white, 2.5), poly([[44, 19], [37, 21], [42, 26]], C.white, { sw: 0 }));
  s.add(circle(40, 23, 3, C.lime, { sw: 1.5 }));
  s.add(rect(12, 48, 8, 4, C.orange, { sw: 1.5 }), rect(23, 48, 8, 4, C.cyan, { sw: 1.5 }), line(36, 50, 52, 50, C.lime, 3));
}));
put('stabilizer_charm', icon((s) => {
  s.add(ellipse(32, 58, 22, 5, 'none', { sw: 2.5, stroke: C.cyan }), s.glow(32, 58, 22, C.cyan, 0.35, 6));
  s.add(poly([[26, 40], [38, 40], [32, 60]], ST.d, { sw: 3 }));
  const h = ngon(32, 22, 20, 6, -90);
  s.add(cel(s, h, ST.m, ST.d));
  s.add(rect(10, 26, 44, 7, C.cyan, { sw: 2.5 }));
  s.add(s.glow(32, 18, 12, C.gold, 0.6));
  for (let k = 0; k < 8; k++) s.add(g(`rotate(${k * 45} 32 18)`, rect(30.5, 9, 3, 4, C.gold)));
  s.add(circle(32, 18, 5.5, C.gold, { sw: 2.5 }), circle(32, 18, 2, '#FFF2B0'));
}));

// =============================================================== NGUYÊN LIỆU 5 vùng × (shard, core, badge)
const REG = {
  forest: { mat: '#6B7590', matD: '#4A5370', acc: C.lime, accD: '#5FB01E', extra: 'moss', sym: 'leaf', enamel: '#2F8F4E' },
  crystal_mine: { mat: '#3B4560', matD: '#262E45', acc: C.cyan, accD: '#1597B8', extra: 'crystal', sym: 'crystal', enamel: '#7A3CC4', core: '#B266FF', coreD: '#7A3CC4' },
  mist_swamp: { mat: '#2E6A5A', matD: '#1F4A40', acc: '#FF4D8D', accD: '#C42A62', extra: 'mist', sym: 'drop', enamel: '#1F5A55' },
  gear_citadel: { mat: '#B87333', matD: '#8A5222', acc: '#FF4D2E', accD: '#C42A14', extra: 'rivet', sym: 'gear', enamel: '#7A2A1A' },
  sun_moon_castle: { mat: '#E6E9F5', matD: '#B9BFD3', acc: '#E6B84A', accD: '#B88A20', extra: 'gold', sym: 'sunmoon', enamel: '#2B1E6B' },
};
function symbol(s, kind, cx, cy, r, col) {
  switch (kind) {
    case 'leaf':
      return path(`M${cx} ${cy - r} Q${cx + r} ${cy - r * 0.2} ${cx} ${cy + r} Q${cx - r} ${cy - r * 0.2} ${cx} ${cy - r}Z`, col, { sw: 2 }) + line(cx, cy - r * 0.6, cx, cy + r * 0.8, C.ink, 1.4);
    case 'crystal':
      return poly([[cx, cy - r], [cx + r * 0.55, cy - r * 0.35], [cx + r * 0.4, cy + r], [cx - r * 0.4, cy + r], [cx - r * 0.55, cy - r * 0.35]], col, { sw: 2 }) + line(cx, cy - r, cx, cy + r, C.ink, 1.2, { op: 0.6 });
    case 'drop':
      return path(`M${cx} ${cy - r} Q${cx + r * 0.9} ${cy + r * 0.1} ${cx + r * 0.7} ${cy + r * 0.5} Q${cx} ${cy + r * 1.3} ${cx - r * 0.7} ${cy + r * 0.5} Q${cx - r * 0.9} ${cy + r * 0.1} ${cx} ${cy - r}Z`, col, { sw: 2 }) + path(`M${cx - r * 0.35} ${cy + r * 0.3} q${r * 0.35} ${r * 0.3} ${r * 0.7} 0`, 'none', { sw: 1.5, stroke: C.white });
    case 'gear': {
      const pts = [];
      for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; const rr = k % 2 ? r * 0.72 : r; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
      return poly(pts, col, { sw: 2 }) + circle(cx, cy, r * 0.32, C.ink);
    }
    case 'sunmoon':
      return circle(cx, cy, r, '#2B1E6B', { sw: 2 }) + path(`M${cx} ${cy - r} A${r} ${r} 0 0 0 ${cx} ${cy + r}Z`, col, { sw: 0 }) + circle(cx, cy, r, 'none', { sw: 2 });
  }
  return '';
}
function shard(s, R) {
  const pts = [[14, 12], [30, 6], [50, 10], [56, 28], [50, 50], [34, 58], [16, 52], [8, 34]];
  s.add(s.glow(32, 32, 28, R.acc, 0.3));
  s.add(poly(pts.map(([x, y]) => [x + 2, y + 3]), R.matD, { sw: 4 }));
  s.add(poly(pts, R.mat, { sw: 4 }));
  s.add(poly([[32, 8], [50, 10], [56, 28], [50, 50], [36, 57]], R.matD, { sw: 0, op: 0.6 }));
  s.add(poly(pts, 'none', { sw: 4 }));
  s.add(polyline([[16, 16], [29, 10]], mix(R.mat, '#FFFFFF', 0.55), 2.2));
  // đường nứt năng lượng
  const crack = [[34, 8], [28, 22], [36, 30], [26, 42], [32, 56]];
  s.add(polyline(crack, C.ink, 6), polyline(crack, R.acc, 3.2));
  if (R.extra === 'moss') s.add(path('M10 32 Q14 22 22 24 Q20 32 12 38Z', '#2F8F4E', { sw: 2.5 }), path('M44 48 Q50 40 54 44 Q52 50 46 52Z', '#2F8F4E', { sw: 2 }));
  if (R.extra === 'crystal') s.add(poly([[44, 14], [48, 2], [53, 16]], C.cyan, { sw: 2.5 }), poly([[12, 40], [6, 32], [16, 34]], '#B266FF', { sw: 2.5 }));
  if (R.extra === 'mist') s.add(circle(44, 22, 3, R.acc, { sw: 1.5 }), circle(42, 40, 2.2, R.acc, { sw: 1.5 }), path('M2 56 Q12 50 22 56 T44 56', 'none', { sw: 2.5, stroke: '#BFE3DA', op: 0.8 }));
  if (R.extra === 'rivet') for (const [x, y] of [[18, 18], [44, 16], [48, 40], [18, 46]]) s.add(circle(x, y, 2.4, '#E8B080', { sw: 1.5 }));
  if (R.extra === 'gold') s.add(polyline([[14, 12], [30, 6], [50, 10]], R.acc, 3), circle(44, 34, 5, '#2B1E6B', { sw: 2 }), path('M44 29 A5 5 0 0 1 44 39Z', R.acc, { sw: 0 }));
}
function core(s, R) {
  const col = R.core ?? R.acc, colD = R.coreD ?? R.accD;
  s.add(s.glow(32, 32, 30, col, 0.4));
  // giá kẹp thép hai bên
  s.add(poly([[4, 18], [14, 14], [14, 50], [4, 46]], ST.d, { sw: 3.5 }), poly([[60, 18], [50, 14], [50, 50], [60, 46]], ST.dk, { sw: 3.5 }));
  s.add(rect(10, 20, 6, 3, col), rect(48, 41, 6, 3, col));
  const h = ngon(32, 32, 22, 6, -90);
  s.add(poly(ngon(32, 32, 26, 6, -90), ST.m, { sw: 4 }));
  s.add(cel(s, h, col, colD, 32, 3));
  s.add(poly(ngon(32, 32, 13, 6, -90), '#141A2E', { sw: 2.5, op: 0.55 }));
  s.add(symbol(s, R.sym, 32, 32, 8.5, mix(col, '#FFFFFF', 0.45)));
  s.add(polyline([h[5], h[0], h[1]], mix(col, '#FFFFFF', 0.6), 2));
}
function badge(s, R) {
  s.add(poly([[20, 40], [28, 44], [24, 62], [18, 56], [12, 60]], R.acc, { sw: 3 }), poly([[44, 40], [36, 44], [40, 62], [46, 56], [52, 60]], R.accD, { sw: 3 }));
  const o = ngon(32, 28, 25, 8, -67.5);
  s.add(cel(s, o, '#C9D1DE', '#8E97A8'));
  s.add(polyline([o[5], o[6], o[7]], '#F2F6FF', 2));
  for (const p of o) s.add(circle(p[0] * 0.86 + 32 * 0.14, p[1] * 0.86 + 28 * 0.14, 1.4, ST.dk));
  s.add(poly(ngon(32, 28, 16, 8, -67.5), R.enamel, { sw: 3 }));
  s.add(symbol(s, R.sym, 32, 28, 9, R.sym === 'sunmoon' ? R.acc : R.acc));
}
for (const [name, R] of Object.entries(REG)) {
  put(`mat_${name}_shard`, icon((s) => shard(s, R)));
  put(`mat_${name}_core`, icon((s) => core(s, R)));
  put(`mat_${name}_badge`, icon((s) => badge(s, R)));
}

// =============================================================== SÁCH & CÔNG THỨC
put('skill_book', icon((s) => {
  s.add(s.glow(34, 32, 26, C.cyan, 0.3));
  s.add(poly([[14, 8], [52, 4], [56, 52], [18, 58]], '#E9E2C8', { sw: 3.5 }));
  s.add(poly([[8, 10], [46, 6], [50, 56], [12, 60]], '#2F6BFF', { sw: 4 }));
  s.add(poly([[8, 10], [16, 9], [20, 59], [12, 60]], '#1E4BC2', { sw: 3 }));
  s.add(polyline([[22, 12], [42, 10]], '#8FB0FF', 2));
  s.add(poly(ngon(32, 33, 12, 6, -90), '#141A2E', { sw: 3 }), poly(ngon(32, 33, 12, 6, -90), 'none', { sw: 1.8, stroke: C.cyan }));
  s.add(path('M27 28 L37 28 L37 34 Q32 40 27 34Z', C.cyan, { sw: 1.8 }));
  s.add(polyline([[48, 10], [52, 56]], C.cyan, 2));
}));
put('book_page', icon((s) => {
  const p = [[12, 4], [44, 4], [54, 14], [54, 40], [48, 44], [54, 50], [52, 60], [12, 60]];
  s.add(cel(s, p, '#EEF2FA', '#C9D1DE', 40, 3.5));
  s.add(poly([[44, 4], [44, 14], [54, 14]], '#C9D1DE', { sw: 2.5 }));
  for (const [y, w] of [[18, 26], [25, 30], [32, 22], [39, 28]]) s.add(line(18, y, 18 + w, y, '#2F6BFF', 3));
  s.add(poly(ngon(22, 50, 6, 6), C.cyan, { sw: 2.5 }));
}));
put('recipe_scroll', icon((s) => {
  s.add(rect(4, 8, 52, 42, ST.d, { sw: 3.5 }));
  s.add(rect(9, 13, 42, 32, '#123B8C', { sw: 2.5 }));
  for (let x = 15; x < 51; x += 7) s.add(line(x, 14, x, 44, '#2F6BFF', 1, { op: 0.6 }));
  for (let y = 19; y < 45; y += 7) s.add(line(10, y, 50, y, '#2F6BFF', 1, { op: 0.6 }));
  s.add(s.glow(30, 29, 14, C.cyan, 0.4));
  s.add(poly([[22, 18], [26, 18], [30, 22], [34, 18], [38, 18], [42, 24], [38, 27], [38, 40], [22, 40], [22, 27], [18, 24]], 'none', { sw: 2, stroke: C.cyan }));
  s.add(rect(20, 50, 20, 6, ST.dk, { sw: 2.5 }));
  // bánh răng góc
  const pts = [];
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; const rr = k % 2 ? 7.5 : 10.5; pts.push([50 + Math.cos(a) * rr, 50 + Math.sin(a) * rr]); }
  s.add(poly(pts, ST.m, { sw: 2.5 }), circle(50, 50, 3.5, ST.dk, { sw: 2 }));
}));

// =============================================================== ẤN KỸ NĂNG (progression.skillBooks.runes → khóa kho `rune:<id>`)
// Đá ấn lục giác (đá đen, viền vàng, cel nửa phải) + ký hiệu khắc phát sáng — mỗi ấn một hình ký hiệu riêng.
const runeStone = (s, col, glyph) => {
  s.add(s.glow(32, 32, 30, col, 0.4));
  s.add(cel(s, ngon(32, 32, 27, 6, -90), '#2E3456', '#1E2340', 32, 4));
  s.add(poly(ngon(32, 32, 27, 6, -90), 'none', { sw: 2, stroke: '#E6B84A' }));
  s.add(poly(ngon(32, 32, 19, 6, -90), 'none', { sw: 1.5, stroke: col, op: 0.55 }));
  for (const [x, y] of ngon(32, 32, 23, 6, -90)) s.add(circle(x, y, 1.6, '#FFD23F'));
  glyph(s);
};
put('rune_stun', icon((s) => runeStone(s, C.gold, (s) => {
  s.add(poly(star(32, 32, 15, 6, 8, -90), C.gold, { sw: 2.5 }), poly(star(32, 32, 7, 3, 4, -45), '#FFF6C8', { sw: 0 }));
})));
put('rune_heal', icon((s) => runeStone(s, C.lime, (s) => {
  const p = [[27, 18], [37, 18], [37, 27], [46, 27], [46, 37], [37, 37], [37, 46], [27, 46], [27, 37], [18, 37], [18, 27], [27, 27]];
  s.add(poly(p, C.lime, { sw: 2.5 }), rect(29, 20, 3, 24, '#E8FFD0', { op: 0.8 }));
})));
put('rune_thrift', icon((s) => runeStone(s, C.cyan, (s) => {
  s.add(path('M28 14 Q36 26 36 33 A8 8 0 0 1 20 33 Q20 26 28 14Z', C.cyan, { sw: 2.5 }), path('M24 31 Q24 27 27 23', 'none', { sw: 1.5, stroke: '#DDFBFF' }));
  s.add(rect(36, 38, 12, 5, '#FF7A1A', { sw: 2 }));
})));
put('rune_wide', icon((s) => runeStone(s, C.cyan, (s) => {
  s.add(circle(32, 32, 3.5, C.white, { sw: 1.5 }));
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2 + Math.PI / 4;
    const c = Math.cos(a), si = Math.sin(a);
    const tx = 32 + c * 16, ty = 32 + si * 16;
    s.add(line(32 + c * 6, 32 + si * 6, tx - c * 3, ty - si * 3, C.ink, 5), line(32 + c * 6, 32 + si * 6, tx - c * 3, ty - si * 3, C.cyan, 2.5));
    s.add(poly([[tx + c * 3, ty + si * 3], [tx - c * 4 - si * 5, ty - si * 4 + c * 5], [tx - c * 4 + si * 5, ty - si * 4 - c * 5]], C.cyan, { sw: 1.8 }));
  }
})));

// =============================================================== ĐỒ SƯU TẦM (tem, la bàn, danh hiệu, skin pet, trang trí) — vẽ trong collectibles.mjs
addCollectibleIcons(put, icon);

// =============================================================== BỘ VÙNG (sets.json `regionId`) — set_<setId>_<slot>, vẽ trong set_regions.mjs
addRegionSetIcons(put, icon, { cel, symbol });
// BỘ NGHỀ (sets.json `classAffinity`) + NHẪN mọi bộ vùng — set_<setId>_<slot>, vẽ trong set_class.mjs (K-251227-188)
addClassSetIcons(put, icon, { cel });
addRegionSetRings(put, icon, { cel });
// ÁO CHOÀNG: `cloak` (chung) + set_<setId>_cloak cho 8 bộ — chờ ô/mẫu món của Dev để nối
addCloakIcons(put, icon, { cel });
// VŨ KHÍ + KHIÊN của 8 bộ — set_<setId>_<loại>, vẽ trong set_weapons.mjs (K-251227-211)
addSetWeaponIcons(put, icon, { cel, symbol });
// BỘ BÓNG ĐÊM SAO (Sát Thủ, hệ Ám) — 9 ô đồ + 3 vũ khí, vẽ trong set_shadow_star.mjs (K-251231-577)
addShadowStarIcons(put, icon, { cel });
// VŨ KHÍ CHUNG Sát Thủ + Dược Sĩ và 2 BỘ DƯỢC SĨ (Y dược, Độc dược) — vẽ trong set_alchemist.mjs (K-251231-737)
addCls23WeaponIcons(put, icon, { cel });
addAlchemistSetIcons(put, icon, { cel });

cleanDir(OUT);
for (const [n, svg] of Object.entries(files)) writeArt(`${OUT}/${n}.svg`, svg);
writeArt(`spec/${ATLAS}.json`, JSON.stringify({ atlas: ATLAS, bundle: 'core' }, null, 2) + '\n');
console.log(`${ATLAS}: ${Object.keys(files).length} icon`);
