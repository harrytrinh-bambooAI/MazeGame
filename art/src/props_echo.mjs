#!/usr/bin/env node
// Đồ vật đấu trường ký ức (hình vọng SQ-CANH-02/03/04) + cổng sinh quái chung → art/sprites/props_echo/<clip>_side/NN.svg
// Atlas sprite 128 (neo chân (64,112)), bundle core (dùng ở mọi vùng). Game chọn khung theo trạng thái (BossProps / QuestProps):
//   emirror        — gương dẫn sáng trên chân máy ba càng: khung vàng lục giác, mặt pha lê cyan lấp lánh (4 khung lặp)
//   emirror_crack  — mặt gương nứt, vỏ chắn hở (còn vỏ nhưng đã mất lớp)
//   emirror_broken — mặt gương vỡ xám, khung lệch, tia lửa điện
//   shelter        — mái nấm giáp (tán nấm phát quang có gân xương, thân trụ có vòng kim loại): 00 mầm → 02 đủ tán, 03 tán sáng (đã mọc)
//   egate_closed / egate_open — cửa song đồng của Thành Bánh Răng: đóng = song sắt + đèn đỏ; mở = song kéo lên + đèn lime
//   dummy          — hình nhân hologram (người máy luyện tập dạng khung lưới cyan), 4 khung bước đi; dummy_up (quay lưng), dummy_right (nghiêng phải; trái = lật) — 4 hướng
//   spawner        — cổng sinh quái: vòm đá-thép, lõi xoáy tím bóng tối (4 khung lặp); spawner_off — cổng đã đóng, ấn lime
// Chạy: node art/src/props_echo.mjs && npm run assets
import { C, Svg, bolt, circle, cleanDir, ellipse, line, ngon, nn, path, poly, polyline, rect, star, writeArt, mix } from './lib.mjs';

const ATLAS = 'props_echo';
const X = 64, GY = 112;
const ICE = '#7FE9FF', ICE_L = '#DDFBFF';
const GOLD = '#E6B84A', GOLD_D = '#B8862A';
const COPPER = '#B87333', COPPER_D = '#8A5222', COPPER_L = '#E8A870';
const SPORE = '#D94F9B', SPORE_D = '#9C2F6E', SPORE_L = '#FF9AD0';
const VOID = '#8A2BE2', VOID_L = '#B266FF';

const clips = {};
const frames = {};
const clip = (name, n, fps, loop, draw) => {
  clips[name] = { fps, loop, facings: ['side'], frames: n };
  frames[name] = Array.from({ length: n }, (_, i) => {
    const s = new Svg(128);
    draw(s, i);
    return String(s);
  });
};
const shadow = (s, rx = 26, ry = 7) => s.add(ellipse(X, GY, rx, ry, '#000', { op: 0.32 }));

