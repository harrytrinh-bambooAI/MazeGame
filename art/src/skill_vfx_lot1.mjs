// Hiệu ứng chiêu riêng · lô 1 (IN-41a, K-251227-132, Dom): 19 chiêu mốc kit_* thôi mượn clip.
// Chuẩn màu / khung / thời lượng: Docs/design/SKILL-VFX.md v1.00. Nguồn đề xuất từng chiêu: Docs/design/SKILL-VFX-AUDIT.md v1.00.
// Cùng atlas fx_skills (sprite 128, neo (64,112)). Tên clip = id chiêu (hậu tố _hit / _counter / _shield cho phần phụ).
// Quy ước hình học (giống clip cũ):
//   - vùng / đòn rơi / sóng: vẽ quanh tâm (64,64), vòng vùng bán kính ZR = 54 → game phóng theo bán kính thật;
//   - đạn: bay ở y = 64 hướng sang phải, bóng dưới đất ở (64,112);
//   - trụ tường: đứng trên đất, chân ở (64,112);
//   - dải nảy: phủ hết bề ngang 128 ở y = 64 (game kéo giãn);
//   - khiên trước mặt: như fx_magic.star_shield (tâm (96,66), nhìn nghiêng); khiên 360°: quanh tâm (64,64).
// KHÔNG sửa clip cũ: module chỉ THÊM mục vào CLIPS / GEN của skills_packs.mjs.
import { C, bolt, circle, ellipse, g, line, ngon, path, poly, polyline, rect, rng, star, Svg } from './lib.mjs';

const ZR = 54, CX = 64, CY = 64, GY = 112;
const rad = (d) => (d * Math.PI) / 180;
const diamond = (x, y, rx, ry, fill, o = {}) => poly([[x, y - ry], [x + rx, y], [x, y + ry], [x - rx, y]], fill, o);

// Bảng màu theo hệ (SKILL-VFX.md §2): [lõi sáng, chính, phụ, đậm].
export const PAL = {
  lua: ['#FFF6C8', '#FFD23F', '#FF7A1A', '#C8321A'],
  bang: ['#DDFBFF', '#7FE9FF', '#2FA8FF', '#1B5FCC'],
  set: ['#FFFFFF', '#D9B8FF', '#B266FF', '#6A2BD9'],
  gio: ['#FFFFFF', '#C8FFF1', '#5FE0C8', '#2A9C8E'],
  thucvat: ['#E6FFB0', '#9BFF3C', '#2F8F4E', '#1F5F38'],
  kim: ['#FFFFFF', '#DDE6F5', '#B9C6DC', '#5B6478'],
  tho: ['#F2D2A0', '#D9A86C', '#A8703F', '#5E4230'],
};
const [L0, L1, L2, L3] = PAL.lua;
const [B0, B1, B2, B3] = PAL.bang;
const [S0, S1, S2, S3] = PAL.set;
const [G0, G1, G2, G3] = PAL.gio;
const [V0, V1, V2, V3] = PAL.thucvat;
const [K0, K1, K2, K3] = PAL.kim;
const [T0, T1, T2, T3] = PAL.tho;
const MOSS = '#6F8F4A';

const shadow = (s, rx = 10, op = 0.25) => s.add(ellipse(64, GY, rx, rx * 0.28, '#000', { op }));
const flash = (s, x, y, r, col) => s.add(s.glow(x, y, r * 1.6, col, 0.8), poly(star(x, y, r, r * 0.22, 4, -90), C.white, { sw: 1.5 }));
/** Mảnh đá góc cạnh. */
const rock = (x, y, r, fill, rot = 0, o = {}) => poly(ngon(x, y, r, 5, rot, r * 0.8), fill, { sw: o.sw ?? 2, op: o.op });
/** Lá nhỏ xoay. */
const leaf = (x, y, rot, fill, op = 1) => g(`rotate(${rot} ${x} ${y})`, path(`M${x - 5} ${y} Q${x} ${y - 4} ${x + 5} ${y} Q${x} ${y + 4} ${x - 5} ${y}Z`, fill, { sw: 1.4, op }));
/** Bông tuyết 6 nhánh. */
const flake = (s, x, y, r, col, op = 1) => {
  for (let k = 0; k < 3; k++) {
    const a = rad(k * 60);
    s.add(line(x - Math.cos(a) * r, y - Math.sin(a) * r, x + Math.cos(a) * r, y + Math.sin(a) * r, col, 1.8, { op }));
  }
  s.add(circle(x, y, r * 0.3, C.white, { op }));
};
/** Vệt gió cong (cung tròn quanh tâm). */
const gust = (cx, cy, r, a0, a1, col, sw, op) => {
  const p = [];
  for (let k = 0; k <= 10; k++) {
    const a = rad(a0 + ((a1 - a0) * k) / 10);
    p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.55]);
  }
  return [polyline(p, C.ink, sw + 2.5, { op: op * 0.6 }), polyline(p, col, sw, { op })];
};
/** Nứt đất hướng tâm. */
const crack = (s, n, L, seed, col, op = 1, a0 = 10) => {
  for (let k = 0; k < n; k++) {
    const a = rad(k * (360 / n) + a0);
    const p = [[CX + Math.cos(a) * 7, CY + Math.sin(a) * 7], [CX + Math.cos(a + 0.2) * L * 0.5, CY + Math.sin(a + 0.2) * L * 0.5], [CX + Math.cos(a - 0.06) * L, CY + Math.sin(a - 0.06) * L]];
    s.add(polyline(p, C.ink, 4.5, { op: op * 0.85 }), polyline(p, col, 1.8, { op }));
  }
};

