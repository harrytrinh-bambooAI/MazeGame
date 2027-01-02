// Hiệu ứng chiêu theo vũ khí Búa + Gậy 2 tay (K-251227-169, Heather DES-2): 25 chiêu `<id>_hammer` (10) + `<id>_scepter` (15) thôi mượn clip chiêu gốc.
// (Xạ thủ Súng/Nỏ/Pháo ở skill_vfx_ranger_weapon.mjs của Dom, atlas fx_skills_ranger, K-251227-170.)
// Chuẩn màu / khung / thời lượng: Docs/design/SKILL-VFX.md §2–3 (PAL dùng lại từ skill_vfx_lot1.mjs, giữ màu hệ như chiêu gốc).
// Tên clip = id chiêu; hậu tố _hit (trúng đạn), _shield (khiên của chiêu khiên + sóng), như lô 1/2.
// Dấu nhận vũ khí:
//   - Búa: mảng đất / tấm kim loại nặng, đầu búa vát góc (một khối), vòng chấn dày nhiều lớp, sao choáng vàng quay;
//   - Gậy 2 tay: cầu phép TO, chậm (đuôi ngắn, nặng), vòng phép có ký tự quay quanh, nổ lớn hai vòng.
// Hình học như lô 1/2: vùng/sóng/đòn rơi quanh tâm (64,64) r = 54; đạn ở y = 64 bay sang phải; trụ tường chân (64,112); khiên 360° tâm (64,64).
// KHÔNG sửa clip cũ / lô 1 / lô 2: chỉ THÊM mục vào CLIPS / GEN của skills_packs.mjs. 31 clip.
import { C, bolt, circle, ellipse, g, line, ngon, path, poly, polyline, rect, rng, star, Svg } from './lib.mjs';
import { PAL } from './skill_vfx_lot1.mjs';
import { addK398HammerScepter } from './skill_vfx_k398.mjs';

const ZR = 54, CX = 64, CY = 64, GY = 112;
const rad = (d) => (d * Math.PI) / 180;
const diamond = (x, y, rx, ry, fill, o = {}) => poly([[x, y - ry], [x + rx, y], [x, y + ry], [x - rx, y]], fill, o);
const [L0, L1, L2, L3] = PAL.lua;
const [B0, B1, B2, B3] = PAL.bang;
const [S0, S1, S2, S3] = PAL.set;
const [K0, K1, K2, K3] = PAL.kim;
const [T0, T1, T2, T3] = PAL.tho;
const GOLD = '#FFD23F', CYAN = '#2DE2FF', MOSS = '#6F8F4A', RUST = '#3E2F25';

const shadow = (s, rx = 10, op = 0.25) => s.add(ellipse(64, GY, rx, rx * 0.28, '#000', { op }));
const flash = (s, x, y, r, col) => s.add(s.glow(x, y, r * 1.6, col, 0.8), poly(star(x, y, r, r * 0.22, 4, -90), C.white, { sw: 1.5 }));
const ring = (s, r, col, sw, op = 1, dash) => s.add(circle(CX, CY, r, 'none', { sw: sw + 3, stroke: C.ink, op: op * 0.55 }), circle(CX, CY, r, 'none', { sw, stroke: col, op, dash }));
const rock = (x, y, r, fill, rot = 0, o = {}) => poly(ngon(x, y, r, 5, rot, r * 0.8), fill, { sw: o.sw ?? 2, op: o.op });
const flake = (s, x, y, r, col, op = 1) => {
  for (let k = 0; k < 3; k++) {
    const a = rad(k * 60);
    s.add(line(x - Math.cos(a) * r, y - Math.sin(a) * r, x + Math.cos(a) * r, y + Math.sin(a) * r, col, 1.8, { op }));
  }
  s.add(circle(x, y, r * 0.3, C.white, { op }));
};
const crack = (s, n, L, col, op = 1, a0 = 10) => {
  for (let k = 0; k < n; k++) {
    const a = rad(k * (360 / n) + a0);
    const p = [[CX + Math.cos(a) * 7, CY + Math.sin(a) * 7], [CX + Math.cos(a + 0.2) * L * 0.5, CY + Math.sin(a + 0.2) * L * 0.5], [CX + Math.cos(a - 0.06) * L, CY + Math.sin(a - 0.06) * L]];
    s.add(polyline(p, C.ink, 4.5, { op: op * 0.85 }), polyline(p, col, 1.8, { op }));
  }
};
const fade = (i, n, from = 0.6) => { const u = (i + 1) / n; return u > from ? Math.max(0.15, 1 - ((u - from) / (1 - from)) * 0.85) : 1; };

// ----------------------------------------------------------------------- dấu Búa
/** Đầu búa vát góc MỘT khối (bài học K-157: chỏm tách rời nhìn như cuộn chỉ). P = bảng màu Kim/Thổ, rot độ, cán dài len. */
function hammer(cx, cy, rot, P, sc = 1, len = 30) {
  const [p0, p1, p2, p3] = P;
  const w = 17 * sc, h = 11 * sc, b = 4 * sc;
  const head = [[-w + b, -h], [w - b, -h], [w, -h + b], [w, h - b], [w - b, h], [-w + b, h], [-w, h - b], [-w, -h + b]];
  return g(`translate(${cx} ${cy}) rotate(${rot})`,
    rect(-2.6 * sc, 0, 5.2 * sc, len * sc, '#7A5236', { sw: 2.2 }),
    rect(-3.4 * sc, len * sc - 5 * sc, 6.8 * sc, 5 * sc, p3, { sw: 1.8 }),
    poly(head, p2, { sw: 3 }),
    poly([[-w + b, -h], [w - b, -h], [w, -h + b], [-w, -h + b]], p1, { sw: 0 }),
    poly([[-w, h - b], [w, h - b], [w - b, h], [-w + b, h]], p3, { sw: 0, op: 0.7 }),
    line(-w * 0.55, -h + b + 1, -w * 0.55, h - b - 1, p3, 1.4),
    line(w * 0.55, -h + b + 1, w * 0.55, h - b - 1, p3, 1.4),
    rect(-3 * sc, -h + b + 1, 6 * sc, 2 * (h - b) - 2, p0, { sw: 0, op: 0.45 }));
}
/** Sao choáng vàng (n sao quay trên elip rx quanh (x,y)): dấu "choáng" cho trẻ chưa biết đọc. */
const stunStars = (s, x, y, rx, i, op = 1, n = 3) => {
  for (let k = 0; k < n; k++) {
    const a = rad(k * (360 / n) + i * 40);
    const px = x + Math.cos(a) * rx, py = y + Math.sin(a) * rx * 0.35;
    s.add(poly(star(px, py, 5.5, 2.2, 4, -90 + i * 15), GOLD, { sw: 1.6, op }));
  }
};
/** Tấm kim loại nặng có đinh tán (x,y tâm), w×h, nghiêng rot. */
const plate = (x, y, w, h, rot, P, op = 1) => {
  const [p0, p1, p2, p3] = P;
  const c = 3;
  return g(`translate(${x} ${y}) rotate(${rot})`,
    poly([[-w / 2 + c, -h / 2], [w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2, h / 2 - c], [w / 2 - c, h / 2], [-w / 2 + c, h / 2], [-w / 2, h / 2 - c], [-w / 2, -h / 2 + c]], p2, { sw: 2.4, op }),
    rect(-w / 2 + 2, -h / 2 + 2, w - 4, h * 0.28, p1, { sw: 0, op }),
    rect(-w / 2, h / 2 - 2.5, w, 1.6, CYAN, { sw: 0, op: 0.8 * op }),
    circle(-w / 2 + 3.5, -h / 2 + 3.5, 1.3, p3, { op }), circle(w / 2 - 3.5, -h / 2 + 3.5, 1.3, p3, { op }),
    circle(-w / 2 + 3.5, h / 2 - 5, 1.3, p3, { op }), circle(w / 2 - 3.5, h / 2 - 5, 1.3, p3, { op }));
};
/** Mảng đất trồi (phiến đá nghiêng nhọn) chân (x,y) cao h. */
const slab = (x, y, w, h, lean, P, op = 1) => {
  const [, p1, p2, p3] = P;
  return [
    poly([[x - w, y], [x - w * 0.6 + lean, y - h], [x + w * 0.5 + lean, y - h * 0.86], [x + w, y]], p2, { sw: 2.4, op }),
    poly([[x - w * 0.6 + lean, y - h], [x + w * 0.5 + lean, y - h * 0.86], [x + w * 0.2 + lean, y - h * 0.62], [x - w * 0.4 + lean, y - h * 0.74]], p1, { sw: 0, op }),
    poly([[x + w * 0.1, y], [x + w * 0.5 + lean, y - h * 0.86], [x + w, y]], p3, { sw: 0, op: 0.55 * op }),
  ];
};