// ------------------------------------------------------------------ Gương dẫn sáng (CANH-02)
function mirrorBase(s) {
  shadow(s, 28);
  // Chân máy ba càng + trục.
  for (const [dx, col] of [[-22, C.steelL], [22, C.steel], [0, C.steel]]) s.add(polyline([[X, GY - 30], [X + dx, GY - (dx ? 2 : 0)]], C.ink, 7), polyline([[X, GY - 30], [X + dx, GY - (dx ? 2 : 0)]], col, 3.5));
  for (const dx of [-22, 22]) s.add(poly(ngon(X + dx, GY - 2, 4, 6), C.armor, { sw: 2 }));
  s.add(rect(X - 6, GY - 40, 12, 14, C.armor, { sw: 2.5 }), line(X - 3, GY - 36, X + 3, GY - 36, C.cyan, 1.6));
}
const MIRROR_HEX = ngon(X, 46, 30, 6, -90, 34);
function mirrorFrame(s, tilt = 0) {
  const pts = MIRROR_HEX.map(([x, y]) => [x + (y - 46) * tilt, y]);
  s.add(poly(pts, GOLD, { sw: 4 }));
  s.add(poly([pts[0], pts[1], pts[2], pts[3], [X, 46]], GOLD_D, { sw: 0 }));
  s.add(poly(pts, 'none', { sw: 4 }));
  s.add(polyline([pts[4], pts[5], pts[0]], '#FFE9A8', 2));
  return pts;
}
clip('emirror', 4, 8, true, (s, i) => {
  mirrorBase(s);
  s.add(s.glow(X, 46, 44, C.cyan, 0.35 + 0.08 * (i % 2)));
  mirrorFrame(s);
  const face = ngon(X, 46, 22, 6, -90, 26);
  s.add(poly(face, ICE, { sw: 2.5 }), poly([face[0], face[1], face[2], [X, 46]], '#3BC6E8', { sw: 0, op: 0.8 }), poly(face, 'none', { sw: 2.5 }));
  // Vệt sáng chạy chéo mặt gương.
  const sx = X - 18 + i * 12;
  const cid = s.id('mf');
  s.defs.push(`<clipPath id="${cid}"><polygon points="${face.map((p) => p.join(',')).join(' ')}"/></clipPath>`);
  s.add(`<g clip-path="url(#${cid})">${poly([[sx, 18], [sx + 9, 18], [sx - 3, 76], [sx - 12, 76]], C.white, { sw: 0, op: 0.55 })}</g>`);
  s.add(poly(ngon(X, 46, 22, 6, -90, 26), 'none', { sw: 2.5 }));
  s.add(poly(star(X + 10, 34, 5, 1.5, 4), C.white, { sw: 0, op: i % 2 ? 1 : 0.5 }));
  s.add(poly(ngon(X, 12, 5, 6), C.cyan, { sw: 2 }));
});
clip('emirror_crack', 1, 1, false, (s) => {
  mirrorBase(s);
  s.add(s.glow(X, 46, 36, C.cyan, 0.25));
  mirrorFrame(s);
  const face = ngon(X, 46, 22, 6, -90, 26);
  s.add(poly(face, '#5FB8D0', { sw: 2.5 }));
  for (const p of [[[X - 4, 22], [X + 2, 40], [X - 8, 52], [X - 2, 70]], [[X + 2, 40], [X + 18, 46]], [[X - 8, 52], [X - 20, 50]]]) s.add(polyline(p, C.ink, 3.5), polyline(p, C.white, 1.4));
  s.add(poly(ngon(X, 12, 5, 6), C.orange, { sw: 2 }));
});
clip('emirror_broken', 1, 1, false, (s) => {
  mirrorBase(s);
  const pts = mirrorFrame(s, 0.08);
  void pts;
  const face = ngon(X + 1, 46, 22, 6, -90, 26);
  s.add(poly(face, '#3A3F55', { sw: 2.5 }));
  for (const p of [[[X - 14, 30], [X + 2, 48], [X + 14, 36]], [[X + 2, 48], [X - 6, 66]], [[X - 18, 52], [X + 2, 48], [X + 18, 58]]]) s.add(polyline(p, '#8C97AD', 2));
  // Mảnh vỡ dưới chân + tia điện.
  for (const [x, y, r] of [[X - 18, GY - 4, 4], [X + 14, GY - 2, 3], [X + 4, GY + 2, 2.5]]) s.add(poly(ngon(x, y, r, 3, 20), ICE, { sw: 1.5 }));
  s.add(polyline(bolt(X + 22, 22, X + 34, 10, 3, 3, 4), C.cyan, 2));
  s.add(poly(ngon(X + 2, 12, 5, 6), '#5B6478', { sw: 2 }));
});

