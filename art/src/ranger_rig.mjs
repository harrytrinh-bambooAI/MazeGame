// Rig Xạ thủ dùng chung cho ranger_m (nam) và ranger_f (nữ): bộ phận có tham số → khung SVG 128×128.
// Dựng theo cách của guardian_rig.mjs nhưng là file riêng (không import/sửa rig Hộ vệ → atlas guardian_* giữ nguyên).
// Biến thể chỉ đổi đầu/tóc/thân (DEFS ghi đè theo id) + xương bím trễ 1 khung (Design/_kit/DECISIONS.md).
// Gọi: buildRanger({ atlas, side, ... }).
//
// Nguồn thiết kế:
//  - Design/02-nhan-vat/2-xa-thu/nam/ranger-male.dc.html — phương án A "Trinh sát Rừng" (ĐÃ CHỐT): bộ phận rmA-* (chép nguyên)
//    + tư thế hướng ngang (ranger_m.side.json, trích "Dải khung · phương án A"); mặt trước/lưng vẽ lại thành bộ phận rig
//    (rF-* / rB-*) theo hình 3 hướng rm-a-front / rm-a-back (tỉ lệ ½ đơn vị bảng).
//  - Design/02-nhan-vat/2-xa-thu/ranger-skills.dc.html — đánh thường cung (khung 2–3 kéo dây, khung 4 nhả), súng 4 · 18,
//    Tên Xuyên Lá skill-cast 8 · 12 (khung 2–4 vòng sáng thu lại, khung 5 nhả, giật lùi 2 khung).
//  - Design/10-hoat-anh-hieu-ung/animation-sheet.dc.html — chuẩn số khung, block 4 · 16, run_2h (cung) / run_1h (súng + khiên).
//  - Design/07-trang-bi/1-vu-khi/weapons.dc.html — cung 2 tay (không khiên), súng ánh sáng 1 tay + khiên.
//  - Design/_kit/DECISIONS.md — khiên Xạ thủ thân #2E8B57 / mặt tối #1F6B42 / neon + lõi #FF7A1A; khiên tay gần,
//    vũ khí tay xa; cung: tay xa cầm cung, tay gần kéo dây; đạn súng trắng viền cyan; hiệu ứng nghề = chữ V cam.
// Đơn vị: "đơn vị thiết kế" (gốc = giữa hai chân trên mặt đất, y âm hướng lên), thu nhỏ SCALE khi xuất.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hdOutline, hdShadeDefs } from './hero_hd.mjs'; // lớp hoàn thiện Full HD (K-251227-153)
/** Màu giáp/vải được đổ bóng mềm (neon, da, mực giữ phẳng) — K-251227-153. */
const HD_R = ['#2E8B57', '#1F6B42', '#1F5F38', '#1A4F30', '#3BA56A', '#232A45', '#5B6478', '#8C97AD', '#4A5266', '#6B4A3A', '#3A2A22'];

const HERE = dirname(fileURLToPath(import.meta.url));
const ART = resolve(HERE, '..');

/** Biến thể đang dựng (đặt bởi buildRanger). */
let V;
let SIDE;
let DEFS;

const SCALE = 0.6;
const ANCHOR = { x: 64, y: 112 };
const INK = '#14122B';
const OR = '#FF7A1A';
const GOLD = '#FFD23F';
const CYAN = '#2DE2FF';
const LIME = '#9BFF3C';

/** Bảng Hoạt ảnh (số khung CHUẨN) + bảng Kỹ năng Xạ thủ. Cung = bộ clip mặc định; súng + khiên = bộ *_gun (+ block). */
export const CLIPS = {
  idle: { fps: 12, loop: true, facings: ['down', 'side', 'up'], frames: 4 },
  run: { fps: 12, loop: true, facings: ['down', 'side', 'up'], frames: 8, events: { 0: 'step', 4: 'step' } },
  attack_bow: { fps: 14, loop: false, facings: ['down', 'side', 'up'], frames: 6, events: { 3: 'release' } },
  skill_bow: { fps: 12, loop: false, facings: ['down', 'side', 'up'], frames: 8, events: { 4: 'release' } },
  idle_gun: { fps: 12, loop: true, facings: ['down', 'side', 'up'], frames: 4 },
  run_gun: { fps: 12, loop: true, facings: ['down', 'side', 'up'], frames: 8, events: { 0: 'step', 4: 'step' } },
  attack_gun: { fps: 18, loop: false, facings: ['down', 'side', 'up'], frames: 4, events: { 1: 'release' } },
  // Pháo + Nỏ (Harry 27/12 "Bơ có thêm vũ khí Pháo và Nỏ", K-251227-153): clip MỚI, clip cũ giữ nguyên tên/khung.
  idle_cannon: { fps: 12, loop: true, facings: ['down', 'side', 'up'], frames: 4 },
  run_cannon: { fps: 12, loop: true, facings: ['down', 'side', 'up'], frames: 8, events: { 0: 'step', 4: 'step' } },
  attack_cannon: { fps: 14, loop: false, facings: ['down', 'side', 'up'], frames: 6, events: { 2: 'release' } },
  idle_crossbow: { fps: 12, loop: true, facings: ['down', 'side', 'up'], frames: 4 },
  run_crossbow: { fps: 12, loop: true, facings: ['down', 'side', 'up'], frames: 8, events: { 0: 'step', 4: 'step' } },
  attack_crossbow: { fps: 16, loop: false, facings: ['down', 'side', 'up'], frames: 5, events: { 1: 'release' } },
  // Động tác TUNG CHIÊU riêng (K-251227-180): đứng tấn rộng ngắm + nạp vòng sáng k1–3, nhả chỉ số 4, giật lùi mạnh 2 khung.
  skill_gun: { fps: 12, loop: false, facings: ['down', 'side', 'up'], frames: 8, events: { 4: 'release' } },
  skill_crossbow: { fps: 12, loop: false, facings: ['down', 'side', 'up'], frames: 8, events: { 4: 'release' } },
  skill_cannon: { fps: 12, loop: false, facings: ['down', 'side', 'up'], frames: 8, events: { 4: 'release' } },
  block: { fps: 16, loop: false, facings: ['down', 'side', 'up'], frames: 4, events: { 2: 'block' } },
  hurt: { fps: 12, loop: false, facings: ['down', 'side', 'up'], frames: 2 },
  rescued: { fps: 12, loop: false, facings: ['down'], frames: 6 },
  levelup: { fps: 12, loop: false, facings: ['down'], frames: 8 },
};

// ───────────────────────── Bộ phận (defs) ─────────────────────────
/** Bộ phận vẽ ở tỉ lệ bảng 3 hướng (gấp đôi đơn vị rig): bọc scale ½, nhân nét ×1,5 để nét ra ~3 như rig ngang. */
export const half = (id, tx, ty, inner, sw = 6) =>
  `<g id="${id}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"><g transform="scale(0.5) translate(${tx},${ty})">${inner.replace(
    /stroke-width="([\d.]+)"/g,
    (_, n) => `stroke-width="${+(n * 1.5).toFixed(2)}"`,
  )}</g></g>`;

// Mặt trước (hướng xuống) — theo rm-a-front.
const F_TORSO = `<path d="M-58 -208 L0 -208 L0 -110 L-30 -110 L-42 -150 Z" fill="#2E8B57"/><path d="M0 -208 L58 -208 L42 -150 L30 -110 L0 -110 Z" fill="#1F6B42"/><path d="M-40 -196 L0 -196 L0 -156 L-30 -156 Z" fill="#3BA56A" stroke-width="3"/><path d="M0 -196 L40 -196 L30 -156 L0 -156 Z" fill="#2E8B57" stroke-width="3"/><path d="M-32 -126 L32 -126 L30 -108 L-30 -108 Z" fill="#232A45" stroke-width="3"/><path d="M-8 -127 L8 -127 L6 -107 L-6 -107 Z" fill="${OR}" stroke-width="2.5"/><path d="M-30 -146 L-12 -132 M30 -146 L12 -132" stroke="${OR}" stroke-width="3"/><path d="M-32 -222 L32 -222 L36 -204 L-36 -204 Z" fill="${OR}"/>`;
const F_BEHIND = `<path d="M28 -258 L62 -246 L52 -196 L20 -206 Z" fill="#6B4A3A"/><path d="M26 -214 L72 -234 L66 -212 L30 -200 Z" fill="${OR}"/>`;
const F_FLETCH = `<path d="M36 -258 L40 -280 L46 -258 Z M50 -252 L58 -272 L60 -250 Z" fill="${GOLD}" stroke-width="2"/>`;
const HOOD_BACK = `<path d="M-54 -232 L-48 -292 L0 -322 L48 -292 L54 -232 L32 -212 L-32 -212 Z" fill="#1F6B42"/>`;
const HOOD_RIM = `<path d="M-50 -290 L0 -322 L50 -290 L46 -268 L0 -298 L-46 -268 Z" fill="#2E8B57"/><path d="M-44 -282 L0 -310 L44 -282" fill="none" stroke="${OR}" stroke-width="2.5"/>`;
const EYES = `<path d="M-27 -248 L-10 -244 L-12 -238 L-25 -240 Z M27 -248 L10 -244 L12 -238 L25 -240 Z" fill="#FFFFFF" stroke-width="2"/><circle cx="-15" cy="-242" r="2.8" fill="${INK}" stroke="none"/><circle cx="17" cy="-242" r="2.8" fill="${INK}" stroke="none"/><path d="M-34 -235 L-24 -232 M34 -235 L24 -232" stroke="${OR}" stroke-width="3" stroke-linecap="round"/><path d="M-8 -226 L5 -226 L12 -231" fill="none" stroke-width="3" stroke-linecap="round"/>`;
const F_HEAD_M = `${HOOD_BACK}<path d="M-34 -278 L34 -278 L38 -244 L22 -216 L-22 -216 L-38 -244 Z" fill="#F1C6A0"/><path d="M8 -276 L32 -276 L36 -244 L21 -218 L8 -218 Z" fill="#D9A47C" stroke="none"/><path d="M-36 -280 L36 -280 L36 -268 L24 -272 L14 -262 L4 -272 L-10 -264 L-20 -272 L-36 -266 Z" fill="#3A2A22" stroke-width="3"/>${HOOD_RIM}<path d="M-30 -260 L-8 -252 L-8 -247 L-30 -254 Z M30 -260 L8 -252 L8 -247 L30 -254 Z" fill="${INK}" stroke="none"/>${EYES}`;
// Lưng — theo rm-a-back.
const B_TORSO = `<path d="M-26 -214 L-72 -234 L-66 -212 L-30 -200 Z" fill="${OR}"/><path d="M-58 -208 L0 -208 L0 -110 L-30 -110 L-42 -150 Z" fill="#1F6B42"/><path d="M0 -208 L58 -208 L42 -150 L30 -110 L0 -110 Z" fill="#2E8B57"/><path d="M-32 -126 L32 -126 L30 -108 L-30 -108 Z" fill="#232A45" stroke-width="3"/><path d="M-40 -190 L-6 -210 L34 -118 L4 -106 Z" fill="#6B4A3A"/><path d="M-26 -176 L6 -194 L12 -182 L-20 -164 Z" fill="#232A45" stroke-width="3"/><path d="M-36 -194 L-44 -216 L-28 -202 Z M-22 -202 L-26 -224 L-14 -208 Z" fill="${GOLD}" stroke-width="2"/>`;
const B_HEAD = `<path d="M-48 -232 L-50 -290 L0 -324 L50 -290 L48 -232 L26 -212 L-26 -212 Z" fill="#2E8B57"/><path d="M4 -318 L46 -290 L44 -234 L24 -215 L4 -215 Z" fill="#1F6B42" stroke="none"/><path d="M-48 -232 L-50 -290 L0 -324 L50 -290 L48 -232 L26 -212 L-26 -212 Z" fill="none"/><path d="M0 -318 L0 -216" stroke="${OR}" stroke-width="2.5"/>`;
const pad = (sx, fill, hi) =>
  `<path d="M${-80 * sx} -214 L${-50 * sx} -222 L${-42 * sx} -188 L${-74 * sx} -180 Z" fill="${fill}"/>${hi ? `<path d="M${-78 * sx} -212 L${-52 * sx} -219" stroke="#DDE6F5" stroke-width="3" stroke-linecap="round"/>` : ''}`;