// ----------------------------------------------------------------------- dấu Gậy 2 tay
/** Vòng phép: vòng đôi + 8 ký tự hình thoi quay; dấu nhận chiêu Gậy 2 tay. */
const magicCircle = (s, cx, cy, r, P, i, op = 1, ry = r) => {
  const [p0, p1, p2] = P;
  s.add(ellipse(cx, cy, r, ry, 'none', { sw: 5, stroke: C.ink, op: op * 0.45 }), ellipse(cx, cy, r, ry, 'none', { sw: 2.2, stroke: p1, op }));
  s.add(ellipse(cx, cy, r * 0.8, ry * 0.8, 'none', { sw: 1.4, stroke: p2, op: op * 0.8, dash: '5 4' }));
  for (let k = 0; k < 8; k++) {
    const a = rad(k * 45 + i * 12);
    s.add(diamond(cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * ry * 0.9, 2.4, 3.6, k % 2 ? p0 : p1, { sw: 1.2, op }));
  }
};
/** Cầu phép to (đạn Gậy): quầng + cầu r + lõi; vòng ký tự quay nghiêng quanh cầu. */
const bigOrb = (s, x, y, r, P, i, body) => {
  const [p0, p1, p2] = P;
  s.add(s.glow(x, y, r * 2, p2, 0.55));
  if (body) body();
  s.add(circle(x, y, r, p2, { sw: 3.2 }), circle(x + 1, y - 1, r * 0.68, p1), circle(x + 2, y - 3, r * 0.34, p0));
  const tilt = 0.32;
  s.add(ellipse(x, y, r + 7, (r + 7) * tilt, 'none', { sw: 4.2, stroke: C.ink, op: 0.5 }), ellipse(x, y, r + 7, (r + 7) * tilt, 'none', { sw: 1.8, stroke: p0 }));
  for (let k = 0; k < 4; k++) {
    const a = rad(k * 90 + i * 22);
    s.add(diamond(x + Math.cos(a) * (r + 7), y + Math.sin(a) * (r + 7) * tilt, 2, 3, p1, { sw: 1 }));
  }
};
/** Nổ lớn Gậy: hai vòng (chậm, rộng tới r54) + vòng phép tan + mảnh theo kiểu kind. */
function bigBlast(P, i, n, kind) {
  const [p0, p1, p2, p3] = P;
  const s = new Svg(128);
  const u = (i + 1) / n;
  const r = ZR * (0.3 + 0.7 * u);
  const op = fade(i, n, 0.55);
  s.add(s.glow(CX, CY, r + 14, p2, 0.6 * op));
  s.add(circle(CX, CY, r, p3, { op: 0.18 * op }));
  ring(s, r, p1, 3.2, op);
  ring(s, r * 0.62, p2, 2.4, op * 0.9);
  magicCircle(s, CX, CY, Math.min(ZR, r + 4), P, i, op * 0.5);
  const rnd = rng(7 + kind.length);
  for (let k = 0; k < 10; k++) {
    const a = rad(k * 36 + rnd() * 14), L = r * (k % 2 ? 0.72 : 0.96);
    const x = CX + Math.cos(a) * L, y = CY + Math.sin(a) * L;
    if (kind === 'ice') s.add(g(`rotate(${(a * 180) / Math.PI + 90} ${x} ${y})`, poly([[x, y - 8], [x + 3.5, y], [x, y + 5], [x - 3.5, y]], k % 2 ? p0 : p1, { sw: 1.8, op })));
    else if (kind === 'zap') { const b = bolt(CX + Math.cos(a) * r * 0.3, CY + Math.sin(a) * r * 0.3, x, y, 4, 3.5, k); s.add(polyline(b, C.ink, 4.4, { op }), polyline(b, k % 2 ? p1 : C.white, 2, { op })); }
    else if (kind === 'chain') { const deg = (a * 180) / Math.PI; for (const f of [0.45, 0.75]) { const lx = CX + Math.cos(a) * L * f, ly = CY + Math.sin(a) * L * f; s.add(g(`rotate(${deg} ${lx} ${ly})`, ellipse(lx, ly, 6, 3.2, 'none', { sw: 4.4, stroke: C.ink, op: op * 0.6 }), ellipse(lx, ly, 6, 3.2, 'none', { sw: 2, stroke: k % 2 ? p1 : p0, op }))); } s.add(poly(star(x, y, 4, 1.4, 4), C.white, { sw: 1, op })); }
    else if (kind === 'magma') s.add(rock(x, y, 4.5, k % 2 ? T3 : RUST, k * 33, { op }), circle(x, y, 1.6, p1, { op }));
    else s.add(poly([[CX + Math.cos(a - 0.2) * L * 0.55, CY + Math.sin(a - 0.2) * L * 0.55], [x, y], [CX + Math.cos(a + 0.2) * L * 0.55, CY + Math.sin(a + 0.2) * L * 0.55]], k % 2 ? p1 : p2, { sw: 2, op }));
  }
  if (i <= 1) flash(s, CX, CY, 18 + i * 6, p1);
  s.add(circle(CX, CY, r * 0.25 * (1 - u * 0.6), p0, { op }));
  return s.toString();
}

