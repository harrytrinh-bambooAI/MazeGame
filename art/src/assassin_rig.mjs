// Rig Sát Thủ (atlas assassin_m / assassin_f) · bộ "Bóng Đêm Sao" (hệ Ám) · S96-04, K-251231-551 (Dom).
// Chạy: node art/src/assassin_m.mjs && node art/src/assassin_f.mjs && npm run assets
//
// Cách dựng (đường rẻ của PLAN §3.4 "dùng khung búp bê có sẵn, vẽ riêng chi tiết"):
//  - Khung xương, tư thế, số khung, fps, sự kiện: dùng lại rig Hộ vệ (guardian_rig.mjs, không sửa tệp đó).
//  - Bộ phận vẽ mới (ghi đè theo id): mũ trùm tai nhọn viền neon tím nhạt, mặt nạ chàm, mắt khe sáng, áo choàng khói
//    chàm điểm sao, bao tay móng bạc, Đoản Đao lưỡi trăng liềm (tay chính) + đao cầm ngược (tay phụ, thay khiên),
//    Móng Vuốt Bóng (thay búa, cùng hitbox vùng), Phi Tiêu Bóng sao 4 cánh (clip *_gun, suy từ clip kiếm).
//  - Màu: đổi bảng màu Hộ vệ sang chàm đen + tím nhạt (PAL) cho cả thân lẫn hiệu ứng có sẵn (vệt chém, bụi, lóe).
// Clip theo vũ khí (HERO_CLIPS trong src/game/view/ActorView.ts, tái dùng loại cũ như PLAN §0B.1):
//  Song Đoản Đao = bộ kiếm (idle/run/attack_sword/block) · Phi Tiêu Bóng = bộ gun · Móng Vuốt Bóng = bộ hammer.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildGuardian, CLIPS as G_CLIPS } from './guardian_rig.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ART = resolve(HERE, '..');
const INK = '#14122B';

/** Bảng màu Bóng Đêm Sao. */
export const A = {
  ch: '#732882', // chàm tím (sắc độ ~290°: tách khỏi xanh Hộ vệ và tím-xanh Pháp sư, đo giống K-551)
  chD: '#4F1A5A', // chàm tối
  chL: '#A246B4', // chàm sáng
  dk: '#2F1434', // đen chàm
  ne: '#F1AAFF', // tím nhạt neon
  neW: '#F7EAFF',
  star: '#F1DDFF',
  sil: '#C9D0E0', // bạc
  silD: '#8C97AD',
  skin: '#F1C6A0',
  skinD: '#D9A47C',
};

/** Đổi màu Hộ vệ → Bóng Đêm Sao (áp lên khung đã sinh: thân + hiệu ứng có sẵn của rig). */
const PAL = {
  '#2F6BFF': A.ch,
  '#1E4BC2': A.chD,
  '#3D7BFF': A.chL,
  '#232A45': A.dk,
  '#2DE2FF': A.ne,
  '#E9FDFF': A.neW,
  '#FF7A1A': '#B45CE6',
  '#FFF1D6': '#EFE6FF',
  '#9EA3D6': '#7A5F9A',
};

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const toHex = (a) => '#' + a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase();
const mix = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t));

/** Sao 4 cánh tâm (x, y), bán kính r. */
const star4 = (x, y, r, fill = A.star, extra = '') =>
  `<path d="M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28} Z" fill="${fill}"${extra}/>`;

