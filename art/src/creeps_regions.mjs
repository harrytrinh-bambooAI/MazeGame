// Sinh 12 quái vùng 2–5 (Docs/design-art/M4-ART.md mục 3, Docs/product/M4-REGIONS.md 2.1/3.1/4.1/5.1) → atlas creep_<id> (bundle = mã vùng).
// 3 thân robot theo vai trò (cận chiến / đánh xa / khiên) × họa tiết vùng (pha lê / mũ nấm / dây cót đồng / vảy rồng).
// Mắt đỏ #FF4D2E + vết nứt Bóng Tối tím; thanh tẩy: mắt → cyan, giáp vỡ thành mảnh sáng (không bạo lực).
// Clip đúng như quái Rừng: idle 4 · move 6 · telegraph 3 · attack 4 · hurt 2 · defeat 6; hướng down/side/up (trái = lật). Khung 128, chân (64,112).
// Chạy: node art/src/creeps_regions.mjs
import { Svg, C, poly, path, line, polyline, circle, ellipse, rect, g, gOp, ngon, star, bolt, rng, mix, writeArt, cleanDir, nn } from './lib.mjs';
/** Lớp HD (IN-53b lô 3, K-251227-165): dải sáng–tối trên thân; tắt = ảnh phẳng như cũ. */
const HD = true;

const GROUND = 112;
const CX = 64;

const CLIPS = {
  idle: { fps: 10, loop: true, frames: 4, facings: ['down', 'side', 'up'] },
  move: { fps: 12, loop: true, frames: 6, facings: ['down', 'side', 'up'] },
  telegraph: { fps: 10, loop: false, frames: 3, facings: ['down', 'side', 'up'] },
  attack: { fps: 14, loop: false, frames: 4, facings: ['down', 'side', 'up'], events: { 1: 'hit' } },
  hurt: { fps: 12, loop: false, frames: 2, facings: ['down', 'side', 'up'] },
  defeat: { fps: 12, loop: false, frames: 6, facings: ['down'] },
  // Tinh anh biến hình ở 50% máu (M4: "khối kín → tách vỏ lộ lõi"): giáp tách 4 mảnh, quầng tím + vành nhật thực cam.
  transform: { fps: 10, loop: false, frames: 6, facings: ['down'] },
};

function poseFor(clip, i, n = 3) {
  const p = { bob: 0, phase: null, crouch: 0, eye: 1, eyeBig: 0, charge: 0, lunge: 0, flash: false, open: 0, bolt: false, punch: 0 };
  if (clip === 'idle') {
    p.bob = [0, 1, 2, 1][i];
    p.eye = i === 2 ? 0.35 : 1;
  } else if (clip === 'move') {
    p.phase = (i / 6) * Math.PI * 2;
    p.bob = [0, 1.5, 0.5, 0, 1.5, 0.5][i];
  } else if (clip === 'telegraph') {
    p.crouch = (i + 1) / n;
    p.eyeBig = (i + 1) / n;
    p.charge = (i + 1) / n;
    p.lunge = (-2 * (i + 1)) / n;
  } else if (clip === 'attack') {
    p.lunge = [8, 14, 10, 3][i];
    p.crouch = [0.4, 0, 0.1, 0.2][i];
    p.eyeBig = [1, 1, 0.6, 0.2][i];
    p.charge = [1, 0.4, 0.1, 0][i];
    p.punch = [0.6, 1, 0.5, 0.1][i];
    p.open = [0, 0, 0.5, 1][i];
  } else if (clip === 'hurt') {
    p.flash = i === 0;
    p.lunge = i === 0 ? -5 : -3;
    p.eye = i === 0 ? 1 : 0.5;
    p.bolt = true;
    p.bob = 1;
  }
  return p;
}

