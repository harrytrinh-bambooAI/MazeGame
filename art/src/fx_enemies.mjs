#!/usr/bin/env node
// Sinh atlas hiệu ứng đòn riêng quái vùng 2–5 (fx_enemies, bundle core) → art/sprites/fx_enemies/<clip>_side/NN.svg + art/spec/fx_enemies.json.
// Chạy: node art/src/fx_enemies.mjs && npm run assets
// Nguồn: Docs/product/M4-REGIONS.md mục 2.1/3.1/4.1/5.1 (VFX). Phong cách robot/mecha: cạnh sắc, lõi sáng, không máu, không dễ thương.
//  · Đạn (bay sang PHẢI, độ cao y=64): shard (mảnh pha lê tím lõi trắng), rivet (đinh tán đồng vệt cam), spore_ball (bào tử hồng có đuôi).
//  · Dải ngang phủ hết khung 128 (game kéo giãn theo độ dài): beam (tia trăng trắng–tím), repair (tia sửa chữa cyan–lime).
//  · Vùng quanh tâm (64,64), bán kính chuẩn 54 px (game phóng theo bán kính thật): shockwave, spore_cloud, heal_ring, saw,
//    emerge (trồi khỏi sương / đáp đất), transform (tinh anh tách giáp), ward (khiên lục giác), ward_break.
// Không dùng <filter>: quầng sáng = radialGradient (lib.mjs).
import { Svg, C, poly, path, line, polyline, circle, g, gOp, ngon, star, bolt, rng, writeArt, cleanDir, nn } from './lib.mjs';

const ATLAS = 'fx_enemies';
const S = 128;
const Y = 64;
const CX = 64;
const CY = 64;
const R = 54;
const PURPLE = '#B266FF';
const PURPLE_D = '#8A2BE2';
const PINK = '#FF4D8D';
const COPPER = '#B87333';
const MOON = '#C9B6FF';
const HEAL = '#9BFF3C';

const CLIPS = {
  shard: { fps: 12, loop: true, frames: 2 },
  rivet: { fps: 12, loop: true, frames: 2 },
  spore_ball: { fps: 10, loop: true, frames: 2 },
  beam: { fps: 16, loop: true, frames: 4 },
  repair: { fps: 14, loop: true, frames: 4 },
  shockwave: { fps: 20, loop: false, frames: 6 },
  spore_cloud: { fps: 8, loop: true, frames: 4 },
  heal_ring: { fps: 16, loop: false, frames: 6 },
  saw: { fps: 16, loop: true, frames: 4 },
  emerge: { fps: 16, loop: false, frames: 6 },
  transform: { fps: 12, loop: false, frames: 6 },
  ward: { fps: 8, loop: true, frames: 4 },
  ward_break: { fps: 18, loop: false, frames: 5 },
  badge_sun: { fps: 6, loop: true, frames: 2 },
  badge_moon: { fps: 6, loop: true, frames: 2 },
  swap: { fps: 14, loop: false, frames: 6 },
  moon_orb: { fps: 10, loop: true, frames: 4 },
  moon_orb_night: { fps: 10, loop: true, frames: 4 },
};

const frames = {};
const put = (clip, fn) => (frames[clip] = Array.from({ length: CLIPS[clip].frames }, (_, i) => String(fn(i, new Svg(S)))));

/** Vệt đuôi mờ dần (x0 → x1, x1 = phía đầu đạn). */
function trail(s, x0, x1, w, color, op) {
  for (let i = 0; i < 5; i++) {
    const a = x0 + ((x1 - x0) * i) / 5;
    const b = x0 + ((x1 - x0) * (i + 1)) / 5;
    const k = (i + 1) / 5;
    s.add(poly([[a, Y - w * k * 0.5], [b, Y - w * k * 0.5], [b, Y + w * k * 0.5], [a, Y + w * k * 0.5]], color, { sw: 0, op: op * k }));
  }
}

