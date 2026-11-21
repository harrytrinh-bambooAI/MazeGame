// Sinh 3 pet đồng hành (bảng Design/02-nhan-vat/4-pet/pets.dc.html, DECISIONS "làm cả 3"):
//   pet_drone  — Drone Đom Đóm · bay ngang vai, thân thép lục giác, bụng khoang đèn lime
//   pet_fox    — Cáo Máy Đèn Lồng · chạy 4 chân, giáp cam, đuôi thép mang đèn lồng lục giác vàng
//   pet_turtle — Rùa Pha Lê Hộ Tống · lơ lửng bằng 4 động cơ phản lực, mai pha lê tím #C08BFF/#8E52F0
// Khung 128×128, neo chân/bóng (64,112). Hướng side = nhìn phải. Mắt pet luôn cyan (quái mắt đỏ).
// Clip: idle 8·8 lặp · move 8·12 lặp · alert 6·12 (chỉ down, "!" hiện từ khung 3) · beam 6·12 {3: release}.
//   pet_titach — Tí Tách · đốm sáng có mặt, 2 cánh lá cơ khí gân cyan (story bible "Đốm sáng có mặt, cánh như hai chiếc lá")
// Thêm atlas icon pet_skins: phụ kiện skin đặt lên đầu MỌI pet (skin_leaf/mist/gear/sunmoon) — xem cuối file.
// Chạy: node art/src/pets.mjs
import { Svg, C, poly, path, line, polyline, circle, ellipse, rect, g, gOp, ngon, star, mix, writeArt, cleanDir, nn } from './lib.mjs';
import { mechLeaf, skinMotif, SKINS } from './collectibles.mjs';

const GROUND = 112;
const CX = 64;
const TAU = Math.PI * 2;

const CLIPS = {
  idle: { fps: 8, loop: true, frames: 8, facings: ['down', 'side', 'up'] },
  move: { fps: 12, loop: true, frames: 8, facings: ['down', 'side', 'up'] },
  alert: { fps: 12, loop: false, frames: 6, facings: ['down'] },
  beam: { fps: 12, loop: false, frames: 6, facings: ['down', 'side', 'up'], events: { 3: 'release' } },
};

const VIOLET = '#C08BFF';
const VIOLET_D = '#8E52F0';
const VIOLET_DD = '#5A2EA6';
const ORANGE_D = '#C24E10';
const LIME_D = '#5FC21E';

/** Tư thế chung theo clip/khung. */
function poseFor(clip, i) {
  const p = { bob: 0, flap: 0, phase: null, sway: 0, blink: false, ear: 0, flash: 0, charge: 0, beam: 0, badge: 0, scan: 0, tilt: 0, combat: 0 };
  switch (clip) {
    case 'idle':
      p.bob = Math.sin((i / 8) * TAU) * 2;
      p.flap = i % 2 ? 1 : -1;
      p.sway = Math.sin((i / 8) * TAU);
      p.blink = i === 5;
      break;
    case 'move':
      p.phase = (i / 8) * TAU;
      p.bob = Math.abs(Math.sin(p.phase)) * -1.5;
      p.flap = i % 2 ? 1 : -1;
      p.sway = Math.sin(p.phase) * 1.4;
      p.tilt = 1;
      break;
    case 'alert':
      p.ear = [0.4, 1, 1, 1, 1, 0.8][i];
      p.flash = [0, 1, 0, 1, 0.4, 0][i];
      p.scan = [0, 0.5, 1, 0.6, 0, 0][i];
      p.badge = [0, 0, 0, 1.35, 1, 1][i];
      p.bob = [0, -2, -3, -4, -2, -1][i];
      p.flap = i % 2 ? 1 : -1;
      p.sway = [0, 0.6, 1, 1, 0.6, 0.3][i];
      break;
    case 'beam':
      p.combat = [0.6, 1, 1, 1, 1, 0.5][i];
      p.charge = [0.2, 0.6, 1, 0.5, 0.2, 0][i];
      p.beam = [0, 0, 0, 1, 0.45, 0][i];
      p.bob = [0, -1, -2, 1, 0, 0][i];
      p.flap = i % 2 ? 1 : -1;
      p.ear = [0.3, 0.6, 0.8, 0.8, 0.6, 0.2][i];
      break;
  }
  return p;
}

// ---------- Phụ trợ ----------
function eyeSlit(s, x, y, w, p, flip = 1, col = C.cyan) {
  if (p.blink) return line(x - w, y, x + w, y, '#3A4560', 2);
  const big = p.flash ? 1 : 0;
  return [
    s.glow(x, y, 4 + big * 3, col, 0.55 + big * 0.3),
    poly([[x - w * flip, y - 1.6 - big * 0.6], [x + w * flip, y - 0.2 - big * 0.6], [x + (w - 0.8) * flip, y + 1.6], [x - (w - 0.8) * flip, y + 1.2]], col, { sw: 1.4 }),
  ].join('');
}

