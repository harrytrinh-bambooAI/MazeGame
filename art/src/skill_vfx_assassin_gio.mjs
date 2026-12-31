// Hiệu ứng chiêu hệ GIÓ của Sát Thủ (thẻ K-251231-848) · Heather (DES-2), 01/01/2027. 5 clip, cùng bộ với skill_vfx_assassin_am.mjs.
// Họ hình: VỆT GIÓ VUỐT NHỌN bạc hà + LƯỠI ĐOẢN ĐAO bạc (Xạ Thủ cùng hệ dùng mũi tên / phễu lốc / lá → khác hình, cùng màu).
// Màu: đúng bảng PAL.gio đang dùng cho Xạ Thủ; thép lưỡi đao = AMP.s của bộ Ám. Không đặt màu mới.
// Hình học như bộ Ám: tâm (64,64), vùng r = 54, chân bóng y = 112, hướng gốc nhìn sang phải. Tên clip = id chiêu kit_assassin_gio_<mốc>.
// Mạnh dần theo mốc: 10 một nhát · 20 hai nhát · 30 vùng 4 đao xoay · 40 ba nhát nối · 50 bốn đợt đao rơi kín vùng.
// KHÔNG sửa clip cũ: chỉ THÊM mục vào CLIPS / GEN của skills_packs.mjs.
import { C, circle, ellipse, g, line, path, poly, star, Svg } from './lib.mjs';
import { PAL } from './skill_vfx_lot1.mjs';
import { AMP } from './skill_vfx_assassin_am.mjs';

const [G0, G1, G2, G3] = PAL.gio;
const CX = 64, CY = 64, ZR = 54, GY = 112;
const rad = (d) => (d * Math.PI) / 180;
const clamp = (t) => Math.max(0, Math.min(1, t));
const ease = (t) => 1 - (1 - t) * (1 - t);
const lerp = (a, b, t) => a + (b - a) * t;