// ======================================================================= BÚA · KIM
// Giáp Búa Kim (khiên 360°, lặp) — K-251230-522 (H-40 L05): khớp icon «khung lục giác năng lượng + búa».
// H-Kim: 6 TẤM GIÁP LỤC GIÁC thép, viền năng lượng cyan, nối nhau bằng mạch cyan thành vòm giáp; K-Búa: vòng nện tròn dưới chân
// (vành thép dày + sóng cyan lan theo khung). Vật chỉ nằm trên vành elip, tấm phía trước thấp/mờ hơn để không che bé ở tâm.
function hammerKimShield(i) {
  const s = new Svg(128);
  const R = 44, Y = CY + 6;
  s.add(s.glow(CX, Y, R + 8, CYAN, 0.16));
  // vòng nện dưới chân: vành thép + sóng cyan lan ra (2 nhịp trong 6 khung)
  s.add(ellipse(CX, CY + 32, R + 2, 10, K3, { op: 0.35 }), ellipse(CX, CY + 32, R + 2, 10, 'none', { sw: 5, stroke: C.ink, op: 0.5 }), ellipse(CX, CY + 32, R + 2, 10, 'none', { sw: 2.6, stroke: K1 }));
  const w = ((i % 3) + 1) / 3;
  s.add(ellipse(CX, CY + 32, R * (0.55 + 0.5 * w), 10 * (0.55 + 0.5 * w), 'none', { sw: 2.2, stroke: CYAN, op: 1 - w * 0.75 }));
  const ps = [];
  for (let k = 0; k < 6; k++) { const a = rad(k * 60 + 30 + i * 10); ps.push([CX + Math.cos(a) * R, Y + Math.sin(a) * R * 0.42, Math.sin(a), Math.cos(a)]); }
  // mạch năng lượng nối các tấm (vòm giáp), vẽ trước các tấm
  const ring6 = [...ps].sort((p, q) => Math.atan2(p[2], p[3]) - Math.atan2(q[2], q[3]));
  for (let k = 0; k < 6; k++) {
    const [x0, y0, d0] = ring6[k], [x1, y1, d1] = ring6[(k + 1) % 6];
    const op = d0 + d1 < 0 ? 0.45 : 0.9;
    s.add(line(x0, y0 - 14, x1, y1 - 14, C.ink, 4, { op: op * 0.5 }), line(x0, y0 - 14, x1, y1 - 14, CYAN, 1.8, { op }));
  }
  ps.sort((p, q) => p[2] - q[2]);
  for (const [x, y, d, c] of ps) {
    const back = d < 0, op = back ? 0.62 : 0.92; // tấm phía trước hơi trong để bé vẫn đọc được
    const rr = 15 + d * 3, sx = 0.55 + 0.45 * Math.abs(d); // nhìn nghiêng ở hai bên → hẹp lại
    const hx = (r, rot = -90) => ngon(0, 0, r, 6, rot).map(([u, v]) => [u * sx, v]);
    s.add(g(`translate(${x.toFixed(1)} ${(y - 10).toFixed(1)}) rotate(${(-c * 6).toFixed(1)})`,
      poly(hx(rr + 3.2), 'none', { sw: 2.6, stroke: CYAN, op: op * 0.85 }),
      poly(hx(rr), K2, { sw: 2.4, op }),
      poly(hx(rr * 0.62), K1, { sw: 0, op }),
      poly(hx(rr * 0.3), back ? K3 : C.white, { sw: 1.2, op })));
  }
  // chớp sao 4 cánh chạy quanh vòm (như dấu sao của icon)
  const ga = rad(-60 + i * 60), gx = CX + Math.cos(ga) * R, gy = Y - 14 + Math.sin(ga) * R * 0.42;
  s.add(s.glow(gx, gy, 8, CYAN, 0.6), poly(star(gx, gy, 6, 1.6, 4, -90), C.white, { sw: 1.2 }));
  return s.toString();
}
// Búa Lao (lao, 6 khung) — đầu búa thép to đi đầu sang phải, vạch tốc độ, vòng chấn ở mũi; khung 3–5 sao choáng.
function hammerKimDash(i) {
  const s = new Svg(128);
  const x = 70 + i * 3;
  for (let k = 0; k < 5; k++) { const y = CY - 16 + k * 8, x0 = 10 + ((k + i) % 3) * 6; s.add(line(x0, y, x - 22, y, C.ink, 4.5, { op: 0.45 }), line(x0, y, x - 22, y, k % 2 ? K1 : CYAN, 2.2, { op: 0.9 })); }
  if (i >= 2) { const r = 10 + (i - 2) * 9; s.add(ellipse(x + 18, CY, r * 0.5, r, 'none', { sw: 6, stroke: C.ink, op: 0.5 * fade(i, 6) }), ellipse(x + 18, CY, r * 0.5, r, 'none', { sw: 3, stroke: K1, op: fade(i, 6) })); }
  s.add(s.glow(x + 8, CY, 26, CYAN, 0.35));
  s.add(hammer(x, CY, -90, PAL.kim, 1.25, 26));
  if (i <= 1) flash(s, x + 22, CY, 12, K1);
  if (i >= 3) stunStars(s, x + 20, CY - 26, 12, i);
  shadow(s, 16);
  return s.toString();
}
// Búa Neo (trụ tường, 6 khung, giữ cuối) — búa thép khổng lồ cắm ngược xuống đất làm cọc, cán dựng, nứt đất cyan.
function hammerKimAnchor(i) {
  const s = new Svg(128);
  const drop = [-60, -26, 0, 0, 0, 0][i];
  const bury = 112 - 6;
  s.add(ellipse(64, GY, 30, 7, K3, { op: 0.35 }));
  if (i >= 2) for (const [dx, dy] of [[-24, 2], [-14, 5], [14, 5], [24, 2]]) s.add(polyline([[64 + dx * 0.4, GY], [64 + dx, GY + dy * 0.4], [64 + dx * 1.15, GY - 1]], C.ink, 4), polyline([[64 + dx * 0.4, GY], [64 + dx, GY + dy * 0.4], [64 + dx * 1.15, GY - 1]], CYAN, 1.6));
  s.add(hammer(64, bury - 10 + drop, 180, PAL.kim, 1.6, 50));
  s.add(rect(46, bury - 6 + drop, 36, 4, CYAN, { sw: 0, op: 0.7 }));
  if (i === 2) flash(s, 64, GY - 6, 18, K1);
  if (i >= 3) s.add(poly(star(64, bury - 86, 4, 1.4, 4), GOLD, { sw: 1, op: i % 2 ? 1 : 0.5 }));
  return s.toString();
}
// Búa Kim Bổ (sóng, 8 khung) — búa thép rất to bổ từ trên (khung 0–1), 2 vòng chấn bạc dày, mảnh thép văng, sao choáng.
function hammerKimCleave(i) {
  const s = new Svg(128);
  const op = fade(i, 8, 0.6);
  const r = [6, 18, 30, 40, 47, 52, 54, 54][i];
  if (i >= 1) {
    s.add(circle(CX, CY, r, K3, { op: 0.16 * op }));
    ring(s, r, K1, [8, 7, 6, 5, 4, 3, 2.5, 2][i], op);
    ring(s, r * 0.66, GOLD, 2.4, op * 0.8);
    crack(s, 8, Math.min(r, 50), CYAN, op, 20);
    for (let k = 0; k < 8; k++) { const a = rad(k * 45 + 10), d = r * 0.86, x = CX + Math.cos(a) * d, y = CY + Math.sin(a) * d; s.add(g(`rotate(${k * 45 + 10} ${x} ${y})`, poly([[x - 5, y], [x + 6, y - 2], [x + 2, y + 3]], k % 2 ? K1 : K2, { sw: 1.8, op }))); }
  }
  if (i <= 1) { s.add(hammer(CX, CY - 30 + i * 22, 0, PAL.kim, 1.7 - i * 0.2, 30)); if (i === 1) flash(s, CX, CY, 22, K1); }
  if (i >= 3) stunStars(s, CX, CY - 4, r * 0.45, i, op);
  return s.toString();
}
// Búa Hộ Thần (khiên 360°, lặp) — vòm lưới thép vàng-bạc, 4 đầu búa nhỏ quay trên vành, hạt sáng vàng bay lên (hồi máu đội).
function hammerKimGuard(i) {
  const s = new Svg(128);
  const R = 44;
  const dome = `M${CX - R} ${CY + 26} Q${CX - R} ${CY - 38} ${CX} ${CY - 40} Q${CX + R} ${CY - 38} ${CX + R} ${CY + 26}`;
  s.add(s.glow(CX, CY + 6, R + 8, GOLD, 0.3));
  s.add(path(dome, 'none', { sw: 6, stroke: C.ink, op: 0.45 }), path(dome, GOLD, { sw: 2.6, stroke: GOLD, op: 0.18 }), path(dome, 'none', { sw: 2.6, stroke: K1 }));
  for (const f of [-0.5, 0, 0.5]) s.add(path(`M${CX + f * R * 1.6} ${CY + 26} Q${CX + f * R * 1.1} ${CY - 30} ${CX} ${CY - 40}`, 'none', { sw: 1.6, stroke: K1, op: 0.7 }));
  s.add(ellipse(CX, CY + 26, R, 10, 'none', { sw: 5.5, stroke: C.ink, op: 0.5 }), ellipse(CX, CY + 26, R, 10, 'none', { sw: 3, stroke: GOLD }));
  const hs = [];
  for (let k = 0; k < 4; k++) { const a = rad(k * 90 + i * 15); hs.push([CX + Math.cos(a) * R, CY + 26 + Math.sin(a) * 10, Math.sin(a)]); }
  hs.sort((a, b) => a[2] - b[2]);
  for (const [x, y, d] of hs) s.add(hammer(x, y - 6, 0, PAL.kim, 0.42 + d * 0.06, 14));
  for (let k = 0; k < 5; k++) { const x = CX - 30 + k * 15, y = CY + 18 - ((i * 9 + k * 13) % 50); s.add(poly(star(x, y, 3.2, 1.1, 4), k % 2 ? GOLD : C.white, { sw: 0.8, op: 0.9 })); }
  return s.toString();
}