const CLIPS = {
  // ── 4 chiêu chỉ có vòng màu (VT) ──
  kit_mage_lua_30: { fps: 18, loop: false, facings: ['side'], frames: 7 },
  kit_mage_lua_50: { fps: 16, loop: false, facings: ['side'], frames: 8 },
  kit_ranger_gio_30: { fps: 14, loop: false, facings: ['side'], frames: 8 },
  kit_ranger_gio_50: { fps: 18, loop: false, facings: ['side'], frames: 7 },
  // ── 15 chiêu mượn khác hệ / khác nghề (KH) ──
  kit_guardian_kim_10: { fps: 14, loop: true, facings: ['side'], frames: 6 },
  kit_guardian_kim_10_counter: { fps: 16, loop: true, facings: ['side'], frames: 4 },
  kit_guardian_tho_10: { fps: 12, loop: true, facings: ['side'], frames: 6 },
  kit_guardian_tho_20: { fps: 20, loop: false, facings: ['side'], frames: 7 },
  kit_guardian_tho_30: { fps: 16, loop: false, facings: ['side'], frames: 6 },
  kit_guardian_kim_40: { fps: 20, loop: false, facings: ['side'], frames: 6 },
  kit_guardian_tho_40: { fps: 16, loop: false, facings: ['side'], frames: 8 },
  kit_guardian_kim_50: { fps: 12, loop: true, facings: ['side'], frames: 6 },
  kit_guardian_tho_50: { fps: 18, loop: false, facings: ['side'], frames: 7 },
  kit_guardian_tho_50_shield: { fps: 12, loop: true, facings: ['side'], frames: 6 },
  kit_mage_bang_10: { fps: 16, loop: true, facings: ['side'], frames: 4 },
  kit_mage_bang_10_hit: { fps: 24, loop: false, facings: ['side'], frames: 5 },
  kit_mage_set_20: { fps: 20, loop: false, facings: ['side'], frames: 5 },
  kit_mage_set_30: { fps: 14, loop: false, facings: ['side'], frames: 8 },
  kit_mage_lua_40: { fps: 18, loop: false, facings: ['side'], frames: 7 },
  kit_mage_bang_50: { fps: 18, loop: false, facings: ['side'], frames: 7 },
  kit_ranger_thucvat_40: { fps: 14, loop: true, facings: ['side'], frames: 4 },
  kit_ranger_thucvat_40_hit: { fps: 20, loop: false, facings: ['side'], frames: 6 },
  kit_ranger_gio_20: { fps: 16, loop: true, facings: ['side'], frames: 4 },
};

// ======================================================================= LỬA
// Mưa Lửa — 3 thiên thạch lửa rơi chéo (khung 0–2) vào vùng báo đỏ-cam, rồi nổ 3 đốm lửa + vòng lan + tàn lửa.
const RAIN_PTS = [[CX - 22, CY - 10], [CX + 20, CY - 18], [CX + 4, CY + 20]];
function fireRain(i) {
  const s = new Svg(128);
  s.add(circle(CX, CY, ZR, L3, { op: 0.12 }), circle(CX, CY, ZR, 'none', { sw: 2.5, stroke: L2, op: 0.7, dash: '7 5' }));
  if (i <= 2) {
    RAIN_PTS.forEach(([tx, ty], k) => {
      const u = Math.min(1, (i + 1 - k * 0.35) / 3);
      if (u <= 0) return;
      const x = tx - 26 * (1 - u), y = ty - 46 * (1 - u);
      s.add(polyline([[x - 18, y - 28], [x, y]], L3, 9, { op: 0.5 }), polyline([[x - 14, y - 22], [x, y]], L2, 5), polyline([[x - 8, y - 12], [x, y]], L1, 2.5));
      s.add(s.glow(x, y, 14, L2, 0.7), rock(x, y, 6, L2, k * 30), circle(x + 1, y - 1, 2.5, L0));
      s.add(diamond(tx, ty, 6, 3, L2, { sw: 0, op: 0.6 }));
    });
    return s.toString();
  }
  const k = i - 3; // 0..3
  const op = [1, 1, 0.7, 0.35][k];
  RAIN_PTS.forEach(([x, y], m) => {
    const r = [10, 18, 24, 26][k] + m * 2;
    s.add(s.glow(x, y, r + 10, L2, 0.7 * op), circle(x, y, r, 'none', { sw: [6, 4, 3, 2][k], stroke: L2, op }));
    s.add(poly(star(x, y, r * 0.7, r * 0.3, 6, m * 20), L1, { sw: 2, op }), circle(x, y, r * 0.25, L0, { op }));
    for (let e = 0; e < 4; e++) {
      const a = rad(e * 90 + m * 25 + k * 12);
      s.add(diamond(x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * 1.2 - k * 3, 2, 3, L1, { sw: 1, op }));
    }
  });
  if (k === 0) flash(s, CX, CY, 16, L2);
  return s.toString();
}

// Núi Lửa — vòng nứt đỏ báo trước, nón đá trồi lên, phun cột dung nham + cục lửa văng, đĩa nóng đỏ lan tới mép, nón sụp.
function volcano(i) {
  const s = new Svg(128);
  const heat = [0.15, 0.2, 0.3, 0.45, 0.5, 0.4, 0.25, 0.12][i];
  const R = [ZR, ZR, ZR * 0.6, ZR * 0.85, ZR, ZR, ZR, ZR][i];
  s.add(circle(CX, CY, R, L3, { op: heat }), circle(CX, CY, R, 'none', { sw: 3, stroke: L2, op: i === 0 ? 0.6 : 0.9, dash: i <= 1 ? '6 5' : undefined }));
  crack(s, 8, Math.min(R, 50), 3, L2, i === 0 ? 0.5 : 0.9, 5);
  const h = [0, 10, 22, 26, 26, 22, 14, 6][i];
  if (h) {
    // Nón núi (đáy ở tâm vùng, đỉnh lên trên).
    const cone = [[CX - 22, CY + 10], [CX - 8, CY + 10 - h], [CX + 8, CY + 10 - h], [CX + 22, CY + 10]];
    s.add(poly(cone, T3, { sw: 3 }), poly([cone[1], cone[2], [CX + 22, CY + 10], [CX + 4, CY + 10]], '#3E2F25', { sw: 0 }));
    s.add(polyline([[CX - 10, CY + 10 - h + 4], [CX - 4, CY + 4], [CX - 12, CY + 9]], L2, 2));
    s.add(ellipse(CX, CY + 10 - h, 8, 3, L1, { sw: 2 }));
  }
  if (i >= 3 && i <= 6) {
    const k = i - 3;
    const top = CY + 10 - h;
    const colH = [36, 42, 32, 18][k]; // đỉnh cột ≥ 6 px: nằm trọn trong khung (K-901)
    const op = [1, 1, 0.75, 0.4][k];
    s.add(s.glow(CX, top - colH / 2, colH * 0.7, L2, 0.6 * op));
    // Tro xám, vẽ sau cột lửa; chặn ở mép trên để không bị khung cắt.
    for (const [dx, dy] of [[-10, -6], [9, -10], [0, -16]]) {
      const r = 6 + k * 2;
      s.add(circle(CX + dx, Math.max(r + 1, top - colH + dy), r, '#5A5068', { op: 0.35 * op }));
    }
    s.add(path(`M${CX - 7} ${top} Q${CX - 12} ${top - colH * 0.6} ${CX - 3} ${top - colH} Q${CX + 8} ${top - colH * 0.7} ${CX + 7} ${top}Z`, L2, { sw: 2.5, op }));
    s.add(path(`M${CX - 3} ${top} Q${CX - 5} ${top - colH * 0.6} ${CX} ${top - colH * 0.85} Q${CX + 4} ${top - colH * 0.5} ${CX + 3} ${top}Z`, L1, { sw: 0, op }));
    for (let m = 0; m < 6; m++) {
      const a = rad(-160 + m * 28);
      const d = 14 + k * 12;
      const x = CX + Math.cos(a) * d * 1.3, y = Math.max(7, top - colH * 0.6 + Math.sin(a) * d * 0.8 + k * k * 3);
      s.add(rock(x, y, 4.5 - k * 0.6, L2, m * 25, { op }), circle(x, y, 1.6, L0, { op }));
    }
  }
  if (i === 3) flash(s, CX, CY - 20, 18, L2);
  return s.toString();
}

