// Hiệu ứng chiêu riêng · lô 2 (IN-41a, K-251227-154, Heather DES-2): 16 chiêu "mượn cùng hệ" thôi mượn clip cũ → clip riêng.
// Chuẩn màu / khung / thời lượng: Docs/design/SKILL-VFX.md v1.00 §2–3 (PAL 7 hệ dùng lại từ skill_vfx_lot1.mjs). Tên clip = id chiêu, hậu tố _hit / _wrap.
// Hình học như lô 1: vùng/đòn rơi/sóng quanh tâm (64,64) r = 54; đạn bay ở y = 64 sang phải, bóng (64,112); trụ tường chân (64,112).
// KHÔNG sửa clip cũ / lô 1: chỉ THÊM mục vào CLIPS / GEN của skills_packs.mjs. 22 clip.
import { C, bolt, circle, ellipse, g, line, ngon, path, poly, polyline, rect, star, Svg } from './lib.mjs';
import { PAL } from './skill_vfx_lot1.mjs';

const ZR = 54, CX = 64, CY = 64, GY = 112;
const rad = (d) => (d * Math.PI) / 180;
const diamond = (x, y, rx, ry, fill, o = {}) => poly([[x, y - ry], [x + rx, y], [x, y + ry], [x - rx, y]], fill, o);
const [L0, L1, L2, L3] = PAL.lua;
const [B0, B1, B2, B3] = PAL.bang;
const [S0, S1, S2, S3] = PAL.set;
const [G0, G1, G2, G3] = PAL.gio;
const [V0, V1, V2, V3] = PAL.thucvat;
const [K0, K1, K2, K3] = PAL.kim;

const shadow = (s, rx = 10, op = 0.25) => s.add(ellipse(64, GY, rx, rx * 0.28, '#000', { op }));
const flash = (s, x, y, r, col) => s.add(s.glow(x, y, r * 1.6, col, 0.8), poly(star(x, y, r, r * 0.22, 4, -90), C.white, { sw: 1.5 }));
const ring = (s, r, col, sw, op = 1, dash) => s.add(circle(CX, CY, r, 'none', { sw: sw + 2.5, stroke: C.ink, op: op * 0.5 }), circle(CX, CY, r, 'none', { sw, stroke: col, op, dash }));
const leaf = (x, y, rot, fill, op = 1, k = 1) => g(`rotate(${rot} ${x} ${y})`, path(`M${x - 5 * k} ${y} Q${x} ${y - 4 * k} ${x + 5 * k} ${y} Q${x} ${y + 4 * k} ${x - 5 * k} ${y}Z`, fill, { sw: 1.4, op }));
const flake = (s, x, y, r, col, op = 1) => {
  for (let k = 0; k < 3; k++) {
    const a = rad(k * 60);
    s.add(line(x - Math.cos(a) * r, y - Math.sin(a) * r, x + Math.cos(a) * r, y + Math.sin(a) * r, col, 1.8, { op }));
  }
  s.add(circle(x, y, r * 0.3, C.white, { op }));
};
/** Mũi nhọn (gai / băng / tinh thể) đáy (x,y) hướng lên cao h, rộng w. */
const spike = (x, y, w, h, fill, dark, op = 1, lean = 0) => [
  poly([[x - w, y], [x + lean, y - h], [x + w, y]], fill, { sw: 2.2, op }),
  poly([[x, y], [x + lean, y - h], [x + w, y]], dark, { sw: 0, op: 0.6 * op }),
];

// ======================================================================= ĐẠN (4 khung, lặp, bay sang phải ở y = 64)
// Cầu Lửa — cầu lửa tròn có 3 lưỡi lửa cong ngược đằng sau, lõi sáng, tàn lửa rơi.
function fireBolt(i) {
  const s = new Svg(128);
  shadow(s, 10);
  s.add(s.glow(76, CY, 26, L2, 0.5));
  for (let k = 0; k < 3; k++) {
    const dy = (k - 1) * 8, w = 6 + ((i + k) % 2) * 3;
    s.add(path(`M70 ${CY + dy * 0.4} Q50 ${CY + dy - 6} ${30 - ((i + k) % 3) * 4} ${CY + dy * 1.6} Q50 ${CY + dy + 6} 70 ${CY + dy * 0.4 + w}Z`, k === 1 ? L1 : L2, { sw: 2.2, op: 0.95 }));
  }
  s.add(circle(78, CY, 13, L2, { sw: 3 }), circle(80, CY - 1, 8.5, L1), circle(81, CY - 2, 4.5, L0));
  for (let m = 0; m < 3; m++) s.add(diamond(44 - m * 8 + (i % 2) * 3, CY + 12 + m * 5 - (i % 2) * 4, 2, 3, L1, { sw: 1, op: 0.8 }));
  return s.toString();
}
function fireBoltHit(i) { return burst(PAL.lua, i, 6, 'fire'); }

