#!/usr/bin/env node
// Sinh khung SVG cho Xạ thủ nữ (atlas ranger_f) từ rig dùng chung (ranger_rig.mjs) — cùng clip/số khung/fps/sự kiện với ranger_m.
// Chạy: node art/src/ranger_f.mjs && npm run assets
//
// Nguồn thiết kế: Design/02-nhan-vat/2-xa-thu/nu/ranger-female.dc.html — phương án A "Trinh sát Rừng" nữ (ĐÃ CHỐT).
// DECISIONS.md: nữ chung rig/số khung với nam, chỉ đổi đầu/tóc/thân hẹp ~6% + xương bím trễ 1 khung.
//  - Hướng ngang: đầu rfA-head / mũ sau rfA-head-back / bím rfA-braid chép nguyên từ bảng nữ (thu 0,86 cho khớp đầu rig nam);
//    tư thế dùng chung ranger_m.side.json (dải khung nữ vẽ bằng rig khác, không có nắm tay/giày rời → không ghép được rig chung).
//  - Mặt trước/lưng: đầu, tóc mái đỏ nâu, mi mắt, bím vắt vai theo hình 3 hướng rf-a-front / rf-a-back.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildRanger, half } from './ranger_rig.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const INK = '#14122B';
const OR = '#FF7A1A';
/** Thân hẹp ~6% so với bản nam. */
const NARROW = 0.9;
/** Phối màu nữ: tóc vàng mật ong, nơ cam, môi hồng đậm, váy lá. */
const LIP = '#D63A6E';
/** Đầu bảng nữ cao hơn đầu rig nam ~14% → thu lại. */
const HEAD_S = 0.86;

const F_HEAD = `<path d="M-54 -232 L-48 -292 L0 -322 L48 -292 L54 -232 L32 -212 L-32 -212 Z" fill="#1F6B42"/><path d="M-34 -278 L34 -278 L37 -246 L18 -216 L-18 -216 L-37 -246 Z" fill="#E8B48C"/><path d="M8 -276 L32 -276 L35 -246 L17 -218 L8 -218 Z" fill="#C98F68" stroke="none"/><path d="M-36 -280 L36 -280 L38 -256 L26 -266 L12 -262 L-4 -272 L-20 -268 L-36 -270 Z" fill="#F2C14E" stroke-width="3"/><path d="M-36 -276 L-42 -250 L-37 -222 L-28 -234 L-31 -262 Z M36 -276 L42 -250 L37 -222 L28 -234 L31 -262 Z" fill="#F2C14E" stroke-width="3"/><path d="M-16 -274 L-4 -268 M10 -268 L22 -274" stroke="#FFE7A0" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-50 -290 L0 -322 L50 -290 L46 -268 L0 -298 L-46 -268 Z" fill="#2E8B57"/><path d="M-44 -282 L0 -310 L44 -282" fill="none" stroke="${OR}" stroke-width="2.5"/><path d="M-30 -259 L-8 -253 L-8 -250 L-30 -256 Z M30 -259 L8 -253 L8 -250 L30 -256 Z" fill="${INK}" stroke="none"/><path d="M-27 -248 L-32 -252 M27 -248 L32 -252" stroke-width="2.5" stroke-linecap="round"/><path d="M-27 -248 L-10 -244 L-12 -238 L-25 -240 Z M27 -248 L10 -244 L12 -238 L25 -240 Z" fill="#FFFFFF" stroke-width="2"/><circle cx="-15" cy="-242" r="2.8" fill="${INK}" stroke="none"/><circle cx="17" cy="-242" r="2.8" fill="${INK}" stroke="none"/><path d="M-34 -235 L-24 -232 M34 -235 L24 -232" stroke="${OR}" stroke-width="3" stroke-linecap="round"/><path d="M-8 -226 L5 -224 L12 -231" fill="none" stroke="${LIP}" stroke-width="5.5" stroke-linecap="round"/><path d="M-29 -247 L-37 -255 M29 -247 L37 -255 M-28 -243 L-36 -244 M28 -243 L36 -244" stroke-width="3" stroke-linecap="round" fill="none"/><circle cx="-25" cy="-229" r="5.5" fill="#FF8DB5" opacity="0.55" stroke="none"/><circle cx="25" cy="-229" r="5.5" fill="#FF8DB5" opacity="0.55" stroke="none"/>`;
const F_BRAID = `<path d="M34 -250 L46 -236 L38 -220 L48 -206 L40 -190 L50 -176 L42 -162 L34 -176 L40 -190 L30 -206 L38 -220 L28 -236 Z" fill="#F2C14E"/><path d="M35 -170 L48 -174 L48 -163 L38 -159 Z" fill="${OR}" stroke-width="2.5"/>`;
const B_BRAID = `<path d="M28 -222 L40 -208 L32 -194 L42 -180 L34 -166 L44 -152 L36 -142 L26 -154 L30 -166 L22 -180 L30 -194 L20 -208 Z" fill="#F2C14E"/><path d="M30 -150 L42 -154 L42 -144 L32 -140 Z" fill="${OR}" stroke-width="2.5"/>`;