// Bão Lửa — lốc lửa cao xoáy tại tâm: các vòng lửa lệch nhau chồng lên, cong lệch (không đối xứng), tàn lửa bay vòng.
function fireStorm(i) {
  const s = new Svg(128);
  const op = [0.8, 1, 1, 1, 0.85, 0.55, 0.25][i];
  const H = [20, 44, 54, 55, 54, 50, 46][i]; // miệng lốc nằm trọn trong khung (K-901)
  const R = [ZR * 0.5, ZR * 0.8, ZR, ZR, ZR, ZR, ZR][i];
  s.add(circle(CX, CY, R, L3, { op: 0.18 * op }), circle(CX, CY, R, 'none', { sw: 2.5, stroke: L2, op: 0.8 * op }));
  s.add(s.glow(CX, CY - H / 2, H * 0.6, L2, 0.5 * op));
  const n = 6;
  for (let k = 0; k < n; k++) {
    const u = k / (n - 1);
    const y = CY + 6 - u * H;
    const bend = Math.sin(u * 2.4 + i * 0.6) * 8 + u * 6;
    const rx = 8 + u * 18, ry = 3 + u * 5;
    const col = k % 2 ? L2 : L3;
    s.add(ellipse(CX + bend, y, rx, ry, 'none', { sw: 5.5, stroke: C.ink, op: op * 0.7 }), ellipse(CX + bend, y, rx, ry, 'none', { sw: 3.5, stroke: col, op }));
    s.add(path(`M${CX + bend - rx} ${y} Q${CX + bend} ${y + ry * 1.4} ${CX + bend + rx * 0.6} ${y + ry * 0.4}`, 'none', { sw: 2, stroke: L1, op }));
  }
  for (let m = 0; m < 7; m++) {
    const a = rad(m * 51 + i * 40);
    const y = Math.max(5, CY - 8 - ((m * 9 + i * 6) % Math.max(10, H)));
    s.add(diamond(CX + Math.cos(a) * (14 + m * 2), y, 2.2, 3.2, m % 2 ? L1 : L0, { sw: 1, op }));
  }
  if (i === 1) flash(s, CX, CY, 14, L2);
  return s.toString();
}

// ======================================================================= GIÓ
// Lốc Xoáy — vùng giữ: phễu gió trắng-xanh cong lệch, vòng xoáy so le trên đất, lá + bụi bay vòng (khung cuối giữ).
function tornadoZone(i) {
  const s = new Svg(128);
  const t = Math.min(1, (i + 1) / 5);
  const R = ZR * t;
  s.add(circle(CX, CY, R, G2, { op: 0.12 }));
  s.add(...gust(CX, CY + 4, R, -30 + i * 25, 120 + i * 25, G1, 2.5, 0.9), ...gust(CX, CY + 4, R * 0.7, 160 + i * 30, 300 + i * 30, G2, 2.2, 0.8));
  const H = 58 * Math.min(1, (i + 1) / 4);
  for (let k = 0; k < 6; k++) {
    const u = k / 5;
    const y = CY + 8 - u * H;
    const bend = Math.sin(u * 2.6 + i * 0.7) * 11 + u * u * 16 - 4; // lệch phải, cong (tránh hình ly)
    const rx = 5 + u * u * (20 + (k % 2) * 5), ry = 2 + u * 4;
    const a0 = (k * 70 + i * 45) % 360;
    s.add(ellipse(CX + bend, y, rx, ry, 'none', { sw: 5, stroke: C.ink, op: 0.55 }));
    s.add(ellipse(CX + bend, y, rx, ry, 'none', { sw: 3, stroke: k % 2 ? G2 : G1 }));
    const ax = CX + bend + Math.cos(rad(a0)) * rx, ay = y + Math.sin(rad(a0)) * ry;
    s.add(circle(ax, ay, 1.8, G0));
  }
  for (let m = 0; m < 4; m++) {
    const a = rad(m * 90 + i * 50);
    const d = R * 0.75;
    s.add(leaf(CX + Math.cos(a) * d, CY + Math.sin(a) * d * 0.55 - m * 6, i * 40 + m * 60, m % 2 ? V2 : V1));
  }
  if (i === 1) flash(s, CX, CY, 14, G2);
  return s.toString();
}

// Bão Gió — 3 lốc nhỏ quét ngang vùng, dải gió cong cắt qua, lá bị cuốn; nền gió sáng.
function windStorm(i) {
  const s = new Svg(128);
  const op = [0.7, 1, 1, 1, 0.8, 0.5, 0.25][i];
  s.add(circle(CX, CY, ZR, G1, { op: 0.14 * op }), circle(CX, CY, ZR, 'none', { sw: 2.5, stroke: G2, op: 0.8 * op }));
  for (const [dy, len, sh] of [[-26, 46, 0], [-4, 64, 6], [20, 44, -6]]) {
    const x0 = CX - len / 2 - 12 + i * 4 + sh, y0 = CY + dy;
    const p = [[x0, y0], [x0 + len * 0.4, y0 - 6], [x0 + len * 0.8, y0 + 2], [x0 + len, y0 - 4]];
    s.add(polyline(p, C.ink, 5, { op: op * 0.5 }), polyline(p, G0, 2.5, { op }));
  }
  [[-28, 8, 0], [6, -14, 1], [24, 18, 2]].forEach(([dx, dy, k]) => {
    const x = CX + dx + (i - 3) * 6, y = CY + dy;
    const H = 26;
    for (let m = 0; m < 4; m++) {
      const u = m / 3;
      s.add(ellipse(x + u * 4, y + 6 - u * H, 3 + u * 9, 1.5 + u * 2.5, 'none', { sw: 4, stroke: C.ink, op: op * 0.5 }), ellipse(x + u * 4, y + 6 - u * H, 3 + u * 9, 1.5 + u * 2.5, 'none', { sw: 2.4, stroke: m % 2 ? G2 : G1, op }));
    }
    s.add(leaf(x + 10, y - 12 - (i % 3) * 3, i * 50 + k * 70, V1, op));
  });
  if (i === 1) flash(s, CX, CY, 14, G2);
  return s.toString();
}