/** Bộ phận chuẩn (nam). Mỗi dòng 1 định nghĩa; biến thể ghi đè theo id (giữ nguyên thứ tự dòng). */
export const BASE_DEFS = `
<radialGradient id="rmA-core"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.35" stop-color="${OR}" stop-opacity="0.9"/><stop offset="1" stop-color="${OR}" stop-opacity="0"/></radialGradient>
<radialGradient id="rmA-bubble"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="0.7" stop-color="${OR}" stop-opacity="0.12"/><stop offset="1" stop-color="${OR}" stop-opacity="0.45"/></radialGradient>
<radialGradient id="r-cyan"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.45" stop-color="${CYAN}" stop-opacity="0.9"/><stop offset="1" stop-color="${CYAN}" stop-opacity="0"/></radialGradient>
<linearGradient id="rmA-col" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${GOLD}" stop-opacity="0"/><stop offset="0.3" stop-color="${GOLD}" stop-opacity="0.75"/><stop offset="0.5" stop-color="#FFF6C8" stop-opacity="0.95"/><stop offset="0.7" stop-color="${GOLD}" stop-opacity="0.75"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></linearGradient>
<linearGradient id="r-fadeup" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.55" stop-color="#FFFFFF"/><stop offset="1" stop-color="#000000"/></linearGradient>
<mask id="r-colmask" maskUnits="userSpaceOnUse" x="-60" y="-200" width="120" height="210"><rect x="-60" y="-200" width="120" height="210" fill="url(#r-fadeup)"/></mask>
<filter id="rmA-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5"/></filter>
<filter id="r-shadowblur" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="1.2"/></filter>
${hdOutline('r-outline', INK)}
<filter id="r-rim" x="-25%" y="-25%" width="150%" height="150%"><feComponentTransfer in="SourceAlpha" result="a"><feFuncA type="linear" slope="5" intercept="-3"/></feComponentTransfer><feMorphology in="a" operator="dilate" radius="2.8" result="d"/><feFlood flood-color="#FF4D2E"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<g id="rmA-corehex" stroke="${INK}" stroke-linejoin="round"><path d="M0 -5 L4.5 -2.5 L4.5 2.5 L0 5 L-4.5 2.5 L-4.5 -2.5 Z" fill="${OR}" stroke-width="2.5"/><path d="M0 -2.4 L2.1 -1.2 L2.1 1.2 L0 2.4 L-2.1 1.2 L-2.1 -1.2 Z" fill="#FFFFFF" stroke="none"/></g>
<g id="rmA-thigh-n" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-7 -3 L7 -3 L6.5 25 L-6.5 25 Z" fill="#1F5F38"/><path d="M3 12 L4 21" stroke="${OR}" stroke-width="2" stroke-linecap="round"/></g>
<g id="rmA-shin-n" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-6.5 -1 L6.5 -1 L7 12 L-7 12 Z" fill="#1F5F38"/><path d="M-7.5 9 L7.5 9 L8 23 L-8 23 Z" fill="#5B6478"/><path d="M-7.5 9 L7.5 9 L7.8 13.5 L-7.8 13.5 Z" fill="#DDE6F5" stroke-width="2"/></g>
<g id="rmA-foot-n" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-8 -3 L7 -3 L14 1 L17 8 L-9 8 Z" fill="#5B6478"/><path d="M-9 5 L17 5 L17 8 L-9 8 Z" fill="#232A45" stroke-width="2"/></g>
<g id="rmA-uarm-n" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-5 -3 L5 -3 L4.5 17 L-4.5 17 Z" fill="#232A45"/></g>
<g id="rmA-farm-n" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-5 -1 L5 -1 L6.5 13 L-6.5 13 Z" fill="#2E8B57"/><path d="M-5.5 9 L5.5 9" stroke="${OR}" stroke-width="2"/></g>
<g id="rmA-fist-n" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M-5.5 -5 L5.5 -5 L6.5 4 L3 6.5 L-5.5 5.5 Z" fill="#232A45"/></g>
<g id="rmA-pad-n" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-10 -9 L6 -10 L8.5 4 L-8 7 Z" fill="#8C97AD"/><path d="M-8.5 -7.5 L5 -8.5" stroke="#DDE6F5" stroke-width="2" stroke-linecap="round"/></g>
<g id="rmA-thigh-f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-7 -3 L7 -3 L6.5 25 L-6.5 25 Z" fill="#1A4F30"/><path d="M3 12 L4 21" stroke="${OR}" stroke-width="2" stroke-linecap="round"/></g>
<g id="rmA-shin-f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-6.5 -1 L6.5 -1 L7 12 L-7 12 Z" fill="#1A4F30"/><path d="M-7.5 9 L7.5 9 L8 23 L-8 23 Z" fill="#4A5266"/><path d="M-7.5 9 L7.5 9 L7.8 13.5 L-7.8 13.5 Z" fill="#8C97AD" stroke-width="2"/></g>
<g id="rmA-foot-f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-8 -3 L7 -3 L14 1 L17 8 L-9 8 Z" fill="#4A5266"/><path d="M-9 5 L17 5 L17 8 L-9 8 Z" fill="#232A45" stroke-width="2"/></g>
<g id="rmA-uarm-f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-5 -3 L5 -3 L4.5 17 L-4.5 17 Z" fill="#232A45"/></g>
<g id="rmA-farm-f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-5 -1 L5 -1 L6.5 13 L-6.5 13 Z" fill="#1F6B42"/><path d="M-5.5 9 L5.5 9" stroke="${OR}" stroke-width="2"/></g>
<g id="rmA-fist-f" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M-5.5 -5 L5.5 -5 L6.5 4 L3 6.5 L-5.5 5.5 Z" fill="#232A45"/></g>
<g id="rmA-pad-f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-10 -9 L6 -10 L8.5 4 L-8 7 Z" fill="#5B6478"/><path d="M-8.5 -7.5 L5 -8.5" stroke="#8C97AD" stroke-width="2" stroke-linecap="round"/></g>
<g id="rmA-torso" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-20 -56 L-10 -60 L-3 -18 L-13 -15 Z" fill="#6B4A3A"/><path d="M-17.5 -58 L-15.6 -67 L-13 -58 Z M-12 -61 L-9 -69 L-7.4 -60 Z" fill="${GOLD}" stroke-width="2"/><path d="M-14.5 -44 L12 -45 L16 -36 L13 -17.5 L10 1 L-11 1 L-13.8 -17.5 Z" fill="#2E8B57"/><path d="M-13.8 -43 L-3 -44 L-3 1 L-11 1 L-13 -17.5 Z" fill="#1F6B42" stroke="none"/><path d="M-14.5 -44 L12 -45 L16 -36 L13 -17.5 L10 1 L-11 1 L-13.8 -17.5 Z" fill="none"/><path d="M0 -40 L13 -39 L13 -32 L2 -30 Z" fill="#3BA56A" stroke-width="2"/><path d="M-12 -7 L11 -7 L10.5 2 L-11.5 2 Z" fill="#232A45" stroke-width="2.5"/><path d="M6 -7.5 L10.5 -7.5 L10 2.5 L6 2.5 Z" fill="${OR}" stroke-width="2"/><path d="M-12 -51 L11 -51 L12.5 -42 L-13 -42 Z" fill="${OR}"/></g>
<g id="rmA-head"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-16.7 -7.9 L-17.6 -33.4 L1.8 -47.5 L18.5 -34.3 L14.1 -11.4 L-2.6 0.9 Z" fill="#1F6B42"/><path d="M-10.6 -29 L14.1 -29 L17.6 -16.7 L15.8 -9.7 L12.3 -1.8 L-5.3 -0.9 L-11.4 -11.4 Z" fill="#F1C6A0"/><path d="M-9.7 -27.3 L-1.8 -27.3 L-1.8 -2.6 L-4.4 -2.2 L-10.1 -11.4 Z" fill="#D9A47C" stroke="none"/><path d="M-2.6 -29.9 L15.8 -29 L15.8 -24.6 L11.4 -25.5 L7.9 -22 L4.4 -25.5 L-2.6 -23.8 Z" fill="#3A2A22" stroke-width="2"/><path d="M-15.8 -33.4 L1.8 -47.5 L18.5 -35.2 L16.7 -26.4 L1.8 -37 L-12.3 -23.8 L-12.3 -9.7 L-16.7 -7.9 Z" fill="#2E8B57"/></g><path d="M-12.3 -23.8 L1.8 -37 L16.7 -26.4" fill="none" stroke="${OR}" stroke-width="1.5"/><path d="M6.2 -19.4 L14.9 -16.7 L14.9 -15 L6.2 -17.6 Z" fill="${INK}"/><path d="M7.5 -15 L14.5 -13.2 L13.6 -10.6 L8.4 -11.4 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><circle cx="12.3" cy="-12.6" r="1.3" fill="${INK}"/><path d="M5.3 -8.8 L9.7 -7.5" stroke="${OR}" stroke-width="2" stroke-linecap="round"/><path d="M11.4 -5.3 L16.3 -6.6" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
<g id="rmA-sec" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M2 -4 L-14 -6 L-28 -3 L-21 0 L-27 6 L-13 4 L2 4 Z" fill="${OR}"/><path d="M-2 -1 L-18 -2" stroke="#FFB27A" stroke-width="1.5"/></g>
<g id="rmA-bow"><path d="M-5 -36 L-5 36" stroke="${GOLD}" stroke-width="5" opacity="0.5" filter="url(#rmA-blur)"/><path d="M-5 -36 L-5 36" stroke="${GOLD}" stroke-width="1.8"/><g stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M-6 -37 L0 -36 L8 -18 L4 0 L8 18 L0 36 L-6 37 L-3 32 L3 17 L-1 0 L3 -17 L-3 -32 Z" fill="#232A45"/></g><path d="M5 -16 L1.5 0 L5 16" fill="none" stroke="${OR}" stroke-width="2.4"/></g>
<g id="rmA-bowd"><g stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M-6 -37 L0 -36 L8 -18 L4 0 L8 18 L0 36 L-6 37 L-3 32 L3 17 L-1 0 L3 -17 L-3 -32 Z" fill="#232A45"/></g><path d="M5 -16 L1.5 0 L5 16" fill="none" stroke="${OR}" stroke-width="2.4"/></g>
<g id="rmA-arrow" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"><path d="M-26 -1.5 L0 -1.5 L0 1.5 L-26 1.5 Z" fill="#FFF3C4"/><path d="M0 -4.5 L9 0 L0 4.5 Z" fill="${OR}"/><path d="M-24 0 L-31 -5.5 L-20 -1.5 Z M-24 0 L-31 5.5 L-20 1.5 Z" fill="${GOLD}"/></g>
<g id="r-arrowP"><path d="M-30 0 L10 0" stroke="${OR}" stroke-width="7" opacity="0.55" filter="url(#rmA-blur)"/><g stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"><path d="M-28 -2 L0 -2 L0 2 L-28 2 Z" fill="${GOLD}"/><path d="M0 -6 L13 0 L0 6 L2.5 0 Z" fill="${OR}"/><path d="M-22 0 C-26 -9 -33 -9 -36 -7 C-32 -4 -27 -2 -22 0 Z M-22 0 C-26 9 -33 9 -36 7 C-32 4 -27 2 -22 0 Z" fill="${LIME}"/></g><path d="M-26 -0.6 L-2 -0.6" stroke="#FFFFFF" stroke-width="1" opacity="0.9"/></g>
<g id="rmA-gun"><g transform="translate(3,-8)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M-6 -6 L0 -12 L5 -12 L3 -6 Z" fill="${OR}"/><path d="M-11 -2 L-7 -7 L14 -6 L18 -2 L18 4 L14 6 L2 6 L0 13 L-7 13 L-5 6 L-11 5 Z" fill="#2E8B57"/><path d="M2 6 L14 6 L18 4 L18 1 L2 2 Z" fill="#1F6B42" stroke="none"/><path d="M4 -5 L4 5 M8 -5 L8 5" stroke="${OR}" stroke-width="2"/><path d="M17 -5 L23 -5 L25 0 L23 5 L17 5 Z" fill="#232A45"/><ellipse cx="24.5" cy="0" rx="2.5" ry="5.5" fill="${CYAN}"/></g></g>
<g id="rmA-cannon"><g transform="translate(2,-10)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M-4 7 L4 7 L2 15 L-6 15 Z" fill="#232A45"/><path d="M-22 -8 L-15 -9.5 L-15 9.5 L-22 8 Z" fill="#232A45"/><path d="M-15 -7.5 L26 -7.5 L26 7.5 L-15 7.5 Z" fill="#2E8B57"/><path d="M-15 1.5 L26 1.5 L26 7.5 L-15 7.5 Z" fill="#1F6B42" stroke="none"/><path d="M-15 -7.5 L26 -7.5 L26 7.5 L-15 7.5 Z" fill="none"/><path d="M-6 -7.5 L-6 7.5 M15 -7.5 L15 7.5" stroke="${OR}" stroke-width="2.5"/><path d="M-1 -7.5 L3 -13 L10 -13 L10 -7.5 Z" fill="${OR}" stroke-width="2"/><path d="M26 -10.5 L34 -10.5 L36.5 -6.5 L36.5 6.5 L34 10.5 L26 10.5 Z" fill="#5B6478"/><ellipse cx="35.5" cy="0" rx="2.6" ry="6.5" fill="${CYAN}"/><path d="M-12 -4.5 L22 -4.5" stroke="#8FE3B0" stroke-width="1.6" stroke-linecap="round"/></g></g>
<g id="rmA-xbow"><g transform="translate(2,-6)" stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"><path d="M14 -24 Q24 -14 19 -2 M14 24 Q24 14 19 2" fill="none" stroke-width="7"/><path d="M14 -24 Q24 -14 19 -2 M14 24 Q24 14 19 2" fill="none" stroke="#2E8B57" stroke-width="3.6"/><path d="M14 -24 L3 0 L14 24" fill="none" stroke="${GOLD}" stroke-width="1.8"/><path d="M-2 3 L4 3 L2 10 L-4 10 Z" fill="#232A45" stroke-width="2.5"/><path d="M-20 6 L-17 -2 L-14 -3 L23 -3 L25.5 0 L23 3 L-14 3 L-16 6 Z" fill="#6B4A3A" stroke-width="2.5"/><path d="M-4 -3 L23 -3 L23 -0.8 L-4 -0.8 Z" fill="#232A45" stroke-width="1.5"/><path d="M3 -3.4 L25 -3.4" stroke="#FFF3C4" stroke-width="2.2"/><path d="M25 -6.4 L31 -3.4 L25 -0.4 Z" fill="${OR}" stroke-width="1.5"/></g></g>
<g id="rmA-xbowE"><g transform="translate(2,-6)" stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"><path d="M14 -24 Q24 -14 19 -2 M14 24 Q24 14 19 2" fill="none" stroke-width="7"/><path d="M14 -24 Q24 -14 19 -2 M14 24 Q24 14 19 2" fill="none" stroke="#2E8B57" stroke-width="3.6"/><path d="M14 -24 L17 0 L14 24" fill="none" stroke="${GOLD}" stroke-width="1.8"/><path d="M-2 3 L4 3 L2 10 L-4 10 Z" fill="#232A45" stroke-width="2.5"/><path d="M-20 6 L-17 -2 L-14 -3 L23 -3 L25.5 0 L23 3 L-14 3 L-16 6 Z" fill="#6B4A3A" stroke-width="2.5"/><path d="M-4 -3 L23 -3 L23 -0.8 L-4 -0.8 Z" fill="#232A45" stroke-width="1.5"/></g></g>
<g id="rmA-shield" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M1 -22 L12 -13 L12 13 L1 22 L-9 13 L-9 -13 Z" fill="#2E8B57"/><path d="M1 -22 L12 -13 L12 13 L1 22 Z" fill="#1F6B42" stroke-width="2"/><path d="M1 -22 L12 -13 L11 -9.5 L1 -17.5 L-8 -9.5 L-9 -13 Z" fill="#8C97AD" stroke-width="2"/><path d="M1 -14 L7.5 -8.5 L7.5 8.5 L1 14 L-5 8.5 L-5 -8.5 Z" fill="none" stroke="${OR}" stroke-width="2.5"/><path d="M1.5 -6.5 L5 0 L1.5 6.5 L-2 0 Z" fill="${OR}" stroke-width="2"/></g>

${half('rF-torso', 0, 110, F_TORSO)}
${half('rF-behind', 0, 110, F_BEHIND)}
${half('rF-fletch', 0, 110, F_FLETCH)}
${half('rF-head', 0, 212, F_HEAD_M)}
${half('rB-torso', 0, 110, B_TORSO)}
${half('rB-head', 0, 212, B_HEAD)}
${half('rF-pad-l', 61, 201, pad(1, '#8C97AD', true))}
${half('rF-pad-r', -61, 201, pad(-1, '#5B6478', false))}
${half('rB-pad-l', 61, 201, pad(1, '#5B6478', false))}
${half('rB-pad-r', -61, 201, pad(-1, '#8C97AD', true))}
<g id="rF-uarm" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-5.5 -2 L5.5 -2 L5 22 L-5 22 Z" fill="#232A45"/></g>
<g id="rF-farm-l" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-6 -1 L6 -1 L6.5 17 L-6.5 17 Z" fill="#2E8B57"/><path d="M-5.5 11 L5.5 11" stroke="${OR}" stroke-width="2"/></g>
<g id="rF-farm-r" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-6 -1 L6 -1 L6.5 17 L-6.5 17 Z" fill="#1F6B42"/><path d="M-5.5 11 L5.5 11" stroke="${OR}" stroke-width="2"/></g>
<g id="rF-fist" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M-6.5 -5.5 L6.5 -5.5 L7 5 L-7 5 Z" fill="#232A45"/></g>
<g id="rF-thigh-l" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-6.5 -1 L6.5 -1 L6 19 L-6 19 Z" fill="#1F5F38"/><path d="M-1 3 L-2 13" stroke="${OR}" stroke-width="2" stroke-linecap="round"/></g>
<g id="rF-thigh-r" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-6.5 -1 L6.5 -1 L6 19 L-6 19 Z" fill="#1F5F38"/><path d="M1 3 L2 13" stroke="${OR}" stroke-width="2" stroke-linecap="round"/></g>
<g id="rF-shin-l" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-6 2 L6 2 L6.5 16 L-6.5 16 Z" fill="#1F5F38"/><path d="M-7.5 -4 L7.5 -4 L7 6 L-7 6 Z" fill="#8C97AD" stroke-width="2.5"/></g>
<g id="rF-shin-r" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-6 2 L6 2 L6.5 16 L-6.5 16 Z" fill="#1F5F38"/><path d="M-7.5 -4 L7.5 -4 L7 6 L-7 6 Z" fill="#5B6478" stroke-width="2.5"/></g>
<g id="rF-boot-l" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-9 0 L9 0 L11 23 L-14 23 L-12 11 Z" fill="#5B6478"/><path d="M-9 0 L9 0 L9.5 4.5 L-10 4.5 Z" fill="#DDE6F5" stroke-width="2"/></g>
<g id="rF-boot-r" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-9 0 L9 0 L12 11 L14 23 L-11 23 Z" fill="#5B6478"/><path d="M-9 0 L9 0 L10 4.5 L-9.5 4.5 Z" fill="#DDE6F5" stroke-width="2"/></g>
<g id="rB-boot-l" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-9 0 L9 0 L11 23 L-14 23 L-12 11 Z" fill="#5B6478"/></g>
<g id="rB-boot-r" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-9 0 L9 0 L12 11 L14 23 L-11 23 Z" fill="#5B6478"/></g>
<g id="rB-shield" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M0 -22 L11 -13 L11 13 L0 22 L-11 13 L-11 -13 Z" fill="#1F6B42"/><path d="M-11 -13 L0 -22 L11 -13 L10 -9.5 L0 -17.5 L-10 -9.5 Z" fill="#8C97AD" stroke-width="2"/><path d="M-3.5 -10 L3.5 -10 L3.5 10 L-3.5 10 Z" fill="#5B6478" stroke-width="2.5"/><path d="M-8 16 L0 20 L8 16" fill="none" stroke="${OR}" stroke-width="2"/></g>
`;

