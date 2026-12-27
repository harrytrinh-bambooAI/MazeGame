// Sinh 3 quái Rừng Đom Đóm (bảng Design/04-quai/map-1-rung-dom-dom/creeps-1-forest.dc.html, option A "Thú máy rừng"):
//   creep_soi_thep — Sói Thép Rêu · cận chiến (lao cắn theo làn)
//   creep_bo_phao  — Bọ Pháo Lá  · đánh xa (pháo lưng bắn viên lime) + clip projectile
//   creep_te_te    — Tê Tê Giáp Lá · phòng thủ (tấm khiên chặn phía trước; húc xong khiên mở lộ lõi)
// Khung 128×128, chân tại (64,112). Hướng side = nhìn phải.
// Chạy: node art/src/creeps_forest.mjs
import { Svg, C, poly, path, line, polyline, circle, ellipse, rect, g, gOp, ngon, star, bolt, rng, mix, writeArt, cleanDir, nn } from './lib.mjs';
/** Lớp HD (IN-53b lô 3, K-251227-165): dải sáng–tối trên thân; tắt = ảnh phẳng như cũ. */
const HD = true;

const GROUND = 112;
const CX = 64;

// ---------- Clip chung ----------
const CLIPS = {
  idle: { fps: 10, loop: true, frames: 4, facings: ['down', 'side', 'up'] },
  move: { fps: 12, loop: true, frames: 6, facings: ['down', 'side', 'up'] },
  telegraph: { fps: 10, loop: false, frames: 3, facings: ['down', 'side', 'up'] },
  attack: { fps: 14, loop: false, frames: 4, facings: ['down', 'side', 'up'], events: { 1: 'hit' } },
  hurt: { fps: 12, loop: false, frames: 2, facings: ['down', 'side', 'up'] },
  defeat: { fps: 12, loop: false, frames: 6, facings: ['down'] },
};

/** Tư thế theo clip/khung — dùng chung, mỗi quái diễn giải theo hình của nó. */
function poseFor(clip, i) {
  const p = { bob: 0, phase: null, crouch: 0, eye: 1, eyeBig: 0, charge: 0, lunge: 0, flash: false, fx: null, open: 0, recoil: 0, bolt: false, jaw: 0 };
  switch (clip) {
    case 'idle':
      p.bob = [0, 1, 2, 1][i];
      p.eye = i === 2 ? 0.35 : 1; // mắt nhấp nháy
      p.idle = i;
      break;
    case 'move':
      p.phase = (i / 6) * Math.PI * 2;
      p.bob = [0, 1.5, 0.5, 0, 1.5, 0.5][i];
      break;
    case 'telegraph':
      p.crouch = (i + 1) / 3;
      p.eyeBig = (i + 1) / 3;
      p.charge = (i + 1) / 3;
      p.lunge = -2 * (i + 1) / 3;
      break;
    case 'attack':
      p.lunge = [8, 14, 10, 3][i];
      p.crouch = [0.4, 0, 0.1, 0.2][i];
      p.eyeBig = [1, 1, 0.6, 0.2][i];
      p.charge = [1, 0.4, 0.1, 0][i];
      p.jaw = [0.6, 1, 0.4, 0][i];
      p.fx = i === 1 ? 'hit' : i === 2 ? 'trail' : null;
      p.recoil = [0, 1, 0.6, 0.2][i];
      p.open = [0, 0, 0.5, 1][i];
      break;
    case 'hurt':
      p.flash = i === 0;
      p.lunge = i === 0 ? -5 : -3;
      p.eye = i === 0 ? 1 : 0.5;
      p.bolt = true;
      p.bob = 1;
      break;
  }
  return p;
}

const WHITE_KEYS = ['main', 'mainD', 'mainHi', 'dark', 'darkD', 'moss', 'mossD', 'crack', 'accent', 'accentD', 'leg', 'legD'];
const flashPal = (P) => Object.fromEntries(Object.entries(P).map(([k, v]) => [k, WHITE_KEYS.includes(k) ? '#FFFFFF' : v]));

function eye(s, x, y, w, pose, flip = 1) {
  const out = [];
  if (pose.eye > 0) {
    const big = pose.eyeBig;
    out.push(s.glow(x, y, 5 + big * 5, C.eye, 0.5 + big * 0.4));
    if (big > 0.3) {
      // tia lóe đỏ quanh mắt khi báo trước (đọc rõ mà không phủ hồng cả mặt)
      const r = 6 + big * 7;
      out.push(poly(star(x, y, r, 1.6, 4, 0), C.eye, { sw: 0, op: Math.min(1, big + 0.2) }), poly(star(x, y, r * 0.5, 1, 4, 0), '#FFD0B8', { sw: 0 }));
    }
    out.push(poly([[x - w * flip, y - 2.6], [x + w * flip, y - 1], [x + (w - 1) * flip, y + 2.2], [x - (w - 1) * flip, y + 1.2]], mix('#5A1A10', C.eye, pose.eye), { sw: 1.5 }));
    if (pose.eye > 0.5) out.push(circle(x + (w * 0.4) * flip, y - 0.6, 1.1, '#FFE2C8'));
  } else {
    out.push(poly([[x - w * flip, y - 2], [x + w * flip, y - 1], [x + (w - 1) * flip, y + 1.6], [x - (w - 1) * flip, y + 1]], '#3A3550', { sw: 1.5 }));
  }
  return out.join('');
}

/** Chân thú nhìn ngang: polygon thon có bàn chân, xoay quanh hông. */
function legSide(hx, hy, ang, fill, w = 9, lift = 0) {
  const len = Math.max(8, GROUND - hy - lift);
  const pts = [[-w / 2, -3], [w / 2, -3], [w * 0.32, len * 0.55], [w * 0.62, len], [-w * 0.55, len], [-w * 0.36, len * 0.55]];
  return g(`rotate(${ang} ${hx} ${hy})`, poly(pts.map(([x, y]) => [hx + x, hy + y]), fill, { sw: 3 }));
}
/** Chân nhìn trước/sau: khối thẳng có bàn chân. */
function legFront(x, top, bottom, fill, w = 10) {
  return poly([[x - w / 2, top], [x + w / 2, top], [x + w * 0.42, bottom - 4], [x + w * 0.62, bottom], [x - w * 0.62, bottom], [x - w * 0.42, bottom - 4]], fill, { sw: 3 });
}
function sparks(s, x, y, seed, col = C.cyan) {
  return [polyline(bolt(x - 10, y - 6, x + 2, y + 4, 3, 3, seed), col, 2), polyline(bolt(x + 6, y - 10, x + 12, y + 2, 3, 2.5, seed + 3), C.white, 1.6)].join('');
}

