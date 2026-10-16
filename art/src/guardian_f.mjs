#!/usr/bin/env node
// Sinh khung SVG cho Hộ vệ nữ (atlas guardian_f) từ rig dùng chung (guardian_rig.mjs) — cùng clip/số khung/fps/sự kiện với guardian_m.
// Chạy: node art/src/guardian_f.mjs && npm run assets
//
// Nguồn thiết kế: Design/02-nhan-vat/1-ho-ve/nu/guardian-female.dc.html — phương án A "Hiệp Sĩ Khiên Sao" nữ (ĐÃ CHỐT):
//  - Hướng ngang: thân gfA-torso, đầu gfA-head, đuôi tóc gfA-sec (chép nguyên) + tư thế guardian_f.side.json (trích "Dải khung";
//    xương đuôi tóc trễ 1 khung đã có sẵn trong dải khung).
//  - Mặt trước/lưng: vẽ mới theo hình 3 hướng của phương án A — kính chắn đẩy lên trán, mái tóc đỏ nâu, mắt sắc,
//    vây mũ nhỏ, đuôi ngựa đỏ nâu bay sau mũ (xương phụ, trễ 1 khung so với thân/đầu).
//  - DECISIONS.md: nữ chung rig/số khung với nam, chỉ đổi đầu/tóc/thân hẹp ~6%.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildGuardian } from './guardian_rig.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const INK = '#14122B';
/** Thân hẹp ~6% so với bản nam (DECISIONS.md). */
const NARROW = 0.9;
/** Phối màu nữ: tóc hồng sen, viền vàng hồng (rose-gold), môi hồng đậm. */
const ROSE = '#FF9FB8';
const LIP = '#D63A6E';