// Tên Chẻ Ba (đạn, mỗi mũi một clip) — mũi tên trắng-bạc hà, dải gió xoắn quanh thân, đuôi khí cong.
function windArrow(i) {
  const s = new Svg(128);
  shadow(s, 9);
  s.add(s.glow(64, CY, 26, G2, 0.35, 12));
  const ph = i * 90;
  // Đuôi khí cong.
  for (const k of [0, 1]) {
    const yy = CY + (k ? 6 : -6) * Math.cos(rad(ph));
    s.add(path(`M${30} ${yy} Q${46} ${CY + (k ? 10 : -10)} ${60} ${CY}`, 'none', { sw: 2.5 - k * 0.6, stroke: k ? G2 : G1, op: 0.85 }));
  }
  s.add(line(40, CY, 86, CY, C.ink, 6), line(40, CY, 86, CY, K1, 3));
  // Dải gió xoắn quanh thân (sóng sin, lệch pha theo khung).
  const p = [];
  for (let x = 42; x <= 84; x += 3) p.push([x, CY + Math.sin(rad((x - 42) * 18 + ph)) * 5]);
  s.add(polyline(p, G2, 2.2), polyline(p.map(([x, y]) => [x, 2 * CY - y]), G1, 1.4, { op: 0.8 }));
  s.add(poly([[86, CY - 6], [98, CY], [86, CY + 6], [89, CY]], G0, { sw: 2.5 }));
  s.add(poly([[40, CY], [34, CY - 6], [44, CY - 2]], G2, { sw: 1.6 }), poly([[40, CY], [34, CY + 6], [44, CY + 2]], G2, { sw: 1.6 }));
  return s.toString();
}

// ======================================================================= KIM
// Khiên Sao — khiên sao 5 cánh bạc-vàng dựng trước mặt (nhìn nghiêng), xoay chậm, viền tia cyan; chớp nhẹ khung 2.
function starShieldKim(i) {
  const s = new Svg(128);
  const cx = 96, cy = 66, R = 30, sx = 0.46;
  const rot = -90 + i * 12;
  const sq = (pts) => pts.map(([x, y]) => [cx + (x - cx) * sx, y]);
  s.add(s.glow(cx, cy, R + 8, C.gold, 0.35 + (i === 2 ? 0.2 : 0), R + 12));
  s.add(poly(sq(star(cx, cy, R, R * 0.48, 5, rot)), K2, { sw: 3.5 }));
  s.add(poly(sq(star(cx, cy, R * 0.72, R * 0.34, 5, rot)), C.gold, { sw: 1.5 }));
  s.add(poly(sq(star(cx, cy, R * 0.34, R * 0.16, 5, rot)), C.white, { sw: 0 }));
  s.add(ellipse(cx, cy, R * sx + 4, R + 4, 'none', { sw: 1.6, stroke: C.cyan, op: 0.6, dash: '5 6' }));
  if (i % 2 === 0) {
    const a = rad(rot + 36);
    const p = bolt(cx + Math.cos(a) * R * sx, cy + Math.sin(a) * R, cx + Math.cos(a) * (R * sx + 10), cy + Math.sin(a) * (R + 10), 3, 2.5, i + 1);
    s.add(polyline(p, C.cyan, 2), polyline(p, C.white, 0.8));
  }
  return s.toString();
}

// Khiên Sao · tia trả đòn (đạn) — tia sao vàng thẳng, đầu sao 4 cánh, lõi trắng.
function starCounter(i) {
  const s = new Svg(128);
  const pulse = [0, 1, 2, 1][i];
  s.add(s.glow(70, CY, 36, C.gold, 0.4, 10));
  s.add(rect(26, CY - 4 - pulse * 0.5, 66, 8 + pulse, C.gold, { op: 0.75 }), rect(30, CY - 1.5, 62, 3, C.white));
  s.add(poly(star(96, CY, 12 + pulse, 3.5, 4, i * 22), C.gold, { sw: 2.2 }), circle(96, CY, 3, C.white));
  for (const x of [40, 58]) s.add(poly(star(x, CY + (x === 40 ? -7 : 7), 3, 1, 4), K1, { sw: 0, op: 0.8 }));
  return s.toString();
}

// Chém Kim — nhát kiếm bạc quét 360° (cung bán nguyệt dài dần), tia kim loại văng ra mép, chớp đầu.
function steelSweep(i) {
  const s = new Svg(128);
  const op = [1, 1, 1, 1, 0.6, 0.25][i];
  const sweep = [90, 200, 300, 360, 360, 360][i];
  const a0 = -90 + i * 40;
  const R = [ZR * 0.6, ZR * 0.8, ZR * 0.92, ZR, ZR, ZR][i];
  const arc = (r, w, col, o) => {
    const p = [];
    for (let k = 0; k <= 24; k++) {
      const a = rad(a0 + (sweep * k) / 24);
      p.push([CX + Math.cos(a) * r, CY + Math.sin(a) * r]);
    }
    return polyline(p, col, w, { op: o });
  };
  s.add(s.glow(CX, CY, R + 8, K1, 0.3 * op));
  s.add(arc(R, 13, C.ink, op * 0.6), arc(R, 10, K2, op), arc(R - 1, 4, C.white, op));
  s.add(arc(R * 0.78, 3, C.cyan, op * 0.7));
  if (i <= 3) {
    const a = rad(a0 + sweep);
    const hx = CX + Math.cos(a) * R, hy = CY + Math.sin(a) * R;
    s.add(poly(star(hx, hy, 10, 2.5, 4, i * 20), C.white, { sw: 1.4 }));
  }
  if (i >= 2) {
    for (let k = 0; k < 8; k++) {
      const a = rad(k * 45 + 20);
      const d0 = R * 0.95, d1 = R * 0.95 + 4 + (i - 2) * 3;
      s.add(line(CX + Math.cos(a) * d0, CY + Math.sin(a) * d0, CX + Math.cos(a) * d1, CY + Math.sin(a) * d1, k % 2 ? C.gold : K0, 2.2, { op }));
    }
  }
  return s.toString();
}