// ======================================================================= BÚA · THỔ
// Giáp Đá Nặng (khiên 360°, lặp) — 8 khối đá vuông to (nặng hơn mảnh đá của Giáp Đá) đứng thành vòng quanh thân, xoay chậm, vết nứt sáng, bụi chân.
function hammerThoShell(i) {
  const s = new Svg(128);
  const R = 44;
  s.add(ellipse(CX, CY + 30, R + 4, 10, T2, { op: 0.3 }), ellipse(CX, CY + 30, R + 4, 10, 'none', { sw: 2, stroke: T1, op: 0.5, dash: '5 5' }));
  const bs = [];
  for (let k = 0; k < 8; k++) { const a = rad(k * 45 + i * 7.5); bs.push([CX + Math.cos(a) * R, CY + 26 + Math.sin(a) * R * 0.3, Math.sin(a), k]); }
  bs.sort((a, b) => a[2] - b[2]);
  const glowOp = 0.55 + 0.35 * Math.sin(rad(i * 60));
  for (const [x, y, d, k] of bs) {
    const w = 15 + d * 2, h = (d > 0.3 ? 16 : 26) + (k % 2) * 4, op = d < 0 ? 0.8 : 1;
    s.add(poly([[x - w / 2, y], [x - w / 2 + 1, y - h], [x + w / 2 - 1, y - h - 2], [x + w / 2, y]], d < 0 ? T3 : T2, { sw: 2.6, op }));
    s.add(poly([[x - w / 2 + 1, y - h], [x + w / 2 - 1, y - h - 2], [x + w / 2 - 3, y - h + 4], [x - w / 2 + 3, y - h + 5]], T1, { sw: 0, op }));
    if (k % 2) s.add(polyline([[x - 2, y - h + 7], [x + 2, y - h * 0.55], [x - 1, y - 3]], T0, 1.6, { op: glowOp * op }));
    if (k % 3 === 0) s.add(rect(x - w / 2 + 2, y - h * 0.45, 3, 5, MOSS, { sw: 0, op: 0.7 * op }));
  }
  for (let k = 0; k < 3; k++) s.add(circle(CX - 34 + ((i * 7 + k * 30) % 68), CY + 36 - (k % 2) * 3, 3.5, T0, { op: 0.3 }));
  return s.toString();
}
// Chấn Địa (sóng, 8 khung) — búa đá nện (khung 0–1), vòng chấn nâu dày rộng, phiến đất trồi quanh vành, sao choáng.
function hammerThoSlam(i) {
  const s = new Svg(128);
  const op = fade(i, 8, 0.6);
  const r = [6, 18, 30, 40, 48, 52, 54, 54][i];
  if (i >= 1) {
    s.add(circle(CX, CY, r, T3, { op: 0.18 * op }));
    crack(s, 7, Math.min(r, 50), T0, op, 8);
    ring(s, r, T1, [9, 8, 7, 6, 5, 4, 3, 2][i], op);
    ring(s, r * 0.7, T2, 3, op * 0.8);
    for (let k = 0; k < 7; k++) { const a = rad(k * 51 + 20), d = r * 0.9, h = Math.min(14, 4 + i * 2.5) * (k % 2 ? 0.8 : 1); s.add(...slab(CX + Math.cos(a) * d, CY + Math.sin(a) * d + 4, 5, h, k % 2 ? -2 : 2, PAL.tho, op)); }
  }
  if (i <= 1) { s.add(hammer(CX, CY - 30 + i * 22, 0, PAL.tho, 1.6, 28)); if (i === 1) flash(s, CX, CY, 20, T1); }
  if (i >= 3) stunStars(s, CX, CY - 6, r * 0.42, i, op);
  return s.toString();
}
// Tường Búa Đá (trụ tường, 6 khung, giữ cuối) — khối đá vuông to bị búa nện xuống, mặt trên dấu búa, đá vụn chân, sao choáng ngắn.
function hammerThoWall(i) {
  const s = new Svg(128);
  const h = [10, 40, 66, 62, 64, 64][i];
  const top = GY - h;
  s.add(ellipse(64, GY, 30, 7, T3, { op: 0.4 }));
  s.add(poly([[38, GY], [40, top + 6], [46, top], [84, top - 2], [90, top + 6], [90, GY]], T2, { sw: 3 }));
  s.add(poly([[46, top], [84, top - 2], [90, top + 6], [40, top + 6]], T1, { sw: 0 }));
  s.add(poly([[74, top + 6], [90, top + 6], [90, GY], [76, GY]], T3, { sw: 0, op: 0.55 }));
  s.add(polyline([[50, top + 14], [58, top + 26], [54, top + 40]], RUST, 1.8), polyline([[80, top + 18], [72, top + 34]], RUST, 1.6));
  s.add(poly([[56, top + 1], [72, top], [70, top + 4], [58, top + 5]], T3, { sw: 1.2 }));
  s.add(rect(42, top + 28, 4, 8, MOSS, { sw: 0, op: 0.7 }));
  for (const [dx, r] of [[-30, 5], [-22, 3.5], [28, 4.5], [34, 3]]) s.add(rock(64 + dx, GY - 2, r, T3, dx * 7, { sw: 1.6 }));
  if (i === 2) { flash(s, 64, top, 16, T1); s.add(hammer(64, top - 20, 0, PAL.tho, 0.9, 16)); }
  if (i === 2 || i === 3) stunStars(s, 64, top - 8, 22, i);
  return s.toString();
}
// Địa Chấn (sóng, 8 khung) — mặt đất vỡ thành mảng nghiêng, 3 vòng chấn gợn, tảng đá lớn trồi ở mép, sao choáng nhiều.
function hammerThoQuake(i) {
  const s = new Svg(128);
  const op = fade(i, 8, 0.62);
  const R = ZR * Math.min(1, (i + 1) / 4);
  s.add(circle(CX, CY, R, T3, { op: 0.2 * op }));
  for (let k = 0; k < 6; k++) {
    const a0 = rad(k * 60 + 8), a1 = rad(k * 60 + 60), r0 = R * 0.3, tilt = Math.sin((i + k) * 1.4) * 3;
    s.add(poly([[CX + Math.cos(a0) * r0, CY + Math.sin(a0) * r0], [CX + Math.cos(a0) * R * 0.92, CY + Math.sin(a0) * R * 0.92 - tilt], [CX + Math.cos(a1 - 0.14) * R * 0.92, CY + Math.sin(a1 - 0.14) * R * 0.92 + tilt], [CX + Math.cos(a1 - 0.14) * r0, CY + Math.sin(a1 - 0.14) * r0]], k % 2 ? T2 : T3, { sw: 2.2, op: op * 0.85 }));
  }
  for (const f of [1, 0.7, 0.42]) {
    const wob = [];
    for (let k = 0; k <= 40; k++) { const a = (k / 40) * Math.PI * 2, rr = R * f + Math.sin(a * 8 + i + f * 5) * 2.4; wob.push([CX + Math.cos(a) * rr, CY + Math.sin(a) * rr]); }
    s.add(polyline(wob, C.ink, 6, { op: op * 0.55 }), polyline(wob, f === 1 ? T1 : T0, 3, { op }));
  }
  if (i >= 2) for (let k = 0; k < 5; k++) { const a = rad(k * 72 + 30), d = R * 0.98; s.add(...slab(CX + Math.cos(a) * d, CY + Math.sin(a) * d + 5, 7, Math.min(18, (i - 1) * 4), 2, PAL.tho, op)); }
  if (i <= 1) flash(s, CX, CY, 18, T1);
  if (i >= 3) stunStars(s, CX, CY, R * 0.5, i, op, 4);
  return s.toString();
}
// Núi Đổ · khiên (khiên 360°, lặp) — vương miện đá nhọn bao quanh (6 mỏm đá, mỏm phía trước thấp để thấy bé), vành bụi đất.
function hammerThoRampart(i) {
  const s = new Svg(128);
  const R = 42;
  s.add(ellipse(CX, CY + 28, R + 4, 10, T2, { op: 0.3 }));
  const sp = [];
  for (let k = 0; k < 6; k++) { const a = rad(k * 60 + i * 8); sp.push([CX + Math.cos(a) * R, CY + 28 + Math.sin(a) * 10, Math.sin(a), k]); }
  sp.sort((a, b) => a[2] - b[2]);
  for (const [x, y, d, k] of sp) s.add(...slab(x, y, 9 + d * 1.5, (d > 0.3 ? 20 : 36) + (k % 2) * 6, k % 2 ? -3 : 3, PAL.tho, d < 0 ? 0.78 : 1));
  s.add(rect(CX - R * 0.6, CY + 18, 5, 6, MOSS, { sw: 0, op: 0.6 }));
  return s.toString();
}
// Núi Đổ · sóng (8 khung) — 3 đỉnh núi đá rơi xuống vùng (khung 0–2), vỡ thành vòng đá + vòng chấn dày, bụi, sao choáng.
function hammerThoCollapse(i) {
  const s = new Svg(128);
  const op = fade(i, 8, 0.6);
  const PEAKS = [[CX - 24, CY + 6], [CX + 22, CY - 4], [CX, CY + 22]];
  if (i <= 2) {
    for (const [k, [px, py]] of PEAKS.entries()) {
      const y = py + [-37, -26, 0][i], w = 14 - k * 2;
      s.add(ellipse(px, py + 6, w, w * 0.3, '#000', { op: 0.2 + i * 0.1 }));
      s.add(poly([[px - w, y + 14], [px - 3, y - 18], [px + 3, y - 20], [px + w, y + 14]], k % 2 ? T3 : T2, { sw: 2.6 }), poly([[px - 3, y - 18], [px + 3, y - 20], [px + 6, y - 8], [px - 5, y - 6]], T0, { sw: 0 }));
    }
    if (i === 2) flash(s, CX, CY + 6, 22, T1);
  } else {
    const r = ZR * Math.min(1, (i - 1) / 4);
    s.add(circle(CX, CY, r, T3, { op: 0.18 * op }));
    crack(s, 9, r, T0, op, 15);
    ring(s, r, T1, Math.max(2, 9 - i), op);
    for (let k = 0; k < 10; k++) { const a = rad(k * 36 + 5), d = r * (k % 2 ? 0.6 : 0.88); s.add(rock(CX + Math.cos(a) * d, CY + Math.sin(a) * d - Math.max(0, 8 - i), 4 + (k % 3), k % 2 ? T2 : T3, k * 37, { op })); }
    for (const [dx, dy] of [[-26, 16], [22, -20], [24, 20]]) s.add(circle(CX + dx, CY + dy, 9, T0, { op: 0.22 * op }));
    stunStars(s, CX, CY - 4, r * 0.45, i, op, 4);
  }
  return s.toString();
}

