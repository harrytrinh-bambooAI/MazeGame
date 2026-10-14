#!/usr/bin/env node
// Sinh khung SVG cho Hộ vệ nam (atlas guardian_m) từ bộ phận rig có tham số.
// Chạy: node art/src/guardian_m.mjs && npm run assets
//
// Nguồn thiết kế:
//  - Design/02-nhan-vat/1-ho-ve/nam/guardian-male.dc.html — phương án A "Hiệp Sĩ Khiên Sao" (ĐÃ CHỐT):
//    bộ phận gmA-* (chép nguyên bên dưới) + tư thế hướng ngang (guardian_m.side.json, trích từ "Dải khung").
//  - Design/10-hoat-anh-hieu-ung/animation-sheet.dc.html — chuẩn số khung, 3 hướng vẽ, clip block.
//  - Design/_kit/DECISIONS.md — khiên thân #2F6BFF / mặt tối #1E4BC2 / neon #2DE2FF; khiên tay gần, kiếm tay xa.
// Hướng xuống/lên (down/up) và clip block hướng ngang: dựng mới ở đây theo cùng bộ phận + bảng màu.
// Đơn vị: "đơn vị thiết kế" (gốc = giữa hai chân trên mặt đất, y âm hướng lên), thu nhỏ SCALE khi xuất.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ART = resolve(HERE, '..');
const ATLAS = 'guardian_m';
const SIDE = JSON.parse(readFileSync(join(HERE, 'guardian_m.side.json'), 'utf8'));

/** Thiết kế cao ~140–152 đơn vị (kể cả vây mũ) → ~84–91 px trong khung 128 (≈1,4 ô 64 px). */
const SCALE = 0.6;
const ANCHOR = { x: 64, y: 112 };
const INK = '#14122B';

const CLIPS = {
  idle: { fps: 12, loop: true, facings: ['down', 'side', 'up'], frames: 4 },
  run: { fps: 12, loop: true, facings: ['down', 'side', 'up'], frames: 8, events: { 0: 'step', 4: 'step' } },
  attack_sword: { fps: 14, loop: false, facings: ['down', 'side', 'up'], frames: 6, events: { 2: 'hit' } },
  hurt: { fps: 12, loop: false, facings: ['down', 'side', 'up'], frames: 2 },
  block: { fps: 16, loop: false, facings: ['down', 'side', 'up'], frames: 4, events: { 2: 'block' } },
  rescued: { fps: 12, loop: false, facings: ['down'], frames: 6 },
  levelup: { fps: 12, loop: false, facings: ['down'], frames: 8 },
};