// ───────────────────────── Tiện ích ─────────────────────────
const f1 = (n) => +n.toFixed(2);
const RAD = Math.PI / 180;
const use = (id, x, y, r = 0, extra = '') =>
  `<use href="#${id}" transform="translate(${f1(x)},${f1(y)})${r ? ` rotate(${f1(r)})` : ''}${extra}"/>`;
/** Góc xoay để bộ phận "treo dọc +y" chỉ theo vector (dx, dy). */
const rotTo = (dx, dy) => (Math.atan2(-dx, dy) * 180) / Math.PI;
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** IK hai đoạn: vai S → khuỷu → tay T. bend = +1/-1 chọn phía khuỷu. */
function ik(S, T, L1, L2, bend) {
  let d = dist(S, T);
  const dx = (T[0] - S[0]) / (d || 1), dy = (T[1] - S[1]) / (d || 1);
  d = Math.min(Math.max(d, Math.abs(L1 - L2) + 0.01), L1 + L2 - 0.01);
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  return [S[0] + a * dx - bend * h * dy, S[1] + a * dy + bend * h * dx];
}

function frameSvg({ body, fxBack = '', fxFront = '', shadow = 1, lift = 0, rim = false, opacity = 1, wrap = '' }) {
  const sh = `<ellipse cx="0" cy="0" rx="${f1(28 * shadow)}" ry="${f1(5 * shadow)}" fill="#000" opacity="${f1(0.3 * Math.min(1, shadow + 0.2))}" filter="url(#r-shadowblur)"/>`;
  const filt = rim ? 'r-rim' : 'r-outline';
  const inner = `${fxBack}<g transform="translate(0,${lift})"${opacity !== 1 ? ` opacity="${opacity}"` : ''}><g filter="url(#${filt})">${body}</g></g>${fxFront}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128"><defs>${hdShadeDefs(DEFS, HD_R, 'hdr')}</defs><g transform="translate(${ANCHOR.x},${ANCHOR.y}) scale(${SCALE})">${sh}${wrap ? `<g transform="${wrap}">${inner}</g>` : inner}</g></svg>\n`;
}

// ───────────────────────── Hiệu ứng dùng chung ─────────────────────────
/** Dây cung (tia sáng vàng) qua các điểm. */
const stringPath = (pts, op = 1) => {
  const d = `M${pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join(' L')}`;
  return `<g opacity="${op}"><path d="${d}" fill="none" stroke="${GOLD}" stroke-width="5" opacity="0.45" filter="url(#rmA-blur)"/><path d="${d}" fill="none" stroke="${GOLD}" stroke-width="1.8" stroke-linejoin="round"/></g>`;
};
/** Chữ V cam (motif nghề Xạ thủ) chỉ theo hướng ang (độ, 0 = phải). */
const chevron = (x, y, ang, s = 1, op = 1) =>
  `<path d="M${-6 * s} ${-7.8 * s} L0 0 L${-6 * s} ${7.8 * s}" transform="translate(${f1(x)},${f1(y)}) rotate(${ang})" fill="none" stroke="${OR}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
/** Chớp kim cương trắng (nhả dây / trúng). */
const diamond = (x, y, s = 1, stroke = GOLD) =>
  `<path d="M${f1(x)} ${f1(y - 10 * s)} L${f1(x + 3 * s)} ${f1(y - 3 * s)} L${f1(x + 10 * s)} ${f1(y)} L${f1(x + 3 * s)} ${f1(y + 3 * s)} L${f1(x)} ${f1(y + 10 * s)} L${f1(x - 3 * s)} ${f1(y + 3 * s)} L${f1(x - 10 * s)} ${f1(y)} L${f1(x - 3 * s)} ${f1(y - 3 * s)} Z" fill="#FFFFFF" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>`;
const glow = (x, y, r, grad = 'rmA-core', op = 1) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="url(#${grad})" opacity="${op}"/>`;
/** Vòng nạp cam thu lại quanh đầu tên (Tên Xuyên Lá, khung 2–4), k = 0..1 độ nạp. */
function chargeRing(x, y, r, k) {
  const sparks = [0, 1, 2, 3, 4, 5].map((i) => {
    const a = (i * 60 + k * 50) * RAD;
    const rr = r + 7 - k * 3;
    return `<circle cx="${f1(x + Math.cos(a) * rr)}" cy="${f1(y + Math.sin(a) * rr)}" r="${f1(1.6 + k)}" fill="${i % 2 ? LIME : GOLD}"/>`;
  });
  return `<g>${glow(x, y, r * 0.9 + 4, 'rmA-core', 0.6 + 0.4 * k)}<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="none" stroke="${OR}" stroke-width="${f1(6 + 2 * k)}" opacity="0.4" filter="url(#rmA-blur)"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="none" stroke="${OR}" stroke-width="2.5" stroke-dasharray="${f1(r * 0.9)} ${f1(r * 0.35)}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 0.55)}" fill="none" stroke="#FFF1C2" stroke-width="1.5" opacity="${f1(0.4 + 0.6 * k)}"/>${sparks.join('')}</g>`;
}
/** Lá năng lượng lime xoáy dọc đường bay (Tên Xuyên Lá). */
const leaf = (x, y, ang, s = 1) =>
  `<path d="M0 0 C${3 * s} ${-4 * s} ${9 * s} ${-4 * s} ${12 * s} 0 C${9 * s} ${4 * s} ${3 * s} ${4 * s} 0 0 Z" transform="translate(${f1(x)},${f1(y)}) rotate(${f1(ang)})" fill="${LIME}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`;