// ---------------------------------------------------------------- đạn
put('shard', (f, s) => {
  trail(s, 40, 78, 10, PURPLE, 0.55);
  s.add(s.glow(84, Y, 18, PURPLE, 0.6));
  const tip = 98 + f * 2;
  s.add(poly([[70, Y - 8], [tip, Y], [70, Y + 8], [76, Y]], PURPLE, { sw: 2.5 }));
  s.add(poly([[76, Y - 3], [tip - 6, Y], [76, Y + 3]], C.white, { sw: 0 }));
  s.add(line(72, Y - 6, 86, Y - 2, '#F0E2FF', 1.4, { op: 0.9 }));
  return s;
});

put('rivet', (f, s) => {
  trail(s, 48, 80, 6 + f, C.orange, 0.6);
  s.add(s.glow(86, Y, 14, C.orange, 0.5));
  s.add(poly([[78, Y - 3], [96, Y - 3], [100, Y], [96, Y + 3], [78, Y + 3]], '#8A5426', { sw: 2 }));
  s.add(poly(ngon(80, Y, 7, 6, f * 30), COPPER, { sw: 2.5 }));
  s.add(circle(80, Y, 2.2, C.gold, { sw: 0 }));
  return s;
});

put('spore_ball', (f, s) => {
  const R2 = rng(5 + f);
  for (let k = 0; k < 5; k++) s.add(circle(40 + k * 7 + R2() * 4, Y + (R2() - 0.5) * 12, 2 + k * 0.6, PINK, { sw: 0, op: 0.25 + k * 0.1 }));
  s.add(s.glow(84, Y, 20, PINK, 0.65));
  s.add(poly(ngon(84, Y, 11, 8, f * 22), '#6B2A5E', { sw: 2.5 }));
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2 + f * 0.5;
    s.add(poly(ngon(84 + Math.cos(a) * 5, Y + Math.sin(a) * 5, 2.6, 6), PINK, { sw: 0 }));
  }
  s.add(circle(84, Y, 2.5, C.white, { sw: 0 }));
  return s;
});

// Cầu trăng Long Phun Nguyệt (PD-455): lõi trắng + trăng khuyết cyan, vành vàng kim, vệt cyan đốt nối đuôi.
// Đêm (`moon_orb_night`): quầng to và đậm hơn, vệt dài hơn (AC-M4CASTLE-10-2). Bay sang PHẢI, tâm (84, 64).
const MOON_CYAN = '#5EF2FF';
function moonOrb(f, s, night) {
  const ox = 84;
  const n = night ? 7 : 5;
  for (let k = n; k >= 1; k--) {
    const t = 1 - k / (n + 1);
    s.add(circle(ox - k * (night ? 8 : 9) - (f % 2) * 2, Y + Math.sin(f * 1.6 + k) * 1.5, 2 + 5 * t, MOON_CYAN, { op: (night ? 0.8 : 0.6) * t }));
  }
  s.add(s.glow(ox, Y, night ? 30 : 20, MOON_CYAN, night ? 0.85 : 0.55));
  if (night) s.add(s.glow(ox, Y, 16, '#FFFFFF', 0.5));
  s.add(circle(ox, Y, 10, '#FFFFFF', { sw: 2.5 }));
  // trăng khuyết xoay theo khung (cạnh sắc, không mặt cười)
  const a = f * 22;
  s.add(g(`rotate(${a} ${ox} ${Y})`, circle(ox, Y, 8.5, MOON_CYAN), circle(ox + 3.5, Y - 2, 7, '#FFFFFF')));
  s.add(circle(ox, Y, 12.5, 'none', { sw: 2, stroke: C.gold }));
  const sp = night ? 15 : 12;
  s.add(poly(star(ox + 4, Y - 4, 4, 1, 4, f * 15), C.white, { sw: 0, op: 0.9 }));
  s.add(poly(star(ox - sp * 0.4, Y + sp * 0.8 - f, 2.6, 0.8, 4), C.gold, { sw: 0, op: 0.8 }));
  return s;
}
put('moon_orb', (f, s) => moonOrb(f, s, false));
put('moon_orb_night', (f, s) => moonOrb(f, s, true));