// ---------------------------------------------------------------- Họa tiết vùng
const REGION = {
  crystal_mine: { main: '#5E6A8A', mainD: '#3B4560', mainHi: '#8C97AD', dark: '#262E45', accent: C.cyan, accent2: '#B266FF', motif: 'crystal' },
  mist_swamp: { main: '#6B2A5E', mainD: '#4A1D42', mainHi: '#8C97AD', dark: '#232A45', accent: '#FF4D8D', accent2: '#C99BFF', motif: 'mushroom' },
  gear_citadel: { main: '#5B6478', mainD: '#3E4656', mainHi: '#B87333', dark: '#232A45', accent: '#FFD23F', accent2: '#B87333', motif: 'clockwork' },
  // Long Vuốt Thép (PD-455): thép xanh + vuốt vàng kim, mào rồng vàng; thân to bè, nhún thấp.
  claw_steel: { main: '#7E95B8', mainD: '#4C6189', mainHi: '#C3D2E8', dark: '#1F2A44', accent: '#FFD23F', accent2: '#2DE2FF', motif: 'dragon', claws: true },
  sun_moon_castle: { main: '#E6E9F5', mainD: '#AEB4CF', mainHi: '#E6B84A', dark: '#2B1E6B', accent: '#FFD23F', accent2: '#C9B6FF', motif: 'dragon' },
};

/** Họa tiết vùng gắn trên đầu/vai (x,y = đỉnh đầu; w = nửa bề rộng đầu). */
function motif(s, P, m, x, y, w, charge) {
  const out = [];
  const glowCol = charge > 0 ? mix(P.accent, C.orange, charge) : P.accent;
  if (m === 'crystal') {
    out.push(s.glow(x, y - 8, 14, P.accent, 0.4));
    for (const [dx, h, col] of [[-w * 0.6, 12, P.accent2], [0, 18, glowCol], [w * 0.6, 12, P.accent]]) out.push(poly([[x + dx - 4, y], [x + dx, y - h], [x + dx + 4, y]], col, { sw: 2.5 }));
  } else if (m === 'mushroom') {
    out.push(path(`M${x - w - 8} ${y + 4} Q${x - w} ${y - 18} ${x} ${y - 18} Q${x + w} ${y - 18} ${x + w + 8} ${y + 4}Z`, P.main, { sw: 3 }));
    for (const dx of [-w * 0.6, 0, w * 0.6]) out.push(s.glow(x + dx, y - 8, 5, glowCol, 0.6), poly(ngon(x + dx, y - 8, 3.5, 6), glowCol, { sw: 1.5 }));
  } else if (m === 'clockwork') {
    out.push(rect(x - 3, y - 16, 6, 14, P.mainHi, { sw: 2 }), path(`M${x - 10} ${y - 20} Q${x} ${y - 28} ${x + 10} ${y - 20} Q${x} ${y - 14} ${x - 10} ${y - 20}Z`, P.mainHi, { sw: 2.5 }));
    out.push(circle(x, y - 4, 3, glowCol, { sw: 1.5 }));
  } else {
    // sừng vàng + mào
    for (const dx of [-w * 0.7, w * 0.7]) out.push(poly([[x + dx - 3, y], [x + dx * 1.3, y - 16], [x + dx + 3, y]], P.mainHi, { sw: 2.5 }));
    out.push(poly([[x - 4, y], [x, y - 10], [x + 4, y]], glowCol, { sw: 2 }));
  }
  return out.join('');
}

function eye(s, x, y, w, pose) {
  const out = [];
  if (pose.eye > 0) {
    const big = pose.eyeBig;
    out.push(s.glow(x, y, 5 + big * 5, C.eye, 0.5 + big * 0.4));
    if (big > 0.3) out.push(poly(star(x, y, 6 + big * 7, 1.6, 4, 0), C.eye, { sw: 0, op: Math.min(1, big + 0.2) }));
    out.push(poly([[x - w, y - 2.4], [x + w, y - 1], [x + w - 1, y + 2], [x - w + 1, y + 1.2]], mix('#5A1A10', C.eye, pose.eye), { sw: 1.5 }));
  } else out.push(line(x - w, y, x + w, y, '#3A3550', 2));
  return out.join('');
}