// =====================================================================
// 1. Sói Thép Rêu — cận chiến
// =====================================================================
const WOLF = {
  atlas: 'creep_soi_thep',
  P: { main: C.steelL, mainD: C.steel, mainHi: C.steelHi, dark: C.armor, darkD: '#1A1F36', moss: C.leaf, mossD: C.leafD, crack: C.toxic, leg: C.steel, legD: C.armor },
  shadow: { side: 34, down: 24, up: 24 },
  scale: { down: 1.25, up: 1.25 },
  side(s, P, p) {
    const out = [];
    const cr = p.crouch * 5;
    const by = p.bob + cr; // hạ thân
    const sw = (k) => (p.phase == null ? 0 : Math.sin(p.phase + k) * 26);
    const lift = (k) => (p.phase == null ? 0 : Math.max(0, Math.sin(p.phase + k + Math.PI / 2)) * 5);
    // đuôi
    const tailA = (p.phase == null ? -4 + (p.idle ?? 0) * 3 : Math.sin(p.phase) * 10) - p.crouch * 18;
    out.push(g(`rotate(${tailA} 36 ${84 + by})`, poly([[38, 80 + by], [22, 68 + by], [18, 72 + by], [34, 90 + by]], P.mainD, { sw: 3 }), line(26, 72 + by, 32, 82 + by, C.ink, 1.5)));
    // chân xa (tối)
    out.push(legSide(82, 92 + by, sw(Math.PI) - p.crouch * 10, P.legD, 8, lift(Math.PI)));
    out.push(legSide(44, 92 + by, sw(0) + p.crouch * 14, P.legD, 9, lift(0)));
    // thân
    const body = [[34, 82], [46, 74], [80, 73], [90, 79], [88, 96], [78, 99], [44, 99], [34, 92]].map(([x, y]) => [x, y + by]);
    out.push(poly(body, P.main, { sw: 4 }));
    out.push(poly([[36, 90], [88, 90], [87, 96], [78, 99], [44, 99], [35, 92]].map(([x, y]) => [x, y + by]), P.mainD, { sw: 0 }));
    out.push(poly(body, 'none', { sw: 4 }));
    out.push(line(48, 76.5 + by, 78, 76 + by, P.mainHi, 2));
    out.push(line(58, 79 + by, 56, 96 + by, C.ink, 2), line(70, 79 + by, 69, 96 + by, C.ink, 2));
    // rêu trên lưng
    out.push(poly([[50, 75], [60, 70], [72, 71], [66, 76]].map(([x, y]) => [x, y + by]), P.moss, { sw: 2.5 }));
    // vây lưng (sáng cam khi báo trước)
    const fin = p.charge > 0 ? mix(P.mainD, C.orange, p.charge) : P.mainD;
    if (p.charge > 0) out.push(s.glow(60, 72 + by, 18, C.orange, 0.5 * p.charge, 8));
    for (const x of [44, 54, 64]) out.push(poly([[x, 75 + by], [x + 4, 66 + by - p.charge * 3], [x + 8, 74 + by]], fin, { sw: 2.5 }));
    // vết nứt bóng tối
    out.push(polyline([[62, 82 + by], [66, 87 + by], [62, 92 + by]], P.crack, 3));
    // đầu
    const hy = by + p.crouch * 5;
    const hx = p.crouch * 2;
    const head = [[84, 74], [88, 62], [96, 67], [104, 68], [114, 76], [112, 81], [100, 84], [88, 84]].map(([x, y]) => [x + hx, y + hy]);
    const ear = [[90, 66], [92, 50], [99, 66]].map(([x, y]) => [x + hx, y + hy]);
    out.push(poly(ear, P.mainD, { sw: 3 }));
    // hàm dưới (mở khi cắn)
    out.push(g(`rotate(${p.jaw * 22} ${98 + hx} ${82 + hy})`, poly([[96, 80], [112, 80], [110, 86], [98, 86]].map(([x, y]) => [x + hx, y + hy]), P.dark, { sw: 3 })));
    out.push(poly(head, P.main, { sw: 4 }));
    out.push(poly([[100, 76], [114, 76], [112, 81], [100, 84]].map(([x, y]) => [x + hx, y + hy]), P.mainD, { sw: 0 }));
    out.push(poly(head, 'none', { sw: 4 }));
    out.push(line(90, 65 + hy, 96, 68.5 + hy, P.mainHi, 2));
    out.push(circle(113 + hx, 77 + hy, 1.6, C.ink));
    out.push(eye(s, 101 + hx, 73 + hy, 4.5, p));
    // chân gần
    out.push(legSide(80, 94 + by, sw(0) - p.crouch * 10, P.leg, 10, lift(0)));
    out.push(legSide(46, 94 + by, sw(Math.PI) + p.crouch * 14, P.leg, 11, lift(Math.PI)));
    return out.join('');
  },
  down(s, P, p) {
    const out = [];
    const cr = p.crouch * 4;
    const by = p.bob + cr;
    const st = (k) => (p.phase == null ? 0 : Math.max(0, Math.sin(p.phase + k)) * 5);
    // đuôi phía sau (thấy chóp trên lưng)
    const tw = p.phase == null ? (p.idle ?? 0) * 1.5 : Math.sin(p.phase) * 5;
    out.push(poly([[62, 76 + by], [66 + tw, 58 + by - p.crouch * 6], [72 + tw, 62 + by], [68, 78 + by]], P.mainD, { sw: 3 }));
    // chân sau (xa)
    out.push(legFront(46, 88 + by, 104 - st(Math.PI), P.legD, 9), legFront(82, 88 + by, 104 - st(0), P.legD, 9));
    // thân sau đầu (vai rộng)
    const body = [[40, 80], [88, 80], [92, 100], [36, 100]].map(([x, y]) => [x, y + by]);
    out.push(poly(body, P.main, { sw: 4 }));
    out.push(poly([[38, 92], [90, 92], [92, 100], [36, 100]].map(([x, y]) => [x, y + by]), P.mainD, { sw: 0 }));
    out.push(poly(body, 'none', { sw: 4 }));
    out.push(path(`M74 ${82 + by} Q84 ${80 + by} 88 ${88 + by} Q80 ${90 + by} 74 ${82 + by}Z`, P.moss, { sw: 2.5 }));
    out.push(polyline([[42, 86 + by], [46, 90 + by], [42, 94 + by]], P.crack, 3));
    const fin = p.charge > 0 ? mix(P.mainD, C.orange, p.charge) : P.mainD;
    if (p.charge > 0) out.push(s.glow(64, 74 + by, 30, C.orange, 0.45 * p.charge, 10));
    for (const x of [40, 88]) out.push(poly([[x - 4, 84 + by], [x, 72 + by - p.charge * 4], [x + 4, 82 + by]], fin, { sw: 2.5 }));
    // chân trước (gần)
    out.push(legFront(52, 94 + by, GROUND - st(0), P.leg, 11), legFront(76, 94 + by, GROUND - st(Math.PI), P.leg, 11));
    // đầu
    const hy = by + p.crouch * 5 + p.lunge * 0.3;
    const H = (arr) => arr.map(([x, y]) => [x, y + hy]);
    out.push(poly(H([[48, 68], [42, 46], [58, 62]]), P.mainD, { sw: 3 }), poly(H([[80, 68], [86, 46], [70, 62]]), P.mainD, { sw: 3 }));
    out.push(poly(H([[46, 62], [48, 56], [54, 60]]), P.dark, { sw: 0 }), poly(H([[82, 62], [80, 56], [74, 60]]), P.dark, { sw: 0 }));
    out.push(poly(H([[50, 60], [78, 60], [86, 70], [80, 82], [48, 82], [42, 70]]), P.main, { sw: 4 }));
    out.push(line(52, 63 + hy, 76, 63 + hy, P.mainHi, 2));
    // mõm + hàm
    const j = p.jaw * 6;
    out.push(poly(H([[57, 86], [71, 86], [69, 92 + j], [59, 92 + j]]), P.dark, { sw: 3 }));
    out.push(poly(H([[56, 74], [72, 74], [71, 86], [64, 89], [57, 86]]), P.mainD, { sw: 3 }));
    out.push(poly(H([[60, 82], [68, 82], [64, 86]]), C.ink, { sw: 0 }));
    out.push(polyline(H([[60, 64], [64, 68], [68, 64]]), P.crack, 2.5));
    out.push(eye(s, 54, 72 + hy, 4.5, p, -1), eye(s, 74, 72 + hy, 4.5, p, 1));
    return out.join('');
  },
  up(s, P, p) {
    const out = [];
    const cr = p.crouch * 4;
    const by = p.bob + cr;
    const st = (k) => (p.phase == null ? 0 : Math.max(0, Math.sin(p.phase + k)) * 5);
    // chân trước (xa)
    out.push(legFront(54, 80 + by, 100 - st(0), P.legD, 9), legFront(74, 80 + by, 100 - st(Math.PI), P.legD, 9));
    // đầu (sau gáy)
    const hy = by + p.crouch * 6 - p.lunge * 0.4;
    const H = (arr) => arr.map(([x, y]) => [x, y + hy]);
    if (p.eyeBig > 0) out.push(s.glow(48, 64 + hy, 8 + 6 * p.eyeBig, C.eye, 0.6 * p.eyeBig), s.glow(80, 64 + hy, 8 + 6 * p.eyeBig, C.eye, 0.6 * p.eyeBig));
    out.push(poly(H([[50, 62], [48, 44], [58, 56]]), P.mainD, { sw: 3 }), poly(H([[78, 62], [80, 44], [70, 56]]), P.mainD, { sw: 3 }));
    out.push(poly(H([[52, 56], [76, 56], [80, 68], [48, 68]]), P.main, { sw: 4 }));
    out.push(line(56, 59 + hy, 72, 59 + hy, P.mainHi, 2));
    // thân (lưng)
    const body = [[44, 70], [84, 70], [90, 82], [86, 100], [42, 100], [38, 82]].map(([x, y]) => [x, y + by]);
    out.push(poly(body, P.main, { sw: 4 }));
    out.push(poly([[38, 88], [90, 88], [86, 100], [42, 100]].map(([x, y]) => [x, y + by]), P.mainD, { sw: 0 }));
    out.push(poly(body, 'none', { sw: 4 }));
    out.push(path(`M68 ${73 + by} Q80 ${70 + by} 84 ${78 + by} Q78 ${84 + by} 70 ${80 + by}Z`, P.moss, { sw: 2.5 }));
    const fin = p.charge > 0 ? mix(P.mainD, C.orange, p.charge) : P.mainD;
    if (p.charge > 0) out.push(s.glow(64, 82 + by, 22, C.orange, 0.5 * p.charge, 14));
    for (const y of [72, 80, 88]) out.push(poly([[60, y + 6 + by], [64, y - 2 + by - p.charge * 2], [68, y + 6 + by]], fin, { sw: 2.5 }));
    out.push(polyline([[46, 84 + by], [50, 88 + by], [46, 92 + by]], P.crack, 3));
    // chân sau (gần) + đuôi
    out.push(legFront(48, 94 + by, GROUND - st(Math.PI), P.leg, 11), legFront(80, 94 + by, GROUND - st(0), P.leg, 11));
    const tw = p.phase == null ? (p.idle ?? 0) * 1.5 - 2 : Math.sin(p.phase) * 6;
    out.push(poly([[60, 96 + by], [68, 96 + by], [66 + tw, 114 - p.crouch * 6], [60 + tw, 112 - p.crouch * 6]], P.mainD, { sw: 3 }));
    return out.join('');
  },
  fx(s, facing, p) {
    if (p.fx === 'hit') return slash(s, facing, 1);
    if (p.fx === 'trail') return slash(s, facing, 0.45);
    return '';
  },
};