/** Huy hiệu "!" lục giác vàng (không dùng font). */
function badge(s, x, y, k) {
  if (!k) return '';
  const r = 8 * k;
  return [
    s.glow(x, y, r * 2.2, C.gold, 0.55),
    poly(ngon(x, y, r, 6, -90), C.gold, { sw: 2.5 }),
    rect(x - 1.5 * k, y - 5.2 * k, 3 * k, 6.4 * k, C.ink, { rx: 1.2 }),
    circle(x, y + 3.6 * k, 1.6 * k, C.ink),
  ].join('');
}
/** Sóng quét 2 vòng cung hai bên. */
function scanArcs(x, y, k, col = C.gold, gap = 8) {
  if (!k) return '';
  const out = [];
  for (const d of [1, -1]) {
    for (const [r, op] of [[10, 1], [15, 0.6]]) {
      const x1 = x + d * (gap + r * 0.3), y1 = y - r * 0.7, x2 = x1, y2 = y + r * 0.7;
      out.push(path(`M${x1} ${y1} Q${x1 + d * r * 0.7} ${y} ${x2} ${y2}`, 'none', { sw: 2.5, stroke: col, op: op * k }));
    }
  }
  return out.join('');
}
/** Tia sáng hỗ trợ: quầng + thân màu + lõi trắng + chớp ở gốc. */
function beamRay(s, x1, y1, x2, y2, col, k) {
  if (!k) return '';
  const w = 7 * k;
  return [
    line(x1, y1, x2, y2, col, w * 2.4, { op: 0.3 }),
    line(x1, y1, x2, y2, col, w),
    line(x1, y1, x2, y2, C.white, w * 0.42),
    s.glow(x1, y1, 12 * k + 4, col, 0.8),
    poly(star(x1, y1, 9 * k + 2, 2.5, 4, 45), C.white, { sw: 0 }),
    poly(star(x2, y2, 8 * k, 2, 4, 0), col, { sw: 0, op: 0.9 }),
  ].join('');
}
/** Tụ năng lượng: chấm sáng + tia nhỏ. */
function chargeDot(s, x, y, col, k) {
  if (!k) return '';
  return [s.glow(x, y, 6 + k * 8, col, 0.7), circle(x, y, 1.5 + k * 2, C.white), poly(star(x, y, 4 + k * 5, 1.2, 4, 0), col, { sw: 0, op: k })].join('');
}
const shadow = (rx, op = 0.3) => ellipse(CX, GROUND, rx, rx * 0.28, '#000', { op });
const T = (dx, dy) => `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`;
const mv = (arr, dx, dy) => arr.map(([x, y]) => [x + dx, y + dy]);

// =====================================================================
// 1. Drone Đom Đóm — bay ngang vai (thân ~y 60–86), bóng tròn rời dưới đất
// =====================================================================
const DRONE = {
  atlas: 'pet_drone',
  light: C.lime,
  hover: 70,
  shadowRx: 12,
  // cánh lưỡi trong suốt
  wing(x, y, len, ang, flip, h = 6) {
    const pts = [[0, -h / 2], [len, -h / 2 - 3], [len + 2, h / 2 - 2], [0, h / 2]].map(([a, b]) => [x + a * flip, y + b]);
    return g(`rotate(${ang * flip} ${x} ${y})`, poly(pts, '#2A6F8A', { sw: 2, op: 0.92 }), line(x + 3 * flip, y - 1, x + (len - 2) * flip, y - h / 2 - 1.5, C.cyan, 1.4));
  },
  body(s, f, p) {
    const out = [];
    const y0 = this.hover + p.bob;
    const fl = p.flap * 10 - p.combat * 26;
    const belly = p.flash ? C.white : C.lime;
    const bellyD = p.flash ? '#E6FFD0' : LIME_D;
    out.push(s.glow(64, y0 + 8, 24, C.lime, 0.45 + p.charge * 0.3));
    if (f === 'down' || f === 'up') {
      const back = f === 'up';
      const wings = [this.wing(56, y0 - 6, 22, -14 + fl, -1), this.wing(72, y0 - 6, 22, -14 + fl, 1), this.wing(56, y0 - 1, 17, 12 - fl * 0.6, -1, 5), this.wing(72, y0 - 1, 17, 12 - fl * 0.6, 1, 5)];
      if (!back) out.push(...wings);
      // ăng-ten
      for (const d of [-1, 1]) {
        out.push(line(64 + d * 4, y0 - 12, 64 + d * 8, y0 - 20, C.steelL, 1.8));
        out.push(poly([[64 + d * 8, y0 - 24], [64 + d * 10, y0 - 20.5], [64 + d * 8, y0 - 17], [64 + d * 6, y0 - 20.5]], C.lime, { sw: 1.4 }));
      }
      // bụng khoang đèn
      const bel = mv([[-11, 1], [11, 1], [13, 9], [8, 19], [-8, 19], [-13, 9]], 64, y0);
      out.push(poly(bel, belly, { sw: 3 }));
      out.push(poly(mv([[1, 1], [11, 1], [13, 9], [8, 19], [1, 19]], 64, y0), bellyD, { sw: 0 }));
      out.push(line(53, y0 + 7, 75, y0 + 7, C.ink, 2), line(55, y0 + 13, 73, y0 + 13, C.ink, 2));
      out.push(poly(bel, 'none', { sw: 3 }));
      if (!back) out.push(line(57, y0 + 4, 55, y0 + 10, C.white, 1.6, { op: 0.8 }));
      // nòng chiến đấu (beam)
      if (p.combat > 0 && !back) for (const d of [-1, 1]) out.push(rect(64 + d * 6 - 2, y0 + 17, 4, 4 + p.combat * 3, C.armor, { sw: 1.6 }));
      // đầu thép lục giác
      const head = mv([[-10, -13], [10, -13], [13, -5], [10, 2], [-10, 2], [-13, -5]], 64, y0);
      out.push(poly(head, C.steel, { sw: 3 }));
      out.push(poly(mv([[0, -13], [10, -13], [13, -5], [10, 2], [0, 2]], 64, y0), '#454C5E', { sw: 0 }));
      out.push(line(56, y0 - 10.5, 72, y0 - 10.5, C.steelHi, 1.6));
      out.push(poly(head, 'none', { sw: 3 }));
      if (!back) {
        out.push(poly(mv([[-10, -7], [10, -7], [9, -1.5], [-9, -1.5]], 64, y0), C.ink, { sw: 0 }));
        out.push(eyeSlit(s, 59, y0 - 4.3, 3.2, p, -1), eyeSlit(s, 69, y0 - 4.3, 3.2, p, 1));
      } else {
        out.push(line(64, y0 - 12, 64, y0 + 1, C.ink, 1.5), circle(58, y0 - 4, 1.4, C.lime), circle(70, y0 - 4, 1.4, C.lime));
        out.push(...wings);
      }
    } else {
      // side: nhìn phải — đầu bên phải, bụng chéo xuống phía sau
      const tl = p.tilt * 8 + p.combat * 6;
      const parts = [];
      parts.push(this.wing(62, y0 - 10, 20, -150 + fl * 1.2, 1, 5));
      const bel = [[-14, -2], [-2, -6], [6, 0], [4, 10], [-8, 14], [-17, 8]].map(([x, y]) => [x + 60, y + y0 + 2]);
      parts.push(poly(bel, belly, { sw: 3 }));
      parts.push(poly([[-17, 8], [4, 6], [4, 10], [-8, 14]].map(([x, y]) => [x + 60, y + y0 + 2]), bellyD, { sw: 0 }));
      parts.push(line(52, y0 - 1, 56, y0 + 13, C.ink, 2), line(46, y0 + 1, 49, y0 + 14, C.ink, 2));
      parts.push(poly(bel, 'none', { sw: 3 }));
      if (p.combat > 0) parts.push(rect(64, y0 + 9, 6 + p.combat * 4, 4, C.armor, { sw: 1.6 }));
      parts.push(line(72, y0 - 10, 78, y0 - 20, C.steelL, 1.8), poly([[78, y0 - 24], [80.5, y0 - 20.5], [78, y0 - 17], [75.5, y0 - 20.5]], C.lime, { sw: 1.4 }));
      const head = [[62, y0 - 12], [76, y0 - 13], [82, y0 - 5], [78, y0 + 4], [64, y0 + 4], [59, y0 - 4]];
      parts.push(poly(head, C.steel, { sw: 3 }));
      parts.push(poly([[59, y0 - 1], [80, y0 - 1], [78, y0 + 4], [64, y0 + 4]], '#454C5E', { sw: 0 }));
      parts.push(line(64, y0 - 10, 75, y0 - 11, C.steelHi, 1.6));
      parts.push(poly(head, 'none', { sw: 3 }));
      parts.push(poly([[72, y0 - 8], [81, y0 - 6], [80, y0 - 1], [71, y0 - 2]], C.ink, { sw: 0 }));
      parts.push(eyeSlit(s, 76.5, y0 - 4.5, 3.4, p, 1));
      parts.push(this.wing(60, y0 - 10, 22, -160 + fl * 1.4, 1, 6));
      out.push(g(`rotate(${tl} 66 ${y0})`, parts));
    }
    return out.join('');
  },
  muzzle(f, p) {
    const y0 = this.hover + p.bob;
    if (f === 'side') return [[80 + p.combat * 4, y0 + 11], [134, y0 + 17]];
    if (f === 'down') return [[64, y0 + 25], [64, 136]];
    return [[64, y0 - 14], [64, -8]];
  },
  badgeY: 38,
  xf: 'translate(64 70) scale(1.14) translate(-64 -70)',
};