// Tia Sét — quả cầu tím gai điện xoay, 2 tia điện ngoằn ngoèo bắn quanh.
function zapOrb(i) {
  const s = new Svg(128);
  shadow(s, 9);
  s.add(s.glow(74, CY, 28, S2, 0.55));
  const cx = 74;
  for (let k = 0; k < 8; k++) {
    const a = rad(k * 45 + i * 22 + 10), L = k % 2 ? 15 : 22;
    s.add(polyline(bolt(cx, CY, cx + Math.cos(a) * L, CY + Math.sin(a) * L, 3, 3, k + i), C.ink, 4.4), polyline(bolt(cx, CY, cx + Math.cos(a) * L, CY + Math.sin(a) * L, 3, 3, k + i), S1, 2));
  }
  s.add(poly(ngon(cx, CY, 11, 6, i * 15), S2, { sw: 3 }), circle(cx, CY, 6, S1), circle(cx, CY, 3, S0));
  const t = bolt(58, CY + ((i % 2) ? 5 : -5), 30, CY + ((i % 2) ? -4 : 5), 5, 4, i + 3);
  s.add(polyline(t, C.ink, 4.4), polyline(t, S1, 2), polyline(t, C.white, 0.9));
  return s.toString();
}
function zapOrbHit(i) { return burst(PAL.set, i, 5, 'zap'); }

// Lửa Nảy — mảnh lửa hình thoi dài, đuôi zích-zắc "nảy", tia lửa bật 2 bên.
function fireBounce(i) {
  const s = new Svg(128);
  shadow(s, 8);
  s.add(s.glow(76, CY, 22, L2, 0.45));
  const zz = [[66, CY], [54, CY - 9 + (i % 2) * 4], [44, CY + 8 - (i % 2) * 4], [32, CY - 7 + (i % 2) * 3], [22, CY + 3]];
  s.add(polyline(zz, C.ink, 9, { op: 0.6 }), polyline(zz, L2, 5), polyline(zz, L1, 2));
  s.add(poly([[66, CY], [78, CY - 12], [96, CY], [78, CY + 12]], L2, { sw: 3 }), poly([[72, CY], [80, CY - 7], [90, CY], [80, CY + 7]], L1, { sw: 0 }), circle(82, CY, 3.5, L0));
  for (const [dx, dy] of [[60, -16], [64, 16]]) s.add(diamond(dx + (i % 2) * 4, CY + dy, 2.2, 3.4, L1, { sw: 1, op: 0.9 }));
  return s.toString();
}
function fireBounceHit(i) { return burst(PAL.lua, i, 5, 'bounce'); }

// Tên Xuyên Lá — mũi tên xanh có đầu hình lá nhọn, lá nhỏ xoáy dọc thân.
function leafArrow(i) {
  const s = new Svg(128);
  shadow(s, 10);
  s.add(s.glow(70, CY, 22, V1, 0.3));
  s.add(line(26, CY, 84, CY, C.ink, 6), line(26, CY, 84, CY, V2, 3), line(28, CY - 1, 80, CY - 1, V0, 1));
  s.add(poly([[82, CY - 9], [106, CY], [82, CY + 9], [88, CY]], V1, { sw: 2.5 }), poly([[88, CY], [106, CY], [82, CY + 9]], V2, { sw: 0 }));
  for (let k = 0; k < 4; k++) {
    const x = 34 + k * 14, ph = rad(i * 90 + k * 70), y = CY + Math.sin(ph) * 9;
    s.add(leaf(x, y, Math.cos(ph) * 35, k % 2 ? V1 : V2, 1, 1.15));
  }
  s.add(poly([[24, CY - 7], [34, CY], [24, CY + 7], [28, CY]], V2, { sw: 2 }));
  return s.toString();
}
function leafArrowHit(i) { return burst(PAL.thucvat, i, 5, 'leaf'); }