/** Bộ phận chung nam/nữ. `hair` = màu mái tóc lộ dưới mũ trùm. */
export function assassinDefs({ hair }) {
  const hairD = mix(hair, '#0B0A1F', 0.3);
  const claws = (c) =>
    `<path d="M-5 6 L-4 13.5 L-2 6.5 Z M-0.5 7 L1 15 L2.5 7 Z M4 6 L6 12.5 L6.5 5 Z" fill="${A.sil}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M-6 -5 L6 -5 L7 4 L3 7 L-6 6 Z" fill="${c}"/><path d="M-5 1 L6 1" stroke="${A.ne}" stroke-width="1.8"/>`;
  const leg = (main, shade) => ({ main, shade });
  const n = leg(A.ch, A.chD);
  const f = leg(A.chD, A.dk);
  const thigh = (L) => `<path d="M-7 -3 L7 -3 L6.5 25 L-6.5 25 Z" fill="${A.dk}"/><path d="M-5 1 L8 0 L7.5 15 L-4 17 Z" fill="${L.main}" stroke-width="2.5"/>`;
  const shin = (L) => `<path d="M-6.5 0 L7 0 L7.5 23 L-7 23 Z" fill="${L.main}"/><path d="M-6 9 L6 13" stroke="${A.ne}" stroke-width="2"/><path d="M-6.5 16 L7 16 L7.5 23 L-7 23 Z" fill="${L.shade}" stroke-width="2"/>`;
  const foot = (L) => `<path d="M-8 -3 L6 -3 L17 4 L16 8 L-9 8 Z" fill="${L.main}"/><path d="M-9 5 L16 5 L16 8 L-9 8 Z" fill="${A.dk}" stroke-width="2"/>`;
  const g = (id, body, sw = 3) => `<g id="${id}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round">${body}</g>`;
  // Mũ trùm hướng ngang (nhìn phải): khối mũ, 2 tai nhọn, viền neon, mặt + mặt nạ + mắt khe.
  const sideHood =
    `<path d="M-6 -40 L-3 -55 L5 -42 Z M5 -42 L12 -53 L15 -36 Z" fill="${A.ch}"/><path d="M-3 -50 L-1 -44 M11 -48 L12.5 -40" stroke="${A.ne}" stroke-width="1.8"/>` +
    `<path d="M-20 -26 L-14 -40 L2 -45 L16 -38 L22 -24 L21 -8 L8 2 L-14 -4 L-24 -8 L-19 -16 Z" fill="${A.ch}"/><path d="M-19 -26 L-13 -39 L-4 -42 L-8 -6 L-14 -4 L-22 -8 L-18 -16 Z" fill="${A.chD}" stroke="none"/><path d="M-20 -26 L-14 -40 L2 -45 L16 -38 L22 -24 L21 -8 L8 2 L-14 -4 L-24 -8 L-19 -16 Z" fill="none"/>` +
    `<path d="M5 -27 L20 -27 L20 -3 L6 0 Z" fill="${A.skin}" stroke-width="2.5"/><path d="M5 -27 L20 -27 L19 -22 L13 -24 L8 -20 L5 -22 Z" fill="${hair}" stroke-width="2"/>` +
    `<path d="M5 -12 L21 -12 L20 -3 L7 1 Z" fill="${A.dk}" stroke-width="2.5"/>`;
  const sideHoodFx = `<path d="M3 -30 L17 -36 L22 -24 L21 -10" fill="none" stroke="${A.ne}" stroke-width="2" stroke-linecap="round"/><path d="M9 -19 L19 -18 L18.5 -15.5 L10 -16.5 Z" fill="${A.ne}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 -18.5 L17 -17.8" stroke="#FFFFFF" stroke-width="1.2"/><path d="M8 -21.5 L19 -21" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path d="M8 -7 L19 -8" stroke="${A.ne}" stroke-width="1.5"/>`;
  // Mũ trùm mặt trước.
  const frontHood =
    `<path d="M-13 -38 L-11 -56 L-3 -43 Z M13 -38 L11 -56 L3 -43 Z" fill="${A.ch}"/><path d="M-11 -51 L-9 -44 M11 -51 L9 -44" stroke="${A.ne}" stroke-width="1.8"/>` +
    `<path d="M-21 -26 L-15 -40 L0 -46 L15 -40 L21 -26 L21 -10 L12 0 L0 3 L-12 0 L-21 -10 Z" fill="${A.ch}"/><path d="M0 -46 L15 -40 L21 -26 L21 -10 L12 0 L0 3 Z" fill="${A.chD}" stroke="none"/><path d="M-21 -26 L-15 -40 L0 -46 L15 -40 L21 -26 L21 -10 L12 0 L0 3 L-12 0 L-21 -10 Z" fill="none"/>` +
    `<path d="M-13 -28 L13 -28 L12 -6 L0 -1 L-12 -6 Z" fill="${A.skin}" stroke-width="2.5"/><path d="M-13 -28 L13 -28 L13 -23 L8 -25.5 L3 -21.5 L-2 -25.5 L-8 -22 L-13 -24 Z" fill="${hair}" stroke-width="2"/>` +
    `<path d="M-13 -12 L13 -12 L11 -4 L0 1 L-11 -4 Z" fill="${A.dk}" stroke-width="2.5"/>`;
  const frontHoodFx = `<path d="M-18 -30 L-13 -39 L0 -44 L13 -39 L18 -30" fill="none" stroke="${A.ne}" stroke-width="2" stroke-linecap="round"/><path d="M-11 -19 L-3.5 -17.5 L-4 -15 L-10.5 -16 Z M11 -19 L3.5 -17.5 L4 -15 L10.5 -16 Z" fill="${A.ne}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M-9.5 -17.6 L-5 -16.8 M9.5 -17.6 L5 -16.8" stroke="#FFFFFF" stroke-width="1.2"/><path d="M-12 -21.5 L-4 -19.5 M12 -21.5 L4 -19.5" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/><path d="M-9 -7 L9 -7" stroke="${A.ne}" stroke-width="1.5"/>`;
  const backHood =
    `<path d="M-13 -38 L-11 -56 L-3 -43 Z M13 -38 L11 -56 L3 -43 Z" fill="${A.ch}"/>` +
    `<path d="M-21 -26 L-15 -40 L0 -46 L15 -40 L21 -26 L21 -10 L12 0 L0 3 L-12 0 L-21 -10 Z" fill="${A.ch}"/><path d="M0 -46 L15 -40 L21 -26 L21 -10 L12 0 L0 3 Z" fill="${A.chD}" stroke="none"/><path d="M-21 -26 L-15 -40 L0 -46 L15 -40 L21 -26 L21 -10 L12 0 L0 3 L-12 0 L-21 -10 Z" fill="none"/>` +
    `<path d="M0 -45 L0 -4" stroke-width="2"/><path d="M-6 -4 L0 10 L6 -4 Z" fill="${A.chD}" stroke-width="2.5"/>`;
  const backHoodFx = `<path d="M-3 -44 L-3 -6 M3 -44 L3 -6" stroke="${A.ne}" stroke-width="1.5"/>${star4(-10, -24, 2.6)}${star4(11, -16, 2)}`;
  // Áo choàng khói (sau lưng, hướng ngang): mép rách như khói, điểm sao.
  const capeSide =
    `<path d="M-8 -47 L-24 -42 L-37 -24 L-33 -13 L-43 -2 L-29 -3 L-27 10 L-15 1 L-8 -4 Z" fill="${A.chD}"/><path d="M-12 -40 L-24 -26 L-22 -8" fill="none" stroke="${A.chL}" stroke-width="2"/>${star4(-27, -20, 3, A.star, ' stroke="none"')}${star4(-19, -6, 2, A.ne, ' stroke="none"')}${star4(-34, -6, 1.8, A.star, ' stroke="none"')}`;
  const torsoSide =
    capeSide +
    `<path d="M-5 -49 L5 -49 L5 -42 L-5 -42 Z" fill="${A.dk}"/><path d="M-13 -44 L9 -46 L17 -36 L15 -20 L10 -8 L10 4 L-11 4 L-12 -8 L-15 -26 Z" fill="${A.ch}"/><path d="M-12 -43 L-3 -44 L-5 -9 L-10 3 L-11 -8 L-14 -26 Z" fill="${A.chD}" stroke="none"/><path d="M-13 -44 L9 -46 L17 -36 L15 -20 L10 -8 L10 4 L-11 4 L-12 -8 L-15 -26 Z" fill="none"/>` +
    `<path d="M-13 -46 L10 -48 L14 -39 L-12 -37 Z" fill="${A.chL}" stroke-width="2.5"/><path d="M-9 -37 L11 -14" stroke="${A.ne}" stroke-width="2.4" stroke-linecap="round"/>` +
    `<path d="M-12 -10 L11 -10 L10.5 2 L-11.5 2 Z" fill="${A.dk}" stroke-width="2.5"/>${star4(0, -4, 4.2, A.ne, ` stroke="${INK}" stroke-width="1.5"`)}`;
  const torsoFront =
    // Mặt trước: không vạt áo choàng hai bên (dáng gọn, khác áo choàng rộng của Pháp sư); áo choàng chỉ thấy ở lưng / hướng ngang.
    `<path d="M-6 -50 L6 -50 L6 -42 L-6 -42 Z" fill="${A.dk}"/><path d="M-21 -46 L21 -46 L18 -28 L12 -11 L12 4 L-12 4 L-12 -11 L-18 -28 Z" fill="${A.ch}"/><path d="M0 -46 L21 -46 L18 -28 L12 -11 L12 4 L0 4 Z" fill="${A.chD}" stroke="none"/><path d="M-21 -46 L21 -46 L18 -28 L12 -11 L12 4 L-12 4 L-12 -11 L-18 -28 Z" fill="none"/>` +
    `<path d="M-14 -47 L14 -47 L9 -36 L0 -32 L-9 -36 Z" fill="${A.chL}" stroke-width="2.5"/><path d="M-15 -38 L10 -14" stroke="${A.ne}" stroke-width="2.4" stroke-linecap="round"/>` +
    `<path d="M-13 -11 L13 -11 L13 3 L-13 3 Z" fill="${A.dk}" stroke-width="2.5"/>${star4(0, -4, 4.5, A.ne, ` stroke="${INK}" stroke-width="1.5"`)}`;
  const torsoBack =
    `<path d="M-6 -50 L6 -50 L6 -42 L-6 -42 Z" fill="${A.dk}"/><path d="M-21 -46 L21 -46 L18 -28 L12 -11 L12 4 L-12 4 L-12 -11 L-18 -28 Z" fill="${A.ch}"/>` +
    `<path d="M-22 -47 L22 -47 L27 -24 L25 -6 L30 6 L18 3 L12 12 L4 4 L-4 11 L-11 3 L-19 10 L-24 -2 L-29 2 L-26 -16 Z" fill="${A.chD}"/><path d="M0 -47 L22 -47 L27 -24 L25 -6 L30 6 L18 3 L12 12 L4 4 Z" fill="${A.dk}" stroke="none"/><path d="M-22 -47 L22 -47 L27 -24 L25 -6 L30 6 L18 3 L12 12 L4 4 L-4 11 L-11 3 L-19 10 L-24 -2 L-29 2 L-26 -16 Z" fill="none"/>` +
    `<path d="M-14 -46 L14 -46 L10 -38 L-10 -38 Z" fill="${A.chL}" stroke-width="2.5"/>` +
    `${star4(-12, -28, 3.2, A.star, ' stroke="none"')}${star4(9, -20, 2.4, A.ne, ' stroke="none"')}${star4(-4, -8, 2, A.star, ' stroke="none"')}${star4(15, -36, 1.8, A.star, ' stroke="none"')}`;
  return {
    'gmA-thigh-n': g('gmA-thigh-n', thigh(n)),
    'gmA-shin-n': g('gmA-shin-n', shin(n)),
    'gmA-foot-n': g('gmA-foot-n', foot(n)),
    'gmA-uarm-n': g('gmA-uarm-n', `<path d="M-5 -3 L5 -3 L4.5 17 L-4.5 17 Z" fill="${A.ch}"/>`),
    'gmA-farm-n': g('gmA-farm-n', `<path d="M-5 -1 L5 -1 L6.5 13 L-6.5 13 Z" fill="${A.chL}"/><path d="M-5.5 4 L5.5 7" stroke="${A.ne}" stroke-width="2"/>`),
    'gmA-fist-n': g('gmA-fist-n', claws(A.chL), 2.5),
    'gmA-pad-n': g('gmA-pad-n', `<path d="M-9 -6 L7 -7 L10 2 L-7 6 Z" fill="${A.chL}"/><path d="M-6 -3 L6 -4" stroke="${A.ne}" stroke-width="1.8" stroke-linecap="round"/>`),
    'gmA-thigh-f': g('gmA-thigh-f', thigh(f)),
    'gmA-shin-f': g('gmA-shin-f', shin(f)),
    'gmA-foot-f': g('gmA-foot-f', foot(f)),
    'gmA-uarm-f': g('gmA-uarm-f', `<path d="M-5 -3 L5 -3 L4.5 17 L-4.5 17 Z" fill="${A.chD}"/>`),
    'gmA-farm-f': g('gmA-farm-f', `<path d="M-5 -1 L5 -1 L6.5 13 L-6.5 13 Z" fill="${A.ch}"/><path d="M-5.5 4 L5.5 7" stroke="${A.ne}" stroke-width="2"/>`),
    'gmA-fist-f': g('gmA-fist-f', claws(A.chD), 2.5),
    'gmA-pad-f': g('gmA-pad-f', `<path d="M-9 -6 L7 -7 L10 2 L-7 6 Z" fill="${A.ch}"/>`),
    'gmA-torso': g('gmA-torso', torsoSide),
    'gmA-head': `<g id="gmA-head"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round">${sideHood}</g>${sideHoodFx}</g>`,
    'gmA-corehex': `<g id="gmA-corehex" stroke="${INK}" stroke-linejoin="round">${star4(0, 0, 5.5, A.ne, ' stroke-width="1.8"')}${star4(0, 0, 2.2, '#FFFFFF', ' stroke="none"')}</g>`,
    // Đoản Đao Bóng: lưỡi trăng liềm chàm viền tím nhạt (ngắn hơn kiếm Hộ vệ).
    'gmA-sword': `<g id="gmA-sword"><path d="M4 -4 Q22 -12 40 -10 Q30 -2 22 3 L4 3 Z" fill="${A.ne}" opacity="0.55" filter="url(#gmA-blur)"/><g stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M-8 -2.5 L0 -2.5 L0 2.5 L-8 2.5 Z" fill="${A.dk}"/><path d="M4 -3 Q22 -11 40 -10 Q30 -2 22 3 L4 3 Z" fill="${A.ch}"/><path d="M6 -2 Q22 -9 36 -9" fill="none" stroke="${A.ne}" stroke-width="2"/><path d="M0 -6 L4 -6 L4 6 L0 6 Z" fill="${A.silD}"/></g>${star4(-10, 0, 3, A.ne, ` stroke="${INK}" stroke-width="1.2"`)}</g>`,
    // Tay phụ: đao cầm ngược (thay khiên) — mặt trước và lưng.
    'gmA-shield': `<g id="gmA-shield" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M-2.5 -9 L2.5 -9 L2.5 2 L-2.5 2 Z" fill="${A.dk}"/><path d="M-5 2 L5 2 L5 5 L-5 5 Z" fill="${A.silD}"/><path d="M-3 5 Q-11 16 -5 30 Q1 20 3 5 Z" fill="${A.ch}"/><path d="M-2 8 Q-8 17 -5 26" fill="none" stroke="${A.ne}" stroke-width="1.8"/></g>`,
    'gB-shield': `<g id="gB-shield" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M-2.5 -9 L2.5 -9 L2.5 2 L-2.5 2 Z" fill="${A.dk}"/><path d="M-5 2 L5 2 L5 5 L-5 5 Z" fill="${A.silD}"/><path d="M-3 5 Q-11 16 -5 30 Q1 20 3 5 Z" fill="${A.chD}"/></g>`,
    'gF-thigh-l': g('gF-thigh-l', `<path d="M-8 -2 L8 -2 L7 23 L-7 23 Z" fill="${A.dk}"/><path d="M-6 2 L6 2 L5.5 15 L-5.5 15 Z" fill="${A.ch}" stroke-width="2.5"/>`),
    'gF-thigh-r': g('gF-thigh-r', `<path d="M-8 -2 L8 -2 L7 23 L-7 23 Z" fill="${A.dk}"/><path d="M-6 2 L6 2 L5.5 15 L-5.5 15 Z" fill="${A.chD}" stroke-width="2.5"/>`),
    'gF-shin-l': g('gF-shin-l', `<path d="M-7.5 0 L7.5 0 L8.5 19 L-8.5 19 Z" fill="${A.ch}"/><path d="M-6 7 L6 11" stroke="${A.ne}" stroke-width="2"/>`),
    'gF-shin-r': g('gF-shin-r', `<path d="M-7.5 0 L7.5 0 L8.5 19 L-8.5 19 Z" fill="${A.chD}"/><path d="M6 7 L-6 11" stroke="${A.ne}" stroke-width="2"/>`),
    'gF-boot-l': g('gF-boot-l', `<path d="M-9 -11 L9 -11 L12 -3 L-12 -3 Z" fill="${A.ch}"/><path d="M-12.5 -4 L12.5 -4 L12.5 1 L-12.5 1 Z" fill="${A.dk}" stroke-width="2.5"/>`),
    'gF-boot-r': g('gF-boot-r', `<path d="M-9 -11 L9 -11 L12 -3 L-12 -3 Z" fill="${A.chD}"/><path d="M-12.5 -4 L12.5 -4 L12.5 1 L-12.5 1 Z" fill="${A.dk}" stroke-width="2.5"/>`),
    'gF-pad-l': g('gF-pad-l', `<path d="M-10 -6 L8 -8 L10 4 L-11 6 Z" fill="${A.chL}"/><path d="M-8 -3 L6 -5" stroke="${A.ne}" stroke-width="1.8" stroke-linecap="round"/>`),
    'gF-pad-r': g('gF-pad-r', `<path d="M10 -6 L-8 -8 L-10 4 L11 6 Z" fill="${A.ch}"/><path d="M8 -3 L-6 -5" stroke="${A.ne}" stroke-width="1.8" stroke-linecap="round"/>`),
    'gF-torso': g('gF-torso', torsoFront),
    'gB-torso': g('gB-torso', torsoBack),
    'gF-head': `<g id="gF-head"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round">${frontHood}</g>${frontHoodFx}</g>`,
    'gB-head': `<g id="gB-head"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round">${backHood}</g>${backHoodFx}</g>`,
    // Bản nữ: đuôi tóc thò ra sau mũ trùm + vạt áo rách như khói (thay váy giáp).
    'gfA-sec': g('gfA-sec', `<path d="M2 -5 L-10 -9 L-24 -7 L-36 2 L-42 15 L-31 10 L-25 20 L-14 14 L-7 21 L2 8 Z" fill="${hair}"/><path d="M-10 0 L-24 -1 L-37 7 L-31 10 L-25 20 L-14 14 L-7 21 L-2 11 Z" fill="${hairD}" stroke="none"/><path d="M-4 -7 L2 -3 L1 6 L-5 2 Z" fill="${A.ne}" stroke-width="2"/>`, 2.5),
    'gfA-skirt-f': g('gfA-skirt-f', `<path d="M-15 -3 L15 -3 L20 12 L14 22 L8 14 L2 23 L-4 14 L-10 22 L-16 13 Z" fill="${A.ch}"/><path d="M0 -3 L15 -3 L20 12 L14 22 L8 14 L2 23 Z" fill="${A.chD}" stroke="none"/><path d="M-15 -3 L15 -3 L20 12 L14 22 L8 14 L2 23 L-4 14 L-10 22 L-16 13 Z" fill="none"/>${star4(-8, 8, 2.2, A.ne, ' stroke="none"')}`),
    'gfA-skirt-b': g('gfA-skirt-b', `<path d="M-15 -3 L15 -3 L20 12 L14 22 L8 14 L2 23 L-4 14 L-10 22 L-16 13 Z" fill="${A.chD}"/>${star4(7, 9, 2.2, A.star, ' stroke="none"')}`),
  };
}