// =====================================================================
// 2. Cáo Máy Đèn Lồng — chạy 4 chân, đuôi đèn lồng
// =====================================================================
function lantern(s, x, y, p, r = 6) {
  const lit = p.blink ? 0.7 : 1;
  const col = p.flash ? C.white : C.gold;
  return [
    s.glow(x, y, 15 + p.charge * 8, C.gold, 0.5 * lit + p.charge * 0.3),
    rect(x - 2.5, y - r - 4, 5, 3.5, C.steel, { sw: 1.6 }),
    poly(ngon(x, y, r, 6, -90), col, { sw: 2.5 }),
    poly([[x, y - r * 0.6], [x + r * 0.45, y], [x, y + r * 0.6], [x - r * 0.45, y]], C.white, { sw: 1.2 }),
  ].join('');
}
function tailPath(pts) {
  const d = 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
  return [path(d, 'none', { sw: 8, stroke: C.ink }), path(d, 'none', { sw: 4.5, stroke: C.steel })].join('') +
    pts.slice(1, -1).map(([x, y]) => circle(x, y, 1.2, C.ink)).join('');
}
function bezier(p0, p1, p2, n = 6) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    out.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]);
  }
  return out;
}
function foxLeg(hx, hy, ang, fill, w = 6) {
  const len = GROUND - hy;
  const pts = [[-w / 2, 0], [w / 2, 0], [w / 2 - 0.5, len - 3], [w / 2 + 1.5, len], [-w / 2 - 1, len], [-w / 2 + 0.5, len - 3]];
  return g(`rotate(${ang.toFixed(1)} ${hx} ${hy})`, poly(mv(pts, hx, hy), fill, { sw: 2.5 }), line(hx - 1.6, hy + len * 0.55, hx + 1.6, hy + len * 0.55, C.cyan, 1.4));
}
const FOX = {
  atlas: 'pet_fox',
  light: C.gold,
  shadowRx: 24,
  body(s, f, p) {
    const out = [];
    const by = p.bob + p.combat * 2;
    const swing = (k) => (p.phase == null ? 0 : Math.sin(p.phase + k) * 22);
    const lift = (k) => (p.phase == null ? 0 : Math.max(0, Math.sin(p.phase + k + Math.PI / 2)) * 3);
    const earH = 13 + p.ear * 5;
    const sway = p.sway * 3;
    if (f === 'side') {
      // đuôi + đèn lồng (beam: vươn ra trước trên đầu)
      const k = p.combat;
      const tip = [mix2(38 + sway, 74, k), mix2(64 - p.ear * 3, 54, k)];
      const ctrl = [mix2(28, 50, k), mix2(84, 44, k)];
      const tail = bezier([46, 88 + by], ctrl, [tip[0], tip[1] + 6 + by], 6);
      out.push(poly([[33, 80 + by], [26, 78 + by], [32, 85 + by]].map(([x, y]) => [x + k * 6, y - k * 10]), C.orange, { sw: 2 }));
      out.push(tailPath(tail));
      out.push(lantern(s, tip[0], tip[1] + by, p));
      // chân xa
      out.push(foxLeg(52, 96 + by, swing(Math.PI) - k * 6, C.armor), foxLeg(77, 96 + by, swing(0), C.armor));
      // thân giáp cam
      const body = [[44, 88], [79, 85], [85, 91], [83, 99], [48, 100], [43, 94]].map(([x, y]) => [x, y + by]);
      out.push(poly(body, C.orange, { sw: 3 }));
      out.push(poly([[44, 95], [84, 94], [83, 99], [48, 100]].map(([x, y]) => [x, y + by]), ORANGE_D, { sw: 0 }));
      out.push(line(48, 88.5 + by, 76, 86.5 + by, '#FFB070', 1.6));
      out.push(poly(body, 'none', { sw: 3 }));
      out.push(line(62, 87 + by, 62, 99 + by, C.ink, 1.5));
      // gai lưng khi chiến đấu
      if (k > 0) for (const x of [52, 60, 68]) out.push(poly([[x - 3, 87 + by], [x, 87 + by - 5 * k], [x + 3, 86.5 + by]], C.orange, { sw: 2 }));
      // tấm hông/vai
      out.push(poly([[47, 89 + by], [56, 88 + by], [55, 97 + by], [48, 97 + by]], C.orange, { sw: 2.2 }), poly([[71, 87 + by], [80, 86 + by], [79, 95 + by], [72, 95 + by]], C.orange, { sw: 2.2 }));
      // chân gần
      out.push(foxLeg(50, 97 + by, swing(0) - k * 6, C.steel), foxLeg(75, 97 + by, swing(Math.PI), C.steel));
      // đầu
      const hy = by + k * 3;
      out.push(poly([[83, 74 + hy], [84, 74 + hy - earH], [88, 74 + hy]], ORANGE_D, { sw: 2.2 }));
      const head = [[78, 87], [83, 74], [91, 74], [101, 80], [100, 85], [88, 89]].map(([x, y]) => [x, y + hy]);
      out.push(poly(head, C.orange, { sw: 3 }));
      out.push(poly([[93, 82], [101, 80], [100, 85], [92, 86]].map(([x, y]) => [x, y + hy]), '#E9EEF7', { sw: 2 }));
      out.push(poly(head, 'none', { sw: 3 }));
      out.push(poly([[86, 75 + hy], [88, 75 + hy - earH - 1], [92, 75.5 + hy]], C.orange, { sw: 2.2 }), poly([[87.5, 74.5 + hy], [88.4, 74.5 + hy - earH + 4], [90.3, 75 + hy]], C.cyan, { sw: 0 }));
      out.push(poly([[87, 77.5 + hy], [95, 79 + hy], [94, 81 + hy], [87, 80 + hy]], C.ink, { sw: 0 }));
      out.push(eyeSlit(s, 91, 79.5 + hy, 2.8, p, 1));
      out.push(poly(ngon(82, 91 + by, 2.6, 6), C.gold, { sw: 1.4 }));
      if (p.scan) out.push(scanArcs(96, 72 + hy, p.scan));
    } else if (f === 'down') {
      const k = p.combat;
      // đuôi sau lưng, đèn lồng nhô bên phải (beam: vươn lên đỉnh đầu)
      const tip = [mix2(80 + sway, 86, k), mix2(60 - p.ear * 3, 68, k)];
      out.push(tailPath(bezier([70, 88 + by], [mix2(86, 90, k), 80 + by], [tip[0], tip[1] + 6 + by], 5)));
      out.push(poly([[84, 74 + by], [92, 71 + by], [87, 78 + by]], C.orange, { sw: 2 }));
      out.push(lantern(s, tip[0], tip[1] + by, p));
      // chân sau (xa)
      out.push(poly(mv([[-3, 0], [3, 0], [3.5, 14], [-3.5, 14]], 52, 97 + by - lift(Math.PI)), C.armor, { sw: 2.2 }), poly(mv([[-3, 0], [3, 0], [3.5, 14], [-3.5, 14]], 76, 97 + by - lift(0)), C.armor, { sw: 2.2 }));
      // ngực
      const chest = [[50, 86], [78, 86], [80, 99], [48, 99]].map(([x, y]) => [x, y + by]);
      out.push(poly(chest, C.orange, { sw: 3 }));
      out.push(poly([[64, 86], [78, 86], [80, 99], [64, 99]].map(([x, y]) => [x, y + by]), ORANGE_D, { sw: 0 }));
      out.push(poly(chest, 'none', { sw: 3 }));
      out.push(s.glow(64, 93 + by, 6, C.gold, 0.6), poly(ngon(64, 93 + by, 3.4, 6), C.gold, { sw: 1.6 }));
      // chân trước
      for (const [x, ph] of [[57, 0], [71, Math.PI]]) {
        const lf = lift(ph);
        out.push(poly([[x - 3.5, 97 + by], [x + 3.5, 97 + by], [x + 3.5, GROUND - 3 - lf], [x + 4.5, GROUND - lf], [x - 4.5, GROUND - lf], [x - 3.5, GROUND - 3 - lf]], C.steel, { sw: 2.5 }), line(x - 2, 104 + by * 0.5, x + 2, 104 + by * 0.5, C.cyan, 1.4));
      }
      // đầu
      const hy = by + k * 2;
      for (const d of [-1, 1]) {
        out.push(poly([[64 + d * 6, 72 + hy], [64 + d * 11, 72 + hy - earH], [64 + d * 13, 74 + hy]], C.orange, { sw: 2.2 }));
        out.push(poly([[64 + d * 8.5, 72 + hy], [64 + d * 11, 72 + hy - earH + 5], [64 + d * 11.6, 73 + hy]], C.cyan, { sw: 0 }));
      }
      const head = [[55, 71], [73, 71], [78, 78], [71, 89], [57, 89], [50, 78]].map(([x, y]) => [x, y + hy]);
      out.push(poly(head, C.orange, { sw: 3 }));
      out.push(poly([[64, 71], [73, 71], [78, 78], [71, 89], [64, 89]].map(([x, y]) => [x, y + hy]), ORANGE_D, { sw: 0, op: 0.6 }));
      out.push(poly(head, 'none', { sw: 3 }));
      out.push(poly([[58, 82], [70, 82], [64, 91]].map(([x, y]) => [x, y + hy]), '#E9EEF7', { sw: 2 }), poly([[62, 87.2], [66, 87.2], [64, 90.5]].map(([x, y]) => [x, y + hy]), C.ink, { sw: 0 }));
      out.push(poly([[53, 76], [75, 76], [74, 80], [54, 80]].map(([x, y]) => [x, y + hy]), C.ink, { sw: 0 }));
      out.push(eyeSlit(s, 58.5, 78 + hy, 3, p, -1), eyeSlit(s, 69.5, 78 + hy, 3, p, 1));
      if (p.scan) out.push(scanArcs(64, 74 + hy, p.scan, C.gold, 16));
    } else {
      const k = p.combat;
      // đầu (sau gáy)
      const hy = by + k * 2;
      for (const d of [-1, 1]) out.push(poly([[64 + d * 6, 74 + hy], [64 + d * 11, 74 + hy - earH], [64 + d * 13, 76 + hy]], C.orange, { sw: 2.2 }));
      out.push(poly([[55, 73], [73, 73], [77, 80], [71, 86], [57, 86], [51, 80]].map(([x, y]) => [x, y + hy]), C.orange, { sw: 3 }));
      out.push(line(64, 74 + hy, 64, 85 + hy, ORANGE_D, 2));
      // thân lưng
      const back = [[50, 84], [78, 84], [80, 100], [48, 100]].map(([x, y]) => [x, y + by]);
      out.push(poly(mv([[-3, 0], [3, 0], [3.5, 12], [-3.5, 12]], 56, 98 + by - lift(0)), C.armor, { sw: 2.2 }), poly(mv([[-3, 0], [3, 0], [3.5, 12], [-3.5, 12]], 72, 98 + by - lift(Math.PI)), C.armor, { sw: 2.2 }));
      out.push(poly(back, C.orange, { sw: 3 }));
      out.push(poly([[64, 84], [78, 84], [80, 100], [64, 100]].map(([x, y]) => [x, y + by]), ORANGE_D, { sw: 0 }));
      out.push(poly(back, 'none', { sw: 3 }));
      for (const y of [87, 92]) out.push(poly([[61, y + 3 + by], [64, y - 2 * k - 1 + by], [67, y + 3 + by]], C.orange, { sw: 1.8 }));
      // chân sau (gần)
      for (const [x, ph] of [[54, Math.PI], [74, 0]]) {
        const lf = lift(ph);
        out.push(poly([[x - 3.5, 99 + by], [x + 3.5, 99 + by], [x + 3.5, GROUND - 3 - lf], [x + 4.5, GROUND - lf], [x - 4.5, GROUND - lf], [x - 3.5, GROUND - 3 - lf]], C.steel, { sw: 2.5 }));
      }
      // đuôi tiền cảnh → đèn lồng bên trái (beam: vươn lên đỉnh)
      const tip = [mix2(46 - sway, 64, k), mix2(66, 56, k)];
      out.push(tailPath(bezier([64, 98 + by], [mix2(44, 60, k), 100 + by], [tip[0], tip[1] + 6 + by], 6)));
      out.push(poly([[42, 88 + by], [35, 87 + by], [41, 93 + by]], C.orange, { sw: 2 }));
      out.push(lantern(s, tip[0], tip[1] + by, p));
    }
    return out.join('');
  },
  muzzle(f, p) {
    const by = p.bob + p.combat * 2;
    if (f === 'side') return [[81, 54 + by], [134, 54 + by]];
    if (f === 'down') return [[86, 68 + by], [86, 136]];
    return [[64, 56 + by - 7], [64, -8]];
  },
  badgeY: 44,
};
function mix2(a, b, t) {
  return a + (b - a) * t;
}

