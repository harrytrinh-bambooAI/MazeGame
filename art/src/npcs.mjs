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
  const body =
    (n.back ? up(n.back(s)) : '') +
    legs(n) +
    (n.skirt ? up(n.skirt(s)) : '') +
    up(torso(n, s), pads(n), n.armL ? n.armL(s) : armL(n, s), n.armR ? n.armR(s) : armR(n, s), head, n.front ? n.front(s) : '');
  return frameSvg(n.scale ? G(`scale(${n.scale})`, body) : body, 62 * (n.scale ?? 1));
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

// ───────────────────────── NPC vùng (Đầm Lầy Sương · Thành Cổ · Lâu Đài · Gấu Rêu) ─────────────────────────
const MIST = '#BFF7EE';
const SWAMP_PINK = '#FF4D8D';
/** Đèn sương lục giác treo (Bà Sậy): quầng trắng-ngọc, nhịp sáng theo s.pulse. */
const mistLamp = (s, x, y, r = 20) =>
  L(`M${x} ${y - r - 26} L${x} ${y - r - 6}`, '#3E4659', 5) +
  glow(x, y, r * 2 + 6 * s.pulse, MIST, 0.45 + 0.3 * s.pulse) +
  P(`M${x - r * 0.7} ${y - r - 8} L${x + r * 0.7} ${y - r - 8} L${x + r * 0.5} ${y - r + 2} L${x - r * 0.5} ${y - r + 2} Z`, '#5B6478', 3) +
  P(hexD(x, y, r), '#2E6A5A', 4) +
  P(hexD(x, y, r * 0.66), MIST, 3) +
  P(hexD(x, y, r * 0.28), '#FFFFFF', 0) +
  P(`M${x - r * 0.5} ${y + r + 2} L${x + r * 0.5} ${y + r + 2} L${x} ${y + r + 12} Z`, '#5B6478', 3);

// Bà Sậy · giữ bến Bến Sậy (Đầm Lầy Sương): nón sậy rộng vành thép, tóc bạc búi, đèn sương, sào chống đầu tấm thép.
NPCS.say = {
  body: ['#2E6A5A', '#1F4A40', '#3E7F6C'],
  accent: SWAMP_PINK,
  skin: '#E0B48E',
  skinD: '#C49470',
  brow: '#C9D1DE',
  pads: ['#8C97AD', '#DDE6F5', '#5B6478', '#8C97AD'],
  // Váy dài + 2 nẹp thép tấm (đồ nghề đò).
  skirt: () =>
    P('M-46 -116 L46 -116 L60 -34 L-60 -34 Z', '#1F4A40') +
    P('M0 -116 L46 -116 L60 -34 L0 -34 Z', '#000000', 0, ' opacity="0.22"') +
    P('M-56 -62 L56 -62 L59 -44 L-59 -44 Z', '#8C97AD', 3) +
    L('M-50 -53 L-34 -53 M-12 -53 L12 -53 M34 -53 L50 -53', '#5B6478', 3) +
    L('M-60 -36 L60 -36', SWAMP_PINK, 4),
  armL: (s) => armL(NPCS.say, s, G('translate(-68 -104)', mistLamp(s, 0, 40))),
  // Sào chống: cán thép dài chạm đất, đầu dưới là tấm thép phẳng (mái chèo), nút hồng.
  armR: (s) =>
    G(rotAt(s.armR * 0.5, ...SH_R),
      P('M82 -176 L56 -180 L56 -128 L80 -124 Z', '#1F4A40') +
      G('translate(76 -116) rotate(4)',
        P('M-5 112 L5 112 L6 -200 L-6 -200 Z', '#5B6478', 4) +
        P('M-16 112 L16 112 L14 150 L-14 150 Z', '#8C97AD', 4) +
        L('M-8 122 L8 122 M-8 134 L8 134', '#5B6478', 3) +
        P(hexD(0, -206, 9), SWAMP_PINK, 3) +
        L('M-4 -150 L-4 -90', '#DDE6F5', 2.5)) +
      P('M86 -132 L52 -136 L50 -104 L84 -100 Z', '#5B6478')),
  head: (s) =>
    // tóc bạc búi hai bên mặt
    P('M-40 -270 L-46 -238 L-34 -246 Z', '#C9D1DE', 3) + P('M40 -270 L46 -238 L34 -246 Z', '#C9D1DE', 3) +
    L('M-30 -238 L-22 -234 M30 -238 L22 -234', '#B98258', 2.5) +
    // nón sậy: chóp nón rộng + vạch đan + vành thép + phù hiệu hồng
    P('M-98 -268 L0 -336 L98 -268 L70 -258 L-70 -258 Z', '#C9A86A') +
    P('M0 -336 L98 -268 L70 -258 L0 -258 Z', '#9C7E45', 0, ' opacity="0.7"') +
    L('M-60 -268 L-10 -322 M-30 -264 L0 -330 M0 -260 L10 -322 M30 -264 L30 -310 M60 -268 L46 -296', '#8A6A35', 2.5) +
    L('M-98 -268 L-70 -258 L70 -258 L98 -268', '#8C97AD', 6) +
    P(hexD(0, -282, 8), SWAMP_PINK, 2.5, ` opacity="${f1(0.75 + 0.25 * s.pulse)}"`),
};

