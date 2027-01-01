// Vẽ lại 35 clip hiệu ứng chiêu theo vũ khí bị máy đo cờ trùng (Docs/design/SKILL-VISUAL-AUDIT.md v1.00 §3–§5, Dom K-251229-391).
// Dom (DES-1), K-251229-398. Luật: HỌ HÌNH theo hệ (hình dạng + bảng màu) × CÁCH BAY theo vũ khí, khớp 24 icon của Heather (K-395):
//   K-Búa = đập xuống + sóng tròn lan · K-Gậy2 = hai vòng quỹ đạo lồng nhau · K-Súng = chuỗi chấm thẳng
//   K-Nỏ = 3 mũi ngắn song song · K-Pháo = vòng nạp → tia dày.
//   H-Kim lục giác thép · H-Thổ khối vuông nứt · H-Lửa lửa cong · H-Băng tinh thể 6 cánh / mảnh thẳng · H-Sét zigzag + chấm nối mạch
//   H-Thực vật lá, dây cong, vòng ngắm · H-Gió xoáy, vệt cong mảnh, lông vũ.
// Dạng 2 (DQ-391-3): clip riêng `<id>_v1`, cùng số khung / fps với dạng 1, đảo bố cục động tác như icon dạng 2.
// Clip vũ khí có sẵn: chỉ thay hàm vẽ, giữ tên / số khung / fps. Dạng 2 có đạn trúng: `<id>_v1_hit` dùng lại hàm trúng của dạng 1.
// Hình học như lô 1–2: vùng / sóng / đòn rơi quanh (64,64) r 54; đạn ở y 64 bay sang phải; trụ tường chân (64,112); khiên 360° tâm (64,64).
import { C, bolt, circle, ellipse, g, line, ngon, path, poly, polyline, rect, star, Svg } from './lib.mjs';
import { PAL } from './skill_vfx_lot1.mjs';

const CX = 64, CY = 64, GY = 112, ZR = 54;
const rad = (d) => (d * Math.PI) / 180;
const f1 = (n) => Number(n).toFixed(1);
const [L0, L1, L2, L3] = PAL.lua;
const [B0, B1, B2, B3] = PAL.bang;
const [S0, S1, S2, S3] = PAL.set;
const [K0, K1, K2, K3] = PAL.kim;
const [T0, T1, T2, T3] = PAL.tho;
const [V0, V1, V2, V3] = PAL.thucvat;
const [G0, G1, G2, G3] = PAL.gio;
const GOLD = '#FFD23F', CYAN = '#2DE2FF', WOOD = C.wood, STEEL = C.steelL;
const fade = (i, n, from = 0.6) => { const u = (i + 1) / n; return u > from ? Math.max(0.15, 1 - ((u - from) / (1 - from)) * 0.85) : 1; };

// ======================================================================= dấu chung
const inked = (s, pp, col, sw, op = 1) => s.add(polyline(pp, C.ink, sw + 3, { op: op * 0.7 }), polyline(pp, col, sw, { op }));
const ringAt = (s, x, y, rx, ry, col, sw, op = 1, dash) => s.add(ellipse(x, y, rx, ry, 'none', { sw: sw + 3, stroke: C.ink, op: op * 0.5 }), ellipse(x, y, rx, ry, 'none', { sw, stroke: col, op, dash }));
const flash = (s, x, y, r, col) => s.add(s.glow(x, y, r * 1.6, col, 0.8), poly(star(x, y, r, r * 0.22, 4, -90), C.white, { sw: 1.5 }));
const shadow = (s, rx = 10, op = 0.22) => s.add(ellipse(64, GY, rx, rx * 0.28, '#000', { op }));
const spiral = (cx, cy, r0, r1, a0, turns, n = 18, squash = 1) => {
  const pp = [];
  for (let m = 0; m <= n; m++) { const t = m / n, a = a0 + t * turns * Math.PI * 2, r = r0 + (r1 - r0) * t; pp.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * squash]); }
  return pp;
};
/** Hai vòng quỹ đạo lồng nhau (dấu Gậy 2 tay), xoay theo khung. */
const orbits = (s, x, y, r, P, i, op = 1, tilt = 0.36) => {
  for (const [k, rot] of [[0, 25 + i * 18], [1, -35 - i * 18]]) {
    const rr = r * (k ? 0.78 : 1);
    s.add(g(`rotate(${f1(rot)} ${f1(x)} ${f1(y)})`,
      ellipse(x, y, rr, rr * tilt, 'none', { sw: 5, stroke: C.ink, op: op * 0.5 }),
      ellipse(x, y, rr, rr * tilt, 'none', { sw: 2.2, stroke: k ? P[0] : P[1], op }),
      circle(x + rr, y, 2.6, k ? P[1] : C.white, { sw: 1, op })));
  }
};
/** Chấm đạn tròn có lõi sáng (dấu Súng). */
const dot = (s, x, y, r, col, core = C.white, op = 1) => s.add(circle(x, y, r, col, { sw: 2, op }), circle(x - r * 0.3, y - r * 0.3, r * 0.38, core, { op }));
/** Chuỗi chấm thẳng từ x0 tới x1 ở y, cỡ nhỏ dần ra sau, chạy theo khung i. */
const dotChain = (s, x0, x1, y, n, r, col, core, i, op = 1) => {
  for (let k = 0; k < n; k++) { const t = (k + (i % 2) * 0.5) / n; const x = x1 - (x1 - x0) * t; dot(s, x, y, r * (1 - t * 0.45), col, core, op * (1 - t * 0.35)); }
};
/** Lá (H-Thực vật) tâm (x,y), dài L, xoay a độ. */
const leaf = (x, y, L, a, fill = V1, op = 1) => g(`rotate(${f1(a)} ${f1(x)} ${f1(y)})`,
  path(`M${f1(x - L)} ${f1(y)} Q${f1(x)} ${f1(y - L * 0.7)} ${f1(x + L)} ${f1(y)} Q${f1(x)} ${f1(y + L * 0.7)} ${f1(x - L)} ${f1(y)}Z`, fill, { sw: 1.8, op }),
  line(x - L * 0.8, y, x + L * 0.8, y, V3, 1.2, { op }));