// Hộ Thần Ánh Sáng (khiên 360°, lặp) — mái vòm vàng-trắng bao nhóm, vành vàng, hạt sáng bay lên, sao đỉnh vòm.
function lightDomeKim(i) {
  const s = new Svg(128);
  const R = 46;
  const pulse = [0, 1, 2, 2, 1, 0][i];
  s.add(s.glow(CX, CY, R + 10 + pulse, C.gold, 0.35));
  s.add(ellipse(CX, CY + 6, R, R * 0.92, '#FFF2B0', { op: 0.18 }));
  s.add(ellipse(CX, CY + 6, R, R * 0.92, 'none', { sw: 5.5, stroke: C.ink, op: 0.5 }), ellipse(CX, CY + 6, R, R * 0.92, 'none', { sw: 3, stroke: C.gold }));
  s.add(path(`M${CX - R * 0.7} ${CY - 14} Q${CX} ${CY - R - 4} ${CX + R * 0.7} ${CY - 14}`, 'none', { sw: 2, stroke: C.white, op: 0.8 }));
  s.add(ellipse(CX, CY + 6 + R * 0.6, R * 0.9, 8, C.gold, { op: 0.18 }));
  for (let k = 0; k < 6; k++) {
    const x = CX - 30 + k * 12;
    const y = CY + 30 - ((k * 11 + i * 9) % 54);
    s.add(poly(star(x, y, 3, 1, 4), k % 2 ? C.white : '#FFF2B0', { sw: 0, op: 0.9 }));
  }
  s.add(poly(star(CX, CY + 6 - R * 0.92, 7 + pulse, 2.5, 4, -90), C.white, { sw: 1.4 }));
  return s.toString();
}

// ======================================================================= THỔ
// Giáp Đá (khiên 360°, lặp) — 6 mảnh đá nổi xoay quanh thân (phối cảnh ellipse), quầng bụi nâu dưới chân.
function stoneArmor(i) {
  const s = new Svg(128);
  const R = 38;
  s.add(ellipse(CX, CY + 30, R + 4, 9, T2, { op: 0.25 }), ellipse(CX, CY + 30, R + 4, 9, 'none', { sw: 2, stroke: T1, op: 0.5, dash: '4 5' }));
  const rocks = [];
  for (let k = 0; k < 6; k++) {
    const a = rad(k * 60 + i * 10);
    rocks.push([CX + Math.cos(a) * R, CY + 4 + Math.sin(a) * R * 0.42 + Math.sin(rad(i * 60 + k * 90)) * 2, Math.sin(a), k]);
  }
  rocks.sort((a, b) => a[2] - b[2]);
  for (const [x, y, depth, k] of rocks) {
    const r = 8 + depth * 1.5;
    s.add(rock(x, y, r, depth < 0 ? T3 : T2, k * 37, { sw: 2.5 }), poly([[x - r * 0.4, y - r * 0.5], [x + r * 0.3, y - r * 0.6], [x, y - r * 0.1]], T1, { sw: 0 }));
    if (k % 2) s.add(line(x - r * 0.3, y + 1, x + r * 0.3, y + 3, '#3E2F25', 1.4));
  }
  return s.toString();
}

// Nện Đất — nắm đấm đá giáng xuống (khung 0–1), đất nứt 6 vết, bụi nâu, sóng tròn nâu lan tới mép, đá văng.
function earthSlam(i) {
  const s = new Svg(128);
  const op = [1, 1, 1, 0.9, 0.7, 0.45, 0.2][i];
  const r = [8, 20, 34, 44, 50, 54, 54][i];
  if (i >= 1) crack(s, 6, Math.min(r + 4, 50), 1, T1, op, 15);
  s.add(circle(CX, CY, r, T2, { op: 0.15 * op }));
  s.add(circle(CX, CY, r, 'none', { sw: [9, 8, 7, 6, 4, 3, 2][i] + 3, stroke: C.ink, op: op * 0.6 }), circle(CX, CY, r, 'none', { sw: [9, 8, 7, 6, 4, 3, 2][i], stroke: T1, op }));
  if (i >= 1 && i <= 5) {
    for (let k = 0; k < 7; k++) {
      const a = rad(k * 51 + 8);
      const d = r * 0.8 + 4;
      s.add(rock(CX + Math.cos(a) * d, CY + Math.sin(a) * d - Math.max(0, 6 - i * 1.5), 4.5 - i * 0.4, k % 2 ? T2 : T3, k * 30, { op }));
    }
    for (const [dx, dy] of [[-20, 10], [18, 14], [0, -16]]) s.add(circle(CX + dx * (r / 40), CY + dy * (r / 40), 5 + i * 0.6, T0, { op: 0.18 * op }));
  }
  if (i <= 1) {
    // Nắm đấm đá nhìn từ trên: khối đá 4 đốt ngón tròn + ngón cái, cổ tay đá vỡ mép.
    const y = CY - 24 + i * 18;
    s.add(poly([[CX - 10, y - 34], [CX + 9, y - 36], [CX + 12, y - 16], [CX - 12, y - 14]], T3, { sw: 2.5 }));
    s.add(poly([[CX - 17, y - 16], [CX + 17, y - 16], [CX + 18, y + 2], [CX - 18, y + 2]], T2, { sw: 3 }));
    for (const x of [-12, -4, 4, 12]) s.add(circle(CX + x, y + 2, 4.6, T2, { sw: 2.5 }), circle(CX + x - 1, y + 0.5, 1.8, T0));
    s.add(poly([[CX - 18, y - 12], [CX - 25, y - 4], [CX - 20, y + 2], [CX - 15, y - 4]], T2, { sw: 2.5 }));
    s.add(polyline([[CX - 6, y - 12], [CX + 2, y - 6], [CX + 8, y - 12]], '#3E2F25', 1.6));
    if (i === 1) flash(s, CX, CY, 20, T1);
  }
  return s.toString();
}