/** Móng Vuốt Bóng (2 tay) — thay đầu búa trong khung đã sinh (cùng gốc tay, cùng góc vung = cùng hitbox vùng). */
const CLAW = `<g id="gmA-hammer"><path d="M32 -16 Q54 -30 68 -42 Q58 -12 40 -4 Z M38 -3 Q60 -4 74 0 Q60 5 38 5 Z M32 12 Q54 24 68 40 Q54 18 38 6 Z" fill="${A.chL}" opacity="0.6" filter="url(#gmA-blur)"/><g stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M-14 -3 L30 -4.5 L30 4.5 L-14 3 Z" fill="${A.dk}"/><path d="M-17 -3.5 L-12 -3.5 L-12 3.5 L-17 3.5 Z" fill="${A.silD}"/><path d="M26 -12 L40 -10 L42 10 L26 12 Z" fill="${A.ch}"/><path d="M36 -10 Q54 -22 66 -38 Q56 -12 40 -5 Z" fill="${A.ne}"/><path d="M40 -2.5 Q58 -3.5 72 0 Q58 3.5 40 3 Z" fill="${A.ne}"/><path d="M36 9 Q54 20 66 36 Q54 14 40 5 Z" fill="${A.ne}"/></g><path d="M40 -7 Q54 -16 63 -32 M44 0 L68 0 M40 7 Q54 16 63 32" fill="none" stroke="${A.sil}" stroke-width="1.6"/><path d="M6 -2 L6 2 M12 -2 L12 2 M18 -2 L18 2" stroke="${A.ne}" stroke-width="2"/>${star4(33, 0, 4.5, A.neW, ` stroke="${INK}" stroke-width="1.5"`)}</g>`;
/** Phi Tiêu Bóng cầm tay (sao 4 cánh chàm viền tím) — thay kiếm trong clip *_gun. */
const STAR_HELD = `<g id="as-star">${star4(12, 0, 13, A.ch, ` stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"`)}${star4(12, 0, 6, A.ne, ' stroke="none"')}<circle cx="12" cy="0" r="1.6" fill="${A.dk}"/></g>`;
const EMPTY = '<g id="as-none"/>';

