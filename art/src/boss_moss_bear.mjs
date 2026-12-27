// Sinh Boss 1 · Gấu Rêu (bảng Design/05-boss/boss-1-gau-reu/boss-1-moss-bear.dc.html, option A "Gấu Xe Tăng Rêu"):
//   GĐ1 Dạng Xe Tăng (4 chân, mai rêu, 2 ống xả khói tím)  → clip gốc idle/move/telegraph_*/attack_*/hurt/stunned
//   GĐ2 Dạng Chiến Đấu (đứng 2 chân, cửa giáp ngực mở lộ lõi tím, bệ pháo vai) → clip *_p2 + roar + defeat
// Pipeline chỉ nhận khung sprite 128×128, neo chân (64,112) → boss cao ~105px trong khung; game phóng to
// khi đặt (boss 3×3 ô theo bảng Hoạt ảnh). Hướng side = nhìn phải.
// Ánh xạ clip ↔ đòn trên bảng: slam = Dậm Xích, charge = Húc Lao, roar = Pháo Bào Tử (GĐ2),
// phase_change = biến hình, stunned = choáng sau khi đâm cột/tường, defeat = thanh tẩy.
// Chạy: node art/src/boss_moss_bear.mjs
import { Svg, C, poly, path, line, polyline, circle, ellipse, rect, g, gOp, ngon, star, bolt, rng, mix, writeArt, cleanDir, nn } from './lib.mjs';
/** Lớp HD (IN-53b lô 3, K-251227-165): dải sáng–tối trên thân; tắt = ảnh phẳng như cũ. */
const HD = true;

const ATLAS = 'boss_moss_bear';
const GROUND = 112;
const CX = 64;
const F3 = ['down', 'side', 'up'];

const BASE = {
  body: '#4A5372', bodyD: '#30374F', bodyHi: '#8C97AD',
  head: '#7A849C', headD: '#565F78', headHi: '#C3CBDB',
  moss: '#2F8F4E', mossD: '#1F5F38', mossHi: '#5FCB6E',
  foot: '#B4BDCF', footD: '#7B859B',
  leg: '#2B3149', legD: '#1D2236',
  pipe: '#8C97AD', pipeD: '#5B6478',
  neon: C.toxic, vein: C.lime, visor: C.eye, crack: C.toxic,
};
// Sau thanh tẩy: lõi + kính cyan, rêu xanh tươi, không còn vết nứt tím.
const PURE = { ...BASE, neon: C.cyan, visor: C.cyan, crack: C.lime, moss: '#3FAF5E', mossD: '#2A7A44' };
const WHITE_KEYS = ['body', 'bodyD', 'bodyHi', 'head', 'headD', 'moss', 'mossD', 'foot', 'footD', 'leg', 'legD', 'pipe', 'pipeD'];
const flashPal = (P) => Object.fromEntries(Object.entries(P).map(([k, v]) => [k, WHITE_KEYS.includes(k) ? '#FFFFFF' : v]));

// ---------------------------------------------------------------- tư thế
function pose(over = {}) {
  return {
    bob: 0, phase: null, crouch: 0, visor: 1, red: 0, raise: 0, lunge: 0, headDown: 0, smoke: 0,
    flash: false, sparks: false, stun: -1, hatch: 0, core: 0.4, doors: 1, cannon: 0.25, cannonOut: 1,
    recoil: 0, sit: 0, lean: 0, fx: null, shake: 0, ...over,
  };
}

function tankPose(clip, i) {
  switch (clip) {
    case 'idle': return pose({ bob: [0, 1, 0, -0.5][i], smoke: [0.3, 0.5, 0.2, 0][i], visor: i === 2 ? 0.55 : 1, idle: i });
    case 'move': return pose({ phase: (i / 6) * Math.PI * 2, bob: [0, 1.5, 0.5, 0, 1.5, 0.5][i], smoke: 0.25 });
    case 'telegraph_slam': { const t = (i + 1) / 4; return pose({ raise: t, red: t, visor: 1, core: 0.4 + t * 0.3, fx: 'charge_ring', t }); }
    case 'attack_slam': return pose({ raise: [0.6, 0, 0, 0][i], crouch: [0, 0.8, 0.5, 0.2][i], red: [1, 0.8, 0.3, 0][i], fx: ['', 'slam', 'slam_fade', ''][i] });
    case 'telegraph_charge': { const t = (i + 1) / 3; return pose({ crouch: t * 0.8, headDown: t, red: t, smoke: t, lunge: -3 * t }); }
    case 'attack_charge': return pose({ phase: (i / 4) * Math.PI * 2, bob: [0, 2, 0, 2][i], headDown: 1, red: 1, lunge: 7, smoke: 0.6, fx: 'speed', fi: i });
    case 'hurt': return pose({ flash: i === 0, sparks: true, lunge: i === 0 ? -5 : -3, visor: i === 0 ? 1 : 0.5, bob: 1 });
    case 'stunned': return pose({ stun: i, crouch: 0.5, visor: i % 2 ? 0.25 : 0.8, hatch: 1, core: 0.75 + (i % 2) * 0.25, headDown: 0.4 });
  }
  return pose();
}
function mechPose(clip, i) {
  const p = tankPose(clip, i);
  p.core = Math.max(p.core, 0.6);
  if (clip === 'stunned') { p.core = 0.8 + (i % 2) * 0.2; p.doors = 1; }
  if (clip === 'attack_charge') { p.lean = 1; p.lunge = 6; }
  if (clip === 'telegraph_charge') p.lean = -0.4 * ((i + 1) / 3);
  return p;
}