/** Vòng ngắm chữ thập (H-Thực vật / Nỏ). */
const reticle = (s, x, y, r, col, op = 1) => {
  ringAt(s, x, y, r, r, col, 2, op);
  for (let k = 0; k < 4; k++) { const a = rad(k * 90); s.add(line(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3, col, 2, { op })); }
};
/** Mũi nỏ ngắn: mũi ở (x,y), góc a (rad), dài L; đầu 'leaf' | 'wind' | 'pod'. */
const shortBolt = (s, x, y, a, L, head, op = 1) => {
  const ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
  const bx = x - ux * L, by = y - uy * L;
  s.add(line(bx, by, x - ux * 6, y - uy * 6, C.ink, 5.5, { op }), line(bx, by, x - ux * 6, y - uy * 6, WOOD, 3, { op }));
  const fin = head === 'wind' ? G2 : V2;
  for (const sg of [1, -1]) s.add(poly([[bx, by], [bx + ux * 7, by + uy * 7], [bx - ux * 2 + nx * 5 * sg, by - uy * 2 + ny * 5 * sg]], fin, { sw: 1.4, op }));
  if (head === 'leaf') s.add(leaf(x - ux * 5, y - uy * 5, 7, (a * 180) / Math.PI, V1, op));
  else if (head === 'wind') s.add(poly([[x, y], [x - ux * 10 + nx * 5, y - uy * 10 + ny * 5], [x - ux * 7, y - uy * 7], [x - ux * 10 - nx * 5, y - uy * 10 - ny * 5]], G1, { sw: 2, op }));
  else s.add(circle(x - ux * 5, y - uy * 5, 5.5, V2, { sw: 2, op }), circle(x - ux * 6, y - uy * 6.5, 2, V0, { op }));
};
const hexP = (x, y, r, a0 = 0, ry = r) => ngon(x, y, r, 6, a0, ry);
/** Đầu búa nhỏ một khối (dấu Búa). */
const hammerHead = (x, y, w, h, P, rot = 0, op = 1) => g(`rotate(${f1(rot)} ${f1(x)} ${f1(y)})`,
  rect(x - 2.5, y + h / 2, 5, h * 1.2, WOOD, { sw: 1.8 }),
  poly([[x - w / 2 + 3, y - h / 2], [x + w / 2 - 3, y - h / 2], [x + w / 2, y - h / 2 + 3], [x + w / 2, y + h / 2 - 3], [x + w / 2 - 3, y + h / 2], [x - w / 2 + 3, y + h / 2], [x - w / 2, y + h / 2 - 3], [x - w / 2, y - h / 2 + 3]], P[2], { sw: 2.6, op }),
  rect(x - w / 2 + 2, y - h / 2 + 2, w - 4, h * 0.3, P[1], { sw: 0, op }));
/** Khối đá vuông (H-Thổ) chân (x,y) rộng w cao h, nứt. */
const block = (s, x, y, w, h, op = 1, crackIt = true) => {
  s.add(poly([[x - w / 2, y], [x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y]], T2, { sw: 2.6, op }));
  s.add(poly([[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2 - 3, y - h + 5], [x - w / 2 + 3, y - h + 5]], T1, { sw: 0, op }));
  s.add(rect(x + w / 2 - 5, y - h + 5, 4, h - 5, T3, { sw: 0, op: 0.5 * op }));
  if (crackIt) s.add(polyline([[x - w * 0.2, y - h + 6], [x + w * 0.05, y - h * 0.5], [x - w * 0.1, y - 3]], T3, 1.6, { op }));
};
/** Sóng nện tròn (dấu Búa) phẳng nhìn nghiêng ở chân. */
const slamWave = (s, x, y, r, col, op = 1) => { ringAt(s, x, y, r, r * 0.3, col, 3, op); ringAt(s, x, y, r * 0.66, r * 0.2, col, 1.8, op * 0.7); };
/** Ngọn lửa cong (H-Lửa) gốc (x,y) cao h, nghiêng a độ. */
const flame = (x, y, h, a = 0, op = 1) => g(`rotate(${f1(a)} ${f1(x)} ${f1(y)})`,
  path(`M${f1(x - h * 0.4)} ${f1(y)} Q${f1(x - h * 0.5)} ${f1(y - h * 0.6)} ${f1(x)} ${f1(y - h)} Q${f1(x + h * 0.5)} ${f1(y - h * 0.6)} ${f1(x + h * 0.4)} ${f1(y)} Q${f1(x)} ${f1(y + h * 0.25)} ${f1(x - h * 0.4)} ${f1(y)}Z`, L2, { sw: 2.2, op }),
  path(`M${f1(x - h * 0.2)} ${f1(y - 1)} Q${f1(x - h * 0.2)} ${f1(y - h * 0.45)} ${f1(x)} ${f1(y - h * 0.7)} Q${f1(x + h * 0.2)} ${f1(y - h * 0.45)} ${f1(x + h * 0.2)} ${f1(y - 1)}Z`, L1, { sw: 0, op }));
/** Tinh thể băng (H-Băng) 6 cánh nhọn. */
const crystal = (s, x, y, r, rot = 0, op = 1) => {
  for (let k = 0; k < 6; k++) {
    const a = rad(k * 60 + rot), ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    s.add(poly([[x + nx * r * 0.16, y + ny * r * 0.16], [x + ux * r, y + uy * r], [x - nx * r * 0.16, y - ny * r * 0.16]], k % 2 ? B1 : B2, { sw: 1.6, op }));
  }
  s.add(circle(x, y, r * 0.22, C.white, { op }));
};
/** Mảnh băng thẳng dài (H-Băng) từ (x1,y1) tới mũi (x2,y2), rộng w. */
const iceSpear = (s, x1, y1, x2, y2, w, op = 1) => {
  const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, nx = -uy, ny = ux;
  s.add(poly([[x1, y1], [x1 + ux * L * 0.7 + nx * w, y1 + uy * L * 0.7 + ny * w], [x2, y2], [x1 + ux * L * 0.7 - nx * w, y1 + uy * L * 0.7 - ny * w]], B1, { sw: 2.4, op }));
  s.add(poly([[x1, y1], [x1 + ux * L * 0.7 + nx * w, y1 + uy * L * 0.7 + ny * w], [x2, y2]], B0, { sw: 0, op: 0.8 * op }));
};
const zap = (s, x1, y1, x2, y2, seg, amp, w, seed, op = 1, col = S1) => { const b = bolt(x1, y1, x2, y2, seg, amp, seed); s.add(polyline(b, C.ink, w + 3.5, { op }), polyline(b, col, w, { op }), polyline(b, C.white, Math.max(1, w * 0.35), { op })); };
const node = (s, x, y, r, op = 1) => s.add(circle(x, y, r, S3, { sw: 2, op }), circle(x, y, r * 0.55, S1, { op }), circle(x - r * 0.2, y - r * 0.2, r * 0.25, C.white, { op }));
const stunStars = (s, x, y, rx, i, op = 1, n = 3) => {
  for (let k = 0; k < n; k++) { const a = rad(k * (360 / n) + i * 40); s.add(poly(star(x + Math.cos(a) * rx, y + Math.sin(a) * rx * 0.35, 5, 2, 4, -90 + i * 15), GOLD, { sw: 1.4, op })); }
};
const plus = (s, x, y, r, col, op = 1) => s.add(poly([[x - r * 0.3, y - r], [x + r * 0.3, y - r], [x + r * 0.3, y - r * 0.3], [x + r, y - r * 0.3], [x + r, y + r * 0.3], [x + r * 0.3, y + r * 0.3], [x + r * 0.3, y + r], [x - r * 0.3, y + r], [x - r * 0.3, y + r * 0.3], [x - r, y + r * 0.3], [x - r, y - r * 0.3], [x - r * 0.3, y - r * 0.3]], col, { sw: 1.4, op }));
/** Vòng nạp năng lượng (dấu Pháo) ở (x,y). */
const chargeRing = (s, x, y, r, col, i, op = 1) => {
  ringAt(s, x, y, r * 0.45, r, col, 2.6, op);
  for (let k = 0; k < 6; k++) { const a = rad(k * 60 + i * 30); s.add(circle(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r, 1.8, C.white, { op })); }
};
/** Tia dày (Pháo) từ x0 tới x1 ở y, dày w. */
const beam = (s, x0, x1, y, w, col, core, op = 1) => {
  s.add(s.glow((x0 + x1) / 2, y, (x1 - x0) / 2 + 8, col, 0.4 * op, w * 1.6));
  s.add(rect(x0, y - w / 2, x1 - x0, w, col, { sw: 2.6, op, rx: w / 2 }));
  s.add(rect(x0 + 2, y - w * 0.18, x1 - x0 - 4, w * 0.36, core, { sw: 0, op, rx: w * 0.18 }));
};
const blastRing = (s, r, P, op, rays, kind) => {
  s.add(s.glow(CX, CY, r + 12, P[2], 0.5 * op));
  ringAt(s, CX, CY, r, r, P[1], 3, op);
  for (let k = 0; k < rays; k++) {
    const a = rad(k * (360 / rays) + 12), x = CX + Math.cos(a) * r * 0.9, y = CY + Math.sin(a) * r * 0.9;
    if (kind === 'dot') dot(s, x, y, 3, P[1], P[0], op);
    else if (kind === 'feather') s.add(leaf(x, y, 5, (a * 180) / Math.PI, P[1], op));
  }
};