// Miên · giữ trạm tiếp tế đầm lầy: áo mưa choàng vai, ba lô thùng tiếp tế cao quá đầu, bộ đàm (đèn hồng).
NPCS.mien = {
  body: ['#3B4566', '#2A3150', '#4A5578'],
  accent: SWAMP_PINK,
  back: () =>
    // ba lô khung thép + thùng hàng + cuộn lều trên đỉnh
    P('M-62 -300 L62 -300 L66 -150 L-66 -150 Z', '#6B4A3A') +
    P('M0 -300 L62 -300 L66 -150 L0 -150 Z', '#000000', 0, ' opacity="0.22"') +
    L('M-62 -260 L62 -260', '#FF7A1A', 6) +
    P('M-70 -330 L70 -330 L70 -300 L-70 -300 Z', '#2E6A5A', 4) +
    L('M-40 -330 L-40 -300 M40 -330 L40 -300', '#1F4A40', 3) +
    L('M-58 -310 L-58 -150 M58 -310 L58 -150', '#5B6478', 5),
  armL: (s) => armL(NPCS.mien, s),
  // Tay phải cầm bộ đàm sát mặt khi nói, buông xuống khi đứng.
  armR: (s) => {
    const talk = s.clip === 'talk';
    const led = talk ? [1, 0.4, 1, 0.6][s.i] : 0.4 + 0.4 * s.pulse;
    const radio = G('translate(68 -116)',
      L('M10 -30 L16 -70', '#232A45', 4) + P(hexD(16, -72, 4), SWAMP_PINK, 2) +
      P('M-8 -34 L18 -34 L18 6 L-8 6 Z', '#232A45', 4) +
      P('M-3 -28 L13 -28 L13 -16 L-3 -16 Z', '#2DE2FF', 0, ` opacity="${f1(0.5 + 0.4 * led)}"`) +
      L('M-2 -8 L12 -8 M-2 -2 L12 -2', '#5B6478', 2.5) +
      glow(10, -40, 8, SWAMP_PINK, 0.7 * led));
    return G(rotAt(talk ? -38 + s.armR * 0.4 : 0, ...SH_R),
      P('M82 -176 L56 -180 L56 -128 L80 -124 Z', NPCS.mien.body[1]) + P('M86 -132 L52 -136 L50 -104 L84 -100 Z', '#5B6478') + radio);
  },
  // Áo mưa choàng vai (xanh rêu bóng, viền hồng) — phủ vai & bắp tay.
  front: (s) =>
    P('M-100 -170 L-44 -206 L0 -198 L44 -206 L100 -170 L90 -150 L50 -164 L0 -156 L-50 -164 L-90 -150 Z', '#3E8C78') +
    P('M0 -198 L44 -206 L100 -170 L90 -150 L50 -164 L0 -156 Z', '#000000', 0, ' opacity="0.2"') +
    L('M-90 -150 L-50 -164 L0 -156 L50 -164 L90 -150', SWAMP_PINK, 4, ` opacity="${f1(0.8 + 0.2 * s.pulse)}"`) +
    L('M-80 -178 L-40 -196', '#9FE8D4', 3, ' opacity="0.7"') +
    P(hexD(0, -186, 7), '#DDE6F5', 2.5),
  head: (s) =>
    // mũ trùm áo mưa bỏ xuống sau gáy + tóc ngắn + kẹp tóc hồng
    P('M-50 -244 L-56 -274 L-30 -300 L30 -300 L56 -274 L50 -244 L36 -264 L-36 -264 Z', '#3E8C78', 4) +
    hairSpike('#2A1E3A') +
    P(hexD(32, -290, 6), SWAMP_PINK, 2.5, ` opacity="${f1(0.8 + 0.2 * s.pulse)}"`),
};