// ======================================================================= GẬY 2 TAY · ĐẠN + TRÚNG
// Cầu Lửa Khổng Lồ — cầu lửa r20 vương miện lửa phía sau, vòng phép quay; trúng = nổ lửa lớn hai vòng tới r54.
function scepterFireOrb(i) {
  const s = new Svg(128);
  shadow(s, 16);
  bigOrb(s, 76, CY, 20, PAL.lua, i, () => {
    for (let k = 0; k < 5; k++) { const dy = (k - 2) * 7, tail = 22 - ((i + k) % 3) * 4; s.add(path(`M70 ${CY + dy * 0.5 - 6} Q48 ${CY + dy - 4} ${tail} ${CY + dy * 1.4} Q48 ${CY + dy + 6} 70 ${CY + dy * 0.5 + 6}Z`, k % 2 ? L1 : L2, { sw: 2.2, op: 0.95 })); }
  });
  return s.toString();
}
const scepterFireOrbHit = (i) => bigBlast(PAL.lua, i, 7, 'fire');
// Tia Băng Nặng — khối tinh thể băng bát giác r19, mảnh băng xoay quanh, vệt sương ngắn; trúng = băng vỡ mảnh nhọn.
function scepterIceOrb(i) {
  const s = new Svg(128);
  shadow(s, 15);
  s.add(s.glow(76, CY, 38, B2, 0.5));
  for (let k = 0; k < 3; k++) s.add(ellipse(46 - k * 12 - (i % 2) * 3, CY + (k - 1) * 6, 10 - k * 2, 5 - k, B0, { op: 0.5 - k * 0.12 }));
  s.add(poly(ngon(76, CY, 19, 8, i * 11), B2, { sw: 3.2 }), poly(ngon(77, CY - 1, 12, 8, i * 11 + 22), B1, { sw: 0 }), poly(ngon(78, CY - 3, 5, 4, 45), B0, { sw: 0 }));
  for (let k = 0; k < 4; k++) { const a = rad(k * 90 + i * 22); const x = 76 + Math.cos(a) * 27, y = CY + Math.sin(a) * 9; s.add(diamond(x, y, 2.6, 5, k % 2 ? B0 : B1, { sw: 1.4 })); }
  s.add(ellipse(76, CY, 27, 9, 'none', { sw: 1.4, stroke: B0, op: 0.7, dash: '4 3' }));
  return s.toString();
}
const scepterIceOrbHit = (i) => bigBlast(PAL.bang, i, 6, 'ice');
// Tia Sét Lớn — cầu bão tím r19 có vương miện sét dài, vòng phép; trúng = nổ điện lớn tia ngoằn ngoèo.
function scepterZapOrb(i) {
  const s = new Svg(128);
  shadow(s, 15);
  bigOrb(s, 76, CY, 19, PAL.set, i, () => {
    for (let k = 0; k < 7; k++) { const a = rad(k * 51 + i * 26), L = k % 2 ? 26 : 34; const b = bolt(76, CY, 76 + Math.cos(a) * L, CY + Math.sin(a) * L, 4, 3, k + i); s.add(polyline(b, C.ink, 4.4), polyline(b, S1, 2)); }
  });
  return s.toString();
}
const scepterZapOrbHit = (i) => bigBlast(PAL.set, i, 6, 'zap');
// Lửa Nảy Nặng — cục dung nham r16 (vỏ đá nứt, lõi lửa), vệt nảy zích-zắc dày; trúng (mỗi lần nảy) = nổ dung nham.
function scepterMagmaOrb(i) {
  const s = new Svg(128);
  shadow(s, 13);
  s.add(s.glow(76, CY, 34, L2, 0.5));
  const zz = [[62, CY], [50, CY - 10 + (i % 2) * 5], [38, CY + 9 - (i % 2) * 5], [24, CY - 6]];
  s.add(polyline(zz, C.ink, 13, { op: 0.55 }), polyline(zz, L2, 8), polyline(zz, L1, 3));
  s.add(poly(ngon(76, CY, 16, 7, i * 13), RUST, { sw: 3 }));
  for (let k = 0; k < 4; k++) { const a = rad(k * 90 + 20 + i * 13); s.add(polyline([[76, CY], [76 + Math.cos(a) * 15, CY + Math.sin(a) * 15]], L1, 2.4)); }
  s.add(circle(77, CY - 1, 7, L2), circle(78, CY - 2, 3.5, L0));
  magicCircle(s, 76, CY, 24, PAL.lua, i, 0.6, 8);
  return s.toString();
}
const scepterMagmaOrbHit = (i) => bigBlast(PAL.lua, i, 5, 'magma');
// Sét Chuỗi Nặng — cầu sét r16, 3 vòng xích điện lồng nhau quanh cầu; trúng (mỗi nảy) = nổ điện.
function scepterChainOrb(i) {
  const s = new Svg(128);
  shadow(s, 13);
  s.add(s.glow(76, CY, 34, S2, 0.55));
  for (let k = 0; k < 3; k++) { const ry = 8 + k * 6, rot = k * 60 + i * 20; s.add(g(`rotate(${rot} 76 ${CY})`, ellipse(76, CY, 26, ry, 'none', { sw: 4.2, stroke: C.ink, op: 0.45 }), ellipse(76, CY, 26, ry, 'none', { sw: 1.8, stroke: k === 1 ? S0 : S1, dash: '6 3' }))); }
  s.add(poly(ngon(76, CY, 16, 6, i * 15), S2, { sw: 3 }), circle(76, CY, 9, S1), circle(77, CY - 1, 4, S0));
  const t = bolt(56, CY, 24, CY + ((i % 2) ? -6 : 6), 5, 4, i + 2);
  s.add(polyline(t, C.ink, 5), polyline(t, S1, 2.4), polyline(t, C.white, 1));
  return s.toString();
}
const scepterChainOrbHit = (i) => bigBlast(PAL.set, i, 5, 'chain');