// =====================================================================
// 3. Rùa Pha Lê Hộ Tống — lơ lửng thấp, 4 động cơ phản lực
// =====================================================================
function flame(x, y, len, w = 3.5) {
  return [poly([[x - w, y], [x + w, y], [x, y + len]], VIOLET, { sw: 1.6, op: 0.95 }), poly([[x - w * 0.45, y], [x + w * 0.45, y], [x, y + len * 0.55]], C.white, { sw: 0 })].join('');
}
function crystal(s, cx, cy, r, p, main = false) {
  const lit = p.flash ? C.white : main ? '#E9D6FF' : VIOLET;
  const out = [poly(ngon(cx, cy, r, 6, -90), lit, { sw: 2.2 })];
  if (main) out.push(poly([[cx, cy - r * 0.55], [cx + r * 0.4, cy], [cx, cy + r * 0.55], [cx - r * 0.4, cy]], C.white, { sw: 0 }));
  else out.push(line(cx - r * 0.45, cy - r * 0.2, cx - r * 0.1, cy - r * 0.6, C.white, 1.3, { op: 0.8 }));
  return out.join('');
}
const TURTLE = {
  atlas: 'pet_turtle',
  light: VIOLET,
  shadowRx: 22,
  body(s, f, p) {
    const out = [];
    const by = p.bob + (p.phase == null ? 0 : Math.sin(p.phase * 2) * 0.8);
    const fl = (k) => 7 + Math.sin((p.phase ?? 0) * 2 + k + (p.bob * 1.3)) * 2 + (p.tilt ? 2 : 0) + p.charge * 3;
    const up = p.combat * 3; // tấm mai nâng lên khi chiến đấu
    out.push(s.glow(64, 82 + by, 34, VIOLET, 0.35 + p.charge * 0.25, 22));
    if (f === 'side') {
      const tl = p.tilt ? 3 : 0;
      const parts = [];
      // động cơ xa
      for (const x of [50, 76]) parts.push(flame(x, 96 + by, fl(x)), rect(x - 3.5, 90 + by, 7, 6, C.armor, { sw: 2 }));
      // đuôi gai
      parts.push(poly([[38, 86 + by], [28, 89 + by], [38, 91 + by]], C.steel, { sw: 2.2 }));
      // đầu
      const hy = by + p.ear * -2;
      parts.push(poly([[86, 82 + hy], [92, 74 + hy], [97, 79 + hy]], VIOLET, { sw: 2 }));
      const head = [[84, 80], [93, 77], [102, 82], [100, 88], [86, 90]].map(([x, y]) => [x + p.ear * 2, y + hy]);
      parts.push(poly(head, C.steel, { sw: 2.8 }));
      parts.push(poly([[90, 80.5], [99, 82], [98, 84], [90, 83.5]].map(([x, y]) => [x + p.ear * 2, y + hy]), C.ink, { sw: 0 }));
      parts.push(eyeSlit(s, 95 + p.ear * 2, 82.6 + hy, 2.6, p, 1));
      // mai
      const shell = [[40, 87], [47, 72], [59, 66], [74, 66], [84, 74], [88, 87]].map(([x, y]) => [x, y + by - up]);
      parts.push(poly(shell, VIOLET_D, { sw: 3 }));
      parts.push(poly([[40, 87], [88, 87], [86, 81], [42, 81]].map(([x, y]) => [x, y + by - up]), VIOLET_DD, { sw: 0 }));
      parts.push(poly(shell, 'none', { sw: 3 }));
      parts.push(crystal(s, 52, 78 + by - up * 1.4, 5.5, p), crystal(s, 65, 74 + by - up * 2, 7, p, true), crystal(s, 78, 78 + by - up * 1.4, 5.5, p));
      // vành thép đèn neon
      parts.push(poly([[37, 86], [91, 86], [88, 92], [40, 92]].map(([x, y]) => [x, y + by]), C.steel, { sw: 2.6 }));
      parts.push(line(43, 89 + by, 85, 89 + by, VIOLET, 1.8, { dash: '4 3' }));
      // động cơ gần
      for (const x of [46, 72]) parts.push(flame(x, 98 + by, fl(x + 1) + 1, 4), rect(x - 4, 91 + by, 8, 7, C.steel, { sw: 2.2 }));
      out.push(g(`rotate(${tl} 64 ${86 + by})`, parts));
      if (p.scan) out.push(scanArcs(98, 76 + by, p.scan));
    } else {
      const front = f === 'down';
      // động cơ phía sau (xa)
      for (const x of [48, 80]) out.push(flame(x, 94 + by, fl(x) - 1, 3), rect(x - 3, 89 + by, 6, 5, C.armor, { sw: 2 }));
      if (!front) out.push(poly([[60, 92 + by], [64, 101 + by], [68, 92 + by]], C.steel, { sw: 2.2 }));
      const shell = [[36, 88], [42, 74], [54, 66], [74, 66], [86, 74], [92, 88]].map(([x, y]) => [x, y + by - up]);
      out.push(poly(shell, VIOLET_D, { sw: 3 }));
      out.push(poly([[64, 66], [74, 66], [86, 74], [92, 88], [64, 88]].map(([x, y]) => [x, y + by - up]), VIOLET_DD, { sw: 0, op: 0.55 }));
      out.push(poly(shell, 'none', { sw: 3 }));
      out.push(crystal(s, 48, 80 + by - up * 1.3, 5.5, p), crystal(s, 64, 75 + by - up * 2, 7.5, p, true), crystal(s, 80, 80 + by - up * 1.3, 5.5, p));
      if (!front) out.push(crystal(s, 56, 70 + by - up * 1.6, 3.8, p), crystal(s, 72, 70 + by - up * 1.6, 3.8, p));
      out.push(poly([[33, 86], [95, 86], [92, 92], [36, 92]].map(([x, y]) => [x, y + by]), C.steel, { sw: 2.6 }));
      out.push(line(40, 89 + by, 88, 89 + by, VIOLET, 1.8, { dash: '4 3' }));
      // động cơ trước (gần)
      for (const x of [42, 86]) out.push(flame(x, 98 + by, fl(x + 2), 4), rect(x - 4, 91 + by, 8, 7, C.steel, { sw: 2.2 }));
      if (front) {
        const hy = by - p.ear * 2;
        out.push(poly([[59, 89 + hy], [64, 80 + hy], [69, 89 + hy]], VIOLET, { sw: 2 }));
        const head = [[55, 87], [73, 87], [77, 95], [70, 103], [58, 103], [51, 95]].map(([x, y]) => [x, y + hy]);
        out.push(poly(head, C.steel, { sw: 2.8 }));
        out.push(poly([[64, 87], [73, 87], [77, 95], [70, 103], [64, 103]].map(([x, y]) => [x, y + hy]), '#454C5E', { sw: 0 }));
        out.push(poly(head, 'none', { sw: 2.8 }));
        out.push(poly([[55, 92], [73, 92], [72, 97], [56, 97]].map(([x, y]) => [x, y + hy]), C.ink, { sw: 0 }));
        out.push(eyeSlit(s, 59.5, 94.5 + hy, 2.8, p, -1), eyeSlit(s, 68.5, 94.5 + hy, 2.8, p, 1));
        if (p.scan) out.push(scanArcs(64, 80 + hy, p.scan, C.gold, 30));
      }
    }
    return out.join('');
  },
  muzzle(f, p) {
    const by = p.bob - p.combat * 3;
    if (f === 'side') return [[72, 74 + by - 3], [134, 74 + by - 3]];
    if (f === 'down') return [[64, 104 + p.bob], [64, 136]];
    return [[64, 75 + by - 3], [64, -8]];
  },
  badgeY: 50,
  xf: 'translate(0 -6)', // lơ lửng cao hơn để bóng tách khỏi thân
};