// Tên Gió — mũi tên mảnh trắng-ngọc, 2 vòng gió cong kéo dài đằng sau (khác Tên Chẻ Ba: một mũi, thanh, có vòng gió).
function gustArrow(i) {
  const s = new Svg(128);
  shadow(s, 10);
  s.add(s.glow(78, CY, 20, G1, 0.35));
  for (let k = 0; k < 2; k++) {
    const x0 = 56 - k * 6 - (i % 2) * 5, dy = k ? 8 : -8, w = 9;
    const d = `M${x0 + 18} ${CY + dy * 0.2} Q${x0 + 6} ${CY + dy - w} ${x0 - 14} ${CY + dy} Q${x0 + 6} ${CY + dy + w * 0.5} ${x0 + 18} ${CY + dy * 0.2}Z`;
    s.add(path(d, k ? G2 : G1, { sw: 2, op: 0.85 }));
  }
  s.add(line(34, CY, 90, CY, C.ink, 5), line(34, CY, 90, CY, G0, 2.2));
  s.add(poly([[88, CY - 7], [108, CY], [88, CY + 7]], G1, { sw: 2.5 }), poly([[88, CY], [108, CY], [88, CY + 7]], G2, { sw: 0 }));
  s.add(poly([[30, CY - 6], [42, CY], [30, CY + 6]], G2, { sw: 2 }));
  return s.toString();
}
function gustArrowHit(i) { return burst(PAL.gio, i, 5, 'wind'); }

// ----------------------------------------------------------------------- Trúng chung (tâm (64,64), kích cỡ theo n khung)
function burst(P, i, n, kind) {
  const [p0, p1, p2, p3] = P;
  const s = new Svg(128);
  const u = (i + 1) / n;
  const big = kind === 'fire' || kind === 'leaf';
  const r = (big ? 52 : 34) * (0.35 + 0.65 * u);
  const op = u > 0.7 ? 1 - (u - 0.7) / 0.3 * 0.75 : 1;
  s.add(s.glow(CX, CY, r + 12, p2, 0.55 * op));
  s.add(circle(CX, CY, r, p3, { op: 0.16 * op }), circle(CX, CY, r, 'none', { sw: 3.2, stroke: C.ink, op: 0.5 * op }), circle(CX, CY, r, 'none', { sw: 2, stroke: p1, op }));
  const spokes = kind === 'zap' ? 8 : kind === 'wind' ? 6 : 8;
  for (let k = 0; k < spokes; k++) {
    const a = rad(k * (360 / spokes) + (kind === 'wind' ? u * 50 : 12));
    const L = r * (k % 2 ? 0.62 : 0.9);
    if (kind === 'zap') {
      const b = bolt(CX, CY, CX + Math.cos(a) * L, CY + Math.sin(a) * L, 4, 3.5, k);
      s.add(polyline(b, C.ink, 4.4, { op }), polyline(b, k % 2 ? p1 : C.white, 2, { op }));
    } else if (kind === 'wind') {
      const c = rad(k * 60 + u * 50), pp = [];
      for (let m = 0; m <= 8; m++) { const q = c + m * 0.11; pp.push([CX + Math.cos(q) * (r * 0.5 + m * r * 0.05), CY + Math.sin(q) * (r * 0.5 + m * r * 0.05)]); }
      s.add(polyline(pp, C.ink, 4.4, { op: op * 0.6 }), polyline(pp, k % 2 ? p0 : p1, 2.4, { op }));
    } else if (kind === 'leaf') {
      s.add(leaf(CX + Math.cos(a) * L, CY + Math.sin(a) * L, k * 45 + u * 60, k % 2 ? p1 : p2, op, 1.5));
    } else {
      s.add(poly([[CX, CY], [CX + Math.cos(a - 0.22) * L * 0.6, CY + Math.sin(a - 0.22) * L * 0.6], [CX + Math.cos(a) * L, CY + Math.sin(a) * L], [CX + Math.cos(a + 0.22) * L * 0.6, CY + Math.sin(a + 0.22) * L * 0.6]], k % 2 ? p1 : p2, { sw: 2, op }));
    }
  }
  s.add(circle(CX, CY, Math.max(4, r * 0.22), p0, { sw: 2, op }));
  if (i === 0) flash(s, CX, CY, big ? 16 : 12, p2);
  return s.toString();
}