const DEFS = {
  // Hướng ngang (chép từ bảng nữ, đổi id để rig dùng chung).
  'gmA-torso': `<g id="gmA-torso" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-13 -3 L11 -3 L18 15 L9 21 L-1 18 L-9 22 L-18 14 Z" fill="#2F6BFF"/><path d="M-13 -3 L-3 -3 L-9 22 L-18 14 Z" fill="#1E4BC2" stroke="none"/><path d="M-4 0 L-2 19 M5 0 L6 19" stroke="#3D7BFF" stroke-width="2" fill="none"/><path d="M-18 14 L-9 22 L-1 18 L9 21 L18 15" fill="none" stroke="${ROSE}" stroke-width="2.6" stroke-linecap="round"/><path d="M-5 -49 L5 -49 L5 -42 L-5 -42 Z" fill="#232A45"/><path d="M-13 -44 L9 -46 L17 -36 L15 -20 L9 -8 L9 4 L-10 4 L-11 -8 L-15 -26 Z" fill="#2F6BFF"/><path d="M-12 -43 L-3 -44 L-5 -9 L-10 3 L-11 -8 L-14 -26 Z" fill="#1E4BC2" stroke="none"/><path d="M-13 -44 L9 -46 L17 -36 L15 -20 L9 -8 L9 4 L-10 4 L-11 -8 L-15 -26 Z" fill="none"/><path d="M1 -40 L13 -39 L14 -30 L4 -27 Z" fill="#3D7BFF" stroke-width="2"/><path d="M-12 -10 L11 -10 L10.5 2 L-11.5 2 Z" fill="#232A45" stroke-width="2.5"/><path d="M-9 -4 L8 -4" stroke="#2DE2FF" stroke-width="2.5" stroke-linecap="round"/></g>`,
  'gmA-head': `<g id="gmA-head"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-10 -36 L-27 -51 L-1 -42 Z" fill="#2DE2FF"/><path d="M-18 -30 L2 -42 L18 -32 L19 -12 L5 1 L-16 -8 Z" fill="#2F6BFF"/><path d="M-17 -29 L-5 -37 L-7 -5 L-15 -8 Z" fill="#1E4BC2" stroke="none"/><path d="M-18 -30 L2 -42 L18 -32 L19 -12 L5 1 L-16 -8 Z" fill="none"/><path d="M3 -23 L20 -23 L19 -9 L14 -3 L6 -1 Z" fill="#F1C6A0" stroke-width="2.5"/><path d="M9 -10 L19 -10 L14 -3 L6 -1 Z" fill="#D9A47C" stroke="none"/><path d="M2 -24 L20 -24 L19 -19 L13 -20 L7 -16 L3 -18 Z" fill="#E0457B" stroke-width="2"/><path d="M-1 -33 L21 -33 L21 -26 L1 -26 Z" fill="#2DE2FF"/><path d="M-12 -18 L-4 -20 L-3 -10 L-11 -9 Z" fill="#8C97AD" stroke-width="2"/></g><path d="M-1 -33 L21 -33 L21 -26 L1 -26 Z" fill="#2DE2FF" opacity="0.6" filter="url(#gmA-blur)"/><path d="M2 -31 L20 -31" stroke="#E9FDFF" stroke-width="1.5"/><path d="M11 -15 L18 -14 L17 -12 L12 -12.5 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><circle cx="15.5" cy="-13.2" r="1.2" fill="${INK}"/><path d="M10 -17 L18 -17.5" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path d="M11 -5.5 Q14.5 -4.2 17.5 -7.5" fill="none" stroke="${LIP}" stroke-width="3" stroke-linecap="round"/><path d="M17 -14 L21 -16.5 M16 -12.5 L20 -13" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="-9" r="2.2" fill="#FF8DB5" opacity="0.55"/><path d="M-9 -35 L1 -39" stroke="#DDE6F5" stroke-width="2" stroke-linecap="round"/></g>`,
  'gfA-sec': `<g id="gfA-sec" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M2 -6 L-12 -10 L-28 -9 L-42 2 L-50 18 L-37 12 L-30 24 L-16 17 L-8 26 L2 9 Z" fill="#E0457B"/><path d="M-12 0 L-28 -1 L-44 8 L-37 12 L-30 24 L-16 17 L-8 26 L-2 12 Z" fill="#A82D5C" stroke="none"/><path d="M-6 -6 L-22 -5 L-34 4" stroke="#FF8DB5" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-4 -2 L6 -10 L8 2 Z M-4 -2 L6 14 L-1 13 Z" fill="${ROSE}" stroke-width="2"/><circle cx="0" cy="-2" r="2.6" fill="#FFFFFF" stroke-width="1.5"/></g>`,
  // Váy giáp (tasset) mặt trước / lưng — vẽ dưới thân, che phần đùi trên.
  'gfA-skirt-f': `<g id="gfA-skirt-f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-15 -3 L15 -3 L22 16 L12 23 L0 19 L-12 23 L-22 16 Z" fill="#2F6BFF"/><path d="M0 -3 L15 -3 L22 16 L12 23 L0 19 Z" fill="#1E4BC2" stroke="none"/><path d="M-7 0 L-9 19 M0 0 L0 19 M7 0 L9 19" stroke="#3D7BFF" stroke-width="2" fill="none"/><path d="M-22 16 L-12 23 L0 19 L12 23 L22 16" fill="none" stroke="${ROSE}" stroke-width="3" stroke-linecap="round"/><path d="M-4 0 L4 0 L0 8 Z" fill="#2DE2FF" stroke-width="2"/></g>`,
  'gfA-skirt-b': `<g id="gfA-skirt-b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-15 -3 L15 -3 L22 16 L12 23 L0 19 L-12 23 L-22 16 Z" fill="#2F6BFF"/><path d="M-15 -3 L-2 -3 L-12 23 L-22 16 Z" fill="#1E4BC2" stroke="none"/><path d="M-22 16 L-12 23 L0 19 L12 23 L22 16" fill="none" stroke="${ROSE}" stroke-width="3" stroke-linecap="round"/><path d="M0 2 L9 -4 L10 6 Z M0 2 L9 12 L2 11 Z" fill="${ROSE}" stroke-width="2"/><circle cx="0" cy="2" r="2.6" fill="#FFFFFF" stroke-width="1.5"/></g>`,
  // Mặt trước: mũ như bản nam nhưng vây nhỏ, kính chắn đẩy lên trán, lộ mái tóc + mắt sắc.
  'gF-head': `<g id="gF-head"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-3 -42 L0 -52 L3 -42 Z" fill="${ROSE}"/><path d="M-19 -30 L-14 -40 L0 -45 L14 -40 L19 -30 L19 -12 L12 -2 L0 2 L-12 -2 L-19 -12 Z" fill="#2F6BFF"/><path d="M0 -45 L14 -40 L19 -30 L19 -12 L12 -2 L0 2 Z" fill="#1E4BC2" stroke="none"/><path d="M-19 -30 L-14 -40 L0 -45 L14 -40 L19 -30 L19 -12 L12 -2 L0 2 L-12 -2 L-19 -12 Z" fill="none"/><path d="M-13 -25 L13 -25 L12 -9 L6 -2.5 L0 -0.5 L-6 -2.5 L-12 -9 Z" fill="#F1C6A0" stroke-width="2.5"/><path d="M0 -25 L13 -25 L12 -9 L6 -2.5 L0 -0.5 Z" fill="#D9A47C" stroke="none"/><path d="M-13.5 -26 L13.5 -26 L13 -18.5 L8.5 -20.5 L3.5 -17 L-1.5 -20.5 L-8 -18.5 L-13 -19.5 Z" fill="#E0457B" stroke-width="2"/><path d="M-18 -35 L18 -35 L17 -27.5 L-17 -27.5 Z" fill="#2DE2FF"/><path d="M-13.5 -26 L-17 -14 L-15 -6 L-11.5 -10 L-12.5 -20 Z M13.5 -26 L17 -14 L15 -6 L11.5 -10 L12.5 -20 Z" fill="#E0457B" stroke-width="2"/></g><path d="M-18 -35 L18 -35 L17 -27.5 L-17 -27.5 Z" fill="#2DE2FF" opacity="0.6" filter="url(#gmA-blur)"/><path d="M-15 -33 L15 -33" stroke="#E9FDFF" stroke-width="1.5"/><path d="M-10 -14.5 L-3 -14 L-3.5 -11 L-9 -12 Z M10 -14.5 L3 -14 L3.5 -11 L9 -12 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><circle cx="-5" cy="-12.6" r="1.3" fill="${INK}"/><circle cx="5" cy="-12.6" r="1.3" fill="${INK}"/><path d="M-11 -18 L-3 -16 M11 -18 L3 -16" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/><path d="M-4 -5.5 Q0.5 -3.8 5 -6.5" fill="none" stroke="${LIP}" stroke-width="3" stroke-linecap="round"/><path d="M-10.5 -13.5 L-14.5 -16.5 M10.5 -13.5 L14.5 -16.5 M-10 -12 L-13.5 -12.5 M10 -12 L13.5 -12.5" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/><circle cx="-9.5" cy="-8.5" r="2.4" fill="#FF8DB5" opacity="0.55"/><circle cx="9.5" cy="-8.5" r="2.4" fill="#FF8DB5" opacity="0.55"/><path d="M-12 -37 L-3 -41" stroke="#DDE6F5" stroke-width="2" stroke-linecap="round"/></g>`,
  // Lưng: mũ bản nam, vây nhỏ (đuôi tóc vẽ đè lên ở frontHead).
  'gB-head': `<g id="gB-head"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-3 -42 L0 -52 L3 -42 Z" fill="${ROSE}"/><path d="M-19 -30 L-14 -40 L0 -45 L14 -40 L19 -30 L19 -12 L12 -2 L0 2 L-12 -2 L-19 -12 Z" fill="#2F6BFF"/><path d="M0 -45 L14 -40 L19 -30 L19 -12 L12 -2 L0 2 Z" fill="#1E4BC2" stroke="none"/><path d="M-19 -30 L-14 -40 L0 -45 L14 -40 L19 -30 L19 -12 L12 -2 L0 2 L-12 -2 L-19 -12 Z" fill="none"/><path d="M0 -44 L0 -30" stroke-width="2"/><path d="M-9 -20 L9 -20 L8 -7 L-8 -7 Z" fill="#232A45" stroke-width="2.5"/></g><path d="M-5 -16 L5 -16 M-5 -11 L5 -11" stroke="#2DE2FF" stroke-width="2"/><path d="M-12 -37 L-3 -41" stroke="#DDE6F5" stroke-width="2" stroke-linecap="round"/></g>`,
};