// =====================================================================
// 4. Tí Tách — đốm sáng bay (thân ~y 58–82), 2 cánh lá cơ khí, tia sáng xoay quanh lõi
// =====================================================================
const TITACH = {
  atlas: 'pet_titach',
  light: C.gold,
  hover: 68,
  shadowRx: 11,
  i: 0,
  body(s, f, p) {
    const out = [];
    const y0 = this.hover + p.bob;
    const fl = p.flap * 12 - p.combat * 22;
    const core = p.flash || p.beam ? C.white : C.gold;
    const coreD = p.flash || p.beam ? '#FFF6C8' : '#E0A800';
    out.push(s.glow(64, y0, 30 + p.charge * 8, C.gold, 0.5 + p.charge * 0.3));
    out.push(s.glow(64, y0, 18, C.cyan, 0.35));
    // tia sáng 4 cánh xoay chậm sau lõi
    out.push(poly(star(64, y0, 23 + p.charge * 5, 4.5, 4, -90 + this.i * 11), '#FFF1A8', { sw: 0, op: 0.9 }));
    out.push(poly(star(64, y0, 15 + p.charge * 3, 3, 4, -45 + this.i * 11), C.cyan, { sw: 0, op: 0.7 }));
    // vệt tia lửa khi bay
    if (p.phase != null) {
      const back = f === 'side' ? [-1, 0] : f === 'down' ? [0, -1] : [0, 1];
      for (const [k, r] of [[1, 2.4], [2, 1.7], [3, 1.1]]) {
        const ph = Math.sin(p.phase + k) * 3;
        out.push(circle(64 + back[0] * (14 + k * 7) + (back[0] ? 0 : ph), y0 + back[1] * (12 + k * 6) + (back[0] ? ph : 0), r, k % 2 ? C.gold : C.cyan, { op: 1 - k * 0.22 }));
      }
    }
    const leafL = (ang, len = 24) => mechLeaf(57, y0 - 2, len, 11, ang, '#5FCB6E', C.cyan, 2.4);
    const leafR = (ang, len = 24) => mechLeaf(71, y0 - 2, len, 11, ang, '#3FAF5E', C.cyan, 2.4);
    const orb = () => {
      const o = ngon(64, y0, 12.5, 8, -67.5);
      return poly(o, core, { sw: 3 }) + poly([o[0], o[1], o[2], o[3], o[4]].map(([x, y]) => [x, y]), coreD, { sw: 0, op: 0.55 }) +
        poly(o, 'none', { sw: 3 }) + line(57, y0 - 7, 61, y0 - 10, C.white, 1.8);
    };
    // mầm lá ăng-ten trên đỉnh
    const sprout = (x) => line(x, y0 - 12, x + 1, y0 - 18, C.ink, 3) + mechLeaf(x + 1, y0 - 18, 9, 4, -60, C.lime, '#E8FFD0', 1.6);
    if (f === 'down' || f === 'up') {
      const front = f === 'down';
      const wings = leafL(200 - fl) + leafR(-20 + fl) + mechLeaf(58, y0 + 4, 14, 5, 150 - fl * 0.5, '#2F8F4E', C.cyan, 1.8) + mechLeaf(70, y0 + 4, 14, 5, 30 + fl * 0.5, '#1F5F38', C.cyan, 1.8);
      if (front) out.push(wings);
      out.push(sprout(64), orb());
      if (front) {
        out.push(eyeSlit(s, 59.5, y0 - 1, 3, p, -1), eyeSlit(s, 68.5, y0 - 1, 3, p, 1));
        out.push(p.combat ? line(61, y0 + 6, 67, y0 + 6, C.ink, 2) : path(`M61 ${y0 + 5} Q64 ${y0 + 7.5} 67 ${y0 + 5}`, 'none', { sw: 1.8 }));
        if (p.scan) out.push(scanArcs(64, y0 - 4, p.scan, C.gold, 16));
      } else {
        out.push(poly(ngon(64, y0, 5, 6), C.cyan, { sw: 1.8 }), line(54, y0 + 7, 74, y0 + 7, C.ink, 1.6, { op: 0.6 }));
        out.push(wings);
      }
    } else {
      const tl = p.tilt * 8;
      const parts = [];
      parts.push(mechLeaf(60, y0 - 6, 22, 10, -150 + fl, '#2F8F4E', C.cyan, 2.2));
      parts.push(sprout(63), orb());
      parts.push(eyeSlit(s, 70, y0 - 1, 3, p, 1));
      parts.push(p.combat ? line(68, y0 + 6, 73, y0 + 5, C.ink, 2) : path(`M68 ${y0 + 5} Q71 ${y0 + 7} 74 ${y0 + 4}`, 'none', { sw: 1.8 }));
      parts.push(mechLeaf(60, y0 - 3, 26, 11, -170 + fl * 1.3, '#5FCB6E', C.cyan, 2.4));
      out.push(g(`rotate(${tl} 64 ${y0})`, parts));
      if (p.scan) out.push(scanArcs(78, y0 - 6, p.scan));
    }
    return out.join('');
  },
  muzzle(f, p) {
    const y0 = this.hover + p.bob;
    if (f === 'side') return [[78, y0], [134, y0 + 4]];
    if (f === 'down') return [[64, y0 + 14], [64, 136]];
    return [[64, y0 - 14], [64, -8]];
  },
  badgeY: 36,
};