// ------------------------------------------------------------------ Mái nấm (CANH-03)
function shelterAt(s, k, lit) {
  shadow(s, 20 + 30 * k, 6 + 6 * k);
  const capY = GY - 18 - 58 * k;
  const stalkW = 8 + 8 * k;
  // Thân: trụ nhạt có 2 vòng kim loại.
  s.add(path(`M${X - stalkW / 2} ${GY - 2} L${X - stalkW / 2 + 2} ${capY + 8} L${X + stalkW / 2 - 2} ${capY + 8} L${X + stalkW / 2} ${GY - 2} Z`, '#F1E6D0', { sw: 3 }));
  s.add(rect(X, capY + 8, stalkW / 2 - 1, GY - capY - 10, '#CBBFA8', { op: 0.8 }));
  if (k > 0.4) for (const y of [GY - 14, capY + 22]) s.add(rect(X - stalkW / 2 - 2, y, stalkW + 4, 5, C.steelL, { sw: 2 }), line(X - stalkW / 2, y + 2.5, X - 2, y + 2.5, C.lime, 1.4));
  // Tán: vòm dẹt rộng + mép phát quang + gân xương dưới tán.
  const W = 18 + 40 * k, H = 8 + 24 * k;
  if (lit) s.add(s.glow(X, capY, W + 16, C.lime, 0.35, H + 14));
  s.add(path(`M${X - W} ${capY + 6} Q${X - W} ${capY - H} ${X} ${capY - H - 2} Q${X + W} ${capY - H} ${X + W} ${capY + 6} Q${X} ${capY + 16} ${X - W} ${capY + 6}Z`, SPORE, { sw: 3.5 }));
  s.add(path(`M${X} ${capY - H - 2} Q${X + W} ${capY - H} ${X + W} ${capY + 6} Q${X + W * 0.5} ${capY + 12} ${X} ${capY + 12}Z`, SPORE_D, { sw: 0, op: 0.7 }));
  s.add(path(`M${X - W} ${capY + 6} Q${X - W} ${capY - H} ${X} ${capY - H - 2} Q${X + W} ${capY - H} ${X + W} ${capY + 6} Q${X} ${capY + 16} ${X - W} ${capY + 6}Z`, 'none', { sw: 3.5 }));
  // Gân dưới tán (mép dưới).
  for (let j = -3; j <= 3; j++) s.add(line(X + j * W * 0.26, capY + 8 + Math.abs(j) * -0.6, X + j * W * 0.18, capY + 13 - Math.abs(j), '#5E1F44', 1.6));
  s.add(path(`M${X - W + 3} ${capY + 6} Q${X} ${capY + 15} ${X + W - 3} ${capY + 6}`, 'none', { sw: 2.2, stroke: lit ? C.lime : SPORE_L }));
  // Vảy giáp trên tán (lục giác tối) + điểm sáng.
  if (k > 0.3) for (const [dx, dy, r] of [[-0.45, -0.35, 0.16], [0.1, -0.62, 0.13], [0.5, -0.25, 0.12], [-0.1, -0.1, 0.1]]) {
    s.add(poly(ngon(X + dx * W, capY + dy * H, r * W, 6), '#5E1F44', { sw: 1.8 }), circle(X + dx * W, capY + dy * H, r * W * 0.35, lit ? C.lime : SPORE_L));
  }
  s.add(path(`M${X - W * 0.7} ${capY - H * 0.4} Q${X - W * 0.5} ${capY - H * 0.9} ${X - W * 0.1} ${capY - H - 0.5}`, 'none', { sw: 2, stroke: SPORE_L }));
}
clip('shelter', 4, 1, false, (s, i) => shelterAt(s, [0.25, 0.6, 1, 1][i], i === 3));

