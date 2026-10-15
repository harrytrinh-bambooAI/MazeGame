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
const NARROW = 0.94;
const S6 = (tx, ty, inner) => `<g transform="scale(0.6) translate(${tx},${ty})">${inner}</g>`;
const SW = `stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"`;

const DEFS = {
  'mg-headF': `<g id="mg-headF">${S6(0, 176, `<g ${SW}><path d="M-42 -192 L-36 -238 L-6 -262 L28 -246 L42 -206 L34 -176 L-34 -176 Z" fill="#6A3DE8"/><path d="M-6 -262 L28 -246 L42 -206 L34 -176 L6 -176 L12 -232 Z" fill="#4E2BB8" stroke="none"/><path d="M-42 -192 L-36 -238 L-6 -262 L28 -246 L42 -206 L34 -176 L-34 -176 Z" fill="none"/><path d="M-26 -216 L26 -216 L22 -188 L0 -176 L-22 -188 Z" fill="#F1C6A0"/><path d="M0 -216 L26 -216 L22 -188 L0 -176 Z" fill="#D9A47C" stroke="none"/><path d="M-30 -204 L-26 -226 L-10 -230 L8 -226 L28 -230 L28 -214 L14 -218 L-4 -214 L-18 -218 L-24 -200 Z" fill="#2A1747" stroke-width="3"/></g><path d="M-36 -234 L-6 -256 L24 -243" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linejoin="round"/><path d="M-18 -201 L-6 -198 L-8 -192 L-18 -195 Z M18 -201 L6 -198 L8 -192 L18 -195 Z" fill="${INK}"/><path d="M-18 -201 L-23 -204 M18 -201 L23 -204" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/><path d="M-12 -198 L-9 -197 L-10 -195 Z M12 -198 L9 -197 L10 -195 Z" fill="#FFFFFF"/><path d="M-21 -208 L-6 -204 M21 -208 L6 -204" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M-20 -189 L-13 -187 M20 -189 L13 -187" stroke="${GOLD}" stroke-width="2.5" stroke-linecap="round"/><path d="M-6 -184 Q2 -181 9 -187" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`)}</g>`,
  'mg-headB': `<g id="mg-headB">${S6(0, 176, `<g ${SW}><path d="M-42 -192 L-36 -238 L-6 -262 L28 -246 L42 -206 L34 -176 L-34 -176 Z" fill="#6A3DE8"/><path d="M-6 -262 L28 -246 L42 -206 L34 -176 L-2 -176 Z" fill="#4E2BB8" stroke="none"/><path d="M-42 -192 L-36 -238 L-6 -262 L28 -246 L42 -206 L34 -176 L-34 -176 Z" fill="none"/><path d="M-6 -260 L-6 -180" stroke-width="2"/></g><path d="M-34 -232 L-8 -252" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>`)}</g>`,
  'mg-torsoB': `<g id="mg-torsoB">${S6(0, 84, `<g ${SW}><path d="M-46 -176 L46 -176 L72 -26 L42 -12 L20 -30 L0 -8 L-20 -30 L-42 -12 L-72 -26 Z" fill="#3A22A0"/><path d="M0 -176 L46 -176 L72 -26 L42 -12 L20 -30 L0 -8 Z" fill="#2E1A7A" stroke="none"/><path d="M-46 -176 L46 -176 L72 -26 L42 -12 L20 -30 L0 -8 L-20 -30 L-42 -12 L-72 -26 Z" fill="none"/></g><path d="M0 -122 L0 -40 M-24 -150 L-36 -50 M24 -150 L36 -50" stroke="${GOLD}" stroke-width="3" opacity="0.8"/><path d="M0 -112 L14 -104 L14 -88 L0 -80 L-14 -88 L-14 -104 Z" fill="none" stroke="${GOLD}" stroke-width="3.5"/><path d="M-66 -30 L-42 -16 L-20 -34 L0 -12 L20 -34 L42 -16 L66 -30" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linejoin="round"/>`)}</g>`,
  // Bím tóc: gốc ở chân bím (xoay quanh gốc theo góc trễ 1 khung).
  'mg-braidF': `<g id="mg-braidF">${S6(36, 186, `<g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"><path d="M-36 -186 L-26 -178 L-30 -164 L-40 -170 Z" fill="#3A2160"/><path d="M-40 -170 L-30 -164 L-34 -150 L-44 -156 Z" fill="#2A1747"/><path d="M-44 -156 L-34 -150 L-38 -136 L-48 -142 Z" fill="#3A2160"/><path d="M-48 -142 L-38 -136 L-40 -128 L-50 -134 Z" fill="${GOLD}"/><path d="M-50 -134 L-40 -128 L-50 -114 Z" fill="#2A1747"/></g>`)}</g>`,
  'mg-braidB': `<g id="mg-braidB">${S6(0, 180, `<g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"><path d="M-8 -180 L8 -180 L6 -164 L-6 -164 Z" fill="#3A2160"/><path d="M-6 -164 L6 -164 L5 -150 L-5 -150 Z" fill="#2A1747"/><path d="M-5 -150 L5 -150 L4 -142 L-4 -142 Z" fill="${GOLD}"/><path d="M-4 -142 L4 -142 L0 -128 Z" fill="#2A1747"/></g>`)}</g>`,
};

buildMage({
  atlas: 'mage_f',
  side: JSON.parse(readFileSync(join(HERE, 'mage_f.side.json'), 'utf8')),
  defs: DEFS,
  shoulderX: 30.5,
  frontTorso: () => `<g transform="scale(${NARROW},1)"><use href="#mg-torsoF"/></g>`,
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
