// Rig Pháp sư dùng chung cho mage_m (nam) và mage_f (nữ): bộ phận có tham số → khung SVG 128×128.
// Theo mẫu guardian_rig.mjs: biến thể chỉ đổi đầu/tóc/thân (defs ghi đè theo id), độ rộng vai, xương bím; cùng clip,
// số khung, fps, sự kiện (Design/_kit/DECISIONS.md — nam/nữ chung rig, nữ thân hẹp ~6%, bím trễ 1 khung).
//
// Nguồn thiết kế:
//  - Design/02-nhan-vat/3-phap-su/nam/mage-male.dc.html, nu/mage-female.dc.html — phương án A "Pháp sư Tinh Tú" (ĐÃ CHỐT):
//    hướng ngang = chính "Dải khung · phương án A" (trích bằng mage_side_extract.mjs → <atlas>.side.json, bộ phận mmA-/mfA-);
//    mặt trước/lưng = vẽ lại theo hình 3 hướng của phương án A (bộ phận mg-*, đơn vị bảng × 0,6 = đơn vị dải khung).
//  - Design/02-nhan-vat/3-phap-su/mage-skills.dc.html — Cầu Sáng (gõ gậy phóng cầu vàng), Tia Lửa (đẩy gậy, đốm lửa cam lõi vàng).
//  - Design/10-hoat-anh-hieu-ung/animation-sheet.dc.html — số khung chuẩn, block (khiên lục giác lóe vàng), quyền trượng.
//  - Design/07-trang-bi/1-vu-khi/weapons.dc.html — gậy/đũa 1 tay + khiên; quyền trượng 2 tay, không khiên.
//  - Design/_kit/DECISIONS.md — khiên Pháp sư thân #6A3DE8 / mặt tối #4E2BB8, neon + lõi #FFD23F; khiên tay gần, vũ khí tay xa;
//    quyền trượng cầm ngang thân, đầu trượng bên phải; mảnh hiệu ứng nghề = hình thoi.
// Đơn vị: gốc = giữa hai chân trên mặt đất, y âm hướng lên; thu nhỏ SCALE khi xuất.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hdOutline, hdShadeDefs } from './hero_hd.mjs'; // lớp hoàn thiện Full HD (K-251227-153)
/** Màu giáp/vải được đổ bóng mềm (neon, da, mực giữ phẳng) — K-251227-153. */
const HD_M = ['#4E2BB8', '#6A3DE8', '#2E1A7A', '#3A22A0', '#8566F2', '#B58AE8', '#5B6478', '#8C97AD', '#232A45', '#3A2160', '#2A1747'];

const HERE = dirname(fileURLToPath(import.meta.url));
const ART = resolve(HERE, '..');

/** Thiết kế cao ~160 đơn vị (kể cả chóp mũ trùm) → ~90 px trong khung 128 (ngang Hộ vệ). */
const SCALE = 0.56;
const ANCHOR = { x: 64, y: 112 };
const INK = '#14122B';
const GOLD = '#FFD23F';
const RAD = Math.PI / 180;

export const CLIPS = {
  // Gậy/đũa phép 1 tay + khiên.
  idle: { fps: 12, loop: true, facings: ['down', 'side', 'up'], frames: 4 },
  run: { fps: 12, loop: true, facings: ['down', 'side', 'up'], frames: 8, events: { 0: 'step', 4: 'step' } },
  attack_wand: { fps: 14, loop: false, facings: ['down', 'side', 'up'], frames: 6, events: { 3: 'release' } },
  skill_cast: { fps: 12, loop: false, facings: ['down', 'side', 'up'], frames: 8, events: { 4: 'release' } },
  block: { fps: 16, loop: false, facings: ['down', 'side', 'up'], frames: 4, events: { 2: 'block' } },
  // Quyền trượng 2 tay (không khiên): game đổi sang bộ clip *_scepter.
  idle_scepter: { fps: 12, loop: true, facings: ['down', 'side', 'up'], frames: 4 },
  run_scepter: { fps: 12, loop: true, facings: ['down', 'side', 'up'], frames: 8, events: { 0: 'step', 4: 'step' } },
  attack_scepter: { fps: 12, loop: false, facings: ['down', 'side', 'up'], frames: 8, events: { 4: 'release' } },
  // Tung chiêu Quyền trượng (K-251227-180): giơ trượng 2 tay qua đầu, đầu trượng vẽ vòng phép (k1–3), phóng chỉ số 4.
  skill_scepter: { fps: 12, loop: false, facings: ['down', 'side', 'up'], frames: 8, events: { 4: 'release' } },
  // Chung.
  hurt: { fps: 12, loop: false, facings: ['down', 'side', 'up'], frames: 2 },
  rescued: { fps: 12, loop: false, facings: ['down'], frames: 6 },
  levelup: { fps: 12, loop: false, facings: ['down'], frames: 8 },
};

/** Biến thể đang dựng. */
let V;
let SIDE;
let PFX; // tiền tố bộ phận dải khung: mmA | mfA
let DEFS;