// ======================================================================= XẠ THỦ · THỰC VẬT
// Đạn Xuyên Lá (thucvat_10_gun, 4): chuỗi hạt tròn bay THẲNG ngang xuyên chiếc lá to bên phải (khớp icon K-395).
function tvGunPierce(i) {
  const s = new Svg(128); shadow(s, 8);
  s.add(s.glow(92, CY, 22, V1, 0.3));
  dotChain(s, 26, 90, CY, 5, 5.2, V1, V0, i);
  s.add(leaf(104, CY - 2 + (i % 2), 13, -70 + i * 6, V2));
  s.add(line(80, CY, 118, CY, C.white, 1.6, { op: 0.8 }));
  return s.toString();
}
// Đạn Lá Nổ (thucvat_10_gun_v1, 4): hai hạt bay CHÉO LÊN, đầu đạn nổ thành chùm 5 lá xoay (xuyên ↔ nổ).
function tvGunBurst(i) {
  const s = new Svg(128); shadow(s, 8);
  for (const [k, dy] of [[0, 8], [1, 22]]) { const x = 58 + k * 14, y = CY + dy - k * 4; s.add(line(x - 26, y + 14, x, y, V2, 2, { op: 0.6 })); dot(s, x, y, 4.5, V1, V0); }
  const bx = 92, by = CY - 14, r = 8 + (i % 4) * 2.5;
  s.add(s.glow(bx, by, r + 10, V1, 0.45));
  for (let k = 0; k < 5; k++) { const a = k * 72 + i * 20; s.add(leaf(bx + Math.cos(rad(a)) * r, by + Math.sin(rad(a)) * r, 6.5, a, k % 2 ? V1 : V0)); }
  s.add(circle(bx, by, 3.5, C.white));
  return s.toString();
}
// Nỏ Xuyên Lá (thucvat_10_crossbow, 4): 3 mũi nỏ ngắn SONG SONG đầu lá, vòng ngắm chữ thập phía trước.
function tvXbPierce(i) {
  const s = new Svg(128); shadow(s, 10);
  reticle(s, 106, CY, 11, V1, 0.8);
  for (const [k, dy] of [[0, -12], [1, 0], [2, 12]]) shortBolt(s, 94 + ((i + k) % 2) * 3, CY + dy, 0, 32, 'leaf');
  for (let k = 0; k < 3; k++) s.add(line(30 - (i % 2) * 4, CY - 12 + k * 12, 52, CY - 12 + k * 12, C.white, 1.2, { op: 0.5 }));
  return s.toString();
}
// Nỏ Lá Nổ (thucvat_10_crossbow_v1, 4): 3 mũi DỒN vào tâm vòng ngắm lớn, nổ chùm lá (song song ↔ dồn).
function tvXbBurst(i) {
  const s = new Svg(128); shadow(s, 10);
  const tx = 98, ty = CY;
  reticle(s, tx, ty, 16, V1, 0.9);
  for (const a of [-26, 0, 26]) { const d = 18 - (i % 2) * 2; shortBolt(s, tx - Math.cos(rad(a)) * d, ty - Math.sin(rad(a)) * d, rad(a), 28, 'leaf'); }
  for (let k = 0; k < 6; k++) { const a = k * 60 + i * 15, r = 8 + (i % 2) * 3; s.add(leaf(tx + Math.cos(rad(a)) * r, ty + Math.sin(rad(a)) * r, 4.5, a, V0, 0.9)); }
  return s.toString();
}
// Tia Pháo Xuyên (thucvat_10_beam_cannon, 4): vòng nạp lá ở nòng, TIA DÀY xanh lá có gân lá chạy dọc (Gió là quả cầu → khác hình).
function tvBeamPierce(i) {
  const s = new Svg(128); shadow(s, 12);
  chargeRing(s, 26, CY, 18, V1, i);
  beam(s, 28, 116, CY, 14 + (i % 2) * 2, V2, V0);
  for (let k = 0; k < 4; k++) { const x = 40 + k * 20 + (i % 2) * 10; s.add(polyline([[x, CY], [x + 6, CY - 5]], V3, 1.4), polyline([[x, CY], [x + 6, CY + 5]], V3, 1.4)); }
  for (let k = 0; k < 3; k++) { const a = i * 40 + k * 120; s.add(leaf(26 + Math.cos(rad(a)) * 9, CY + Math.sin(rad(a)) * 18, 4, a, V1)); }
  return s.toString();
}
// Pháo Lá Nặng (thucvat_10_beam_cannon_v1, 4): MỘT quả hạt khổng lồ bay chậm sau HAI vòng nạp nối nhau như ray (tia ↔ khối).
function tvBeamHeavy(i) {
  const s = new Svg(128); shadow(s, 14);
  for (const x of [30, 50]) chargeRing(s, x + (i % 2) * 2, CY, 16, V1, i + x, 0.85);
  s.add(s.glow(86, CY, 30, V1, 0.45));
  s.add(circle(86, CY, 17, V2, { sw: 3 }), circle(87, CY - 1, 11, V1));
  for (let k = 0; k < 4; k++) { const a = k * 90 + i * 22; s.add(leaf(86 + Math.cos(rad(a)) * 20, CY + Math.sin(rad(a)) * 20, 6, a + 90, V1)); }
  s.add(circle(89, CY - 4, 4, V0));
  return s.toString();
}
// Lưới Dây Trói (thucvat_20_gun_v1, vùng 8): vòng đất dẹt, dây leo mọc lên cuộn thành 2 vòng trói, chuỗi chấm hạt quanh vành.
function tvGunCoil(i) {
  const s = new Svg(128);
  const u = Math.min(1, (i + 1) / 5), r = ZR * u;
  s.add(ellipse(CX, CY + 6, r, r * 0.55, V3, { op: 0.3 }));
  ringAt(s, CX, CY + 6, r, r * 0.55, V2, 2, 0.8, '4 4');
  for (const [k, f] of [[0, 0.7], [1, 0.42]]) inked(s, spiral(CX, CY, r * f * 0.6, r * f, i * 0.4 + k * 2, 0.9, 20, 0.6), k ? V1 : V2, 3);
  for (let k = 0; k < 10; k++) { const a = rad(k * 36 + i * 8); dot(s, CX + Math.cos(a) * r * 0.92, CY + 6 + Math.sin(a) * r * 0.5, 2.6, V1, V0); }
  s.add(leaf(CX, CY - 4, 6 * u + 2, -30 + i * 10, V1));
  return s.toString();
}
// Bẫy Nỏ Gai (thucvat_20_crossbow_v1, vùng 8): 3 mũi nỏ cắm thành tam giác giữa, vòng gai nhọn mọc quanh vành.
function tvXbThorns(i) {
  const s = new Svg(128);
  const u = Math.min(1, (i + 1) / 5), r = ZR * u;
  s.add(circle(CX, CY, r, V3, { op: 0.22 }));
  for (let k = 0; k < 12; k++) { const a = rad(k * 30 + 15), x = CX + Math.cos(a) * r * 0.88, y = CY + Math.sin(a) * r * 0.88, h = 10 * u; const ux = Math.cos(a), uy = Math.sin(a); s.add(poly([[x - uy * 4, y + ux * 4], [x + ux * h, y + uy * h], [x + uy * 4, y - ux * 4]], k % 2 ? V2 : V1, { sw: 1.8 })); }
  for (const a of [-90, 30, 150]) shortBolt(s, CX + Math.cos(rad(a)) * 6, CY + Math.sin(rad(a)) * 6, rad(a + 180), 18 * u + 4, 'leaf');
  reticle(s, CX, CY, 8, V0, 0.8);
  return s.toString();
}
// Lưới Choáng (thucvat_20_beam_cannon_v1, vùng 8): 3 tia dày cắt nhau hình sao 6 nhánh, vòng nạp ở mỗi đầu, sao choáng.
function tvBeamStar(i) {
  const s = new Svg(128);
  const u = Math.min(1, (i + 1) / 5), r = ZR * u * 0.92;
  s.add(circle(CX, CY, r, V3, { op: 0.18 }));
  for (let k = 0; k < 3; k++) {
    const a = rad(k * 60 + 90 + i * 4), dx = Math.cos(a) * r, dy = Math.sin(a) * r;
    s.add(line(CX - dx, CY - dy, CX + dx, CY + dy, C.ink, 9), line(CX - dx, CY - dy, CX + dx, CY + dy, V2, 6), line(CX - dx, CY - dy, CX + dx, CY + dy, V0, 2));
    for (const sg of [1, -1]) s.add(circle(CX + dx * sg, CY + dy * sg, 4.5, 'none', { sw: 2.2, stroke: V1 }));
  }
  if (i >= 2) stunStars(s, CX, CY - 6, 14, i);
  return s.toString();
}
// Đạn Nổ (thucvat_40_gun, 4): chuỗi 3 quả hạt nổ tròn bay thẳng, quả đầu tóe tia (Nỏ = mũi dài → khác hình).
function tvGunPods(i) {
  const s = new Svg(128); shadow(s, 9);
  for (let k = 0; k < 3; k++) {
    const x = 100 - k * 22 - (i % 2) * 3, r = 7 - k * 1.4;
    s.add(circle(x, CY, r, V2, { sw: 2.2 }), circle(x - r * 0.3, CY - r * 0.3, r * 0.4, V0));
    s.add(leaf(x - r * 0.2, CY - r - 2, 3.5, -20, V1));
  }
  for (let k = 0; k < 6; k++) { const a = rad(k * 60 + i * 20); s.add(line(108 + Math.cos(a) * 4, CY + Math.sin(a) * 4, 108 + Math.cos(a) * (9 + (i % 2) * 3), CY + Math.sin(a) * (9 + (i % 2) * 3), GOLD, 1.8)); }
  s.add(line(18, CY, 50, CY, C.white, 1.2, { op: 0.5 }));
  return s.toString();
}
// Hạt Nổ Nỏ (thucvat_40_crossbow, 4): 3 mũi nỏ song song đầu quả nổ, cột chung bằng một dây leo cong.
function tvXbPods(i) {
  const s = new Svg(128); shadow(s, 10);
  for (const [k, dy] of [[0, -11], [1, 0], [2, 11]]) shortBolt(s, 102 - k * 4 + (i % 2) * 2, CY + dy, 0, 34, 'pod');
  inked(s, [[64, CY - 14], [58, CY - 4], [66, CY + 4], [60, CY + 14]], V1, 2.2);
  s.add(leaf(60, CY + 16, 4, 40 + i * 10, V1));
  return s.toString();
}