// Động Đất — nhiều vết nứt lan rộng, vành đất gợn sóng, đá nhỏ nảy lên nhiều nhịp, bụi; 8 khung.
function quake(i) {
  const s = new Svg(128);
  const op = [1, 1, 1, 1, 0.9, 0.7, 0.45, 0.2][i];
  const R = ZR * Math.min(1, (i + 1) / 4);
  s.add(circle(CX, CY, R, T3, { op: 0.16 * op }));
  crack(s, 11, R, 2, T1, op, (i % 2) * 6);
  const wob = [];
  for (let k = 0; k <= 40; k++) {
    const a = (k / 40) * Math.PI * 2;
    const rr = R + Math.sin(a * 9 + i) * 2.5;
    wob.push([CX + Math.cos(a) * rr, CY + Math.sin(a) * rr]);
  }
  s.add(polyline(wob, C.ink, 6, { op: op * 0.6 }), polyline(wob, T1, 3.5, { op }));
  const rnd = rng(41);
  for (let k = 0; k < 9; k++) {
    const a = rnd() * Math.PI * 2, d = rnd() * R * 0.9;
    const hop = Math.abs(Math.sin((i + k) * 1.3)) * 8;
    s.add(ellipse(CX + Math.cos(a) * d, CY + Math.sin(a) * d + 2, 3, 1, '#000', { op: 0.25 * op }));
    s.add(rock(CX + Math.cos(a) * d, CY + Math.sin(a) * d - hop, 3 + (k % 3), k % 2 ? T2 : T3, k * 40, { sw: 1.6, op }));
  }
  if (i <= 4) for (const [dx, dy] of [[-30, 20], [26, -24], [30, 22], [-24, -20]]) s.add(circle(CX + dx * (R / ZR), CY + dy * (R / ZR), 8, T0, { op: 0.25 * op }));
  if (i === 0) flash(s, CX, CY, 16, T1);
  return s.toString();
}

// Tường Đá (trụ tường, đứng trên đất) — khối đá trồi lên (vượt đà rồi khựng), rêu xám-xanh, sỏi quanh chân.
function rockPylon(i) {
  const s = new Svg(128);
  const k = [0.15, 0.5, 0.88, 1.08, 1, 1][i];
  s.add(ellipse(CX, GY, 26, 6.5, '#000', { op: 0.3 }), ellipse(CX, GY, 26, 6.5, 'none', { sw: 2, stroke: T1, op: 0.6, dash: '4 4' }));
  const block = (x, w, h, lean) => {
    const top = GY - 2 - h;
    const p = [[x - w / 2, GY - 1], [x - w / 2 + 2, top + 6], [x - w / 4 + lean, top], [x + w / 3 + lean, top + 2], [x + w / 2, top + 9], [x + w / 2, GY - 1]];
    s.add(poly(p, T2, { sw: 2.8 }));
    s.add(poly([[x + w / 3 + lean, top + 2], [x + w / 2, top + 9], [x + w / 2, GY - 1], [x + w / 6, GY - 1]], T3, { sw: 0 }));
    s.add(poly(p, 'none', { sw: 2.8 }));
    s.add(polyline([[x - w / 4, top + h * 0.35], [x, top + h * 0.45], [x + w / 5, top + h * 0.38]], '#3E2F25', 1.6));
    if (h > 16) s.add(path(`M${x - w / 2 + 2} ${top + 8} Q${x - w / 4} ${top + 2} ${x + lean} ${top + 4}`, 'none', { sw: 3, stroke: MOSS }));
  };
  block(CX - 16, 16, 30 * k, -2);
  block(CX + 16, 16, 38 * k, 2);
  block(CX, 26, 62 * k, 0);
  for (const [x, r] of [[CX - 26, 3.5], [CX + 26, 4], [CX - 8, 3]]) s.add(rock(x, GY - 2, r, T3, x, { sw: 1.4 }));
  if (i <= 2) for (const [dx, dy] of [[-18, -10], [16, -16], [2, -6]]) s.add(circle(CX + dx, GY + dy, 6 + i * 2, T0, { op: 0.35 - i * 0.08 }));
  if (i === 3) s.add(poly(star(CX, GY - 62 * k, 11, 3, 4, -90), C.white, { sw: 1.4 }));
  return s.toString();
}

// Núi Chắn · khiên (lặp) — vòng đỉnh núi đá nhọn mọc quanh bé (phối cảnh: đỉnh sau nhỏ, đỉnh trước to).
function mountainRing(i) {
  const s = new Svg(128);
  const R = 40;
  s.add(ellipse(CX, CY + 16, R + 6, 22, T3, { op: 0.3 }));
  const peaks = [];
  for (let k = 0; k < 8; k++) {
    const a = rad(k * 45 + 22.5);
    peaks.push([CX + Math.cos(a) * R, CY + 16 + Math.sin(a) * 20, Math.sin(a), k]);
  }
  peaks.sort((a, b) => a[2] - b[2]);
  for (const [x, y, d, k] of peaks) {
    const h = (20 + d * 6) * (1 + 0.04 * Math.sin(rad(i * 60 + k * 45)));
    const w = 9 + d * 2;
    s.add(poly([[x - w, y], [x - 2, y - h], [x + 2, y - h + 3], [x + w, y]], d < 0 ? T3 : T2, { sw: 2.5 }));
    s.add(poly([[x - 2, y - h], [x + 2, y - h + 3], [x + 4, y - h + 8], [x - 4, y - h + 7]], T0, { sw: 0 }));
    s.add(line(x + 2, y - h + 5, x + w * 0.6, y - 2, '#3E2F25', 1.4));
  }
  if (i % 3 === 0) s.add(poly(star(CX + 28, CY - 4, 4, 1.2, 4), T0, { sw: 0, op: 0.9 }));
  return s.toString();
}