// ---------------------------------------------------------------- bộ phận chung
function visorFill(P, p) {
  if (p.visor <= 0) return '#3A3550';
  const hot = Math.min(1, p.red);
  return mix(mix('#5A1A10', P.visor, p.visor), '#FFB8A0', hot * 0.35);
}
function visor(s, P, p, pts, gx, gy, gr = 14) {
  const out = [];
  if (p.visor > 0.3) out.push(s.glow(gx, gy, gr + p.red * 10, P.visor, 0.45 + p.red * 0.45, (gr + p.red * 10) * 0.6));
  out.push(poly(pts, visorFill(P, p), { sw: 2.5 }));
  if (p.visor > 0.5) {
    const [a, b] = [pts[0], pts[1]];
    out.push(line(a[0] + 3, a[1] + 1.6, a[0] + (b[0] - a[0]) * 0.45, a[1] + 1.6 + (b[1] - a[1]) * 0.45, '#FFFFFF', 1.6, { op: 0.85 }));
  }
  return out.join('');
}
/** Chân thép vuông: ống chân tối + khớp tròn + bàn chân thép sáng có vuốt. Vẽ theo trục dọc từ hông. */
function legPts(len, w) {
  return [[-w / 2, -4], [w / 2, -4], [w / 2 - 1, len - 9], [-w / 2 + 1, len - 9]];
}
function footPts(len, w, dir = 1) {
  const fw = w / 2 + 4;
  return dir === 0
    ? [[-fw, len - 10], [fw, len - 10], [fw + 2, len], [-fw - 2, len]]
    : [[-fw, len - 10], [fw, len - 10], [fw + 5 * dir, len], [-fw - 1 * dir, len]];
}
function legSide(hx, hy, ang, P, far, lift = 0, w = 15) {
  const len = Math.max(10, GROUND - hy - lift);
  const leg = far ? P.legD : P.leg;
  const ft = far ? P.footD : P.foot;
  const T = (arr) => arr.map(([x, y]) => [hx + x, hy + y]);
  return g(
    `rotate(${ang.toFixed(2)} ${hx} ${hy})`,
    poly(T(legPts(len, w)), leg, { sw: 3 }),
    circle(hx, hy + len * 0.42, 4.2, far ? P.bodyD : P.footD, { sw: 2.5 }),
    poly(T(footPts(len, w, 1)), ft, { sw: 3 }),
    poly(T([[w / 2 + 4, len - 4], [w / 2 + 11, len], [w / 2 + 4, len]]), C.white, { sw: 2 }),
  );
}
function legFront(x, top, bottom, P, far, w = 17) {
  const len = bottom - top;
  const T = (arr) => arr.map(([xx, yy]) => [x + xx, top + yy]);
  const out = [poly(T(legPts(len, w)), far ? P.legD : P.leg, { sw: 3 })];
  if (len > 20) out.push(circle(x, top + len * 0.42, 4, far ? P.bodyD : P.footD, { sw: 2.5 }));
  out.push(poly(T(footPts(len, w, 0)), far ? P.footD : P.foot, { sw: 3 }));
  if (!far) out.push(poly(T([[-6, len - 2], [-3, len + 3], [0, len - 2]]), C.white, { sw: 1.5 }), poly(T([[2, len - 2], [5, len + 3], [8, len - 2]]), C.white, { sw: 1.5 }));
  out.push(line(x - w / 2 + 3, top + len - 8, x + w / 2 - 3, top + len - 8, C.steelHi, 1.5));
  return out.join('');
}
function pipe(s, P, x, y, h, smoke, seed = 0) {
  const out = [rect(x, y, 7, h, P.pipe, { sw: 2.5 }), rect(x - 1.5, y - 3, 10, 5, P.pipeD, { sw: 2.5 }), line(x + 2, y + 3, x + 2, y + h - 2, C.steelHi, 1.2)];
  if (smoke > 0) {
    [[0, -8, 4], [-3, -15, 5], [3, -22, 6]].forEach(([dx, dy, r], k) => {
      const a = smoke * (1 - k * 0.25);
      if (a > 0.05) out.push(circle(x + 3.5 + dx + Math.sin(seed + k) * 1.5, y + dy * (0.6 + smoke * 0.4), r * (0.6 + smoke * 0.5), mix(C.shadowPurple, C.toxic, 0.45), { op: Math.min(0.85, a) }));
    });
  }
  return out.join('');
}
function hexCore(s, P, x, y, r, k, cavity = true) {
  const out = [];
  if (cavity) out.push(poly(ngon(x, y, r + 4, 6), '#1A1030', { sw: 2.5 }));
  if (k > 0.05) out.push(s.glow(x, y, r * 1.5 + k * r * 0.9, P.neon, 0.3 + k * 0.35));
  out.push(poly(ngon(x, y, r, 6), k > 0.05 ? P.neon : '#3B2A55', { sw: 2.5 }));
  out.push(poly(ngon(x, y, r * 0.5, 6), k > 0.05 ? mix(P.neon, '#FFFFFF', 0.55) : '#2A1F3D', { sw: 0 }));
  return out.join('');
}
/** Tia điện vàng xoay quanh đầu khi choáng. */
function stunFx(s, cx, cy, i, rx = 22, ry = 7) {
  const out = [s.glow(cx, cy, rx + 6, C.gold, 0.25, ry + 6)];
  out.push(ellipse(cx, cy, rx, ry, 'none', { sw: 1.5, stroke: C.gold, op: 0.5, dash: '4 4' }));
  for (let k = 0; k < 3; k++) {
    const a = (i / 4) * Math.PI * 2 + (k / 3) * Math.PI * 2;
    const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
    out.push(polyline(bolt(x - 5, y - 4, x + 5, y + 4, 3, 2.5, i + k), C.gold, 2.5), poly(star(x, y, 4, 1.6, 4), C.white, { sw: 0 }));
  }
  return out.join('');
}
function hitSparks(x, y, seed, col = C.white) {
  return [polyline(bolt(x - 12, y - 6, x + 2, y + 5, 3, 3, seed), C.cyan, 2.5), polyline(bolt(x + 5, y - 12, x + 13, y + 2, 3, 2.5, seed + 3), col, 2)].join('');
}
function weld(s, x, y, k = 1) {
  return [s.glow(x, y, 8, C.gold, 0.7 * k), poly(star(x, y, 6, 1.5, 4, 45), C.gold, { sw: 0, op: k }), circle(x, y, 1.5, C.white, { op: k })].join('');
}

