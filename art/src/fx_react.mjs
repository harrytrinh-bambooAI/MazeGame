#!/usr/bin/env node
// Hình Phản Ứng Hệ 1.0.3 (US-103-PHAN-UNG-HE, K-260101-342) → art/sprites/fx_react/<clip>_side/NN.svg + art/spec/fx_react.json.
// Chạy: node art/src/fx_react.mjs && npm run assets -- --only fx_react
//  · Năm hiệu ứng khác nhau bằng DÁNG: R1 mây + cột hơi uốn, R2 chong chóng lưỡi lửa, R3 tia gãy chữ V có hai nút, R4 sói bóng chạy vòng, R5 bong bóng rời.
//  · Khung 128, tâm (64, 64) là tâm nổ. Game đặt tâm cao hơn chân quái 24, phóng 1,2: thân quái nằm ở cột x 44–84, y 20–84 nên cột đó để trống.
//  · Mỗi clip lớn dần rồi giữ, không khung nào tắt sáng giữa chừng (không nhấp nháy). Khung 03 là bản đứng yên khi giảm chuyển động.
//  · Khung ghép: hai ổ tâm (44, 64) và (84, 64), lòng ổ rộng 32; hình hệ do game đặt vào.
import { Svg, C, poly, path, circle, writeArt, cleanDir, nn } from './lib.mjs';

const ATLAS = 'fx_react';
const FX = { fps: 8, loop: false, frames: 6 };
const ONE = { fps: 1, loop: false, frames: 1 };
const CLIPS = { r1_steam: FX, r2_fire_spin: FX, r3_chain: FX, r4_shadow_wolf: FX, r5_bubbles: FX, pair_frame: ONE, pair_frame_long: ONE };

const rad = (d) => (d * Math.PI) / 180;
/** Lớn dần: 4 khung đầu từ 0,55 tới 1, hai khung sau giữ. */
const grow = (f) => [0.55, 0.78, 0.92, 1, 1, 1][f];
const f2 = (p) => p.map((v) => v.toFixed(1)).join(' ');
/** Nét cong có viền mực; `rim` là viền sáng ngoài cùng cho hình tối màu. */
const ink = (d, color, w, edge = 6) => [path(d, 'none', { stroke: C.ink, sw: w + edge }), path(d, 'none', { stroke: color, sw: w })];

