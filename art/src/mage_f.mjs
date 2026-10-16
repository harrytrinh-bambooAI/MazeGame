#!/usr/bin/env node
// Sinh khung SVG cho Pháp sư nữ (atlas mage_f) từ rig dùng chung (mage_rig.mjs) — cùng clip/số khung/fps/sự kiện với mage_m.
// Chạy: node art/src/mage_f.mjs && npm run assets
//   (bảng thiết kế đổi → chạy lại node art/src/mage_side_extract.mjs trước)
//
// Nguồn thiết kế: Design/02-nhan-vat/3-phap-su/nu/mage-female.dc.html — phương án A nữ (ĐÃ CHỐT):
//  - Hướng ngang: "Dải khung" (mage_f.side.json, bộ phận mfA-*; bím tóc trễ 1 khung đã có sẵn trong dải).
//  - Mặt trước/lưng: mũ trùm + mặt + bím (mf-a-head / mf-a-face / mf-a-braid) và lưng (mf-a-back) của hình 3 hướng;
//    bím là xương phụ trễ 1 khung (góc lấy từ tư thế khung trước).
//  - DECISIONS.md: nữ chung rig/số khung với nam, chỉ đổi đầu/tóc/thân hẹp ~6%.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildMage } from './mage_rig.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const INK = '#14122B';
const GOLD = '#FFD23F';
/** Thân hẹp ~6% so với bản nam (DECISIONS.md). */
const NARROW = 0.9;
/** Phối màu nữ: tóc tím bạc (lilac), môi hồng đậm, váy xòe viền vàng, nơ hồng-vàng. */
const HAIR = '#E3C4FF';
const HAIR_D = '#B58AE8';
const LIP = '#D63A6E';
const ROSE = '#FF9FB8';
const S6 = (tx, ty, inner) => `<g transform="scale(0.6) translate(${tx},${ty})">${inner}</g>`;
const SW = `stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"`;

/** Sửa bộ phận hướng ngang (trích từ bảng) cho nữ: tóc, môi, váy xòe. Chỉ đổi đúng bộ phận, không đụng màu chỗ khác. */
function feminizeSide(side) {
  const seg = (defs, id, fn) => {
    const i = defs.indexOf(`<g id="${id}"`);
    const j = defs.indexOf('<g id="', i + 5);
    return defs.slice(0, i) + fn(defs.slice(i, j < 0 ? undefined : j)) + (j < 0 ? '' : defs.slice(j));
  };
  let d = side.defs;
  d = seg(d, 'mfA-head', (x) =>
    x
      .replace('fill="#3A2160" stroke-width="3.45"/>', `fill="${HAIR}" stroke-width="3.45"/>`)
      .replace('<path d="M2 -218', `<path d="M-26 -204 L-32 -172 L-27 -142 L-12 -166 L-10 -200 Z" fill="${HAIR}" stroke-width="3.45"/><path d="M2 -218`)
      .replace('stroke="#14122B" stroke-width="2.875" stroke-linecap="round"/><path d="M14 -207', `stroke="#14122B" stroke-width="2.875" stroke-linecap="round"/><path d="M29 -202 L36 -207 M29 -200 L35 -200" stroke="#14122B" stroke-width="2.4" stroke-linecap="round"/><path d="M14 -207`)
      .replace('fill="none" stroke="#14122B" stroke-width="2.875" stroke-linecap="round"/><path d="M-28 -238', `fill="none" stroke="${LIP}" stroke-width="4.4" stroke-linecap="round"/><circle cx="21" cy="-190" r="3.6" fill="#FF8DB5" opacity="0.55" stroke="none"/><path d="M-28 -238`),
  );
  d = seg(d, 'mfA-braid', (x) => x.replaceAll('#2A1747', HAIR).replaceAll('#3A2160', HAIR_D));
  d = seg(d, 'mfA-torso', (x) =>
    x.replace('<g transform="scale(0.6) translate(0,84)">', `<g transform="scale(0.6) translate(0,84)"><path d="M-22 -72 L30 -72 L48 -22 L26 -8 L4 -20 L-16 -6 L-34 -22 Z" fill="#6A3DE8"/><path d="M-22 -72 L2 -72 L4 -20 L-16 -6 L-34 -22 Z" fill="#4E2BB8" stroke="none"/><path d="M-34 -22 L-16 -6 L4 -20 L26 -8 L48 -22" fill="none" stroke="#FFD23F" stroke-width="3.5" stroke-linejoin="round"/><path d="M10 -96 L26 -108 L28 -86 Z M10 -96 L24 -76 L12 -78 Z" fill="${ROSE}" stroke-width="2.9"/>`),
  );
  return { ...side, defs: d };
}