// ================================================================ GĐ1 · DẠNG XE TĂNG
const TANK = {
  side(s, P, p) {
    const out = [];
    const by = p.bob + p.crouch * 4;
    const sw = (k) => (p.phase == null ? 0 : Math.sin(p.phase + k) * 16);
    const lift = (k) => (p.phase == null ? 0 : Math.max(0, Math.sin(p.phase + k + Math.PI / 2)) * 5);
    out.push(legSide(88, 84 + by, sw(Math.PI), P, true, lift(Math.PI)));
    out.push(legSide(44, 84 + by, sw(0), P, true, lift(0)));
    out.push(pipe(s, P, 58, 26 + by, 16, p.smoke, 1), pipe(s, P, 70, 24 + by, 18, p.smoke, 2));
    const B = (arr) => arr.map(([x, y]) => [x, y + by]);
    const hull = B([[18, 62], [26, 50], [94, 50], [100, 62], [98, 94], [20, 94]]);
    out.push(poly(hull, P.body, { sw: 4 }));
    out.push(poly(B([[19, 84], [99, 84], [98, 94], [20, 94]]), P.bodyD, { sw: 0 }));
    out.push(poly(hull, 'none', { sw: 4 }));
    out.push(s.glow(58, 87 + by, 40, P.neon, 0.35, 5), line(24, 87 + by, 94, 87 + by, P.neon, 2.5));
    out.push(line(44, 62 + by, 44, 84 + by, C.ink, 1.8), line(76, 62 + by, 76, 84 + by, C.ink, 1.8));
    out.push(hexCore(s, P, 60, 72 + by, 5, p.core * 0.6));
    // mai rêu
    const shell = B([[22, 56], [30, 38], [80, 33], [96, 44], [94, 57], [24, 61]]);
    out.push(poly(shell, P.moss, { sw: 4 }));
    out.push(poly(B([[23, 54], [95, 52], [94, 57], [24, 61]]), P.mossD, { sw: 0 }));
    out.push(poly(shell, 'none', { sw: 4 }));
    out.push(line(44, 36 + by, 42, 59 + by, C.ink, 2), line(64, 34 + by, 64, 58 + by, C.ink, 2), line(82, 35 + by, 84, 56 + by, C.ink, 2));
    out.push(polyline(B([[31, 42], [44, 38.5], [62, 36.5], [79, 36]]), P.mossHi, 2));
    out.push(polyline(B([[28, 50], [33, 45], [37, 50], [41, 45]]), P.vein, 2.2));
    out.push(polyline(B([[70, 40], [74, 46], [70, 50], [73, 55]]), P.crack, 2.8));
    if (p.hatch > 0) {
      out.push(s.glow(52, 38 + by, 16, P.neon, 0.8 * p.hatch), ellipse(52, 38 + by, 8, 3, '#1A1030', { sw: 2 }), ellipse(52, 38 + by, 5, 2, P.neon));
      out.push(g(`rotate(${-55 * p.hatch} 44 ${38 + by})`, poly(B([[44, 37], [60, 36], [60, 39], [44, 40]]), P.mossD, { sw: 2.5 })));
    }
    // đầu
    const hd = p.headDown * 10 - p.raise * 6;
    const head = [];
    head.push(poly([[90, 50], [93, 33], [102, 47]], P.headD, { sw: 3 }), poly([[93, 45], [94, 38], [98, 46]], P.mossHi, { sw: 0 }));
    const hp = [[84, 58], [90, 46], [106, 48], [118, 56], [121, 70], [114, 80], [96, 82], [84, 74]];
    head.push(poly(hp, P.head, { sw: 4 }));
    head.push(poly([[86, 72], [120, 70], [114, 80], [96, 82], [84, 74]], P.headD, { sw: 0 }));
    head.push(poly(hp, 'none', { sw: 4 }));
    head.push(line(92, 50, 104, 51, P.headHi, 2));
    head.push(visor(s, P, p, [[97, 55], [119, 58], [119, 64], [97, 62]], 110, 60));
    const snout = [[104, 68], [124, 68], [122, 80], [106, 82]];
    head.push(poly(snout, P.headHi, { sw: 3 }), line(108, 73, 121, 73, C.ink, 1.5), line(108, 77, 120, 77, C.ink, 1.5));
    out.push(g(`translate(0 ${by}) rotate(${hd} 88 66)`, head));
    out.push(legSide(86, 86 + by, sw(0), P, false, lift(0)));
    out.push(legSide(42, 86 + by, sw(Math.PI), P, false, lift(Math.PI)));
    return out.join('');
  },
  down(s, P, p) {
    const out = [];
    const by = p.bob + p.crouch * 4;
    const r = p.raise;
    const st = (k) => (p.phase == null ? 0 : Math.max(0, Math.sin(p.phase + k)) * 5);
    out.push(pipe(s, P, 46, 18 + by - r * 6, 20, p.smoke, 1), pipe(s, P, 75, 18 + by - r * 6, 20, p.smoke, 2));
    out.push(legFront(32, 72 + by, 100 - st(Math.PI) * 0.6, P, true, 15), legFront(96, 72 + by, 100 - st(0) * 0.6, P, true, 15));
    const sy = by - r * 7;
    const S = (arr) => arr.map(([x, y]) => [x, y + sy]);
    const shell = S([[28, 60], [38, 38], [90, 38], [100, 60], [96, 78], [32, 78]]);
    out.push(poly(shell, P.moss, { sw: 4 }));
    out.push(poly(S([[64, 38], [90, 38], [100, 60], [96, 78], [64, 78]]), P.mossD, { sw: 0, op: 0.55 }));
    out.push(poly(shell, 'none', { sw: 4 }));
    out.push(line(48, 39 + sy, 44, 76 + sy, C.ink, 2), line(80, 39 + sy, 84, 76 + sy, C.ink, 2), line(30, 58 + sy, 98, 58 + sy, C.ink, 2));
    out.push(polyline(S([[38, 43], [62, 41], [86, 43]]), P.mossHi, 2));
    out.push(polyline(S([[34, 52], [38, 47], [42, 52], [46, 47]]), P.vein, 2.2));
    out.push(polyline(S([[86, 46], [90, 52], [86, 56]]), P.crack, 2.8));
    if (p.hatch > 0) out.push(s.glow(64, 48 + sy, 18, P.neon, 0.8 * p.hatch), poly(ngon(64, 48 + sy, 7, 6, 0, 4), '#1A1030', { sw: 2 }), poly(ngon(64, 48 + sy, 4.5, 6, 0, 2.5), P.neon, { sw: 0 }), poly(S([[56, 40], [72, 40], [70, 33], [58, 33]]), P.mossD, { sw: 2.5 }));
    const hull = S([[26, 72], [102, 72], [104, 94], [24, 94]]);
    out.push(poly(hull, P.body, { sw: 4 }), poly(S([[25, 88], [103, 88], [104, 94], [24, 94]]), P.bodyD, { sw: 0 }), poly(hull, 'none', { sw: 4 }));
    out.push(s.glow(64, 85 + sy, 40, P.neon, 0.3, 5), line(30, 85 + sy, 98, 85 + sy, P.neon, 2.5));
    const fl = r * 16;
    out.push(legFront(38 - r * 6, 84 + by - fl, GROUND - st(0) - fl, P, false), legFront(90 + r * 6, 84 + by - fl, GROUND - st(Math.PI) - fl, P, false));
    // đầu
    const hy = by - r * 12 + p.headDown * 5;
    const H = (arr) => arr.map(([x, y]) => [x, y + hy]);
    out.push(poly(H([[48, 66], [42, 48], [58, 60]]), P.headD, { sw: 3 }), poly(H([[80, 66], [86, 48], [70, 60]]), P.headD, { sw: 3 }));
    out.push(poly(H([[48, 61], [46, 54], [53, 59]]), P.mossHi, { sw: 0 }), poly(H([[80, 61], [82, 54], [75, 59]]), P.mossHi, { sw: 0 }));
    const hp = H([[46, 72], [52, 60], [76, 60], [82, 72], [80, 92], [72, 102], [56, 102], [48, 92]]);
    out.push(poly(hp, P.head, { sw: 4 }));
    out.push(poly(H([[64, 60], [76, 60], [82, 72], [80, 92], [72, 102], [64, 102]]), P.headD, { sw: 0, op: 0.6 }));
    out.push(poly(hp, 'none', { sw: 4 }));
    out.push(line(54, 63 + hy, 74, 63 + hy, P.headHi, 2));
    out.push(visor(s, P, p, H([[50, 70], [78, 70], [77, 78], [51, 78]]), 64, 74 + hy, 18));
    out.push(poly(H([[54, 84], [74, 84], [72, 100], [56, 100]]), P.headHi, { sw: 3 }));
    for (const y of [89, 94]) out.push(line(58, y + hy, 70, y + hy, C.ink, 1.5));
    return out.join('');
  },
  up(s, P, p) {
    const out = [];
    const by = p.bob + p.crouch * 4;
    const r = p.raise;
    const st = (k) => (p.phase == null ? 0 : Math.max(0, Math.sin(p.phase + k)) * 5);
    const fl = r * 12;
    out.push(legFront(40, 64 + by - fl, 94 - st(0) - fl, P, true, 15), legFront(88, 64 + by - fl, 94 - st(Math.PI) - fl, P, true, 15));
    const hy = by - r * 12 - p.headDown * 4;
    const H = (arr) => arr.map(([x, y]) => [x, y + hy]);
    if (p.red > 0) out.push(s.glow(64, 48 + hy, 22 + p.red * 8, P.visor, 0.5 * p.red, 10));
    out.push(poly(H([[50, 46], [46, 30], [58, 40]]), P.headD, { sw: 3 }), poly(H([[78, 46], [82, 30], [70, 40]]), P.headD, { sw: 3 }));
    out.push(poly(H([[48, 52], [54, 40], [74, 40], [80, 52], [76, 60], [52, 60]]), P.headD, { sw: 4 }));
    out.push(line(56, 44 + hy, 72, 44 + hy, P.head, 2));
    const sy = by - r * 6;
    const S = (arr) => arr.map(([x, y]) => [x, y + sy]);
    const shell = S([[26, 62], [36, 46], [92, 46], [102, 62], [100, 88], [28, 88]]);
    out.push(poly(shell, P.moss, { sw: 4 }));
    out.push(poly(S([[64, 46], [92, 46], [102, 62], [100, 88], [64, 88]]), P.mossD, { sw: 0, op: 0.55 }));
    out.push(poly(shell, 'none', { sw: 4 }));
    out.push(line(46, 47 + sy, 42, 86 + sy, C.ink, 2), line(82, 47 + sy, 86, 86 + sy, C.ink, 2), line(28, 70 + sy, 100, 70 + sy, C.ink, 2));
    out.push(polyline(S([[36, 51], [64, 49], [90, 51]]), P.mossHi, 2));
    out.push(polyline(S([[88, 74], [92, 80], [88, 84]]), P.crack, 2.8), polyline(S([[32, 76], [36, 72], [40, 77], [44, 72]]), P.vein, 2.2));
    // nắp lưng
    if (p.hatch > 0) out.push(s.glow(64, 64 + sy, 20, P.neon, 0.85 * p.hatch), poly(ngon(64, 64 + sy, 9, 6, 0, 6), '#1A1030', { sw: 2.5 }), poly(ngon(64, 64 + sy, 6, 6, 0, 4), P.neon, { sw: 0 }), poly(S([[54, 56], [74, 56], [72, 48], [56, 48]]), P.mossD, { sw: 2.5 }));
    else out.push(poly(ngon(64, 64 + sy, 9, 6, 0, 6), P.mossD, { sw: 2.5 }), line(57, 64 + sy, 71, 64 + sy, C.ink, 1.5));
    out.push(pipe(s, P, 44, 60 + sy, 18, p.smoke, 1), pipe(s, P, 77, 60 + sy, 18, p.smoke, 2));
    const hull = [[28, 84], [100, 84], [102, 100], [26, 100]].map(([x, y]) => [x, y + by]);
    out.push(poly(hull, P.body, { sw: 4 }), line(32, 92 + by, 96, 92 + by, P.neon, 2.5));
    out.push(rect(34, 94 + by, 10, 4, C.eye, { sw: 1.5 }), rect(84, 94 + by, 10, 4, C.eye, { sw: 1.5 }));
    out.push(legFront(38, 96 + by, GROUND - st(Math.PI), P, false), legFront(90, 96 + by, GROUND - st(0), P, false));
    return out.join('');
  },
  headPos: { side: [104, 38], down: [64, 54], up: [64, 34] },
  shadow: { side: 50, down: 44, up: 44 },
};