// ---------------------------------------------------------------- dải ngang
put('beam', (f, s) => {
  const w = [14, 17, 15, 18][f];
  s.add(poly([[0, Y - w], [S, Y - w], [S, Y + w], [0, Y + w]], MOON, { sw: 0, op: 0.28 }));
  s.add(poly([[0, Y - w * 0.55], [S, Y - w * 0.55], [S, Y + w * 0.55], [0, Y + w * 0.55]], '#E6DCFF', { sw: 0, op: 0.7 }));
  s.add(poly([[0, Y - 3], [S, Y - 3], [S, Y + 3], [0, Y + 3]], C.white, { sw: 0 }));
  // vảy sáng chạy dọc tia
  for (let x = (f * 11) % 32; x < S; x += 32) s.add(poly([[x, Y - w * 0.8], [x + 6, Y], [x, Y + w * 0.8], [x - 3, Y]], C.white, { sw: 0, op: 0.6 }));
  return s;
});

put('repair', (f, s) => {
  s.add(poly([[0, Y - 6], [S, Y - 6], [S, Y + 6], [0, Y + 6]], C.cyan, { sw: 0, op: 0.22 }));
  s.add(polyline(bolt(0, Y, S, Y, 8, 5, f + 1), HEAL, 2.4));
  s.add(polyline(bolt(0, Y, S, Y, 6, 3, f + 11), C.cyan, 1.6));
  for (let x = (f * 16) % 32; x < S; x += 32) s.add(poly(ngon(x, Y, 3.5, 6), C.white, { sw: 0, op: 0.8 }));
  return s;
});

// ---------------------------------------------------------------- vùng quanh tâm
put('shockwave', (f, s) => {
  const t = (f + 1) / 6;
  const r = 14 + (R - 14) * t;
  const op = f < 4 ? 1 : 1 - (f - 3) * 0.35;
  s.add(gOp(op * 0.35, circle(CX, CY, r, C.orange, { sw: 0 })));
  s.add(gOp(op, circle(CX, CY, r, 'none', { sw: 6 - f * 0.6, stroke: C.orange })));
  s.add(gOp(op, circle(CX, CY, r * 0.82, 'none', { sw: 2, stroke: '#FFE2B8' })));
  const R2 = rng(77);
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2 + R2() * 0.4;
    const d = r * (0.7 + R2() * 0.3);
    const x = CX + Math.cos(a) * d;
    const y = CY + Math.sin(a) * d;
    s.add(gOp(op, poly([[x - 4, y + 2], [x, y - 4], [x + 4, y + 1]], k % 3 ? '#5B6478' : PURPLE, { sw: 1.5 })));
  }
  if (f < 2) s.add(s.glow(CX, CY, 26, C.gold, 0.8));
  return s;
});

put('spore_cloud', (f, s) => {
  const R2 = rng(31);
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * Math.PI * 2 + f * 0.25;
    const d = R * (0.35 + R2() * 0.45);
    s.add(s.glow(CX + Math.cos(a) * d, CY + Math.sin(a) * d * 0.8, 18 + R2() * 8, k % 2 ? PINK : '#C99BFF', 0.35));
  }
  s.add(circle(CX, CY, R - 2, 'none', { sw: 2, stroke: PINK, op: 0.6, dash: '8 6' }));
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 - f * 0.3;
    s.add(poly(ngon(CX + Math.cos(a) * 26, CY + Math.sin(a) * 20, 3, 6), PINK, { sw: 0, op: 0.8 }));
  }
  return s;
});

put('heal_ring', (f, s) => {
  const t = (f + 1) / 6;
  const r = 18 + (R - 18) * t;
  const op = f < 4 ? 1 : 1 - (f - 3) * 0.35;
  s.add(gOp(op * 0.25, circle(CX, CY, r, HEAL, { sw: 0 })));
  s.add(gOp(op, circle(CX, CY, r, 'none', { sw: 4, stroke: HEAL })));
  // 4 mũi nạp năng lượng hướng vào tâm (dạng chevron cơ khí, không dùng hình trái tim)
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
    const x = CX + Math.cos(a) * r * 0.75;
    const y = CY + Math.sin(a) * r * 0.75;
    s.add(gOp(op, g(`translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${((a * 180) / Math.PI + 180).toFixed(1)})`, path('M-5 -6 L3 0 L-5 6', 'none', { sw: 3, stroke: C.gold }))));
  }
  if (f < 3) s.add(s.glow(CX, CY, 20, HEAL, 0.7));
  return s;
});