const DEFS = {
  // Váy xòe mặt trước: trải rộng dưới thân, viền vàng răng cưa, bùa sao giữa.
  'mfA-skirt-f': `<g id="mfA-skirt-f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-16 -3 L16 -3 L27 18 L14 25 L7 19 L0 26 L-7 19 L-14 25 L-27 18 Z" fill="#6A3DE8"/><path d="M0 -3 L16 -3 L27 18 L14 25 L7 19 L0 26 Z" fill="#4E2BB8" stroke="none"/><path d="M-8 0 L-12 19 M0 0 L0 20 M8 0 L12 19" stroke="#8B63F0" stroke-width="2" fill="none"/><path d="M-27 18 L-14 25 L-7 19 L0 26 L7 19 L14 25 L27 18" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linejoin="round"/><path d="M0 4 L3 10 L9 12 L3 14 L0 20 L-3 14 L-9 12 L-3 10 Z" fill="${GOLD}" stroke-width="1.6"/></g>`,
  'mg-headF': `<g id="mg-headF">${S6(0, 176, `<g ${SW}><path d="M-42 -192 L-36 -238 L-6 -262 L28 -246 L42 -206 L34 -176 L-34 -176 Z" fill="#6A3DE8"/><path d="M-6 -262 L28 -246 L42 -206 L34 -176 L6 -176 L12 -232 Z" fill="#4E2BB8" stroke="none"/><path d="M-42 -192 L-36 -238 L-6 -262 L28 -246 L42 -206 L34 -176 L-34 -176 Z" fill="none"/><path d="M-26 -216 L26 -216 L22 -188 L0 -176 L-22 -188 Z" fill="#F1C6A0"/><path d="M0 -216 L26 -216 L22 -188 L0 -176 Z" fill="#D9A47C" stroke="none"/><path d="M-30 -204 L-26 -226 L-10 -230 L8 -226 L28 -230 L28 -214 L14 -218 L-4 -214 L-18 -218 L-24 -200 Z" fill="#E3C4FF" stroke-width="3"/><path d="M-30 -206 L-37 -190 L-35 -170 L-26 -182 L-27 -200 Z M30 -206 L37 -190 L35 -170 L26 -182 L27 -200 Z" fill="#E3C4FF" stroke-width="3"/></g><path d="M20 -246 L24 -238 L32 -235 L24 -232 L20 -224 L16 -232 L8 -235 L16 -238 Z" fill="${GOLD}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-36 -234 L-6 -256 L24 -243" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linejoin="round"/><path d="M-18 -201 L-6 -198 L-8 -192 L-18 -195 Z M18 -201 L6 -198 L8 -192 L18 -195 Z" fill="${INK}"/><path d="M-18 -201 L-23 -204 M18 -201 L23 -204" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/><path d="M-12 -198 L-9 -197 L-10 -195 Z M12 -198 L9 -197 L10 -195 Z" fill="#FFFFFF"/><path d="M-21 -208 L-6 -204 M21 -208 L6 -204" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M-20 -189 L-13 -187 M20 -189 L13 -187" stroke="${GOLD}" stroke-width="2.5" stroke-linecap="round"/><path d="M-7 -184 Q2 -179 10 -187" fill="none" stroke="${LIP}" stroke-width="5" stroke-linecap="round"/><path d="M-22 -202 L-28 -208 M22 -202 L28 -208 M-21 -198 L-27 -199 M21 -198 L27 -199" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="-18" cy="-189" r="4.5" fill="#FF8DB5" opacity="0.55"/><circle cx="18" cy="-189" r="4.5" fill="#FF8DB5" opacity="0.55"/>`)}</g>`,
  'mg-headB': `<g id="mg-headB">${S6(0, 176, `<g ${SW}><path d="M-42 -192 L-36 -238 L-6 -262 L28 -246 L42 -206 L34 -176 L-34 -176 Z" fill="#6A3DE8"/><path d="M-6 -262 L28 -246 L42 -206 L34 -176 L-2 -176 Z" fill="#4E2BB8" stroke="none"/><path d="M-42 -192 L-36 -238 L-6 -262 L28 -246 L42 -206 L34 -176 L-34 -176 Z" fill="none"/><path d="M-6 -260 L-6 -180" stroke-width="2"/></g><path d="M-34 -232 L-8 -252" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>`)}</g>`,
  'mg-torsoB': `<g id="mg-torsoB">${S6(0, 84, `<g ${SW}><path d="M-46 -176 L46 -176 L72 -26 L42 -12 L20 -30 L0 -8 L-20 -30 L-42 -12 L-72 -26 Z" fill="#3A22A0"/><path d="M0 -176 L46 -176 L72 -26 L42 -12 L20 -30 L0 -8 Z" fill="#2E1A7A" stroke="none"/><path d="M-46 -176 L46 -176 L72 -26 L42 -12 L20 -30 L0 -8 L-20 -30 L-42 -12 L-72 -26 Z" fill="none"/></g><path d="M0 -122 L0 -40 M-24 -150 L-36 -50 M24 -150 L36 -50" stroke="${GOLD}" stroke-width="3" opacity="0.8"/><path d="M0 -112 L14 -104 L14 -88 L0 -80 L-14 -88 L-14 -104 Z" fill="none" stroke="${GOLD}" stroke-width="3.5"/><path d="M-66 -30 L-42 -16 L-20 -34 L0 -12 L20 -34 L42 -16 L66 -30" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linejoin="round"/>`)}</g>`,
  // Bím tóc: gốc ở chân bím (xoay quanh gốc theo góc trễ 1 khung).
  'mg-braidF': `<g id="mg-braidF">${S6(36, 186, `<g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"><path d="M-36 -186 L-26 -178 L-30 -164 L-40 -170 Z" fill="#B58AE8"/><path d="M-40 -170 L-30 -164 L-34 -150 L-44 -156 Z" fill="#E3C4FF"/><path d="M-44 -156 L-34 -150 L-38 -136 L-48 -142 Z" fill="#B58AE8"/><path d="M-48 -142 L-38 -136 L-40 -128 L-50 -134 Z" fill="${GOLD}"/><path d="M-50 -134 L-40 -128 L-50 -114 Z" fill="#E3C4FF"/></g>`)}</g>`,
  'mg-braidB': `<g id="mg-braidB">${S6(0, 180, `<g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"><path d="M-8 -180 L8 -180 L6 -164 L-6 -164 Z" fill="#B58AE8"/><path d="M-6 -164 L6 -164 L5 -150 L-5 -150 Z" fill="#E3C4FF"/><path d="M-5 -150 L5 -150 L4 -142 L-4 -142 Z" fill="${GOLD}"/><path d="M-4 -142 L4 -142 L0 -128 Z" fill="#E3C4FF"/></g>`)}</g>`,
};

buildMage({
  atlas: 'mage_f',
  side: feminizeSide(JSON.parse(readFileSync(join(HERE, 'mage_f.side.json'), 'utf8'))),
  defs: DEFS,
  shoulderX: 30.5,
  frontTorso: () => `<use href="#mfA-skirt-f"/><g transform="scale(${NARROW},1)"><use href="#mg-torsoF"/></g>`,
  // Bím (xương phụ, góc trễ 1 khung = P.tail) vẽ sau cầu vai — xuống: buông trước vai trái ảnh; lên: thả giữa lưng.
  frontOver: (down, P) => {
    const t = +(P.tail ?? 0).toFixed(1);
    if (down) return `<use href="#mg-braidF" transform="translate(-21.6,-6) rotate(${f(4 + t * 0.9)})"/>`;
    return `<use href="#mg-braidB" transform="translate(0,-2.4) rotate(${f(-t * 0.9)}) scale(1.15)"/>`;
  },
});

function f(n) {
  return +n.toFixed(1);
}