const DEFS = {
  // Váy lá ngắn (mặt trước / lưng / ngang) — vẽ dưới thân, che phần đùi trên; viền cam, nơ cam sau lưng.
  'rfA-skirt-f': `<g id="rfA-skirt-f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-15 -3 L15 -3 L22 15 L13 22 L7 17 L0 23 L-7 17 L-13 22 L-22 15 Z" fill="#2E8B57"/><path d="M0 -3 L15 -3 L22 15 L13 22 L7 17 L0 23 Z" fill="#1F6B42" stroke="none"/><path d="M-6 0 L-9 16 M6 0 L9 16" stroke="#3BA56A" stroke-width="2" fill="none"/><path d="M-22 15 L-13 22 L-7 17 L0 23 L7 17 L13 22 L22 15" fill="none" stroke="${OR}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  'rfA-skirt-b': `<g id="rfA-skirt-b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-15 -3 L15 -3 L22 15 L13 22 L7 17 L0 23 L-7 17 L-13 22 L-22 15 Z" fill="#2E8B57"/><path d="M-15 -3 L-2 -3 L-7 17 L-13 22 L-22 15 Z" fill="#1F6B42" stroke="none"/><path d="M-22 15 L-13 22 L-7 17 L0 23 L7 17 L13 22 L22 15" fill="none" stroke="${OR}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M0 2 L10 -4 L11 7 Z M0 2 L10 13 L3 12 Z" fill="${OR}" stroke-width="2"/><circle cx="0" cy="2" r="2.6" fill="#FFD23F" stroke-width="1.5"/></g>`,
  'rfA-skirt-s': `<g id="rfA-skirt-s" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-13 -3 L11 -3 L18 14 L9 21 L3 16 L-3 22 L-10 16 L-18 13 Z" fill="#2E8B57"/><path d="M-13 -3 L-3 -3 L-3 22 L-10 16 L-18 13 Z" fill="#1F6B42" stroke="none"/><path d="M-18 13 L-10 16 L-3 22 L3 16 L9 21 L18 14" fill="none" stroke="${OR}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  // Hướng ngang — chép nguyên từ bảng nữ.
  'rfA-head-back': `<g id="rfA-head-back" stroke="${INK}" stroke-width="6" stroke-linejoin="round"><g transform="scale(0.5) translate(0,210)"><path d="M-40 -232 L-42 -290 L2 -322 L40 -292 L30 -240 L-8 -212 Z" fill="#1F6B42"/></g></g>`,
  'rfA-head': `<g id="rfA-head" stroke="${INK}" stroke-width="6" stroke-linejoin="round"><g transform="scale(0.5) translate(0,210)"><path d="M-26 -280 L30 -280 L38 -252 L34 -236 L26 -218 L-14 -216 L-28 -240 Z" fill="#E8B48C"/><path d="M-24 -276 L-6 -276 L-6 -220 L-12 -219 L-25 -240 Z" fill="#C98F68" stroke="none"/><path d="M-8 -282 L34 -280 L38 -258 L26 -266 L14 -262 L4 -272 L-8 -268 Z" fill="#F2C14E" stroke-width="4.5"/><path d="M-38 -290 L2 -322 L40 -294 L36 -274 L2 -298 L-30 -268 L-30 -236 L-40 -232 Z" fill="#2E8B57"/><path d="M-30 -284 L2 -310 L34 -288" fill="none" stroke="${OR}" stroke-width="3.75"/><path d="M12 -257 L32 -253 L32 -250 L12 -255 Z" fill="${INK}" stroke="none"/><path d="M31 -244 L35 -248" stroke="${INK}" stroke-width="3.75" stroke-linecap="round"/><path d="M15 -248 L31 -244 L29 -238 L17 -240 Z" fill="#FFFFFF" stroke-width="3"/><circle cx="26" cy="-242" r="2.8" fill="${INK}" stroke="none"/><path d="M10 -234 L20 -231" stroke="${OR}" stroke-width="4.5" stroke-linecap="round"/><path d="M24 -226 L35 -229" stroke="${LIP}" stroke-width="5.5" stroke-linecap="round"/><path d="M30 -247 L37 -252 M29 -243 L36 -244" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="-232" r="4.5" fill="#FF8DB5" opacity="0.55" stroke="none"/></g></g>`,
  'rfA-braid': `<g id="rfA-braid" stroke="${INK}" stroke-width="6" stroke-linejoin="round"><g transform="scale(0.5) translate(26,234)"><path d="M-30 -236 L-42 -222 L-32 -208 L-44 -194 L-34 -180 L-44 -166 L-34 -156 L-24 -168 L-26 -180 L-22 -194 L-24 -208 L-20 -222 Z" fill="#F2C14E"/><path d="M-44 -176 L-25 -179 L-24 -170 L-42 -167 Z" fill="${OR}" stroke-width="3.75"/></g></g>`,
  // Mặt trước / lưng — theo rf-a-front / rf-a-back.
  'rF-head': half('rF-head', 0, 212, F_HEAD),
  'rF-braid': half('rF-braid', -34, 250, F_BRAID),
  'rB-braid': half('rB-braid', -28, 222, B_BRAID),
};