// ---------------------------------------------------------------- Thân theo vai trò
/** Hướng nhìn: 'down' (mặt), 'up' (lưng), 'side' (nghiêng phải). */
function body(s, P, role, facing, p) {
  const out = [];
  const by = p.bob + p.crouch * 5;
  const swing = (k) => (p.phase == null ? 0 : Math.sin(p.phase + k) * 5);
  const side = facing === 'side';
  const back = facing === 'up';
  const wide = role === 'shield' ? 1.15 : role === 'ranged' ? 1.05 : 1;
  const cx = side ? 60 : CX;
  // Chân
  const legY = 92 + by;
  if (side) {
    out.push(poly([[cx - 10 + swing(0), legY], [cx - 2 + swing(0), legY], [cx - 1 + swing(0), GROUND], [cx - 13 + swing(0), GROUND]], P.dark, { sw: 3 }));
    out.push(poly([[cx + 2 + swing(Math.PI), legY], [cx + 10 + swing(Math.PI), legY], [cx + 12 + swing(Math.PI), GROUND], [cx + swing(Math.PI), GROUND]], P.mainD, { sw: 3 }));
  } else {
    for (const [dx, k] of [[-12, 0], [12, Math.PI]]) {
      const lift = p.phase == null ? 0 : Math.max(0, Math.sin(p.phase + k)) * 4;
      out.push(poly([[cx + dx - 6, legY], [cx + dx + 6, legY], [cx + dx + 8, GROUND - lift], [cx + dx - 8, GROUND - lift]], P.mainD, { sw: 3 }));
    }
  }
  // Thân
  const tw = 22 * wide;
  const top = 62 + by;
  const torso = side
    ? [[cx - 16, top + 4], [cx + 14, top], [cx + 18, top + 18], [cx + 12, legY + 2], [cx - 14, legY + 2], [cx - 18, top + 18]]
    : [[cx - tw, top + 4], [cx + tw, top + 4], [cx + tw + 2, top + 20], [cx + tw - 4, legY + 2], [cx - tw + 4, legY + 2], [cx - tw - 2, top + 20]];
  out.push(poly(torso, P.main, { sw: 4 }));
  out.push(poly(torso.map(([x, y]) => [x, Math.max(y, top + 22)]), P.mainD, { sw: 0, op: 0.8 }));
  out.push(poly(torso, 'none', { sw: 4 }));
  // Lõi ngực + vết nứt Bóng Tối
  if (!back) {
    const coreCol = p.charge > 0 ? mix(C.toxic, C.orange, p.charge) : C.toxic;
    out.push(s.glow(cx + (side ? 4 : 0), top + 16, 10, coreCol, 0.6), poly(ngon(cx + (side ? 4 : 0), top + 16, 5, 6), coreCol, { sw: 2 }));
  }
  out.push(polyline([[cx - 8, top + 24], [cx - 4, top + 28], [cx - 8, top + 32]], C.toxic, 2.5));
  // Tay theo vai trò
  const punch = p.punch * 10;
  if (role === 'melee' && P.claws) {
    // Vuốt vàng kim: bàn tay thép + 3 móc cong; nhún thì vuốt bấm xuống đất, vồ thì vươn ra trước.
    const GOLD = '#FFD23F';
    const GOLD_D = '#B8860B';
    const hand = (x, y, dir, reach) => {
      const o = [poly(ngon(x, y, 7, 6), P.mainD, { sw: 3 })];
      for (let k = -1; k <= 1; k++) {
        const bx = x + dir * 4;
        const by = y + k * 4;
        o.push(path(`M${bx} ${by - 2} Q${bx + dir * (10 + reach)} ${by - 4 + k * 2} ${bx + dir * (14 + reach)} ${by + 6 + k * 2} L${bx + dir * 2} ${by + 2}Z`, k === 0 ? GOLD : GOLD_D, { sw: 2 }));
      }
      return o.join('');
    };
    const dig = p.crouch * 8;
    if (side) out.push(rect(cx + 4, top + 10, 14 + punch, 8, P.mainD, { sw: 3 }), hand(cx + 22 + punch, top + 14 + dig, 1, punch * 0.6));
    else if (back) out.push(hand(cx - tw - 6, top + 18, -1, 0), hand(cx + tw + 6, top + 18, 1, 0));
    else out.push(hand(cx - tw - 6, top + 18 + dig - punch * 0.6, -1, punch * 0.4), hand(cx + tw + 6, top + 18 + dig - punch * 0.6, 1, punch * 0.4));
  } else if (role === 'melee') {
    // nắm đấm to (đấm ra trước khi tấn công)
    const fist = (x, y, big) => poly(ngon(x, y, big, 8, -90, big * 0.9), P.mainHi === '#B87333' ? P.main : P.mainHi, { sw: 3 });
    if (side) out.push(rect(cx + 6, top + 10, 14 + punch, 8, P.mainD, { sw: 3 }), fist(cx + 24 + punch, top + 14, 9));
    else if (back) out.push(fist(cx - tw - 6, top + 18, 8), fist(cx + tw + 6, top + 18, 8));
    else out.push(fist(cx - tw - 6, top + 18 - punch * 0.6, 9 + p.punch * 2), fist(cx + tw + 6, top + 18 - punch * 0.6, 9 + p.punch * 2));
  } else if (role === 'ranged') {
    // nòng pháo trên vai phải, đầu nòng sáng khi nạp
    const mx = side ? cx + 30 : cx + tw + 2;
    const my = top - 2;
    out.push(rect(side ? cx + 2 : cx + tw - 10, my - 5, side ? 28 : 12, 10, P.dark, { sw: 3 }));
    if (p.charge > 0 || p.punch > 0.5) out.push(s.glow(mx, my, 10 + p.charge * 6, P.accent, 0.8));
    out.push(circle(mx, my, 4, p.charge > 0 ? P.accent : '#14122B', { sw: 2 }));
    if (!side) out.push(rect(cx - tw - 8, top + 12, 8, 16, P.mainD, { sw: 3 }));
  } else if (role === 'support') {
    // Hỗ trợ: cột phát trên lưng + thiết bị theo vùng (cột pha lê / đèn kính / cờ lê / vòng mặt trời), sáng dần khi nạp.
    const ex = side ? cx - 10 : cx + tw + 6;
    const ey = top - 22 - p.charge * 4;
    const glowC = p.charge > 0 ? mix(P.accent, '#FFFFFF', p.charge * 0.5) : P.accent;
    out.push(rect(ex - 3, ey + 6, 6, 34, P.dark, { sw: 2.5 }));
    out.push(s.glow(ex, ey, 12 + p.charge * 10, glowC, 0.5 + p.charge * 0.4));
    if (P.motif === 'crystal') out.push(poly([[ex - 6, ey + 6], [ex, ey - 14], [ex + 6, ey + 6]], glowC, { sw: 2.5 }), poly([[ex - 2, ey + 2], [ex, ey - 8], [ex + 2, ey + 2]], '#F0E2FF', { sw: 0 }));
    else if (P.motif === 'mushroom') out.push(circle(ex, ey, 7, glowC, { sw: 2.5 }), rect(ex - 8, ey - 9, 16, 4, P.mainHi, { sw: 2 }), line(ex, ey - 9, ex, ey - 16, P.mainHi, 2), circle(ex, ey - 17, 2, C.lime));
    else if (P.motif === 'clockwork') out.push(path(`M${ex - 3} ${ey + 6} L${ex - 3} ${ey - 4} L${ex - 9} ${ey - 10} L${ex - 4} ${ey - 14} L${ex} ${ey - 9} L${ex + 4} ${ey - 14} L${ex + 9} ${ey - 10} L${ex + 3} ${ey - 4} L${ex + 3} ${ey + 6}Z`, P.mainHi, { sw: 2.5 }), circle(ex, ey - 2, 2.5, glowC));
    else out.push(circle(ex, ey, 9, 'none', { sw: 3, stroke: P.mainHi }), poly(star(ex, ey, 15, 9, 8, p.charge * 20), glowC, { sw: 0, op: 0.7 }), circle(ex, ey, 4, '#140F33', { sw: 1.5, stroke: C.orange }));
    if (!side && !back) out.push(rect(cx - tw - 8, top + 12, 8, 16, P.mainD, { sw: 3 }));
  } else {
    // khiên tháp phía trước (mở hé sau đòn húc: lộ lõi)
    const open = p.open * 10;
    if (side) out.push(rect(cx + 14 + p.lunge * 0.2, top - 4, 10, 40, P.mainHi, { sw: 3 }), line(cx + 19, top, cx + 19, top + 32, P.accent, 2));
    else if (!back) {
      out.push(rect(cx - tw - 4 - open, top + 2, tw + 4, 36, P.mainHi, { sw: 3 }), rect(cx + open, top + 2, tw + 4, 36, P.mainHi, { sw: 3 }));
      out.push(poly(ngon(cx - tw / 2 - open, top + 20, 6, 6), P.accent, { sw: 1.5 }), poly(ngon(cx + tw / 2 + open, top + 20, 6, 6), P.accent, { sw: 1.5 }));
    } else out.push(rect(cx - tw - 6, top + 6, 8, 30, P.mainHi, { sw: 3 }));
  }
  // Đầu
  const hx = side ? cx + 6 : cx;
  const hy = top - 6 + p.crouch * 3;
  const hw = side ? 12 : 14;
  const head = [[hx - hw, hy - 10], [hx + hw, hy - 10], [hx + hw + 2, hy + 4], [hx + hw - 4, hy + 10], [hx - hw + 4, hy + 10], [hx - hw - 2, hy + 4]];
  out.push(poly(head, P.main, { sw: 4 }));
  out.push(motif(s, P, P.motif, hx, hy - 10, hw, p.charge));
  if (!back) {
    if (side) out.push(eye(s, hx + 6, hy, 4, p));
    else out.push(eye(s, hx - 6, hy, 4, p), eye(s, hx + 6, hy, 4, p));
    out.push(line(hx - hw + 4, hy + 6, hx + hw - 4, hy + 6, P.dark, 2));
  } else if (p.eyeBig > 0) out.push(s.glow(hx, hy, 8 + 6 * p.eyeBig, C.eye, 0.5 * p.eyeBig));
  return out.join('');
}