put('saw', (f, s) => {
  s.add(circle(CX, CY, R, C.orange, { sw: 0, op: 0.12 }));
  const teeth = 16;
  const pts = [];
  for (let k = 0; k < teeth * 2; k++) {
    const a = (k / (teeth * 2)) * Math.PI * 2 + (f * Math.PI) / teeth / 2;
    const r = k % 2 ? R - 8 : R;
    pts.push([CX + Math.cos(a) * r, CY + Math.sin(a) * r]);
  }
  s.add(poly(pts, 'none', { sw: 3, stroke: COPPER }));
  s.add(circle(CX, CY, R - 12, 'none', { sw: 2, stroke: '#8A5426', op: 0.8 }));
  const R2 = rng(13 + f);
  for (let k = 0; k < 6; k++) {
    const a = R2() * Math.PI * 2;
    const x = CX + Math.cos(a) * R;
    const y = CY + Math.sin(a) * R;
    s.add(line(x, y, x + Math.cos(a + 1.4) * 8, y + Math.sin(a + 1.4) * 8, C.gold, 2));
  }
  return s;
});

put('emerge', (f, s) => {
  const t = (f + 1) / 6;
  const op = f < 4 ? 1 : 1 - (f - 3) * 0.35;
  // vết nứt sàn
  const R2 = rng(41);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + R2() * 0.5;
    s.add(gOp(op, polyline([[CX, CY], [CX + Math.cos(a) * 18 * t + 4, CY + Math.sin(a) * 14 * t], [CX + Math.cos(a + 0.2) * R * 0.7 * t, CY + Math.sin(a + 0.2) * R * 0.55 * t]], PURPLE_D, 2.5)));
  }
  // cột sương bung lên
  s.add(gOp(op, s.glow(CX, CY - 14 * t, 22 + 18 * t, '#BFE3DA', 0.55)));
  s.add(gOp(op, circle(CX, CY, R * t, 'none', { sw: 4, stroke: C.orange })));
  return s;
});

put('transform', (f, s) => {
  const t = (f + 1) / 6;
  // vành nhật thực + quầng tím (hào quang tinh anh)
  s.add(s.glow(CX, CY, 30 + 20 * t, PURPLE_D, 0.6));
  s.add(circle(CX, CY, 20 + 18 * t, 'none', { sw: 3, stroke: C.orange, op: 0.9 }));
  s.add(circle(CX, CY, 14 + 18 * t, '#140F33', { sw: 0, op: 0.35 }));
  // 4 mảnh giáp tách ra
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
    const d = 10 + 34 * t;
    const x = CX + Math.cos(a) * d;
    const y = CY + Math.sin(a) * d;
    s.add(g(`translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${(k * 90 + f * 12).toFixed(0)})`, poly([[-9, -6], [9, -6], [6, 7], [-6, 7]], '#5B6478', { sw: 2.5 })));
  }
  if (f >= 2) s.add(poly(star(CX, CY, 12 + f * 2, 4, 4, f * 10), C.white, { sw: 0, op: 0.8 }));
  return s;
});

put('ward', (f, s) => {
  const r = 34;
  s.add(poly(ngon(CX, CY, r, 6, -90 + f * 4), PURPLE, { sw: 0, op: 0.18 }));
  s.add(poly(ngon(CX, CY, r, 6, -90 + f * 4), 'none', { sw: 3, stroke: PURPLE, op: 0.9 }));
  for (let k = 0; k < 6; k++) {
    const a = ((k * 60 - 90 + f * 4) * Math.PI) / 180;
    s.add(line(CX, CY, CX + Math.cos(a) * r, CY + Math.sin(a) * r, '#F0E2FF', 1, { op: 0.35 }));
  }
  s.add(poly(ngon(CX + Math.cos(f) * 10, CY - 14, 5, 6), C.white, { sw: 0, op: 0.5 }));
  return s;
});