// Người Giữ Lối · Lâu Đài Nhật Nguyệt: giáp đá trắng viền vàng, áo choàng nửa mặt trời / nửa mặt trăng,
// mũ trụ mào nhật-nguyệt, gậy đỉnh vòng. Cao hơn người ~12%; uy nghi, không phản diện (mắt thường, không đỏ).
const SUN = '#FFB627', SUN_D = '#E07A10', MOON = '#2B1E6B', MOON_L = '#4A3AA0', GOLD = '#E6B84A';
NPCS.guardian = {
  scale: 1.12,
  body: ['#E6E9F5', '#B9BFD3', '#F4F6FC'],
  accent: GOLD,
  buckle: GOLD,
  boot: [GOLD, '#B88A2A'],
  leg: '#B9BFD3',
  legD: '#8E97A8',
  pads: [GOLD, '#FFF1C2', '#B88A2A', GOLD],
  back: (s) =>
    // nửa trái mặt trời (vàng cam, tia) · nửa phải mặt trăng (chàm, sao)
    P('M0 -210 L-90 -204 L-108 -40 L-60 -20 L0 -30 Z', SUN) +
    L('M-20 -190 L-70 -60 M-44 -196 L-96 -80 M-8 -150 L-30 -40', SUN_D, 5) +
    P('M0 -210 L90 -204 L108 -40 L60 -20 L0 -30 Z', MOON) +
    P('M62 -150 A22 22 0 1 0 84 -112 A16 16 0 1 1 62 -150 Z', '#DDE6F5', 2.5) +
    P(hexD(40, -80, 5), '#FFF1C2', 0, ` opacity="${f1(0.6 + 0.4 * s.pulse)}"`) +
    P(hexD(76, -60, 4), '#FFF1C2', 0, ` opacity="${f1(1 - 0.4 * s.pulse)}"`) +
    L('M-108 -40 L-60 -20 L0 -30 L60 -20 L108 -40', GOLD, 5),
  skirt: () =>
    P('M-48 -116 L48 -116 L58 -56 L-58 -56 Z', '#E6E9F5') +
    P('M0 -116 L48 -116 L58 -56 L0 -56 Z', '#B9BFD3', 0) +
    L('M-58 -56 L58 -56 M0 -114 L0 -58', GOLD, 4.5),
  armL: (s) => armL(NPCS.guardian, s),
  // Gậy cao: cán đồng-vàng, đỉnh là vòng tròn ôm đĩa nhật-nguyệt.
  armR: (s) =>
    G(rotAt(s.armR * 0.4, ...SH_R),
      P('M82 -176 L56 -180 L56 -128 L80 -124 Z', '#B9BFD3') +
      G('translate(70 -116)',
        P('M-5 112 L5 112 L5 -176 L-5 -176 Z', '#B88A2A', 4) +
        glow(0, -206, 30 + 6 * s.pulse, '#FFF1C2', 0.35 + 0.3 * s.pulse) +
        `<circle cx="0" cy="-206" r="28" fill="none" stroke="${INK}" stroke-width="${f1(13 * K)}"/>` +
        `<circle cx="0" cy="-206" r="28" fill="none" stroke="${GOLD}" stroke-width="${f1(6.5 * K)}"/>` +
        P('M0 -220 A14 14 0 0 0 0 -192 Z', SUN, 3) + P('M0 -220 A14 14 0 0 1 0 -192 Z', MOON_L, 3) +
        P('M-12 -176 L12 -176 L8 -168 L-8 -168 Z', GOLD, 3)) +
      P('M86 -132 L52 -136 L50 -104 L84 -100 Z', '#B9BFD3')),
  head: (s) =>
    // mũ trụ đá trắng: chụp đầu + má che + mào nửa mặt trời / nửa trăng khuyết
    P('M-46 -250 L-48 -290 L-26 -316 L26 -316 L48 -290 L46 -250 L36 -262 L36 -276 L-36 -276 L-36 -262 Z', '#E6E9F5') +
    P('M0 -316 L26 -316 L48 -290 L46 -250 L36 -262 L36 -276 L0 -276 Z', '#B9BFD3', 0) +
    L('M-48 -290 L-26 -316 L26 -316 L48 -290', GOLD, 4) +
    L('M-36 -276 L36 -276', GOLD, 4) +
    glow(0, -322, 18, '#FFF1C2', 0.3 + 0.3 * s.pulse) +
    P('M0 -342 A20 20 0 0 0 0 -302 Z', SUN, 3.5) + P('M0 -342 A20 20 0 0 1 0 -302 L0 -310 A12 12 0 0 0 0 -334 Z', MOON_L, 3.5) +
    P(hexD(0, -322, 4), '#FFFFFF', 0),
};