// ======================================================================= GẬY 2 TAY · VÙNG / TƯỜNG / SÓNG
// Vòng Băng Rộng (vùng giữ, 8 khung) — vòng phép băng to xoay, nền băng, tinh thể lớn mọc ở 6 điểm, bông tuyết giữa.
function scepterIceField(i) {
  const s = new Svg(128);
  const u = Math.min(1, (i + 1) / 5);
  const r = ZR * u;
  s.add(circle(CX, CY, r, B2, { op: 0.2 }), circle(CX, CY, r * 0.7, B1, { op: 0.12 }));
  magicCircle(s, CX, CY, r, PAL.bang, i, 1);
  for (let k = 0; k < 6; k++) { const a = rad(k * 60 + 30), d = r * 0.62, x = CX + Math.cos(a) * d, y = CY + Math.sin(a) * d + 6, h = 14 * u; s.add(poly([[x - 5, y], [x, y - h], [x + 5, y]], B1, { sw: 2 }), poly([[x, y], [x, y - h], [x + 5, y]], B2, { sw: 0, op: 0.6 })); }
  flake(s, CX, CY, 9 * u + 2, C.white);
  return s.toString();
}
// Lưới Điện Rộng (vùng giữ, 8 khung) — vòng phép tím + lục giác lưới điện lồng 2 lớp, tia sét chạy giữa các đỉnh.
function scepterZapField(i) {
  const s = new Svg(128);
  const u = Math.min(1, (i + 1) / 5);
  const r = ZR * u;
  s.add(circle(CX, CY, r, S3, { op: 0.16 }));
  magicCircle(s, CX, CY, r, PAL.set, i, 1);
  for (const [f, a0] of [[0.78, 0], [0.45, 30]]) { const p = ngon(CX, CY, r * f, 6, a0 + i * 5); s.add(poly(p, 'none', { sw: 4.6, stroke: C.ink, op: 0.45 }), poly(p, 'none', { sw: 2, stroke: S1 })); }
  const p = ngon(CX, CY, r * 0.78, 6, i * 5);
  for (let k = 0; k < 3; k++) { const a = p[k], b = p[k + 3]; const bl = bolt(a[0], a[1], b[0], b[1], 6, 3.5, k + i); s.add(polyline(bl, C.ink, 4), polyline(bl, k === i % 3 ? C.white : S1, 1.8)); }
  s.add(poly(star(CX, CY, 6 * u + 2, 2, 4), C.white, { sw: 1 }));
  return s.toString();
}
// Tường Băng Dày (trụ tường, 6 khung, giữ cuối) — khối băng nguyên tảng rộng (không nhọn mảnh như Tường Băng), vân sương, ký tự phép mờ.
function scepterIceWall(i) {
  const s = new Svg(128);
  const h = [12, 40, 64, 60, 62, 62][i];
  const top = GY - h;
  s.add(ellipse(64, GY, 32, 7, B3, { op: 0.35 }));
  s.add(poly([[36, GY], [38, top + 10], [50, top], [80, top + 2], [92, top + 12], [92, GY]], B2, { sw: 3, op: 0.95 }));
  s.add(poly([[50, top], [80, top + 2], [74, top + 16], [44, top + 14]], B1, { sw: 0 }));
  s.add(poly([[74, top + 16], [92, top + 12], [92, GY], [78, GY]], B3, { sw: 0, op: 0.45 }));
  const v = Math.min(1, h / 60); // vệt bóng co theo chiều cao tường đang mọc (K-901: trước rơi xuống dưới đất)
  s.add(line(46, top + 22 * v, 54, top + 44 * v, B0, 2, { op: 0.8 }), line(58, top + 18 * v, 62, top + 30 * v, B0, 1.6, { op: 0.7 }));
  for (let k = 0; k < 3; k++) s.add(diamond(52 + k * 12, top + h * 0.6, 2.4, 3.6, B0, { sw: 1, op: i >= 2 ? 0.8 : 0.3 }));
  if (i === 2) flash(s, 64, top + 4, 16, B1);
  for (const dx of [-30, 30]) flake(s, 64 + dx, GY - 6, 4, B0, 0.8);
  return s.toString();
}
// Sóng Nước Lớn (sóng, 7 khung) — 2 vòng sóng to cuộn bọt, vòng phép xanh dưới nước, giọt nước to bắn lên.
function scepterTide(i) {
  const s = new Svg(128);
  const op = fade(i, 7, 0.62);
  const r = ZR * (0.25 + 0.75 * ((i + 1) / 7));
  s.add(circle(CX, CY, r, B2, { op: 0.2 * op }));
  magicCircle(s, CX, CY, Math.max(12, r * 0.55), PAL.bang, i, op * 0.8);
  for (const f of [1, 0.74]) {
    const pp = [];
    for (let k = 0; k <= 48; k++) { const a = (k / 48) * Math.PI * 2, rr = r * f + Math.sin(a * 10 + i * 1.3) * 3.4; pp.push([CX + Math.cos(a) * rr, CY + Math.sin(a) * rr]); }
    s.add(polyline(pp, C.ink, 9, { op: op * 0.55 }), polyline(pp, f === 1 ? B1 : B2, 5.5, { op }), polyline(pp, B0, 1.6, { op }));
  }
  for (let k = 0; k < 8; k++) { const a = rad(k * 45 + 15), d = r + 2, x = CX + Math.cos(a) * d, y = CY + Math.sin(a) * d; s.add(path(`M${x - 3} ${y} Q${x} ${y - 9} ${x + 3} ${y}Z`, B0, { sw: 1.6, op })); }
  if (i === 0) flash(s, CX, CY, 16, B1);
  return s.toString();
}