// ================================================================ GĐ2 · DẠNG CHIẾN ĐẤU (2 chân)
function doorsDown(s, P, p, y0) {
  const out = [];
  const d = p.doors;
  const w = 24 * (1 - 0.78 * d);
  for (const side of [-1, 1]) {
    const xo = 64 + side * 26; // mép ngoài (bản lề)
    const xi = xo - side * w;
    const pts = [[xo, y0 + 6], [xi, y0 + 6], [xi, y0 + 36], [xo + side * -2, y0 + 38]];
    out.push(poly(pts, P.moss, { sw: 3 }));
    if (w > 10) {
      out.push(line(xo - side * 4, y0 + 10, xi + side * 3, y0 + 10, P.mossHi, 1.8));
      out.push(polyline([[xo - side * 6, y0 + 18], [xo - side * 10, y0 + 23], [xo - side * 6, y0 + 28]], P.vein, 2));
    }
    out.push(line(xi, y0 + 7, xi, y0 + 35, d > 0.2 ? P.neon : P.crack, 2));
  }
  return out.join('');
}
function cannonDown(s, P, p, bx, by) {
  if (p.cannonOut <= 0) return poly([[bx - 9, by + 4], [bx + 9, by + 4], [bx + 7, by - 3], [bx - 7, by - 3]], P.bodyD, { sw: 2.5 });
  const out = [];
  const L = (8 + p.cannon * 16) * p.cannonOut;
  const rc = p.recoil * 4;
  const top = by - L + rc;
  out.push(poly(ngon(bx, by + 2, 9, 6, 0, 6), P.pipeD, { sw: 2.5 }));
  out.push(rect(bx - 5.5, top, 11, by - top, P.pipe, { sw: 2.5 }), line(bx - 2.5, top + 3, bx - 2.5, by - 2, C.steelHi, 1.5));
  out.push(rect(bx - 7, top - 2, 14, 6, P.pipeD, { sw: 2.5 }));
  const ry = 3.5 + (1 - p.cannon) * 2.5;
  const ch = Math.max(p.core - 0.4, 0) * 1.6 + p.recoil;
  out.push(s.glow(bx, top, 7 + ch * 8, C.lime, 0.5 + Math.min(0.45, ch * 0.4)));
  out.push(ellipse(bx, top, 5.5, ry, '#1B2A14', { sw: 2 }), ellipse(bx, top, 3.2 + ch, ry * 0.55 + ch * 0.4, C.lime));
  return out.join('');
}
const MECH = {
  down(s, P, p) {
    const out = [];
    const by = p.bob + p.crouch * 7 + p.sit * 15;
    const st = (k) => (p.phase == null ? 0 : Math.max(0, Math.sin(p.phase + k)) * 5);
    const arm = (k) => (p.phase == null ? 0 : Math.sin(p.phase + k) * 3);
    out.push(pipe(s, P, 33, 20 + by, 18, p.smoke, 1), pipe(s, P, 88, 20 + by, 18, p.smoke, 2));
    out.push(poly([[28, 32], [100, 32], [104, 46], [24, 46]].map(([x, y]) => [x, y + by]), P.mossD, { sw: 3 }));
    // chân
    const spread = p.sit * 8;
    if (p.sit > 0.5) {
      for (const sd of [-1, 1]) {
        const x = 64 + sd * (20 + spread);
        out.push(poly([[x - 9, 92], [x + 9, 92], [x + 11, 104], [x - 11, 104]], P.leg, { sw: 3 }));
        out.push(poly([[x - 12, 101], [x + 12, 101], [x + 14, 112], [x - 14, 112]], P.foot, { sw: 3 }));
        out.push(poly([[x - 7, 110], [x - 4, 115], [x - 1, 110]], C.white, { sw: 1.5 }), poly([[x + 1, 110], [x + 4, 115], [x + 7, 110]], C.white, { sw: 1.5 }));
      }
    } else {
      out.push(legFront(48, 80 + by, GROUND - st(0), P, false, 18), legFront(80, 80 + by, GROUND - st(Math.PI), P, false, 18));
    }
    const B = (arr) => arr.map(([x, y]) => [x, y + by]);
    out.push(poly(B([[40, 76], [88, 76], [86, 88], [42, 88]]), P.bodyD, { sw: 3 }), rect(58, 78 + by, 12, 8, P.neon, { sw: 2, op: 0.9 }));
    const torso = B([[34, 38], [94, 38], [100, 50], [92, 80], [36, 80], [28, 50]]);
    out.push(poly(torso, P.body, { sw: 4 }));
    out.push(poly(B([[64, 38], [94, 38], [100, 50], [92, 80], [64, 80]]), P.bodyD, { sw: 0, op: 0.5 }));
    out.push(poly(torso, 'none', { sw: 4 }));
    out.push(line(38, 41 + by, 90, 41 + by, P.bodyHi, 2));
    out.push(hexCore(s, P, 64, 61 + by, 8.5, p.core));
    out.push(doorsDown(s, P, p, 38 + by));
    out.push(polyline(B([[31, 52], [36, 70]]), P.neon, 2.2), polyline(B([[97, 52], [92, 70]]), P.neon, 2.2));
    // vai + tay
    for (const sd of [-1, 1]) {
      const sx = 64 + sd * 40;
      const ay = by + arm(sd > 0 ? 0 : Math.PI) - p.raise * 10;
      out.push(rect(sx - 7, 48 + ay, 14, 24, P.leg, { sw: 3 }));
      const fist = [[sx - 11, 72], [sx + 11, 72], [sx + 12, 88], [sx - 12, 90]].map(([x, y]) => [x, y + ay]);
      out.push(poly(fist, P.head, { sw: 3.5 }), line(sx - 8, 80 + ay, sx + 8, 80 + ay, C.ink, 1.5), line(sx - 8, 75 + ay, sx + 8, 75 + ay, P.headHi, 1.5));
      const pad = [[sx - sd * 22, 34], [sx + sd * 2, 32], [sx + sd * 8, 46], [sx + sd * 2, 54], [sx - sd * 20, 52]].map(([x, y]) => [x, y + by]);
      out.push(poly(pad, P.body, { sw: 3.5 }), poly([[sx - sd * 20, 34], [sx + sd * 2, 32], [sx + sd * 5, 40], [sx - sd * 18, 41]].map(([x, y]) => [x, y + by]), P.moss, { sw: 2.5 }));
    }
    // đầu
    const hy = by + p.headDown * 3;
    const H = (arr) => arr.map(([x, y]) => [x, y + hy]);
    out.push(poly(H([[50, 18], [46, 4], [60, 14]]), P.headD, { sw: 3 }), poly(H([[78, 18], [82, 4], [68, 14]]), P.headD, { sw: 3 }));
    out.push(poly(H([[50, 15], [48, 9], [55, 14]]), P.mossHi, { sw: 0 }), poly(H([[78, 15], [80, 9], [73, 14]]), P.mossHi, { sw: 0 }));
    const hp = H([[47, 24], [52, 13], [76, 13], [81, 24], [78, 38], [50, 38]]);
    out.push(poly(hp, P.head, { sw: 4 }), poly(H([[64, 13], [76, 13], [81, 24], [78, 38], [64, 38]]), P.headD, { sw: 0, op: 0.55 }), poly(hp, 'none', { sw: 4 }));
    out.push(visor(s, P, p, H([[51, 21], [77, 21], [76, 28], [52, 28]]), 64, 24 + hy, 16));
    out.push(poly(H([[55, 31], [73, 31], [71, 40], [57, 40]]), P.headHi, { sw: 2.5 }), line(59, 35 + hy, 69, 35 + hy, C.ink, 1.5));
    // pháo vai phải (bên trái người xem)
    out.push(cannonDown(s, P, p, 28, 34 + by));
    return out.join('');
  },
  side(s, P, p) {
    const out = [];
    const by = p.bob + p.crouch * 7;
    const sw = (k) => (p.phase == null ? 0 : Math.sin(p.phase + k) * 24);
    const lift = (k) => (p.phase == null ? 0 : Math.max(0, Math.sin(p.phase + k + Math.PI / 2)) * 5);
    out.push(legSide(58, 80 + by, sw(Math.PI), P, true, lift(Math.PI), 17));
    const lean = p.lean * 14;
    const up = [];
    // tay xa
    up.push(g(`rotate(${(-sw(0) * 0.8 - p.raise * 60).toFixed(2)} 70 46)`, rect(64, 44, 11, 26, P.legD, { sw: 3 }), poly([[61, 68], [78, 68], [79, 84], [60, 84]], P.headD, { sw: 3 })));
    up.push(pipe(s, P, 30, 20, 18, p.smoke, 1), pipe(s, P, 40, 18, 18, p.smoke, 2));
    up.push(poly([[26, 38], [48, 32], [52, 80], [32, 84], [22, 62]], P.moss, { sw: 4 }), poly([[24, 60], [50, 62], [52, 80], [32, 84]], P.mossD, { sw: 0 }), poly([[26, 38], [48, 32], [52, 80], [32, 84], [22, 62]], 'none', { sw: 4 }));
    up.push(polyline([[30, 44], [45, 37]], P.mossHi, 2), polyline([[30, 66], [36, 61], [40, 67]], P.vein, 2), polyline([[42, 46], [46, 52], [42, 57]], P.crack, 2.5));
    const torso = [[46, 36], [84, 36], [92, 48], [88, 82], [50, 82], [46, 60]];
    up.push(poly(torso, P.body, { sw: 4 }), poly([[47, 70], [90, 70], [88, 82], [50, 82]], P.bodyD, { sw: 0 }), poly(torso, 'none', { sw: 4 }));
    up.push(line(50, 39, 82, 39, P.bodyHi, 2), polyline([[54, 76], [86, 76]], P.neon, 2.2));
    // lõi ngực + cửa
    const d = p.doors;
    if (d > 0.1) up.push(s.glow(90, 60, 10 + p.core * 12, P.neon, 0.4 + p.core * 0.5), poly(ngon(88, 60, 6, 6, 0, 8), P.neon, { sw: 2.5 }), poly(ngon(88, 60, 3, 6, 0, 4), '#E4C8FF', { sw: 0 }));
    up.push(poly([[84 + d * 8, 42], [92 + d * 8, 48 - d * 2], [90 + d * 9, 74], [84 + d * 8, 76]], P.moss, { sw: 3 }));
    // pháo vai (vai xa)
    if (p.cannonOut > 0) {
      const ang = -15 - p.cannon * 40;
      const rc = p.recoil * 4;
      up.push(poly(ngon(56, 34, 8, 6, 0, 5), P.pipeD, { sw: 2.5 }));
      up.push(g(`rotate(${ang} 56 32)`, rect(56 - rc, 27, 26 * p.cannonOut, 10, P.pipe, { sw: 2.5 }), rect(56 + 22 * p.cannonOut - rc, 25.5, 7, 13, P.pipeD, { sw: 2.5 }), line(59 - rc, 30, 56 + 20 * p.cannonOut - rc, 30, C.steelHi, 1.5)));
      const rad = (ang * Math.PI) / 180;
      const mx = 56 + Math.cos(rad) * (29 * p.cannonOut - rc), my = 32 + Math.sin(rad) * (29 * p.cannonOut - rc);
      const ch = Math.max(p.core - 0.4, 0) * 1.6 + p.recoil;
      up.push(s.glow(mx, my, 7 + ch * 8, C.lime, 0.5 + Math.min(0.45, ch * 0.4)), circle(mx, my, 3 + ch, C.lime, { sw: 1.5 }));
    }
    // vai gần
    up.push(poly([[54, 36], [78, 33], [84, 46], [62, 54], [52, 46]], P.body, { sw: 3.5 }), poly([[54, 36], [78, 33], [81, 40], [55, 43]], P.moss, { sw: 2.5 }));
    // đầu
    const hy = p.headDown * 4;
    const H = (arr) => arr.map(([x, y]) => [x, y + hy]);
    up.push(poly(H([[72, 18], [73, 2], [83, 15]]), P.headD, { sw: 3 }), poly(H([[74, 14], [75, 8], [79, 14]]), P.mossHi, { sw: 0 }));
    const hp = H([[66, 28], [72, 13], [88, 14], [100, 22], [102, 32], [94, 39], [70, 39]]);
    up.push(poly(hp, P.head, { sw: 4 }), poly(H([[67, 32], [101, 31], [94, 39], [70, 39]]), P.headD, { sw: 0 }), poly(hp, 'none', { sw: 4 }));
    up.push(visor(s, P, p, H([[86, 19], [101, 22], [101, 27], [86, 26]]), 94, 23 + hy, 12));
    up.push(poly(H([[92, 30], [106, 30], [104, 38], [92, 40]]), P.headHi, { sw: 2.5 }), line(95, 34 + hy, 103, 34 + hy, C.ink, 1.4));
    out.push(g(`translate(0 ${by}) rotate(${lean} 60 82)`, up));
    // chân gần + tay gần
    out.push(legSide(66, 82 + by, sw(0), P, false, lift(0), 18));
    const armA = sw(Math.PI) * 0.8 - p.raise * 60;
    out.push(g(`translate(0 ${by}) rotate(${lean} 60 82) rotate(${armA.toFixed(2)} 74 48)`, rect(68, 46, 12, 26, P.leg, { sw: 3 }), poly([[64, 70], [84, 70], [86, 88], [63, 88]], P.head, { sw: 3.5 }), line(66, 79, 83, 79, C.ink, 1.5)));
    return out.join('');
  },
  up(s, P, p) {
    const out = [];
    const by = p.bob + p.crouch * 7;
    const st = (k) => (p.phase == null ? 0 : Math.max(0, Math.sin(p.phase + k)) * 5);
    const arm = (k) => (p.phase == null ? 0 : Math.sin(p.phase + k) * 3);
    const hy = by - p.headDown * 2;
    const H = (arr) => arr.map(([x, y]) => [x, y + hy]);
    if (p.red > 0) out.push(s.glow(64, 22 + hy, 22, P.visor, 0.5 * p.red, 10));
    out.push(poly(H([[50, 18], [46, 4], [60, 14]]), P.headD, { sw: 3 }), poly(H([[78, 18], [82, 4], [68, 14]]), P.headD, { sw: 3 }));
    out.push(poly(H([[47, 24], [52, 13], [76, 13], [81, 24], [78, 38], [50, 38]]), P.headD, { sw: 4 }), line(54, 18 + hy, 74, 18 + hy, P.head, 2));
    // pháo vai phải (bên phải người xem), chĩa lên
    if (p.cannonOut > 0) {
      const L = (10 + p.cannon * 14) * p.cannonOut;
      out.push(rect(95, 30 + by - L, 10, L, P.pipe, { sw: 2.5 }), rect(93.5, 27 + by - L, 13, 6, P.pipeD, { sw: 2.5 }));
      if (p.core > 0.6 || p.recoil) out.push(s.glow(100, 28 + by - L, 8 + p.recoil * 8, C.lime, 0.6));
    }
    for (const sd of [-1, 1]) {
      const sx = 64 + sd * 40;
      const ay = by + arm(sd > 0 ? Math.PI : 0) - p.raise * 10;
      out.push(rect(sx - 7, 48 + ay, 14, 24, P.legD, { sw: 3 }));
      out.push(poly([[sx - 11, 72], [sx + 11, 72], [sx + 12, 88], [sx - 12, 90]].map(([x, y]) => [x, y + ay]), P.headD, { sw: 3.5 }));
      out.push(poly([[sx - sd * 22, 34], [sx + sd * 2, 32], [sx + sd * 8, 46], [sx + sd * 2, 54], [sx - sd * 20, 52]].map(([x, y]) => [x, y + by]), P.body, { sw: 3.5 }));
    }
    const B = (arr) => arr.map(([x, y]) => [x, y + by]);
    out.push(legFront(48, 82 + by, GROUND - st(Math.PI), P, false, 18), legFront(80, 82 + by, GROUND - st(0), P, false, 18));
    const shell = B([[30, 36], [98, 36], [102, 50], [94, 84], [34, 84], [26, 50]]);
    out.push(poly(shell, P.moss, { sw: 4 }), poly(B([[64, 36], [98, 36], [102, 50], [94, 84], [64, 84]]), P.mossD, { sw: 0, op: 0.55 }), poly(shell, 'none', { sw: 4 }));
    out.push(line(64, 38 + by, 64, 82 + by, C.ink, 2), line(30, 60 + by, 98, 60 + by, C.ink, 2), polyline(B([[34, 40], [94, 40]]), P.mossHi, 2));
    out.push(polyline(B([[40, 66], [44, 72], [40, 77]]), P.crack, 2.8), polyline(B([[80, 46], [84, 51], [88, 46], [92, 51]]), P.vein, 2.2));
    out.push(pipe(s, P, 44, 30 + by, 16, p.smoke, 1), pipe(s, P, 77, 30 + by, 16, p.smoke, 2));
    if (p.core > 0.7) out.push(s.glow(64, 72 + by, 14, P.neon, 0.5 * p.core, 5), line(52, 72 + by, 76, 72 + by, P.neon, 2.5));
    return out.join('');
  },
  headPos: { side: [86, 8], down: [64, 9], up: [64, 9] },
  shadow: { side: 34, down: 40, up: 40 },
};