// Ốc Vít · robot nhỏ Thành Cổ: đầu là mũ đinh vít (rãnh chữ thập), thân đồng thau, mắt cyan tròn, chìa vặn dây cót sau lưng (quay).
function ocvit(s) {
  const k = 0.95;
  const bob = s.bob * 0.6;
  const BR = '#C98A3A', BR_D = '#8A5222', BR_L = '#E8B070';
  // chìa dây cót: 2 tai nhìn từ trước, độ dày theo góc quay
  const turn = [1, 0.55, 0.15, 0.55][s.i];
  const key =
    L('M30 -96 L74 -96', '#5B6478', 7) +
    P(`M74 -96 L${f1(84)} ${f1(-96 - 26 * turn)} L96 ${f1(-96 - 22 * turn)} L90 -96 L96 ${f1(-96 + 22 * turn)} L84 ${f1(-96 + 26 * turn)} Z`, BR_L, 4);
  const feet =
    P('M-36 -30 L-10 -30 L-8 0 L-42 0 Z', BR_D) + P('M36 -30 L10 -30 L8 0 L42 0 Z', BR_D) +
    L('M-36 -22 L-12 -22 M36 -22 L12 -22', '#5B6478', 3);
  const body =
    P('M-46 -126 L46 -126 L54 -78 L40 -30 L-40 -30 L-54 -78 Z', BR) +
    P('M0 -126 L46 -126 L54 -78 L40 -30 L0 -30 Z', BR_D, 0, ' opacity="0.55"') +
    L('M-38 -118 L-8 -118', '#FFE0B0', 3, ' opacity="0.8"') +
    [[-36, -110], [36, -110], [-30, -42], [30, -42]].map(([x, y]) => P(hexD(x, y, 4), '#5B6478', 2)).join('') +
    // đồng hồ áp suất cyan ở ngực
    glow(0, -78, 16 + 4 * s.pulse, '#2DE2FF', 0.4 + 0.3 * s.pulse) +
    P('M-14 -78 A14 14 0 1 0 14 -78 A14 14 0 1 0 -14 -78 Z', '#0B1030', 3.5) +
    L(`M0 -78 L${f1(8 * Math.cos(-0.6 - s.i * 0.5))} ${f1(-78 + 8 * Math.sin(-0.6 - s.i * 0.5))}`, '#2DE2FF', 3.5);
  const armLs = G(rotAt(s.armL, -46, -112),
    P('M-46 -116 L-72 -100 L-74 -66 L-62 -64 L-60 -92 L-44 -100 Z', '#5B6478', 4) +
    P('M-80 -66 L-60 -68 L-58 -50 L-70 -44 L-82 -52 Z', BR_L, 3.5));
  // tay phải cầm tua vít nhỏ, khi nói giơ lên vẫy
  const armRs = G(rotAt(s.clip === 'talk' ? s.armR * 1.6 : s.joint * 0.5, 46, -112),
    P('M46 -116 L72 -100 L74 -66 L62 -64 L60 -92 L44 -100 Z', '#5B6478', 4) +
    P('M80 -66 L60 -68 L58 -50 L70 -44 L82 -52 Z', BR_L, 3.5) +
    P('M66 -50 L74 -50 L74 -26 L66 -26 Z', '#2DE2FF', 3) + P('M68 -26 L72 -26 L71 -8 L69 -8 Z', '#DDE6F5', 2.5));
  const eye = s.clip === 'talk' ? [1, 0.75, 1.1, 0.85][s.i] : 1;
  const head = G(rotAt(s.head * 1.5, 0, -128),
    P('M-36 -128 L-40 -176 L40 -176 L36 -128 Z', BR) +
    P('M0 -128 L0 -176 L40 -176 L36 -128 Z', BR_D, 0, ' opacity="0.55"') +
    // mắt cyan tròn trong hốc thép
    P('M-20 -152 A20 20 0 1 0 20 -152 A20 20 0 1 0 -20 -152 Z', '#3E4659', 4) +
    glow(0, -152, 16 * eye, '#2DE2FF', 0.75) +
    P(`M${f1(-11 * eye)} -152 A${f1(11 * eye)} ${f1(11 * eye)} 0 1 0 ${f1(11 * eye)} -152 A${f1(11 * eye)} ${f1(11 * eye)} 0 1 0 ${f1(-11 * eye)} -152 Z`, '#2DE2FF', 3) +
    P('M-4 -160 L2 -160 L0 -154 Z', '#FFFFFF', 0) +
    // mũ đinh vít: đĩa dẹt + rãnh chữ thập
    P('M-50 -178 A50 16 0 1 0 50 -178 A50 16 0 1 0 -50 -178 Z', '#8C97AD', 5) +
    P('M-50 -178 A50 16 0 0 0 50 -178 L50 -186 A50 16 0 0 1 -50 -186 Z', '#5B6478', 4) +
    P('M-50 -186 A50 16 0 1 0 50 -186 A50 16 0 1 0 -50 -186 Z', '#DDE6F5', 5) +
    L('M-26 -186 L26 -186', INK, 7) + L('M-10 -194 L10 -178', INK, 7));
  return frameSvg(G(`scale(${k})`, key, feet, G(`translate(0,${f1(bob)})`, armLs, body, armRs, head)), 56 * k);
}