/** Dải gió vuốt nhọn dọc theo các điểm: đuôi mảnh, dày nhất ở ~70 %, mũi nhọn. Có lõi trắng khi core. */
const ribbon = (pp, w, fill, { op = 1, sw = 2.2, core = false } = {}) => {
  const n = pp.length - 1, side = (k, ww) => {
    const a = pp[Math.max(0, k - 1)], b = pp[Math.min(n, k + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const t = k / n, h = (t < 0.7 ? (t / 0.7) ** 0.8 : 1 - ((t - 0.7) / 0.3) ** 2) * ww / 2;
    return [(-(b[1] - a[1]) / d) * h, ((b[0] - a[0]) / d) * h];
  };
  const shape = (ww) => {
    const l = [], r = [];
    pp.forEach(([x, y], k) => { const [nx, ny] = side(k, ww); l.push([x + nx, y + ny]); r.push([x - nx, y - ny]); });
    return [...l, ...r.reverse()];
  };
  return poly(shape(w), fill, { sw, op }) + (core ? poly(shape(w * 0.38), G0, { sw: 0, op }) : '');
};
const seg = (x0, y0, x1, y1, bow = 0, n = 12) => {
  const d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d, ny = (x1 - x0) / d;
  return Array.from({ length: n + 1 }, (_, k) => { const t = k / n, b = Math.sin(Math.PI * t) * bow; return [lerp(x0, x1, t) + nx * b, lerp(y0, y1, t) + ny * b]; });
};
const arc = (x, y, r, a0, a1, r1 = r, n = 16) => Array.from({ length: n + 1 }, (_, k) => {
  const t = k / n, a = rad(lerp(a0, a1, t)), rr = lerp(r, r1, t); return [x + Math.cos(a) * rr, y + Math.sin(a) * rr];
});
/** Đoản đao: tâm lưỡi ở (x,y), mũi theo hướng a, dài cả đao ~ 1,35 L. */
const dagger = (x, y, a, L, op = 1) => g(`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${a.toFixed(1)}) translate(${(-L * 0.4).toFixed(2)} 0)`,
  line(-L * 0.32, 0, 0, 0, C.ink, L * 0.23, { op }), line(-L * 0.32, 0, 0, 0, G3, L * 0.11, { op }),
  path(`M0 ${-L * 0.13} Q${L * 0.55} ${-L * 0.23} ${L} ${L * 0.07} Q${L * 0.5} ${L * 0.13} 0 ${L * 0.12}Z`, AMP.s, { sw: 2.4, op }),
  path(`M${L * 0.06} ${-L * 0.07} Q${L * 0.55} ${-L * 0.15} ${L * 0.86} ${L * 0.04} Q${L * 0.5} ${-L * 0.02} ${L * 0.06} 0Z`, G0, { sw: 0, op }),
  line(0, -L * 0.2, 0, L * 0.2, C.ink, L * 0.21, { op }), line(0, -L * 0.2, 0, L * 0.2, G2, L * 0.1, { op }));
/** Mảnh gió: thoi nhọn dài theo hướng a. */
const sliver = (x, y, L, a, col = G1, op = 1) => g(`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${a.toFixed(1)})`,
  poly([[-L, 0], [0, -L * 0.2], [L, 0], [0, L * 0.2]], col, { sw: 1.2, op }));
/** Chớp trúng đòn 4 cánh nhọn. */
const hit = (s, x, y, r, rot = 0, op = 1) => s.add(s.glow(x, y, r * 1.5, G2, 0.7 * op), poly(star(x, y, r, r * 0.2, 4, rot), G1, { sw: 1.8, op }), poly(star(x, y, r * 0.55, r * 0.13, 4, rot), G0, { sw: 0, op }));
const shadowFoot = (s, x, rx, op) => s.add(ellipse(x, GY, rx, rx * 0.28, '#000', { op }));

// ---------------------------------------------------------------- 10 · Lướt Gió: một đao lao thẳng sang phải, ba vệt gió dài, hai nhát chém chéo cắt nhau ở cuối
function windDash(i) {
  const s = new Svg(128), t = i / 5, x = lerp(50, 92, ease(clamp(t * 1.7))), op = [1, 1, 1, 0.95, 0.7, 0.4][i];
  shadowFoot(s, x - 14, 18, 0.25 * op);
  s.add(s.glow(x - 8, CY, 38, G2, 0.5 * op, 24));
  const tail = lerp(4, 40, clamp((t - 0.35) / 0.65)); // đuôi gió rút dần theo sau
  for (const [dy, col, w, lag] of [[-17, G2, 7, 10], [16, G2, 7, 6], [0, G1, 11, -2]]) s.add(ribbon(seg(tail + Math.abs(dy) * 0.4, CY + dy, x - lag, CY + dy * 0.75, dy * -0.12), w, col, { op, core: !dy }));
  if (i < 4) s.add(dagger(x, CY, 0, 34, i === 3 ? 0.75 : 1));
  // Hai nhát chéo lệch nhau (không đối xứng qua thân đao, để không giống cánh cung của Xạ Thủ).
  if (i >= 2) s.add(ribbon(seg(70, 22, lerp(92, 116, clamp((i - 1) / 2)), lerp(62, 98, clamp((i - 1) / 2)), -9), 14 - i, G1, { op, core: true }));
  if (i >= 3) s.add(ribbon(seg(72, 104, lerp(100, 120, (i - 2) / 2 > 1 ? 1 : (i - 2) / 2), lerp(60, 34, clamp((i - 2) / 2)), 7), 12 - i, G2, { op, core: true }));
  for (let k = 0; k < 4; k++) s.add(sliver(Math.max(10, x - 30 - k * 12 + 5 * i), CY + [-27, 26, -10, 9][k], 6 + (k % 2) * 2, 0, k % 2 ? G0 : G1, op * 0.9));
  return String(s);
}
// ---------------------------------------------------------------- 20 · Lướt Chẻ Đôi: hai nhát liền thành chữ V, khe chẻ sáng ở đáy
function splitDash(i) {
  const s = new Svg(128), A = [16, 22], V = [62, 100], B = [112, 20];
  const u1 = [0.55, 1, 1, 1, 1, 1][i], u2 = [0, 0, 0.55, 1, 1, 1][i], o1 = [1, 1, 0.9, 0.7, 0.45, 0.2][i], o2 = [0, 0, 1, 1, 0.8, 0.45][i];
  const p1 = [lerp(A[0], V[0], u1), lerp(A[1], V[1], u1)], p2 = [lerp(V[0], B[0], u2), lerp(V[1], B[1], u2)];
  const at = u2 ? p2 : p1; // quầng sáng bám theo đao
  s.add(s.glow(lerp(at[0], CX, 0.3), lerp(at[1], CY, 0.3), 30, G2, 0.5 * Math.max(o1 * (u2 ? 0 : 1), o2)));
  s.add(ribbon(seg(A[0] - 6, A[1] + 12, p1[0] - 10, p1[1] - 2, 5), 5, G2, { op: o1 }), ribbon(seg(...A, ...p1, 5), 13, G1, { op: o1, core: true }));
  if (u2) s.add(ribbon(seg(V[0] + 12, V[1] - 2, p2[0] + 4, p2[1] + 14, 5), 5, G2, { op: o2 }), ribbon(seg(...V, ...p2, 5), 15, G1, { op: o2, core: true }));
  if (i >= 1 && i <= 4) hit(s, V[0], V[1] - 4, [0, 17, 20, 15, 10][i], -90 + i * 8, [0, 1, 1, 0.8, 0.5][i]);
  if (i < 2) s.add(dagger(p1[0] - 5, p1[1] - 9, 59, 30));
  else if (i < 5) s.add(dagger(p2[0] - 4, p2[1] + 7, -58, 32, o2));
  for (let k = 0; k < 5; k++) { const a = -150 + k * 30, d = 16 + i * 6; if (i) s.add(sliver(V[0] + Math.cos(rad(a)) * d, V[1] - 4 + Math.sin(rad(a)) * d, 6, a, k % 2 ? G0 : G2, 1 - i * 0.15)); }
  return String(s);
}
// ---------------------------------------------------------------- 30 · Lốc Dao: vòng r = 54, bốn đao xoay quanh, gió cuốn vào tâm (chiêu hút)
function bladeWhirl(i) {
  const s = new Svg(128), op = [0.9, 1, 1, 1, 1, 1, 0.75, 0.4][i], r = ZR * [0.62, 0.86, 1, 1, 1, 1, 1, 1][i], rot = i * 33;
  s.add(circle(CX, CY, r, G3, { op: 0.26 * op }), s.glow(CX, CY, r, G2, 0.55 * op));
  s.add(circle(CX, CY, r - 1, 'none', { sw: 2.6, stroke: G2, op: 0.9 * op, dash: '16 7' }));
  for (let k = 0; k < 4; k++) s.add(ribbon(arc(CX, CY, r * 0.5, rot + k * 90 - 130, rot + k * 90 + 10, r * 0.1), 5, k % 2 ? G2 : G1, { op: op * 0.9, sw: 1.6 })); // cuốn vào tâm
  const br = r * 0.74;
  for (let k = 0; k < 4; k++) {
    const a = rot + k * 90;
    s.add(ribbon(arc(CX, CY, br, a - 66, a - 20), 7, G2, { op: op * 0.9, sw: 1.8 }));
    s.add(dagger(CX + Math.cos(rad(a)) * br, CY + Math.sin(rad(a)) * br, a + 62, 34 * Math.min(1, r / ZR + 0.1), op)); // mũi chếch ra ngoài vòng
  }
  s.add(circle(CX, CY, 4.5, G0, { sw: 1.6, op }));
  return String(s);
}
// ---------------------------------------------------------------- 40 · Lướt Liên Hoàn: đường gấp khúc ba nhát, mỗi điểm chạm một chớp, đao dẫn đầu
function chainDash(i) {
  const s = new Svg(128), P = [[10, 74], [38, 30], [66, 100], [108, 42]], head = [0.7, 1.4, 2, 2.6, 3, 3][i], op = [1, 1, 1, 1, 0.8, 0.4][i];
  for (let k = 0; k < 3; k++) {
    const u = clamp(head - k); if (!u) continue;
    const e = [lerp(P[k][0], P[k + 1][0], u), lerp(P[k][1], P[k + 1][1], u)], o = op * Math.max(0.35, 1 - Math.max(0, head - k - 1) * 0.28), b = k % 2 ? -5 : 5;
    s.add(ribbon(seg(P[k][0] - 7, P[k][1], e[0] - 9, e[1] + (k % 2 ? -8 : 8), b), 5, G2, { op: o }), ribbon(seg(...P[k], ...e, b), 14, G1, { op: o, core: true }));
  }
  for (let k = 1; k <= 3; k++) { const d = head - k; if (d >= 0) hit(s, P[k][0] - (k === 3 ? 8 : 0), P[k][1] + (k === 3 ? 8 : 0), (k === 3 ? 20 : 17) - d * 4, 45 * (k % 2) + i * 6, op * Math.max(0.4, 1 - d * 0.3)); }
  const k = Math.min(2, Math.floor(head - 0.001)), u = head - k, a = (Math.atan2(P[k + 1][1] - P[k][1], P[k + 1][0] - P[k][0]) * 180) / Math.PI;
  const hx = lerp(P[k][0], P[k + 1][0], u * 0.9), hy = lerp(P[k][1], P[k + 1][1], u * 0.9);
  s.add(s.glow(hx, hy, 25, G2, 0.55 * op));
  if (i < 5) s.add(dagger(hx, hy, a, 32, op));
  for (let m = 0; m < 6; m++) if (head > m * 0.45) s.add(sliver(18 + m * 17, [42, 20, 78, 52, 104, 78][m] - i * 1.5, 5.5, [-68, -40, 58, 60, -30, -58][m], m % 2 ? G0 : G2, op * 0.85));
  return String(s);
}
// ---------------------------------------------------------------- 50 · Bão Dao: vòng r = 54, bốn đợt đao (2 khung một đợt) lao chéo xuống, xoáy gió trên nền
const DROPS = [[[40, 50], [84, 40], [64, 86]], [[28, 76], [62, 34], [94, 72]], [[46, 94], [50, 58], [90, 94]], [[30, 48], [64, 64], [96, 50], [64, 100]]];
function bladeStorm(i) {
  const s = new Svg(128), w = i >> 1, land = i % 2, op = [0.9, 1, 1, 1, 1, 1, 1, 0.65][i], r = ZR * [0.75, 0.95, 1, 1, 1, 1, 1, 1][i];
  s.add(circle(CX, CY, r, G3, { op: 0.32 * op }), s.glow(CX, CY, r + 4, G2, 0.5 * op));
  s.add(circle(CX, CY, r - 1.5, 'none', { sw: 3.2, stroke: G2, op: 0.95 * op }), circle(CX, CY, r - 7, 'none', { sw: 1.6, stroke: G1, op: 0.7 * op, dash: '5 6' }));
  for (let k = 0; k < 3; k++) s.add(ribbon(arc(CX, CY, r * 0.9, i * 28 + k * 120, i * 28 + k * 120 + 105, r * 0.55), 9, k ? G2 : G1, { op: op * 0.8 }));
  const DX = 0.42, A = 113; // hướng rơi chéo từ trên phải xuống trái
  if (w) for (const [x, y] of DROPS[w - 1]) s.add(dagger(x + 4, y - 9, A, 22, land ? 0.35 : 0.7), ellipse(x, y + 1, 7, 2.4, G3, { op: land ? 0.3 : 0.6 })); // đợt trước còn cắm lại
  for (const [x, y] of DROPS[w]) {
    if (land) {
      hit(s, x, y, w === 3 ? 17 : 14, 0, op);
      s.add(ribbon(seg(x + 40 * DX, Math.max(5, y - 40), x + 4, y - 10), 6, G1, { op: 0.6 * op }), dagger(x + 4, y - 9, A, 26, op));
    } else {
      const h = Math.min(24, y - 24), bx = x + h * DX, by = y - h;
      s.add(ribbon(seg(bx + 34 * DX, Math.max(4, by - 34), bx + 3, by - 6), 8, G1, { op, core: true }), dagger(bx, by, A, 28, op));
      s.add(ellipse(x, y, 6, 2.2, G0, { op: 0.55 }));
    }
  }
  return String(s);
}

const CLIPS = {
  kit_assassin_gio_10: { fps: 16, loop: false, facings: ['side'], frames: 6 },
  kit_assassin_gio_20: { fps: 16, loop: false, facings: ['side'], frames: 6 },
  kit_assassin_gio_30: { fps: 14, loop: false, facings: ['side'], frames: 8 },
  kit_assassin_gio_40: { fps: 14, loop: false, facings: ['side'], frames: 6 },
  kit_assassin_gio_50: { fps: 14, loop: false, facings: ['side'], frames: 8 },
};
const GEN = {
  kit_assassin_gio_10: windDash,
  kit_assassin_gio_20: splitDash,
  kit_assassin_gio_30: bladeWhirl,
  kit_assassin_gio_40: chainDash,
  kit_assassin_gio_50: bladeStorm,
};

/** Thêm 5 clip hệ Gió vào bảng clip / hàm vẽ của skills_packs.mjs (không ghi đè id đã có). */
export function addSkillVfxAssassinGio(clips, gen) {
  for (const [id, c] of Object.entries(CLIPS)) {
    if (clips[id]) throw new Error(`skill_vfx_assassin_gio: trùng id clip ${id}`);
    clips[id] = c;
    gen[id] = GEN[id];
  }
}
export const GIO_CLIPS = CLIPS;
export const GIO_GEN = GEN;