// ---------------------------------------------------------------- hiệu ứng trong khung
function fxFor(s, facing, p, form) {
  const out = [];
  if (p.fx === 'speed') {
    const i = p.fi ?? 0;
    const L = [[30, 40], [44, 52], [58, 34], [72, 48], [86, 40]];
    if (facing === 'side') {
      L.forEach(([y, len], k) => out.push(line(2 + ((i + k) % 3) * 3, y + 10, 2 + len * 0.45, y + 10, C.white, 2.5, { op: 0.75 })));
      out.push(ellipse(16, 108, 9, 4, '#8C7A5A', { op: 0.6 }), ellipse(6, 104, 5, 3, '#8C7A5A', { op: 0.45 }));
      out.push(path('M12 98 q4 -6 8 0 q-4 3 -8 0Z', C.leaf, { sw: 1.5 }));
    } else {
      const top = facing === 'down';
      for (const [x, k] of [[8, 0], [16, 1], [112, 2], [120, 3]]) {
        const y0 = top ? 14 + ((i + k) % 3) * 4 : 70 + ((i + k) % 3) * 4;
        out.push(line(x, y0, x, y0 + 26, C.white, 2.5, { op: 0.7 }));
      }
      out.push(ellipse(24, 110, 8, 3.5, '#8C7A5A', { op: 0.55 }), ellipse(104, 110, 8, 3.5, '#8C7A5A', { op: 0.55 }));
    }
  }
  if (p.fx === 'charge_ring') {
    const t = p.t ?? 1;
    out.push(ellipse(CX, GROUND, 46, 11, 'none', { sw: 2.5, stroke: C.orange, op: 0.9, dash: '6 4' }));
    out.push(ellipse(CX, GROUND, 46 * t, 11 * t, C.orange, { op: 0.28 }));
  }
  if (p.fx === 'slam' || p.fx === 'slam_fade') {
    const a = p.fx === 'slam' ? 1 : 0.5;
    const k = p.fx === 'slam' ? 1 : 1.25;
    const [fx, fy] = facing === 'side' ? [84, GROUND] : facing === 'down' ? [64, GROUND] : [64, 96];
    out.push(s.glow(fx, fy, 40 * k, C.orange, 0.55 * a, 12 * k));
    out.push(ellipse(fx, fy, 34 * k, 9 * k, 'none', { sw: 5, stroke: C.orange, op: a }), ellipse(fx, fy, 34 * k, 9 * k, 'none', { sw: 1.8, stroke: '#FFE0B0', op: a }));
    if (p.fx === 'slam') {
      out.push(poly(star(fx, fy - 6, 14, 5, 6), C.white, { sw: 2, op: 0.95 }));
      [[-28, -14], [26, -16], [-16, -22], [18, -26]].forEach(([dx, dy], j) => out.push(poly([[fx + dx, fy + dy], [fx + dx + 4, fy + dy - 3], [fx + dx + 5, fy + dy + 3]], j % 2 ? '#8C7A5A' : C.steelL, { sw: 1.5 })));
    }
  }
  if (p.stun >= 0) {
    const [hx, hy] = (form === 'mech' ? MECH : TANK).headPos[facing];
    out.push(stunFx(s, hx, hy, p.stun));
  }
  if (p.sparks) {
    const [x, y] = facing === 'side' ? [66, 66] : [64, 66];
    out.push(hitSparks(x, y, 3, p.flash ? C.cyan : C.white));
    if (p.flash) out.push(s.glow(x, y, 30, C.white, 0.35));
  }
  return out.join('');
}

