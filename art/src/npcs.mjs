#!/usr/bin/env node
// Sinh khung SVG cho 6 NPC làng (atlas npc_<id>): Quân nhu Bảo, Bác Thiết, Trưởng làng Hải, Kỹ sư Lan, Robot Bin, Thợ mỏ Đá.
// Chạy: node art/src/npcs.mjs && npm run assets
//
// Nguồn thiết kế: Design/08-cua-hang/npcs.dc.html — phương án A "Đội căn cứ giáp kỹ thuật" (ĐÃ CHỐT):
//  - cùng khung 3,3 đầu + Lõi Ánh Sáng lục giác ở ngực như người chơi; mỗi vai 1 màu vạch giáp + đạo cụ to;
//  - hình học thân/đầu chép từ hình hàng 6 NPC của bảng (đơn vị thiết kế: gốc = giữa 2 chân, y âm hướng lên);
//  - Design/_kit/DECISIONS.md: NPC không mắt đỏ (mắt đỏ = quái).
// Một thân người dùng chung (human), mỗi NPC chỉ đổi màu, tóc/mũ/râu, tay & đạo cụ. Bin là robot bánh xích riêng.
// Clip (chỉ hướng down): idle 4 · 8 lặp (thở, lõi + vạch neon nhịp sáng), talk 4 · 10 lặp (miệng/kính sáng, tay khua).
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ART = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const INK = '#14122B';
/** Hình người trên bảng cao ~324 đơn vị → ~88 px trong khung 128. */
const SCALE = 0.272;
const ANCHOR = { x: 64, y: 112 };
/** Nét viền dày hơn bảng một chút để đọc rõ ở 1× (5 → 6,5 đơn vị ≈ 1,8 px, như anh hùng). */
const K = 1.3;

export const CLIPS = {
  idle: { fps: 8, loop: true, facings: ['down'], frames: 4 },
  talk: { fps: 10, loop: true, facings: ['down'], frames: 4 },
};

// ───────────────────────── Tiện ích vẽ ─────────────────────────
const f1 = (n) => +(+n).toFixed(2);
/** Mảng viền mực. */
const P = (d, fill, sw = 5, extra = '') =>
  `<path d="${d}" fill="${fill}"${sw ? ` stroke="${INK}" stroke-width="${f1(sw * K)}" stroke-linejoin="round"` : ''}${extra}/>`;