// ======================================================================= KIM
// Lao Kim — vệt lao ngang: 4 vạch tốc độ bạc, mũi khiên hình thoi cyan ở đầu, sóng xung kích mở rộng rồi tan.
function kimDash(i) {
  const s = new Svg(128);
  const u = (i + 1) / 6, op = u > 0.6 ? 1 - (u - 0.6) / 0.4 * 0.8 : 1;
  const x = 40 + 46 * Math.min(1, u * 1.4);
  s.add(s.glow(x, CY, 30, '#2DE2FF', 0.35 * op));
  for (const [dy, len] of [[-16, 46], [-6, 64], [6, 58], [16, 40]]) s.add(line(x - len, CY + dy, x - 8, CY + dy, C.ink, 5.5, { op: op * 0.6 }), line(x - len, CY + dy, x - 8, CY + dy, dy % 2 ? K1 : K0, 2.2, { op }));
  s.add(poly([[x - 6, CY - 18], [x + 16, CY], [x - 6, CY + 18], [x + 2, CY]], K1, { sw: 3, op }), poly([[x + 2, CY], [x + 16, CY], [x - 6, CY + 18]], K2, { sw: 0, op }), circle(x + 3, CY, 3, '#2DE2FF', { op }));
  const r = 10 + u * 44;
  s.add(path(`M${x + 8} ${CY - r} Q${x + 8 + r * 0.5} ${CY} ${x + 8} ${CY + r}`, 'none', { sw: 5.5, stroke: C.ink, op: op * 0.5 }), path(`M${x + 8} ${CY - r} Q${x + 8 + r * 0.5} ${CY} ${x + 8} ${CY + r}`, 'none', { sw: 3, stroke: '#2DE2FF', op }));
  if (i === 0) flash(s, x, CY, 14, '#2DE2FF');
  return s.toString();
}

// Khiên Neo — neo (đứng trên đất, chân (64,112)): 3 tấm thép dựng đứng, viền cyan, đinh tán; trồi lên rồi giữ khung cuối.
function kimAnchor(i) {
  const s = new Svg(128);
  const u = Math.min(1, (i + 1) / 4);
  shadow(s, 28, 0.3);
  s.add(s.glow(CX, GY - 24, 34, '#2DE2FF', 0.3 * u));
  const plates = [[-20, 40], [0, 54], [20, 40]];
  plates.forEach(([dx, H], k) => {
    const h = H * u, x = CX + dx, w = 11;
    const p = [[x - w, GY], [x - w, GY - h + 8], [x, GY - h], [x + w, GY - h + 8], [x + w, GY]];
    s.add(poly(p, K1, { sw: 3 }), poly([[x, GY], [x, GY - h], [x + w, GY - h + 8], [x + w, GY]], K2, { sw: 0 }), poly(p, 'none', { sw: 3 }));
    s.add(line(x - w + 3, GY - 6, x - w + 3, GY - h + 12, '#2DE2FF', 2));
    if (h > 24) s.add(circle(x - 4, GY - h + 14, 2, K3), circle(x + 4, GY - h + 14, 2, K3));
  });
  if (i <= 1) flash(s, CX, GY - 10, 12, '#2DE2FF');
  return s.toString();
}

// ======================================================================= BĂNG
// Vòng Băng — vùng đóng băng: nền băng r54, tinh thể mọc từ mép vào trong, bông tuyết ở giữa, khung cuối giữ.
function iceRing(i) {
  const s = new Svg(128);
  const u = Math.min(1, (i + 1) / 5), R = ZR * (0.35 + 0.65 * u);
  s.add(circle(CX, CY, R, B2, { op: 0.2 }), circle(CX, CY, R * 0.7, B0, { op: 0.15 }));
  ring(s, R, B1, 3);
  for (let k = 0; k < 10; k++) {
    const a = rad(k * 36 + 8), L = (k % 2 ? 12 : 18) * u;
    const bx = CX + Math.cos(a) * R, by = CY + Math.sin(a) * R * 0.98;
    const tx = CX + Math.cos(a) * (R - L), ty = CY + Math.sin(a) * (R - L);
    s.add(poly([[bx + Math.sin(a) * 4, by - Math.cos(a) * 4], [tx, ty], [bx - Math.sin(a) * 4, by + Math.cos(a) * 4]], k % 2 ? B1 : B0, { sw: 1.8 }));
  }
  flake(s, CX, CY, 14 * u, B0);
  flake(s, CX - 22, CY + 14, 6 * u, B1, 0.8); flake(s, CX + 20, CY - 16, 6 * u, B1, 0.8);
  if (i <= 1) flash(s, CX, CY, 14, B1);
  return s.toString();
}