/** Phi tiêu bay + vệt sao tím (toạ độ khung, trước scale). */
function starShot(face, k) {
  const d = face === 'side' ? [1, 0] : face === 'down' ? [0, 1] : [0, -1];
  const o = face === 'side' ? [30, -72] : face === 'down' ? [10, -46] : [-10, -104];
  const x = o[0] + d[0] * 26 * k, y = o[1] + d[1] * 18 * k;
  const tx = x - d[0] * 30, ty = y - d[1] * 22;
  const trail = `<path d="M${tx} ${ty} L${x} ${y}" stroke="${A.ne}" stroke-width="8" stroke-linecap="round" opacity="0.45"/>`;
  const s = 13 + (face === 'down' ? 3 * k : face === 'up' ? -2 * k : 0);
  return `${trail}${star4(x, y, s, A.ch, ` stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" transform="rotate(${45 * k} ${x} ${y})"`)}${star4(x, y, s * 0.45, A.ne, ` stroke="none" transform="rotate(${45 * k} ${x} ${y})"`)}${star4(x + 14 * (d[1] || 1) * 0.6, y - 12, 2.5, A.star)}`;
}
/** Quạt 3 phi tiêu cho chiêu (skill_gun). */
function starFan(face, k) {
  const d = face === 'side' ? 0 : face === 'down' ? 90 : -90;
  const o = face === 'side' ? [26, -72] : face === 'down' ? [6, -50] : [-6, -100];
  return [-22, 0, 22]
    .map((a) => {
      const r = ((d + a) * Math.PI) / 180;
      const x = o[0] + Math.cos(r) * 30 * k, y = o[1] + Math.sin(r) * 26 * k;
      return `<path d="M${o[0]} ${o[1]} L${x} ${y}" stroke="${A.ne}" stroke-width="7" stroke-linecap="round" opacity="0.45"/>${star4(x, y, 12, A.ch, ` stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"`)}${star4(x, y, 5.5, A.ne, ' stroke="none"')}`;
    })
    .join('');
}