// vệt cào 3 đường (cận chiến)
function slash(s, facing, a) {
  const arcs = [];
  const mk = (d) => arcs.push(path(d, 'none', { sw: 7, stroke: C.orange, op: a }), path(d, 'none', { sw: 2.5, stroke: C.white, op: a }));
  if (facing === 'side') {
    for (const k of [0, 7, 14]) mk(`M${104 + k * 0.4} ${60 + k} Q${124} ${70 + k} ${114 + k * 0.3} ${86 + k}`);
    arcs.unshift(s.glow(116, 78, 16, C.orange, 0.5 * a));
  } else if (facing === 'down') {
    for (const k of [0, 8, 16]) mk(`M${44 + k} ${98} Q${56 + k} ${126} ${70 + k} ${110}`);
    arcs.unshift(s.glow(64, 110, 20, C.orange, 0.5 * a, 12));
  } else {
    for (const k of [0, 8, 16]) mk(`M${44 + k} ${50} Q${56 + k} ${26} ${70 + k} ${40}`);
    arcs.unshift(s.glow(64, 40, 20, C.orange, 0.5 * a, 12));
  }
  return arcs.join('');
}

// =====================================================================
// 2. Bọ Pháo Lá — đánh xa
// =====================================================================
const BEETLE_MUZZLE_Y = 56; // độ cao nòng ở hướng side → dùng cho clip projectile
const BEETLE = {
  atlas: 'creep_bo_phao',
  P: { main: C.leaf, mainD: '#1F6B42', mainHi: '#5FD07F', dark: C.armor, darkD: '#1A1F36', moss: '#3FA35A', mossD: C.leafD, crack: C.toxic, leg: '#1A1F36', legD: '#1A1F36', accent: C.steelL, accentD: C.steel },
  shadow: { side: 30, down: 28, up: 28 },
  legsSide(p, by, far) {
    const out = [];
    const xs = far ? [50, 66, 80] : [46, 62, 78];
    xs.forEach((x, k) => {
      const ph = p.phase == null ? 0 : Math.sin(p.phase + k * 2.1 + (far ? Math.PI : 0));
      const lift = p.phase == null ? 0 : Math.max(0, ph) * 4;
      const fx = x + (k - 1) * 8 + ph * 5;
      const top = 94 + by;
      out.push(polyline([[x, top], [x + (k - 1) * 6 + ph * 3, top + 6 - lift], [fx, GROUND - lift]], C.ink, far ? 4 : 5));
      if (!far) out.push(polyline([[x, top], [x + (k - 1) * 6 + ph * 3, top + 6 - lift], [fx, GROUND - lift]], C.steel, 2));
    });
    return out.join('');
  },
  cannon(s, P, p, px, py, ang, len = 32) {
    const out = [];
    const rc = p.recoil * 5;
    const rad = (ang * Math.PI) / 180;
    const mx = px + Math.cos(rad) * (len - rc), my = py + Math.sin(rad) * (len - rc);
    out.push(poly(ngon(px, py + 2, 9, 6, 0, 6), P.accentD, { sw: 3 }));
    out.push(g(`rotate(${ang} ${px} ${py})`, rect(px - rc, py - 5, len, 10, P.accent, { sw: 3 }), line(px + 4 - rc, py - 2, px + len - 6 - rc, py - 2, C.steelHi, 2), rect(px + len - 8 - rc, py - 6.5, 8, 13, P.accentD, { sw: 3 })));
    const ch = p.charge;
    out.push(s.glow(mx, my, 7 + ch * 10, C.lime, 0.55 + ch * 0.4));
    out.push(circle(mx, my, 3.5 + ch * 2, C.lime, { sw: 2 }), circle(mx, my, 1.6 + ch, C.white));
    return out.join('');
  },
  side(s, P, p) {
    const out = [];
    const by = p.bob + p.crouch * 3;
    out.push(this.legsSide(p, by, true));
    // vỏ lá
    const shell = [[34, 96], [42, 78], [56, 70], [80, 70], [90, 82], [92, 96]].map(([x, y]) => [x, y + by]);
    out.push(poly(shell, P.main, { sw: 4 }));
    out.push(poly([[64, 70], [80, 70], [90, 82], [92, 96], [64, 96]].map(([x, y]) => [x, y + by]), P.mainD, { sw: 0 }));
    out.push(poly([[34, 96], [92, 96], [90, 100], [38, 100]].map(([x, y]) => [x, y + by]), P.dark, { sw: 3 }));
    out.push(poly(shell, 'none', { sw: 4 }));
    out.push(line(64, 71 + by, 64, 95 + by, C.ink, 2.5), polyline([[42, 80 + by], [54, 73 + by]], P.mainHi, 2));
    out.push(polyline([[48, 82 + by], [53, 87 + by], [48, 92 + by]], P.crack, 3));
    // đầu
    const hy = by + p.crouch * 3;
    const head = [[86, 84], [100, 82], [110, 88], [108, 98], [92, 100], [86, 96]].map(([x, y]) => [x, y + hy]);
    out.push(poly(head, P.dark, { sw: 4 }));
    out.push(poly([[106, 92], [114, 94], [108, 98]].map(([x, y]) => [x, y + hy]), C.steel, { sw: 2 }));
    out.push(eye(s, 101, 89 + hy, 4.5, p));
    out.push(this.legsSide(p, by, false));
    // pháo lưng
    const ang = -25 - p.crouch * 6;
    out.push(this.cannon(s, P, p, 62, 70 + by, ang));
    return out.join('');
  },
  down(s, P, p) {
    const out = [];
    const by = p.bob + p.crouch * 3;
    // chân 3 cặp
    [[-1, 0], [1, 0], [-1, 1], [1, 1], [-1, 2], [1, 2]].forEach(([sd, k]) => {
      const ph = p.phase == null ? 0 : Math.sin(p.phase + k * 2.1 + (sd > 0 ? Math.PI : 0));
      const lift = p.phase == null ? 0 : Math.max(0, ph) * 4;
      const x0 = 64 + sd * 20, y0 = 84 + k * 6 + by;
      const x1 = 64 + sd * (32 + k * 2), y1 = 86 + k * 6 + by - lift;
      const x2 = 64 + sd * (36 + k * 3), y2 = 100 + k * 6 - lift;
      out.push(polyline([[x0, y0], [x1, y1], [x2, y2]], C.ink, 5), polyline([[x0, y0], [x1, y1], [x2, y2]], C.steel, 2));
    });
    // vỏ
    const shell = [[38, 96], [40, 78], [52, 68], [76, 68], [88, 78], [90, 96]].map(([x, y]) => [x, y + by]);
    out.push(poly(shell, P.main, { sw: 4 }));
    out.push(poly([[64, 68], [76, 68], [88, 78], [90, 96], [64, 96]].map(([x, y]) => [x, y + by]), P.mainD, { sw: 0 }));
    out.push(poly(shell, 'none', { sw: 4 }));
    out.push(line(64, 68 + by, 64, 96 + by, C.ink, 2.5), polyline([[42, 80 + by], [52, 71 + by]], P.mainHi, 2));
    out.push(polyline([[80, 80 + by], [84, 85 + by], [80, 90 + by]], P.crack, 3));
    // pháo hướng về phía trước (người xem): thấy miệng nòng
    const rc = p.recoil * 4;
    out.push(poly(ngon(64, 74 + by, 10, 6, 0, 7), P.accentD, { sw: 3 }));
    out.push(rect(57, 58 + by + rc, 14, 16, P.accent, { sw: 3 }), line(60, 60 + by + rc, 60, 72 + by, C.steelHi, 2));
    const my = 60 + by + rc;
    out.push(ellipse(64, my, 9, 6.5, P.accentD, { sw: 3 }));
    out.push(s.glow(64, my, 9 + p.charge * 10, C.lime, 0.6 + p.charge * 0.35));
    out.push(ellipse(64, my, 5 + p.charge * 2, 3.5 + p.charge * 1.4, C.lime, { sw: 2 }), circle(64, my, 1.8 + p.charge, C.white));
    // đầu phía trước
    const hy = by + p.crouch * 3 + p.lunge * 0.15;
    const H = (arr) => arr.map(([x, y]) => [x, y + hy]);
    out.push(poly(H([[50, 90], [78, 90], [82, 100], [74, 108], [54, 108], [46, 100]]), P.dark, { sw: 4 }));
    out.push(poly(H([[54, 106], [58, 112], [62, 106]]), C.steel, { sw: 2 }), poly(H([[66, 106], [70, 112], [74, 106]]), C.steel, { sw: 2 }));
    out.push(eye(s, 57, 98 + hy, 4, p, -1), eye(s, 71, 98 + hy, 4, p, 1));
    return out.join('');
  },
  up(s, P, p) {
    const out = [];
    const by = p.bob + p.crouch * 3;
    // đầu phía xa (trên)
    const hy = by - p.lunge * 0.15;
    if (p.eyeBig > 0) out.push(s.glow(64, 62 + hy, 10 + 8 * p.eyeBig, C.eye, 0.55 * p.eyeBig));
    out.push(poly([[52, 70], [56, 60], [72, 60], [76, 70]].map(([x, y]) => [x, y + hy]), P.dark, { sw: 3 }));
    [[-1, 0], [1, 0], [-1, 1], [1, 1], [-1, 2], [1, 2]].forEach(([sd, k]) => {
      const ph = p.phase == null ? 0 : Math.sin(p.phase + k * 2.1 + (sd > 0 ? Math.PI : 0));
      const lift = p.phase == null ? 0 : Math.max(0, ph) * 4;
      const x0 = 64 + sd * 20, y0 = 80 + k * 8 + by;
      const x1 = 64 + sd * (32 + k * 2), y1 = 82 + k * 8 + by - lift;
      const x2 = 64 + sd * (36 + k * 2), y2 = 94 + k * 8 - lift;
      out.push(polyline([[x0, y0], [x1, y1], [x2, y2]], C.ink, 5), polyline([[x0, y0], [x1, y1], [x2, y2]], C.steel, 2));
    });
    const shell = [[38, 100], [38, 80], [48, 68], [80, 68], [90, 80], [90, 100], [78, 108], [50, 108]].map(([x, y]) => [x, y + by]);
    out.push(poly(shell, P.main, { sw: 4 }));
    out.push(poly([[64, 68], [80, 68], [90, 80], [90, 100], [78, 108], [64, 108]].map(([x, y]) => [x, y + by]), P.mainD, { sw: 0 }));
    out.push(poly(shell, 'none', { sw: 4 }));
    out.push(line(64, 70 + by, 64, 108 + by, C.ink, 2.5), polyline([[42, 84 + by], [48, 72 + by]], P.mainHi, 2));
    out.push(polyline([[46, 92 + by], [51, 97 + by], [46, 102 + by]], P.crack, 3));
    // pháo chĩa lên (xa người xem)
    out.push(this.cannon(s, P, p, 64, 84 + by, -90, 34));
    return out.join('');
  },
  fx(s, facing, p) {
    if (p.fx !== 'hit' && p.fx !== 'trail') return '';
    const a = p.fx === 'hit' ? 1 : 0.5;
    const by = 0;
    const [x, y] = facing === 'side' ? [96, 50] : facing === 'down' ? [64, 52] : [64, 44];
    const r = p.fx === 'hit' ? 13 : 8;
    return [s.glow(x, y + by, r * 2, C.lime, 0.7 * a), poly(star(x, y + by, r, r * 0.42, 8, -90), C.lime, { sw: 2.5, op: a }), poly(star(x, y + by, r * 0.55, r * 0.25, 8, -67.5), C.white, { sw: 0, op: a })].join('');
  },
};