// Tường Băng — 3 cột băng nhọn cao thấp khác nhau, trồi lên từ đất (chân (64,112)), rộng ~52, giữ khung cuối.
function icePillars(i) {
  const s = new Svg(128);
  const u = Math.min(1, (i + 1) / 4);
  shadow(s, 28, 0.25);
  s.add(s.glow(CX, GY - 26, 34, B1, 0.3 * u));
  for (const [dx, w, H, lean] of [[-16, 11, 46, -3], [14, 12, 52, 3], [0, 13, 66, 0], [-30, 7, 28, -4], [30, 7, 30, 4]]) {
    const x = CX + dx, h = H * u;
    s.add(...spike(x, GY, w, h, B1, B2, 1, lean));
    s.add(line(x - w * 0.35, GY - 6, x + lean * 0.4 - w * 0.1, GY - h * 0.7, B0, 1.8, { op: 0.9 }));
  }
  if (i <= 1) flash(s, CX, GY - 14, 12, B1);
  return s.toString();
}

// Sóng Nước — sóng nước cuộn lan từ tâm: 3 cung đỉnh sóng đồng tâm + bọt trắng, tan dần (r tới 54).
function waterWave(i) {
  const s = new Svg(128);
  const u = (i + 1) / 7, op = u > 0.7 ? 1 - (u - 0.7) / 0.3 * 0.8 : 1;
  const R = 12 + u * 42;
  s.add(circle(CX, CY, R, B2, { op: 0.25 * op }));
  for (let k = 0; k < 3; k++) {
    const r = R * (1 - k * 0.24);
    if (r < 6) continue;
    const pp = [];
    for (let m = 0; m <= 36; m++) { const a = rad(m * 10); pp.push([CX + Math.cos(a) * (r + Math.sin(m * 1.8 + i) * 2.2), CY + Math.sin(a) * (r + Math.sin(m * 1.8 + i) * 2.2)]); }
    s.add(polyline(pp, C.ink, 7 - k, { op: op * 0.55 }), polyline(pp, k === 0 ? B0 : k === 1 ? B1 : B2, 4 - k * 0.8, { op }));
  }
  for (let k = 0; k < 8; k++) { const a = rad(k * 45 + 14); s.add(circle(CX + Math.cos(a) * (R + 4), CY + Math.sin(a) * (R + 4) - u * 4, 2.6, C.white, { sw: 1, op })); }
  if (i === 0) flash(s, CX, CY, 14, B1);
  return s.toString();
}

// ======================================================================= SÉT
// Mưa Sét — 4 tia sét rơi thẳng xuống 4 điểm (khung 0–2), rồi vòng điện + sao sáng tại điểm đánh.
const BOLT_PTS = [[CX - 26, CY - 8], [CX + 22, CY - 20], [CX + 10, CY + 20], [CX - 14, CY + 24]];
function thunderRain(i) {
  const s = new Svg(128);
  s.add(circle(CX, CY, ZR, S3, { op: 0.1 }), circle(CX, CY, ZR, 'none', { sw: 2.5, stroke: S2, op: 0.6, dash: '7 5' }));
  BOLT_PTS.forEach(([tx, ty], k) => {
    if (i <= 2) {
      const u = Math.min(1, (i + 1 - k * 0.25) / 2.6);
      if (u <= 0) return;
      const b = bolt(tx + 6, Math.max(5, ty - 70 * u + 6), tx, ty, 5, 5, k + i); // gốc tia không vượt mép trên (K-901)
      s.add(s.glow(tx, ty, 14, S2, 0.6), polyline(b, C.ink, 6), polyline(b, S1, 3), polyline(b, C.white, 1.2));
    } else {
      const m = i - 3, op = [1, 0.85, 0.55, 0.3][m], r = [10, 16, 22, 24][m] + k;
      s.add(s.glow(tx, ty, r + 10, S2, 0.6 * op), circle(tx, ty, r, 'none', { sw: 3, stroke: S2, op }));
      s.add(poly(star(tx, ty, r * 0.8, r * 0.25, 4, 45 * m), S1, { sw: 2, op }), circle(tx, ty, r * 0.2, C.white, { op }));
    }
  });
  if (i === 3) flash(s, CX, CY, 14, S2);
  return s.toString();
}