put('ward_break', (f, s) => {
  const t = (f + 1) / 5;
  for (let k = 0; k < 6; k++) {
    const a = ((k * 60 - 60) * Math.PI) / 180;
    const d = 20 + 30 * t;
    const x = CX + Math.cos(a) * d;
    const y = CY + Math.sin(a) * d;
    s.add(gOp(1 - t * 0.7, g(`translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${(k * 60 + f * 25).toFixed(0)})`, poly([[-8, -4], [8, -4], [0, 8]], PURPLE, { sw: 2 }))));
  }
  if (f < 2) s.add(s.glow(CX, CY, 26, '#F0E2FF', 0.8));
  return s;
});


// ---------------------------------------------------------------- Rùa Long Khó: huy hiệu ngày/đêm + vòng đổi ca
const SUN = '#FFC83D';
const SUN_L = '#FFF1B0';
const NIGHT = '#9B7BFF';
const NIGHT_L = '#E4D9FF';
/** Huy hiệu tròn (nền tối + viền màu) ~44 px giữa khung; vẽ biểu tượng bên trong. */
function badge(s, f, col, colL, icon) {
  s.add(s.glow(CX, CY, 34 + f * 3, col, 0.45));
  s.add(circle(CX, CY, 20, '#1A1530', { sw: 4, stroke: col }));
  icon(s, f);
  s.add(circle(CX, CY, 20, 'none', { sw: 1.2, stroke: colL, op: 0.6 }));
  return s;
}
put('badge_sun', (f, s) =>
  badge(s, f, SUN, SUN_L, (s, f) => {
    for (let k = 0; k < 8; k++) {
      const a = ((k * 45 + f * 22) * Math.PI) / 180;
      s.add(line(CX + Math.cos(a) * 9, CY + Math.sin(a) * 9, CX + Math.cos(a) * 15, CY + Math.sin(a) * 15, SUN, 3));
    }
    s.add(circle(CX, CY, 7, SUN, { sw: 1.5, stroke: SUN_L }));
  }),
);
put('badge_moon', (f, s) =>
  badge(s, f, NIGHT, NIGHT_L, (s, f) => {
    s.add(path(`M${CX + 4} ${CY - 13} A13 13 0 1 0 ${CX + 4} ${CY + 13} A10 10 0 1 1 ${CX + 4} ${CY - 13} Z`, NIGHT_L, { sw: 1.5, stroke: NIGHT }));
    s.add(poly(star(CX + 10, CY - 8 + f * 2, 3.5, 1.4, 4), C.white, { sw: 0 }));
  }),
);
// swap: vòng sáng nở quanh thân + 8 tia, ngày→đêm đổi màu theo khung (vàng → tím) — game phóng theo bán kính quái.
put('swap', (f, s) => {
  const t = (f + 1) / 6;
  const col = f < 3 ? SUN : NIGHT;
  s.add(circle(CX, CY, 14 + 40 * t, 'none', { sw: 6 * (1 - t) + 1.5, stroke: col, op: 1 - t * 0.6 }));
  s.add(circle(CX, CY, 8 + 30 * t, 'none', { sw: 2, stroke: f < 3 ? SUN_L : NIGHT_L, op: 0.8 * (1 - t * 0.5) }));
  for (let k = 0; k < 8; k++) {
    const a = ((k * 45 + 22) * Math.PI) / 180;
    const d0 = 18 + 28 * t;
    s.add(line(CX + Math.cos(a) * d0, CY + Math.sin(a) * d0, CX + Math.cos(a) * (d0 + 8), CY + Math.sin(a) * (d0 + 8), col, 3, { op: 1 - t * 0.7 }));
  }
  if (f < 2) s.add(s.glow(CX, CY, 30, '#FFFFFF', 0.5));
  return s;
});

// ---------------------------------------------------------------- ghi file
const root = `sprites/${ATLAS}`;
cleanDir(root);
const clips = {};
let total = 0;
for (const [clip, def] of Object.entries(CLIPS)) {
  clips[clip] = { fps: def.fps, loop: def.loop, facings: ['side'], frames: def.frames };
  frames[clip].forEach((svg, i) => {
    writeArt(`${root}/${clip}_side/${nn(i)}.svg`, svg);
    total++;
  });
}
writeArt(`spec/${ATLAS}.json`, JSON.stringify({ atlas: ATLAS, bundle: 'core', clips }, null, 2) + '\n');
console.log(`fx_enemies: ${total} khung, ${Object.keys(CLIPS).length} clip`);