// ---------------------------------------------------------------- dựng khung
function lungeT(facing, l) {
  if (!l) return '';
  if (facing === 'side') return `translate(${l} 0)`;
  if (facing === 'down') return `translate(0 ${l * 0.45})`;
  return `translate(0 ${-l * 0.45})`;
}
function frame(form, facing, p, palette = BASE) {
  const s = new Svg(128, { hd: HD });
  const M = form === 'mech' ? MECH : TANK;
  const P = p.flash ? flashPal(palette) : palette;
  const l = facing === 'side' ? p.lunge : 0;
  s.add(ellipse(CX + l * 0.8, GROUND, M.shadow[facing], M.shadow[facing] * 0.2, '#000', { op: 0.3 }));
  if (p.fx === 'charge_ring' || p.fx === 'slam' || p.fx === 'slam_fade') s.add(fxFor(s, facing, { ...p, stun: -1, sparks: false }, form)), (p = { ...p, fx: null });
  let body = M[facing](s, P, p);
  // xe tăng chồm lên khi Dậm Xích (hướng side): xoay quanh chân sau
  if (form === 'tank' && facing === 'side' && p.raise > 0) body = g(`rotate(${-p.raise * 14} 36 ${GROUND})`, body);
  if (p.shake) body = g(`translate(${p.shake} 0)`, body);
  s.add(g(lungeT(facing, p.lunge), body));
  s.add(fxFor(s, facing, p, form));
  return s;
}