// Núi Chắn · sóng (một lần) — gai đá nhọn bật lên trên vành sóng nâu lan tới mép, bụi + đá to văng.
function mountainBurst(i) {
  const s = new Svg(128);
  const op = [1, 1, 1, 0.9, 0.7, 0.45, 0.2][i];
  const r = [10, 22, 34, 44, 50, 54, 54][i];
  s.add(circle(CX, CY, r, T3, { op: 0.15 * op }));
  s.add(circle(CX, CY, r, 'none', { sw: 9, stroke: C.ink, op: op * 0.6 }), circle(CX, CY, r, 'none', { sw: 6, stroke: T2, op }));
  if (i >= 1 && i <= 5) {
    const h = [0, 12, 16, 14, 10, 6][i];
    for (let k = 0; k < 10; k++) {
      const a = rad(k * 36 + 18);
      const x = CX + Math.cos(a) * r, y = CY + Math.sin(a) * r;
      s.add(poly([[x - 5, y + 2], [x, y - h], [x + 5, y + 2]], k % 2 ? T1 : T2, { sw: 2, op }));
    }
    for (let k = 0; k < 4; k++) {
      const a = rad(k * 90 + 45);
      const d = r * 0.55;
      s.add(rock(CX + Math.cos(a) * d, CY + Math.sin(a) * d - (6 - i), 6 - i * 0.6, T3, k * 50, { op }));
    }
  }
  if (i <= 1) flash(s, CX, CY, 20 - i * 4, T1);
  return s.toString();
}

// ======================================================================= BĂNG
// Tia Băng (đạn) — mũi băng nhọn xanh nhạt, đuôi tinh thể kim cương mờ dần, lấp lánh.
function iceSpike(i) {
  const s = new Svg(128);
  shadow(s, 9);
  s.add(s.glow(70, CY, 28, B1, 0.4, 12));
  for (let k = 0; k < 3; k++) {
    const x = 50 - k * 10, op = 0.8 - k * 0.25;
    s.add(diamond(x, CY + ((i + k) % 2 ? -2 : 2), 4 - k, 3 - k * 0.6, B1, { sw: 1.2, op }));
  }
  const p = [[58, CY - 6], [86, CY - 3], [100, CY], [86, CY + 3], [58, CY + 6], [64, CY]];
  s.add(poly(p, B0, { sw: 2.8 }), poly([[64, CY], [100, CY], [86, CY + 3], [58, CY + 6]], B1, { sw: 0 }), poly(p, 'none', { sw: 2.8 }));
  s.add(line(66, CY - 2, 90, CY - 1, C.white, 1.4));
  if (i % 2 === 0) s.add(poly(star(80 + i * 2, CY - 6, 3, 0.9, 4), C.white, { sw: 0 }));
  return s.toString();
}

// Tia Băng · trúng — vỡ thành mảnh băng văng tỏa, bông tuyết ở tâm, sao choáng nhỏ.
function iceShatter(i) {
  const s = new Svg(128);
  const op = [1, 1, 0.85, 0.55, 0.25][i];
  const d = [4, 12, 20, 26, 30][i];
  s.add(s.glow(CX, CY, 20 + d, B1, 0.6 * op));
  for (let k = 0; k < 7; k++) {
    const a = rad(k * 51 + 12);
    const x = CX + Math.cos(a) * d, y = CY + Math.sin(a) * d + i * i * 0.6;
    s.add(g(`rotate(${k * 40 + i * 30} ${x} ${y})`, poly([[x - 4, y], [x, y - 6], [x + 4, y], [x, y + 3]], B0, { sw: 1.6, op })));
  }
  flake(s, CX, CY, [10, 9, 7, 5, 3][i], C.white, op);
  if (i >= 1 && i <= 3) s.add(poly(star(CX + 10, CY - 16, 4, 1.4, 5), C.gold, { sw: 1, op }));
  return s.toString();
}

// Bão Tuyết — bông tuyết to xoáy trong vùng, dải gió lạnh cong, mặt đất phủ sương trắng-xanh.
function blizzard(i) {
  const s = new Svg(128);
  const op = [0.7, 1, 1, 1, 0.8, 0.5, 0.25][i];
  const R = [ZR * 0.6, ZR * 0.85, ZR, ZR, ZR, ZR, ZR][i];
  s.add(circle(CX, CY, R, B0, { op: 0.22 * op }), circle(CX, CY, R, 'none', { sw: 3, stroke: B1, op: 0.85 * op }));
  s.add(...gust(CX, CY, R * 0.85, i * 30, i * 30 + 150, B0, 3, op), ...gust(CX, CY - 6, R * 0.55, 180 + i * 35, 320 + i * 35, B1, 2.4, op));
  for (let k = 0; k < 8; k++) {
    const a = rad(k * 45 + i * 22);
    const d = R * (0.3 + (k % 3) * 0.22);
    flake(s, CX + Math.cos(a) * d, CY + Math.sin(a) * d * 0.7, k % 2 ? 5 : 3.5, k % 2 ? C.white : B0, op);
  }
  for (const [x, y] of [[CX - 30, CY + 22], [CX + 26, CY + 26], [CX + 2, CY + 34]]) s.add(ellipse(x, y, 10, 3, C.white, { op: 0.5 * op }));
  if (i === 1) flash(s, CX, CY, 14, B1);
  return s.toString();
}

// ======================================================================= SÉT
// Sét Chuỗi (dải nảy kéo giãn) — tia sét tím-trắng zic-zắc thẳng từ trái sang phải, chớp ở hai đầu.
function chainBolt(i) {
  const s = new Svg(128);
  const Y = 64;
  const head = [0.45, 0.85, 1, 1, 1][i];
  const op = [1, 1, 1, 0.65, 0.3][i];
  const p = bolt(0, Y, 128 * head, Y, Math.max(3, Math.round(9 * head)), 9, i + 2);
  s.add(polyline(p, S3, 10, { op: 0.4 * op }), polyline(p, S2, 5.5, { op }), polyline(p, C.white, 2, { op }));
  if (i >= 1) {
    const q = bolt(10, Y + 4, 128 * head - 8, Y - 3, 6, 6, i + 9);
    s.add(polyline(q, S1, 1.6, { op: op * 0.8 }));
  }
  s.add(rect(0, Y - 1, 1, 2, C.white, { op: 0.02 }), rect(127, Y - 1, 1, 2, C.white, { op: 0.02 }));
  s.add(s.glow(6, Y, 14, S2, 0.7 * op));
  if (i >= 2) s.add(s.glow(122, Y, 20, S2, 0.8 * op), poly(star(122, Y, [14, 11, 7][i - 2], 3, 4, 0), C.white, { sw: 1.5, op }));
  return s.toString();
}