const WHITE_KEYS = ['main', 'mainD', 'mainHi', 'dark'];
const flashPal = (P) => Object.fromEntries(Object.entries(P).map(([k, v]) => [k, WHITE_KEYS.includes(k) ? '#FFFFFF' : v]));

function frame(P, role, facing, clip, i, n = 3) {
  const s = new Svg(128, { hd: HD });
  const p = clip === 'turn' ? poseFor('idle', 0) : poseFor(clip, i, n);
  if (clip === 'turn') {
    // Quay đầu sau cú vồ (sơ hở): thân hơi chúi, mắt mờ, xả hơi nóng hai bên — Bé đánh ngay.
    p.crouch = 0.35;
    p.eye = i === 0 ? 0.5 : 0.3;
    p.bob = i;
  }
  if (role !== 'shield') p.open = 0;
  const pal = p.flash ? flashPal(P) : P;
  const l = facing === 'side' ? p.lunge : 0;
  s.add(ellipse(CX + l * 0.8, GROUND, 26, 7, '#000', { op: 0.3 }));
  const tr = facing === 'side' ? `translate(${p.lunge} 0)` : facing === 'down' ? `translate(0 ${p.lunge * 0.4})` : `translate(0 ${-p.lunge * 0.4})`;
  s.add(g(tr, body(s, pal, role, facing, p)));
  if (p.bolt) s.add(polyline(bolt(56, 74, 74, 86, 3, 3, i + 1), p.flash ? C.cyan : C.white, 2));
  if (clip === 'attack' && i === 1) s.add(s.glow(facing === 'side' ? 104 : 64, facing === 'side' ? 76 : 100, 16, P.accent, 0.6));
  if (P.claws && clip === 'attack' && i >= 2) {
    // Trượt sau cú vồ: tia lửa vàng + vạch cào dưới chân, phía sau hướng lao.
    const fx = facing === 'side' ? CX + p.lunge * 0.8 - 18 : CX;
    for (let k = 0; k < 3; k++) {
      const yy = GROUND - 2 - k * 4;
      s.add(line(fx - 26 + k * 3, yy, fx - 6 + k * 3, yy, '#FFD23F', 2.5, { op: i === 2 ? 0.9 : 0.5 }));
    }
    for (let k = 0; k < 4; k++) s.add(poly(star(fx - 14 + k * 7, GROUND - 10 - (k % 2) * 6, 4, 1.2, 4, k * 20), C.white, { sw: 0, op: i === 2 ? 0.9 : 0.5 }));
  }
  if (clip === 'turn') {
    for (const sx of [-1, 1]) {
      const x = CX + sx * 30;
      s.add(gOp(0.55 - i * 0.15, circle(x, 58 - i * 6, 6 + i * 2, '#DDE6F5'), circle(x + sx * 6, 50 - i * 8, 4 + i * 2, '#DDE6F5')));
    }
  }
  return s;
}