/** Chớp nòng súng: đĩa cyan + viên tia trắng viền cyan. */
const muzzle = (x, y, ang, s = 1) =>
  `<g>${glow(x, y, 11 * s, 'r-cyan')}<path d="M${f1(x)} ${f1(y - 9 * s)} L${f1(x + 4 * s)} ${f1(y)} L${f1(x)} ${f1(y + 9 * s)} L${f1(x - 2 * s)} ${f1(y)} Z" transform="rotate(${ang} ${f1(x)} ${f1(y)})" fill="#FFFFFF" stroke="${CYAN}" stroke-width="1.5"/></g>`;
const boltShot = (x, y, ang, trail = 16) =>
  `<g transform="translate(${f1(x)},${f1(y)}) rotate(${ang})"><path d="M${-trail} 0 L-6 0" stroke="${CYAN}" stroke-width="2.5" opacity="0.6" stroke-linecap="round"/><ellipse cx="0" cy="0" rx="7" ry="3.5" fill="#FFFFFF" stroke="${CYAN}" stroke-width="2"/></g>`;
const flyingArrow = (x, y, ang, s = 1, trail = 26) =>
  `<g transform="translate(${f1(x)},${f1(y)}) rotate(${ang})"><path d="M${-trail - 30} 0 L-28 0" stroke="${OR}" stroke-width="6" opacity="0.5" filter="url(#rmA-blur)"/><use href="#rmA-arrow" transform="scale(${s})"/></g>`;
const pierceShot = (x, y, ang) =>
  `<g transform="translate(${f1(x)},${f1(y)}) rotate(${ang})"><path d="M-62 0 L-30 0" stroke="${GOLD}" stroke-width="9" opacity="0.45" filter="url(#rmA-blur)"/><path d="M-60 0 L-30 0" stroke="${OR}" stroke-width="3" stroke-linecap="round"/>${leaf(-48, -7, -20)}${leaf(-38, 6, 160, 0.9)}${leaf(-58, 4, 200, 0.8)}<use href="#r-arrowP"/></g>`;

// ───────────────────────── Hướng ngang (side) ─────────────────────────
function sideBody(fr) {
  const torso = fr.layers.find((l) => l[0] === 'torso');
  return fr.layers
    .map((l) => {
      switch (l[0]) {
        case 'sec': {
          const [, x, y, r, s] = l;
          return `<g transform="translate(${x},${y}) rotate(${r})">${V.sideBack(torso, fr)}<use href="#rmA-sec" transform="translate(-9,-46) rotate(${s})"/></g>`;
        }
        case 'torso': {
          const [, x, y, r, hr, cr, co] = l;
          return `<g transform="translate(${x},${y}) rotate(${r})">${V.sideTorso()}<circle cx="12" cy="-30" r="${cr}" fill="url(#rmA-core)" opacity="${co}"/><use href="#rmA-corehex" transform="translate(12,-30)"/><g transform="translate(1,-46) rotate(${hr})">${V.sideHead()}</g></g>`;
        }
        case 'raw':
          return l[1];
        case 'arrowP':
          return use('r-arrowP', l[1], l[2], l[3]);
        default:
          return use(`rmA-${l[0]}`, l[1], l[2], l[3]);
      }
    })
    .join('');
}

function sideFrame(f) {
  return frameSvg({
    body: sideBody(f),
    fxBack: f.fxBack,
    fxFront: f.fxFront,
    shadow: f.shadow ?? 1,
    lift: f.lift ?? 0,
    rim: f.rim,
    wrap: f.dx ? `translate(${f.dx},0)` : '',
  });
}

const cloneFrame = (f) => ({ ...f, layers: f.layers.map((l) => [...l]) });
const isLeg = (l) => /^(thigh|shin|foot)-/.test(l[0]);
const SL1 = 16.9, SL2 = 17;

/** Đặt lại tay k ('n' gần / 'f' xa) theo IK tới điểm T. */
function solveSideArm(layers, k, T, bend = 1) {
  const get = (n) => layers.find((l) => l[0] === n);
  const ua = get(`uarm-${k}`);
  const S = [ua[1], ua[2]];
  const E = ik(S, T, SL1, SL2, bend);
  ua[3] = f1(rotTo(E[0] - S[0], E[1] - S[1]));
  get(`pad-${k}`)[3] = f1(ua[3] / 2);
  const fr = f1(rotTo(T[0] - E[0], T[1] - E[1]));
  Object.assign(get(`farm-${k}`), { 1: f1(E[0]), 2: f1(E[1]), 3: fr });
  Object.assign(get(`fist-${k}`), { 1: f1(T[0]), 2: f1(T[1]), 3: fr });
}

/** Tư thế súng + khiên từ một khung cung: bỏ cung, tay xa cầm súng, tay gần cầm khiên (khiên trước tay gần). */
function toGunPose(f, gunHand, gunAng, shieldHand, shieldAng = 0) {
  const g = cloneFrame(f);
  const keep = g.layers.filter((l) => !['bow', 'bowd', 'raw', 'arrow', 'gun', 'shield'].includes(l[0]));
  const order = ['sec', 'thigh-f', 'shin-f', 'foot-f', 'thigh-n', 'shin-n', 'foot-n', 'torso', 'uarm-f', 'pad-f', 'farm-f', 'gun', 'fist-f', 'uarm-n', 'farm-n', 'fist-n', 'shield', 'pad-n'];
  const layers = order.map((n) => (n === 'gun' ? ['gun', 0, 0, 0] : n === 'shield' ? ['shield', 0, 0, 0] : keep.find((l) => l[0] === n)));
  solveSideArm(layers, 'f', gunHand, 1);
  solveSideArm(layers, 'n', shieldHand, 1);
  const fist = layers.find((l) => l[0] === 'fist-f');
  Object.assign(layers.find((l) => l[0] === 'gun'), { 1: fist[1], 2: fist[2], 3: gunAng });
  const nf = layers.find((l) => l[0] === 'fist-n');
  Object.assign(layers.find((l) => l[0] === 'shield'), { 1: f1(nf[1] + 3), 2: f1(nf[2] - 2), 3: shieldAng });
  return { ...g, layers, fxFront: undefined };
}

/** idle_gun ngang: chân/thân idle, súng chúc xuống trước, khiên trước ngực (theo thế thủ của "attack · súng + khiên"). */
function sideIdleGun() {
  return SIDE.idle.map((f) => {
    const t = f.layers.find((l) => l[0] === 'torso');
    const b = t[2] + 51; // nhún
    return toGunPose(f, [16, -62 + b], 38 + b, [10, -71 + b * 0.6]);
  });
}

/** run_gun ngang: chân/thân run (run_1h), súng chĩa trước thấp, khiên trước ngực theo thân đổ người. */
function sideRunGun() {
  const sway = [0, -1, -2, -1, 0, 1, 2, 1];
  return SIDE.run.map((f, i) => {
    const t = f.layers.find((l) => l[0] === 'torso');
    const a = t[3] * RAD;
    const toW = ([x, y]) => [t[1] + x * Math.cos(a) - y * Math.sin(a), t[2] + x * Math.sin(a) + y * Math.cos(a)];
    const gun = toW([22, -22 + sway[i]]);
    const sh = toW([14, -19 - sway[i] * 0.5]);
    return { ...toGunPose(f, gun, 8 + sway[i] * 2, sh, t[3] * 0.4), fxBack: f.fxBack };
  });
}

/** Block ngang: từ idle_gun, đưa khiên (tay gần) lên trước mặt bằng IK, lóe khung 3 (chỉ số 2). */
function sideBlock() {
  const base = sideIdleGun();
  const keys = [
    { src: 1, hand: [18, -78], gun: [12, -64], ga: 50, sR: 0, tR: 2, dx: 0 },
    { src: 2, hand: [23, -88], gun: [10, -64], ga: 55, sR: -4, tR: -2, dx: 0 },
    { src: 2, hand: [21, -88], gun: [8, -63], ga: 58, sR: -8, tR: -6, dx: -3, flash: true },
    { src: 1, hand: [19, -80], gun: [12, -63], ga: 50, sR: -2, tR: 1, dx: -1 },
  ];
  return keys.map((k) => {
    const g = cloneFrame(base[k.src]);
    const get = (n) => g.layers.find((l) => l[0] === n);
    get('torso')[3] = k.tR;
    get('sec')[3] = k.tR;
    solveSideArm(g.layers, 'n', k.hand, -1);
    solveSideArm(g.layers, 'f', k.gun, 1);
    const ff = get('fist-f');
    Object.assign(get('gun'), { 1: ff[1], 2: ff[2], 3: k.ga });
    const nf = get('fist-n');
    Object.assign(get('shield'), { 1: f1(nf[1] + 3), 2: f1(nf[2] - 2), 3: k.sR });
    const sx = nf[1] + 3 + 14, sy = nf[2] - 2;
    return { ...g, dx: k.dx, fxFront: k.flash ? blockFlash(sx, sy) : undefined };
  });
}

/** Lóe khiên lục giác cam + kim cương trắng + chữ V bật ra (màu nghề Xạ thủ). */
function blockFlash(x, y, s = 1, dir = 0) {
  const hex = [0, 1, 2, 3, 4, 5].map((i) => {
    const a = (Math.PI / 3) * i + Math.PI / 6;
    return `${f1(x + 15 * s * Math.cos(a))} ${f1(y + 15 * s * Math.sin(a))}`;
  });
  const c = Math.cos(dir * RAD), si = Math.sin(dir * RAD);
  const at = (d, o) => [x + c * d - si * o, y + si * d + c * o];
  const v1 = at(22 * s, -12 * s), v2 = at(26 * s, 12 * s);
  return `<g><path d="M${hex.join(' L')} Z" fill="#FFFFFF" fill-opacity="0.4" stroke="${OR}" stroke-width="3.5" stroke-linejoin="round"/>${diamond(x, y, s)}${chevron(v1[0], v1[1], dir - 25, s)}${chevron(v2[0], v2[1], dir + 25, s * 0.85, 0.8)}</g>`;
}

/** skill_bow ngang (Tên Xuyên Lá): dải "attack · cung" + vòng nạp thu lại k2–4, nhả k5 (tên to + lá lime), giật lùi 2 khung. */
function sideSkillBow() {
  const A = SIDE.attack_bow;
  const arrowTip = (f) => {
    const a = f.layers.find((l) => l[0] === 'arrow');
    return [a[1] + 9 * Math.cos(a[3] * RAD), a[2] + 9 * Math.sin(a[3] * RAD)];
  };
  const big = (f) => {
    const g = cloneFrame(f);
    // Tên Xuyên Lá to hơn đánh thường: thay rmA-arrow bằng tên lá lime; bỏ quầng nạp nhỏ + chữ V (thay bằng vòng nạp).
    g.layers = g.layers.filter((l) => !(l[0] === 'raw' && /(<circle|stroke="#FF7A1A")/.test(l[1]))).map((l) => (l[0] === 'arrow' ? ['arrowP', l[1], l[2], l[3]] : l));
    return g;
  };
  const withRing = (f, r, k) => {
    const g = big(f);
    const [x, y] = arrowTip(f);
    g.fxFront = chargeRing(x + 4, y, r, k);
    return g;
  };
  const rel = cloneFrame(A[3]);
  rel.fxFront = `${pierceShot(76, -88, 0)}${diamond(31, -100, 1.1)}${chevron(40, -88, 0)}${glow(28, -88, 12)}`;
  const recoil = (dx, op) => ({ ...cloneFrame(A[4]), dx, fxFront: `${chevron(44, -88, 0, 1, op)}${chevron(54, -88, 0, 0.9, op * 0.6)}${leaf(60, -98, -30, 0.8)}` });
  return [
    A[0],
    withRing(A[1], 22, 0),
    withRing(A[2], 16, 0.5),
    withRing(A[2], 11, 1),
    { ...rel, dx: -8 },
    recoil(-8, 0.6),
    recoil(-6, 0.3),
    A[5],
  ];
}