// --- biến hình (chỉ down, 8 khung): rung → mai rêu nứt bung → đứng dậy → mở ngực → khóa pháo
function phaseChangeFrame(i) {
  const s = new Svg(128, { hd: HD });
  const R = rng(41);
  s.add(ellipse(CX, GROUND, 44, 9, '#000', { op: 0.3 }));
  if (i <= 1) {
    const p = pose({ red: 1, smoke: 0.8, shake: i === 0 ? 1.5 : -1.5, raise: i * 0.7, core: 0.8 });
    s.add(g(`translate(${p.shake} 0)`, TANK.down(s, BASE, p)));
    // mai rêu nứt sáng
    s.add(gOp(i === 0 ? 0.6 : 1, polyline([[40, 44], [50, 52], [46, 62], [58, 70]], C.white, 2.5), polyline([[88, 44], [80, 54], [86, 64]], C.lime, 2.5)));
    s.add(weld(s, 38, 96 - i * 12), weld(s, 90, 96 - i * 12), weld(s, 30, 74, 0.8), weld(s, 98, 74, 0.8));
    return s;
  }
  if (i === 2) {
    // bung giáp rêu: chớp trắng + mảnh rêu văng, dáng 2 chân đang khom
    s.add(s.glow(64, 60, 60, C.white, 0.55));
    const p = pose({ crouch: 1.4, doors: 0, core: 0.9, cannonOut: 0, red: 1 });
    s.add(g('translate(64 112) scale(1 0.9) translate(-64 -112)', MECH.down(s, BASE, p)));
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2 + R() * 0.3;
      const d = 34 + R() * 18;
      const x = 64 + Math.cos(a) * d, y = 58 + Math.sin(a) * d * 0.75;
      const sz = 5 + R() * 4;
      s.add(g(`rotate(${R() * 360} ${x} ${y})`, poly([[x - sz, y], [x, y - sz * 0.7], [x + sz, y + sz * 0.4]], k % 3 === 0 ? C.toxic : k % 2 ? BASE.moss : BASE.mossD, { sw: 2 })));
    }
    s.add(poly(star(64, 58, 22, 7, 8), C.white, { sw: 0, op: 0.7 }));
    return s;
  }
  const P = BASE;
  const p = pose({
    crouch: [0, 0, 0, 0.6, 0.15, 0, 0, 0][i],
    doors: [0, 0, 0, 0, 0, 0.5, 1, 1][i],
    core: [0, 0, 0, 0.6, 0.6, 0.85, 1, 0.8][i],
    cannonOut: [0, 0, 0, 0, 0, 0, 0.5, 1][i],
    cannon: i === 7 ? 0.25 : 0.6,
    red: i >= 6 ? 0.6 : 0.3,
  });
  s.add(MECH.down(s, P, p));
  if (i === 3) s.add(weld(s, 48, 96), weld(s, 80, 96), weld(s, 24, 46), weld(s, 104, 46));
  if (i === 4) {
    // neon chạy dọc giáp theo thứ tự mở
    s.add(polyline([[36, 80], [30, 52], [36, 40], [92, 40], [98, 52], [92, 80]], C.gold, 2.5, { op: 0.9 }), weld(s, 64, 44), weld(s, 32, 60, 0.8), weld(s, 96, 60, 0.8));
  }
  if (i === 5) s.add(weld(s, 38, 50), weld(s, 90, 50));
  if (i === 6) s.add(weld(s, 28, 36));
  if (i === 7) s.add(poly(star(28, 16, 9, 2.5, 4), C.white, { sw: 0 }), s.glow(28, 16, 12, C.gold, 0.6));
  if (i === 3) for (let k = 0; k < 6; k++) { const x = 20 + R() * 88, y = 80 + R() * 28; s.add(poly([[x - 4, y], [x, y - 3], [x + 4, y + 2]], k % 2 ? BASE.moss : C.toxic, { sw: 1.5, op: 0.8 })); }
  return s;
}

// --- Pháo Bào Tử (chỉ down, dạng chiến đấu): telegraph nâng nòng + lõi sáng dần; attack bắn
function roarFrame(kind, i) {
  if (kind === 'telegraph') {
    const t = (i + 1) / 4;
    const p = pose({ cannon: 0.25 + t * 0.75, core: 0.6 + t * 0.4, red: t, visor: 1 });
    const s = frame('mech', 'down', p);
    // vòng nạp cam co lại quanh miệng nòng
    const top = 34 - (8 + p.cannon * 16);
    s.add(circle(28, top, 16 - t * 9, 'none', { sw: 2.5, stroke: C.orange, op: 0.9 }));
    if (i % 2 === 1) s.add(circle(28, top, 22 - t * 9, 'none', { sw: 1.5, stroke: C.orange, op: 0.5, dash: '3 3' }));
    return s;
  }
  const p = pose({ cannon: 1, core: [1, 1, 0.9, 1][i], recoil: [0.2, 1, 0.5, 0][i], red: [1, 0.8, 0.4, 0][i], smoke: [0, 0.3, 0.6, 1][i] });
  const s = frame('mech', 'down', p);
  const top = 34 - 24 + p.recoil * 4;
  if (i === 1) {
    s.add(s.glow(28, top - 4, 20, C.lime, 0.8), poly(star(28, top - 4, 13, 5, 8), C.lime, { sw: 2 }), poly(star(28, top - 4, 7, 3, 8, -67), C.white, { sw: 0 }));
  }
  // quả cầu rêu bay lên
  if (i >= 1 && i <= 2) {
    const y = 12;
    const x = 44;
    if (i === 2) {
      s.add(line(28, top, x, y + 4, C.lime, 3, { op: 0.5 }));
      s.add(s.glow(x, y, 11, C.lime, 0.7), circle(x, y, 6, BASE.moss, { sw: 2.5 }), circle(x - 2, y - 2, 2, C.lime));
    }
  }
  if (i === 3) {
    // xả hơi: lõi ngực lộ rõ (sơ hở)
    s.add(s.glow(64, 61, 26, C.toxic, 0.45), poly(star(64, 61, 20, 15, 6), 'none', { sw: 1.5, stroke: '#E4C8FF', op: 0.7 }));
  }
  return s;
}