function transformFrame(P, role, i) {
  const s = new Svg(128, { hd: HD });
  const t = (i + 1) / 6;
  const p = poseFor('telegraph', 2);
  p.charge = t;
  s.add(ellipse(CX, GROUND, 26, 7, '#000', { op: 0.3 }));
  s.add(s.glow(CX, 76, 34 + 10 * t, C.toxic, 0.35 + 0.35 * t));
  s.add(circle(CX, 76, 26 + 14 * t, 'none', { sw: 3, stroke: C.orange, op: 0.4 + 0.5 * t }));
  s.add(body(s, P, role, 'down', p));
  // 4 mảnh giáp bật ra, lõi tím lộ
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
    const d = 18 + 22 * t;
    const x = CX + Math.cos(a) * d;
    const y = 76 + Math.sin(a) * d * 0.8;
    s.add(g(`translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${(k * 90 + i * 15).toFixed(0)})`, poly([[-8, -5], [8, -5], [5, 6], [-5, 6]], P.mainHi, { sw: 2.5 })));
  }
  s.add(s.glow(CX, 78, 10 + 6 * t, C.toxic, 0.9), poly(ngon(CX, 78, 6, 6), C.toxic, { sw: 2 }), circle(CX, 78, 2.5, C.white));
  if (i >= 3) s.add(poly(star(CX, 52, 10 + i * 2, 3, 4, i * 12), C.white, { sw: 0, op: 0.8 }));
  return s;
}