// ---------- Dựng khung ----------
function frame(pet, facing, clip, i) {
  const s = new Svg(128);
  const p = poseFor(clip, i);
  TITACH.i = i;
  if (pet === FOX) {
    // cáo chạy trên đất: không nảy lơ lửng, chỉ nhún nhẹ
    p.bob = clip === 'move' ? -Math.abs(Math.sin(p.phase)) * 1.2 : clip === 'alert' ? [0, -1, -1.5, -2, -1, 0][i] : 0;
  }
  // bóng tròn dưới đất: vật bay/lơ lửng → bóng nhỏ lại khi lên cao
  const k = pet === FOX ? 1 : 1 + p.bob * 0.04;
  s.add(shadow(pet.shadowRx * k, pet === FOX ? 0.3 : 0.26));
  if (pet !== FOX) s.add(ellipse(CX, GROUND, pet.shadowRx * 1.6, pet.shadowRx * 0.45, pet.light, { op: 0.12 }));
  const [m0, m1] = pet.muzzle(facing, p);
  const beamBehind = facing === 'up';
  const parts = [];
  if (beamBehind) parts.push(beamRay(s, m0[0], m0[1], m1[0], m1[1], pet.light, p.beam));
  parts.push(pet.body(s, facing, p));
  if (!beamBehind) parts.push(beamRay(s, m0[0], m0[1], m1[0], m1[1], pet.light, p.beam));
  if (p.charge && !p.beam) parts.push(chargeDot(s, m0[0], m0[1], pet.light, p.charge));
  parts.push(badge(s, 64, pet.badgeY - (p.badge > 1 ? 3 : 0) + (pet === FOX ? 0 : p.bob), p.badge));
  s.add(g(pet.xf ?? '', parts));
  return s;
}