// ======================================================================= XẠ THỦ · GIÓ
// Quạt Đạn Gió (gio_10_gun_v1, 4): 5 chấm gió nhỏ xoè quạt từ một điểm bên trái, vệt cong mảnh.
function gwGunFan(i) {
  const s = new Svg(128); shadow(s, 8);
  for (let k = 0; k < 5; k++) {
    const a = rad((k - 2) * 14), d = 40 + (i % 2) * 4 + (k % 2) * 6, x = 40 + Math.cos(a) * d, y = CY + Math.sin(a) * d;
    inked(s, [[40 + Math.cos(a) * 12, CY + Math.sin(a) * 12], [40 + Math.cos(a) * (d - 8), CY + Math.sin(a) * (d - 8) + 2]], G2, 1.4, 0.7);
    dot(s, x, y, 4, G1, C.white);
  }
  s.add(circle(40, CY, 4, G0, { sw: 1.4 }));
  return s.toString();
}
// Tia Gió Dài (gio_20_gun_v1, 4): một vệt gió mảnh dài, chấm chạy dọc vệt, xoáy nhỏ ở mũi.
function gwGunLong(i) {
  const s = new Svg(128); shadow(s, 8);
  const pp = []; for (let k = 0; k <= 20; k++) { const x = 14 + k * 4.6; pp.push([x, CY + Math.sin(k * 0.7 + i) * 3]); }
  inked(s, pp, G1, 2.6);
  for (let k = 0; k < 5; k++) dot(s, 22 + k * 18 + (i % 2) * 9, CY + Math.sin((k * 18) / 4.6 * 0.7 + i) * 3, 2.6, G0, G1);
  inked(s, spiral(108, CY, 2, 11, i * 1.3, 1.4, 16), G2, 2);
  return s.toString();
}
// Nỏ Gió Nhanh (gio_10_crossbow_v1, 4): 3 mũi nối đuôi nhau trên MỘT đường ngang + vạch tốc độ (song song ↔ nối đuôi).
function gwXbChain(i) {
  const s = new Svg(128); shadow(s, 10);
  for (let k = 0; k < 4; k++) s.add(line(10 + ((k + i) % 2) * 6, CY - 10 + k * 7, 36, CY - 10 + k * 7, G1, 1.2, { op: 0.6 }));
  for (let k = 0; k < 3; k++) shortBolt(s, 114 - k * 30 - (i % 2) * 2, CY, 0, 27, 'wind', 1 - k * 0.15);
  return s.toString();
}
// Nỏ Chẻ Ba (gio_20_crossbow_v1, 4): 3 mũi toả quạt sang phải từ một điểm, lông vũ gió ở gốc (đôi ↔ ba).
function gwXbFan3(i) {
  const s = new Svg(128); shadow(s, 10);
  for (const a of [-22, 0, 22]) { const d = 60 + (i % 2) * 4; shortBolt(s, 30 + Math.cos(rad(a)) * d, CY + Math.sin(rad(a)) * d, rad(a), 26, 'wind'); }
  s.add(leaf(26, CY, 7, 90 + i * 12, G1), leaf(26, CY, 5, i * 12, G0));
  return s.toString();
}
// Pháo Gió Nhanh (gio_10_beam_cannon_v1, 4): vòng nạp nhỏ, tia mảnh nhanh có dải gió xoắn quấn quanh (cầu ↔ tia).
function gwBeamHelix(i) {
  const s = new Svg(128); shadow(s, 10);
  chargeRing(s, 24, CY, 12, G2, i);
  beam(s, 26, 114, CY, 7, G2, C.white);
  for (const ph of [0, Math.PI]) { const pp = []; for (let k = 0; k <= 24; k++) { const x = 28 + k * 3.6; pp.push([x, CY + Math.sin(k * 0.8 + ph + i * 1.2) * 9]); } inked(s, pp, ph ? G0 : G1, 1.8); }
  return s.toString();
}
// Pháo Gió Nổ (gio_20_beam_cannon_v1, 4): vòng nạp → tia dày ngắn, đầu tia bung xoáy ốc lớn.
function gwBeamVortex(i) {
  const s = new Svg(128); shadow(s, 12);
  chargeRing(s, 22, CY, 16, G2, i);
  beam(s, 24, 80, CY, 12, G2, G0);
  s.add(s.glow(96, CY, 26, G1, 0.4));
  for (let k = 0; k < 3; k++) inked(s, spiral(96, CY, 3, 20, i * 0.9 + k * 2.1, 0.8, 14), k % 2 ? G0 : G1, 2.2);
  return s.toString();
}
// Lốc Nhỏ (gio_30_gun, vùng 8): nhìn từ trên, 3 cánh xoáy làm bằng CHUỖI CHẤM gió quay quanh tâm (không phải phễu lốc của chiêu gốc).
function gwGunSwirl(i) {
  const s = new Svg(128);
  const u = Math.min(1, (i + 1) / 5), r = ZR * u;
  s.add(circle(CX, CY, r, G3, { op: 0.16 }));
  ringAt(s, CX, CY, r, r, G1, 1.6, 0.7, '3 5');
  for (let arm = 0; arm < 3; arm++) {
    const pp = spiral(CX, CY, 4, r * 0.9, rad(arm * 120) + i * 0.5, 0.55, 7);
    for (const [k, [x, y]] of pp.entries()) if (k) dot(s, x, y, 1.6 + k * 0.45, k % 2 ? G1 : G2, C.white);
  }
  return s.toString();
}
// Mưa Đạn (gio_40_gun, đòn rơi 7): khung 0–2 cột chấm gió rơi thẳng; khung 3+ vòng chấm toả tròn trên đất.
function gwGunRain(i) {
  const s = new Svg(128);
  if (i <= 2) {
    ringAt(s, CX, CY + 20, 30, 9, G1, 1.6, 0.6, '4 4');
    for (let c = 0; c < 4; c++) for (let k = 0; k < 3; k++) dot(s, CX - 24 + c * 16, CY - 50 + i * 22 + k * 11 - (c % 2) * 6, 3.2 - k * 0.6, G1, C.white);
  } else {
    const u = (i - 2) / 4, op = fade(i - 3, 4, 0.4);
    blastRing(s, ZR * (0.4 + 0.6 * u), PAL.gio, op, 12, 'dot');
    for (let k = 0; k < 6; k++) { const a = rad(k * 60 + i * 12); dot(s, CX + Math.cos(a) * 18 * u, CY + Math.sin(a) * 18 * u, 2.4, G0, G1, op); }
  }
  return s.toString();
}
// Mưa Tên Nỏ (gio_40_crossbow, đòn rơi 7): khung 0–2 chùm 3 mũi song song rơi chéo; khung 3+ mũi cắm đất, vòng lông vũ gió.
function gwXbRain(i) {
  const s = new Svg(128);
  if (i <= 2) {
    for (const dx of [-12, 0, 12]) shortBolt(s, CX + dx + 6 - (2 - i) * 10, CY - 34 + i * 22, rad(70), 30, 'wind');
  } else {
    const u = (i - 2) / 4, op = fade(i - 3, 4, 0.4), r = ZR * (0.4 + 0.6 * u);
    blastRing(s, r, PAL.gio, op, 8, 'feather');
    for (const dx of [-12, 0, 12]) { s.add(line(CX + dx - 4, CY - 14, CX + dx, CY, C.ink, 5.5, { op }), line(CX + dx - 4, CY - 14, CX + dx, CY, WOOD, 3, { op })); s.add(poly([[CX + dx - 4, CY - 14], [CX + dx - 9, CY - 20], [CX + dx + 1, CY - 18]], G2, { sw: 1.4, op })); }
  }
  return s.toString();
}