// ------------------------------------------------------------------ Cửa song đồng (CANH-04)
function gateFrame(s, lamp) {
  shadow(s, 34, 7);
  // Hai trụ đồng + xà ngang bánh răng.
  for (const [x, col] of [[X - 34, COPPER], [X + 26, COPPER_D]]) s.add(rect(x, GY - 84, 9, 84, col, { sw: 3 }), line(x + 2.5, GY - 80, x + 2.5, GY - 6, COPPER_L, 1.4, { op: 0.7 }));
  s.add(rect(X - 38, GY - 92, 76, 12, COPPER, { sw: 3 }), rect(X, GY - 91, 37, 10, COPPER_D, { op: 0.6 }));
  for (const x of [X - 30, X + 30]) s.add(circle(x, GY - 86, 2.2, COPPER_L, { sw: 1.2 }));
  const pts = [];
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; const rr = k % 2 ? 7 : 10; pts.push([X + Math.cos(a) * rr, GY - 92 + Math.sin(a) * rr]); }
  s.add(poly(pts, COPPER_L, { sw: 2.5 }), circle(X, GY - 92, 4.5, lamp, { sw: 2 }));
  s.add(s.glow(X, GY - 92, 14, lamp, 0.6));
  for (const x of [X - 30, X + 30]) s.add(poly(ngon(x, GY - 3, 5, 6), C.armor, { sw: 2 }));
}
clip('egate_closed', 1, 1, false, (s) => {
  s.add(rect(X - 25, GY - 80, 51, 78, '#1A1428', { op: 0.85 }));
  gateFrame(s, C.eye);
  for (let j = 0; j < 5; j++) {
    const x = X - 22 + j * 10.5;
    s.add(rect(x, GY - 80, 6, 78, COPPER, { sw: 2.2 }), line(x + 1.6, GY - 76, x + 1.6, GY - 6, COPPER_L, 1.2));
    s.add(poly([[x - 1, GY - 2], [x + 3, GY + 4], [x + 7, GY - 2]], COPPER_D, { sw: 1.6 }));
  }
  for (const y of [GY - 56, GY - 26]) s.add(rect(X - 25, y, 51, 5, COPPER_D, { sw: 2 }));
  s.add(rect(X - 6, GY - 44, 12, 12, C.armor, { sw: 2 }), circle(X, GY - 38, 2.6, C.eye));
});
clip('egate_open', 1, 1, false, (s) => {
  s.add(rect(X - 25, GY - 80, 51, 78, C.lime, { op: 0.08 }));
  s.add(s.glow(X, GY - 20, 30, C.lime, 0.35, 16));
  gateFrame(s, C.lime);
  // Song kéo lên: chỉ thấy mũi song dưới xà.
  for (let j = 0; j < 5; j++) {
    const x = X - 22 + j * 10.5;
    s.add(rect(x, GY - 80, 6, 12, COPPER, { sw: 2.2 }), poly([[x - 1, GY - 68], [x + 3, GY - 62], [x + 7, GY - 68]], COPPER_D, { sw: 1.6 }));
  }
  // Vạch dẫn lối lime trên nền.
  for (const y of [GY - 4, GY - 16]) s.add(poly([[X - 6, y], [X, y - 6], [X + 6, y]], 'none', { sw: 2.5, stroke: C.lime }));
});