// ───────────────────────── Bộ phận (defs) ─────────────────────────
// gmA-*: chép từ bảng thiết kế phương án A (hướng ngang). gF-* / gB-*: mặt trước / lưng, vẽ mới cùng phong cách.
const DEFS = `
<radialGradient id="gmA-core"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.35" stop-color="#2DE2FF" stop-opacity="0.9"/><stop offset="1" stop-color="#2DE2FF" stop-opacity="0"/></radialGradient>
<radialGradient id="gmA-bubble"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="0.7" stop-color="#2DE2FF" stop-opacity="0.12"/><stop offset="1" stop-color="#2DE2FF" stop-opacity="0.45"/></radialGradient>
<linearGradient id="gmA-col" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFD23F" stop-opacity="0"/><stop offset="0.3" stop-color="#FFD23F" stop-opacity="0.75"/><stop offset="0.5" stop-color="#FFF6C8" stop-opacity="0.95"/><stop offset="0.7" stop-color="#FFD23F" stop-opacity="0.75"/><stop offset="1" stop-color="#FFD23F" stop-opacity="0"/></linearGradient>
<linearGradient id="g-fadeup" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.55" stop-color="#FFFFFF"/><stop offset="1" stop-color="#000000"/></linearGradient>
<mask id="g-colmask" maskUnits="userSpaceOnUse" x="-60" y="-190" width="120" height="200"><rect x="-60" y="-190" width="120" height="200" fill="url(#g-fadeup)"/></mask>
<filter id="gmA-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5"/></filter>
<filter id="g-shadowblur" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="1.2"/></filter>
<filter id="g-outline" x="-25%" y="-25%" width="150%" height="150%"><feComponentTransfer in="SourceAlpha" result="a"><feFuncA type="linear" slope="5" intercept="-3"/></feComponentTransfer><feMorphology in="a" operator="dilate" radius="1.6" result="d"/><feFlood flood-color="${INK}"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="g-rim" x="-25%" y="-25%" width="150%" height="150%"><feComponentTransfer in="SourceAlpha" result="a"><feFuncA type="linear" slope="5" intercept="-3"/></feComponentTransfer><feMorphology in="a" operator="dilate" radius="2.8" result="d"/><feFlood flood-color="#FF4D2E"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<g id="gmA-corehex" stroke="${INK}" stroke-linejoin="round"><path d="M0 -5 L4.5 -2.5 L4.5 2.5 L0 5 L-4.5 2.5 L-4.5 -2.5 Z" fill="#2DE2FF" stroke-width="2.5"/><path d="M0 -2.4 L2.1 -1.2 L2.1 1.2 L0 2.4 L-2.1 1.2 L-2.1 -1.2 Z" fill="#FFFFFF" stroke="none"/></g>
<linearGradient id="gmA-blade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#2DE2FF"/></linearGradient>
<g id="gmA-thigh-n" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-7 -3 L7 -3 L6.5 25 L-6.5 25 Z" fill="#232A45"/><path d="M-5 1 L8 0 L7.5 15 L-4 17 Z" fill="#2F6BFF" stroke-width="2.5"/></g>
<g id="gmA-shin-n" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-6.5 0 L7 0 L7.5 23 L-7 23 Z" fill="#2F6BFF"/><path d="M-6 11 L5 11" stroke="#2DE2FF" stroke-width="2"/><path d="M-7.5 -4 L6.5 -5 L9 5 L-6 7 Z" fill="#8C97AD" stroke-width="2.5"/></g>
<g id="gmA-foot-n" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-8 -3 L7 -3 L15 2 L16 8 L-9 8 Z" fill="#2F6BFF"/><path d="M-9 5 L16 5 L16 8 L-9 8 Z" fill="#232A45" stroke-width="2"/></g>
<g id="gmA-uarm-n" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-5 -3 L5 -3 L4.5 17 L-4.5 17 Z" fill="#232A45"/></g>
<g id="gmA-farm-n" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-5 -1 L5 -1 L6.5 13 L-6.5 13 Z" fill="#8C97AD"/><path d="M-5.5 9 L5.5 9" stroke="#2DE2FF" stroke-width="2"/></g>
<g id="gmA-fist-n" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M-6 -5 L6 -5 L7 4 L3 7 L-6 6 Z" fill="#5B6478"/><path d="M-3 -1 L5 -1" stroke-width="1.5"/></g>
<g id="gmA-pad-n" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-10 -6 L8 -8 L12 4 L-8 9 Z" fill="#8C97AD"/><path d="M-8 -4 L7 -6" stroke="#DDE6F5" stroke-width="2" stroke-linecap="round"/></g>
<g id="gmA-thigh-f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-7 -3 L7 -3 L6.5 25 L-6.5 25 Z" fill="#232A45"/><path d="M-5 1 L8 0 L7.5 15 L-4 17 Z" fill="#1E4BC2" stroke-width="2.5"/></g>
<g id="gmA-shin-f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-6.5 0 L7 0 L7.5 23 L-7 23 Z" fill="#1E4BC2"/><path d="M-6 11 L5 11" stroke="#2DE2FF" stroke-width="2"/><path d="M-7.5 -4 L6.5 -5 L9 5 L-6 7 Z" fill="#5B6478" stroke-width="2.5"/></g>
<g id="gmA-foot-f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-8 -3 L7 -3 L15 2 L16 8 L-9 8 Z" fill="#1E4BC2"/><path d="M-9 5 L16 5 L16 8 L-9 8 Z" fill="#232A45" stroke-width="2"/></g>
<g id="gmA-uarm-f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-5 -3 L5 -3 L4.5 17 L-4.5 17 Z" fill="#232A45"/></g>
<g id="gmA-farm-f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-5 -1 L5 -1 L6.5 13 L-6.5 13 Z" fill="#5B6478"/><path d="M-5.5 9 L5.5 9" stroke="#2DE2FF" stroke-width="2"/></g>
<g id="gmA-fist-f" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M-6 -5 L6 -5 L7 4 L3 7 L-6 6 Z" fill="#454E66"/><path d="M-3 -1 L5 -1" stroke-width="1.5"/></g>
<g id="gmA-pad-f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-10 -6 L8 -8 L12 4 L-8 9 Z" fill="#5B6478"/><path d="M-8 -4 L7 -6" stroke="#8C97AD" stroke-width="2" stroke-linecap="round"/></g>
<g id="gmA-torso" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-5 -49 L5 -49 L5 -42 L-5 -42 Z" fill="#232A45"/><path d="M-13 -44 L9 -46 L17 -36 L15 -20 L10 -8 L10 4 L-11 4 L-12 -8 L-15 -26 Z" fill="#2F6BFF"/><path d="M-12 -43 L-3 -44 L-5 -9 L-10 3 L-11 -8 L-14 -26 Z" fill="#1E4BC2" stroke="none"/><path d="M-13 -44 L9 -46 L17 -36 L15 -20 L10 -8 L10 4 L-11 4 L-12 -8 L-15 -26 Z" fill="none"/><path d="M1 -40 L13 -39 L14 -30 L4 -27 Z" fill="#3D7BFF" stroke-width="2"/><path d="M-12 -10 L11 -10 L10.5 2 L-11.5 2 Z" fill="#232A45" stroke-width="2.5"/><path d="M-9 -4 L8 -4" stroke="#2DE2FF" stroke-width="2.5" stroke-linecap="round"/></g>
<g id="gmA-head"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-12 -36 L-31 -53 L-2 -42 Z" fill="#2DE2FF"/><path d="M-18 -30 L2 -42 L18 -32 L20 -10 L3 2 L-16 -8 Z" fill="#2F6BFF"/><path d="M-17 -29 L-5 -37 L-7 -5 L-15 -8 Z" fill="#1E4BC2" stroke="none"/><path d="M-18 -30 L2 -42 L18 -32 L20 -10 L3 2 L-16 -8 Z" fill="none"/><path d="M6 -13 L19 -13 L17 -4 L6 -1 Z" fill="#F1C6A0" stroke-width="2.5"/><path d="M7 -7 L18 -8 L17 -4 L6 -1.5 Z" fill="#D9A47C" stroke="none"/><path d="M3 -25 L22 -25 L20.5 -15 L5 -15 Z" fill="#2DE2FF"/><path d="M-12 -18 L-4 -20 L-3 -10 L-11 -9 Z" fill="#8C97AD" stroke-width="2"/></g><path d="M3 -25 L22 -25 L20.5 -15 L5 -15 Z" fill="#2DE2FF" opacity="0.6" filter="url(#gmA-blur)"/><path d="M12 -22 L20 -20 L12 -18.5 Z" fill="#FFFFFF"/><path d="M6 -23 L20 -23" stroke="#E9FDFF" stroke-width="1.5"/><path d="M10 -6 Q14 -5 17 -8.5" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path d="M-9 -35 L1 -39" stroke="#DDE6F5" stroke-width="2" stroke-linecap="round"/></g>
<g id="gmA-sword"><path d="M4 -3 L44 -2.5 L51 0 L44 2.5 L4 3 Z" fill="#2DE2FF" opacity="0.55" filter="url(#gmA-blur)"/><g stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M-9 -2.5 L0 -2.5 L0 2.5 L-9 2.5 Z" fill="#232A45"/><path d="M4 -3 L44 -2.5 L51 0 L44 2.5 L4 3 Z" fill="url(#gmA-blade)"/><path d="M0 -8 L4.5 -8 L4.5 8 L0 8 Z" fill="#FF7A1A"/></g></g>
<g id="gmA-shield" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M1 -22 L12 -13 L12 13 L1 22 L-9 13 L-9 -13 Z" fill="#2F6BFF"/><path d="M1 -22 L12 -13 L11 -9.5 L1 -17.5 L-8 -9.5 L-9 -13 Z" fill="#5B6478" stroke-width="2"/><path d="M1 -14 L7.5 -8.5 L7.5 8.5 L1 14 L-5 8.5 L-5 -8.5 Z" fill="none" stroke="#2DE2FF" stroke-width="2.5"/><path d="M1.5 -6.5 L5 0 L1.5 6.5 L-2 0 Z" fill="#2DE2FF" stroke-width="2"/></g>

<g id="gF-thigh-l" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-8 -2 L8 -2 L7 23 L-7 23 Z" fill="#232A45"/><path d="M-6 2 L6 2 L5.5 15 L-5.5 15 Z" fill="#2F6BFF" stroke-width="2.5"/></g>
<g id="gF-thigh-r" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-8 -2 L8 -2 L7 23 L-7 23 Z" fill="#232A45"/><path d="M-6 2 L6 2 L5.5 15 L-5.5 15 Z" fill="#1E4BC2" stroke-width="2.5"/></g>
<g id="gF-shin-l" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-7.5 0 L7.5 0 L8.5 19 L-8.5 19 Z" fill="#2F6BFF"/><path d="M-5 10 L5 10" stroke="#2DE2FF" stroke-width="2"/><path d="M-8 -4 L8 -4 L7 5 L-7 5 Z" fill="#8C97AD" stroke-width="2.5"/></g>
<g id="gF-shin-r" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-7.5 0 L7.5 0 L8.5 19 L-8.5 19 Z" fill="#1E4BC2"/><path d="M-5 10 L5 10" stroke="#2DE2FF" stroke-width="2"/><path d="M-8 -4 L8 -4 L7 5 L-7 5 Z" fill="#5B6478" stroke-width="2.5"/></g>
<g id="gF-boot-l" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-9 -11 L9 -11 L12 -3 L-12 -3 Z" fill="#2F6BFF"/><path d="M-12.5 -4 L12.5 -4 L12.5 1 L-12.5 1 Z" fill="#232A45" stroke-width="2.5"/></g>
<g id="gF-boot-r" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-9 -11 L9 -11 L12 -3 L-12 -3 Z" fill="#1E4BC2"/><path d="M-12.5 -4 L12.5 -4 L12.5 1 L-12.5 1 Z" fill="#232A45" stroke-width="2.5"/></g>
<g id="gF-pad-l" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-12 -7 L9 -9 L11 6 L-13 8 Z" fill="#8C97AD"/><path d="M-10 -4 L7 -6" stroke="#DDE6F5" stroke-width="2" stroke-linecap="round"/></g>
<g id="gF-pad-r" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M12 -7 L-9 -9 L-11 6 L13 8 Z" fill="#5B6478"/><path d="M10 -4 L-7 -6" stroke="#8C97AD" stroke-width="2" stroke-linecap="round"/></g>
<g id="gF-torso" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-6 -50 L6 -50 L6 -42 L-6 -42 Z" fill="#232A45"/><path d="M-21 -46 L21 -46 L18 -28 L12 -11 L12 4 L-12 4 L-12 -11 L-18 -28 Z" fill="#2F6BFF"/><path d="M0 -46 L21 -46 L18 -28 L12 -11 L12 4 L0 4 Z" fill="#1E4BC2" stroke="none"/><path d="M-21 -46 L21 -46 L18 -28 L12 -11 L12 4 L-12 4 L-12 -11 L-18 -28 Z" fill="none"/><path d="M-15 -42 L-4 -42 L-8 -30 L-13 -30 Z" fill="#3D7BFF" stroke-width="2"/><path d="M-14 -19 L14 -19" stroke="#2DE2FF" stroke-width="2"/><path d="M-13 -11 L13 -11 L13 3 L-13 3 Z" fill="#232A45" stroke-width="2.5"/><path d="M-5 -4 L5 -4" stroke="#2DE2FF" stroke-width="2.5" stroke-linecap="round"/></g>
<g id="gB-torso" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-6 -50 L6 -50 L6 -42 L-6 -42 Z" fill="#232A45"/><path d="M-21 -46 L21 -46 L18 -28 L12 -11 L12 4 L-12 4 L-12 -11 L-18 -28 Z" fill="#2F6BFF"/><path d="M0 -46 L21 -46 L18 -28 L12 -11 L12 4 L0 4 Z" fill="#1E4BC2" stroke="none"/><path d="M-21 -46 L21 -46 L18 -28 L12 -11 L12 4 L-12 4 L-12 -11 L-18 -28 Z" fill="none"/><path d="M-10 -42 L10 -42 L8 -18 L-8 -18 Z" fill="#232A45" stroke-width="2.5"/><path d="M-5 -36 L5 -36 M-5 -30 L5 -30 M-5 -24 L5 -24" stroke="#2DE2FF" stroke-width="2.2"/><path d="M-13 -11 L13 -11 L13 3 L-13 3 Z" fill="#232A45" stroke-width="2.5"/></g>
<g id="gF-head"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-3.5 -41 L0 -56 L3.5 -41 Z" fill="#2DE2FF"/><path d="M-19 -30 L-14 -40 L0 -45 L14 -40 L19 -30 L19 -12 L12 -2 L0 2 L-12 -2 L-19 -12 Z" fill="#2F6BFF"/><path d="M0 -45 L14 -40 L19 -30 L19 -12 L12 -2 L0 2 Z" fill="#1E4BC2" stroke="none"/><path d="M-19 -30 L-14 -40 L0 -45 L14 -40 L19 -30 L19 -12 L12 -2 L0 2 L-12 -2 L-19 -12 Z" fill="none"/><path d="M-11 -15 L11 -15 L9 -4 L0 0 L-9 -4 Z" fill="#F1C6A0" stroke-width="2.5"/><path d="M0 -15 L11 -15 L9 -4 L0 0 Z" fill="#D9A47C" stroke="none"/><path d="M-17 -28 L17 -28 L15 -17 L-15 -17 Z" fill="#2DE2FF"/></g><path d="M-17 -28 L17 -28 L15 -17 L-15 -17 Z" fill="#2DE2FF" opacity="0.6" filter="url(#gmA-blur)"/><path d="M-13 -20 L-3.5 -24 L-4 -20.5 Z" fill="#FFFFFF"/><path d="M13 -20 L3.5 -24 L4 -20.5 Z" fill="#FFFFFF"/><path d="M-14 -26 L14 -26" stroke="#E9FDFF" stroke-width="1.5"/><path d="M-4 -6 Q1 -4 6 -8" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path d="M-12 -37 L-3 -41" stroke="#DDE6F5" stroke-width="2" stroke-linecap="round"/></g>
<g id="gB-head"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-3.5 -41 L0 -56 L3.5 -41 Z" fill="#2DE2FF"/><path d="M-19 -30 L-14 -40 L0 -45 L14 -40 L19 -30 L19 -12 L12 -2 L0 2 L-12 -2 L-19 -12 Z" fill="#2F6BFF"/><path d="M0 -45 L14 -40 L19 -30 L19 -12 L12 -2 L0 2 Z" fill="#1E4BC2" stroke="none"/><path d="M-19 -30 L-14 -40 L0 -45 L14 -40 L19 -30 L19 -12 L12 -2 L0 2 L-12 -2 L-19 -12 Z" fill="none"/><path d="M0 -44 L0 -24" stroke-width="2"/><path d="M-9 -20 L9 -20 L8 -7 L-8 -7 Z" fill="#232A45" stroke-width="2.5"/></g><path d="M-5 -16 L5 -16 M-5 -11 L5 -11" stroke="#2DE2FF" stroke-width="2"/><path d="M-12 -37 L-3 -41" stroke="#DDE6F5" stroke-width="2" stroke-linecap="round"/></g>
<g id="gB-shield" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M0 -22 L11 -13 L11 13 L0 22 L-11 13 L-11 -13 Z" fill="#1E4BC2"/><path d="M-11 -13 L0 -22 L11 -13 L10 -9.5 L0 -17.5 L-10 -9.5 Z" fill="#5B6478" stroke-width="2"/><path d="M-3.5 -10 L3.5 -10 L3.5 10 L-3.5 10 Z" fill="#5B6478" stroke-width="2.5"/><path d="M-8 16 L0 20 L8 16" fill="none" stroke="#2DE2FF" stroke-width="2"/></g>
`;