// ======================================================================= HỘ VỆ · BÚA
// Giáp Búa Nhanh (kim_10_hammer_v1, khiên lặp 6): một vòm LỤC GIÁC thép bao quanh, 3 sóng nện tròn đập nhanh dưới chân (tấm xoay ↔ vòm + nhịp).
function hkShieldFast(i) {
  const s = new Svg(128);
  s.add(s.glow(CX, CY, 46, CYAN, 0.16));
  const hp = hexP(CX, CY - 2, 40, 0, 38);
  s.add(poly(hp, K2, { sw: 0, op: 0.16 }), poly(hp, 'none', { sw: 6, stroke: C.ink, op: 0.5 }), poly(hp, 'none', { sw: 2.6, stroke: K1 }));
  for (const p of hp) s.add(poly(hexP(p[0], p[1], 5, 0), K2, { sw: 1.6 }));
  for (let k = 0; k < 3; k++) { const t = ((i + k * 2) % 6) / 6; slamWave(s, CX, CY + 32, 12 + t * 34, CYAN, 1 - t * 0.8); }
  if (i % 2 === 0) s.add(poly(star(CX + 28, CY - 26, 4, 1.4, 4), C.white, { sw: 1 }));
  return s.toString();
}
// Giáp Đá Hồi (tho_10_hammer_v1, khiên lặp 6): KHUNG VUÔNG 4 khối đá ở 4 góc (nhìn nghiêng), dấu + kem bay lên (hồi máu đội).
function htShieldHeal(i) {
  const s = new Svg(128);
  s.add(poly([[CX - 44, CY + 28], [CX + 44, CY + 28], [CX + 34, CY + 8], [CX - 34, CY + 8]], T3, { sw: 2, op: 0.25 }));
  s.add(poly([[CX - 44, CY + 28], [CX + 44, CY + 28], [CX + 34, CY + 8], [CX - 34, CY + 8]], 'none', { sw: 2, stroke: T1, op: 0.7 }));
  for (const [x, y, h] of [[CX - 32, CY + 10, 24], [CX + 32, CY + 10, 24], [CX - 42, CY + 30, 32], [CX + 42, CY + 30, 32]]) block(s, x, y, 16, h + ((i % 2) ? 1 : 0));
  for (let k = 0; k < 4; k++) { const x = CX - 18 + k * 12, y = CY + 14 - ((i * 8 + k * 14) % 44); plus(s, x, y, 4, k % 2 ? T0 : C.white, 0.9); }
  return s.toString();
}
// Búa Lao Xa (kim_20_hammer_v1, lao 6): vệt lao DÀI bằng 3 lục giác thép tàn ảnh mờ dần, búa nhỏ ở mũi, vòng nện nhỏ (búa to ↔ vệt dài).
function hkDashLong(i) {
  const s = new Svg(128);
  const x = 84 + i * 4;
  for (let k = 3; k >= 1; k--) { const hx = x - k * 22, op = 0.25 + (3 - k) * 0.2; s.add(poly(hexP(hx, CY, 14, 0), K2, { sw: 2.2, op }), poly(hexP(hx, CY, 8, 0), CYAN, { sw: 0, op: op * 0.6 })); }
  s.add(line(8, CY, x - 14, CY, C.ink, 6, { op: 0.4 }), line(8, CY, x - 14, CY, CYAN, 2.6));
  s.add(hammerHead(x, CY, 28, 18, PAL.kim, -90));
  if (i >= 2) ringAt(s, x + 12, CY, 4 + (i - 2) * 3, 8 + (i - 2) * 5, K1, 2.2, fade(i, 6));
  shadow(s, 14);
  return s.toString();
}
// Chấn Địa Hẹp (tho_20_hammer_v1, sóng 8): sóng VUÔNG lan (khối đá vuông ở 4 góc) thay vòng tròn, nứt theo 4 đường chéo, sao choáng.
function htSlamSquare(i) {
  const s = new Svg(128);
  const op = fade(i, 8, 0.6), r = [6, 14, 22, 30, 36, 40, 42, 42][i];
  if (i <= 1) { s.add(hammerHead(CX, CY - 26 + i * 18, 24, 16, PAL.tho)); if (i === 1) flash(s, CX, CY, 18, T1); }
  if (i >= 1) {
    const sq = [[CX - r, CY - r], [CX + r, CY - r], [CX + r, CY + r], [CX - r, CY + r]];
    s.add(poly(sq, T3, { sw: 0, op: 0.18 * op }), poly(sq, 'none', { sw: 8, stroke: C.ink, op: 0.5 * op }), poly(sq, 'none', { sw: 4.5, stroke: T1, op }));
    for (const [x, y] of sq) { inked(s, [[CX + (x - CX) * 0.2, CY + (y - CY) * 0.2], [CX + (x - CX) * 0.6 + 3, CY + (y - CY) * 0.6], [x, y]], T0, 1.8, op); block(s, x, y + 6, 10, 6 + Math.min(8, i * 1.5), op, false); }
  }
  if (i >= 3) stunStars(s, CX, CY - 6, r * 0.5, i, op);
  return s.toString();
}
// Búa Neo (kim_30_hammer, trụ tường 6, giữ cuối): TRỤ LỤC GIÁC thép nện thẳng xuống, sóng tròn lan ở chân (khiên neo của Kiếm → khác hình).
function hkAnchorHex(i) {
  const s = new Svg(128);
  const drop = [-34, -24, 0, 0, 0, 0][i], top = GY - 62 + drop; // -34: đầu búa vừa chạm mép trên, không bị cắt (K-901)
  if (i >= 2) { const t = Math.min(1, (i - 1) / 4); slamWave(s, 64, GY, 16 + t * 30, CYAN, 1 - t * 0.5); }
  s.add(ellipse(64, GY, 18, 5, K3, { op: 0.4 }));
  s.add(poly([[50, GY + drop], [50, top + 6], [57, top], [71, top], [78, top + 6], [78, GY + drop]], K2, { sw: 3 }));
  s.add(poly([[57, top], [71, top], [78, top + 6], [50, top + 6]], K1, { sw: 0 }), rect(70, top + 6, 8, GY - top - 6 + drop, K3, { sw: 0, op: 0.5 }));
  s.add(poly(hexP(64, top + 20, 7, 0), CYAN, { sw: 1.6, op: 0.9 }), line(56, top + 36, 72, top + 36, CYAN, 1.6), line(56, top + 46, 72, top + 46, CYAN, 1.6));
  s.add(hammerHead(64, top - 8, 20, 10, PAL.kim));
  if (i === 2) flash(s, 64, GY - 4, 16, K1);
  return s.toString();
}
// Tường Búa Đá (tho_30_hammer, trụ tường 6, giữ cuối): 3 khối đá vuông chồng bậc bị búa nện xuống, sóng tròn ở chân.
function htWallStack(i) {
  const s = new Svg(128);
  const h = [8, 30, 52, 48, 50, 50][i];
  if (i >= 2) { const t = Math.min(1, (i - 1) / 4); slamWave(s, 64, GY, 18 + t * 30, T1, 1 - t * 0.5); }
  s.add(ellipse(64, GY, 32, 7, T3, { op: 0.4 }));
  block(s, 46, GY, 22, h * 0.7); block(s, 82, GY, 22, h * 0.7); block(s, 64, GY - h * 0.55, 24, h * 0.5);
  if (i <= 2) s.add(hammerHead(64, GY - h - 20 + i * 4, 24, 14, PAL.tho)); else s.add(rect(56, GY - h * 1.05 - 2, 16, 3, T0, { sw: 0, op: 0.8 }));
  if (i === 2) flash(s, 64, GY - h, 16, T1);
  return s.toString();
}
// Búa Hộ Thần (kim_50_hammer, khiên lặp 6): vòng 6 ô lục giác thép phẳng quanh chân, sóng nện tròn từ tâm lan ra, sao vàng bay lên.
function hkGuardHex(i) {
  const s = new Svg(128);
  s.add(s.glow(CX, CY + 10, 50, GOLD, 0.22));
  for (let k = 0; k < 6; k++) { const a = rad(k * 60 + i * 10), x = CX + Math.cos(a) * 38, y = CY + 18 + Math.sin(a) * 15, d = Math.sin(a); s.add(poly(hexP(x, y, 10, 0, 6), d < 0 ? K3 : K2, { sw: 2.2, op: d < 0 ? 0.75 : 1 }), poly(hexP(x, y - 1, 5, 0, 3), GOLD, { sw: 0, op: 0.8 })); }
  const t = (i % 3) / 3; slamWave(s, CX, CY + 18, 10 + t * 26, GOLD, 1 - t * 0.6);
  s.add(hammerHead(CX, CY - 16 + (i % 2) * 2, 16, 10, PAL.kim));
  for (let k = 0; k < 4; k++) { const x = CX - 24 + k * 16, y = CY + 6 - ((i * 9 + k * 15) % 48); s.add(poly(star(x, y, 3.2, 1.1, 4), k % 2 ? GOLD : C.white, { sw: 0.8 })); }
  return s.toString();
}