let total = 0;
for (const pet of [DRONE, FOX, TURTLE, TITACH]) {
  const root = `sprites/${pet.atlas}`;
  cleanDir(root);
  const clips = {};
  for (const [clip, def] of Object.entries(CLIPS)) {
    clips[clip] = { fps: def.fps, loop: def.loop, facings: def.facings, frames: def.frames, ...(def.events ? { events: { ...def.events } } : {}) };
    for (const facing of def.facings) {
      for (let i = 0; i < def.frames; i++) {
        writeArt(`${root}/${clip}_${facing}/${nn(i)}.svg`, String(frame(pet, facing, clip, i)));
        total++;
      }
    }
  }
  writeArt(`spec/${pet.atlas}.json`, JSON.stringify({ atlas: pet.atlas, bundle: 'core', clips }, null, 2) + '\n');
}
console.log(`pets: ${total} khung`);

// ---------- pet_skins: phụ kiện skin đặt lên đầu pet (icon 64×64, hình ~40×40 ở giữa) ----------
// Tâm phụ kiện = (32,32), đáy chạm đầu pet ≈ y 42. Game đặt khung này (origin 0.5, 0.5) tại đỉnh đầu pet
// và tô tint thân pet theo SKINS[id].tint (xem báo cáo art). Không vẽ lại pet theo skin → rẻ, dùng cho mọi pet.
{
  const root = 'icons/pet_skins';
  cleanDir(root);
  for (const id of Object.keys(SKINS)) {
    const s = new Svg(64);
    s.add(skinMotif(s, id, 32, 32, 1.1));
    writeArt(`${root}/skin_${id}.svg`, String(s));
  }
  writeArt('spec/pet_skins.json', JSON.stringify({ atlas: 'pet_skins', bundle: 'core' }, null, 2) + '\n');
  console.log(`pet_skins: ${Object.keys(SKINS).length} khung`);
}