// ------------------------------------------------------------------ Hình nhân hologram (CANH-04)
/** Hình nhân hologram theo hướng: 'down' (nhìn thẳng, có mắt + lõi), 'up' (quay lưng: lưng phẳng, ống xả), 'right' (nghiêng, tay chân đảo trước–sau). Trái = lật 'right'. */
function dummyFrame(s, i, dir) {
  const bob = [0, -2, 0, -2][i];
  const step = [-1, 0, 1, 0][i];
  s.add(ellipse(X, GY, 16, 5, C.cyan, { op: 0.25 }), ellipse(X, GY, 16, 5, 'none', { sw: 1.5, stroke: C.cyan, op: 0.8 }));
  s.add(poly([[X - 14, GY], [X + 14, GY], [X + 20, GY - 70], [X - 20, GY - 70]], C.cyan, { sw: 0, op: 0.08 }));
  const ink = (d, w) => path(d, 'none', { sw: w + 2.5, stroke: C.ink, op: 0.6 });
  const holo = (d, w, col = C.cyan) => path(d, 'none', { sw: w, stroke: col });
  const y0 = GY + bob;
  const side = dir === 'right';
  const hw = side ? 8 : 14; // nửa bề rộng vai
  const legs = side
    ? `M${X} ${y0 - 34} L${X + step * 9} ${y0 - 4} M${X} ${y0 - 34} L${X - step * 9} ${y0 - 4}`
    : `M${X - 6} ${y0 - 34} L${X - 8 + step * 4} ${y0 - 4} M${X + 6} ${y0 - 34} L${X + 8 - step * 4} ${y0 - 4}`;
  s.add(ink(legs, 4), holo(legs, 4));
  const torso = [[X - hw, y0 - 62], [X + hw, y0 - 62], [X + hw - 4, y0 - 34], [X - hw + 4, y0 - 34]];
  s.add(poly(torso, C.cyan, { sw: 0, op: dir === 'up' ? 0.36 : 0.28 }), poly(torso, 'none', { sw: 2.5, stroke: C.cyan }));
  if (dir === 'down') {
    s.add(line(X - 12, y0 - 52, X + 12, y0 - 52, ICE_L, 1.2, { op: 0.6 }), line(X - 11, y0 - 44, X + 11, y0 - 44, ICE_L, 1.2, { op: 0.6 }));
    s.add(poly(ngon(X, y0 - 50, 4.5, 6), C.white, { sw: 0, op: 0.9 }));
  } else if (dir === 'up') {
    // Lưng: sống lưng + hai ống xả nhỏ (không có lõi/mắt → nhận ra là quay lưng).
    s.add(line(X, y0 - 60, X, y0 - 36, ICE_L, 1.6, { op: 0.7 }), line(X - 9, y0 - 54, X + 9, y0 - 54, ICE_L, 1.2, { op: 0.5 }));
    for (const dx of [-7, 7]) s.add(rect(X + dx - 2, y0 - 48, 4, 8, C.cyan, { sw: 0, op: 0.7 }));
  } else {
    s.add(line(X - 6, y0 - 52, X + 7, y0 - 52, ICE_L, 1.2, { op: 0.6 }), poly(ngon(X + 2, y0 - 46, 3.5, 6), C.white, { sw: 0, op: 0.9 }));
    s.add(rect(X - hw - 5, y0 - 56, 5, 14, C.cyan, { sw: 0, op: 0.5 })); // bình sau lưng
  }
  const arms = side
    ? `M${X} ${y0 - 60} L${X - step * 9} ${y0 - 40} M${X} ${y0 - 60} L${X + step * 9} ${y0 - 40}`
    : `M${X - 14} ${y0 - 60} L${X - 20 - step * 2} ${y0 - 40} M${X + 14} ${y0 - 60} L${X + 20 + step * 2} ${y0 - 40}`;
  s.add(ink(arms, 3.5), holo(arms, 3.5));
  const hx = side ? X + 1 : X;
  s.add(poly(ngon(hx, y0 - 72, 9, 6, -90, 8), C.cyan, { sw: 0, op: 0.3 }), poly(ngon(hx, y0 - 72, 9, 6, -90, 8), 'none', { sw: 2.5, stroke: C.cyan }));
  if (dir === 'down') s.add(rect(X - 6, y0 - 74, 12, 3, C.white));
  else if (dir === 'right') s.add(rect(X + 1, y0 - 74, 8, 3, C.white));
  else s.add(line(X - 5, y0 - 72, X + 5, y0 - 72, ICE_L, 1.4, { op: 0.6 }));
  const sy = y0 - 80 + i * 20;
  s.add(line(X - 20, sy, X + 20, sy, C.white, 1.5, { op: 0.6 }));
}
clip('dummy', 4, 6, true, (s, i) => dummyFrame(s, i, 'down'));
clip('dummy_up', 4, 6, true, (s, i) => dummyFrame(s, i, 'up'));
clip('dummy_right', 4, 6, true, (s, i) => dummyFrame(s, i, 'right'));