const clamp = (a) => Math.max(-24, Math.min(40, a));
/** Góc bím ngang từ khung trước (xương phụ trễ 1 khung): thân đổ/nhấc/giật lùi làm bím văng ra sau. */
const sideBraidOf = (f) => {
  const t = f.layers.find((l) => l[0] === 'torso');
  return clamp(20 + t[3] * 0.9 + t[4] * 0.5 - (f.lift ?? 0) * 0.25 - (f.dx ?? 0) * 0.8);
};
/** Góc bím mặt trước/lưng từ tư thế khung trước. */
const frontBraidOf = (p) => clamp(2 + (p.bob ?? 0) * 2 + (p.lift ?? 0) * 0.9 + (p.tilt ?? 0) * 1.2 + (p.head ?? 0) * 0.6);
const prev = (list, i, loop) => list[i > 0 ? i - 1 : loop ? list.length - 1 : 0];

buildRanger({
  atlas: 'ranger_f',
  side: JSON.parse(readFileSync(join(HERE, 'ranger_m.side.json'), 'utf8')),
  defs: DEFS,
  sideTorso: () => `<use href="#rfA-skirt-s"/><g transform="scale(${NARROW},1)"><use href="#rmA-torso"/></g>`,
  sideHead: () => `<g transform="scale(${HEAD_S})"><use href="#rfA-head"/></g>`,
  sideBack: (torso, f) =>
    `<g transform="translate(1,-46) rotate(${torso[4]})"><use href="#rfA-braid" transform="translate(-13,-12) rotate(${+(f.braid ?? 20).toFixed(1)}) scale(${HEAD_S})"/><g transform="scale(${HEAD_S})"><use href="#rfA-head-back"/></g></g>`,
  sidePoses: (frames, loop) => frames.map((f, i) => ({ ...f, braid: sideBraidOf(prev(frames, i, loop)) })),
  frontTorso: (down) => `<use href="#${down ? 'rfA-skirt-f' : 'rfA-skirt-b'}"/><g transform="scale(${NARROW},1)"><use href="#${down ? 'rF-torso' : 'rB-torso'}"/></g>`,
  frontOver: (down, P) => {
    const t = +(P.tail ?? 2).toFixed(1);
    return down ? `<use href="#rF-braid" transform="translate(17,-19) rotate(${t})"/>` : `<use href="#rB-braid" transform="translate(14,-5) rotate(${t})"/>`;
  },
  frontPoses: (poses, loop) => poses.map((p, i) => ({ ...p, tail: frontBraidOf(prev(poses, i, loop)) })),
});