/** Trúng đòn: thân tách thành khói bóng tím sau lưng (Ám, không máu me). k = độ đậm 0..1. */
function shadowPuff(face, k) {
  const bx = face === 'side' ? -50 : face === 'down' ? -40 : 40;
  const puff = (x, y, r, op) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.8}" fill="${A.chL}" opacity="${(op * k).toFixed(2)}"/>`;
  return `<g>${puff(bx, -78, 28, 1)}${puff(bx - 6, -108, 20, 0.9)}${puff(bx + 8, -48, 18, 0.85)}${puff(bx + 18, -92, 16, 0.8)}${puff(-bx * 0.9, -112, 9, 0.5)}${star4(bx - 4, -84, 6, A.ne)}${star4(-bx * 0.8, -110, 4, A.star)}${star4(bx + 10, -104, 3.5, A.star)}</g>`;
}
/** Vuốt trúng: ba vệt cào tím mờ (thay cảm giác nện búa), k = độ đậm. */
function clawMarks(face, k) {
  const c = face === 'side' ? [40, -50] : face === 'down' ? [0, -22] : [0, -118];
  return [-12, 0, 12]
    .map((o) => `<path d="M${c[0] - 22 + o} ${c[1] - 26} Q${c[0] + o} ${c[1] - 6} ${c[0] + 18 + o} ${c[1] + 18}" fill="none" stroke="${A.ne}" stroke-width="${(7 * k).toFixed(1)}" stroke-linecap="round" opacity="${(0.85 * k).toFixed(2)}"/><path d="M${c[0] - 20 + o} ${c[1] - 24} Q${c[0] + o} ${c[1] - 6} ${c[0] + 16 + o} ${c[1] + 16}" fill="none" stroke="#FFFFFF" stroke-width="${(2.5 * k).toFixed(1)}" stroke-linecap="round" opacity="${k.toFixed(2)}"/>`)
    .join('');
}
/** Lên cấp: vòng sao tím quanh bé (thêm vào cột sáng chung). */
function starRing(k) {
  return [0, 60, 120, 180, 240, 300]
    .map((a) => {
      const r = ((a + k * 25) * Math.PI) / 180;
      return star4(Math.cos(r) * 38, -64 + Math.sin(r) * 46, 8 + (a % 120 ? 0 : 3), a % 120 ? A.star : A.ne, ` stroke="${INK}" stroke-width="1.2"`);
    })
    .join('');
}