const draw = {
  // R1 Hơi Nước: đám mây thấp ôm chân quái, bốn cột hơi uốn chữ S dâng lên hai bên.
  r1_steam(f, s) {
    const k = grow(f), up = f * 2.4;
    const col = (x, top, d) => {
      const y0 = 92, h = (y0 - top) * k, y = (q) => y0 - h * q - up * 0.4;
      return `M${x} ${y(0)} C${x + 11 * d} ${y(0.22)} ${x - 11 * d} ${y(0.38)} ${x} ${y(0.55)} S${x + 9 * d} ${y(0.85)} ${x + 2 * d} ${y(1)}`;
    };
    for (const [x, t, d, w] of [[14, 30, -1, 11], [32, 58, 1, 7], [97, 54, -1, 7], [114, 26, 1, 11]]) s.add(...ink(col(x, t, d), '#FFFFFF', w));
    const puffs = [[13, 101, 11], [30, 97, 15], [50, 104, 14], [71, 101, 16], [93, 97, 17], [111, 101, 12]].map(([x, y, r]) => [64 + (x - 64) * (0.7 + 0.3 * k), y, r * (0.75 + 0.25 * k)]);
    s.add(...puffs.map(([x, y, r]) => circle(x, y, r + 3, C.ink)), ...puffs.map(([x, y, r]) => circle(x, y, r, '#9FD3F2')), ...puffs.map(([x, y, r]) => circle(x - 1.5, y - 3, r * 0.78, '#FFFFFF')));
    return s;
  },
  // R2 Cuộn Lửa: ba lưỡi lửa cong đuổi nhau thành chong chóng, giữa rỗng; khung 03 hở ở trên cho đầu quái.
  r2_fire_spin(f, s) {
    const k = 0.5 + grow(f) * 0.5, spin = 118 + f * 16;
    const blade = (a0, r0, r1, sweep, fill, o) => {
      const at = (a, r) => [64 + Math.cos(rad(a)) * r * k, 64 + Math.sin(rad(a)) * r * k];
      const out = [], inn = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10, mid = r0 + (r1 - r0) * t, w = 15 * Math.sin(Math.PI * (0.04 + t * 0.96)) ** 0.75 * (1 - t * 0.3) * o.w;
        out.push(at(a0 + sweep * t, mid + w * (o.sw && (i === 4 || i === 7) ? 1.5 : 1))), inn.unshift(at(a0 + sweep * t, mid - w * 0.75));
      }
      return poly([...out, ...inn], fill, { sw: o.sw });
    };
    for (const pass of [0, 1, 2]) for (let i = 0; i < 3; i++) {
      const a = spin + i * 120;
      if (pass === 0) s.add(blade(a, 36, 52, 88, C.orange, { w: 1, sw: 4 }));
      if (pass === 1) s.add(blade(a + 6, 38, 49, 64, C.gold, { w: 0.58, sw: 0 }));
      if (pass === 2) s.add(blade(a + 12, 40, 44, 38, '#FFF6C8', { w: 0.28, sw: 0 }));
    }
    return s;
  },
  // R3 Giật Lan: tia gãy góc từ sao băng dưới chân quái nhảy sang hai nút sáu cạnh, một thấp một cao.
  r3_chain(f, s) {
    const n = [2, 3, 5, 5, 5, 5][f], j = [0, 1.5, -1.5, 0, 1.5, -1.5][f];
    // Góc nhọn (miter) chứ không bo như `path` chung: dáng gãy là thứ phân biệt R3 khi mất màu.
    const bolt = (p, w, c) => `<polyline points="${p.map(f2).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="miter" stroke-miterlimit="6"/>`;
    for (const [p, node, r] of [[[[66, 104], [45, 84 + j], [43, 104 - j], [20, 78 + j], [14, 54]], [14, 50], 11], [[[62, 104], [86, 86 - j], [87, 103 + j], [112, 74 - j], [104, 66 + j], [111, 36]], [111, 32], 14]]) {
      const q = p.slice(0, n + 1);
      s.add(bolt(q, 15.5, C.ink), bolt(q, 9, C.gold), bolt(q, 3.4, '#FFFFFF'));
      if (f < 2) continue;
      const hex = (k) => Array.from({ length: 6 }, (_, i) => [node[0] + Math.cos(rad(i * 60 - 90)) * k, node[1] + Math.sin(rad(i * 60 - 90)) * k]);
      s.add(poly(hex(r), C.cyan, { sw: 4 }), poly(hex(r * 0.5), '#FFFFFF', { sw: 0 }));
    }
    const r = 15 * grow(f), star = (k) => Array.from({ length: 8 }, (_, i) => [64 + Math.cos(rad(i * 45)) * k * (i % 2 ? 0.45 : 1.25), 102 + Math.sin(rad(i * 45)) * k * (i % 2 ? 0.45 : 1)]);
    s.add(poly(star(r), C.cyan, { sw: 4 }), poly(star(r * 0.5), '#FFFFFF', { sw: 0 }));
    return s;
  },
  // R4 Thú Bóng: sói bóng tối phóng ngang dưới chân quái, tai nhọn, hàm há, khói bóng bốc ở phía sau; viền tím nhạt để nổi trên sàn tối.
  r4_shadow_wolf(f, s) {
    const k = [0.7, 0.85, 0.96, 1, 1, 1][f], dx = [-16, -9, -3, 0, 2, 4][f], leg = [-5, -2, 0, 2, 2, 1][f];
    const P = (a) => a.map(([x, y]) => [60 + (x - 50) * 1.08 * k + dx, 120 + (y - 46) * 0.94 * k]);
    const wolf = P([[2, -2], [11, 9], [26, 13], [41, 10], [43, 2], [50, 7], [54, -1], [60, 5], [61, -13], [71, 1], [80, 5], [101, 11], [102, 16], [84, 18], [95, 22], [93, 26], [76, 27], [71, 31], [85, 34], [99, 31 + leg], [100, 37 + leg], [86, 42], [64, 38], [47, 31], [37, 34], [25, 40], [12 - leg, 47], [3 - leg, 45], [13, 34], [17, 26], [14, 19], [4, 12]]);
    const wisp = (x, y, h, w, d) => poly([[x, y], [x - 7 * d, y - h * 0.35], [x + 2 * d, y - h * 0.62], [x - 5 * d, y - h], [x + w * d, y - h * 0.6], [x + (w - 5) * d, y - h * 0.3], [x + (w + 1) * d, y]], '#7B5CF0', { sw: 3.5 });
    const all = [wisp(16 + dx * 0.5, 82, 40 * k, 13, 1), wisp(32 + dx * 0.5, 88, 24 * k, 9, 1)];
    s.add(poly(wolf, '#E3D4FF', { stroke: '#E3D4FF', sw: 9 }), ...all, poly(wolf, '#4A37B8', { sw: 4 }));
    s.add(poly(P([[14, 12], [27, 15], [44, 13], [56, 9], [60, 17], [44, 20], [24, 21]]), '#7B5CF0', { sw: 0 }), poly(P([[74, 8], [85, 11], [76, 14]]), C.gold, { sw: 1.5 }));
    return s;
  },
  // R5 Bong Bóng Bay: bong bóng to nhỏ rời nhau bay lên hai bên, hai vệt gió cuộn ở hai mép.
  r5_bubbles(f, s) {
    const k = grow(f), up = f * 3;
    for (const [x, y, d] of [[8, 112, 1], [120, 104, -1]]) s.add(...ink(`M${x} ${y} h${22 * d * k} q${12 * d} 0 ${12 * d} -8 t${-9 * d} -7`, '#D8FFF0', 4.5));
    const B = [[20, 76, 17], [31, 42, 9], [8, 46, 6], [46, 98, 10], [107, 82, 11], [103, 46, 14], [116, 64, 5], [84, 103, 7], [17, 24, 8], [115, 22, 7], [66, 112, 5]];
    for (const [i, [x, y, r0]] of B.entries()) {
      const r = r0 * (0.55 + 0.45 * k), py = y + 9 - up * (0.7 + (i % 3) * 0.25), px = 64 + (x - 64) * (0.72 + 0.28 * k) + (i % 2 ? 1 : -1) * Math.sin(f * 0.9 + i);
      s.add(circle(px, py, r, '#9BFF3C', { op: 0.45 }), circle(px, py, r, 'none', { stroke: C.ink, sw: 7 }), circle(px, py, r, 'none', { stroke: '#B8FF5E', sw: 3.2 }));
      if (r > 5) s.add(path(`M${f2([px - r * 0.55, py - r * 0.05])} Q${f2([px - r * 0.5, py - r * 0.55])} ${f2([px, py - r * 0.58])}`, 'none', { stroke: '#FFFFFF', sw: 2.6 }));
    }
    return s;
  },
  // Khung ghép: hai ổ tám cạnh khoá vào nhau bằng chốt vàng ở giữa.
  pair_frame: (_, s) => pairFrame(s),
  // Bản R6 Thuốc Lâu: thêm bình thuốc và mũi tên lên ở trên chốt.
  pair_frame_long(_, s) {
    s.add(...ink('M26 46 A44 34 0 0 1 102 46', '#FF9BC8', 5));
    pairFrame(s);
    s.add(poly([[64, 10], [80, 27], [71, 27], [71, 42], [57, 42], [57, 27], [48, 27]], C.lime, { sw: 4 }), poly([[64, 16], [69, 22], [59, 22]], '#FFFFFF', { sw: 0 }));
    return s;
  },
};
function pairFrame(s) {
  const oct = (x, r) => Array.from({ length: 8 }, (_, i) => [x + Math.cos(rad(i * 45 + 22.5)) * r, 64 + Math.sin(rad(i * 45 + 22.5)) * r]);
  for (const x of [44, 84]) s.add(poly(oct(x, 24), C.gold, { sw: 4 }));
  for (const x of [44, 84]) s.add(poly(oct(x, 18.5), '#6658A6', { sw: 3 }));
  s.add(poly([[64, 52], [71, 64], [64, 76], [57, 64]], '#FFFFFF', { sw: 3.5 }));
  return s;
}

/** Thu quanh tâm để nét viền không chạm mép khung (chạm là bị cắt phẳng trong game). */
const FIT = { r1_steam: [0.92, 0], r2_fire_spin: [0.96, 0], r4_shadow_wolf: [0.92, -1], r5_bubbles: [0.94, 0] };
function fit(clip, s) {
  const [k, dy] = FIT[clip] ?? [1, 0];
  if (k !== 1) s.body = [`<g transform="translate(${f2([64 * (1 - k), 64 * (1 - k) + dy])}) scale(${k})">`, ...s.body, '</g>'];
  return String(s);
}

cleanDir(`sprites/${ATLAS}`);
const clips = {};
for (const [clip, def] of Object.entries(CLIPS)) {
  clips[clip] = { fps: def.fps, loop: def.loop, facings: ['side'], frames: def.frames };
  for (let f = 0; f < def.frames; f++) writeArt(`sprites/${ATLAS}/${clip}_side/${nn(f)}.svg`, fit(clip, draw[clip](f, new Svg(128))));
}
writeArt(`spec/${ATLAS}.json`, JSON.stringify({ atlas: ATLAS, bundle: 'core', clips }, null, 2) + '\n');
console.log(`${ATLAS}: ${Object.keys(CLIPS).length} clip`);