// ======================================================================= PHÁP SƯ · GẬY 2 TAY
// Lửa Đôi (lua_10_scepter_v1, đạn 4): HAI cầu lửa nhỏ đuổi nhau trên một vòng quỹ đạo dọc (một ↔ nhiều).
function slFireTwin(i) {
  const s = new Svg(128); shadow(s, 12);
  const x = 80;
  s.add(s.glow(x, CY, 32, L2, 0.35));
  ringAt(s, x, CY, 13, 26, L1, 2, 0.8, '5 3');
  for (const ph of [0, 180]) { const a = rad(ph + i * 45), px = x + Math.cos(a) * 13, py = CY + Math.sin(a) * 26; s.add(flame(px - 8, py + 5, 22, 90 + Math.cos(a) * 20)); s.add(circle(px, py, 10, L2, { sw: 2.6 }), circle(px + 1, py - 1, 5, L0)); }
  for (let k = 0; k < 3; k++) s.add(circle(56 - k * 12, CY + ((i + k) % 2 ? 6 : -6), 2.4 - k * 0.5, L1, { op: 0.7 }));
  return s.toString();
}
// Băng Xuyên (bang_10_scepter_v1, đạn 4): mũi băng DÀI xuyên ngang qua hai vòng quỹ đạo nhìn nghiêng, 2 mảnh vỡ (vòng ↔ thẳng).
function sbIcePierce(i) {
  const s = new Svg(128); shadow(s, 12);
  for (const x of [56, 82]) ringAt(s, x, CY, 6, 18, x === 56 ? B2 : B1, 2, 0.85);
  iceSpear(s, 24 - (i % 2) * 3, CY, 118, CY, 6);
  for (const [dx, dy, a] of [[40, -14, -30], [64, 14, 25]]) { const x = dx + (i % 2) * 3; s.add(g(`rotate(${a + i * 10} ${x} ${CY + dy})`, poly([[x - 4, CY + dy], [x, CY + dy - 3], [x + 6, CY + dy], [x, CY + dy + 3]], B0, { sw: 1.4 }))); }
  return s.toString();
}
// Sét Lan (set_10_scepter_v1, đạn 4): lõi sét giữa, 6 tia ngắn TOẢ ra, vòng chấm nối mạch (dồn ↔ toả).
function ssZapSpread(i) {
  const s = new Svg(128); shadow(s, 12);
  const x = 78;
  s.add(s.glow(x, CY, 34, S2, 0.45));
  for (let k = 0; k < 6; k++) { const a = rad(k * 60 + i * 15); zap(s, x + Math.cos(a) * 9, CY + Math.sin(a) * 9, x + Math.cos(a) * 26, CY + Math.sin(a) * 26, 3, 3, 1.8, k + i); node(s, x + Math.cos(a) * 29, CY + Math.sin(a) * 29, 3); }
  node(s, x, CY, 9);
  return s.toString();
}
// Lửa Lan Xa (lua_20_scepter_v1, đạn nảy 4): ngọn lửa cong dẹt bay xa, hai vòng quỹ đạo nghiêng ôm quanh, đuôi tàn lửa cong dài.
function slFireFar(i) {
  const s = new Svg(128); shadow(s, 10);
  const pp = []; for (let k = 0; k <= 12; k++) { const x = 16 + k * 5.4; pp.push([x, CY + 10 - Math.sin((k / 12) * Math.PI) * 18]); }
  for (const [k, [x, y]] of pp.entries()) if (k % 2 === (i % 2)) s.add(circle(x, y, 1.5 + k * 0.18, k % 4 ? L1 : L2, { op: 0.5 + k * 0.04 }));
  orbits(s, 90, CY, 20, PAL.lua, i, 0.9, 0.34);
  s.add(flame(84, CY + 6, 26, 90));
  return s.toString();
}
// Sét Tập Trung (set_20_scepter_v1, đạn nảy 4): MỘT tia sét rất dày bay thẳng, vòng hội tụ nhỏ dồn vào mũi (không nảy toả).
function ssZapFocus(i) {
  const s = new Svg(128); shadow(s, 10);
  zap(s, 14, CY, 104, CY, 6, 5, 5, 3 + i);
  for (let k = 0; k < 3; k++) { const r = 4 + ((k * 4 + i * 2) % 12); ringAt(s, 108, CY, r * 0.5, r, k ? S1 : S0, 1.6, 1 - r / 16); }
  node(s, 108, CY, 5);
  return s.toString();
}
// Băng Đóng (bang_20_scepter_v1, vùng 8): MỘT tinh thể băng 6 cánh khổng lồ mọc ở tâm, hai vòng quỹ đạo quay trên nền sương.
function sbIceBloom(i) {
  const s = new Svg(128);
  const u = Math.min(1, (i + 1) / 5), r = ZR * u;
  s.add(circle(CX, CY, r, B2, { op: 0.18 }));
  orbits(s, CX, CY, r * 0.95, PAL.bang, i, 0.9, 0.42);
  crystal(s, CX, CY, 34 * u + 4, i * 4);
  return s.toString();
}
// Sóng Nước Lớn (bang_40_scepter, vùng 7): mảnh băng thẳng bay XOẮN ỐC ra ngoài theo hai quỹ đạo (sóng tròn của chiêu gốc → khác hình).
function sbShardSpiral(i) {
  const s = new Svg(128);
  const op = fade(i, 7, 0.62), u = (i + 1) / 7, r = ZR * (0.3 + 0.7 * u);
  s.add(circle(CX, CY, r, B3, { op: 0.16 * op }));
  orbits(s, CX, CY, r * 0.7, PAL.bang, i, op * 0.85, 0.4);
  for (let arm = 0; arm < 2; arm++) for (let k = 0; k < 4; k++) {
    const t = (k + 1) / 4, a = rad(arm * 180 + i * 26 + k * 40), d = r * t;
    const x = CX + Math.cos(a) * d, y = CY + Math.sin(a) * d, ta = a + Math.PI / 2;
    iceSpear(s, x - Math.cos(ta) * 9, y - Math.sin(ta) * 9, x + Math.cos(ta) * 12, y + Math.sin(ta) * 12, 4.2, op);
  }
  if (i === 0) flash(s, CX, CY, 14, B1);
  return s.toString();
}
// Thiên Lôi Lớn (set_50_scepter, đòn rơi 8): khung 0–2 hai vòng quỹ đạo trên trời siết dần; khung 3+ cột sét dày + vòng nút nối mạch trên đất.
function ssHeavenRing(i) {
  const s = new Svg(128);
  if (i <= 2) {
    orbits(s, CX, CY - 30 + i * 8, 30 - i * 6, PAL.set, i, 1, 0.4);
    ringAt(s, CX, CY + 10, 30, 10, S1, 1.6, 0.5 + i * 0.15, '4 4');
  } else {
    const u = (i - 2) / 5, op = fade(i - 3, 5, 0.45), r = ZR * (0.45 + 0.55 * u);
    s.add(s.glow(CX, CY, r + 10, S2, 0.5 * op));
    zap(s, CX, -6, CX, CY, 5, 5, 7 - u * 3, 7, op);
    const pts = ngon(CX, CY, r, 8, i * 6, r * 0.55);
    for (let k = 0; k < 8; k++) { const a = pts[k], b = pts[(k + 1) % 8]; zap(s, a[0], a[1], b[0], b[1], 3, 2.4, 1.6, k + i, op); }
    for (const p of pts) node(s, p[0], p[1], 3.6, op);
    if (u < 0.3) flash(s, CX, CY, 22, S1);
  }
  return s.toString();
}