// ───────────────────────── Hướng xuống / lên (rig mặt trước / lưng) ─────────────────────────
// Bảng 3 hướng vẽ to gấp đôi; bộ phận rF/rB đã thu ½. Cả thân thu thêm FRONT_S để chiều cao khớp hướng ngang (~144).
const FRONT_S = 0.9;
const HIP_Y = -55;
const SHOULDER_DY = -44;
const ARM_L1 = 20, ARM_L2 = 17;

/**
 * Tư thế mặt trước/lưng (viết cho hướng xuống; tay "main" = tay trái nhân vật cầm cung/súng, "off" = tay phải: kéo dây/khiên).
 * Xuống: main bên phải ảnh, off bên trái ảnh. Lên: ngược lại (hàm pose tự lật x).
 * main/off: { hand:[x,y], item:'bow'|'bowd'|'gun'|'shield'|null, ang, s, front, behind }.
 * extra: SVG vẽ ngay sau vũ khí (dây cung, tên), cùng hệ tọa độ (đã cộng nhún).
 */
function frontPose(p, view) {
  const P = { bob: 0, tilt: 0, head: 0, core: [12, 0.85], legs: { l: { x: -14, lift: 0 }, r: { x: 14, lift: 0 } }, ...p };
  const bob = P.bob;
  const hipY = HIP_Y + bob;
  const down = view === 'down';
  const legSvg = (side) => {
    const L = P.legs[side];
    const hip = [side === 'l' ? -11 : 11, hipY];
    const ankle = [L.x, -L.lift - 23];
    const knee = [(hip[0] + ankle[0]) / 2 + (side === 'l' ? -1.5 : 1.5), hip[1] + (ankle[1] - hip[1]) * 0.55];
    const t = dist(hip, knee), s = dist(knee, ankle);
    const tr = rotTo(knee[0] - hip[0], knee[1] - hip[1]);
    const sr = rotTo(ankle[0] - knee[0], ankle[1] - knee[1]);
    return (
      `<g transform="translate(${f1(hip[0])},${f1(hip[1])}) rotate(${f1(tr)}) scale(1,${f1(t / 18)})"><use href="#rF-thigh-${side}"/></g>` +
      `<g transform="translate(${f1(knee[0])},${f1(knee[1])}) rotate(${f1(sr)}) scale(1,${f1(s / 15)})"><use href="#rF-shin-${side}"/></g>` +
      use(`${down ? 'rF' : 'rB'}-boot-${side}`, ankle[0], ankle[1] + (L.lift ? 1 : 0))
    );
  };
  const rad = (P.tilt * Math.PI) / 180;
  const rot = ([x, y]) => {
    const dx = x, dy = y - hipY;
    return [dx * Math.cos(rad) - dy * Math.sin(rad), hipY + dx * Math.sin(rad) + dy * Math.cos(rad)];
  };
  const shL = rot([-26, hipY + SHOULDER_DY]);
  const shR = rot([26, hipY + SHOULDER_DY]);
  const mainSh = down ? shR : shL;
  const offSh = down ? shL : shR;
  const arm = (S, hand, isLeft, outward) => {
    const T = [hand[0], hand[1] + bob];
    const E = ik(S, T, ARM_L1, ARM_L2, outward);
    const ur = rotTo(E[0] - S[0], E[1] - S[1]);
    const fr = rotTo(T[0] - E[0], T[1] - E[1]);
    return {
      T,
      upper: use('rF-uarm', S[0], S[1], ur),
      lower: use(`rF-farm-${isLeft ? 'l' : 'r'}`, E[0], E[1], fr),
      fist: use('rF-fist', T[0], T[1], fr),
    };
  };
  const mA = arm(mainSh, P.main.hand, !down, down ? 1 : -1);
  const oA = arm(offSh, P.off.hand, down, down ? -1 : 1);
  const item = (A, it) => {
    if (!it.item) return '';
    const a = it.ang ?? 0;
    // Súng chĩa sang trái: lật dọc để ống ngắm vẫn ở trên.
    const flip = HEAVY_FLIP.has(it.item) && Math.cos(a * RAD) < -0.01 ? ' scale(1,-1)' : '';
    const id = it.item === 'shield' ? (down ? 'rmA-shield' : 'rB-shield') : `rmA-${it.item}`;
    const off = it.off ?? [0, 0];
    return `<g transform="translate(${f1(A.T[0] + off[0])},${f1(A.T[1] + off[1])}) rotate(${f1(a)}) scale(${it.s ?? 1})${flip}"><use href="#${id}"/></g>`;
  };
  const torsoT = `translate(0,${f1(hipY)}) rotate(${P.tilt})`;
  const headT = `translate(0,-51) rotate(${P.head})`;
  const torso = `<g transform="${torsoT}">${down ? '<use href="#rF-behind"/>' : ''}${V.frontTorso(down)}${
    down ? `<circle cx="0" cy="-33" r="${P.core[0]}" fill="url(#rmA-core)" opacity="${P.core[1]}"/><use href="#rmA-corehex" transform="translate(0,-33) scale(1.45)"/>` : ''
  }<g transform="${headT}">${V.frontHead(down, P)}</g>${down ? '<use href="#rF-fletch"/>' : ''}</g>`;
  const over = V.frontOver ? `<g transform="${torsoT}"><g transform="${headT}">${V.frontOver(down, P)}</g></g>` : '';
  const pads = use(`${down ? 'rF' : 'rB'}-pad-l`, shL[0] - 3, shL[1] + 1, P.tilt) + use(`${down ? 'rF' : 'rB'}-pad-r`, shR[0] + 3, shR[1] + 1, P.tilt);
  const legs = legSvg('l') + legSvg('r');
  const shieldFirst = P.off.item === 'shield';
  const mainArm = mA.lower + item(mA, P.main) + mA.fist;
  const offArm = shieldFirst ? oA.lower + oA.fist + item(oA, P.off) : oA.lower + item(oA, P.off) + oA.fist;
  const extra = P.extra ?? '';
  if (down) {
    const mainBehind = !!P.main.behind;
    return legs + (mainBehind ? mainArm : '') + torso + mA.upper + oA.upper + over + pads + (mainBehind ? '' : mainArm) + offArm + extra;
  }
  // Lưng: vũ khí/khiên giơ trước mặt nằm sau thân; giơ cao qua đầu (front) thì vẽ đè.
  const offBehind = P.off.behind !== false && !P.off.front;
  const mainFront = !!P.main.front;
  return (
    legs +
    (offBehind ? offArm : '') +
    (mainFront ? '' : mainArm) +
    torso + over +
    mA.upper + oA.upper + pads +
    (offBehind ? '' : offArm) +
    (mainFront ? mainArm : '') +
    extra
  );
}

function frontFrame(p, view) {
  let body = frontPose(p, view);
  if (p.bodyScale) body = `<g transform="translate(0,${p.scaleAt ?? -55}) scale(${p.bodyScale}) translate(0,${-(p.scaleAt ?? -55)})">${body}</g>`;
  return frameSvg({ body, fxBack: p.fxBack, fxFront: p.fxFront, shadow: p.shadow ?? 1, lift: p.lift ?? 0, rim: p.rim, opacity: p.opacity ?? 1, wrap: `scale(${FRONT_S})` });
}

// Tư thế chuẩn (đứng) — viết cho hướng xuống, lật bằng pose(view).
const STAND_BOW = { main: { hand: [31, -60], item: 'bow', ang: 0 }, off: { hand: [-30, -60], item: null } };
const STAND_GUN = { main: { hand: [31, -60], item: 'gun', ang: 78 }, off: { hand: [-29, -66], item: 'shield', s: 1.05, off: [-2, 2] } };
const mx = (v, view) => (view === 'down' ? v : -v);
/** Lật tư thế viết cho hướng xuống sang hướng lên (tay đổi bên ảnh). */
function pose(view, base, o = {}) {
  const fl = (it) => {
    if (view === 'down' || !it) return it;
    const r = { ...it };
    if (it.hand) r.hand = [-it.hand[0], it.hand[1]];
    if (it.ang !== undefined) r.ang = 180 - it.ang;
    if (it.off) r.off = [-it.off[0], it.off[1]];
    return r;
  };
  const main = { ...base.main, ...(o.main ?? {}) };
  const off = { ...base.off, ...(o.off ?? {}) };
  return { ...o, tilt: mx(o.tilt ?? 0, view), head: mx(o.head ?? 0, view), main: fl(main), off: fl(off) };
}

const dust = (x) => `<g fill="#9EA3D6" opacity="0.55"><ellipse cx="${x}" cy="-2" rx="7" ry="3"/><ellipse cx="${x + (x < 0 ? -8 : 8)}" cy="-5" rx="4" ry="2.5"/></g>`;

function idleFront(view, base) {
  const bobs = [0, 1, 2, 1];
  const cores = [[11, 0.8], [12, 0.85], [14, 0.95], [12, 0.85]];
  return bobs.map((b, i) =>
    pose(view, base, { bob: b, core: cores[i], main: { ang: (base.main.ang ?? 0) + b * 1.5 }, off: { hand: [base.off.hand[0], base.off.hand[1] + b * 0.3] } }),
  );
}

function runFront(view, base, gun) {
  const lifts = [0, 0, -2, -6, 0, 0, -2, -6];
  const bobs = [3, 1, 0, 0, 3, 1, 0, 0];
  const lL = [0, 0, 0, 5, 4, 12, 16, 8];
  const lR = [4, 12, 16, 8, 0, 0, 0, 5];
  const swing = [0, -3, -5, -3, 0, 3, 5, 3];
  return lifts.map((lift, i) =>
    pose(view, base, {
      lift,
      bob: bobs[i],
      tilt: swing[i] * 0.4,
      core: [13, 0.9],
      legs: { l: { x: lL[i] > 6 ? -8 : -13, lift: lL[i] }, r: { x: lR[i] > 6 ? 8 : 13, lift: lR[i] } },
      main: gun ? { hand: [27, -66 + swing[i]], ang: 70 + swing[i] * 2 } : { hand: [28, -64 + swing[i]], ang: -12 + swing[i] * 2 },
      off: gun ? { hand: [-25, -70 - swing[i] * 0.4] } : { hand: [-29, -62 - swing[i]] },
      shadow: lift ? 1 + lift / 70 : 1,
      fxBack: i === 0 ? dust(-13) : i === 4 ? dust(13) : '',
    }),
  );
}

/**
 * Bắn cung hướng xuống/lên. Xuống: cung nằm ngang trước bụng, kéo dây lên ngực, tên chĩa xuống (về phía người xem).
 * Lên: giơ cung ngang qua đầu, kéo dây xuống, tên chĩa lên. draws = độ kéo từng khung; charge = vòng nạp (Tên Xuyên Lá).
 */
function bowShotFront(view, keys) {
  const down = view === 'down';
  const dir = down ? 1 : -1; // hướng bay theo y
  const G = down ? [6, -60] : [-8, -132];
  const BS = 1.15; // cung bắn mặt trước/lưng to hơn chút để hai cánh lộ ra ngoài thân
  const ang = down ? 90 : -90;
  return keys.map((k) => {
    if (k.stand) return pose(view, STAND_BOW, { bob: k.bob ?? 0, main: k.main ?? {}, off: k.off ?? {} });
    const bob = k.bob ?? 0;
    const g = [G[0], G[1] + (k.gy ?? 0)];
    const gb = [g[0], g[1] + bob];
    const tipL = [gb[0] - 36 * BS, gb[1] - 5 * BS * dir], tipR = [gb[0] + 36 * BS, gb[1] - 5 * BS * dir];
    let extra = '';
    let offHand;
    let fxFront = '';
    if (k.draw !== undefined) {
      const N = [gb[0], gb[1] - (5 + k.draw) * dir];
      offHand = [N[0], N[1] - bob];
      const big = !!k.charge;
      const aO = [N[0], N[1] + (big ? 30 : 26) * dir];
      const tip = [aO[0], aO[1] + (big ? 13 : 9) * dir];
      extra = stringPath([tipL, N, tipR]) + (k.glowR ? glow(tip[0], tip[1], k.glowR) : '') + use(big ? 'r-arrowP' : 'rmA-arrow', aO[0], aO[1], down ? 90 : -90);
      if (k.charge) fxFront += chargeRing(tip[0], tip[1], k.charge[0], k.charge[1]);
      if (k.chev) fxFront += chevron(gb[0] - 20, gb[1] + 4 * dir, down ? 90 : -90, 0.9, 0.8) + chevron(gb[0] + 20, gb[1] + 4 * dir, down ? 90 : -90, 0.9, 0.8);
    } else {
      // Nhả: dây bật thẳng (rung nhẹ ở khung sau), tay kéo bật ra sau.
      const vib = k.vib ?? 0;
      extra = stringPath([tipL, [gb[0] - 12, gb[1] - (5 - vib) * dir], [gb[0] + 12, gb[1] - (5 + vib) * dir], tipR]);
      offHand = down ? k.offHand : [-k.offHand[0], k.offHand[1]];
      fxFront = k.fx ?? '';
    }
    // Tọa độ đã ở hướng cuối → dùng pose('down') (không lật).
    return pose('down', STAND_BOW, {
      bob,
      tilt: (k.tilt ?? 0) * dir,
      head: k.head ?? 0,
      core: k.core ?? [13, 0.9],
      lift: k.lift ?? 0,
      main: { hand: [g[0], g[1]], item: 'bowd', ang, s: BS, front: true },
      off: { hand: offHand },
      extra,
      fxFront,
      fxBack: k.fxBack,
    });
  });
}