// Thiên Lôi — MỘT cột sét thật to từ trời xuống tâm (khung 0–2), nổ vòng chớp r54 có tia hướng tâm, tàn điện tan.
function heavenBolt(i) {
  const s = new Svg(128);
  if (i <= 2) {
    const u = [0.45, 0.8, 1][i];
    s.add(circle(CX, CY, ZR, S3, { op: 0.16 }), circle(CX, CY, ZR, 'none', { sw: 3, stroke: S2, op: 0.8, dash: '6 5' }));
    s.add(s.glow(CX, CY, 22 * u, S1, 0.7));
    const b = bolt(CX + 10, [27.2, 17, 13][i], CX, CY, 7, 8, 5 + i); // ngọn cột sét nằm trọn trong khung (K-901)
    s.add(polyline(b, C.ink, 14 * u + 4), polyline(b, S2, 9 * u), polyline(b, S0, 4 * u));
    const b2 = bolt(CX - 8, CY - 40 * u, CX - 26, CY - 6, 4, 4, 9);
    s.add(polyline(b2, C.ink, 5), polyline(b2, S1, 2.2));
    return s.toString();
  }
  const m = i - 3, op = [1, 1, 0.75, 0.5, 0.25][m], r = [22, 38, 50, 54, 54][m];
  s.add(s.glow(CX, CY, r + 14, S2, 0.6 * op), circle(CX, CY, r, S3, { op: 0.2 * op }));
  s.add(circle(CX, CY, r, 'none', { sw: 6.5, stroke: C.ink, op: op * 0.5 }), circle(CX, CY, r, 'none', { sw: 4, stroke: S1, op }));
  for (let k = 0; k < 10; k++) {
    const a = rad(k * 36 + 6), L = r * (k % 2 ? 0.7 : 1);
    const b = bolt(CX, CY, CX + Math.cos(a) * L, CY + Math.sin(a) * L, 4, 4, k + m);
    s.add(polyline(b, C.ink, 5, { op }), polyline(b, k % 2 ? S1 : C.white, 2.2, { op }));
  }
  s.add(poly(star(CX, CY, r * 0.5, r * 0.14, 4, 45), S0, { sw: 2.2, op }));
  if (m === 0) flash(s, CX, CY, 20, S2);
  return s.toString();
}

// ======================================================================= GIÓ
// Mưa Tên Gió — 5 mũi tên ngọc rơi chéo vào điểm (khung 0–2), ghim xuống, vòng gió xoáy bung ra quanh mỗi điểm.
const ARW_PTS = [[CX - 24, CY - 6], [CX + 18, CY - 20], [CX + 24, CY + 12], [CX - 4, CY + 22], [CX - 2, CY - 8]];
function arrowRain(i) {
  const s = new Svg(128);
  s.add(circle(CX, CY, ZR, G3, { op: 0.1 }), circle(CX, CY, ZR, 'none', { sw: 2.5, stroke: G2, op: 0.6, dash: '7 5' }));
  ARW_PTS.forEach(([tx, ty], k) => {
    if (i <= 2) {
      const u = Math.min(1, (i + 1 - k * 0.2) / 2.6);
      if (u <= 0) return;
      const x = tx - 20 * (1 - u), y = ty - 56 * (1 - u);
      s.add(polyline([[x - 10, y - 30], [x, y]], G2, 4, { op: 0.5 }));
      s.add(line(x - 5, y - 18, x, y, C.ink, 4.5), line(x - 5, y - 18, x, y, G0, 2));
      s.add(poly([[x - 5, y + 1], [x + 1, y - 7], [x + 4, y + 2]], G1, { sw: 2 }), diamond(tx, ty + 2, 5, 2.4, G2, { sw: 0, op: 0.6 }));
    } else {
      const m = i - 3, op = [1, 0.8, 0.55, 0.3][m], r = [8, 14, 19, 22][m] + (k % 2) * 2;
      s.add(line(tx - 2, ty - 14, tx, ty + 1, C.ink, 4, { op }), line(tx - 2, ty - 14, tx, ty + 1, G0, 1.8, { op }));
      for (let q = 0; q < 2; q++) {
        const pp = [];
        for (let w = 0; w <= 10; w++) { const a = rad(q * 180 + w * 22 + m * 30); pp.push([tx + Math.cos(a) * r, ty + Math.sin(a) * r * 0.55]); }
        s.add(polyline(pp, C.ink, 4.4, { op: op * 0.55 }), polyline(pp, q ? G1 : G2, 2.2, { op }));
      }
    }
  });
  if (i === 3) flash(s, CX, CY, 14, G1);
  return s.toString();
}