// ───────────────────────── Tiện ích ─────────────────────────
const f1 = (n) => +n.toFixed(2);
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

function frameSvg({ body, fxBack = '', fxFront = '', shadow = 1, lift = 0, rim = false, opacity = 1 }) {
  const sh = `<ellipse cx="0" cy="0" rx="${f1(28 * shadow)}" ry="${f1(5 * shadow)}" fill="#000" opacity="${f1(0.3 * Math.min(1, shadow + 0.2))}" filter="url(#g-shadowblur)"/>`;
  const filt = rim ? 'g-rim' : 'g-outline';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128"><defs>${DEFS}</defs><g transform="translate(${ANCHOR.x},${ANCHOR.y}) scale(${SCALE})">${sh}${fxBack}<g transform="translate(0,${lift})"${opacity !== 1 ? ` opacity="${opacity}"` : ''}><g filter="url(#${filt})">${body}</g></g>${fxFront}</g></svg>\n`;
}

// ───────────────────────── Hướng ngang (side) ─────────────────────────
function sideBody(layers) {
  return layers
    .map((l) => {
      if (l[0] === 'torso') {
        const [, x, y, r, hr, cr, co] = l;
        return `<g transform="translate(${x},${y}) rotate(${r})"><use href="#gmA-torso"/><circle cx="12" cy="-31" r="${cr}" fill="url(#gmA-core)" opacity="${co}"/><use href="#gmA-corehex" transform="translate(12,-31)"/><g transform="translate(0,-44) rotate(${hr})"><use href="#gmA-head"/></g></g>`;
      }
      return use(`gmA-${l[0]}`, l[1], l[2], l[3]);
    })
    .join('');
}

function sideFrame(f) {
  return frameSvg({ body: sideBody(f.layers), fxBack: f.fxBack, fxFront: f.fxFront, shadow: f.shadow ?? 1, lift: f.lift ?? 0, rim: f.rim });
}

/** Block hướng ngang: lấy tư thế idle, đưa tay gần (khiên) lên trước bằng IK. */
function sideBlock() {
  const base = SIDE.idle;
  const L1 = 16.9, L2 = 17;
  const keys = [
    { src: 1, hand: [20, -76], shieldR: 0, torsoR: 2, dx: 0 },
    { src: 2, hand: [25, -86], shieldR: -4, torsoR: -2, dx: 0 },
    { src: 2, hand: [23, -86], shieldR: -8, torsoR: -6, dx: -3, flash: true },
    { src: 1, hand: [21, -78], shieldR: -2, torsoR: 1, dx: -1 },
  ];
  return keys.map((k) => {
    const layers = base[k.src].layers.map((l) => [...l]);
    const get = (n) => layers.find((l) => l[0] === n);
    const torso = get('torso');
    torso[3] = k.torsoR;
    const uarm = get('uarm-n');
    const S = [uarm[1], uarm[2]];
    const T = k.hand;
    const E = ik(S, T, L1, L2, -1);
    uarm[3] = rotTo(E[0] - S[0], E[1] - S[1]);
    get('pad-n')[3] = uarm[3] / 2;
    const fr = rotTo(T[0] - E[0], T[1] - E[1]);
    Object.assign(get('farm-n'), { 1: E[0], 2: E[1], 3: fr });
    Object.assign(get('fist-n'), { 1: T[0], 2: T[1], 3: fr });
    Object.assign(get('shield'), { 1: T[0] + 3, 2: T[1] - 2, 3: k.shieldR });
    for (const l of layers) if (l[0] !== 'torso' && !l[0].startsWith('foot') && !l[0].startsWith('thigh') && !l[0].startsWith('shin')) l[1] += k.dx;
    torso[1] += k.dx;
    const sx = T[0] + 3 + k.dx + 14, sy = T[1] - 2;
    return {
      layers,
      fxFront: k.flash ? blockFlash(sx, sy) : '',
    };
  });
}

/** Lóe lục giác + tia điện + mảnh bóng tối bật ra khi đỡ đòn (theo bảng Hoạt ảnh, clip block). */
function blockFlash(x, y, s = 1) {
  const hex = (r) => [0, 1, 2, 3, 4, 5].map((i) => {
    const a = (Math.PI / 3) * i + Math.PI / 6;
    return `${f1(x + r * Math.cos(a))} ${f1(y + r * Math.sin(a))}`;
  });
  const h = hex(15 * s);
  return `<g><path d="M${h.join(' L')} Z" fill="#FFFFFF" fill-opacity="0.4" stroke="#2DE2FF" stroke-width="3.5" stroke-linejoin="round"/><path d="M${x} ${y - 10 * s} L${x + 3 * s} ${y - 3 * s} L${x + 10 * s} ${y} L${x + 3 * s} ${y + 3 * s} L${x} ${y + 10 * s} L${x - 3 * s} ${y + 3 * s} L${x - 10 * s} ${y} L${x - 3 * s} ${y - 3 * s} Z" fill="#FFFFFF" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M${x + 8 * s} ${y - 12 * s} L${x + 10 * s} ${y - 18 * s} L${x + 15 * s} ${y - 17 * s} L${x + 18 * s} ${y - 24 * s}" fill="none" stroke="#2DE2FF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M${x + 22 * s} ${y - 8 * s} l6 -4 l4 6 l-6 4 Z M${x + 20 * s} ${y + 14 * s} l6 -2 l2 6 l-6 2 Z" fill="#8A2BE2" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/></g>`;
}

// ───────────────────────── Hướng xuống / lên (rig mặt trước / lưng) ─────────────────────────
const HIP_Y = -51;
const ARM_L1 = 16, ARM_L2 = 16;

/**
 * Tư thế mặt trước/lưng. Tọa độ tay tính khi đứng thẳng; bob (nhún, dương = xuống) tự cộng vào.
 * legs: { l, r } — l = chân bên trái ảnh. lift = độ nhấc bàn chân, x = vị trí ngang bàn chân.
 * shield/sword: hand [x,y], ang (độ, 0 = sang phải), s = tỉ lệ.
 */
function frontPose(p, view) {
  const P = {
    bob: 0, tilt: 0, head: 0, core: [8, 0.8],
    legs: { l: { x: -12, lift: 0 }, r: { x: 12, lift: 0 } },
    ...p,
  };
  const bob = P.bob;
  const hipY = HIP_Y + bob;
  const down = view === 'down';
  // Chân.
  const legSvg = (side) => {
    const L = P.legs[side];
    const hip = [side === 'l' ? -8 : 8, hipY];
    const ankle = [L.x, -L.lift - 9];
    const knee = [(hip[0] + ankle[0]) / 2 + (side === 'l' ? -1.5 : 1.5), hip[1] + (ankle[1] - hip[1]) * 0.55];
    const t = dist(hip, knee), s = dist(knee, ankle);
    const tr = rotTo(knee[0] - hip[0], knee[1] - hip[1]);
    const sr = rotTo(ankle[0] - knee[0], ankle[1] - knee[1]);
    return (
      `<g transform="translate(${f1(hip[0])},${f1(hip[1])}) rotate(${f1(tr)}) scale(1,${f1(t / 23)})"><use href="#gF-thigh-${side}"/></g>` +
      `<g transform="translate(${f1(knee[0])},${f1(knee[1])}) rotate(${f1(sr)}) scale(1,${f1(s / 19)})"><use href="#gF-shin-${side}"/></g>` +
      use(`gF-boot-${side}`, ankle[0], ankle[1] + 9 - (L.lift ? 1 : 0))
    );
  };
  // Vai theo thân (nghiêng tilt quanh hông).
  const rad = (P.tilt * Math.PI) / 180;
  const rot = ([x, y]) => {
    const dx = x, dy = y - hipY;
    return [dx * Math.cos(rad) - dy * Math.sin(rad), hipY + dx * Math.sin(rad) + dy * Math.cos(rad)];
  };
  const shL = rot([-21, hipY - 37]);
  const shR = rot([21, hipY - 37]);
  // Tay khiên: xuống = bên trái ảnh; lên = bên phải ảnh (vẫn là tay phải nhân vật).
  const shieldSh = down ? shL : shR;
  const swordSh = down ? shR : shL;
  const arm = (S, hand, light, outward) => {
    const T = [hand[0], hand[1] + bob];
    const E = ik(S, T, ARM_L1, ARM_L2, outward);
    const ur = rotTo(E[0] - S[0], E[1] - S[1]);
    const fr = rotTo(T[0] - E[0], T[1] - E[1]);
    const k = light ? 'n' : 'f';
    return {
      T,
      upper: use(`gmA-uarm-${k}`, S[0], S[1], ur),
      lower: use(`gmA-farm-${k}`, E[0], E[1], fr),
      fist: use(`gmA-fist-${k}`, T[0], T[1], fr + (outward > 0 ? 0 : 0)),
    };
  };
  // outward: khuỷu chĩa ra ngoài thân.
  const shA = arm(shieldSh, P.shield.hand, down, down ? -1 : 1);
  const swA = arm(swordSh, P.sword.hand, !down, down ? 1 : -1);
  const sw = P.sword;
  const swordSvg = `<g transform="translate(${f1(swA.T[0])},${f1(swA.T[1])}) rotate(${f1(sw.ang)}) scale(${sw.sx ?? 1},1)"><use href="#gmA-sword"/></g>`;
  const sd = P.shield;
  const shieldOff = sd.off ?? (down ? [-3, 2] : [3, 2]);
  const shieldSvg = `<g transform="translate(${f1(shA.T[0] + shieldOff[0])},${f1(shA.T[1] + shieldOff[1])}) rotate(${sd.ang ?? 0}) scale(${sd.s ?? 1.1})"><use href="#${down ? 'gmA-shield' : 'gB-shield'}"/></g>`;
  const torso = `<g transform="translate(0,${f1(hipY)}) rotate(${P.tilt})"><use href="#${down ? 'gF-torso' : 'gB-torso'}"/>${
    down ? `<circle cx="0" cy="-30" r="${P.core[0]}" fill="url(#gmA-core)" opacity="${P.core[1]}"/><use href="#gmA-corehex" transform="translate(0,-30) scale(1.15)"/>` : ''
  }<g transform="translate(0,-45) rotate(${P.head})"><use href="#${down ? 'gF-head' : 'gB-head'}"/></g></g>`;
  const padL = use('gF-pad-l', shL[0] - 1, shL[1] + 1, P.tilt);
  const padR = use('gF-pad-r', shR[0] + 1, shR[1] + 1, P.tilt);
  const legs = legSvg('l') + legSvg('r');
  const swordArm = (sw.behind ? '' : swA.lower) + swordSvg + swA.fist;
  const shieldArm = shA.lower + shA.fist + shieldSvg;
  let body;
  if (down) {
    body = legs + (sw.behind ? swA.lower + swordSvg + swA.fist : '') + torso + shA.upper + swA.upper + padL + padR + (sw.behind ? '' : swordArm) + shieldArm;
  } else {
    // Lưng: khiên (giơ về phía trước) nằm sau thân; kiếm sau thân trừ khi giơ cao (front: true).
    const behindShield = sd.behind !== false;
    body =
      legs +
      (behindShield ? shieldArm : '') +
      (sw.front ? '' : swA.lower + swordSvg + swA.fist) +
      torso +
      shA.upper + swA.upper + padL + padR +
      (behindShield ? '' : shieldArm) +
      (sw.front ? swA.lower + swordSvg + swA.fist : '');
  }
  return body;
}

function frontFrame(p, view) {
  let body = frontPose(p, view);
  if (p.bodyScale) body = `<g transform="translate(0,${p.scaleAt ?? -50}) scale(${p.bodyScale}) translate(0,${-(p.scaleAt ?? -50)})">${body}</g>`;
  return frameSvg({ body, fxBack: p.fxBack, fxFront: p.fxFront, shadow: p.shadow ?? 1, lift: p.lift ?? 0, rim: p.rim, opacity: p.opacity ?? 1 });
}

// Tư thế chuẩn (đứng) cho từng hướng.
const STAND = {
  down: { shield: { hand: [-21, -64] }, sword: { hand: [24, -62], ang: -65 } },
  up: { shield: { hand: [21, -64] }, sword: { hand: [-24, -62], ang: -115 } },
};
const mirrorX = (v, view) => (view === 'down' ? v : -v);
const pose = (view, o = {}) => ({
  ...STAND[view],
  ...o,
  shield: { ...STAND[view].shield, ...(o.shield ?? {}) },
  sword: { ...STAND[view].sword, ...(o.sword ?? {}) },
});
/** Góc kiếm theo hướng: viết cho hướng xuống (kiếm bên phải ảnh), lật cho hướng lên. */
const ang = (a, view) => (view === 'down' ? a : 180 - a);

const dust = (x) => `<g fill="#9EA3D6" opacity="0.55"><ellipse cx="${x}" cy="-2" rx="7" ry="3"/><ellipse cx="${x + (x < 0 ? -8 : 8)}" cy="-5" rx="4" ry="2.5"/></g>`;

function idleFront(view) {
  const bobs = [0, 1, 2, 1];
  const cores = [[8, 0.8], [9, 0.85], [10, 0.95], [9, 0.85]];
  return bobs.map((b, i) =>
    pose(view, { bob: b, core: cores[i], sword: { ang: ang(-65 + b, view) }, shield: { hand: [mirrorX(-21, view), -64 + b * 0.3] } }),
  );
}

function runFront(view) {
  // 0 và 4: tiếp đất (bước chân); 3 và 7: bật lên khỏi mặt đất.
  const lifts = [0, 0, -2, -6, 0, 0, -2, -6];
  const bobs = [3, 1, 0, 0, 3, 1, 0, 0];
  const lL = [0, 0, 0, 5, 4, 12, 16, 8];
  const lR = [4, 12, 16, 8, 0, 0, 0, 5];
  const swing = [0, -3, -5, -3, 0, 3, 5, 3];
  return lifts.map((lift, i) =>
    pose(view, {
      lift,
      bob: bobs[i],
      tilt: mirrorX(swing[i] * 0.4, view),
      core: [9, 0.9],
      legs: { l: { x: lL[i] > 6 ? -6 : -11, lift: lL[i] }, r: { x: lR[i] > 6 ? 6 : 11, lift: lR[i] } },
      sword: { hand: [mirrorX(25, view), -62 + swing[i]], ang: ang(-62 + swing[i] * 2, view) },
      shield: { hand: [mirrorX(-20, view), -64 - swing[i] * 0.4] },
      shadow: lift ? 1 + lift / 70 : 1,
      fxBack: i === 0 ? dust(-12) : i === 4 ? dust(12) : '',
    }),
  );
}

const slashArc = (d, w, op) =>
  `<g><path d="${d}" fill="none" stroke="#2DE2FF" stroke-width="${w + 5}" stroke-linecap="round" opacity="${f1(op * 0.5)}" filter="url(#gmA-blur)"/><path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/></g>`;

function attackFront(view) {
  if (view === 'down') {
    // Chém bổ xuống phía trước (về phía người xem): giơ kiếm qua vai phải → bổ chéo xuống trái.
    const arc = 'M44 -124 Q46 -66 10 -30 Q-8 -14 -30 -14';
    return [
      pose(view, { bob: 1, tilt: 3, sword: { hand: [30, -90], ang: -95 }, core: [9, 0.9] }),
      pose(view, { bob: 0, tilt: 6, head: 2, sword: { hand: [32, -100], ang: -112 }, core: [10, 0.95] }),
      pose(view, { bob: 4, tilt: -6, sword: { hand: [6, -62], ang: 118, sx: 0.85 }, shield: { hand: [-22, -66] }, core: [10, 1], fxFront: slashArc(arc, 6, 1) }),
      pose(view, { bob: 3, tilt: -4, sword: { hand: [2, -58], ang: 128, sx: 0.85 }, core: [9, 0.9], fxFront: slashArc(arc, 4, 0.45) }),
      pose(view, { bob: 2, tilt: -1, sword: { hand: [18, -60], ang: 75 }, core: [9, 0.85], fxFront: slashArc(arc, 3, 0.15) }),
      pose(view, { bob: 1, sword: { hand: [24, -62], ang: -30 } }),
    ];
  }
  // Hướng lên: vung kiếm từ trái ảnh qua đầu, bổ về phía trước (lên trên màn hình).
  const arc = 'M-52 -96 Q-34 -164 26 -150 Q44 -142 50 -122';
  return [
    pose(view, { bob: 1, tilt: 3, sword: { hand: [-28, -90], ang: -175, front: true } }),
    pose(view, { bob: 0, tilt: 5, sword: { hand: [-28, -100], ang: -150, front: true } }),
    pose(view, { bob: 3, tilt: -5, sword: { hand: [-4, -112], ang: -75, front: true }, fxFront: slashArc(arc, 6, 1) }),
    pose(view, { bob: 3, tilt: -4, sword: { hand: [8, -106], ang: -40, front: true }, fxFront: slashArc(arc, 4, 0.45) }),
    pose(view, { bob: 2, tilt: -1, sword: { hand: [-14, -80], ang: -95, front: true }, fxFront: slashArc(arc, 3, 0.15) }),
    pose(view, { bob: 1, sword: { hand: [-24, -64], ang: -110 } }),
  ];
}

const hurtFx = `<g><path d="M30 -122 L34.1 -111.7 L45.2 -110.9 L36.7 -103.8 L39.4 -93.1 L30 -99 L20.6 -93.1 L23.3 -103.8 L14.8 -110.9 L25.9 -111.7 Z" fill="#FFFFFF" stroke="#FFD23F" stroke-width="2.5" stroke-linejoin="round"/><path d="M-30 -118 L-22 -108 L-28 -104 L-18 -92" fill="none" stroke="#2DE2FF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></g>`;

function hurtFront(view) {
  return [
    pose(view, {
      bob: -1, head: mirrorX(-8, view), rim: true, core: [10, 1],
      shield: { hand: [mirrorX(-28, view), -76], ang: mirrorX(-10, view) },
      sword: { hand: [mirrorX(32, view), -72], ang: ang(-25, view), front: true },
      legs: { l: { x: -12, lift: 0 }, r: { x: 12, lift: 2 } },
      fxFront: hurtFx,
    }),
    pose(view, { bob: 3, head: mirrorX(-3, view), core: [7, 0.7], shield: { hand: [mirrorX(-19, view), -66] }, sword: { ang: ang(-50, view) } }),
  ];
}

function blockFront(view) {
  const down = view === 'down';
  const raise = (hand, s, extra = {}) => ({ shield: { hand, s, ang: 0, off: [0, 0], behind: down ? undefined : true }, ...extra });
  const guardSword = { hand: [mirrorX(26, view), -60], ang: ang(70, view) };
  const flashAt = down ? [0, -60] : [16, -146];
  return [
    pose(view, { bob: 1, ...raise(down ? [-14, -72] : [20, -76], down ? 1.15 : 1.3), sword: guardSword }),
    pose(view, { bob: 2, ...raise(down ? [-3, -78] : [14, -88], down ? 1.3 : 1.45), sword: guardSword }),
    pose(view, { bob: 3, ...raise(down ? [-3, -76] : [14, -86], down ? 1.3 : 1.45), sword: guardSword, core: [10, 1], fxFront: blockFlash(flashAt[0], flashAt[1], down ? 1.3 : 1.1) }),
    pose(view, { bob: 1, ...raise([mirrorX(-14, view), -70], 1.15), sword: { ...guardSword, ang: ang(10, view) } }),
  ];
}

// Rescued: hết HP → giáp tắt đèn, bong bóng lục giác bọc lại và bay lên (không ngã gục).
function bubble(cy, r, op, closed) {
  const pts = [0, 1, 2, 3, 4, 5].map((i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${f1(r * Math.cos(a))} ${f1(cy + r * Math.sin(a))}`;
  });
  const d = closed ? `M${pts.join(' L')} Z` : `M${pts.slice(0, 4).join(' L')}`;
  return `<g opacity="${op}">${closed ? `<path d="${d}" fill="url(#gmA-bubble)"/>` : ''}<path d="${d}" fill="none" stroke="#2DE2FF" stroke-width="4" stroke-linejoin="round"/>${closed ? `<path d="M${f1(-r * 0.62)} ${f1(cy - r * 0.62)} L${f1(-r * 0.2)} ${f1(cy - r * 0.86)}" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.8"/>` : ''}</g>`;
}
const sparkle = (x, y, s = 1, c = '#2DE2FF') => `<path d="M${x} ${y - 5 * s} L${x + 1.6 * s} ${y} L${x} ${y + 5 * s} L${x - 1.6 * s} ${y} Z" fill="${c}"/>`;

function rescuedDown() {
  const view = 'down';
  const slump = { bob: 7, head: 8, core: [5, 0.45], shield: { hand: [-20, -56], ang: -8 }, sword: { hand: [22, -54], ang: 80 }, legs: { l: { x: -12, lift: 0 }, r: { x: 12, lift: 0 } } };
  const curl = { ...slump, bob: 9, head: 10, shield: { hand: [-12, -64], ang: -4 }, sword: { hand: [16, -60], ang: 95 }, legs: { l: { x: -7, lift: 6 }, r: { x: 7, lift: 6 } } };
  const C = -66;
  return [
    pose(view, { ...slump, fxFront: sparkle(-30, -100) + sparkle(32, -118) + sparkle(-24, -40, 0.8) }),
    pose(view, { ...slump, bob: 8, fxFront: bubble(C, 64, 0.75, false) + sparkle(-36, -120) + sparkle(40, -60, 0.8) }),
    pose(view, { ...curl, bodyScale: 0.82, scaleAt: C, fxFront: bubble(C, 62, 1, true) }),
    pose(view, { ...curl, bodyScale: 0.8, scaleAt: C, lift: -8, shadow: 0.8, fxFront: `<g transform="translate(0,-8)">${bubble(C, 62, 1, true)}</g>` + sparkle(-20, -6, 0.8) }),
    pose(view, { ...curl, bodyScale: 0.78, scaleAt: C, lift: -18, shadow: 0.6, fxFront: `<g transform="translate(0,-18)">${bubble(C, 62, 1, true)}</g>` + sparkle(18, -10, 0.8) + sparkle(-10, -24, 0.6) }),
    pose(view, { ...curl, bodyScale: 0.76, scaleAt: C, lift: -30, shadow: 0.4, opacity: 0.7, fxFront: `<g transform="translate(0,-30)">${bubble(C, 62, 0.75, true)}</g>` + sparkle(8, -16, 0.7, '#FFFFFF') }),
  ];
}

// Level-up: nhún, bật nhảy giơ kiếm trong cột sáng vàng, tiếp đất khung 6 (chỉ số 5) tạo sóng nhẫn.
function levelupDown() {
  const view = 'down';
  const column = (op) => `<g mask="url(#g-colmask)" opacity="${op}"><rect x="-30" y="-190" width="60" height="192" fill="url(#gmA-col)"/></g>`;
  const ring = (rx, op, w) => `<g opacity="${op}"><ellipse cx="0" cy="0" rx="${rx}" ry="${f1(rx * 0.2)}" fill="none" stroke="#FFD23F" stroke-width="${w}"/><ellipse cx="0" cy="0" rx="${f1(rx * 0.75)}" ry="${f1(rx * 0.15)}" fill="none" stroke="#FFFFFF" stroke-width="${f1(w * 0.5)}"/></g>`;
  const up = { hand: [20, -108], ang: -88 };
  const gold = (x, y, s = 1) => sparkle(x, y, s, '#FFD23F');
  return [
    pose(view, {}),
    pose(view, { bob: 7, head: 3, core: [10, 0.95], sword: { hand: [24, -56], ang: 60 }, shield: { hand: [-20, -58] }, legs: { l: { x: -12, lift: 0 }, r: { x: 12, lift: 0 } } }),
    pose(view, { lift: -14, shadow: 0.8, core: [11, 1], sword: up, legs: { l: { x: -8, lift: 5 }, r: { x: 8, lift: 3 } }, fxBack: column(0.85) }),
    pose(view, { lift: -20, shadow: 0.7, core: [12, 1], sword: up, legs: { l: { x: -8, lift: 6 }, r: { x: 8, lift: 6 } }, fxBack: column(1), fxFront: gold(-34, -120) + gold(36, -90, 0.8) }),
    pose(view, { lift: -8, shadow: 0.9, core: [11, 1], sword: up, legs: { l: { x: -9, lift: 3 }, r: { x: 9, lift: 2 } }, fxBack: column(0.7) }),
    pose(view, { bob: 5, core: [12, 1], sword: up, legs: { l: { x: -13, lift: 0 }, r: { x: 13, lift: 0 } }, fxBack: column(0.4) + ring(32, 1, 4), fxFront: gold(-40, -60) + gold(42, -50, 0.8) }),
    pose(view, { bob: 1, core: [11, 1], sword: up, fxBack: ring(44, 0.55, 3), fxFront: gold(-30, -130, 0.8) }),
    pose(view, { core: [9, 0.9], sword: { ang: -70 }, fxBack: ring(52, 0.2, 2) }),
  ];
}

// ───────────────────────── Xuất ─────────────────────────
function generate() {
  const frames = {}; // dir → [svg]
  for (const v of ['down', 'up']) {
    frames[`idle_${v}`] = idleFront(v).map((p) => frontFrame(p, v));
    frames[`run_${v}`] = runFront(v).map((p) => frontFrame(p, v));
    frames[`attack_sword_${v}`] = attackFront(v).map((p) => frontFrame(p, v));
    frames[`hurt_${v}`] = hurtFront(v).map((p) => frontFrame(p, v));
    frames[`block_${v}`] = blockFront(v).map((p) => frontFrame(p, v));
  }
  frames.idle_side = SIDE.idle.map(sideFrame);
  frames.run_side = SIDE.run.map(sideFrame);
  frames.attack_sword_side = SIDE.attack_sword.map(sideFrame);
  frames.hurt_side = SIDE.hurt.map(sideFrame);
  frames.block_side = sideBlock().map(sideFrame);
  frames.rescued_down = rescuedDown().map((p) => frontFrame(p, 'down'));
  frames.levelup_down = levelupDown().map((p) => frontFrame(p, 'down'));

  // Kiểm khớp spec trước khi ghi.
  for (const [clip, c] of Object.entries(CLIPS)) {
    for (const fc of c.facings) {
      const list = frames[`${clip}_${fc}`];
      if (!list || list.length !== c.frames) throw new Error(`${clip}_${fc}: sinh ${list?.length ?? 0} khung, spec cần ${c.frames}`);
    }
  }
  const outDir = join(ART, 'sprites', ATLAS);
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
  writeFileSync(join(ART, 'spec', `${ATLAS}.json`), JSON.stringify({ atlas: ATLAS, bundle: 'core', clips: CLIPS }, null, 2) + '\n');
  console.log(`✓ ${ATLAS}: ${n} khung SVG → art/sprites/${ATLAS}/, spec → art/spec/${ATLAS}.json`);
}

generate();