function attackBowFront(view) {
  const down = view === 'down';
  const d = down ? 1 : -1;
  const X = down ? 6 : -8;
  const shotY = down ? -14 : -170;
  const rel = `${flyingArrow(X, shotY, down ? 90 : -90, 1.1)}${diamond(X, down ? -62 : -128, 1.1)}${chevron(X, shotY - 30 * d, down ? 90 : -90)}${chevron(X, shotY - 42 * d, down ? 90 : -90, 0.85, 0.6)}`;
  return bowShotFront(view, [
    { draw: 0, bob: 1, core: [12, 0.9] },
    { draw: 10, bob: 1, glowR: 8, core: [14, 0.95] },
    { draw: 18, bob: 2, glowR: 11, chev: true, core: [16, 1], tilt: -1 },
    { bob: 2, offHand: [-24, -98], vib: 3, fx: rel, core: [14, 1], tilt: 2 },
    { bob: 1, offHand: [-27, -84], vib: -1.5, fx: chevron(X, shotY - 6 * d, down ? 90 : -90, 1, 0.45) + chevron(X, shotY - 18 * d, down ? 90 : -90, 0.85, 0.25) },
    { stand: true, bob: 1, main: { hand: [30, -62], ang: 8 } },
  ]);
}

function skillBowFront(view) {
  const down = view === 'down';
  const d = down ? 1 : -1;
  const X = down ? 6 : -8;
  const shotY = down ? -16 : -170;
  const rel = `${pierceShot(X, shotY, down ? 90 : -90)}${diamond(X, down ? -62 : -128, 1.3)}${glow(X, down ? -58 : -132, 14)}`;
  return bowShotFront(view, [
    { draw: 0, bob: 1, core: [12, 0.9] },
    { draw: 10, bob: 2, charge: [22, 0], core: [14, 0.95] },
    { draw: 18, bob: 2, charge: [16, 0.5], core: [16, 1], tilt: -1 },
    { draw: 20, bob: 3, charge: [11, 1], core: [18, 1], tilt: -1, chev: true },
    { bob: 1, gy: -3 * d, lift: down ? -4 : 3, offHand: [-24, -100], vib: 3, fx: rel, core: [16, 1], tilt: 2 },
    { bob: 1, gy: -3 * d, lift: down ? -3 : 2, offHand: [-27, -88], vib: -2, fx: chevron(X, shotY - 4 * d, down ? 90 : -90, 1.1, 0.6) + leaf(X - 16, shotY - 20 * d, 60, 0.9) + leaf(X + 12, shotY - 34 * d, 230, 0.8) },
    { bob: 2, offHand: [-28, -78], vib: 0.8, fx: chevron(X, shotY - 16 * d, down ? 90 : -90, 1, 0.3) },
    { stand: true, bob: 1, main: { hand: [30, -62], ang: 8 } },
  ]);
}

/** Bắn súng hướng xuống (nòng chĩa về người xem) / lên (giơ súng cạnh đầu, nòng chĩa lên). */
function attackGunFront(view) {
  const down = view === 'down';
  // Đầu nòng trong hệ súng: (27.5, -8). Xoay ang → tọa độ.
  const tipOf = (h, a) => [h[0] + 27.5 * Math.cos(a * RAD) + 8 * Math.sin(a * RAD), h[1] + 27.5 * Math.sin(a * RAD) - 8 * Math.cos(a * RAD)];
  const P = (o) => pose(view, STAND_GUN, o);
  if (down) {
    const H = [14, -72], A = 90;
    const T1 = tipOf([H[0], H[1] - 3 + 2], A);
    return [
      P({ bob: 1, main: { hand: H, ang: A } }),
      P({ bob: 2, main: { hand: [H[0], H[1] - 3], ang: A }, core: [14, 1], fxFront: muzzle(T1[0], T1[1] + 4, 90) + boltShot(T1[0], T1[1] + 22, 90) }),
      P({ bob: 2, main: { hand: [H[0], H[1] - 1], ang: A }, fxFront: boltShot(T1[0], T1[1] + 44, 90, 26) }),
      P({ bob: 1, main: { hand: [24, -64], ang: 82 } }),
    ];
  }
  // Lên: tọa độ viết thẳng cho hướng lên (main bên trái ảnh) → truyền qua pose rồi bỏ lật.
  const H = [-20, -126], A = -90;
  const raw = (o) => {
    const p = pose('down', STAND_GUN, o);
    return { ...p, main: { ...p.main, front: true }, off: { hand: [29, -66], item: 'shield', s: 1.05, off: [2, 2] } };
  };
  const T1 = tipOf([H[0], H[1] - 3 + 2], A);
  return [
    raw({ bob: 1, main: { hand: H, ang: A } }),
    raw({ bob: 2, main: { hand: [H[0], H[1] + 3], ang: A }, fxFront: muzzle(T1[0], T1[1] - 2, -90) + boltShot(T1[0], T1[1] - 22, -90) }),
    raw({ bob: 2, main: { hand: [H[0], H[1] + 1], ang: A }, fxFront: boltShot(T1[0], T1[1] - 44, -90, 26) }),
    { ...pose('up', STAND_GUN, { bob: 1, main: { hand: [26, -66], ang: 82 } }) },
  ];
}

const hurtFx = `<g><path d="M30 -128 L34.1 -117.7 L45.2 -116.9 L36.7 -109.8 L39.4 -99.1 L30 -105 L20.6 -99.1 L23.3 -109.8 L14.8 -116.9 L25.9 -117.7 Z" fill="#FFFFFF" stroke="${GOLD}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-30 -124 L-22 -114 L-28 -110 L-18 -98" fill="none" stroke="${OR}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></g>`;

function hurtFront(view, base) {
  const gun = base === STAND_GUN;
  return [
    pose(view, base, {
      bob: -1, head: -8, rim: true, core: [14, 1],
      main: { hand: [34, -74], ang: gun ? 20 : -25 },
      off: { hand: [-33, -76], ang: gun ? -10 : undefined },
      legs: { l: { x: -14, lift: 0 }, r: { x: 14, lift: 2 } },
      fxFront: hurtFx,
    }),
    pose(view, base, { bob: 3, head: -3, core: [10, 0.7], main: { ang: (base.main.ang ?? 0) + 10 } }),
  ];
}

function blockFront(view) {
  const down = view === 'down';
  const raise = (hand, s) => ({ off: { hand, s, ang: 0, off: [0, 0], behind: down ? undefined : true } });
  const guard = { hand: [28, -62], ang: 70 };
  const flashAt = down ? [0, -66] : [14, -146];
  return [
    pose(view, STAND_GUN, { bob: 1, ...raise(down ? [-14, -76] : [-20, -80], down ? 1.15 : 1.3), main: guard }),
    pose(view, STAND_GUN, { bob: 2, ...raise(down ? [-3, -82] : [-14, -92], down ? 1.3 : 1.45), main: guard }),
    pose(view, STAND_GUN, { bob: 3, ...raise(down ? [-3, -80] : [-14, -90], down ? 1.3 : 1.45), main: guard, core: [15, 1], fxFront: blockFlash(flashAt[0], flashAt[1], down ? 1.3 : 1.1, down ? 90 : -90) }),
    pose(view, STAND_GUN, { bob: 1, ...raise([-15, -72], 1.15), main: { ...guard, ang: 78 } }),
  ];
}