// =====================================================================
// 3. Tê Tê Giáp Lá — phòng thủ, khiên phía trước
// =====================================================================
const PANGOLIN = {
  atlas: 'creep_te_te',
  P: { main: C.wood, mainD: '#4E3428', mainHi: '#9A7258', dark: C.armor, darkD: '#1A1F36', moss: C.leaf, mossD: C.leafD, crack: C.toxic, leg: '#4E3428', legD: '#3A261D', accent: C.steelL, accentD: C.steel },
  shadow: { side: 36, down: 30, up: 30 },
  shieldEdge(p) {
    return p.charge > 0 ? mix(C.toxic, C.orange, Math.min(1, p.charge * 1.4)) : C.toxic;
  },
  side(s, P, p) {
    const out = [];
    const by = p.bob + p.crouch * 3;
    const st = (k) => (p.phase == null ? 0 : Math.sin(p.phase + k) * 18);
    const lift = (k) => (p.phase == null ? 0 : Math.max(0, Math.sin(p.phase + k + Math.PI / 2)) * 4);
    // đuôi chạm đất
    const tw = p.phase == null ? 0 : Math.sin(p.phase) * 2;
    out.push(poly([[40, 92 + by], [20, 104 + tw], [16, 110], [26, 110], [44, 102 + by]], P.mainD, { sw: 3 }));
    out.push(line(26, 103, 30, 108, C.ink, 1.5), line(33, 99 + by * 0.5, 36, 105, C.ink, 1.5));
    // chân xa
    out.push(legSide(78, 98 + by, st(Math.PI), P.legD, 9, lift(Math.PI)), legSide(46, 98 + by, st(0), P.legD, 9, lift(0)));
    // thân gù có vảy
    const body = [[32, 104], [34, 86], [44, 72], [60, 66], [76, 68], [88, 78], [90, 104]].map(([x, y]) => [x, y + by]);
    out.push(poly(body, P.main, { sw: 4 }));
    out.push(poly([[33, 96], [90, 96], [90, 104], [32, 104]].map(([x, y]) => [x, y + by]), P.mainD, { sw: 0 }));
    out.push(poly(body, 'none', { sw: 4 }));
    for (const [x0, y0, x1, y1] of [[38, 84, 56, 78], [36, 92, 60, 86], [52, 72, 66, 70]]) out.push(polyline([[x0, y0 + by], [(x0 + x1) / 2, y0 + by - 4], [x1, y1 + by]], C.ink, 2.5));
    for (const x of [62, 74]) out.push(polyline([[x, 70 + by], [x + 4, 84 + by], [x, 100 + by]], P.mainD, 3));
    out.push(polyline([[46, 75 + by], [58, 69 + by]], P.mainHi, 2));
    // lá rêu trên lưng
    out.push(path(`M48 ${72 + by} Q58 ${60 + by} 68 ${66 + by} Q58 ${72 + by} 48 ${72 + by}Z`, P.moss, { sw: 2.5 }), line(51, 71 + by, 64, 66 + by, P.mossD, 1.5));
    // lõi yếu (lộ khi khiên mở)
    if (p.open > 0) out.push(s.glow(88, 88 + by, 10 + p.open * 6, C.toxic, 0.8 * p.open), poly(ngon(88, 88 + by, 5, 6), C.toxic, { sw: 2, op: Math.min(1, p.open * 1.5) }));
    // chân gần
    out.push(legSide(80, 100 + by, st(0), P.leg, 10, lift(0)), legSide(44, 100 + by, st(Math.PI), P.leg, 10, lift(Math.PI)));
    // đầu + khiên trước (xoay mở quanh bản lề trên)
    const ang = -p.open * 38;
    const edge = this.shieldEdge(p);
    const head = [[84, 70], [94, 60], [104, 62], [104, 72], [90, 76]].map(([x, y]) => [x, y + by]);
    out.push(poly(head, P.dark, { sw: 3.5 }));
    out.push(eye(s, 98, 66 + by, 4, p));
    const shield = [[90, 70], [100, 66], [106, 72], [106, 100], [100, 108], [90, 106]].map(([x, y]) => [x, y + by]);
    const sh = [];
    if (p.charge > 0) sh.push(s.glow(106, 88 + by, 16, C.orange, 0.55 * p.charge, 24));
    sh.push(poly(shield, P.accent, { sw: 4 }));
    sh.push(poly([[99, 67], [106, 72], [106, 100], [100, 108], [99, 107]].map(([x, y]) => [x, y + by]), P.accentD, { sw: 0 }));
    sh.push(poly(shield, 'none', { sw: 4 }));
    sh.push(line(92, 74 + by, 92, 102 + by, C.steelHi, 2), line(94, 86 + by, 104, 86 + by, C.ink, 2));
    sh.push(polyline([[106.5, 74 + by], [106.5, 99 + by]], edge, 3.5));
    out.push(g(`rotate(${ang} 96 ${68 + by})`, sh));
    return out.join('');
  },
  down(s, P, p) {
    const out = [];
    const by = p.bob + p.crouch * 3;
    const st = (k) => (p.phase == null ? 0 : Math.max(0, Math.sin(p.phase + k)) * 4);
    // thân gù phía sau khiên
    const body = [[34, 98], [36, 76], [50, 62], [78, 62], [92, 76], [94, 98]].map(([x, y]) => [x, y + by]);
    out.push(poly(body, P.main, { sw: 4 }));
    out.push(poly(body, 'none', { sw: 4 }));
    for (const y of [70, 78]) out.push(polyline([[40, y + 8 + by], [64, y + by], [88, y + 8 + by]], C.ink, 2.5));
    out.push(path(`M52 ${64 + by} Q64 ${52 + by} 76 ${64 + by} Q64 ${68 + by} 52 ${64 + by}Z`, P.moss, { sw: 2.5 }));
    // chân
    out.push(legFront(42, 96 + by, GROUND - st(0), P.leg, 10), legFront(86, 96 + by, GROUND - st(Math.PI), P.leg, 10));
    // đầu nhô trên khiên
    const hy = by + p.crouch * 2;
    out.push(poly([[52, 76], [56, 66], [72, 66], [76, 76]].map(([x, y]) => [x, y + hy]), P.dark, { sw: 3.5 }));
    out.push(eye(s, 58, 72 + hy, 3.5, p, -1), eye(s, 70, 72 + hy, 3.5, p, 1));
    // lõi yếu
    if (p.open > 0) out.push(s.glow(64, 92 + by, 12 + p.open * 6, C.toxic, 0.8 * p.open), poly(ngon(64, 92 + by, 6, 6), C.toxic, { sw: 2 }));
    // khiên (mở = trượt lên + co lại)
    const lift = p.open * 14;
    const sy = by - lift;
    const sc = 1 - p.open * 0.35;
    const edge = this.shieldEdge(p);
    const shield = [[44, 78], [84, 78], [90, 92], [84, 108], [44, 108], [38, 92]].map(([x, y]) => [64 + (x - 64), 78 + (y - 78) * sc + sy]);
    if (p.charge > 0) out.push(s.glow(64, 94 + sy, 34, C.orange, 0.5 * p.charge, 22));
    out.push(poly(shield, P.accent, { sw: 4 }));
    out.push(poly(shield.slice(0, 2).concat([[shield[1][0], shield[1][1] + 4], [shield[0][0], shield[0][1] + 4]]), C.steelHi, { sw: 0 }));
    out.push(poly(shield, 'none', { sw: 4 }));
    out.push(polyline(shield.concat([shield[0]]), edge, 2.5));
    const cy = 78 + 15 * sc + sy;
    out.push(poly(ngon(64, cy, 8 * sc + 2, 6), P.accentD, { sw: 2.5 }), line(46, cy, 56, cy, C.ink, 2), line(72, cy, 82, cy, C.ink, 2));
    out.push(polyline([[62, cy - 3], [66, cy], [62, cy + 3]], P.crack, 2.5));
    return out.join('');
  },
  up(s, P, p) {
    const out = [];
    const by = p.bob + p.crouch * 3;
    const st = (k) => (p.phase == null ? 0 : Math.max(0, Math.sin(p.phase + k)) * 4);
    // mép khiên phía xa
    const edge = this.shieldEdge(p);
    if (p.charge > 0) out.push(s.glow(64, 64 + by, 30, C.orange, 0.5 * p.charge, 10));
    out.push(poly([[44, 70], [48, 58 - p.open * 6], [80, 58 - p.open * 6], [84, 70]].map(([x, y]) => [x, y + by]), P.accent, { sw: 3.5 }));
    out.push(line(48, 60 + by - p.open * 6, 80, 60 + by - p.open * 6, edge, 2.5));
    if (p.eyeBig > 0) out.push(s.glow(64, 62 + by, 10 + p.eyeBig * 6, C.eye, 0.5 * p.eyeBig));
    out.push(legFront(42, 90 + by, 104 - st(Math.PI), P.legD, 9), legFront(86, 90 + by, 104 - st(0), P.legD, 9));
    // lưng vảy
    const body = [[34, 100], [34, 78], [46, 64], [82, 64], [94, 78], [94, 100], [80, 108], [48, 108]].map(([x, y]) => [x, y + by]);
    out.push(poly(body, P.main, { sw: 4 }));
    out.push(poly([[64, 64], [82, 64], [94, 78], [94, 100], [80, 108], [64, 108]].map(([x, y]) => [x, y + by]), P.mainD, { sw: 0, op: 0.6 }));
    out.push(poly(body, 'none', { sw: 4 }));
    for (const y of [72, 82, 92]) out.push(polyline([[38, y + 8 + by], [64, y + by], [90, y + 8 + by]], C.ink, 2.5));
    out.push(polyline([[40, 78 + by], [56, 69 + by]], P.mainHi, 2));
    out.push(path(`M56 ${74 + by} Q66 ${64 + by} 76 ${72 + by} Q66 ${78 + by} 56 ${74 + by}Z`, P.moss, { sw: 2.5 }));
    out.push(polyline([[80, 84 + by], [84, 89 + by], [80, 94 + by]], P.crack, 3));
    // chân gần + đuôi về phía người xem
    out.push(legFront(44, 100 + by, GROUND - st(0), P.leg, 10), legFront(84, 100 + by, GROUND - st(Math.PI), P.leg, 10));
    const tw = p.phase == null ? 0 : Math.sin(p.phase) * 3;
    out.push(poly([[56, 102 + by], [72, 102 + by], [68 + tw, 118], [60 + tw, 118]], P.mainD, { sw: 3 }));
    out.push(line(58 + tw, 110, 70 + tw, 110, C.ink, 1.5));
    return out.join('');
  },
  fx(s, facing, p) {
    if (p.fx !== 'hit' && p.fx !== 'trail') return '';
    const a = p.fx === 'hit' ? 1 : 0.45;
    const arcs = [];
    const mk = (d, w) => arcs.push(path(d, 'none', { sw: w + 4, stroke: C.orange, op: a }), path(d, 'none', { sw: w * 0.5, stroke: '#FFE0B0', op: a }));
    if (facing === 'side') {
      arcs.push(s.glow(118, 88, 16, C.orange, 0.6 * a, 26));
      mk('M114 66 Q124 88 114 110', 4);
      mk('M120 74 Q126 88 120 102', 3);
    } else if (facing === 'down') {
      arcs.push(s.glow(64, 118, 34, C.orange, 0.6 * a, 10));
      mk('M36 116 Q64 128 92 116', 4);
      mk('M46 122 Q64 128 82 122', 3);
    } else {
      arcs.push(s.glow(64, 50, 34, C.orange, 0.6 * a, 10));
      mk('M36 54 Q64 38 92 54', 4);
      mk('M46 46 Q64 36 82 46', 3);
    }
    return arcs.join('');
  },
};