// ======================================================================= GẬY 2 TAY · ĐÒN RƠI (mỗi đợt)
/** Khung chung đòn rơi Gậy: khung 0–2 vòng phép báo + vật rơi do drawFall(s,i), khung 3+ nổ lớn do drawBlast(s,u,op). */
function scepterStrike(i, n, P, drawFall, drawBlast) {
  const s = new Svg(128);
  if (i <= 2) {
    s.add(circle(CX, CY, ZR, P[2], { op: 0.1 + i * 0.05 }));
    magicCircle(s, CX, CY, ZR, P, i, 0.6 + i * 0.15);
    drawFall(s, i);
  } else {
    const u = (i - 2) / (n - 3);
    drawBlast(s, u, fade(i - 3, n - 3, 0.5));
  }
  return s.toString();
}
/** Thiên thạch to (x đầu, y đầu, r) rơi chéo từ trên phải, đuôi lửa dày. */
const meteor = (s, x, y, r, P) => {
  const [p0, p1, p2] = P;
  const f = Math.min(1, (y - 4) / (r * 3.2)); // đuôi dài dần khi rơi, ngọn đuôi không vượt mép trên (K-901)
  s.add(path(`M${x - r * 0.7} ${y - r * 0.7} L${x + r * 2.6 * f} ${y - r * 3.2 * f} L${x + r * 0.7} ${y + r * 0.1}Z`, p2, { sw: 2.4, op: 0.9 }));
  s.add(path(`M${x - r * 0.3} ${y - r * 0.5} L${x + r * 1.8 * f} ${y - r * 2.4 * f} L${x + r * 0.4} ${y}Z`, p1, { sw: 0 }));
  s.add(poly(ngon(x, y, r, 7, 15), RUST, { sw: 2.8 }), poly(ngon(x - 1, y + 1, r * 0.55, 6, 0), p2, { sw: 0 }), circle(x - 1, y + 1, r * 0.25, p0));
};
// Mưa Lửa Lớn — 2 thiên thạch TO (r9–11) rơi vào vòng phép, nổ 2 đĩa lửa lớn chồng nhau + vòng lan.
function scepterFireRain(i) {
  const PTS = [[CX - 16, CY - 4], [CX + 14, CY + 12]];
  return scepterStrike(i, 8, PAL.lua, (s, k) => { for (const [m, [x, y]] of PTS.entries()) meteor(s, x + (2 - k) * 11, y - (2 - k) * 14, 11 - m * 2, PAL.lua); },
    (s, u, op) => {
      for (const [m, [x, y]] of PTS.entries()) { const r = 30 * (0.4 + 0.6 * u) - m * 4; s.add(s.glow(x, y, r + 8, L2, 0.55 * op), circle(x, y, r, L2, { sw: 3, op: 0.5 * op }), circle(x, y, r * 0.6, L1, { op: 0.7 * op }), circle(x, y, r * 0.25, L0, { op })); }
      ring(s, ZR * (0.6 + 0.4 * u), L2, 3, op);
      if (u < 0.3) flash(s, CX, CY, 20, L1);
    });
}
// Bão Lửa Lớn — cột lửa xoáy KHỔNG LỒ trên vòng phép (khung 0–2 cột mọc lên), rồi bung vòng lửa + tàn.
function scepterFireStorm(i) {
  return scepterStrike(i, 8, PAL.lua, (s, k) => {
    const h = 30 + k * 24;
    for (let m = 0; m < 4; m++) { const y = CY + 20 - (h * m) / 4, w = 10 + m * 6 + k * 2; s.add(ellipse(CX + Math.sin(m + k) * 4, y, w, w * 0.35, 'none', { sw: 6, stroke: C.ink, op: 0.45 }), ellipse(CX + Math.sin(m + k) * 4, y, w, w * 0.35, 'none', { sw: 3.6, stroke: m % 2 ? L1 : L2 })); }
    s.add(s.glow(CX, CY + 4, 26, L2, 0.5));
  }, (s, u, op) => {
    const r = ZR * (0.45 + 0.55 * u);
    s.add(s.glow(CX, CY, r + 10, L2, 0.5 * op), circle(CX, CY, r, L3, { op: 0.16 * op }));
    ring(s, r, L1, 4, op); ring(s, r * 0.66, L2, 3, op);
    for (let k = 0; k < 12; k++) { const a = rad(k * 30 + u * 60), d = r * (0.4 + (k % 3) * 0.2); s.add(diamond(CX + Math.cos(a) * d, CY + Math.sin(a) * d, 2.4, 4, k % 2 ? L1 : L2, { sw: 1, op })); }
    if (u < 0.3) flash(s, CX, CY, 22, L1);
  });
}
// Mưa Sét Lớn — 2 cầu sét to rơi thẳng (khung 0–2) có tia nối trời, nổ 2 vòng điện to + tia.
function scepterZapRain(i) {
  const PTS = [[CX - 18, CY + 4], [CX + 18, CY - 6]];
  return scepterStrike(i, 8, PAL.set, (s, k) => {
    for (const [m, [x, y]] of PTS.entries()) { const yy = y - (2 - k) * 26; const b = bolt(x, -4, x, yy - 10, 5, 3, m + k); s.add(polyline(b, C.ink, 4), polyline(b, S1, 1.8)); s.add(s.glow(x, yy, 18, S2, 0.6), circle(x, yy, 10, S2, { sw: 2.8 }), circle(x, yy, 5, S0)); }
  }, (s, u, op) => {
    for (const [m, [x, y]] of PTS.entries()) {
      const r = 26 * (0.4 + 0.6 * u);
      s.add(s.glow(x, y, r + 8, S2, 0.55 * op), circle(x, y, r, 'none', { sw: 5, stroke: C.ink, op: 0.5 * op }), circle(x, y, r, 'none', { sw: 2.6, stroke: S1, op }));
      for (let k = 0; k < 6; k++) { const a = rad(k * 60 + m * 30), b = bolt(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, 3, 3, k + m); s.add(polyline(b, C.ink, 4, { op }), polyline(b, k % 2 ? S1 : C.white, 1.8, { op })); }
    }
    if (u < 0.3) flash(s, CX, CY, 20, S1);
  });
}
// Núi Lửa Khổng Lồ — MỘT thiên thạch khổng lồ (r16) rơi, hố lớn + vòng dung nham tới r54, đá nóng văng.
function scepterVolcano(i) {
  return scepterStrike(i, 8, PAL.lua, (s, k) => { meteor(s, CX + (2 - k) * 15, CY - (2 - k) * 14, 16, PAL.lua); },
    (s, u, op) => {
      const r = ZR * (0.4 + 0.6 * u);
      s.add(s.glow(CX, CY, r + 12, L2, 0.6 * op), circle(CX, CY, r, L3, { op: 0.3 * op }));
      ring(s, r, L2, 6, op); ring(s, r * 0.78, L1, 2.6, op);
      s.add(poly(ngon(CX, CY, 18, 9, 10, 13), RUST, { sw: 3, op }), poly(ngon(CX, CY, 11, 8, 0, 8), L2, { sw: 0, op }), circle(CX, CY, 5, L0, { op }));
      for (let k = 0; k < 9; k++) { const a = rad(k * 40 + 12), d = r * (0.55 + 0.35 * u); s.add(rock(CX + Math.cos(a) * d, CY + Math.sin(a) * d, 4.2, k % 2 ? T3 : RUST, k * 30, { op }), circle(CX + Math.cos(a) * d, CY + Math.sin(a) * d, 1.5, L1, { op })); }
      if (u < 0.3) flash(s, CX, CY, 24, L1);
    });
}
// Bão Tuyết Lớn — 3 tảng băng to rơi vào vòng phép, vỡ thành 3 nổ băng + bông tuyết xoáy.
function scepterBlizzard(i) {
  // Một đám trên, hai đám dưới, hơi lệch: hai trên một dưới nhìn ra trái tim (K-260101-151).
  const PTS = [[CX + 18, CY + 13], [CX - 22, CY + 8], [CX + 5, CY - 18]];
  return scepterStrike(i, 8, PAL.bang, (s, k) => {
    for (const [m, [x, y]] of PTS.entries()) { const xx = x + (2 - k) * 12, yy = y - (2 - k) * (m === 2 ? 17 : 22); s.add(line(xx + 4, yy - 6, xx + 22, yy - 30, B1, 5, { op: 0.5 }), poly(ngon(xx, yy, 9 - m, 6, k * 20), B1, { sw: 2.6 }), poly(ngon(xx, yy, 4, 4, 45), B0, { sw: 0 })); }
  }, (s, u, op) => {
    for (const [m, [x, y]] of PTS.entries()) {
      const r = 22 * (0.4 + 0.6 * u);
      s.add(s.glow(x, y, r + 6, B2, 0.5 * op), circle(x, y, r, B2, { op: 0.25 * op }));
      for (let k = 0; k < 6; k++) { const a = rad(k * 60 + m * 20), px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; s.add(g(`rotate(${k * 60 + m * 20 + 90} ${px} ${py})`, poly([[px, py - 6], [px + 2.6, py], [px, py + 4], [px - 2.6, py]], B1, { sw: 1.4, op }))); }
    }
    for (let k = 0; k < 6; k++) { const a = rad(k * 60 + u * 90); flake(s, CX + Math.cos(a) * ZR * 0.8, CY + Math.sin(a) * ZR * 0.8, 4, C.white, op); }
    if (u < 0.3) flash(s, CX, CY, 20, B1);
  });
}
// Thiên Lôi Khổng Lồ — cầu sét khổng lồ hạ xuống từ trời (cột sét dày nối), rồi nổ vòm điện to tới r54.
function scepterHeavenOrb(i) {
  return scepterStrike(i, 8, PAL.set, (s, k) => {
    const y = CY - 40 + k * 20;
    for (let m = -1; m <= 1; m++) { const b = bolt(CX + m * 8, -4, CX + m * 4, y - 10, 5, 4, m + k + 3); s.add(polyline(b, C.ink, 5), polyline(b, m ? S1 : C.white, m ? 2 : 2.6)); }
    s.add(s.glow(CX, y, 32, S2, 0.6), circle(CX, y, 18, S2, { sw: 3.2 }), circle(CX, y, 11, S1), circle(CX + 1, y - 2, 5, S0));
  }, (s, u, op) => {
    const r = ZR * (0.45 + 0.55 * u);
    s.add(s.glow(CX, CY, r + 14, S2, 0.6 * op));
    s.add(path(`M${CX - r} ${CY + 8} Q${CX - r} ${CY - r} ${CX} ${CY - r} Q${CX + r} ${CY - r} ${CX + r} ${CY + 8}Z`, S3, { sw: 3, op: 0.25 * op }));
    ring(s, r, S1, 3.6, op);
    for (let k = 0; k < 10; k++) { const a = rad(k * 36 + 8), b = bolt(CX, CY, CX + Math.cos(a) * r, CY + Math.sin(a) * r, 4, 4, k); s.add(polyline(b, C.ink, 4.4, { op }), polyline(b, k % 2 ? S1 : C.white, 2, { op })); }
    if (u < 0.3) flash(s, CX, CY, 26, S1);
  });
}