// Rescued: hết HP → giáp tắt, bong bóng lục giác viền cam bọc lại và bay lên (không ngã gục).
function bubble(cy, r, op, closed) {
  const pts = [0, 1, 2, 3, 4, 5].map((i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${f1(r * Math.cos(a))} ${f1(cy + r * Math.sin(a))}`;
  });
  const d = closed ? `M${pts.join(' L')} Z` : `M${pts.slice(0, 4).join(' L')}`;
  return `<g opacity="${op}">${closed ? `<path d="${d}" fill="url(#rmA-bubble)"/>` : ''}<path d="${d}" fill="none" stroke="${OR}" stroke-width="4" stroke-linejoin="round"/>${closed ? `<path d="M${f1(-r * 0.62)} ${f1(cy - r * 0.62)} L${f1(-r * 0.2)} ${f1(cy - r * 0.86)}" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.8"/>` : ''}</g>`;
}
const sparkle = (x, y, s = 1, c = OR) => `<path d="M${x} ${y - 5 * s} L${x + 1.6 * s} ${y} L${x} ${y + 5 * s} L${x - 1.6 * s} ${y} Z" fill="${c}"/>`;

function rescuedDown() {
  const view = 'down';
  const slump = { bob: 7, head: 8, core: [7, 0.45], main: { hand: [26, -54], ang: 25 }, off: { hand: [-24, -54] } };
  const curl = { ...slump, bob: 9, head: 10, main: { hand: [18, -62], ang: 40 }, off: { hand: [-14, -64] }, legs: { l: { x: -8, lift: 6 }, r: { x: 8, lift: 6 } } };
  const C = -74;
  const P = (o) => pose(view, STAND_BOW, o);
  return [
    P({ ...slump, fxFront: sparkle(-34, -110) + sparkle(36, -130) + sparkle(-26, -44, 0.8) }),
    P({ ...slump, bob: 8, fxFront: bubble(C, 72, 0.75, false) + sparkle(-40, -132) + sparkle(44, -66, 0.8) }),
    P({ ...curl, bodyScale: 0.8, scaleAt: C, fxFront: bubble(C, 70, 1, true) }),
    P({ ...curl, bodyScale: 0.78, scaleAt: C, lift: -8, shadow: 0.8, fxFront: `<g transform="translate(0,-8)">${bubble(C, 70, 1, true)}</g>` + sparkle(-22, -6, 0.8) }),
    P({ ...curl, bodyScale: 0.76, scaleAt: C, lift: -18, shadow: 0.6, fxFront: `<g transform="translate(0,-18)">${bubble(C, 70, 1, true)}</g>` + sparkle(20, -10, 0.8) + sparkle(-12, -26, 0.6) }),
    P({ ...curl, bodyScale: 0.74, scaleAt: C, lift: -30, shadow: 0.4, opacity: 0.7, fxFront: `<g transform="translate(0,-30)">${bubble(C, 70, 0.75, true)}</g>` + sparkle(8, -16, 0.7, '#FFFFFF') }),
  ];
}

// Level-up: nhún, bật nhảy giơ cung lên trời trong cột sáng vàng, tiếp đất khung 6 (chỉ số 5) tạo sóng nhẫn.
function levelupDown() {
  const view = 'down';
  const column = (op) => `<g mask="url(#r-colmask)" opacity="${op}"><rect x="-32" y="-200" width="64" height="202" fill="url(#rmA-col)"/></g>`;
  const ring = (rx, op, w) => `<g opacity="${op}"><ellipse cx="0" cy="0" rx="${rx}" ry="${f1(rx * 0.2)}" fill="none" stroke="${GOLD}" stroke-width="${w}"/><ellipse cx="0" cy="0" rx="${f1(rx * 0.75)}" ry="${f1(rx * 0.15)}" fill="none" stroke="#FFFFFF" stroke-width="${f1(w * 0.5)}"/></g>`;
  const up = { hand: [22, -134], ang: 0 };
  const gold = (x, y, s = 1) => sparkle(x, y, s, GOLD);
  const P = (o) => pose(view, STAND_BOW, o);
  return [
    P({}),
    P({ bob: 7, head: 3, core: [14, 0.95], main: { hand: [28, -56], ang: 15 }, off: { hand: [-26, -56] } }),
    P({ lift: -14, shadow: 0.8, core: [15, 1], main: up, legs: { l: { x: -10, lift: 5 }, r: { x: 10, lift: 3 } }, fxBack: column(0.85) }),
    P({ lift: -20, shadow: 0.7, core: [16, 1], main: up, legs: { l: { x: -10, lift: 6 }, r: { x: 10, lift: 6 } }, fxBack: column(1), fxFront: gold(-38, -130) + gold(40, -96, 0.8) }),
    P({ lift: -8, shadow: 0.9, core: [15, 1], main: up, legs: { l: { x: -11, lift: 3 }, r: { x: 11, lift: 2 } }, fxBack: column(0.7) }),
    P({ bob: 5, core: [16, 1], main: up, legs: { l: { x: -15, lift: 0 }, r: { x: 15, lift: 0 } }, fxBack: column(0.4) + ring(34, 1, 4), fxFront: gold(-44, -64) + gold(46, -54, 0.8) }),
    P({ bob: 1, core: [15, 1], main: up, fxBack: ring(46, 0.55, 3), fxFront: gold(-32, -140, 0.8) }),
    P({ core: [12, 0.9], main: { hand: [30, -64], ang: 6 }, fxBack: ring(54, 0.2, 2) }),
  ];
}

// ───────────────────────── Xuất ─────────────────────────
/** Ghép DEFS: thay dòng có id trùng (giữ thứ tự), thêm dòng mới ở cuối. */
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

// ───────────────────────── Pháo + Nỏ (K-251227-153 · Harry 27/12 "Bơ có thêm vũ khí Pháo và Nỏ") ─────────────────────────
// Pháo: ống phóng nặng 2 tay — đứng/chạy vác chúc xuống trước, bắn = nạp lõi cyan → chớp nòng to + khựng giật lùi → hồi.
// Nỏ: giương ngang 2 tay — bắn = bật dây (nỏ rỗng), giật nhẹ → kéo dây nạp tên → về thế. Đạn/hình trúng nằm ở fx_weapons (Heather).
const HEAVY_FLIP = new Set(['gun', 'cannon', 'xbow', 'xbowE']);
const STAND_CANNON = { main: { hand: [24, -62], item: 'cannon', ang: 62 }, off: { hand: [4, -60], item: null } };
const STAND_XBOW = { main: { hand: [28, -62], item: 'xbow', ang: 76 }, off: { hand: [12, -60], item: null } };
const smoke = (x, y, s = 1, op = 0.6) =>
  `<g fill="#C9CCE6" stroke="${INK}" stroke-width="1.4" opacity="${op}"><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(6 * s)}"/><circle cx="${f1(x + 7 * s)}" cy="${f1(y - 4 * s)}" r="${f1(4.5 * s)}"/><circle cx="${f1(x - 6 * s)}" cy="${f1(y - 5 * s)}" r="${f1(4 * s)}"/></g>`;
/** Điểm trong hệ vũ khí (lx, ly) → tọa độ khi tay ở h, xoay a độ. */
const wpt = (h, a, lx, ly) => [h[0] + lx * Math.cos(a * RAD) - ly * Math.sin(a * RAD), h[1] + lx * Math.sin(a * RAD) + ly * Math.cos(a * RAD)];

/** Chạy 2 tay: chân/nhún như run, vũ khí giữ trước người, tay phụ đỡ thân vũ khí. */
function runHeavy(view, base, mainH, offH, ang) {
  return runFront(view, base, false).map((p, i) => {
    const sw = [0, -3, -5, -3, 0, 3, 5, 3][i];
    const o = pose(view, base, { main: { hand: [mainH[0], mainH[1] + sw * 0.6], ang: ang + sw }, off: { hand: [offH[0], offH[1] + sw * 0.6] } });
    return { ...p, main: o.main, off: o.off };
  });
}

/** Bắn pháo hướng xuống (nòng về người xem) / lên (giơ ống qua vai, nòng chĩa lên). */
function attackCannonFront(view) {
  const down = view === 'down';
  const A = down ? 90 : -90;
  const H = down ? [12, -70] : [-16, -116];
  const O = down ? [2, -62] : [-6, -104];
  const P = (o) => {
    const p = down ? pose('down', STAND_CANNON, o) : pose('down', STAND_CANNON, o);
    return down ? p : { ...p, main: { ...p.main, front: true }, off: { ...p.off, front: true } };
  };
  const tip = (h) => wpt(h, A, 38, -10);
  const d = down ? 1 : -1;
  const k = (dy, o = {}) => ({ main: { hand: [H[0], H[1] + dy * d], ang: A }, off: { hand: [O[0], O[1] + dy * d] }, ...o });
  const T0 = tip([H[0], H[1]]);
  const T2 = tip([H[0], H[1] - 7 * d]);
  const fr = [
    P(k(0, { bob: 1 })),
    P(k(1, { bob: 2, core: [16, 1], fxFront: glow(T0[0], T0[1] + 2 * d, 9, 'r-cyan', 0.85) })),
    P(k(-7, { bob: -1, lift: down ? -3 : 3, core: [18, 1], fxFront: muzzle(T2[0], T2[1] + 6 * d, A, 1.7) + smoke(T2[0] - 10, T2[1] + 2 * d, 0.9, 0.55) })),
    P(k(-5, { bob: 0, lift: down ? -2 : 2, fxFront: smoke(T2[0] - 12, T2[1] - 4 * d, 1.1, 0.5) + smoke(T2[0] + 10, T2[1] + 4 * d, 0.8, 0.4) })),
    P(k(-2, { bob: 1, fxFront: smoke(T2[0] - 14, T2[1] - 12 * d, 1.2, 0.3) })),
    P({ bob: 1 }),
  ];
  return down ? fr : fr.map((p, i) => (i === 5 ? pose('up', STAND_CANNON, { bob: 1 }) : p));
}

/** Bắn nỏ: giương ngang trước ngực, bật dây → giật nhẹ → kéo dây nạp tên → về thế. */
function attackXbowFront(view) {
  const down = view === 'down';
  const A = down ? 90 : -90;
  const H = down ? [10, -68] : [-14, -114];
  const O = down ? [0, -62] : [-4, -104];
  const d = down ? 1 : -1;
  const P = (o) => {
    const p = pose('down', STAND_XBOW, o);
    return down ? p : { ...p, main: { ...p.main, front: true }, off: { ...p.off, front: true } };
  };
  const T = wpt(H, A, 31, -9.4);
  const fr = [
    P({ bob: 1, main: { hand: H, ang: A }, off: { hand: O } }),
    P({ bob: 2, main: { hand: [H[0], H[1] - 3 * d], ang: A, item: 'xbowE' }, off: { hand: [O[0], O[1] - 3 * d] }, fxFront: diamond(T[0], T[1] + 2 * d, 0.7, OR) }),
    P({ bob: 1, main: { hand: [H[0], H[1] - 2 * d], ang: A, item: 'xbowE' }, off: { hand: [O[0], O[1] - 2 * d] } }),
    P({ bob: 1, main: { hand: [H[0] + 6, H[1] + 4 * d], ang: A - 24 * d, item: 'xbowE' }, off: { hand: [O[0] + 18, O[1] - 16 * d] } }),
    P({ bob: 1, main: { hand: [H[0] + 2, H[1]], ang: A - 8 * d }, off: { hand: O } }),
  ];
  return down ? fr : fr.map((p, i) => (i === 4 ? pose('up', STAND_XBOW, { bob: 1 }) : p));
}

/** Tư thế ngang 2 tay từ một khung: bỏ cung/súng/khiên, tay xa cầm vũ khí, tay gần đỡ thân vũ khí (vẽ đè lên). */
function toHeavyPose(f, item, hand, ang, offHand) {
  const g = cloneFrame(f);
  const keep = g.layers.filter((l) => !['bow', 'bowd', 'raw', 'arrow', 'gun', 'shield', 'cannon', 'xbow', 'xbowE'].includes(l[0]));
  const order = ['sec', 'thigh-f', 'shin-f', 'foot-f', 'thigh-n', 'shin-n', 'foot-n', 'torso', 'uarm-f', 'pad-f', 'farm-f', 'fist-f', 'W', 'uarm-n', 'farm-n', 'fist-n', 'pad-n'];
  const layers = order.map((n) => (n === 'W' ? [item, 0, 0, 0] : keep.find((l) => l[0] === n)));
  solveSideArm(layers, 'f', hand, 1);
  solveSideArm(layers, 'n', offHand, 1);
  const fist = layers.find((l) => l[0] === 'fist-f');
  Object.assign(layers.find((l) => l[0] === item), { 1: fist[1], 2: fist[2], 3: ang });
  return { ...g, layers, fxFront: undefined };
}
const HEAVY_SIDE = { cannon: { hand: [12, -64], ang: 14, off: [26, -70] }, xbow: { hand: [14, -66], ang: 10, off: [26, -68] } };
function sideIdleHeavy(item, angDown) {
  const K = HEAVY_SIDE[item];
  return SIDE.idle.map((f) => {
    const b = f.layers.find((l) => l[0] === 'torso')[2] + 51;
    return toHeavyPose(f, item, [K.hand[0], K.hand[1] + b], K.ang + angDown + b, [K.off[0], K.off[1] + b]);
  });
}
function sideRunHeavy(item, angDown) {
  const K = HEAVY_SIDE[item];
  const sway = [0, -1, -2, -1, 0, 1, 2, 1];
  return SIDE.run.map((f, i) => {
    const t = f.layers.find((l) => l[0] === 'torso');
    const a = t[3] * RAD;
    const toW = ([x, y]) => [t[1] + x * Math.cos(a) - y * Math.sin(a), t[2] + x * Math.sin(a) + y * Math.cos(a)];
    const h = toW([K.hand[0], K.hand[1] + 51 + sway[i]]);
    const o = toW([K.off[0], K.off[1] + 51 + sway[i]]);
    return { ...toHeavyPose(f, item, h, K.ang + angDown + t[3] + sway[i] * 2, o), fxBack: f.fxBack };
  });
}
/** Pháo ngang: ngắm → nạp → bắn (khựng lùi dx −5, nòng hất lên) → khói → hồi → về thế. */
function sideAttackCannon() {
  const f = SIDE.idle[0];
  const K = HEAVY_SIDE.cannon;
  const at = (dy, ang, dx = 0) => {
    const g = toHeavyPose(f, 'cannon', [K.hand[0] + dx * 0.4, K.hand[1] + dy], ang, [K.off[0] + dx * 0.4, K.off[1] + dy]);
    return g;
  };
  const tip = (dy, ang) => wpt([K.hand[0], K.hand[1] + dy], ang, 38, -10);
  const T = tip(-6, -2);
  return [
    { ...at(-6, 0) },
    { ...at(-6, 0), fxFront: glow(tip(-6, 0)[0], tip(-6, 0)[1], 9, 'r-cyan', 0.85) },
    { ...at(-9, -10, -5), dx: -5, fxFront: muzzle(T[0] + 6, T[1] - 2, -10, 1.7) + smoke(T[0] - 4, T[1] - 10, 0.9, 0.55) },
    { ...at(-8, -6, -3), dx: -3, fxFront: smoke(T[0] - 8, T[1] - 16, 1.1, 0.45) },
    { ...at(-6, -2, -1), dx: -1, fxFront: smoke(T[0] - 12, T[1] - 24, 1.2, 0.25) },
    { ...at(0, K.ang) },
  ];
}
/** Nỏ ngang: ngắm → bật dây → giật nhẹ → kéo dây nạp (tay gần lùi về báng) → về thế. */
function sideAttackXbow() {
  const f = SIDE.idle[0];
  const K = HEAVY_SIDE.xbow;
  const T = wpt([K.hand[0], K.hand[1] - 6], 0, 31, -9.4);
  return [
    toHeavyPose(f, 'xbow', [K.hand[0], K.hand[1] - 6], 0, [K.off[0], K.off[1] - 6]),
    { ...toHeavyPose(f, 'xbowE', [K.hand[0] - 2, K.hand[1] - 7], -4, [K.off[0] - 2, K.off[1] - 7]), dx: -2, fxFront: diamond(T[0] + 4, T[1], 0.7, OR) },
    { ...toHeavyPose(f, 'xbowE', [K.hand[0] - 1, K.hand[1] - 6], -2, [K.off[0] - 1, K.off[1] - 6]), dx: -1 },
    toHeavyPose(f, 'xbowE', [K.hand[0] + 2, K.hand[1] - 2], 22, [K.off[0] - 12, K.off[1] - 4]),
    toHeavyPose(f, 'xbow', [K.hand[0], K.hand[1]], K.ang + 4, [K.off[0], K.off[1]]),
  ];
}

// ───────────────────────── Tung chiêu Súng / Nỏ / Pháo (K-251227-180) ─────────────────────────
// Khác đánh thường: đứng tấn rộng, nâng vũ khí ngắm ngang tầm mắt, vòng nạp thu dần ở đầu nòng (k1–3),
// nhả chỉ số 4 (chớp nòng to gấp đôi), giật lùi mạnh: thân bật lùi + nòng hất lên, rồi hồi thế.
const SKILL_HEAVY = {
  gun: { base: STAND_GUN, item: 'gun', tip: [27.5, -8], down: { H: [14, -78], O: [-29, -70] }, up: { H: [-20, -128], O: [29, -66] }, kick: 12, side: { hand: [22, -84], off: [12, -72] } },
  xbow: { base: STAND_XBOW, item: 'xbow', fire: 'xbowE', tip: [31, -9.4], down: { H: [10, -76], O: [0, -70] }, up: { H: [-14, -118], O: [-4, -108] }, kick: 14, side: { hand: [12, -82], off: [26, -84] } },
  cannon: { base: STAND_CANNON, item: 'cannon', tip: [38, -10], down: { H: [12, -76], O: [2, -68] }, up: { H: [-16, -120], O: [-6, -108] }, kick: 18, side: { hand: [10, -80], off: [24, -84] } },
};
const WIDE = { l: { x: -21, lift: 0 }, r: { x: 21, lift: 0 } };
/** Chớp nhả chiêu theo vũ khí tại đầu nòng (x, y), hướng a. */
function skillBlast(kind, x, y, a) {
  const c = Math.cos(a * RAD), s = Math.sin(a * RAD);
  const at = (k) => [x + c * k, y + s * k];
  const [x1, y1] = at(14);
  const [x2, y2] = at(30);
  if (kind === 'gun') return muzzle(x1, y1, a, 2) + boltShot(x2, y2, a, 30) + diamond(x, y, 1, CYAN) + chevron(...at(42), a, 1.1);
  if (kind === 'xbow') return glow(x, y, 16) + diamond(x, y, 1.3, OR) + chevron(...at(16), a, 1.2) + chevron(...at(28), a, 1) + chevron(...at(40), a, 0.8, 0.7);
  return muzzle(x1, y1, a, 2.6) + glow(x2, y2, 20, 'r-cyan', 0.9) + smoke(x - s * 18, y + c * 18, 1.2, 0.6) + smoke(x + s * 18, y - c * 18, 1, 0.5) + diamond(x, y, 1.2, CYAN);
}
function skillHeavyFront(view, kind) {
  const K = SKILL_HEAVY[kind];
  const down = view === 'down';
  const d = down ? 1 : -1;
  const A = down ? 90 : -90;
  const { H, O } = down ? K.down : K.up;
  const P = (o) => {
    const p = pose('down', K.base, o);
    if (down) return p;
    if (kind === 'gun') return { ...p, main: { ...p.main, front: true }, off: { hand: O, item: 'shield', s: 1.05, off: [2, 2] } };
    return { ...p, main: { ...p.main, front: true }, off: { ...p.off, front: true } };
  };
  // dy > 0 = đẩy vũ khí về phía nòng; kick = độ hất nòng (độ) khi giật.
  const k = (dy, kick = 0, o = {}) => ({ legs: WIDE, main: { hand: [H[0], H[1] + dy * d], ang: A - kick * d * (down ? 1 : -1) }, off: { hand: [O[0], O[1] + dy * d] }, ...o });
  const tipAt = (dy, kick = 0) => wpt([H[0], H[1] + dy * d], A - kick * d * (down ? 1 : -1), K.tip[0], K.tip[1]);
  const ring = (r, q) => { const T = tipAt(2); return chargeRing(T[0], T[1] + 6 * d, r, q); };
  const T4 = tipAt(-10, K.kick);
  const fireItem = K.fire ? { item: K.fire } : {};
  const fr = [
    P(k(0, 0, { bob: 2 })),
    P(k(2, 0, { bob: 3, core: [14, 0.95], fxFront: ring(22, 0) })),
    P(k(2, 0, { bob: 3, core: [16, 1], fxFront: ring(16, 0.5) })),
    P(k(2, 0, { bob: 4, core: [18, 1], fxFront: ring(11, 1) })),
    P({ ...k(-10, K.kick, { bob: -1, lift: down ? -6 : 5, core: [18, 1], fxFront: skillBlast(kind, T4[0], T4[1] + 4 * d, A) }), main: { ...k(-10, K.kick).main, ...fireItem } }),
    P({ ...k(-9, K.kick * 0.7, { bob: -1, lift: down ? -5 : 4, fxFront: smoke(T4[0] - 10, T4[1], 1, 0.5) + chevron(T4[0], T4[1] + 14 * d, A, 1, 0.5) }), main: { ...k(-9, K.kick * 0.7).main, ...fireItem } }),
    P(k(-4, K.kick * 0.3, { bob: 1, lift: down ? -2 : 1, fxFront: smoke(T4[0] - 12, T4[1] - 10 * d, 1.1, 0.3) })),
    P({ bob: 1 }),
  ];
  return down ? fr : fr.map((p, i) => (i === 7 ? pose('up', K.base, { bob: 1 }) : p));
}
function sideSkillHeavy(kind) {
  const K = SKILL_HEAVY[kind];
  const f = SIDE.idle[0];
  const S = K.side;
  const KK = K.kick * 1.6; // hướng ngang thấy rõ độ hất nòng → mạnh hơn
  const at = (dx, dy, ang, item = K.item) => {
    const hand = [S.hand[0] + dx, S.hand[1] + dy];
    const off = [S.off[0] + dx, S.off[1] + dy];
    return kind === 'gun' ? toGunPose(f, hand, ang, off) : toHeavyPose(f, item, hand, ang, off);
  };
  const tip = (dx, dy, ang) => wpt([S.hand[0] + dx, S.hand[1] + dy], ang, K.tip[0], K.tip[1]);
  const ring = (r, q) => { const T = tip(2, 2, 0); return chargeRing(T[0] + 6, T[1], r, q); };
  const T4 = tip(-4, -4, -KK);
  const fire = K.fire ?? K.item;
  return [
    at(0, 2, 0),
    { ...at(2, 2, 0), fxFront: ring(22, 0) },
    { ...at(2, 3, 0), fxFront: ring(16, 0.5) },
    { ...at(2, 3, 0), fxFront: ring(11, 1) },
    { ...at(-4, -4, -KK, fire), dx: -10, fxFront: skillBlast(kind, T4[0] + 4, T4[1], -KK) },
    { ...at(-4, -3, -KK * 0.7, fire), dx: -10, fxFront: smoke(T4[0] - 4, T4[1] - 10, 1, 0.5) + chevron(T4[0] + 14, T4[1], -KK * 0.7, 1, 0.5) },
    { ...at(-2, -1, -KK * 0.3), dx: -6, fxFront: smoke(T4[0] - 10, T4[1] - 18, 1.1, 0.3) },
    { ...at(0, 4, kind === 'gun' ? 30 : HEAVY_SIDE[kind].ang), dx: -2 },
  ];
}

const DEFAULT_VARIANT = {
  /** Thân / đầu hướng ngang. */
  sideTorso: () => '<use href="#rmA-torso"/>',
  sideHead: () => '<use href="#rmA-head"/>',
  /** Vẽ sau thân, cùng hệ thân (trước khăn): tóc/bím nếu có. */
  sideBack: () => '',
  /** Hậu xử lý khung ngang của 1 clip (vd. xương bím trễ 1 khung). */
  sidePoses: (frames) => frames,
  frontTorso: (down) => `<use href="#${down ? 'rF-torso' : 'rB-torso'}"/>`,
  frontHead: (down) => `<use href="#${down ? 'rF-head' : 'rB-head'}"/>`,
  /** Vẽ đè sau cầu vai, cùng hệ đầu (bím vắt vai). */
  frontOver: null,
  frontPoses: (poses) => poses,
  defs: {},
};

/**
 * Dựng toàn bộ khung SVG + spec cho 1 atlas Xạ thủ.
 * @param {{ atlas: string, side: object, defs?: Record<string,string>, sideTorso?: Function, sideHead?: Function, sideBack?: Function, sidePoses?: Function, frontTorso?: Function, frontHead?: Function, frontOver?: Function, frontPoses?: Function }} variant
 */
export function buildRanger(variant) {
  V = { ...DEFAULT_VARIANT, ...variant };
  SIDE = V.side;
  DEFS = mergeDefs(BASE_DEFS, V.defs);
  const frames = {};
  const F = (poses, v, loop) => V.frontPoses(poses, loop).map((p) => frontFrame(p, v));
  const S = (list, loop) => V.sidePoses(list, loop).map(sideFrame);
  for (const v of ['down', 'up']) {
    frames[`idle_${v}`] = F(idleFront(v, STAND_BOW), v, true);
    frames[`run_${v}`] = F(runFront(v, STAND_BOW, false), v, true);
    frames[`attack_bow_${v}`] = F(attackBowFront(v), v, false);
    frames[`skill_bow_${v}`] = F(skillBowFront(v), v, false);
    frames[`idle_gun_${v}`] = F(idleFront(v, STAND_GUN), v, true);
    frames[`run_gun_${v}`] = F(runFront(v, STAND_GUN, true), v, true);
    frames[`attack_gun_${v}`] = F(attackGunFront(v), v, false);
    frames[`block_${v}`] = F(blockFront(v), v, false);
    frames[`idle_cannon_${v}`] = F(idleFront(v, STAND_CANNON), v, true);
    frames[`run_cannon_${v}`] = F(runHeavy(v, STAND_CANNON, [22, -70], [6, -66], 66), v, true);
    frames[`attack_cannon_${v}`] = F(attackCannonFront(v), v, false);
    frames[`idle_crossbow_${v}`] = F(idleFront(v, STAND_XBOW), v, true);
    frames[`run_crossbow_${v}`] = F(runHeavy(v, STAND_XBOW, [26, -66], [12, -64], 76), v, true);
    frames[`attack_crossbow_${v}`] = F(attackXbowFront(v), v, false);
    frames[`hurt_${v}`] = F(hurtFront(v, STAND_BOW), v, false);
    frames[`skill_gun_${v}`] = F(skillHeavyFront(v, 'gun'), v, false);
    frames[`skill_crossbow_${v}`] = F(skillHeavyFront(v, 'xbow'), v, false);
    frames[`skill_cannon_${v}`] = F(skillHeavyFront(v, 'cannon'), v, false);
  }
  frames.idle_side = S(SIDE.idle, true);
  frames.run_side = S(SIDE.run, true);
  frames.attack_bow_side = S(SIDE.attack_bow, false);
  frames.skill_bow_side = S(sideSkillBow(), false);
  frames.idle_gun_side = S(sideIdleGun(), true);
  frames.run_gun_side = S(sideRunGun(), true);
  frames.attack_gun_side = S(SIDE.attack_gun, false);
  frames.block_side = S(sideBlock(), false);
  frames.idle_cannon_side = S(sideIdleHeavy('cannon', 4), true);
  frames.run_cannon_side = S(sideRunHeavy('cannon', 2), true);
  frames.attack_cannon_side = S(sideAttackCannon(), false);
  frames.idle_crossbow_side = S(sideIdleHeavy('xbow', 0), true);
  frames.run_crossbow_side = S(sideRunHeavy('xbow', 4), true);
  frames.attack_crossbow_side = S(sideAttackXbow(), false);
  frames.hurt_side = S(SIDE.hurt, false);
  frames.skill_gun_side = S(sideSkillHeavy('gun'), false);
  frames.skill_crossbow_side = S(sideSkillHeavy('xbow'), false);
  frames.skill_cannon_side = S(sideSkillHeavy('cannon'), false);
  frames.rescued_down = F(rescuedDown(), 'down', false);
  frames.levelup_down = F(levelupDown(), 'down', false);

  for (const [clip, c] of Object.entries(CLIPS)) {
    for (const fc of c.facings) {
      const list = frames[`${clip}_${fc}`];
      if (!list || list.length !== c.frames) throw new Error(`${clip}_${fc}: sinh ${list?.length ?? 0} khung, spec cần ${c.frames}`);
    }
  }
  const outDir = join(ART, 'sprites', V.atlas);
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
  writeFileSync(join(ART, 'spec', `${V.atlas}.json`), JSON.stringify({ atlas: V.atlas, bundle: 'core', clips: CLIPS }, null, 2) + '\n');
  console.log(`✓ ${V.atlas}: ${n} khung SVG → art/sprites/${V.atlas}/, spec → art/spec/${V.atlas}.json`);
}