// ───────────────────────── Bộ phận mặt trước / lưng (mg-*) ─────────────────────────
// Chép từ hình 3 hướng phương án A (đơn vị bảng), bọc scale(0.6) để về đơn vị dải khung. Mỗi dòng 1 định nghĩa.
const S6 = (tx, ty, inner) => `<g transform="scale(0.6) translate(${tx},${ty})">${inner}</g>`;
const SW = `stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"`;
export const BASE_DEFS = `
<radialGradient id="mg-glow"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.35" stop-color="${GOLD}" stop-opacity="0.85"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></radialGradient>
<radialGradient id="mg-fire"><stop offset="0" stop-color="#FFF6C8"/><stop offset="0.3" stop-color="${GOLD}" stop-opacity="0.95"/><stop offset="0.6" stop-color="#FF7A1A" stop-opacity="0.75"/><stop offset="1" stop-color="#FF7A1A" stop-opacity="0"/></radialGradient>
<radialGradient id="mg-bubble"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="0.7" stop-color="#B266FF" stop-opacity="0.14"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0.4"/></radialGradient>
<linearGradient id="mg-col" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${GOLD}" stop-opacity="0"/><stop offset="0.3" stop-color="${GOLD}" stop-opacity="0.75"/><stop offset="0.5" stop-color="#FFF6C8" stop-opacity="0.95"/><stop offset="0.7" stop-color="${GOLD}" stop-opacity="0.75"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></linearGradient>
<linearGradient id="mg-fadeup" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.55" stop-color="#FFFFFF"/><stop offset="1" stop-color="#000000"/></linearGradient>
<mask id="mg-colmask" maskUnits="userSpaceOnUse" x="-60" y="-210" width="120" height="220"><rect x="-60" y="-210" width="120" height="220" fill="url(#mg-fadeup)"/></mask>
<filter id="mg-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5"/></filter>
<filter id="mg-shadowblur" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="1.2"/></filter>
${hdOutline('mg-outline', INK)}
<filter id="mg-rim" x="-25%" y="-25%" width="150%" height="150%"><feComponentTransfer in="SourceAlpha" result="a"><feFuncA type="linear" slope="5" intercept="-3"/></feComponentTransfer><feMorphology in="a" operator="dilate" radius="2.8" result="d"/><feFlood flood-color="#FF4D2E"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<g id="mg-capeF">${S6(0, 84, `<path d="M-48 -172 L48 -172 L76 -26 L44 -12 L22 -30 L0 -8 L-22 -30 L-44 -12 L-76 -26 Z" fill="#2E1A7A" ${SW}/><path d="M-70 -30 L-44 -16 L-22 -34 L0 -12 L22 -34 L44 -16 L70 -30" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linejoin="round"/><path d="M-56 -60 L-50 -50 L-56 -40 L-62 -50 Z" fill="${GOLD}" opacity="0.85"/>`)}</g>
<g id="mg-torsoF">${S6(0, 84, `<g ${SW}><path d="M-48 -172 L48 -172 L32 -112 L24 -80 L-24 -80 L-32 -112 Z" fill="#6A3DE8"/><path d="M2 -172 L48 -172 L32 -112 L24 -80 L2 -80 Z" fill="#4E2BB8" stroke="none"/><path d="M-48 -172 L48 -172 L32 -112 L24 -80 L-24 -80 L-32 -112 Z" fill="none"/><path d="M-32 -164 L32 -164 L22 -124 L-22 -124 Z" fill="#8566F2" stroke-width="3"/><path d="M-14 -112 L-10 -86 M14 -112 L10 -86" stroke-width="2"/><path d="M-26 -96 L26 -96 L25 -82 L-25 -82 Z" fill="#232A45" stroke-width="3"/><path d="M0 -98 L7 -89 L0 -80 L-7 -89 Z" fill="${GOLD}" stroke-width="2.5"/></g><path d="M-30 -118 L-22 -86 M30 -118 L22 -86" stroke="${GOLD}" stroke-width="2.5"/>`)}</g>
<g id="mg-coreF">${S6(0, 0, `<path d="M0 -14 L12 -7 L12 7 L0 14 L-12 7 L-12 -7 Z" fill="${GOLD}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M0 -8 L7 -4 L7 4 L0 8 L-7 4 L-7 -4 Z" fill="#FFF6C8"/>`)}</g>
<g id="mg-padF">${S6(0, 0, `<g ${SW}><path d="M-18 -26 L16 -34 L24 -2 L-10 6 Z" fill="#8C97AD"/><path d="M-18 -26 L16 -34 L17 -26 L-16 -18 Z" fill="#DDE6F5" stroke-width="2"/></g>`)}</g>
<g id="mg-padB">${S6(0, 0, `<g ${SW}><path d="M-18 -26 L16 -34 L24 -2 L-10 6 Z" fill="#8C97AD"/><path d="M-10 6 L24 -2 L22 -8 L-11 0 Z" fill="#5B6478" stroke="none"/></g>`)}</g>
<g id="mg-thighF">${S6(0, 0, `<g ${SW}><path d="M-11 0 L11 0 L10 44 L-10 44 Z" fill="#232A45"/><path d="M-12 20 L12 20 L11 34 L-11 34 Z" fill="#8C97AD" stroke-width="3"/></g>`)}</g>
<g id="mg-bootF-l">${S6(0, 0, `<g ${SW}><path d="M-9 -40 L21 -40 L25 0 L-25 0 L-19 -18 Z" fill="#6A3DE8"/><path d="M-11 -40 L23 -40 L22 -30 L-12 -30 Z" fill="#8C97AD" stroke-width="3"/></g><path d="M-22 -8 L23 -8" stroke="${GOLD}" stroke-width="3"/>`)}</g>
<g id="mg-bootF-r">${S6(0, 0, `<g ${SW}><path d="M-19 -40 L11 -40 L21 -18 L27 0 L-23 0 Z" fill="#6A3DE8"/><path d="M-3 -40 L11 -40 L21 -18 L27 0 L1 0 Z" fill="#4E2BB8" stroke="none"/><path d="M-19 -40 L11 -40 L21 -18 L27 0 L-23 0 Z" fill="none"/><path d="M-21 -40 L13 -40 L14 -30 L-20 -30 Z" fill="#8C97AD" stroke-width="3"/></g><path d="M-21 -8 L25 -8" stroke="${GOLD}" stroke-width="3"/>`)}</g>
<g id="mg-bootB-l">${S6(0, 0, `<g ${SW}><path d="M-9 -40 L21 -40 L25 0 L-25 0 L-19 -18 Z" fill="#4E2BB8"/><path d="M-11 -40 L23 -40 L22 -30 L-12 -30 Z" fill="#5B6478" stroke-width="3"/></g>`)}</g>
<g id="mg-bootB-r">${S6(0, 0, `<g ${SW}><path d="M-19 -40 L11 -40 L21 -18 L27 0 L-23 0 Z" fill="#4E2BB8"/><path d="M-21 -40 L13 -40 L14 -30 L-20 -30 Z" fill="#5B6478" stroke-width="3"/></g>`)}</g>
<g id="mg-headF">${S6(0, 176, `<g stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"><path d="M-44 -192 L-38 -238 L-6 -264 L30 -246 L44 -206 L36 -176 L-36 -176 Z" fill="#6A3DE8"/><path d="M-6 -264 L30 -246 L44 -206 L36 -176 L6 -176 L12 -232 Z" fill="#4E2BB8" stroke="none"/><path d="M-44 -192 L-38 -238 L-6 -264 L30 -246 L44 -206 L36 -176 L-36 -176 Z" fill="none"/><path d="M-28 -216 L28 -216 L24 -186 L0 -174 L-24 -186 Z" fill="#F1C6A0"/><path d="M0 -216 L28 -216 L24 -186 L0 -174 Z" fill="#D9A47C" stroke="none"/><path d="M-30 -212 L-22 -228 L-8 -222 L2 -232 L14 -224 L28 -228 L30 -212 L22 -216 L12 -210 L2 -218 L-8 -210 L-18 -216 Z" fill="#2A1747" stroke-width="3"/></g><path d="M-38 -234 L-6 -258 L26 -243" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linejoin="round"/><path d="M-40 -200 L-34 -180" stroke="${GOLD}" stroke-width="3"/><path d="M-20 -201 L-6 -198 L-8 -192 L-20 -195 Z M20 -201 L6 -198 L8 -192 L20 -195 Z" fill="${INK}"/><path d="M-13 -198 L-10 -197 L-11 -195 Z M13 -198 L10 -197 L11 -195 Z" fill="#FFFFFF"/><path d="M-23 -207 L-6 -202 M23 -207 L6 -202" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M-22 -188 L-14 -186 M22 -188 L14 -186" stroke="${GOLD}" stroke-width="2.5" stroke-linecap="round"/><path d="M-7 -183 Q2 -180 10 -187" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`)}</g>
<g id="mg-headB">${S6(0, 176, `<g stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"><path d="M-44 -192 L-38 -238 L-6 -264 L30 -246 L44 -206 L36 -176 L-36 -176 Z" fill="#6A3DE8"/><path d="M-6 -264 L30 -246 L44 -206 L36 -176 L-2 -176 Z" fill="#4E2BB8" stroke="none"/><path d="M-44 -192 L-38 -238 L-6 -264 L30 -246 L44 -206 L36 -176 L-36 -176 Z" fill="none"/><path d="M-6 -262 L-6 -180" stroke-width="2"/></g><path d="M-36 -232 L-8 -254" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>`)}</g>
<g id="mg-torsoB">${S6(0, 84, `<g ${SW}><path d="M-50 -176 L50 -176 L76 -26 L44 -12 L22 -30 L0 -8 L-22 -30 L-44 -12 L-76 -26 Z" fill="#3A22A0"/><path d="M0 -176 L50 -176 L76 -26 L44 -12 L22 -30 L0 -8 Z" fill="#2E1A7A" stroke="none"/><path d="M-50 -176 L50 -176 L76 -26 L44 -12 L22 -30 L0 -8 L-22 -30 L-44 -12 L-76 -26 Z" fill="none"/></g><path d="M0 -150 L0 -40 M-24 -150 L-38 -50 M24 -150 L38 -50" stroke="${GOLD}" stroke-width="3" opacity="0.8"/><path d="M0 -136 L16 -127 L16 -109 L0 -100 L-16 -109 L-16 -127 Z" fill="none" stroke="${GOLD}" stroke-width="3.5"/><path d="M-70 -30 L-44 -16 L-22 -34 L0 -12 L22 -34 L44 -16 L70 -30" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linejoin="round"/>`)}</g>
<g id="mg-shieldF" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M0 -22 L14 -12 L14 12 L0 22 L-14 12 L-14 -12 Z" fill="#6A3DE8"/><path d="M0 -22 L14 -12 L14 12 L0 22 Z" fill="#4E2BB8" stroke="none"/><path d="M0 -22 L14 -12 L14 12 L0 22 L-14 12 L-14 -12 Z" fill="none"/><path d="M0 -14 L8.5 -8 L8.5 8 L0 14 L-8.5 8 L-8.5 -8 Z" fill="none" stroke="${GOLD}" stroke-width="2.5"/><path d="M0 -6 L4 0 L0 6 L-4 0 Z" fill="${GOLD}" stroke-width="1.5"/><path d="M-10 -12 L-2 -17.5" stroke="#DDE6F5" stroke-width="2" stroke-linecap="round"/></g>
<g id="mg-shieldB" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M0 -22 L14 -12 L14 12 L0 22 L-14 12 L-14 -12 Z" fill="#4E2BB8"/><path d="M-14 -12 L0 -22 L14 -12 L13 -8.5 L0 -17.5 L-13 -8.5 Z" fill="#5B6478" stroke-width="2"/><path d="M-4 -10 L4 -10 L4 10 L-4 10 Z" fill="#5B6478" stroke-width="2.5"/><path d="M-10 15 L0 20 L10 15" fill="none" stroke="${GOLD}" stroke-width="2"/></g>
`;

// ───────────────────────── Tiện ích ─────────────────────────
const f1 = (n) => +(+n).toFixed(2);
const P = (id) => `${PFX}-${id}`;
const useAt = (id, x, y, r = 0, s = 1) =>
  `<use href="#${id}" transform="translate(${f1(x)},${f1(y)})${r ? ` rotate(${f1(r)})` : ''}${s !== 1 ? ` scale(${f1(s)})` : ''}"/>`;
const rotTo = (dx, dy) => (Math.atan2(-dx, dy) * 180) / Math.PI;
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const rot = ([x, y], deg) => [x * Math.cos(deg * RAD) - y * Math.sin(deg * RAD), x * Math.sin(deg * RAD) + y * Math.cos(deg * RAD)];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];

/** IK hai đoạn: vai S → khuỷu → tay T. bend = +1/-1 chọn phía khuỷu. */
function ik(S, T, L1, L2, bend) {
  let d = dist(S, T);
  const dx = (T[0] - S[0]) / (d || 1), dy = (T[1] - S[1]) / (d || 1);
  d = Math.min(Math.max(d, Math.abs(L1 - L2) + 0.01), L1 + L2 - 0.01);
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  return [S[0] + a * dx - bend * h * dy, S[1] + a * dy + bend * h * dx];
}
/** Tay trên (uarm) dài từ vai tới khuỷu, tay dưới (farm, gồm găng) từ khuỷu tới tâm bàn tay. */
const ARM_L1 = 19.6, ARM_L2 = 16;

// ── Hiệu ứng nhỏ dùng chung (đơn vị rig) ──
const glow = (x, y, r, op = 1, kind = 'glow') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="url(#mg-${kind})" opacity="${f1(op)}"/>`;
const ringDash = (x, y, rx, ry, a, c = GOLD, w = 2) =>
  `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="6 4" transform="rotate(${f1(a)} ${f1(x)} ${f1(y)})"/>`;
/** 3 vạch sáng xoay quanh tâm (nạp năng lượng). */
const sparks3 = (x, y, r, a, c = GOLD) =>
  `<g transform="translate(${f1(x)},${f1(y)}) rotate(${f1(a)})" stroke="${c}" stroke-width="2.5" stroke-linecap="round"><path d="M0 ${f1(-r)} L0 ${f1(-r - 5)}"/><path d="M${f1(r * 0.87)} ${f1(r * 0.5)} L${f1((r + 5) * 0.87)} ${f1((r + 5) * 0.5)}"/><path d="M${f1(-r * 0.87)} ${f1(r * 0.5)} L${f1(-(r + 5) * 0.87)} ${f1((r + 5) * 0.5)}"/></g>`;