// ======================================================================= THỰC VẬT
// Bẫy Dây Leo — vùng r54: 6 dây leo mọc xoắn từ mép vào tâm, gai nhỏ, hoa bẫy tâm; khung cuối giữ.
function vineTrap(i) {
  const s = new Svg(128);
  const u = Math.min(1, (i + 1) / 6), R = ZR;
  s.add(circle(CX, CY, R, V3, { op: 0.2 }));
  ring(s, R, V1, 3, 1, i < 2 ? '6 5' : undefined);
  for (let k = 0; k < 6; k++) {
    const a0 = rad(k * 60 + 10), pp = [];
    for (let m = 0; m <= 10; m++) {
      const t = (m / 10) * u, d = R - t * (R - 8), a = a0 + t * 1.5;
      pp.push([CX + Math.cos(a) * d, CY + Math.sin(a) * d]);
    }
    s.add(polyline(pp, C.ink, 7, { op: 0.8 }), polyline(pp, k % 2 ? V2 : V1, 3.6));
    for (let m = 2; m < pp.length; m += 3) s.add(poly([[pp[m][0] - 2, pp[m][1] + 2], [pp[m][0] + 1, pp[m][1] - 6], [pp[m][0] + 3, pp[m][1] + 2]], V0, { sw: 1.2 }));
  }
  s.add(circle(CX, CY, 7 * u, V2, { sw: 2.5 }), circle(CX, CY, 3.5 * u, V0));
  if (i <= 1) flash(s, CX, CY, 14, V1);
  return s.toString();
}

// Dây Trói (vùng r ~44) — vòng dây leo siết lại từ ngoài vào: vòng gai thắt dần, khung cuối vòng chặt giữa tâm.
function vineRoot(i) {
  const s = new Svg(128);
  const u = Math.min(1, (i + 1) / 6), R = 44 - u * 22;
  s.add(circle(CX, CY, 44, V3, { op: 0.12 }), circle(CX, CY, 44, 'none', { sw: 2, stroke: V2, op: 0.6, dash: '5 5' }));
  for (let k = 0; k < 3; k++) {
    const r = R + k * 4, pp = [];
    for (let m = 0; m <= 28; m++) { const a = rad(m * 13 + k * 120); pp.push([CX + Math.cos(a) * (r + Math.sin(m * 1.2) * 2), CY + Math.sin(a) * (r + Math.sin(m * 1.2) * 2) * 0.9]); }
    s.add(polyline(pp, C.ink, 8, { op: 0.8 }), polyline(pp, k === 1 ? V1 : V2, 4.2));
  }
  for (let k = 0; k < 8; k++) { const a = rad(k * 45 + 10); s.add(poly([[CX + Math.cos(a) * (R + 3) - 2, CY + Math.sin(a) * (R + 3) + 2], [CX + Math.cos(a) * (R + 11), CY + Math.sin(a) * (R + 11)], [CX + Math.cos(a) * (R + 3) + 2, CY + Math.sin(a) * (R + 3) - 2]], V0, { sw: 1.4 })); }
  if (i <= 1) flash(s, CX, CY, 12, V1);
  return s.toString();
}
// Dây Trói · quấn (trên đầu/thân quái, lặp) — 2 vòng dây xoắn quanh thân + lá, đung đưa nhẹ.
function vineWrap(i) {
  const s = new Svg(128);
  const sw = Math.sin((i / 6) * Math.PI * 2);
  for (let k = 0; k < 3; k++) {
    const y = CY - 14 + k * 14, pp = [];
    for (let m = 0; m <= 16; m++) { const a = rad(m * 22.5); pp.push([CX + Math.cos(a) * (18 + sw * 2) , y + Math.sin(a) * 6 + (m / 16) * 8 * (k % 2 ? 1 : -1)]); }
    s.add(polyline(pp, C.ink, 8, { op: 0.8 }), polyline(pp, k === 1 ? V1 : V2, 4.2));
  }
  for (const [dx, dy, r] of [[-20, -10, -30], [20, 6, 20], [-18, 16, 60]]) s.add(leaf(CX + dx, CY + dy + sw * 2, r, V1, 1, 1.4));
  s.add(circle(CX, CY - 20, 3, V0, { sw: 1.5 }), circle(CX, CY + 22, 3, V0, { sw: 1.5 }));
  return s.toString();
}

// Rừng Gai — vùng r54: gai dài xanh đậm + lime mọc từng vòng (tâm cao nhất), đất nứt, giữ khung cuối.
function thornForest(i) {
  const s = new Svg(128);
  const u = Math.min(1, (i + 1) / 6);
  s.add(circle(CX, CY, ZR, V3, { op: 0.22 }));
  ring(s, ZR, V2, 3);
  const rings = [[0, 1, 28], [18, 6, 20], [34, 10, 16], [48, 14, 12]];
  rings.slice().reverse().forEach(([d, n, H], idx) => {
    for (let k = 0; k < n; k++) {
      const a = rad(k * (360 / n) + idx * 17), x = CX + Math.cos(a) * d, y = CY + Math.sin(a) * d * 0.9 + 8;
      const h = H * Math.min(1, Math.max(0, u * 1.6 - (3 - idx) * 0.18)) ;
      if (h < 2) continue;
      s.add(...spike(x, y, 4 + H / 8, h, k % 2 ? V1 : V2, V3, 1, ((k % 3) - 1) * 2));
    }
  });
  if (i <= 1) flash(s, CX, CY, 14, V1);
  return s.toString();
}