// Lưới Điện — lưới ô vuông tím trải trên đất trong vùng, tia điện chạy dọc đường lưới, chớp nút giao (khung cuối giữ).
function electricGrid(i) {
  const s = new Svg(128);
  const R = ZR * Math.min(1, (i + 1) / 4);
  s.add(circle(CX, CY, R, S3, { op: 0.16 }));
  const step = 14;
  const lines = [];
  for (let v = -3; v <= 3; v++) {
    const c = v * step;
    if (Math.abs(c) >= R) continue;
    const h = Math.sqrt(R * R - c * c);
    lines.push([CX + c, CY - h, CX + c, CY + h], [CX - h, CY + c, CX + h, CY + c]);
  }
  for (const [x1, y1, x2, y2] of lines) s.add(line(x1, y1, x2, y2, C.ink, 4, { op: 0.45 }), line(x1, y1, x2, y2, S2, 2, { op: 0.9 }));
  // Tia điện chạy dọc 3 đường lưới (đổi theo khung).
  if (i >= 2) {
    for (let k = 0; k < 3; k++) {
      const [x1, y1, x2, y2] = lines[(k * 3 + i * 2) % lines.length];
      const p = bolt(x1, y1, x2, y2, 6, 3.5, k + i);
      s.add(polyline(p, S1, 2.6), polyline(p, C.white, 1));
    }
  }
  for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) {
    const x = CX + a * step, y = CY + b * step;
    if (Math.hypot(x - CX, y - CY) < R - 4 && (a + b + i) % 3 === 0) s.add(circle(x, y, 2.6, C.white));
  }
  s.add(circle(CX, CY, R, 'none', { sw: 5, stroke: C.ink, op: 0.5 }), circle(CX, CY, R, 'none', { sw: 3, stroke: S2 }));
  if (i <= 1) flash(s, CX, CY, 16 - i * 3, S2);
  return s.toString();
}

// ======================================================================= THỰC VẬT
// Hạt Nổ (đạn) — hạt giống tròn xanh có đường vân xoay, chồi lá trên đỉnh, lá nhỏ bay theo đuôi.
function seedPod(i) {
  const s = new Svg(128);
  shadow(s, 9);
  s.add(s.glow(78, CY, 22, V1, 0.35));
  s.add(leaf(54, CY + 4, i * 45, V2, 0.8), leaf(44, CY - 3, i * 45 + 90, V1, 0.6));
  s.add(circle(78, CY, 11, V2, { sw: 3 }), circle(76, CY - 2, 7, V1));
  const a = rad(i * 45);
  s.add(path(`M${78 + Math.cos(a) * 10} ${CY + Math.sin(a) * 10} Q${78} ${CY} ${78 - Math.cos(a) * 10} ${CY - Math.sin(a) * 10}`, 'none', { sw: 1.8, stroke: V3 }));
  s.add(path(`M78 ${CY - 11} Q84 ${CY - 20} 90 ${CY - 16} Q84 ${CY - 12} 78 ${CY - 11}Z`, V1, { sw: 1.5 }));
  s.add(circle(74, CY - 4, 2, C.white, { op: 0.8 }));
  return s.toString();
}

// Hạt Nổ · trúng (nổ vùng) — hoa bung 8 cánh lime-xanh lan rộng, bào tử sáng văng, vòng lá tới mép.
function seedBloom(i) {
  const s = new Svg(128);
  const op = [1, 1, 1, 0.8, 0.5, 0.2][i];
  const r = [10, 24, 36, 46, 52, 54][i];
  s.add(s.glow(CX, CY, r + 10, V1, 0.5 * op));
  s.add(circle(CX, CY, r, 'none', { sw: 3, stroke: V1, op, dash: '7 4' }));
  for (let k = 0; k < 8; k++) {
    const a = rad(k * 45 + i * 6);
    const L = r * 0.7, w = r * 0.22;
    const tx = CX + Math.cos(a) * L, ty = CY + Math.sin(a) * L;
    const px = -Math.sin(a) * w, py = Math.cos(a) * w;
    s.add(path(`M${CX} ${CY} Q${CX + Math.cos(a) * L * 0.5 + px} ${CY + Math.sin(a) * L * 0.5 + py} ${tx} ${ty} Q${CX + Math.cos(a) * L * 0.5 - px} ${CY + Math.sin(a) * L * 0.5 - py} ${CX} ${CY}Z`, k % 2 ? V1 : V2, { sw: 2, op }));
  }
  s.add(circle(CX, CY, Math.max(4, r * 0.16), V0, { sw: 2, op }));
  for (let k = 0; k < 8; k++) {
    const a = rad(k * 45 + 22);
    const d = r * 0.9;
    s.add(circle(CX + Math.cos(a) * d, CY + Math.sin(a) * d - i, 2.4, k % 2 ? V0 : C.white, { op }));
  }
  if (i === 0) flash(s, CX, CY, 16, V1);
  return s.toString();
}

const GEN = {
  kit_mage_lua_30: fireRain,
  kit_mage_lua_50: volcano,
  kit_ranger_gio_30: tornadoZone,
  kit_ranger_gio_50: windStorm,
  kit_guardian_kim_10: starShieldKim,
  kit_guardian_kim_10_counter: starCounter,
  kit_guardian_tho_10: stoneArmor,
  kit_guardian_tho_20: earthSlam,
  kit_guardian_tho_30: rockPylon,
  kit_guardian_kim_40: steelSweep,
  kit_guardian_tho_40: quake,
  kit_guardian_kim_50: lightDomeKim,
  kit_guardian_tho_50: mountainBurst,
  kit_guardian_tho_50_shield: mountainRing,
  kit_mage_bang_10: iceSpike,
  kit_mage_bang_10_hit: iceShatter,
  kit_mage_set_20: chainBolt,
  kit_mage_set_30: electricGrid,
  kit_mage_lua_40: fireStorm,
  kit_mage_bang_50: blizzard,
  kit_ranger_thucvat_40: seedPod,
  kit_ranger_thucvat_40_hit: seedBloom,
  kit_ranger_gio_20: windArrow,
};

/** Thêm clip lô 1 vào bảng clip / hàm vẽ của skills_packs.mjs (không ghi đè id đã có). */
export function addSkillVfxLot1(clips, gen) {
  for (const [id, c] of Object.entries(CLIPS)) {
    if (clips[id]) throw new Error(`skill_vfx_lot1: trùng id clip ${id}`);
    clips[id] = c;
    gen[id] = GEN[id];
  }
}
export const LOT1_CLIPS = CLIPS;
export const LOT1_GEN = GEN;