function defeatFrame(P, role, i) {
  const s = new Svg(128, { hd: HD });
  const p = poseFor('idle', 0);
  p.eye = i === 0 ? 0.3 : 0;
  const R = rng(9 + role.length + P.main.length);
  const bodyOp = [1, 1, 0.75, 0.4, 0.12, 0][i];
  s.add(ellipse(CX, GROUND, 26 * (1 - i * 0.12), 6 * (1 - i * 0.12), '#000', { op: 0.3 }));
  if (bodyOp > 0) {
    s.add(gOp(bodyOp, g(`translate(0 ${Math.min(i, 4)})`, body(s, P, role, 'down', { ...p, crouch: Math.min(1, i * 0.3) }))));
    if (i >= 1 && i <= 3) s.add(gOp(i === 3 ? 0.5 : 1, polyline([[52, 70], [58, 80], [54, 90]], C.white, 2.5), polyline([[76, 72], [70, 84], [76, 94]], C.cyan, 2.5)));
  }
  if (i >= 2 && i <= 4) {
    const t = (i - 1) / 3;
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 + R() * 0.4;
      const sp = 10 + R() * 14;
      const x = 64 + Math.cos(a) * sp * (1 + t * 1.6);
      const y = 82 + Math.sin(a) * sp * 0.7 * (1 + t * 1.6) - t * 10;
      if (i >= 3 && k % 2) s.add(s.glow(x, y, 7, k % 4 === 1 ? P.accent : C.cyan, 0.8), circle(x, y, 2.2, C.white));
      else s.add(poly([[x - 4, y], [x, y - 3], [x + 3, y + 2]], [P.main, P.mainD, P.mainHi][k % 3], { sw: 2 }));
    }
  }
  if (i >= 2) {
    const cy = 82 - (i - 2) * 9;
    const col = i === 2 ? C.toxic : i === 3 ? mix(C.toxic, C.cyan, 0.6) : C.cyan; // lõi bóng tối → ánh sáng
    s.add(s.glow(64, cy, 14 + (i - 2) * 3, col, 0.8), poly(ngon(64, cy, 5, 6), col, { sw: 2 }), circle(64, cy, 2, C.white));
  }
  if (i === 5) s.add(path('M64 14 L66 20 L72 22 L66 24 L64 30 L62 24 L56 22 L62 20Z', C.white, { sw: 0, op: 0.9 }));
  return s;
}