// Cầu Lửa Lớn (lua_10_scepter, đạn 4): MỘT cầu lửa to có vương miện lửa, hai vòng quỹ đạo nghiêng ôm quanh, không đuôi sao chổi (khớp icon K-395).
function slFireCore(i) {
  const s = new Svg(128); shadow(s, 14);
  const x = 78;
  s.add(s.glow(x, CY, 36, L2, 0.45));
  for (let k = 0; k < 8; k++) s.add(flame(x + Math.cos(rad(k * 45 + i * 11)) * 12, CY + Math.sin(rad(k * 45 + i * 11)) * 12, 12, k * 45 + i * 11 + 90, 0.95));
  s.add(circle(x, CY, 13, L2, { sw: 3 }), circle(x + 1, CY - 1, 8, L1), circle(x + 2, CY - 3, 4, L0));
  orbits(s, x, CY, 27, PAL.lua, i, 1, 0.34);
  return s.toString();
}
// Lửa Nảy Nặng (lua_20_scepter, đạn nảy 4): vòng 3 ngọn lửa xoay quanh lõi, phía sau HAI cung nảy nét đứt chạm đất (dấu nảy), một vòng quỹ đạo dọc.
function slFireHop(i) {
  const s = new Svg(128); shadow(s, 12);
  for (const [x0, x1] of [[14, 40], [40, 66]]) { const pp = []; for (let k = 0; k <= 10; k++) { const t = k / 10; pp.push([x0 + (x1 - x0) * t, CY + 16 - Math.sin(t * Math.PI) * 22]); } inked(s, pp, L1, 2, 0.8); s.add(ellipse(x1, CY + 17, 5, 2, L3, { op: 0.6 })); }
  const x = 86;
  ringAt(s, x, CY, 9, 22, L1, 2, 0.85);
  for (let k = 0; k < 3; k++) { const a = rad(k * 120 + i * 30); s.add(flame(x + Math.cos(a) * 14, CY + Math.sin(a) * 14 + 4, 14, (a * 180) / Math.PI + 90)); }
  s.add(circle(x, CY, 9, L3, { sw: 2.6 }), circle(x, CY, 5, L2), circle(x + 1, CY - 1, 2.4, L0));
  return s.toString();
}