// ---------- Dựng khung ----------
function shadowEl(rx, dx = 0) {
  return ellipse(CX + dx, GROUND, rx, rx * 0.22, '#000', { op: 0.3 });
}
function lungeTransform(facing, l) {
  if (!l) return '';
  if (facing === 'side') return `translate(${l} 0)`;
  if (facing === 'down') return `translate(0 ${l * 0.5})`;
  return `translate(0 ${-l * 0.5})`;
}

/** Phóng hình quanh điểm chân để các hướng có cỡ nhìn tương đương. */
function scaleT(creep, facing) {
  const k = creep.scale?.[facing] ?? 1;
  return k === 1 ? '' : `translate(${CX} ${GROUND}) scale(${k}) translate(${-CX} ${-GROUND})`;
}

function frame(creep, facing, clip, i) {
  const s = new Svg(128, { hd: HD });
  const p = poseFor(clip, i);
  // khiên Tê Tê chỉ mở sau đòn húc; quái khác không dùng open
  if (creep !== PANGOLIN) p.open = 0;
  const P = p.flash ? flashPal(creep.P) : creep.P;
  const rx = creep.shadow[facing] * (creep.scale?.[facing] ?? 1);
  const l = facing === 'side' ? p.lunge : 0;
  s.add(shadowEl(rx, l * 0.8));
  const bodyStr = creep[facing](s, P, p);
  s.add(g(lungeTransform(facing, p.lunge), g(scaleT(creep, facing), bodyStr)));
  if (p.bolt) {
    const [x, y] = facing === 'side' ? [70, 80] : [64, 82];
    s.add(sparks(s, x, y, i + 1, p.flash ? C.cyan : C.white));
    if (p.flash) s.add(s.glow(x, y, 26, C.white, 0.35));
  }
  s.add(creep.fx(s, facing, p));
  return s;
}