// ======================================================================= bảng clip
const CLIPS = {
  kit_guardian_kim_10_hammer: { fps: 12, loop: true, facings: ['side'], frames: 6 },
  kit_guardian_tho_10_hammer: { fps: 12, loop: true, facings: ['side'], frames: 6 },
  kit_guardian_kim_20_hammer: { fps: 18, loop: false, facings: ['side'], frames: 6 },
  kit_guardian_tho_20_hammer: { fps: 18, loop: false, facings: ['side'], frames: 8 },
  kit_guardian_kim_30_hammer: { fps: 16, loop: false, facings: ['side'], frames: 6 },
  kit_guardian_tho_30_hammer: { fps: 16, loop: false, facings: ['side'], frames: 6 },
  kit_guardian_kim_40_hammer: { fps: 18, loop: false, facings: ['side'], frames: 8 },
  kit_guardian_tho_40_hammer: { fps: 16, loop: false, facings: ['side'], frames: 8 },
  kit_guardian_kim_50_hammer: { fps: 12, loop: true, facings: ['side'], frames: 6 },
  kit_guardian_tho_50_hammer: { fps: 16, loop: false, facings: ['side'], frames: 8 },
  kit_guardian_tho_50_hammer_shield: { fps: 12, loop: true, facings: ['side'], frames: 6 },
  kit_mage_lua_10_scepter: { fps: 12, loop: true, facings: ['side'], frames: 4 },
  kit_mage_lua_10_scepter_hit: { fps: 18, loop: false, facings: ['side'], frames: 7 },
  kit_mage_bang_10_scepter: { fps: 12, loop: true, facings: ['side'], frames: 4 },
  kit_mage_bang_10_scepter_hit: { fps: 20, loop: false, facings: ['side'], frames: 6 },
  kit_mage_set_10_scepter: { fps: 12, loop: true, facings: ['side'], frames: 4 },
  kit_mage_set_10_scepter_hit: { fps: 20, loop: false, facings: ['side'], frames: 6 },
  kit_mage_lua_20_scepter: { fps: 12, loop: true, facings: ['side'], frames: 4 },
  kit_mage_lua_20_scepter_hit: { fps: 20, loop: false, facings: ['side'], frames: 5 },
  kit_mage_set_20_scepter: { fps: 12, loop: true, facings: ['side'], frames: 4 },
  kit_mage_set_20_scepter_hit: { fps: 20, loop: false, facings: ['side'], frames: 5 },
  kit_mage_bang_20_scepter: { fps: 12, loop: false, facings: ['side'], frames: 8 },
  kit_mage_set_30_scepter: { fps: 12, loop: false, facings: ['side'], frames: 8 },
  kit_mage_bang_30_scepter: { fps: 14, loop: false, facings: ['side'], frames: 6 },
  kit_mage_bang_40_scepter: { fps: 14, loop: false, facings: ['side'], frames: 7 },
  kit_mage_lua_30_scepter: { fps: 15, loop: false, facings: ['side'], frames: 8 },
  kit_mage_lua_40_scepter: { fps: 15, loop: false, facings: ['side'], frames: 8 },
  kit_mage_set_40_scepter: { fps: 15, loop: false, facings: ['side'], frames: 8 },
  kit_mage_lua_50_scepter: { fps: 14, loop: false, facings: ['side'], frames: 8 },
  kit_mage_bang_50_scepter: { fps: 15, loop: false, facings: ['side'], frames: 8 },
  kit_mage_set_50_scepter: { fps: 14, loop: false, facings: ['side'], frames: 8 },
};
const GEN = {
  kit_guardian_kim_10_hammer: hammerKimShield,
  kit_guardian_tho_10_hammer: hammerThoShell,
  kit_guardian_kim_20_hammer: hammerKimDash,
  kit_guardian_tho_20_hammer: hammerThoSlam,
  kit_guardian_kim_30_hammer: hammerKimAnchor,
  kit_guardian_tho_30_hammer: hammerThoWall,
  kit_guardian_kim_40_hammer: hammerKimCleave,
  kit_guardian_tho_40_hammer: hammerThoQuake,
  kit_guardian_kim_50_hammer: hammerKimGuard,
  kit_guardian_tho_50_hammer: hammerThoCollapse,
  kit_guardian_tho_50_hammer_shield: hammerThoRampart,
  kit_mage_lua_10_scepter: scepterFireOrb,
  kit_mage_lua_10_scepter_hit: scepterFireOrbHit,
  kit_mage_bang_10_scepter: scepterIceOrb,
  kit_mage_bang_10_scepter_hit: scepterIceOrbHit,
  kit_mage_set_10_scepter: scepterZapOrb,
  kit_mage_set_10_scepter_hit: scepterZapOrbHit,
  kit_mage_lua_20_scepter: scepterMagmaOrb,
  kit_mage_lua_20_scepter_hit: scepterMagmaOrbHit,
  kit_mage_set_20_scepter: scepterChainOrb,
  kit_mage_set_20_scepter_hit: scepterChainOrbHit,
  kit_mage_bang_20_scepter: scepterIceField,
  kit_mage_set_30_scepter: scepterZapField,
  kit_mage_bang_30_scepter: scepterIceWall,
  kit_mage_bang_40_scepter: scepterTide,
  kit_mage_lua_30_scepter: scepterFireRain,
  kit_mage_lua_40_scepter: scepterFireStorm,
  kit_mage_set_40_scepter: scepterZapRain,
  kit_mage_lua_50_scepter: scepterVolcano,
  kit_mage_bang_50_scepter: scepterBlizzard,
  kit_mage_set_50_scepter: scepterHeavenOrb,
};

addK398HammerScepter(CLIPS, GEN); // K-251229-398: vẽ lại 5 clip trùng + 10 clip dạng 2 riêng

/** Thêm clip chiêu Búa + Gậy 2 tay vào bảng clip / hàm vẽ của skills_packs.mjs (không ghi đè id đã có). */
export function addSkillVfxHammerScepter(clips, gen) {
  for (const [id, c] of Object.entries(CLIPS)) {
    if (clips[id]) throw new Error(`skill_vfx_hammer_scepter: trùng id clip ${id}`);
    clips[id] = c;
    gen[id] = GEN[id];
  }
}
export const HS_CLIPS = CLIPS;
export const HS_GEN = GEN;