/** Góc đuôi tóc từ tư thế khung trước (xương phụ trễ 1 khung): nhún/nhấc/nghiêng làm đuôi tóc văng. */
const tailOf = (p) => {
  const a = 4 + (p.bob ?? 0) * 2.5 + (p.lift ?? 0) * 1.2 + (p.tilt ?? 0) * 1.2 + (p.head ?? 0) * 0.6;
  return Math.max(-22, Math.min(22, a));
};

buildGuardian({
  atlas: 'guardian_f',
  side: JSON.parse(readFileSync(join(HERE, 'guardian_f.side.json'), 'utf8')),
  defs: DEFS,
  shoulderX: 20,
  frontTorso: (down) => `<use href="#${down ? 'gfA-skirt-f' : 'gfA-skirt-b'}"/><g transform="scale(${NARROW},1)"><use href="#${down ? 'gF-torso' : 'gB-torso'}"/></g>`,
  frontHead: (down, P) => {
    const t = +(P.tail ?? 4).toFixed(1);
    // Xuống: đuôi ngựa nhô sau mũ bên phải ảnh (vẽ trước đầu = nằm sau). Lên: buông xuống lưng, vẽ đè lên mũ.
    if (down) return `<use href="#gfA-sec" transform="translate(13,-36) rotate(${18 + t}) scale(-1,1)"/><use href="#gF-head"/>`;
    return `<use href="#gB-head"/><use href="#gfA-sec" transform="translate(0,-24) rotate(${-90 + t * 0.7})"/>`;
  },
  frontPoses: (poses, loop) =>
    poses.map((p, i) => ({ ...p, tail: tailOf(poses[i > 0 ? i - 1 : loop ? poses.length - 1 : 0]) })),
});