/** defeat (chỉ _down): tắt mắt → nứt sáng → vỡ mảnh giáp → mảnh hóa đom đóm/ánh sáng bay lên. */
function defeatFrame(creep, i) {
  const s = new Svg(128, { hd: HD });
  const p = poseFor('idle', 0);
  p.eye = i === 0 ? 0.3 : 0;
  const R = rng(7 + creep.atlas.length);
  const shards = Array.from({ length: 10 }, (_, k) => {
    const a = (k / 10) * Math.PI * 2 + R() * 0.4;
    return { a, sp: 10 + R() * 14, rot: R() * 360, sz: 4 + R() * 4, col: [creep.P.main, creep.P.mainD, C.steelL, creep.P.moss][k % 4] };
  });
  const bodyOp = [1, 1, 0.75, 0.4, 0.12, 0][i];
  const sink = [0, 1, 2, 3, 4, 4][i];
  s.add(ellipse(CX, GROUND, creep.shadow.down * (1 - i * 0.12), creep.shadow.down * 0.22 * (1 - i * 0.12), '#000', { op: 0.3 }));
  if (bodyOp > 0) {
    let body = creep.down(s, creep.P, { ...p, crouch: Math.min(1, i * 0.3) });
    s.add(gOp(bodyOp, g(`translate(0 ${sink})`, g(scaleT(creep, 'down'), body))));
    if (i >= 1 && i <= 3) {
      // vết nứt sáng trắng-cyan trên thân
      s.add(gOp(i === 3 ? 0.5 : 1, polyline([[52, 74], [58, 82], [54, 90], [62, 98]], C.white, 2.5), polyline([[76, 76], [70, 86], [76, 94]], C.cyan, 2.5)));
    }
  }
  if (i === 0 || i === 1) s.add(sparks(s, 64, 80, 3 + i, C.cyan));
  if (i === 1) s.add(s.glow(64, 84, 30, C.white, 0.35));
  // mảnh giáp văng
  if (i >= 2 && i <= 4) {
    const t = (i - 1) / 3;
    shards.forEach((sh, k) => {
      const x = 64 + Math.cos(sh.a) * sh.sp * (1 + t * 1.6);
      const y = 84 + Math.sin(sh.a) * sh.sp * 0.7 * (1 + t * 1.6) - t * 10;
      const op = i === 4 ? 0.5 : 1;
      if (i >= 3 && k % 2) {
        // mảnh hóa ánh sáng
        s.add(s.glow(x, y, 7, k % 4 === 1 ? C.lime : C.cyan, 0.8 * op), circle(x, y, 2.2, C.white, { op }));
      } else {
        s.add(g(`rotate(${sh.rot + i * 40} ${x} ${y})`, poly([[x - sh.sz, y], [x, y - sh.sz * 0.7], [x + sh.sz * 0.8, y + sh.sz * 0.5]], sh.col, { sw: 2, op })));
      }
    });
  }
  // lõi bóng tối → ánh sáng
  if (i >= 2) {
    const cy = 84 - (i - 2) * 9;
    const col = i === 2 ? C.toxic : i === 3 ? mix(C.toxic, C.cyan, 0.6) : C.cyan;
    const op = i === 5 ? 0.6 : 1;
    s.add(s.glow(64, cy, 14 + (i - 2) * 3, col, 0.8 * op), poly(ngon(64, cy, 5, 6), col, { sw: 2, op }), circle(64, cy, 2, C.white, { op }));
  }
  // đom đóm bay lên
  if (i >= 3) {
    const k0 = i - 3;
    const flies = [[40, 70], [86, 64], [52, 52], [78, 44], [64, 36], [46, 40], [84, 84]];
    flies.forEach(([x, y], k) => {
      const yy = y - k0 * 10 - (k % 3) * 2;
      const op = i === 5 ? (k % 2 ? 0.4 : 0.8) : 1;
      if (yy > 4) s.add(s.glow(x, yy, 6, C.lime, 0.75 * op), circle(x, yy, 1.8, C.lime, { op }));
    });
  }
  if (i === 5) s.add(path('M64 14 L66 20 L72 22 L66 24 L64 30 L62 24 L56 22 L62 20Z', C.white, { sw: 0, op: 0.9 }));
  return s;
}