// ---------------------------------------------------------------- 12 quái (id code → vùng, vai trò)
const CREEPS = [
  ['golem_dam', 'crystal_mine', 'melee'],
  ['tinh_the', 'crystal_mine', 'ranged'],
  ['golem_khien', 'crystal_mine', 'shield'],
  ['nam_lao', 'mist_swamp', 'melee'],
  ['nam_bao_tu', 'mist_swamp', 'ranged'],
  ['nam_dam', 'mist_swamp', 'shield'],
  ['linh_cot', 'gear_citadel', 'melee'],
  ['phao_banh_rang', 'gear_citadel', 'ranged'],
  ['linh_khien', 'gear_citadel', 'shield'],
  ['long_giap', 'sun_moon_castle', 'melee'],
  ['long_phun', 'sun_moon_castle', 'ranged'],
  ['long_khien', 'sun_moon_castle', 'shield'],
  // Quái hỗ trợ (M4: Trụ Cộng Hưởng / Nấm Đèn Hồi Năng / Thợ Vặn Ốc / Xà Long Nhật Quang)
  ['tru_cong_huong', 'crystal_mine', 'support'],
  ['nam_den', 'mist_swamp', 'support'],
  ['tho_van_oc', 'gear_citadel', 'support'],
  ['xa_long', 'sun_moon_castle', 'support'],
  // Long Vuốt Thép (claw_pounce, PD-455): thân cận chiến + vuốt vàng; clip riêng bên dưới (CLAW_CLIPS).
  ['long_vuot', 'sun_moon_castle', 'melee', 'claw_steel'],
];

/** Long Vuốt Thép: telegraph = nhún 4 khung (khớp CLAW_CROUCH_FRAMES, telegraphMs 1000 → 4 fps), attack = vồ 2 khung + trượt 2 khung
 *  (activeMs 600), turn = quay đầu/thở sơ hở (state recover). Còn lại như quái thường. */
const CLAW_CLIPS = {
  ...CLIPS,
  telegraph: { fps: 4, loop: false, frames: 4, facings: ['down', 'side', 'up'] },
  attack: { fps: 7, loop: false, frames: 4, facings: ['down', 'side', 'up'], events: { 1: 'hit' } },
  turn: { fps: 4, loop: true, frames: 2, facings: ['down', 'side', 'up'] },
};

let total = 0;
for (const [id, region, role, pal] of CREEPS) {
  const atlas = `creep_${id}`;
  const P = REGION[pal ?? region];
  const CLIPS_OF = P.claws ? CLAW_CLIPS : CLIPS;
  const root = `sprites/${atlas}`;
  cleanDir(root);
  const clips = {};
  for (const [clip, def] of Object.entries(CLIPS_OF)) {
    clips[clip] = { fps: def.fps, loop: def.loop, facings: def.facings, frames: def.frames, ...(def.events ? { events: { ...def.events } } : {}) };
    if (role === 'ranged' && clip === 'attack') clips[clip].events = { 1: 'release' };
    for (const facing of def.facings) {
      for (let i = 0; i < def.frames; i++) {
        const svg = clip === 'defeat' ? defeatFrame(P, role, i) : clip === 'transform' ? transformFrame(P, role, i) : frame(P, role, facing, clip, i, def.frames);
        writeArt(`${root}/${clip}_${facing}/${nn(i)}.svg`, String(svg));
        total++;
      }
    }
  }
  writeArt(`spec/${atlas}.json`, JSON.stringify({ atlas, bundle: region, clips }, null, 2) + '\n');
}
console.log(`creeps_regions: ${total} khung, ${CREEPS.length} quái`);
void C.white;