/** Nét (không tô). */
const L = (d, color, w, extra = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
const hexD = (cx, cy, r, ry = r) =>
  'M' + [0, 1, 2, 3, 4, 5].map((i) => {
    const a = ((-90 + 60 * i) * Math.PI) / 180;
    return `${f1(cx + r * Math.cos(a))} ${f1(cy + ry * Math.sin(a))}`;
  }).join(' L') + ' Z';
const glow = (cx, cy, r, color, op) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" opacity="${f1(op)}" filter="url(#n-blur)"/>`;
const G = (t, ...c) => `<g transform="${t}">${c.join('')}</g>`;
/** Xoay quanh điểm (x, y). */
const rotAt = (a, x, y) => `rotate(${f1(a)} ${x} ${y})`;

const DEFS =
  `<filter id="n-blur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>` +
  `<filter id="n-shadow" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="3"/></filter>` +
  `<filter id="n-outline" x="-25%" y="-25%" width="150%" height="150%"><feComponentTransfer in="SourceAlpha" result="a"><feFuncA type="linear" slope="5" intercept="-3"/></feComponentTransfer><feMorphology in="a" operator="dilate" radius="3.5" result="d"/><feFlood flood-color="${INK}"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

function frameSvg(body, shadowRx = 62) {
  const sh = `<ellipse cx="0" cy="2" rx="${shadowRx}" ry="10" fill="#000" opacity="0.3" filter="url(#n-shadow)"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128"><defs>${DEFS}</defs><g transform="translate(${ANCHOR.x},${ANCHOR.y}) scale(${SCALE})">${sh}<g filter="url(#n-outline)">${body}</g></g></svg>\n`;
}

// ───────────────────────── Trạng thái khung ─────────────────────────
// s = { i, clip, bob (đơn vị, + = xuống), pulse (0..1 nhịp neon), head (độ), mouth (0 đóng · 1 hé · 2 mở),
//       armL / armR (độ xoay quanh vai, + = theo chiều kim đồng hồ), joint (độ khớp tay máy), blink }
const IDLE = [0, 1, 2, 1].map((k, i) => ({ i, clip: 'idle', bob: k * 2.5, pulse: k / 2, head: 0, mouth: 0, armL: 0, armR: 0, joint: [0, -4, -8, -4][i] }));
const TALK = [
  { mouth: 2, head: -2, armR: -10, armL: 0, bob: 0, pulse: 1 },
  { mouth: 1, head: 0, armR: -16, armL: 2, bob: 2, pulse: 0.6 },
  { mouth: 2, head: 2, armR: -8, armL: 0, bob: 1, pulse: 1 },
  { mouth: 0, head: 0, armR: -2, armL: -2, bob: 2, pulse: 0.5 },
].map((o, i) => ({ i, clip: 'talk', joint: [-6, -12, -6, 0][i], ...o }));

// ───────────────────────── Thân người dùng chung ─────────────────────────
const SH_L = [-68, -180], SH_R = [68, -180];

function legs(n) {
  const c = n.boot ?? ['#8C97AD', '#5B6478'];
  return (
    P('M-36 -106 L-6 -106 L-10 -36 L-36 -36 Z', n.leg ?? '#232A45') +
    P('M36 -106 L6 -106 L10 -36 L36 -36 Z', n.legD ?? '#1A1F36') +
    P('M-44 -42 L-6 -42 L-2 0 L-56 0 L-52 -20 Z', '#3E4659') +
    P('M-44 -42 L-6 -42 L-6 -32 L-45 -32 Z', c[0], 2.5) +
    P('M44 -42 L6 -42 L2 0 L56 0 L52 -20 Z', '#3E4659') +
    P('M44 -42 L6 -42 L6 -32 L45 -32 Z', c[1], 2.5)
  );
}

function torso(n, s) {
  const [b, bD, bL] = n.body;
  const neon = n.accent;
  const op = 0.45 + 0.35 * s.pulse;
  return (
    P('M-58 -208 L58 -208 L44 -142 L36 -104 L-36 -104 L-44 -142 Z', b) +
    P('M0 -208 L58 -208 L44 -142 L36 -104 L0 -104 Z', bD, 2) +
    (n.apron ? '' : P('M-42 -196 L42 -196 L32 -156 L-32 -156 Z', bL, 3)) +
    (n.apron ? n.apron(s) : '') +
    (n.sash === false ? '' : P('M-40 -194 L-28 -194 L-21 -158 L-31 -158 Z', neon, 0, ` opacity="${f1(0.75 + 0.25 * s.pulse)}"`)) +
    P('M-38 -120 L38 -120 L36 -102 L-36 -102 Z', '#232A45', 3) +
    P('M-8 -120 L8 -120 L8 -102 L-8 -102 Z', n.buckle ?? '#8C97AD', 2.5) +
    L('M-30 -140 L30 -140', neon, 4, ` opacity="${f1(0.7 + 0.3 * s.pulse)}"`) +
    glow(0, -176, 20 + 4 * s.pulse, neon, op) +
    P(hexD(0, -176, 13), neon, 3.5) +
    P(hexD(0, -176, 6), '#FFFFFF', 0)
  );
}

function pads(n) {
  const [a, aHi, b, bHi] = n.pads ?? ['#8C97AD', '#DDE6F5', '#5B6478', '#8C97AD'];
  return (
    P('M-88 -214 L-44 -222 L-38 -182 L-80 -172 Z', a) +
    P('M-88 -214 L-44 -222 L-43 -213 L-86 -205 Z', aHi, 2) +
    P('M88 -214 L44 -222 L38 -182 L80 -172 Z', b) +
    P('M88 -214 L44 -222 L43 -213 L86 -205 Z', bHi, 2)
  );
}

/** Tay chuẩn buông thẳng (bên trái ảnh), cùng đạo cụ đặt ở bàn tay (-68,-116). */
function armL(n, s, prop = '') {
  return G(
    rotAt(s.armL, ...SH_L),
    P('M-82 -176 L-56 -180 L-56 -128 L-80 -124 Z', n.body[0]) + P('M-86 -132 L-52 -136 L-50 -104 L-84 -100 Z', '#5B6478') + prop,
  );
}
function armR(n, s, prop = '') {
  return G(
    rotAt(s.armR, ...SH_R),
    P('M82 -176 L56 -180 L56 -128 L80 -124 Z', n.body[1]) + P('M86 -132 L52 -136 L50 -104 L84 -100 Z', '#5B6478') + prop,
  );
}

/** Mặt chuẩn: cổ, mặt, mắt (luôn tối + chấm sáng — không mắt đỏ), lông mày, miệng. */
function face(n, s) {
  const mouth =
    s.mouth === 0
      ? L('M-9 -231 Q2 -226 13 -235', INK, 4.5)
      : s.mouth === 1
        ? P('M-9 -233 Q2 -226 13 -236 Q3 -231 -9 -233 Z', INK, 3)
        : P('M-9 -234 Q2 -219 13 -237 Q3 -231 -9 -234 Z', '#7A2E3A', 3.5);
  return (
    P('M-14 -216 L14 -216 L12 -200 L-12 -200 Z', '#D9A47C', 3) +
    P('M-38 -272 L38 -272 L34 -238 L0 -212 L-34 -238 Z', n.skin ?? '#F1C6A0') +
    P('M8 -268 L36 -270 L32 -240 L4 -216 Z', n.skinD ?? '#D9A47C', 0) +
    P('M-27 -255 L-8 -250 L-10 -244 L-26 -247 Z', INK, 0) +
    P('M27 -255 L8 -250 L10 -244 L26 -247 Z', INK, 0) +
    P('M-21 -252 L-15 -251 L-16 -249 L-21 -250 Z', '#FFFFFF', 0) +
    P('M21 -252 L15 -251 L16 -249 L21 -250 Z', '#FFFFFF', 0) +
    L('M-31 -264 L-8 -257', n.brow ?? INK, 6) +
    L('M31 -264 L8 -257', n.brow ?? INK, 6) +
    (n.beard ? '' : mouth)
  );
}

/** Râu bạc (Thiết, Hải): miệng mở hiện dưới ria khi nói. */
function beard(color, s) {
  const open = s.mouth === 0 ? '' : P(s.mouth === 1 ? 'M-7 -224 L7 -224 L5 -220 L-5 -220 Z' : 'M-8 -225 L8 -225 L6 -216 L-6 -216 Z', '#3A1E2A', 2.5);
  return (
    P('M-34 -240 L-20 -232 L0 -236 L20 -232 L34 -240 L28 -216 L0 -200 L-28 -216 Z', color, 4) +
    open +
    P('M-16 -232 L0 -236 L16 -232 L10 -226 L0 -229 L-10 -226 Z', color, 3)
  );
}

const HAIR_SPIKE = 'M-44 -258 L-48 -292 L-30 -314 L-8 -324 L16 -320 L38 -306 L48 -282 L44 -256 L32 -276 L12 -268 L-10 -278 L-30 -268 Z';
const hairSpike = (c) => P(HAIR_SPIKE, c) + L('M-22 -300 L-4 -312', '#FFFFFF', 3, ' opacity="0.35"');
/** Kính bảo hộ đeo trán (lục giác). */
const goggles = (c, s) =>
  L('M-46 -276 L46 -276', '#232A45', 8) +
  glow(-17, -278, 10, c, 0.25 + 0.35 * s.pulse) + glow(17, -278, 10, c, 0.25 + 0.35 * s.pulse) +
  P(hexD(-17, -278, 12), c, 4) + P(hexD(17, -278, 12), c, 4) +
  P('M-22 -284 L-14 -284 L-18 -278 Z', '#FFFFFF', 0) + P('M12 -284 L20 -284 L16 -278 Z', '#FFFFFF', 0);

/**
 * Dựng 1 khung người: back (sau thân) → chân → váy/vạt áo → thân → vai → tay → đầu.
 * n.back / n.skirt / n.armL / n.armR / n.head(s) / n.front tùy NPC.
 */
function human(n, s) {
  const up = (...c) => G(`translate(0,${f1(s.bob)})`, ...c);
  const head = G(rotAt(s.head, 0, -212), face(n, s), n.head(s));
  return frameSvg(
    (n.back ? up(n.back(s)) : '') +
      legs(n) +
      (n.skirt ? up(n.skirt(s)) : '') +
      up(torso(n, s), pads(n), n.armL ? n.armL(s) : armL(n, s), n.armR ? n.armR(s) : armR(n, s), head, n.front ? n.front(s) : ''),
  );
}

// ───────────────────────── 6 NPC ─────────────────────────
const NPCS = {};

// Quân nhu Bảo · trạm tiếp tế: đồng phục đội vạch cam, ôm thùng tiếp tế, bảng ảnh ba chiều (cyan) để quét hàng.
NPCS.bao = {
  body: ['#3B4566', '#2A3150', '#4A5578'],
  accent: '#FF7A1A',
  armL: (s) =>
    armL(NPCS.bao, s, G('translate(-68 -116)',
      P('M-34 -50 L34 -50 L34 8 L-34 8 Z', '#5B6478') +
      P('M-34 -50 L34 -50 L34 -40 L-34 -40 Z', '#8C97AD', 2) +
      P('M-34 -28 L34 -28 L34 -16 L-34 -16 Z', '#FF7A1A', 3) +
      P(hexD(0, -22, 9), '#FFD23F', 2.5) +
      L('M-26 -4 L-26 2 M-18 -4 L-18 2', '#232A45', 3))),
  armR: (s) => {
    const flick = s.clip === 'talk' ? [1, 0.55, 0.9, 0.7][s.i] : 0.85 + 0.15 * s.pulse;
    const lines = s.clip === 'talk' && s.i % 2 ? 'M6 -56 L40 -61 M6 -42 L28 -45 M6 -28 L48 -34' : 'M6 -56 L44 -62 M6 -42 L36 -47 M6 -28 L48 -34';
    return armR(NPCS.bao, s, G('translate(68 -116)',
      `<g opacity="${f1(flick)}">` +
      P('M-6 -70 L60 -82 L60 -20 L-6 -10 Z', '#2DE2FF', 0, ' opacity="0.25"') +
      L('M-6 -70 L60 -82 L60 -20 L-6 -10 Z', '#2DE2FF', 4) +
      L(lines, '#9FF3FF', 3.5) + '</g>' +
      P('M-10 -12 L8 -14 L10 6 L-8 8 Z', '#232A45', 3) + L('M-4 -6 L5 -7', '#FF7A1A', 3)));
  },
  head: () =>
    hairSpike('#1E1A2E') +
    // Tai nghe liên lạc của trạm (vạch cam) — tách khỏi Lan/Đá khi nhìn xa.
    P('M-46 -262 L-38 -262 L-38 -238 L-46 -238 Z', '#232A45', 3) + P(hexD(-44, -250, 5), '#FF7A1A', 2) +
    L('M-44 -240 L-34 -228 L-16 -226', '#232A45', 3),
};

// Bác Thiết · thợ rèn mech: râu + tóc bạc, kính hàn cam, tạp dề da kỹ thuật, tay phải máy đồng, búa năng lượng.
NPCS.thiet = {
  body: ['#6B4A3A', '#4E3428', '#7E5A48'],
  accent: '#FF7A1A',
  sash: false,
  pads: ['#8C97AD', '#DDE6F5', '#B87333', '#E09A55'],
  apron: (s) =>
    P('M-36 -198 L36 -198 L40 -150 L34 -104 L-34 -104 L-40 -150 Z', '#8A5A3C', 3) +
    P('M0 -198 L36 -198 L40 -150 L34 -104 L0 -104 Z', '#000000', 0, ' opacity="0.18"') +
    L('M-36 -198 L-56 -208 M36 -198 L56 -208', '#4E3428', 5) +
    P('M-22 -156 L22 -156 L20 -132 L-20 -132 Z', '#6B4A3A', 3) +
    L('M-14 -144 L-4 -144 M4 -144 L14 -144', '#B87333', 3) +
    L('M-30 -186 L-30 -176 M30 -186 L30 -176', '#FFB36B', 3, ` opacity="${f1(0.6 + 0.4 * s.pulse)}"`),
  armL: (s) =>
    armL(NPCS.thiet, s, G('translate(-68 -116) rotate(-6)',
      P('M-5 30 L5 30 L5 -120 L-5 -120 Z', '#3E4659', 4) +
      P('M-36 -150 L36 -150 L40 -108 L-40 -108 Z', '#5B6478') +
      P('M-36 -150 L36 -150 L36 -142 L-36 -142 Z', '#DDE6F5', 2) +
      `<path d="M-30 -126 L30 -126" stroke="#FF7A1A" stroke-width="10" opacity="${f1(0.5 + 0.4 * s.pulse)}" filter="url(#n-blur)"/>` +
      L('M-30 -126 L30 -126', '#FFB36B', 5))),
  // Tay máy đồng: vai to + cẳng tay + kìm 2 ngón; khớp cổ tay xoay theo s.joint.
  armR: (s) =>
    G(rotAt(s.armR * 0.5, 66, -190),
      P('M54 -200 L100 -212 L112 -150 L72 -138 Z', '#B87333') +
      P('M80 -205 L100 -212 L112 -150 L92 -144 Z', '#000000', 0, ' opacity="0.2"') +
      L('M70 -190 L100 -196', '#FF7A1A', 4.5) +
      glow(93, -176, 9, '#FF7A1A', 0.5 + 0.4 * s.pulse) +
      P(hexD(93, -176, 7), '#FF7A1A', 2.5) +
      G(rotAt(s.joint, 94, -140),
        P('M70 -142 L116 -152 L118 -110 L76 -100 Z', '#5B6478') +
        P('M76 -104 L94 -108 L90 -82 L74 -86 Z', '#8C97AD', 4) +
        P('M100 -112 L118 -114 L120 -88 L104 -86 Z', '#8C97AD', 4) +
        L('M84 -134 L108 -139', '#E09A55', 3))),
  beard: true,
  head: (s) =>
    beard('#6E7488', s) +
    L('M20 -266 L28 -248', '#C9876A', 3) +
    P(HAIR_SPIKE, '#6E7488') + L('M-22 -300 L-4 -312', '#FFFFFF', 3, ' opacity="0.35"') +
    goggles('#FF7A1A', s),
};

// Trưởng làng Hải · chỉ huy căn cứ: tóc + râu trắng, mũ chỉ huy, kính đơn vàng, áo choàng chỉ huy viền vàng, gậy đèn lục giác.
NPCS.hai = {
  body: ['#2B3A6E', '#1F2A55', '#3A4C88'],
  accent: '#FFD23F',
  buckle: '#E6B84A',
  boot: ['#E6B84A', '#B88A2A'],
  pads: ['#E6B84A', '#FFF1C2', '#B88A2A', '#E6B84A'],
  // Áo choàng sau lưng: lộ 2 vạt rộng hai bên dưới vai → hình bóng chữ A, khác hẳn các NPC còn lại.
  back: (s) =>
    P('M-84 -206 L84 -206 L98 -60 L72 -42 L-72 -42 L-98 -60 Z', '#1A2350') +
    L('M-98 -60 L-72 -42 L72 -42 L98 -60', '#FFD23F', 5, ` opacity="${f1(0.8 + 0.2 * s.pulse)}"`),
  skirt: () =>
    P('M-46 -116 L46 -116 L62 -46 L10 -54 L0 -40 L-10 -54 L-62 -46 Z', '#232A45') +
    P('M0 -116 L46 -116 L62 -46 L10 -54 L0 -40 Z', '#000000', 0, ' opacity="0.25"') +
    L('M-62 -46 L-10 -54 L0 -40 L10 -54 L62 -46', '#FFD23F', 4.5),
  armL: (s) =>
    G(rotAt(s.armL * 0.4, ...SH_L),
      P('M-82 -176 L-56 -180 L-56 -128 L-80 -124 Z', '#2B3A6E') +
      G('translate(-68 -116)',
        P('M-5 30 L5 30 L5 -170 L-5 -170 Z', '#B87333', 4) +
        glow(0, -196, 28 + 6 * s.pulse, '#FFD23F', 0.45 + 0.3 * s.pulse) +
        P(hexD(0, -196, 22), '#232A45', 4) +
        P(hexD(0, -196, 13), '#FFD23F', 3) +
        P(hexD(0, -196, 5), '#FFFFFF', 0) +
        P('M-14 -172 L14 -172 L10 -166 L-10 -166 Z', '#B87333', 3)) +
      P('M-86 -132 L-52 -136 L-50 -104 L-84 -100 Z', '#5B6478')),
  // Tay phải: lúc nói khua bàn tay mở về phía người chơi.
  armR: (s) => armR(NPCS.hai, s),
  beard: true,
  head: (s) =>
    beard('#C9D1DE', s) +
    P('M-44 -262 L-46 -290 L-24 -310 L24 -310 L46 -290 L44 -262 L30 -278 L-30 -278 Z', '#C9D1DE') +
    // Mũ chỉ huy: vành tối + đỉnh xanh đậm + huy hiệu lục giác vàng.
    P('M-40 -296 L-30 -322 L30 -322 L40 -296 Z', '#2B3A6E', 4) +
    P('M-48 -282 L48 -282 L46 -296 L-46 -296 Z', '#232A45', 4) +
    L('M-44 -289 L44 -289', '#FFD23F', 3) +
    P(hexD(0, -306, 8), '#FFD23F', 2.5) +
    // Kính đơn mắt phải, sáng theo nhịp.
    glow(24, -252, 9, '#FFD23F', 0.25 + 0.35 * s.pulse) +
    P('M14 -258 L34 -258 L32 -246 L14 -246 Z', '#FFD23F', 3, ' fill-opacity="0.6"') +
    L('M34 -252 L40 -236', '#FFD23F', 2.5),
};

// Kỹ sư Lan · cư dân được cứu (Rừng): kính bảo hộ lime, tóc đuôi ngựa nâu đỏ, cờ lê, giơ máy tính bảng hologram.
NPCS.lan = {
  body: ['#3B4566', '#2A3150', '#4A5578'],
  accent: '#9BFF3C',
  back: () => P('M28 -300 L70 -290 L88 -246 L66 -256 L58 -228 L44 -262 Z', '#8A3B24'),
  armL: (s) =>
    armL(NPCS.lan, s, G('translate(-68 -116) rotate(-10)',
      P('M-5 24 L5 24 L6 -70 L-6 -70 Z', '#8C97AD', 4) +
      P('M-6 -70 L-18 -86 L-14 -104 L-4 -94 L4 -94 L14 -104 L18 -86 L6 -70 Z', '#8C97AD', 4) +
      L('M-2 0 L-2 -60', '#DDE6F5', 2.5))),
  // Tay phải giơ cao cầm máy tính bảng, màn hologram lime chiếu lên trên.
  armR: (s) => {
    const a = s.clip === 'talk' ? s.armR * 0.6 : 0;
    const scr = s.clip === 'talk' ? [1, 0.6, 0.95, 0.75][s.i] : 0.75 + 0.25 * s.pulse;
    const bars = [
      [6, 12, 18],
      [14, 8, 20],
      [10, 18, 12],
      [18, 10, 14],
    ][s.clip === 'talk' ? s.i : 0];
    return G(rotAt(a, 62, -196),
      P('M58 -194 L82 -206 L106 -246 L86 -256 Z', '#2A3150') +
      G('translate(100 -262) rotate(-8)',
        `<g opacity="${f1(scr)}">` +
        P('M-26 -24 L30 -24 L38 -66 L-30 -66 Z', '#9BFF3C', 0, ' opacity="0.22"') +
        L('M-26 -24 L30 -24 L38 -66 L-30 -66 Z', '#9BFF3C', 3.5) +
        bars.map((h, k) => P(`M${-16 + k * 16} -30 L${-6 + k * 16} -30 L${-6 + k * 16} ${-30 - h} L${-16 + k * 16} ${-30 - h} Z`, '#C9FF8F', 0)).join('') +
        '</g>' +
        P('M-24 -20 L24 -20 L24 4 L-24 4 Z', '#232A45', 4) +
        P('M-18 -15 L18 -15 L18 -1 L-18 -1 Z', '#9BFF3C', 0, ` opacity="${f1(0.6 + 0.4 * scr)}"`) +
        P('M-8 0 L10 -2 L12 14 L-6 16 Z', '#5B6478', 3.5)));
  },
  head: (s) => hairSpike('#8A3B24') + goggles('#9BFF3C', s),
};

// Thợ mỏ Đá · cư dân được cứu (Mỏ): mũ đèn mỏ vàng, cuốc năng lượng đầu pha lê tím, vạch tím.
NPCS.da = {
  body: ['#4A4F66', '#363A50', '#5A6080'],
  accent: '#B266FF',
  skin: '#D9A47C',
  skinD: '#B98258',
  armL: (s) => armL(NPCS.da, s),
  armR: (s) =>
    armR(NPCS.da, s, G('translate(68 -112) rotate(12) scale(1.25)',
      P('M-6 26 L6 26 L6 -60 L-6 -60 Z', '#6B4A3A', 4) +
      P('M-30 -60 L30 -60 L22 -82 L-22 -82 Z', '#5B6478', 4) +
      glow(36, -72, 12 + 4 * s.pulse, '#B266FF', 0.5 + 0.35 * s.pulse) +
      P('M22 -82 L50 -70 L30 -60 Z', '#B266FF', 3) +
      P('M26 -77 L38 -72 L30 -68 Z', '#E6CCFF', 0) +
      P('M-22 -82 L-40 -96 L-30 -60 Z', '#8C97AD', 3))),
  head: (s) => {
    const lamp = s.clip === 'talk' ? [1, 0.7, 1, 0.8][s.i] : 0.75 + 0.25 * s.pulse;
    return (
      P(HAIR_SPIKE, '#1E1A2E') +
      P('M-48 -262 L-42 -296 L0 -316 L42 -296 L48 -262 Z', '#FFB627') +
      P('M0 -316 L42 -296 L48 -262 L0 -262 Z', '#C98A12', 0) +
      P('M-56 -268 L56 -268 L52 -256 L-52 -256 Z', '#5B6478', 4) +
      glow(0, -288, 20, '#FFF3B0', 0.5 * lamp + 0.2) +
      P(hexD(0, -288, 11), '#FFF3B0', 3, ` opacity="${f1(0.7 + 0.3 * lamp)}"`) +
      P(hexD(0, -288, 4.5), '#FFFFFF', 0)
    );
  },
};

// Robot Bin · cư dân được cứu (Thành Cổ): robot trợ lý bánh xích, 1 kính cyan (không mắt đỏ), ăng-ten, tay kìm.
// Cùng tỉ lệ bảng (Bin vẽ ×1,15 so với người ×1,04) → thấp hơn người ~25%.
function bin(s) {
  const k = 1.15 / 1.04;
  const bob = s.bob * 0.6;
  const visor = s.clip === 'talk'
    ? [
        'M-16 -159 L-8 -165 L0 -153 L8 -165 L16 -159',
        'M-16 -159 L-8 -161 L0 -157 L8 -161 L16 -159',
        'M-16 -159 L-8 -167 L0 -151 L8 -167 L16 -159',
        'M-16 -159 L16 -159',
      ][s.i]
    : null;
  const antOp = s.clip === 'idle' ? [1, 0.6, 0.3, 0.6][s.i] : [1, 0.7, 1, 0.7][s.i];
  const treads =
    P('M-46 -30 L46 -30 L52 -4 L44 4 L-44 4 L-52 -4 Z', '#232A45') +
    [-30, 0, 30].map((x) => P(`M${x} -19 A7 7 0 1 0 ${x} -5 A7 7 0 1 0 ${x} -19 Z`, '#5B6478', 2.5) + L(`M${x} -15 L${x} -9`, '#8C97AD', 2.5)).join('') +
    L(s.i % 2 ? 'M-40 -26 L-34 -26 M-8 -26 L-2 -26 M24 -26 L30 -26' : 'M-28 -26 L-22 -26 M4 -26 L10 -26 M36 -26 L40 -26', '#5B6478', 3);
  const body =
    P('M-8 -122 L8 -122 L6 -132 L-6 -132 Z', '#3E4659', 3) +
    P('M-40 -122 L40 -122 L46 -70 L34 -32 L-34 -32 L-46 -70 Z', '#3B4566') +
    P('M0 -122 L40 -122 L46 -70 L34 -32 L0 -32 Z', '#000000', 0, ' opacity="0.25"') +
    L('M-30 -50 L30 -50', '#2DE2FF', 3.5, ` opacity="${f1(0.6 + 0.4 * s.pulse)}"`) +
    glow(0, -82, 16 + 4 * s.pulse, '#2DE2FF', 0.45 + 0.3 * s.pulse) +
    P(hexD(0, -82, 12), '#2DE2FF', 3) +
    P(hexD(0, -82, 5), '#FFFFFF', 0);
  // Tay trái buông (kìm), tay phải giơ — khi nói vẫy theo s.armR.
  const armLs = G(rotAt(s.armL, -40, -108),
    P('M-40 -112 L-70 -100 L-74 -60 L-62 -56 L-58 -90 L-40 -96 Z', '#5B6478', 4) +
    P('M-80 -60 L-62 -64 L-58 -46 L-70 -40 L-82 -48 Z', '#8C97AD', 3.5));
  const armRs = G(rotAt(s.clip === 'talk' ? s.armR * 1.4 : s.joint * 0.5, 40, -118),
    P('M40 -112 L72 -128 L92 -164 L80 -170 L62 -138 L40 -126 Z', '#5B6478', 4) +
    P('M78 -172 L94 -166 L100 -186 L90 -194 L80 -188 Z', '#8C97AD', 3.5));
  const head = G(rotAt(s.head * 1.5, 0, -132),
    P('M-48 -186 L48 -186 L52 -146 L40 -132 L-40 -132 L-52 -146 Z', '#8C97AD') +
    P('M0 -186 L48 -186 L52 -146 L40 -132 L0 -132 Z', '#5B6478', 0) +
    L('M-40 -180 L-10 -180', '#DDE6F5', 3, ' opacity="0.7"') +
    P('M-38 -172 L38 -172 L36 -146 L-36 -146 Z', '#0B1030', 4) +
    glow(0, -159, 12, '#2DE2FF', 0.7) +
    (visor ? L(visor, '#2DE2FF', 5) : P('M-14 -164 L14 -164 L12 -154 L-12 -154 Z', '#2DE2FF', 2.5)) +
    L('M30 -186 L40 -214', '#5B6478', 5) +
    glow(40, -218, 10, '#2DE2FF', 0.6 * antOp) +
    P(hexD(40, -218, 6), '#2DE2FF', 2.5, ` opacity="${f1(0.5 + 0.5 * antOp)}"`));
  return frameSvg(G(`scale(${f1(k)})`, treads, G(`translate(0,${f1(bob)})`, armLs, body, armRs, head)), 58 * k);
}

// ───────────────────────── Xuất ─────────────────────────
const IDS = ['bao', 'thiet', 'hai', 'lan', 'bin', 'da'];
for (const id of IDS) {
  const atlas = `npc_${id}`;
  const draw = id === 'bin' ? bin : (s) => human(NPCS[id], s);
  const frames = { idle_down: IDLE.map(draw), talk_down: TALK.map(draw) };
  for (const [clip, c] of Object.entries(CLIPS))
    for (const fc of c.facings)
      if (frames[`${clip}_${fc}`]?.length !== c.frames) throw new Error(`${atlas} ${clip}_${fc}: sai số khung`);
  const outDir = join(ART, 'sprites', atlas);
  rmSync(outDir, { recursive: true, force: true });
  let n = 0;
  for (const dir of Object.keys(frames)) {
    mkdirSync(join(outDir, dir), { recursive: true });
    frames[dir].forEach((svg, i) => {
      writeFileSync(join(outDir, dir, `${String(i).padStart(2, '0')}.svg`), svg);
      n++;
    });
  }
  writeFileSync(join(ART, 'spec', `${atlas}.json`), JSON.stringify({ atlas, bundle: 'core', clips: CLIPS }, null, 2) + '\n');
  console.log(`✓ ${atlas}: ${n} khung SVG → art/sprites/${atlas}/, spec → art/spec/${atlas}.json`);
}