/** projectile (chỉ side): viên lime lõi trắng + vệt 3 đoạn, tâm ở (64, BEETLE_MUZZLE_Y), bóng tại chân (64,112). */
function projectileFrame(i) {
  const s = new Svg(128);
  const y = BEETLE_MUZZLE_Y;
  const wob = [0, 1, 0, -1][i];
  s.add(ellipse(64, GROUND, 7, 2, '#000', { op: 0.25 }));
  // vệt 3 đoạn phía sau (bên trái)
  [[-14, 5, 0.75], [-26, 4, 0.5], [-37, 3, 0.3]].forEach(([dx, r, op], k) => s.add(ellipse(64 + dx - (i % 2) * 2, y + (k % 2 ? wob : -wob) * 0.6, r * 1.8, r, C.lime, { op })));
  s.add(s.glow(64, y, 18, C.lime, 0.7));
  s.add(poly(star(64, y, 10, 5, 4, i * 22.5), C.lime, { sw: 2.5 }));
  s.add(circle(64, y, 6, C.lime, { sw: 2 }), circle(64, y, 3.2, C.white));
  s.add(circle(64 + 8 * Math.cos(i * 1.6), y + 8 * Math.sin(i * 1.6), 1.5, C.white));
  return s;
}

// ---------- Ghi ----------
let total = 0;
for (const creep of [WOLF, BEETLE, PANGOLIN]) {
  const root = `sprites/${creep.atlas}`;
  cleanDir(root);
  const clips = {};
  for (const [clip, def] of Object.entries(CLIPS)) {
    clips[clip] = { fps: def.fps, loop: def.loop, facings: def.facings, frames: def.frames, ...(def.events ? { events: { ...def.events } } : {}) };
    for (const facing of def.facings) {
      for (let i = 0; i < def.frames; i++) {
        const svg = clip === 'defeat' ? defeatFrame(creep, i) : frame(creep, facing, clip, i);
        writeArt(`${root}/${clip}_${facing}/${nn(i)}.svg`, String(svg));
        total++;
      }
    }
  }
  if (creep === BEETLE) {
    clips.attack.events = { 1: 'release' };
    clips.projectile = { fps: 16, loop: true, facings: ['side'], frames: 4 };
    for (let i = 0; i < 4; i++) {
      writeArt(`${root}/projectile_side/${nn(i)}.svg`, String(projectileFrame(i)));
      total++;
    }
  }
  writeArt(`spec/${creep.atlas}.json`, JSON.stringify({ atlas: creep.atlas, bundle: 'forest', clips }, null, 2) + '\n');
}
console.log(`creeps_forest: ${total} khung`);