// Gấu Rêu (dạng NPC làng, đã thanh tẩy): robot gấu giữ đèn, nhỏ hơn boss, rêu xanh trên vai/đầu, kính cyan hiền, đèn lồng trên lưng.
function bear(s) {
  const B = { body: '#4A5372', bodyD: '#30374F', head: '#7A849C', headD: '#565F78', headHi: '#C3CBDB', moss: '#3FAF5E', mossD: '#2A7A44', mossHi: '#7FD49A', leg: '#2B3149', foot: '#B4BDCF' };
  const k = 1.0;
  const bob = s.bob * 0.8;
  const lamp = s.clip === 'talk' ? [1, 0.7, 1, 0.8][s.i] : 0.7 + 0.3 * s.pulse;
  const back =
    L('M48 -212 L82 -330', INK, 15) + L('M48 -212 L82 -330', '#8C97AD', 7) +
    glow(86, -350, 34 + 6 * lamp, '#FFD23F', 0.35 + 0.35 * lamp) +
    P('M72 -384 L100 -384 L96 -374 L76 -374 Z', '#5B6478', 3) +
    P(hexD(86, -350, 22), '#FFD23F', 4) +
    P(hexD(86, -350, 12), '#FFF3B0', 0, ` opacity="${f1(0.6 + 0.4 * lamp)}"`) +
    P(hexD(86, -350, 5), '#FFFFFF', 0);
  const legs =
    P('M-70 -76 L-22 -76 L-20 -14 L-72 -14 Z', B.leg) + P('M70 -76 L22 -76 L20 -14 L72 -14 Z', '#1D2236') +
    P('M-80 -20 L-14 -20 L-12 0 L-84 0 Z', B.foot) + P('M80 -20 L14 -20 L12 0 L84 0 Z', '#7B859B');
  const body =
    P('M-92 -226 L92 -226 L102 -128 L82 -66 L-82 -66 L-102 -128 Z', B.body) +
    P('M0 -226 L92 -226 L102 -128 L82 -66 L0 -66 Z', B.bodyD, 0) +
    P('M-44 -176 L44 -176 L40 -92 L-40 -92 Z', '#8C97AD', 4) +
    glow(0, -138, 24 + 5 * s.pulse, '#2DE2FF', 0.4 + 0.3 * s.pulse) +
    P(hexD(0, -138, 16), '#2DE2FF', 3.5) + P(hexD(0, -138, 7), '#FFFFFF', 0) +
    // áo rêu choàng vai
    P('M-102 -228 L-60 -252 L0 -246 L60 -252 L102 -228 L94 -194 L66 -206 L40 -186 L10 -202 L-20 -184 L-50 -204 L-74 -190 L-94 -196 Z', B.moss) +
    P('M10 -246 L60 -252 L102 -228 L94 -194 L66 -206 L40 -186 L10 -202 Z', B.mossD, 0, ' opacity="0.8"') +
    L('M-80 -232 L-40 -244', B.mossHi, 4);
  const arm = (sx, rot, fill) =>
    G(rotAt(rot, sx * 92, -212),
      P(`M${sx * 88} -222 L${sx * 128} -204 L${sx * 132} -116 L${sx * 100} -106 L${sx * 92} -160 Z`, fill) +
      P(`M${sx * 98} -120 L${sx * 136} -124 L${sx * 138} -96 L${sx * 126} -86 L${sx * 112} -96 L${sx * 98} -90 Z`, '#B4BDCF', 4));
  const mouthOpen = s.clip === 'talk' ? [1, 0.5, 1, 0][s.i] : 0;
  const head = G(rotAt(s.head, 0, -236),
    // tai
    P('M-74 -326 A18 18 0 1 0 -38 -326 A18 18 0 1 0 -74 -326 Z', B.head) + P('M-62 -326 A6 6 0 1 0 -50 -326 A6 6 0 1 0 -62 -326 Z', '#2DE2FF', 2) +
    P('M38 -326 A18 18 0 1 0 74 -326 A18 18 0 1 0 38 -326 Z', B.headD) + P('M50 -326 A6 6 0 1 0 62 -326 A6 6 0 1 0 50 -326 Z', '#2DE2FF', 2) +
    P('M-58 -318 L58 -318 L70 -276 L52 -236 L-52 -236 L-70 -276 Z', B.head) +
    P('M0 -318 L58 -318 L70 -276 L52 -236 L0 -236 Z', B.headD, 0) +
    // mũ rêu
    P('M-60 -316 L-40 -334 L0 -340 L40 -334 L60 -316 L44 -306 L20 -314 L-6 -304 L-30 -314 L-50 -304 Z', B.moss, 4) +
    // kính cyan + mắt cong hiền
    P('M-50 -296 L50 -296 L46 -274 L-46 -274 Z', '#0B1030', 4) +
    glow(0, -285, 18, '#2DE2FF', 0.5) +
    L('M-34 -282 L-26 -290 L-16 -282 M16 -282 L26 -290 L34 -282', '#2DE2FF', 5) +
    // mõm
    P('M-26 -272 L26 -272 L22 -242 L-22 -242 Z', B.headHi, 4) +
    P('M-8 -270 L8 -270 L0 -262 Z', INK, 0) +
    (mouthOpen ? P(`M-12 -254 L12 -254 L8 ${f1(-254 + 8 * mouthOpen)} L-8 ${f1(-254 + 8 * mouthOpen)} Z`, '#3A1E2A', 2.5) : L('M-12 -252 L0 -248 L12 -252', INK, 4)));
  return frameSvg(G(`scale(${k})`, legs, G(`translate(0,${f1(bob)})`, back, arm(-1, s.armL, B.body), body, arm(1, s.clip === 'talk' ? s.armR * 1.6 : 0, B.bodyD), head)), 84);
}