/** Chớp sao 4 cánh trắng viền mực. */
const star4 = (x, y, s = 1, fill = '#FFFFFF') =>
  `<path d="M${f1(x)} ${f1(y - 10 * s)} L${f1(x + 3 * s)} ${f1(y - 3 * s)} L${f1(x + 10 * s)} ${f1(y)} L${f1(x + 3 * s)} ${f1(y + 3 * s)} L${f1(x)} ${f1(y + 10 * s)} L${f1(x - 3 * s)} ${f1(y + 3 * s)} L${f1(x - 10 * s)} ${f1(y)} L${f1(x - 3 * s)} ${f1(y - 3 * s)} Z" fill="${fill}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
/** Quả Cầu Sáng (vàng, lõi trắng). */
const orb = (x, y, s = 1) =>
  `<g>${glow(x, y, 13 * s)}<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(7 * s)}" fill="${GOLD}" stroke="${INK}" stroke-width="2"/><circle cx="${f1(x - 1.5 * s)}" cy="${f1(y - 1.5 * s)}" r="${f1(2.5 * s)}" fill="#FFFFFF"/></g>`;
/** Đốm lửa tròn cam lõi vàng (Tia Lửa). */
const fireOrb = (x, y, s = 1) =>
  `<g>${glow(x, y, 14 * s, 1, 'fire')}<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(7 * s)}" fill="#FF7A1A" stroke="${INK}" stroke-width="2"/><circle cx="${f1(x + 1 * s)}" cy="${f1(y - 1 * s)}" r="${f1(4 * s)}" fill="${GOLD}"/><circle cx="${f1(x + 1.5 * s)}" cy="${f1(y - 2 * s)}" r="${f1(1.6 * s)}" fill="#FFF6C8"/></g>`;