const GUN_CLIPS = {
  idle_gun: { fps: 12, loop: true, facings: ['down', 'side', 'up'], frames: 4 },
  run_gun: { fps: 12, loop: true, facings: ['down', 'side', 'up'], frames: 8, events: { 0: 'step', 4: 'step' } },
  attack_gun: { fps: 18, loop: false, facings: ['down', 'side', 'up'], frames: 4, events: { 1: 'release' } },
  skill_gun: { fps: 12, loop: false, facings: ['down', 'side', 'up'], frames: 8, events: { 4: 'release' } },
};

/** Đổi màu 1 khung: dải bóng HD (hdg-*) tính lại từ màu mới, rồi thay màu phẳng theo PAL. */
function recolor(svg) {
  let out = svg.replace(/<linearGradient id="hdg-([0-9A-F]{6})"[^>]*>.*?<\/linearGradient>/g, (m, c) => {
    const n = PAL['#' + c];
    if (!n) return m;
    return `<linearGradient id="hdg-${c}" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="${mix(n, '#FFFFFF', 0.22)}"/><stop offset="0.45" stop-color="${n}"/><stop offset="1" stop-color="${mix(n, '#0B0A1F', 0.28)}"/></linearGradient>`;
  });
  // Chỉ đổi màu ngoài các dải hdg đã tính (giữ id hdg-XXXXXX nguyên để url() còn khớp).
  out = out.replace(/(stop-color|fill|stroke)="(#[0-9A-Fa-f]{6})"/g, (m, k, c) => (PAL[c.toUpperCase()] && !m.includes('hdg') ? `${k}="${PAL[c.toUpperCase()]}"` : m));
  return out;
}
/** Thay 1 def nằm trọn trên 1 dòng trong <defs> (DEFS của rig mỗi bộ phận một dòng). */
const replaceDef = (svg, id, def) => svg.replace(new RegExp(`<g id="${id}">[^\\n]*`), def);
/** Gỡ vệt chém kiếm (slashArc của rig) khỏi khung dùng cho Phi Tiêu: đòn ném không có vệt chém. */
const stripSlash = (svg) =>
  svg.replace(/<g(?: transform="translate\(0,0\)")?><path d="[^"]*" fill="none" stroke="#[0-9A-F]{6}" stroke-width="[\d.]+" stroke-linecap="round" opacity="[\d.]+" filter="url\(#gmA-blur\)"\/><path d="[^"]*" fill="none" stroke="#FFFFFF"[^>]*\/>(?:<path d="[^"]*" fill="#[0-9A-F]{6}"\/>)*<\/g>/g, '');