// Hiệp Sĩ Máy (dạng NPC làng, đã thanh tẩy — US-M4GEAR-19, PD-455): robot hiệp sĩ giáp ĐỒNG #D08A4E, khe mắt CYAN,
// hai tay đặt trên chuôi kiếm CẮM ĐẤT trước mặt, áo choàng xanh thép, vai giáp nhọn. Ngầu kiểu mecha, không dễ thương.
function knight(s) {
  const B = { br: '#D08A4E', brD: '#8A5426', brHi: '#F0B27A', steel: '#5B6478', steelD: '#3E4656', steelHi: '#B4BDCF', cape: '#232A45', capeD: '#161B30', cyan: '#2DE2FF' };
  const k = 1.08;
  const bob = s.bob * 0.6;
  const eye = s.clip === 'talk' ? [1, 0.75, 1, 0.85][s.i] : 0.65 + 0.35 * s.pulse;
  const sway = [0, 3, 6, 3][s.i];
  // Áo choàng phía sau (lay nhẹ theo khung).
  const cape =
    P(`M-84 -236 L84 -236 L${110 + sway} -30 L${60 + sway} -14 L0 -26 L${-60 - sway} -14 L${-110 - sway} -30 Z`, B.cape) +
    P(`M0 -236 L84 -236 L${110 + sway} -30 L${60 + sway} -14 L0 -26 Z`, B.capeD, 0, ' opacity="0.8"');
  // Chân giáp + ủng đồng.
  const legs =
    P('M-62 -92 L-18 -92 L-20 -22 L-60 -22 Z', B.steel) + P('M62 -92 L18 -92 L20 -22 L60 -22 Z', B.steelD) +
    P('M-58 -78 L-22 -78 L-24 -54 L-56 -54 Z', B.br, 4) + P('M58 -78 L22 -78 L24 -54 L56 -54 Z', B.brD, 4) +
    P('M-72 -26 L-12 -26 L-10 0 L-78 0 Z', B.br) + P('M72 -26 L12 -26 L10 0 L78 0 Z', B.brD);
  // Thân: giáp ngực đồng, bánh răng ngực + lõi cyan, đai thắt lưng.
  const gear = (cx, cy, r) =>
    'M' + Array.from({ length: 16 }, (_, j) => {
      const a = (j * Math.PI) / 8;
      const rr = j % 2 ? r : r * 1.28;
      return `${f1(cx + rr * Math.cos(a))} ${f1(cy + rr * Math.sin(a))}`;
    }).join(' L') + ' Z';
  const body =
    P('M-88 -232 L88 -232 L96 -150 L70 -90 L-70 -90 L-96 -150 Z', B.br) +
    P('M0 -232 L88 -232 L96 -150 L70 -90 L0 -90 Z', B.brD, 0, ' opacity="0.55"') +
    L('M-70 -214 L-20 -222', B.brHi, 5) +
    P(gear(0, -168, 26), B.brD, 4) +
    glow(0, -168, 24 + 6 * eye, B.cyan, 0.35 + 0.35 * eye) +
    P(hexD(0, -168, 14), B.cyan, 3.5) + P(hexD(0, -168, 6), '#FFFFFF', 0) +
    P('M-74 -104 L74 -104 L70 -84 L-70 -84 Z', B.steelD, 4) + P('M-12 -106 L12 -106 L12 -82 L-12 -82 Z', B.br, 3);
  // Vai giáp nhọn (đồng, viền sáng).
  const pauldron = (sx) =>
    P(`M${sx * 70} -250 L${sx * 128} -262 L${sx * 136} -216 L${sx * 118} -188 L${sx * 72} -196 Z`, sx < 0 ? B.br : B.brD) +
    P(`M${sx * 100} -258 L${sx * 112} -286 L${sx * 120} -260 Z`, B.brHi, 4) +
    L(`M${sx * 80} -244 L${sx * 124} -252`, B.brHi, 4, ' opacity="0.7"');
  // Kiếm cắm đất giữa hai chân phía trước: lưỡi thép, chắn tay đồng, chuôi + đá cyan; vết nứt đất ở mũi kiếm.
  const sword =
    L('M-18 4 L-34 12 M18 4 L32 14 M0 6 L4 18', INK, 4, ' opacity="0.6"') +
    P('M-10 -150 L10 -150 L8 -10 L0 4 L-8 -10 Z', B.steelHi) + P('M0 -150 L10 -150 L8 -10 L0 4 Z', B.steel, 0) +
    L('M0 -146 L0 -20', '#FFFFFF', 3, ' opacity="0.6"') +
    P('M-46 -164 L46 -164 L40 -148 L-40 -148 Z', B.br) +
    P('M-7 -200 L7 -200 L7 -164 L-7 -164 Z', B.steelD, 4) +
    glow(0, -208, 14, B.cyan, 0.3 + 0.4 * eye) + P(hexD(0, -208, 10), B.cyan, 3.5);
  // Tay: hai găng đồng úp lên chuôi kiếm (talk: tay trái giơ lên ra hiệu).
  const armL = s.clip === 'talk'
    ? G(rotAt(-40 + s.armR, -84, -214), P('M-100 -220 L-68 -220 L-66 -150 L-98 -146 Z', B.steel) + P('M-108 -152 L-58 -152 L-60 -116 L-104 -112 Z', B.br))
    : P('M-100 -218 L-70 -218 L-36 -196 L-46 -176 Z', B.steel) + P('M-46 -210 L-6 -212 L-4 -186 L-44 -182 Z', B.br);
  const armR = P('M100 -218 L70 -218 L36 -196 L46 -176 Z', B.steelD) + P('M46 -210 L6 -212 L4 -186 L44 -182 Z', B.brD);
  // Đầu: mũ giáp mào sừng, khe mắt cyan ngang (đã thanh tẩy — không đỏ).
  const head = G(rotAt(s.head, 0, -240),
    P('M-50 -332 L50 -332 L62 -290 L50 -244 L-50 -244 L-62 -290 Z', B.br) +
    P('M0 -332 L50 -332 L62 -290 L50 -244 L0 -244 Z', B.brD, 0, ' opacity="0.55"') +
    P('M-10 -330 L0 -372 L10 -330 Z', B.brHi, 4) +
    P('M-52 -318 L-84 -350 L-60 -304 Z', B.br, 4) + P('M52 -318 L84 -350 L60 -304 Z', B.brD, 4) +
    P('M-46 -300 L46 -300 L42 -278 L-42 -278 Z', '#0B1030', 4) +
    glow(0, -289, 22, B.cyan, 0.3 + 0.45 * eye) +
    L('M-34 -289 L34 -289', B.cyan, 6) + L('M-20 -289 L20 -289', '#FFFFFF', 2.5, ` opacity="${f1(0.5 + 0.5 * eye)}"`) +
    L('M-30 -262 L-10 -262 M10 -262 L30 -262 M-30 -254 L30 -254', INK, 3, ' opacity="0.7"'));
  return frameSvg(G(`scale(${k})`, cape, legs, G(`translate(0,${f1(bob)})`, body, pauldron(-1), pauldron(1)), sword, G(`translate(0,${f1(bob)})`, armL, armR, head)), 70);
}

// ───────────────────────── Xuất ─────────────────────────
const IDS = ['bao', 'thiet', 'hai', 'lan', 'bin', 'da', 'say', 'mien', 'ocvit', 'guardian', 'bear', 'knight'];
const CUSTOM = { bin, ocvit, bear, knight };
for (const id of IDS) {
  const atlas = `npc_${id}`;
  const draw = CUSTOM[id] ?? ((s) => human(NPCS[id], s));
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