// ------------------------------------------------------------------ Cổng sinh quái (chung mọi vùng)
function arch(s, sealed) {
  shadow(s, 36, 8);
  // Vòm đá-thép: 7 khối đá vát + khung thép.
  const R = 34, cy = GY - 40;
  for (let k = 0; k < 7; k++) {
    const a0 = Math.PI + (k / 7) * Math.PI, a1 = Math.PI + ((k + 1) / 7) * Math.PI;
    const p = [[X + Math.cos(a0) * R, cy + Math.sin(a0) * R], [X + Math.cos(a1) * R, cy + Math.sin(a1) * R], [X + Math.cos(a1) * (R + 12), cy + Math.sin(a1) * (R + 12)], [X + Math.cos(a0) * (R + 12), cy + Math.sin(a0) * (R + 12)]];
    s.add(poly(p, k % 2 ? '#4A4F66' : '#5B6478', { sw: 2.5 }));
  }
  for (const [x, col] of [[X - R - 12, '#5B6478'], [X + R, '#3E4358']]) s.add(rect(x, cy, 12, GY - cy, col, { sw: 2.5 }));
  // Đá đỉnh vòm: ấn tím (đang mở) / lime (đã đóng).
  s.add(poly(ngon(X, cy - R - 6, 8, 6), sealed ? C.lime : VOID, { sw: 2.5 }), poly(ngon(X, cy - R - 6, 3.5, 6), sealed ? '#E8FFD0' : '#E8D0FF', { sw: 0 }));
  // Đèn hai chân vòm.
  for (const x of [X - R - 6, X + R + 6]) s.add(rect(x - 3, GY - 30, 6, 10, sealed ? C.lime : C.eye, { sw: 1.8 }));
  return { R, cy };
}
clip('spawner', 4, 10, true, (s, i) => {
  const R = 34, cy = GY - 40;
  // Lõi xoáy (vẽ trước khung vòm).
  s.add(s.glow(X, cy + 6, 44, VOID, 0.55));
  s.add(path(`M${X - R} ${GY} L${X - R} ${cy} A${R} ${R} 0 0 1 ${X + R} ${cy} L${X + R} ${GY} Z`, '#1A0F2E', { sw: 0 }));
  for (let k = 0; k < 3; k++) {
    const rr = 26 - k * 8;
    const a = i * 22 + k * 40;
    const d = `M${X + rr * Math.cos((a * Math.PI) / 180)} ${cy + 8 + rr * 0.9 * Math.sin((a * Math.PI) / 180)} A${rr} ${rr * 0.9} 0 1 1 ${X + rr * Math.cos(((a + 250) * Math.PI) / 180)} ${cy + 8 + rr * 0.9 * Math.sin(((a + 250) * Math.PI) / 180)}`;
    s.add(path(d, 'none', { sw: 4 - k, stroke: k === 1 ? VOID_L : VOID }));
  }
  s.add(circle(X, cy + 8, 6, VOID_L, { sw: 2 }), circle(X, cy + 8, 2.5, C.white));
  // Mắt đỏ lấp ló trong xoáy (quái sắp ra).
  if (i % 2 === 0) s.add(rect(X - 12, cy + 22, 5, 2.5, C.eye), rect(X + 7, cy + 22, 5, 2.5, C.eye));
  arch(s, false);
  // Hạt tím bay lên.
  for (const [dx, base] of [[-20, 0], [14, 1], [2, 2]]) {
    const y = GY - 10 - ((i + base) % 4) * 14;
    s.add(poly(ngon(X + dx, y, 2.6, 4), VOID_L, { sw: 0, op: 0.85 }));
  }
});
clip('spawner_off', 1, 1, false, (s) => {
  const R = 34, cy = GY - 40;
  s.add(path(`M${X - R} ${GY} L${X - R} ${cy} A${R} ${R} 0 0 1 ${X + R} ${cy} L${X + R} ${GY} Z`, '#2A2F45', { sw: 0 }));
  // Song chắn + ấn niêm phong lime.
  for (const x of [X - 22, X - 8, X + 6, X + 20]) s.add(rect(x - 2, cy - 18, 4, GY - cy + 16, C.steelL, { sw: 1.6 }));
  arch(s, true);
  s.add(s.glow(X, cy + 8, 18, C.lime, 0.5), poly(ngon(X, cy + 8, 10, 6), C.armor, { sw: 2.5 }), poly(star(X, cy + 8, 7, 2.6, 4), C.lime, { sw: 1.2 }));
  void mix;
});

// ------------------------------------------------------------------ ghi file
cleanDir(`sprites/${ATLAS}`);
let n = 0;
for (const [name, list] of Object.entries(frames)) list.forEach((svg, i) => { writeArt(`sprites/${ATLAS}/${name}_side/${nn(i)}.svg`, svg); n++; });
writeArt(`spec/${ATLAS}.json`, JSON.stringify({ atlas: ATLAS, bundle: 'core', clips }, null, 2) + '\n');
console.log(`✓ ${ATLAS}: ${Object.keys(clips).length} clip, ${n} khung SVG`);