/** Chèn hình SAU thân (ngay sau bóng đổ dưới chân). */
const addPre = (svg, fx) => svg.replace(/(filter="url\(#g-shadowblur\)"\/>)/, `$1${fx}`);
const addFx = (svg, fx) => svg.replace(/<\/g><\/svg>\n?$/, `${fx}</g></svg>\n`);

/**
 * Dựng 1 atlas Sát Thủ: chạy rig Hộ vệ với bộ phận Bóng Đêm Sao, đổi màu, thay búa → vuốt, thêm 4 clip Phi Tiêu (*_gun).
 * @param {{ atlas: string, female?: boolean, hair: string }} o
 */
export function buildAssassin({ atlas, female = false, hair }) {
  const side = JSON.parse(readFileSync(join(HERE, female ? 'guardian_f.side.json' : 'guardian_m.side.json'), 'utf8'));
  const defs = assassinDefs({ hair });
  const NARROW = 0.9;
  const tailOf = (p) => Math.max(-22, Math.min(22, 4 + (p.bob ?? 0) * 2.5 + (p.lift ?? 0) * 1.2 + (p.tilt ?? 0) * 1.2 + (p.head ?? 0) * 0.6));
  buildGuardian({
    atlas,
    side,
    defs,
    ...(female && {
      shoulderX: 20,
      frontTorso: (down) => `<use href="#${down ? 'gfA-skirt-f' : 'gfA-skirt-b'}"/><g transform="scale(${NARROW},1)"><use href="#${down ? 'gF-torso' : 'gB-torso'}"/></g>`,
      frontHead: (down, P) => {
        const t = +(P.tail ?? 4).toFixed(1);
        if (down) return `<use href="#gfA-sec" transform="translate(13,-34) rotate(${18 + t}) scale(-1,1)"/><use href="#gF-head"/>`;
        return `<use href="#gB-head"/><use href="#gfA-sec" transform="translate(0,-22) rotate(${-90 + t * 0.7})"/>`;
      },
      frontPoses: (poses, loop) => poses.map((p, i) => ({ ...p, tail: tailOf(poses[i > 0 ? i - 1 : loop ? poses.length - 1 : 0]) })),
    }),
  });
  const dir = join(ART, 'sprites', atlas);
  const read = (clip) => readdirSync(join(dir, clip)).sort().map((f) => readFileSync(join(dir, clip, f), 'utf8'));
  const all = {};
  for (const clip of readdirSync(dir)) {
    all[clip] = read(clip).map((s) => {
      let o = recolor(s);
      if (o.includes('id="gmA-hammer"')) o = replaceDef(o, 'gmA-hammer', CLAW);
      return o;
    });
  }
  for (const f of ['down', 'side', 'up']) all[`hurt_${f}`] = all[`hurt_${f}`].map((s, i) => addPre(s, shadowPuff(f, i ? 0.5 : 1)));
  for (const f of ['down', 'side', 'up'])
    for (const c of ['attack_hammer', 'skill_hammer']) all[`${c}_${f}`] = all[`${c}_${f}`].map((s, i) => (i === 4 ? addFx(s, clawMarks(f, 1)) : i === 5 ? addFx(s, clawMarks(f, 0.75)) : s));
  all.levelup_down = all.levelup_down.map((s, i) => (i >= 2 ? addFx(s, starRing(i)) : s));
  // Clip Phi Tiêu: suy từ clip kiếm cùng hướng; kiếm → phi tiêu cầm tay, khiên/đao phụ → tay không.
  const toStar = (s) => stripSlash(s).replace(/href="#gmA-sword"/g, 'href="#as-star"').replace(/href="#(gmA|gB)-shield"/g, 'href="#as-none"').replace('</defs>', `${STAR_HELD}${EMPTY}</defs>`);
  for (const f of ['down', 'side', 'up']) {
    const idle = all[`idle_${f}`], run = all[`run_${f}`], atk = all[`attack_sword_${f}`];
    all[`idle_gun_${f}`] = idle.map(toStar);
    all[`run_gun_${f}`] = run.map(toStar);
    all[`attack_gun_${f}`] = [1, 2, 3, 5].map((i, k) => (k === 1 || k === 2 ? addFx(toStar(atk[i]), starShot(f, k)) : toStar(atk[i])));
    all[`skill_gun_${f}`] = [idle[0], atk[0], atk[1], atk[1], atk[2], atk[3], atk[4], atk[5]].map((s, k) =>
      k >= 4 && k <= 6 ? addFx(toStar(s), starFan(f, k - 3)) : toStar(s),
    );
  }
  return all;
}

/** Ghi khung + spec (đồng bộ, sau buildAssassin). */
export function writeAssassin(atlas, all) {
  const dir = join(ART, 'sprites', atlas);
  rmSync(dir, { recursive: true, force: true });
  let n = 0;
  for (const clip of Object.keys(all).sort()) {
    mkdirSync(join(dir, clip), { recursive: true });
    all[clip].forEach((s, i) => {
      writeFileSync(join(dir, clip, `${String(i).padStart(2, '0')}.svg`), s);
      n++;
    });
  }
  const clips = { ...G_CLIPS, ...GUN_CLIPS };
  for (const [c, v] of Object.entries(clips)) for (const fc of v.facings) if (all[`${c}_${fc}`]?.length !== v.frames) throw new Error(`${c}_${fc}: ${all[`${c}_${fc}`]?.length} khung, spec cần ${v.frames}`);
  writeFileSync(join(ART, 'spec', `${atlas}.json`), JSON.stringify({ atlas, bundle: 'core', clips }, null, 2) + '\n');
  console.log(`✓ ${atlas}: ${n} khung SVG (Bóng Đêm Sao) → art/sprites/${atlas}/, spec → art/spec/${atlas}.json`);
}