/** Tia sáng tỏa (chớp phóng). */
function rays(x, y, r0, r1, n, a0, c = '#FFF6C8', w = 2.5) {
  const d = [];
  for (let i = 0; i < n; i++) {
    const a = (a0 + (360 / n) * i) * RAD;
    d.push(`M${f1(x + Math.cos(a) * r0)} ${f1(y + Math.sin(a) * r0)} L${f1(x + Math.cos(a) * r1)} ${f1(y + Math.sin(a) * r1)}`);
  }
  return `<path d="${d.join(' ')}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
}
/** Mảnh thoi tím (mảnh hiệu ứng nghề Pháp sư). */
const shard = (x, y, s = 1, c = '#B266FF') =>
  `<path d="M${f1(x)} ${f1(y - 5 * s)} L${f1(x + 3 * s)} ${f1(y)} L${f1(x)} ${f1(y + 5 * s)} L${f1(x - 3 * s)} ${f1(y)} Z" fill="${c}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`;
const sparkle = (x, y, s = 1, c = GOLD) => `<path d="M${f1(x)} ${f1(y - 5 * s)} L${f1(x + 1.6 * s)} ${f1(y)} L${f1(x)} ${f1(y + 5 * s)} L${f1(x - 1.6 * s)} ${f1(y)} Z" fill="${c}"/>`;

/** Lóe khiên khi đỡ: lục giác vàng + sao trắng + mảnh thoi tím bật ra (bảng Hoạt ảnh, clip block, cột Pháp sư). */
function blockFlash(x, y, s = 1) {
  const h = [0, 1, 2, 3, 4, 5].map((i) => {
    const a = (Math.PI / 3) * i + Math.PI / 6;
    return `${f1(x + 15 * s * Math.cos(a))} ${f1(y + 15 * s * Math.sin(a))}`;
  });
  return `<g>${glow(x, y, 20 * s, 0.8)}<path d="M${h.join(' L')} Z" fill="#FFFFFF" fill-opacity="0.35" stroke="${GOLD}" stroke-width="3.5" stroke-linejoin="round"/>${star4(x, y, s)}${shard(x + 22 * s, y - 10 * s, 1.1)}${shard(x + 19 * s, y + 14 * s, 0.9)}${shard(x + 4 * s, y - 24 * s, 0.8)}</g>`;
}
const hurtFx = (x, y) =>
  `<g><path d="M${x} ${y - 10} L${x + 4.1} ${y + 0.3} L${x + 15.2} ${y + 1.1} L${x + 6.7} ${y + 8.2} L${x + 9.4} ${y + 18.9} L${x} ${y + 13} L${x - 9.4} ${y + 18.9} L${x - 6.7} ${y + 8.2} L${x - 15.2} ${y + 1.1} L${x - 4.1} ${y + 0.3} Z" fill="#FFFFFF" stroke="${GOLD}" stroke-width="2.5" stroke-linejoin="round"/>${shard(x - 54, y + 6, 1)}${shard(x - 46, y + 22, 0.8)}</g>`;
const dust = (x) => `<g fill="#B266FF" opacity="0.7"><circle cx="${x}" cy="-2" r="3"/><circle cx="${x + (x < 0 ? -8 : 8)}" cy="-5" r="2"/><circle cx="${x + (x < 0 ? 7 : -7)}" cy="-4" r="2"/></g>`;

/** Khung SVG: bóng đổ, fxBack, thân (viền ngoài), fxFront. body = mảng đoạn {svg, fx?} — đoạn fx không bị viền. */
function frameSvg({ segs, fxBack = '', fxFront = '', shadow = 1, lift = 0, rim = false, opacity = 1 }) {
  const sh = `<ellipse cx="0" cy="0" rx="${f1(28 * shadow)}" ry="${f1(5 * shadow)}" fill="#000" opacity="${f1(0.3 * Math.min(1, shadow + 0.2))}" filter="url(#mg-shadowblur)"/>`;
  const filt = rim ? 'mg-rim' : 'mg-outline';
  // Gộp đoạn liền nhau cùng loại; đoạn thân bọc filter viền, đoạn fx (quầng sáng, chớp) vẽ thẳng.
  const out = [];
  for (const s of segs) {
    if (!s.svg) continue;
    const last = out[out.length - 1];
    if (last && last.fx === !!s.fx) last.svg += s.svg;
    else out.push({ fx: !!s.fx, svg: s.svg });
  }
  const body = out.map((s) => (s.fx ? s.svg : `<g filter="url(#${filt})">${s.svg}</g>`)).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128"><defs>${hdShadeDefs(DEFS, HD_M, 'hdm')}</defs><g transform="translate(${ANCHOR.x},${ANCHOR.y}) scale(${SCALE})">${sh}${fxBack}<g transform="translate(0,${f1(lift)})"${opacity !== 1 ? ` opacity="${opacity}"` : ''}>${body}</g>${fxFront}</g></svg>\n`;
}

// ───────────────────────── Hướng ngang (side) ─────────────────────────
// Lớp side.json: ["use", id, x, y, r, s] | ["glow", loại, x, y, r, op] | ["raw", svg]. Thêm trong rig: ["fx", svg].
const FX_USES = new Set(['orbball']);
function sideSegs(layers) {
  return layers.map((l) => {
    if (l[0] === 'use') return { svg: useAt(P(l[1]), l[2], l[3], l[4], l[5]), fx: FX_USES.has(l[1]) };
    if (l[0] === 'glow') return { svg: glow(l[2], l[3], l[4], l[5], l[6] ?? 'glow'), fx: true };
    return { svg: l[1], fx: true }; // raw / fx
  });
}
const sideFrame = (f) => frameSvg({ segs: sideSegs(f.layers), fxBack: f.fxBack, fxFront: f.fxFront, shadow: f.shadow ?? 1, lift: f.lift ?? 0, rim: f.rim });
const cloneF = (f) => ({ ...f, layers: f.layers.map((l) => [...l]) });
const getL = (layers, id) => layers.find((l) => l[0] === 'use' && l[1] === id);
const isLeg = (l) => l[0] === 'use' && /^(thigh|shin)-/.test(l[1]);
/** Tâm bàn tay = đầu tay dưới (farm). */
const handOf = (farm) => add([farm[2], farm[3]], rot([0, ARM_L2], farm[4]));
/** Đầu gậy (viên kim cương) trong hệ khung. */
const staffHead = (st) => add([st[2], st[3]], rot([0, -56 * (st[5] ?? 1)], st[4]));
/** Tâm cầu vương miện quyền trượng. */
const scepterHead = (sc) => add([sc[2], sc[3]], rot([29.5, 0], sc[4]));

/** Giải IK tay k (n|f) tới T; cập nhật uarm/farm (khuỷu: bend). */
function solveArm(layers, k, T, bend) {
  const ua = getL(layers, `uarm-${k}`);
  const S = [ua[2], ua[3]];
  const E = ik(S, T, ARM_L1, ARM_L2, bend);
  ua[4] = f1(rotTo(E[0] - S[0], E[1] - S[1]));
  const fa = getL(layers, `farm-${k}`);
  fa[2] = f1(E[0]);
  fa[3] = f1(E[1]);
  fa[4] = f1(rotTo(T[0] - E[0], T[1] - E[1]));
}

/** Bỏ hiệu ứng của dải (vệt, chớp, viên cầu bay) — giữ quầng sáng lõi/gậy. */
const stripFx = (layers) => layers.filter((l) => l[0] !== 'raw' && !(l[0] === 'use' && FX_USES.has(l[1])) && !(l[0] === 'glow' && l[1] === 'fx'));

/** attack_wand ngang: đúng dải "attack_orb"; bỏ viên cầu đã bay đi ở khung sau phóng (đạn do lớp fx_magic vẽ). */
function sideWand() {
  return SIDE.attack_wand.map((f, i) => {
    const g = cloneF(f);
    if (i > 3) g.layers = g.layers.filter((l) => !(l[0] === 'use' && l[1] === 'orbball'));
    return g;
  });
}

/** Block ngang: tư thế idle, tay gần (khiên) đẩy lên trước bằng IK; khung 3 (chỉ số 2) lóe khiên. */
function sideBlock() {
  const keys = [
    { src: 1, hand: [20, -84], s: 0.95, sr: 0, dx: 0 },
    { src: 2, hand: [25, -92], s: 1.05, sr: -4, dx: 0 },
    { src: 2, hand: [23, -92], s: 1.05, sr: -8, dx: -3, flash: true },
    { src: 1, hand: [21, -85], s: 0.95, sr: -2, dx: -1 },
  ];
  return keys.map((k) => {
    const g = cloneF(SIDE.idle[k.src]);
    g.layers = g.layers.filter((l) => l[0] !== 'raw');
    solveArm(g.layers, 'n', k.hand, -1);
    const sh = getL(g.layers, 'shield');
    sh[2] = f1(k.hand[0] + 4);
    sh[3] = f1(k.hand[1] - 3);
    sh[4] = k.sr;
    sh[5] = k.s;
    for (const l of g.layers) if (l[0] !== 'raw' && !isLeg(l)) l[2] = f1(l[2] + k.dx);
    if (k.flash) g.fxFront = blockFlash(k.hand[0] + 4 + k.dx + 14, k.hand[1] - 3, 1);
    return g;
  });
}

/** skill_cast ngang (Tia Lửa): dáng đẩy gậy của dải Cầu Sáng; nạp lửa k1–3 ở đầu gậy, phóng k4 (chỉ số 4). */
function sideSkill() {
  const W = SIDE.attack_wand;
  const plan = [
    { src: W[0], fire: 0 },
    { src: W[1], fire: 1 },
    { src: W[2], fire: 2 },
    { src: W[2], fire: 3, push: 2 },
    { src: W[3], fire: 4 },
    { src: W[4], fire: 5 },
    { src: W[5], fire: 0 },
    { src: SIDE.idle[0], fire: 0 },
  ];
  return plan.map((p, i) => {
    const g = cloneF(p.src);
    g.layers = stripFx(g.layers);
    const st = getL(g.layers, 'staff');
    if (p.push) {
      // Đẩy gậy thêm về trước (cả tay xa đi theo).
      st[2] = f1(st[2] + p.push);
      const fa = getL(g.layers, 'farm-f');
      fa[2] = f1(fa[2] + p.push);
    }
    const [hx, hy] = staffHead(st);
    // Quầng đầu gậy đổi sang lửa.
    for (const l of g.layers) if (l[0] === 'glow' && l[1] === 'staff') {
      l[2] = f1(hx);
      l[3] = f1(hy);
      l[6] = p.fire >= 1 && p.fire <= 4 ? 'fire' : 'glow';
      if (p.fire >= 1 && p.fire <= 4) {
        l[4] = [0, 13, 17, 21, 24][p.fire];
        l[5] = 1;
      }
    }
    let fx = '';
    if (p.fire === 1) fx = fireOrb(hx, hy, 0.45) + sparks3(hx, hy, 11, 10, '#FF7A1A');
    if (p.fire === 2) fx = fireOrb(hx, hy, 0.65) + sparks3(hx, hy, 13, 50, '#FF7A1A') + ringDash(hx, hy, 14, 5, 15, '#FF7A1A');
    if (p.fire === 3) fx = fireOrb(hx, hy, 0.8) + sparks3(hx, hy, 15, 95, GOLD) + ringDash(hx, hy, 16, 5.5, 35, '#FF7A1A');
    if (p.fire === 4) fx = glow(hx + 6, hy, 26, 1, 'fire') + rays(hx + 4, hy, 12, 24, 8, 0, GOLD, 3) + fireOrb(hx + 16, hy + 1, 0.9) + star4(hx + 3, hy, 1, '#FFF6C8');
    if (p.fire === 5) fx = `<path d="M${f1(hx + 2)} ${f1(hy + 2)} L${f1(hx - 8)} ${f1(hy + 4)}" stroke="#FF7A1A" stroke-width="3" opacity="0.5" stroke-linecap="round"/>` + glow(hx, hy, 12, 0.6, 'fire');
    g.fxFront = fx;
    return g;
  });
}

/** Tư thế cầm quyền trượng (khung 1 dải attack_scepter) quy về hệ thân: trả hàm đặt lên thân bất kỳ. */
function scepterRel() {
  const H0 = SIDE.attack_scepter[0];
  const t0 = getL(H0.layers, 'torso');
  const sc = getL(H0.layers, 'scepter');
  const toLocal = ([x, y]) => rot([x - t0[2], y - t0[3]], -t0[4]);
  return {
    pos: toLocal([sc[2], sc[3]]),
    ang: sc[4] - t0[4],
    hn: toLocal(handOf(getL(H0.layers, 'farm-n'))),
    hf: toLocal(handOf(getL(H0.layers, 'farm-f'))),
  };
}

/** idle_scepter ngang: thế cầm khung 1 "attack · quyền trượng", nhún theo nhịp idle (chân/thân/đầu/áo choàng lấy từ idle). */
function sideScepterIdle() {
  const H0 = SIDE.attack_scepter[0];
  const t0 = getL(H0.layers, 'torso');
  const fromIdle = new Set(['cape', 'braid', 'torso', 'core', 'head', 'pad']);
  return SIDE.idle.map((f, i) => {
    const t = getL(f.layers, 'torso');
    const dx = t[2] - t0[2], dy = t[3] - t0[3];
    const idl = new Map(f.layers.filter((l) => l[0] === 'use').map((l) => [l[1], l]));
    const coreGlow = f.layers.find((l) => l[0] === 'glow' && l[1] === 'core');
    const layers = stripFx(H0.layers).map((l) => {
      if (l[0] === 'use' && (fromIdle.has(l[1]) || isLeg(l)) && idl.has(l[1])) return [...idl.get(l[1])];
      if (l[0] === 'glow' && l[1] === 'core') return [...coreGlow];
      const c = [...l];
      c[2] = f1(c[2] + dx);
      c[3] = f1(c[3] + dy);
      if (l[0] === 'glow') c[4] = f1(c[4] + [0, 0.8, 1.6, 0.8][i]);
      return c;
    });
    return { layers };
  });
}

/** run_scepter ngang: chân/thân của run, quyền trượng ôm ngang thân (gắn theo thân), hai tay giải IK. */
function sideScepterRun() {
  const R = scepterRel();
  const H0 = SIDE.attack_scepter[0];
  const scGlow = H0.layers.find((l) => l[0] === 'glow' && l[1] === 'staff');
  const sway = [0, -1, -2, -1, 0, 1, 2, 1];
  return SIDE.run.map((f, i) => {
    const g = cloneF(f);
    g.layers = g.layers.filter((l) => !(l[0] === 'use' && (l[1] === 'staff' || l[1] === 'shield')) && !(l[0] === 'glow' && l[1] === 'staff'));
    const t = getL(g.layers, 'torso');
    const toW = (p) => add([t[2], t[3]], rot(p, t[4]));
    const bob = [0, sway[i] * 0.6];
    const pos = toW(add(R.pos, bob));
    const ang = R.ang + t[4] - 8 + sway[i] * 1.5; // ôm chéo nhẹ khi chạy (bảng Hoạt ảnh: run_2h)
    const sc = ['use', 'scepter', f1(pos[0]), f1(pos[1]), f1(ang), 1];
    const hn = add([sc[2], sc[3]], rot([5.5, 0], ang));
    const hf = add([sc[2], sc[3]], rot([-7.5, 0], ang));
    solveArm(g.layers, 'n', hn, 1);
    solveArm(g.layers, 'f', hf, 1);
    const [ox, oy] = scepterHead(sc);
    const head = getL(g.layers, 'head');
    g.layers.splice(g.layers.indexOf(head) + 1, 0, ['glow', 'staff', f1(ox), f1(oy), scGlow[4], scGlow[5]], sc);
    return g;
  });
}

/** attack_scepter ngang: dải 8 khung, đổi nhịp để khung phóng = chỉ số 4 (bỏ 1 khung nạp, thêm khung hồi thế). */
function sideScepterAttack() {
  const A = SIDE.attack_scepter;
  const idle0 = sideScepterIdle()[0];
  const list = [A[0], A[1], A[3], A[4], A[5], A[6], A[7], idle0].map(cloneF);
  // Viên cầu to đã bay: chỉ giữ ở khung phóng.
  list[5].layers = list[5].layers.filter((l) => !(l[0] === 'use' && l[1] === 'orbball'));
  // Khung phóng: thêm đuôi tia + chớp sao cho cầu to.
  const sc = getL(list[4].layers, 'scepter');
  const [ox, oy] = scepterHead(sc);
  list[4].fxFront = rays(ox + 4, oy, 14, 26, 8, 22, '#FFF6C8', 2.5) + star4(ox + 2, oy, 1.1);
  return list;
}

// ── Tung chiêu Quyền trượng (K-251227-180): khác attack_scepter (nạp trước ngực rồi chúc trượng phóng) —
// giơ trượng 2 tay qua đầu, đầu trượng vẽ dần một vòng phép (vàng + tím, lục giác + mảnh rune), phóng từ tâm vòng.
/** Vòng phép: p = phần đã vẽ (0..1), full = hiện lục giác/rune; sx = co ngang (hướng ngang nhìn nghiêng). */
function magicCircle(cx, cy, r, p, a = 0, op = 1, sx = 1) {
  const C = 2 * Math.PI * r;
  const dash = p >= 1 ? '' : ` stroke-dasharray="${f1(C * p)} ${f1(C)}"`;
  const hex = (rr, a0) => `M${[0, 1, 2, 3, 4, 5].map((i) => { const t = (a0 + i * 60) * RAD; return `${f1(Math.cos(t) * rr)} ${f1(Math.sin(t) * rr)}`; }).join(' L')} Z`;
  const runes = [0, 1, 2, 3, 4, 5].map((i) => { const t = (i * 60 + 30) * RAD; return shard(Math.cos(t) * r * 0.86, Math.sin(t) * r * 0.86, 0.9); }).join('');
  const inner = p >= 1
    ? `<path d="${hex(r * 0.7, -90)}" fill="none" stroke="#B266FF" stroke-width="2.5"/><path d="${hex(r * 0.7, -60)}" fill="none" stroke="${GOLD}" stroke-width="1.5" opacity="0.8"/><circle r="${f1(r * 0.38)}" fill="none" stroke="#FFF6C8" stroke-width="2"/>${runes}`
    : '';
  return `<g transform="translate(${f1(cx)},${f1(cy)}) scale(${sx},1) rotate(${f1(a)})" opacity="${f1(op)}"><circle r="${f1(r)}" fill="#B266FF" fill-opacity="${p >= 1 ? 0.14 : 0.06}"/><circle r="${f1(r)}" fill="none" stroke="#B266FF" stroke-width="9" opacity="0.35"${dash} transform="rotate(-90)"/><circle r="${f1(r)}" fill="none" stroke="${GOLD}" stroke-width="3"${dash} transform="rotate(-90)"/><circle r="${f1(r * 0.82)}" fill="none" stroke="#B266FF" stroke-width="1.8"${dash} transform="rotate(-90)"/>${inner}</g>`;
}
/** Đặt trượng sao cho đầu trượng (cách tâm L) chạm điểm Ht, trượng chĩa từ điểm gốc O. */
function aimScepter(Ht, O, L) {
  const dx = Ht[0] - O[0], dy = Ht[1] - O[1], d = Math.hypot(dx, dy) || 1;
  return { pos: [Ht[0] - (dx / d) * L, Ht[1] - (dy / d) * L], ang: (Math.atan2(dy, dx) * 180) / Math.PI };
}
function skillScepterFront(view) {
  const up = view === 'up';
  // Vòng phép vẽ to (R 40) quanh đầu; đầu trượng chạy vòng trong (RT 28) để tay còn với tới.
  const CC = [0, -132], R = 40, RT = 28;
  const L = 29.5 * SC_K;
  const at = (deg) => [CC[0] + Math.cos(deg * RAD) * RT, CC[1] + Math.sin(deg * RAD) * RT];
  const O = [0, -76];
  const tip = (deg, o, extra = {}) => scp(o, { ...aimScepter(at(deg), O, L), front: up, ...extra });
  const mc = (p, op = 1, a = 0) => magicCircle(CC[0], CC[1], R, p, a, op);
  const spark = (deg) => (h) => sparks3(h[0], h[1], 10, deg) + star4(h[0], h[1], 0.6);
  return [
    scp({ bob: 1 }, { pos: up ? [20, -72] : [2, -70], ang: up ? -16 : -10, glow: [11, 0.65] }),
    tip(160, { bob: 0, tilt: -2, core: [17, 0.85], fxBack: mc(0.12) }, { glow: [15, 0.85], fx: spark(0) }),
    tip(250, { bob: -1, head: -2, core: [19, 0.9], fxBack: mc(0.45) }, { glow: [18, 0.95], fx: spark(40) }),
    tip(345, { bob: -2, tilt: 2, head: -3, core: [20, 1], fxBack: mc(0.8) }, { glow: [21, 1], fx: spark(80) }),
    scp({ bob: 2, head: -3, core: [20, 1], fxBack: mc(1, 1, 0), fxFront: rays(CC[0], CC[1], R * 0.45, R * 0.95, 10, 0) + orb(CC[0], CC[1], 1.3) + star4(CC[0], CC[1], 1.2) }, { pos: up ? [-2, -112] : [0, -112], ang: 0, glow: [24, 1], front: up }),
    scp({ bob: 2, core: [18, 0.95], fxBack: mc(1, 0.6, 30) }, { pos: up ? [-2, -110] : [0, -110], ang: 0, glow: [16, 0.8], front: up }),
    scp({ bob: 1, fxBack: mc(1, 0.25, 60) }, { pos: up ? [16, -86] : [2, -80], ang: up ? -24 : -14, glow: [12, 0.65] }),
    scp({ bob: 0 }, { pos: up ? [20, -70] : [-2, -62], ang: up ? -14 : -8, glow: [10, 0.6] }),
  ];
}
/** skill_scepter ngang: thế khung 1 "attack · quyền trượng"; vòng phép đứng trước mặt (nhìn nghiêng co ngang), tay giải IK. */
function sideScepterSkill() {
  const H0 = SIDE.attack_scepter[0];
  const CC = [40, -112], R = 36, SX = 0.5;
  const at = (deg) => [CC[0] + Math.cos(deg * RAD) * R * SX, CC[1] + Math.sin(deg * RAD) * R];
  const O = [4, -84];
  const mc = (p, op = 1, a = 0) => magicCircle(CC[0], CC[1], R, p, a, op, SX);
  const pose1 = (Ht, o = {}, glowR = 14) => {
    const g = cloneF(H0);
    g.layers = stripFx(g.layers);
    const { pos, ang } = aimScepter(Ht, O, 29.5);
    const sc = getL(g.layers, 'scepter');
    sc[2] = f1(pos[0]); sc[3] = f1(pos[1]); sc[4] = f1(ang);
    solveArm(g.layers, 'n', add(pos, rot([5.5, 0], ang)), 1);
    solveArm(g.layers, 'f', add(pos, rot([-7.5, 0], ang)), 1);
    const [hx, hy] = scepterHead(sc);
    for (const l of g.layers) if (l[0] === 'glow' && l[1] === 'staff') { l[2] = f1(hx); l[3] = f1(hy); l[4] = glowR; l[5] = 1; }
    return Object.assign(g, o, { head: [hx, hy] });
  };
  const fr = [
    pose1([30, -86], {}, 11),
    pose1(at(160), { fxBack: mc(0.12) }, 15),
    pose1(at(250), { fxBack: mc(0.45) }, 18),
    pose1(at(345), { fxBack: mc(0.8) }, 21),
    pose1(CC, { fxBack: mc(1), fxFront: rays(CC[0] + 6, CC[1], 12, 28, 10, 0) + orb(CC[0] + 10, CC[1], 1.3) + star4(CC[0] + 4, CC[1], 1.2) }, 24),
    pose1(CC, { fxBack: mc(1, 0.6, 30) }, 16),
    pose1([34, -94], { fxBack: mc(1, 0.25, 60) }, 12),
    sideScepterIdle()[0],
  ];
  for (const g of fr.slice(1, 4)) g.fxFront = sparks3(g.head[0], g.head[1], 10, 30) + star4(g.head[0], g.head[1], 0.6);
  return fr;
}

// ───────────────────────── Hướng xuống / lên ─────────────────────────
const HIP_Y = -50.4;
/** Quyền trượng mặt trước/lưng phóng to 1,3 (dải khung vẽ trượng nhỏ, nhìn chính diện khó đọc) (*). */
const SC_K = 1.3;
/** Tư thế mặt trước/lưng (viết cho hướng xuống: gậy bên phải ảnh, khiên bên trái ảnh; hướng lên tự lật). */
function frontPose(p, view) {
  const down = view === 'down';
  const Q = {
    bob: 0, tilt: 0, head: 0, core: [16, 0.75], cape: 0,
    legs: { l: { x: 0, lift: 0 }, r: { x: 0, lift: 0 } },
    ...p,
  };
  const mx = (x) => (down ? x : -x); // lật ngang cho hướng lên
  const hipY = HIP_Y + Q.bob;
  const tilt = mx(Q.tilt);
  // Chân.
  const legSvg = (side) => {
    const L = Q.legs[side];
    const sgn = side === 'l' ? -1 : 1;
    const hip = [sgn * 13.8, hipY];
    const ank = [sgn * 16.2 + (L.x ?? 0), -24 - (L.lift ?? 0)];
    const len = dist(hip, ank);
    const r = rotTo(ank[0] - hip[0], ank[1] - hip[1]);
    const boot = `mg-boot${down ? 'F' : 'B'}-${side}`;
    const off = side === 'l' ? -3.6 : 2.4;
    return `<g transform="translate(${f1(hip[0])},${f1(hip[1])}) rotate(${f1(r)}) scale(1,${f1(len / 26.4)})"><use href="#mg-thighF"/></g>` + useAt(boot, ank[0] + off, ank[1] + 24);
  };
  const toW = (x, y) => {
    const [a, b] = rot([x, y], tilt);
    return [a, hipY + b];
  };
  const SX = V.shoulderX;
  const shL = toW(-SX, -39.6);
  const shR = toW(SX, -39.6);
  // Tay gậy: xuống = phải ảnh; lên = trái ảnh. Tay khiên ngược lại.
  const staffSh = down ? shR : shL;
  const shieldSh = down ? shL : shR;
  const arm = (S, hand, light, outward) => {
    const T = [hand[0], hand[1] + Q.bob];
    const E = ik(S, T, ARM_L1, ARM_L2, outward);
    const k = light ? 'n' : 'f';
    return {
      T,
      upper: useAt(P(`uarm-${k}`), S[0], S[1], rotTo(E[0] - S[0], E[1] - S[1])),
      lower: useAt(P(`farm-${k}`), E[0], E[1], rotTo(T[0] - E[0], T[1] - E[1])),
    };
  };
  // Áo choàng (xương phụ, trễ 1 khung — góc tính sẵn ở Q.cape).
  const capeTop = -52.8;
  const capeSk = mx(Q.cape);
  const cape = (id) => `<g transform="translate(0,${f1(hipY)}) rotate(${f1(tilt)}) translate(0,${capeTop}) skewX(${f1(capeSk)}) scale(${f1(1 + Math.abs(Q.cape) * 0.006)},1) translate(0,${-capeTop})"><use href="#${id}"/></g>`;
  const headG = `<g transform="translate(0,-55.2) rotate(${f1(mx(Q.head))})">${V.frontHead(down, Q)}</g>`;
  const torsoF = `<g transform="translate(0,${f1(hipY)}) rotate(${f1(tilt)})">${V.frontTorso(true)}</g>`;
  const coreFx = down ? (() => {
    const c = toW(0, -36);
    return glow(c[0], c[1], Q.core[0], Q.core[1]);
  })() : '';
  const coreHex = down ? (() => {
    const c = toW(0, -36);
    return useAt('mg-coreF', c[0], c[1], tilt);
  })() : '';
  const headW = `<g transform="translate(0,${f1(hipY)}) rotate(${f1(tilt)})">${headG}</g>`;
  const padsOnly = useAt(down ? 'mg-padF' : 'mg-padB', shL[0], shL[1], tilt) + `<g transform="translate(${f1(shR[0])},${f1(shR[1])}) rotate(${f1(tilt)}) scale(-1,1)"><use href="#${down ? 'mg-padF' : 'mg-padB'}"/></g>`;
  // Lớp đè sau cầu vai (vd. bím tóc buông trước vai của bản nữ).
  const over = V.frontOver ? `<g transform="translate(0,${f1(hipY)}) rotate(${f1(tilt)})"><g transform="translate(0,-55.2) rotate(${f1(mx(Q.head))})">${V.frontOver(down, Q)}</g></g>` : '';
  const pads = padsOnly + over;
  const legs = legSvg('l') + legSvg('r');

  // ── Quyền trượng 2 tay ──
  if (Q.scepter) {
    const sc = Q.scepter;
    const C = [mx(sc.pos[0]), sc.pos[1] + Q.bob];
    const ang = down ? sc.ang : 180 - sc.ang;
    const sx = sc.sx ?? 1;
    const hp = (lx) => add(C, rot([lx * sx * SC_K, 0], ang));
    const aS = arm(staffSh, [hp(6)[0], hp(6)[1] - Q.bob], !down, down ? 1 : -1);
    const aH = arm(shieldSh, [hp(-8)[0], hp(-8)[1] - Q.bob], down, down ? -1 : 1);
    const head = hp(29.5);
    const scSvg = `<g transform="translate(${f1(C[0])},${f1(C[1])}) rotate(${f1(ang)}) scale(${f1(sx * SC_K)},${SC_K})"><use href="#${P('scepter')}"/></g>`;
    const scGlow = glow(head[0], head[1], sc.glow?.[0] ?? 10, sc.glow?.[1] ?? 0.6);
    const fx = sc.fx ? sc.fx(head) : '';
    if (down) {
      const front = sc.behind
        ? [{ svg: legs }, { svg: scGlow, fx: true }, { svg: scSvg + aS.lower + aH.lower }, { svg: torsoF }, { svg: coreFx, fx: true }, { svg: coreHex + headW + aS.upper + aH.upper + pads }]
        : [{ svg: legs + torsoF }, { svg: coreFx, fx: true }, { svg: coreHex + headW + aS.upper + aH.upper + pads }, { svg: scGlow, fx: true }, { svg: scSvg + aS.lower + aH.lower }];
      return { segs: [{ svg: cape('mg-capeF') }, ...front, { svg: fx, fx: true }] };
    }
    // Lưng: trượng + tay sau áo choàng; trừ khi giơ qua đầu (front).
    if (sc.front)
      return { segs: [{ svg: legs + cape('mg-torsoB') + headW + pads }, { svg: scGlow, fx: true }, { svg: aS.upper + aH.upper + scSvg + aS.lower + aH.lower }, { svg: fx, fx: true }] };
    return { segs: [{ svg: legs }, { svg: scGlow, fx: true }, { svg: scSvg + aS.upper + aH.upper + aS.lower + aH.lower + cape('mg-torsoB') + headW + pads }, { svg: fx, fx: true }] };
  }

  // ── Gậy 1 tay + khiên ──
  const st = Q.staff;
  const aS = arm(staffSh, [mx(st.hand[0]), st.hand[1]], !down, down ? 1 : -1);
  const sAng = down ? st.ang : -st.ang;
  const sS = st.s ?? 1;
  const staffSvg = `<g transform="translate(${f1(aS.T[0])},${f1(aS.T[1])}) rotate(${f1(sAng)}) scale(1,${f1(sS)})"><use href="#${P('staff')}"/></g>`;
  const sHead = add(aS.T, rot([0, -56 * sS], sAng));
  const sGlow = glow(sHead[0], sHead[1], st.glow?.[0] ?? 12.9, st.glow?.[1] ?? 0.68, st.glowKind ?? 'glow');
  const sFx = st.fx ? st.fx(sHead) : '';
  const sd = Q.shield;
  const aH = arm(shieldSh, [mx(sd.hand[0]), sd.hand[1]], down, down ? -1 : 1);
  const off = sd.off ?? [-2, 1];
  const shieldSvg = `<g transform="translate(${f1(aH.T[0] + mx(off[0]))},${f1(aH.T[1] + off[1])}) rotate(${f1(mx(sd.ang ?? 0))}) scale(${f1(sd.s ?? 0.9)})"><use href="#${down ? 'mg-shieldF' : 'mg-shieldB'}"/></g>`;
  if (down) {
    const staffBlock = st.behind
      ? null
      : [{ svg: sGlow, fx: true }, { svg: staffSvg + aS.lower }, { svg: sFx, fx: true }];
    return {
      segs: [
        { svg: cape('mg-capeF') },
        ...(st.behind ? [{ svg: sGlow, fx: true }, { svg: staffSvg + aS.lower }] : []),
        { svg: legs + torsoF },
        { svg: coreFx, fx: true },
        { svg: coreHex + headW + aS.upper + aH.upper + pads },
        ...(staffBlock ?? [{ svg: sFx, fx: true }]),
        { svg: aH.lower + shieldSvg },
      ],
    };
  }
  // Lưng: tay dưới áo choàng (chỉ thò bàn tay); gậy cạnh người — sau áo choàng nếu giơ ra trước (behind), trước nếu không.
  const behindStaff = !!st.behindUp;
  const shieldBehind = sd.behind;
  return {
    segs: [
      { svg: legs },
      ...(behindStaff ? [{ svg: sGlow, fx: true }, { svg: staffSvg }, { svg: sFx, fx: true }] : []),
      ...(shieldBehind ? [{ svg: aH.lower + shieldSvg }] : []),
      { svg: aS.upper + aH.upper + aS.lower + (shieldBehind ? '' : aH.lower) + cape('mg-torsoB') + headW + pads },
      ...(behindStaff ? [] : [{ svg: sGlow, fx: true }, { svg: staffSvg + aS.lower }, { svg: sFx, fx: true }]),
      ...(shieldBehind ? [] : [{ svg: shieldSvg }]),
    ],
  };
}

function frontFrame(p, view) {
  let { segs } = frontPose(p, view);
  if (p.bodyScale) {
    const at = p.scaleAt ?? -60;
    segs = segs.map((s) => ({ ...s, svg: s.svg ? `<g transform="translate(0,${at}) scale(${p.bodyScale}) translate(0,${-at})">${s.svg}</g>` : '' }));
  }
  return frameSvg({ segs, fxBack: p.fxBack, fxFront: p.fxFront, shadow: p.shadow ?? 1, lift: p.lift ?? 0, rim: p.rim, opacity: p.opacity ?? 1 });
}

// Tư thế chuẩn (đứng), viết cho hướng xuống.
const STAND = { staff: { hand: [36, -60], ang: 4 }, shield: { hand: [-31, -58] } };
const pose = (o = {}) => ({ ...STAND, ...o, staff: { ...STAND.staff, ...(o.staff ?? {}) }, shield: { ...STAND.shield, ...(o.shield ?? {}) } });

function idleFront() {
  const bobs = [0, 1, 2, 1];
  return bobs.map((b, i) =>
    pose({
      bob: b,
      core: [[15, 0.68], [16, 0.72], [18, 0.82], [16, 0.72]][i],
      staff: { hand: [36, -60 + b * 0.5], ang: 4 - b * 0.5, glow: [12 + b, 0.62 + b * 0.06] },
      shield: { hand: [-31, -58 + b * 0.4] },
    }),
  );
}

function runFront() {
  const lifts = [0, 0, -2, -6, 0, 0, -2, -6];
  const bobs = [3, 1, 0, 0, 3, 1, 0, 0];
  const lL = [0, 0, 0, 5, 4, 12, 16, 8];
  const lR = [4, 12, 16, 8, 0, 0, 0, 5];
  const swing = [0, -3, -5, -3, 0, 3, 5, 3];
  return lifts.map((lift, i) =>
    pose({
      lift,
      bob: bobs[i],
      tilt: swing[i] * 0.4,
      core: [17, 0.8],
      legs: { l: { x: lL[i] > 6 ? 4 : 0, lift: lL[i] }, r: { x: lR[i] > 6 ? -4 : 0, lift: lR[i] } },
      // Gậy ngả 30° ra sau (bảng nhân vật) → mặt trước: nghiêng ra ngoài, đung đưa theo nhịp.
      staff: { hand: [36, -62 + swing[i]], ang: 22 + swing[i] * 1.5 },
      shield: { hand: [-31, -60 - swing[i] * 0.5] },
      shadow: lift ? 1 + lift / 70 : 1,
      fxBack: i === 0 ? dust(-16) : i === 4 ? dust(16) : '',
    }),
  );
}

/** Cầu Sáng (gậy): giơ gậy nạp sáng k2–3, khung 4 (chỉ số 3) đẩy gậy phóng cầu. */
function wandFront(view) {
  const down = view === 'down';
  const ring = (a) => (h) => ringDash(h[0], h[1], 14, 5, a);
  if (down) {
    // Phóng về phía người xem: đầu gậy chúc xuống trước ngực (thu ngắn phối cảnh).
    return [
      pose({ bob: 1, tilt: 2, staff: { hand: [32, -70], ang: -6, glow: [13, 0.75] } }),
      pose({ bob: 0, tilt: 3, head: 2, staff: { hand: [28, -84], ang: -12, glow: [18, 0.9], fx: ring(0) }, core: [18, 0.85] }),
      pose({ bob: -1, tilt: 4, head: 2, staff: { hand: [26, -90], ang: -16, glow: [22, 1], fx: (h) => ring(25)(h) + sparks3(h[0], h[1], 12, 30) }, core: [20, 0.95] }),
      pose({ bob: 3, tilt: -3, head: -2, staff: { hand: [16, -66], ang: 160, s: 0.55, glow: [16, 0.8], fx: (h) => rays(h[0], h[1] + 4, 10, 20, 8, 0) + star4(h[0], h[1] + 4, 1) + orb(h[0] - 2, h[1] + 16, 0.9) }, core: [20, 1] }),
      pose({ bob: 2, tilt: -2, staff: { hand: [20, -66], ang: 150, s: 0.6, glow: [11, 0.6] }, core: [17, 0.85] }),
      pose({ bob: 1, staff: { hand: [32, -64], ang: 10 } }),
    ];
  }
  // Hướng lên: giơ gậy lên cao trước mặt (xa người xem), phóng lên trên màn hình.
  return [
    pose({ bob: 1, tilt: 2, staff: { hand: [32, -70], ang: -6, glow: [13, 0.75] } }),
    pose({ bob: 0, tilt: 3, staff: { hand: [28, -86], ang: -14, glow: [18, 0.9], fx: ring(0) } }),
    pose({ bob: -1, tilt: 4, staff: { hand: [26, -92], ang: -18, glow: [22, 1], fx: (h) => ring(25)(h) + sparks3(h[0], h[1], 12, 30) } }),
    pose({ bob: 3, tilt: -3, staff: { hand: [12, -100], ang: 8, glow: [16, 0.8], fx: (h) => rays(h[0], h[1], 10, 20, 8, 0) + star4(h[0], h[1], 1) + orb(h[0] + 1, h[1] - 14, 0.9) } }),
    pose({ bob: 2, tilt: -2, staff: { hand: [16, -94], ang: 4, glow: [11, 0.6] } }),
    pose({ bob: 1, staff: { hand: [32, -64], ang: 10 } }),
  ];
}

/** Tia Lửa: đẩy gậy, nạp lửa k1–3 (chỉ số 1–3), phóng chỉ số 4. */
function skillFront(view) {
  const down = view === 'down';
  const charge = (k) => (h) => fireOrb(h[0], h[1], [0, 0.45, 0.65, 0.8][k]) + sparks3(h[0], h[1], 10 + k * 2, k * 40, k === 3 ? GOLD : '#FF7A1A') + (k > 1 ? ringDash(h[0], h[1], 14 + k, 5, k * 18, '#FF7A1A') : '');
  const fire = (k) => ({ glowKind: 'fire', glow: [[0, 13, 17, 21][k], 1], fx: charge(k) });
  const rel = down
    ? { hand: [16, -66], ang: 160, s: 0.55, glowKind: 'fire', glow: [24, 1], fx: (h) => rays(h[0], h[1] + 4, 11, 22, 8, 0, GOLD, 3) + fireOrb(h[0] - 2, h[1] + 16, 0.9) + star4(h[0], h[1] + 4, 1, '#FFF6C8') }
    : { hand: [12, -100], ang: 8, glowKind: 'fire', glow: [24, 1], fx: (h) => rays(h[0], h[1], 11, 22, 8, 0, GOLD, 3) + fireOrb(h[0] + 1, h[1] - 14, 0.9) + star4(h[0], h[1], 1, '#FFF6C8') };
  const after = down ? { hand: [20, -66], ang: 150, s: 0.6 } : { hand: [16, -94], ang: 4 };
  return [
    pose({ bob: 1, tilt: 2, staff: { hand: [32, -68], ang: -4 } }),
    pose({ bob: 0, tilt: 3, staff: { hand: [30, -78], ang: -10, ...fire(1) }, core: [17, 0.8] }),
    pose({ bob: -1, tilt: 4, head: 2, staff: { hand: [27, -84], ang: -14, ...fire(2) }, core: [19, 0.9] }),
    pose({ bob: -1, tilt: 5, head: 2, staff: { hand: [25, -88], ang: -18, ...fire(3) }, core: [20, 1] }),
    pose({ bob: 3, tilt: -3, head: -2, staff: rel, core: [20, 1] }),
    pose({ bob: 2, tilt: -2, staff: { ...after, glowKind: 'fire', glow: [12, 0.6] } }),
    pose({ bob: 1, tilt: -1, staff: { hand: [28, -64], ang: 40 } }),
    pose({ bob: 0, staff: { hand: [34, -62], ang: 8 } }),
  ];
}

function blockFront(view) {
  const down = view === 'down';
  const guard = { hand: [34, -62], ang: 12 };
  const raise = (hand, s) => ({ shield: { hand, s, ang: 0, off: [0, 0], behind: !down } });
  const fl = down ? [-2, -80] : [-14, -150];
  return [
    pose({ bob: 1, ...raise([-16, -74], 1.0), staff: guard }),
    pose({ bob: 2, ...raise([-4, -80], 1.15), staff: guard }),
    pose({ bob: 3, ...raise([-4, -78], 1.15), staff: guard, core: [19, 0.95], fxFront: blockFlash(fl[0], fl[1], down ? 1.3 : 1.1) }),
    pose({ bob: 1, ...raise([-16, -72], 1.0), staff: { ...guard, ang: 8 } }),
  ];
}

function hurtFront(view) {
  const down = view === 'down';
  return [
    pose({
      bob: -1, head: -8, rim: true, core: [18, 1],
      shield: { hand: [-36, -72], ang: -10 },
      staff: { hand: [40, -70], ang: 28 },
      legs: { l: { x: 0, lift: 0 }, r: { x: 0, lift: 2 } },
      fxFront: hurtFx(down ? 26 : -26, -132),
    }),
    pose({ bob: 3, head: -3, core: [13, 0.6], shield: { hand: [-30, -62] }, staff: { hand: [36, -60], ang: 14 } }),
  ];
}

// ── Quyền trượng (2 tay, không khiên) ──
const SC_STAND = { pos: [-2, -62], ang: -8 };
const scp = (o = {}, sc = {}) => ({ ...o, staff: STAND.staff, shield: STAND.shield, scepter: { ...SC_STAND, ...sc } });

function idleScepterFront(view) {
  const up = view === 'up';
  const base = up ? { pos: [20, -70], ang: -14 } : {};
  return [0, 1, 2, 1].map((b, i) =>
    scp({ bob: b, core: [[15, 0.68], [16, 0.72], [18, 0.82], [16, 0.72]][i] }, { ...base, ang: (base.ang ?? -8) + b * 0.6, glow: [10 + b, 0.6 + b * 0.05] }),
  );
}

function runScepterFront(view) {
  const up = view === 'up';
  const swing = [0, -3, -5, -3, 0, 3, 5, 3];
  return runFront().map((p, i) => ({
    ...p,
    staff: STAND.staff,
    shield: STAND.shield,
    // Ôm chéo khi chạy (bảng Hoạt ảnh: run_2h).
    scepter: { pos: up ? [20, -72 + swing[i] * 0.4] : [-2, -64 + swing[i] * 0.4], ang: (up ? -24 : -20) + swing[i] * 1.2, glow: [10, 0.6] },
  }));
}

/** Quyền trượng: chuẩn bị, nạp k1–3 (vương miện xoay nhanh dần), phóng chỉ số 4 (Cầu Sáng to có đuôi tia), hồi thế. */
function attackScepterFront(view) {
  const up = view === 'up';
  const ch = (k) => (h) => sparks3(h[0], h[1], 13 + k, k * 40) + ringDash(h[0], h[1], 13 + k, 5, k * 14, '#FFFFFF', 1.5);
  if (!up) {
    // Hướng xuống: nâng trượng lên ngực, nạp; phóng chúc đầu trượng về phía người xem.
    return [
      scp({ bob: 1 }, { pos: [2, -70], ang: -10, glow: [11, 0.65] }),
      scp({ bob: 0, tilt: 2 }, { pos: [4, -78], ang: -16, glow: [15, 0.8], fx: ch(1) }),
      scp({ bob: -1, tilt: 3, core: [18, 0.85] }, { pos: [4, -82], ang: -20, glow: [18, 0.9], fx: ch(2) }),
      scp({ bob: -1, tilt: 3, core: [20, 0.95] }, { pos: [4, -84], ang: -22, glow: [21, 1], fx: ch(3) }),
      scp({ bob: 3, tilt: -2, core: [20, 1] }, { pos: [0, -64], ang: 60, sx: 0.7, glow: [24, 1], fx: (h) => rays(h[0], h[1] + 6, 14, 28, 10, 0) + orb(h[0], h[1] + 18, 1.4) + star4(h[0], h[1] + 4, 1.2) }),
      scp({ bob: 2, tilt: -1 }, { pos: [0, -64], ang: 55, sx: 0.72, glow: [14, 0.7] }),
      scp({ bob: 1 }, { pos: [2, -66], ang: 10, glow: [11, 0.6] }),
      scp({ bob: 0 }, { pos: [-2, -62], ang: -8, glow: [10, 0.6] }),
    ];
  }
  // Hướng lên: giơ trượng qua đầu (thấy được), nạp, phóng lên trên màn hình.
  return [
    scp({ bob: 1 }, { pos: [20, -72], ang: -16, glow: [11, 0.65] }),
    scp({ bob: 0, tilt: 2 }, { pos: [8, -100], ang: -30, glow: [15, 0.8], fx: ch(1), front: true }),
    scp({ bob: -1, tilt: 3 }, { pos: [6, -110], ang: -40, glow: [18, 0.9], fx: ch(2), front: true }),
    scp({ bob: -1, tilt: 3 }, { pos: [6, -114], ang: -44, glow: [21, 1], fx: ch(3), front: true }),
    scp({ bob: 3, tilt: -2 }, { pos: [4, -112], ang: -70, glow: [24, 1], front: true, fx: (h) => rays(h[0], h[1] - 4, 14, 28, 10, 0) + orb(h[0] + 2, h[1] - 18, 1.4) + star4(h[0], h[1] - 2, 1.2) }),
    scp({ bob: 2, tilt: -1 }, { pos: [6, -104], ang: -64, glow: [14, 0.7], front: true }),
    scp({ bob: 1 }, { pos: [18, -80], ang: -24, glow: [11, 0.6] }),
    scp({ bob: 0 }, { pos: [20, -70], ang: -14, glow: [10, 0.6] }),
  ];
}

// Rescued: hết HP → giáp tối, hạt sáng tụ thành bong bóng lục giác viền vàng (màu nghề), co 0,8 rồi bay lên.
function bubble(cy, r, op, closed) {
  const pts = [0, 1, 2, 3, 4, 5].map((i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${f1(r * Math.cos(a))} ${f1(cy + r * Math.sin(a))}`;
  });
  const d = closed ? `M${pts.join(' L')} Z` : `M${pts.slice(0, 4).join(' L')}`;
  return `<g opacity="${op}">${closed ? `<path d="${d}" fill="url(#mg-bubble)"/>` : ''}<path d="${d}" fill="none" stroke="${GOLD}" stroke-width="4" stroke-linejoin="round"/>${closed ? `<path d="M${f1(-r * 0.62)} ${f1(cy - r * 0.62)} L${f1(-r * 0.2)} ${f1(cy - r * 0.86)}" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.8"/>` : ''}</g>`;
}

function rescuedDown() {
  const slump = { bob: 7, head: 8, core: [8, 0.4], shield: { hand: [-28, -52], ang: -8 }, staff: { hand: [32, -50], ang: 30, glow: [8, 0.35] } };
  const curl = { ...slump, bob: 9, head: 10, shield: { hand: [-18, -62], ang: -4 }, staff: { hand: [22, -58], ang: 40, glow: [8, 0.35] }, legs: { l: { x: 5, lift: 6 }, r: { x: -5, lift: 6 } } };
  const C = -78, R = 72;
  return [
    pose({ ...slump, fxFront: sparkle(-36, -110) + sparkle(36, -128) + sparkle(-30, -44, 0.8) }),
    pose({ ...slump, bob: 8, fxFront: bubble(C, R, 0.75, false) + sparkle(-40, -130) + sparkle(44, -64, 0.8) }),
    pose({ ...curl, bodyScale: 0.8, scaleAt: C, fxFront: bubble(C, R - 2, 1, true) }),
    pose({ ...curl, bodyScale: 0.8, scaleAt: C, lift: -8, shadow: 0.8, fxFront: `<g transform="translate(0,-8)">${bubble(C, R - 2, 1, true)}</g>` + sparkle(-22, -6, 0.8) }),
    pose({ ...curl, bodyScale: 0.78, scaleAt: C, lift: -18, shadow: 0.6, fxFront: `<g transform="translate(0,-18)">${bubble(C, R - 2, 1, true)}</g>` + sparkle(20, -10, 0.8) + sparkle(-12, -24, 0.6) }),
    pose({ ...curl, bodyScale: 0.76, scaleAt: C, lift: -30, shadow: 0.4, opacity: 0.7, fxFront: `<g transform="translate(0,-30)">${bubble(C, R - 2, 0.75, true)}</g>` + sparkle(8, -16, 0.7, '#FFFFFF') }),
  ];
}

// Level-up: nhún, bật nhảy giơ gậy trong cột sáng vàng, tiếp đất khung 6 (chỉ số 5) tạo sóng nhẫn.
function levelupDown() {
  const column = (op) => `<g mask="url(#mg-colmask)" opacity="${op}"><rect x="-32" y="-210" width="64" height="212" fill="url(#mg-col)"/></g>`;
  const ring = (rx, op, w) => `<g opacity="${op}"><ellipse cx="0" cy="0" rx="${rx}" ry="${f1(rx * 0.2)}" fill="none" stroke="${GOLD}" stroke-width="${w}"/><ellipse cx="0" cy="0" rx="${f1(rx * 0.75)}" ry="${f1(rx * 0.15)}" fill="none" stroke="#FFFFFF" stroke-width="${f1(w * 0.5)}"/></g>`;
  const up = { hand: [30, -104], ang: 0, glow: [20, 1] };
  return [
    pose({}),
    pose({ bob: 7, head: 3, core: [18, 0.9], staff: { hand: [34, -54], ang: 16 }, shield: { hand: [-30, -52] } }),
    pose({ lift: -14, shadow: 0.8, core: [20, 1], staff: up, legs: { l: { x: 4, lift: 5 }, r: { x: -4, lift: 3 } }, fxBack: column(0.85) }),
    pose({ lift: -20, shadow: 0.7, core: [21, 1], staff: { ...up, glow: [24, 1] }, legs: { l: { x: 4, lift: 6 }, r: { x: -4, lift: 6 } }, fxBack: column(1), fxFront: sparkle(-38, -130) + sparkle(40, -96, 0.8) }),
    pose({ lift: -8, shadow: 0.9, core: [20, 1], staff: up, legs: { l: { x: 2, lift: 3 }, r: { x: -2, lift: 2 } }, fxBack: column(0.7) }),
    pose({ bob: 5, core: [21, 1], staff: up, legs: { l: { x: -2, lift: 0 }, r: { x: 2, lift: 0 } }, fxBack: column(0.4) + ring(34, 1, 4), fxFront: sparkle(-44, -64) + sparkle(46, -54, 0.8) }),
    pose({ bob: 1, core: [19, 1], staff: up, fxBack: ring(46, 0.55, 3), fxFront: sparkle(-34, -140, 0.8) }),
    pose({ core: [17, 0.85], staff: { hand: [36, -62], ang: 8 }, fxBack: ring(54, 0.2, 2) }),
  ];
}

// ───────────────────────── Xuất ─────────────────────────
/** Ghép defs: thay dòng có id trùng (giữ thứ tự), thêm dòng mới ở cuối. */
function mergeDefs(base, overrides = {}) {
  const lines = base.split('\n');
  const seen = new Set();
  const out = lines.map((ln) => {
    const id = /^<\w+ id="([^"]+)"/.exec(ln)?.[1];
    if (id && id in overrides) {
      seen.add(id);
      return overrides[id];
    }
    return ln;
  });
  const extra = Object.keys(overrides).filter((k) => !seen.has(k)).map((k) => overrides[k]);
  if (extra.length) out.splice(out.length - 1, 0, ...extra);
  return out.join('\n');
}

/** Góc áo choàng (xương phụ trễ 1 khung): nhún/nhấc/nghiêng khung TRƯỚC làm áo choàng văng. */
const capeOf = (p) => Math.max(-9, Math.min(9, (p.bob ?? 0) * 1.2 + (p.lift ?? 0) * 0.3 + (p.tilt ?? 0) * 1.5 + (p.head ?? 0) * 0.3));
const withLag = (poses, loop) =>
  poses.map((p, i) => {
    const prev = poses[i > 0 ? i - 1 : loop ? poses.length - 1 : 0];
    return { ...p, cape: capeOf(prev), tail: capeOf(prev) };
  });

const DEFAULT_VARIANT = {
  shoulderX: 32.4,
  frontTorso: () => '<use href="#mg-torsoF"/>',
  frontHead: (down) => `<use href="#${down ? 'mg-headF' : 'mg-headB'}"/>`,
  frontPoses: (poses) => poses,
  defs: {},
};

/**
 * Dựng toàn bộ khung SVG + spec cho 1 atlas Pháp sư.
 * @param {{ atlas: string, side: object, shoulderX?: number, frontTorso?: Function, frontHead?: Function, frontPoses?: Function, defs?: Record<string,string> }} variant
 */
export function buildMage(variant) {
  V = { ...DEFAULT_VARIANT, ...variant };
  SIDE = V.side;
  PFX = SIDE.prefix;
  // Bộ phận mg-* (ghi đè theo biến thể) + nguyên khối defs của dải khung (mmA-*/mfA-*).
  DEFS = mergeDefs(BASE_DEFS, V.defs) + SIDE.defs;
  generate(V.atlas);
}

function generate(atlas) {
  const frames = {};
  const F = (poses, v, loop) => withLag(V.frontPoses(poses, loop), loop).map((p) => frontFrame(p, v));
  for (const v of ['down', 'up']) {
    frames[`idle_${v}`] = F(idleFront(v), v, true);
    frames[`run_${v}`] = F(runFront(v), v, true);
    frames[`attack_wand_${v}`] = F(wandFront(v), v, false);
    frames[`skill_cast_${v}`] = F(skillFront(v), v, false);
    frames[`block_${v}`] = F(blockFront(v), v, false);
    frames[`hurt_${v}`] = F(hurtFront(v), v, false);
    frames[`idle_scepter_${v}`] = F(idleScepterFront(v), v, true);
    frames[`run_scepter_${v}`] = F(runScepterFront(v), v, true);
    frames[`attack_scepter_${v}`] = F(attackScepterFront(v), v, false);
    frames[`skill_scepter_${v}`] = F(skillScepterFront(v), v, false);
  }
  frames.idle_side = SIDE.idle.map(sideFrame);
  frames.run_side = SIDE.run.map(sideFrame);
  frames.attack_wand_side = sideWand().map(sideFrame);
  frames.skill_cast_side = sideSkill().map(sideFrame);
  frames.block_side = sideBlock().map(sideFrame);
  frames.hurt_side = SIDE.hurt.map(sideFrame);
  frames.idle_scepter_side = sideScepterIdle().map(sideFrame);
  frames.run_scepter_side = sideScepterRun().map(sideFrame);
  frames.attack_scepter_side = sideScepterAttack().map(sideFrame);
  frames.skill_scepter_side = sideScepterSkill().map(sideFrame);
  frames.rescued_down = F(rescuedDown(), 'down', false);
  frames.levelup_down = F(levelupDown(), 'down', false);

  for (const [clip, c] of Object.entries(CLIPS)) {
    for (const fc of c.facings) {
      const list = frames[`${clip}_${fc}`];
      if (!list || list.length !== c.frames) throw new Error(`${clip}_${fc}: sinh ${list?.length ?? 0} khung, spec cần ${c.frames}`);
    }
  }
  const outDir = join(ART, 'sprites', atlas);
  rmSync(outDir, { recursive: true, force: true });
  let n = 0;
  for (const dir of Object.keys(frames).sort()) {
    mkdirSync(join(outDir, dir), { recursive: true });
    frames[dir].forEach((svg, i) => {
      writeFileSync(join(outDir, dir, `${String(i).padStart(2, '0')}.svg`), svg);
      n++;
    });
  }
  mkdirSync(join(ART, 'spec'), { recursive: true });
  writeFileSync(join(ART, 'spec', `${atlas}.json`), JSON.stringify({ atlas, bundle: 'core', clips: CLIPS }, null, 2) + '\n');
  console.log(`✓ ${atlas}: ${n} khung SVG → art/sprites/${atlas}/, spec → art/spec/${atlas}.json`);
}