const CLIPS = {
  kit_guardian_kim_20: { fps: 18, loop: false, facings: ['side'], frames: 6 },
  kit_guardian_kim_30: { fps: 16, loop: false, facings: ['side'], frames: 6 },
  kit_mage_lua_10: { fps: 16, loop: true, facings: ['side'], frames: 4 },
  kit_mage_lua_10_hit: { fps: 22, loop: false, facings: ['side'], frames: 6 },
  kit_mage_set_10: { fps: 16, loop: true, facings: ['side'], frames: 4 },
  kit_mage_set_10_hit: { fps: 22, loop: false, facings: ['side'], frames: 5 },
  kit_mage_lua_20: { fps: 16, loop: true, facings: ['side'], frames: 4 },
  kit_mage_lua_20_hit: { fps: 22, loop: false, facings: ['side'], frames: 5 },
  kit_mage_bang_20: { fps: 14, loop: false, facings: ['side'], frames: 8 },
  kit_mage_bang_30: { fps: 16, loop: false, facings: ['side'], frames: 6 },
  kit_mage_bang_40: { fps: 16, loop: false, facings: ['side'], frames: 7 },
  kit_mage_set_40: { fps: 18, loop: false, facings: ['side'], frames: 7 },
  kit_mage_set_50: { fps: 16, loop: false, facings: ['side'], frames: 8 },
  kit_ranger_thucvat_10: { fps: 14, loop: true, facings: ['side'], frames: 4 },
  kit_ranger_thucvat_10_hit: { fps: 22, loop: false, facings: ['side'], frames: 5 },
  kit_ranger_gio_10: { fps: 16, loop: true, facings: ['side'], frames: 4 },
  kit_ranger_gio_10_hit: { fps: 22, loop: false, facings: ['side'], frames: 5 },
  kit_ranger_thucvat_20: { fps: 14, loop: false, facings: ['side'], frames: 8 },
  kit_ranger_thucvat_30: { fps: 14, loop: false, facings: ['side'], frames: 8 },
  kit_ranger_thucvat_30_wrap: { fps: 12, loop: true, facings: ['side'], frames: 6 },
  kit_ranger_gio_40: { fps: 18, loop: false, facings: ['side'], frames: 7 },
  kit_ranger_thucvat_50: { fps: 14, loop: false, facings: ['side'], frames: 8 },
};
const GEN = {
  kit_guardian_kim_20: kimDash,
  kit_guardian_kim_30: kimAnchor,
  kit_mage_lua_10: fireBolt,
  kit_mage_lua_10_hit: fireBoltHit,
  kit_mage_set_10: zapOrb,
  kit_mage_set_10_hit: zapOrbHit,
  kit_mage_lua_20: fireBounce,
  kit_mage_lua_20_hit: fireBounceHit,
  kit_mage_bang_20: iceRing,
  kit_mage_bang_30: icePillars,
  kit_mage_bang_40: waterWave,
  kit_mage_set_40: thunderRain,
  kit_mage_set_50: heavenBolt,
  kit_ranger_thucvat_10: leafArrow,
  kit_ranger_thucvat_10_hit: leafArrowHit,
  kit_ranger_gio_10: gustArrow,
  kit_ranger_gio_10_hit: gustArrowHit,
  kit_ranger_thucvat_20: vineTrap,
  kit_ranger_thucvat_30: vineRoot,
  kit_ranger_thucvat_30_wrap: vineWrap,
  kit_ranger_gio_40: arrowRain,
  kit_ranger_thucvat_50: thornForest,
};

/** Thêm clip lô 2 vào bảng clip / hàm vẽ của skills_packs.mjs (không ghi đè id đã có). */
export function addSkillVfxLot2(clips, gen) {
  for (const [id, c] of Object.entries(CLIPS)) {
    if (clips[id]) throw new Error(`skill_vfx_lot2: trùng id clip ${id}`);
    clips[id] = c;
    gen[id] = GEN[id];
  }
}
export const LOT2_CLIPS = CLIPS;
export const LOT2_GEN = GEN;