// ======================================================================= bảng nối
const RW = 'kit_ranger_', HS = 'kit_';
/** Clip Xạ thủ theo vũ khí (atlas fx_skills_ranger): thay hàm vẽ 8 clip, thêm 12 clip dạng 2 (+ clip trúng dùng lại của dạng 1). */
const RANGER_REDRAW = {
  [`${RW}thucvat_10_gun`]: tvGunPierce, [`${RW}thucvat_10_crossbow`]: tvXbPierce, [`${RW}thucvat_10_beam_cannon`]: tvBeamPierce,
  [`${RW}thucvat_40_gun`]: tvGunPods, [`${RW}thucvat_40_crossbow`]: tvXbPods,
  [`${RW}gio_30_gun`]: gwGunSwirl, [`${RW}gio_40_gun`]: gwGunRain, [`${RW}gio_40_crossbow`]: gwXbRain,
};
const RANGER_V1 = {
  [`${RW}thucvat_10_gun`]: tvGunBurst, [`${RW}gio_10_gun`]: gwGunFan, [`${RW}thucvat_20_gun`]: tvGunCoil, [`${RW}gio_20_gun`]: gwGunLong,
  [`${RW}thucvat_10_crossbow`]: tvXbBurst, [`${RW}gio_10_crossbow`]: gwXbChain, [`${RW}thucvat_20_crossbow`]: tvXbThorns, [`${RW}gio_20_crossbow`]: gwXbFan3,
  [`${RW}thucvat_10_beam_cannon`]: tvBeamHeavy, [`${RW}gio_10_beam_cannon`]: gwBeamHelix, [`${RW}thucvat_20_beam_cannon`]: tvBeamStar, [`${RW}gio_20_beam_cannon`]: gwBeamVortex,
};
/** Clip Búa + Gậy 2 tay (atlas fx_skills): thay hàm vẽ 5 clip, thêm 10 clip dạng 2 (+ clip trúng dùng lại của dạng 1). */
const HS_REDRAW = {
  [`${HS}guardian_kim_30_hammer`]: hkAnchorHex, [`${HS}guardian_tho_30_hammer`]: htWallStack, [`${HS}guardian_kim_50_hammer`]: hkGuardHex,
  [`${HS}mage_bang_40_scepter`]: sbShardSpiral, [`${HS}mage_set_50_scepter`]: ssHeavenRing,
  // 2 clip Nặng còn sót ngoài danh sách 35 của doc K-391 (đo lại K-398): Gậy 2 tay Lửa 10 / 20 vs chiêu gốc.
  [`${HS}mage_lua_10_scepter`]: slFireCore, [`${HS}mage_lua_20_scepter`]: slFireHop,
};
const HS_V1 = {
  [`${HS}guardian_kim_10_hammer`]: hkShieldFast, [`${HS}guardian_tho_10_hammer`]: htShieldHeal, [`${HS}guardian_kim_20_hammer`]: hkDashLong, [`${HS}guardian_tho_20_hammer`]: htSlamSquare,
  [`${HS}mage_lua_10_scepter`]: slFireTwin, [`${HS}mage_bang_10_scepter`]: sbIcePierce, [`${HS}mage_set_10_scepter`]: ssZapSpread,
  [`${HS}mage_lua_20_scepter`]: slFireFar, [`${HS}mage_bang_20_scepter`]: sbIceBloom, [`${HS}mage_set_20_scepter`]: ssZapFocus,
};
function apply(clips, gen, redraw, v1, tag) {
  for (const [id, fn] of Object.entries(redraw)) {
    if (!clips[id]) throw new Error(`${tag}: thiếu clip ${id} để vẽ lại`);
    gen[id] = fn;
  }
  for (const [base, fn] of Object.entries(v1)) {
    if (!clips[base]) throw new Error(`${tag}: thiếu clip dạng 1 ${base}`);
    const id = `${base}_v1`;
    if (clips[id]) throw new Error(`${tag}: trùng id clip ${id}`);
    clips[id] = { ...clips[base] };
    gen[id] = fn;
    if (clips[`${base}_hit`]) { clips[`${id}_hit`] = { ...clips[`${base}_hit`] }; gen[`${id}_hit`] = gen[`${base}_hit`]; }
  }
}
export const K398_REDRAW_IDS = [...Object.keys(RANGER_REDRAW), ...Object.keys(HS_REDRAW)];
export const K398_V1_IDS = [...Object.keys(RANGER_V1), ...Object.keys(HS_V1)].map((b) => `${b}_v1`);
export const addK398Ranger = (clips, gen) => apply(clips, gen, RANGER_REDRAW, RANGER_V1, 'k398 ranger');
export const addK398HammerScepter = (clips, gen) => apply(clips, gen, HS_REDRAW, HS_V1, 'k398 hammer/scepter');