// --- thanh tẩy (chỉ down, 8 khung)
function defeatFrame(i) {
  const s = new Svg(128, { hd: HD });
  const R = rng(97);
  const pure = i >= 5;
  const P = pure ? PURE : BASE;
  s.add(ellipse(CX, GROUND, 40, 8, '#000', { op: 0.3 }));
  const p = pose({
    visor: [1, 0.3, 0.1, 0, 0, 0.8, 1, 1][i],
    red: 0,
    core: [1, 0.15, 0, 0.3, 0.6, 0.8, 0.9, 0.8][i],
    sit: [0, 0, 0.2, 0.5, 1, 1, 1, 1][i],
    crouch: [0, 0.3, 0.3, 0, 0, 0, 0, 0][i],
    shake: i === 0 ? 1.5 : 0,
    cannon: [0.25, 0.1, 0, 0, 0, 0, 0, 0][i],
    cannonOut: [1, 1, 1, 0.6, 0, 0, 0, 0][i],
    doors: 1,
  });
  const P2 = i >= 3 && i <= 4 ? { ...BASE, neon: mix(C.toxic, C.cyan, i === 3 ? 0.4 : 0.8) } : P;
  if (i <= 2) P2.crack = C.toxic;
  let body = MECH.down(s, P2, p);
  if (p.shake) body = g(`translate(${p.shake} 0)`, body);
  s.add(body);
  if (i === 0) s.add(hitSparks(50, 60, 5), hitSparks(80, 48, 9, C.gold));
  if (i === 1) s.add(hitSparks(40, 70, 2), s.glow(64, 30, 30, C.white, 0.2));
  if (i === 2) {
    s.add(polyline([[30, 40], [40, 48], [36, 56]], C.white, 2.5), polyline([[98, 40], [88, 50], [94, 58]], C.white, 2.5), polyline([[46, 50], [52, 62], [48, 72]], C.cyan, 2.5), polyline([[80, 52], [76, 64], [82, 72]], C.cyan, 2.5));
  }
  // mảnh giáp tím bay lên → đổi thành mảnh sáng cyan
  if (i >= 3 && i <= 5) {
    const t = i - 2;
    for (let k = 0; k < 10; k++) {
      const x0 = 24 + R() * 80, y0 = 40 + R() * 30;
      const x = x0 + (x0 - 64) * 0.15 * t, y = y0 - 12 * t - R() * 6;
      const sz = 4 + R() * 3;
      const col = i === 3 ? C.toxic : i === 4 ? (k % 2 ? C.cyan : mix(C.toxic, C.cyan, 0.5)) : C.cyan;
      const op = i === 5 ? 0.6 : 1;
      if (y < 4) continue;
      if (i >= 4) s.add(s.glow(x, y, sz * 1.8, col, 0.5 * op));
      s.add(g(`rotate(${R() * 360} ${x} ${y})`, poly([[x - sz, y], [x, y - sz * 0.8], [x + sz, y + sz * 0.4]], col, { sw: 2, op })));
    }
  }
  // đom đóm năng lượng bay lên
  if (i >= 5) {
    const flies = [[30, 70], [98, 64], [44, 40], [86, 34], [64, 26], [24, 44], [106, 84], [52, 90]];
    flies.forEach(([x, y], k) => {
      const yy = y - (i - 5) * 9 - (k % 3) * 2;
      if (yy > 4) s.add(s.glow(x, yy, 6, C.lime, 0.8), circle(x, yy, 1.8, '#E8FFD0'));
    });
  }
  if (i === 7) s.add(path('M108 14 L110 20 L116 22 L110 24 L108 30 L106 24 L100 22 L106 20Z', C.white, { sw: 0, op: 0.9 }), s.glow(64, 70, 40, C.cyan, 0.15));
  return s;
}

// ---------------------------------------------------------------- danh sách clip
// [tên, frames, fps, loop, facings, events, render(facing,i)]
const CLIPS = [];
const add = (name, frames, fps, loop, facings, events, render) => CLIPS.push({ name, frames, fps, loop, facings, events, render });
for (const [form, suffix] of [['tank', ''], ['mech', '_p2']]) {
  const P = form === 'tank' ? tankPose : mechPose;
  add(`idle${suffix}`, 4, 8, true, F3, null, (f, i) => frame(form, f, P('idle', i)));
  add(`move${suffix}`, 6, 10, true, F3, null, (f, i) => frame(form, f, P('move', i)));
  add(`telegraph_charge${suffix}`, 3, 8, false, F3, null, (f, i) => frame(form, f, P('telegraph_charge', i)));
  add(`attack_charge${suffix}`, 4, 14, true, F3, { 0: 'hit' }, (f, i) => frame(form, f, P('attack_charge', i)));
  add(`hurt${suffix}`, 2, 12, false, F3, null, (f, i) => frame(form, f, P('hurt', i)));
  add(`stunned${suffix}`, 4, 8, true, F3, null, (f, i) => frame(form, f, P('stunned', i)));
}
add('telegraph_slam', 4, 8, false, F3, null, (f, i) => frame('tank', f, tankPose('telegraph_slam', i)));
add('attack_slam', 4, 12, false, F3, { 1: 'hit' }, (f, i) => frame('tank', f, tankPose('attack_slam', i)));
add('telegraph_roar', 4, 8, false, ['down'], null, (f, i) => roarFrame('telegraph', i));
add('attack_roar', 4, 12, false, ['down'], { 1: 'hit' }, (f, i) => roarFrame('attack', i));
add('phase_change', 8, 10, false, ['down'], null, (f, i) => phaseChangeFrame(i));
add('defeat', 8, 10, false, ['down'], null, (f, i) => defeatFrame(i));

const root = `sprites/${ATLAS}`;
cleanDir(root);
const clips = {};
let total = 0;
for (const c of CLIPS) {
  clips[c.name] = { fps: c.fps, loop: c.loop, facings: c.facings, frames: c.frames, ...(c.events ? { events: c.events } : {}) };
  for (const f of c.facings) for (let i = 0; i < c.frames; i++) {
    writeArt(`${root}/${c.name}_${f}/${nn(i)}.svg`, String(c.render(f, i)));
    total++;
  }
}
writeArt(`spec/${ATLAS}.json`, JSON.stringify({ atlas: ATLAS, bundle: 'forest', clips }, null, 2) + '\n');
console.log(`${ATLAS}: ${CLIPS.length} clip, ${total} khung`);
