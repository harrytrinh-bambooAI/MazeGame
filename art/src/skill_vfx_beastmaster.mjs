// Hiệu ứng đòn thường + 10 chiêu của NGƯỜI GỌI THÚ → atlas fx_beastmaster (S99-05, K-251231-933) · Heather (DES-2), 01/01/2027.
// Thân thú do atlas `beasts` (Dom) vẽ; ở đây CHỈ có vệt, vòng vùng, dây, vết vuốt → không bao giờ có hai con chồng nhau.
// Hình học chung: tâm (64,64), vòng vùng r = 54 (skillClip phóng theo bán kính thật), hướng gốc nhìn sang phải.
// Vùng ở lại (chim, gấu, hổ, thú cây, rừng, cây lớn) là clip LẶP, khung 0 đã đủ cỡ: bật cùng tick với tác dụng, tắt đúng lúc hết (PD-746).
// Nhịp: gấu, chim không có nhịp; thú cây, cây lớn 8 khung × 8 fps = 1 giây = nhịp hồi; hổ, rừng có clip `_hit` riêng bắn theo sự kiện beastAct
//   (nhịp 800 / 1000 / 1600 ms đổi theo vũ khí nên không nhúng vào clip lặp).
// Vùng lớn bị phóng tới 3,6 lần (bán kính 192) nên nét, dây, gai trong khung phải mảnh tương ứng: ra map nét chừng 4–6 px, ngang nét của thú.
// Nền vùng đặt dưới chân quái, ruột mờ (≤ 0,2) để không che quái và vùng báo đòn. Không tim, không máu.
import { C, Svg, circle, ellipse, g, line, ngon, path, poly, star } from './lib.mjs';
import { A, at, leaf, paw, plus, thorn, tip, vine } from './beast_kit_shapes.mjs';

const CX = 64, CY = 64, R = 54;
const rad = (d) => (d * Math.PI) / 180, cos = (d) => Math.cos(rad(d)), sin = (d) => Math.sin(rad(d));
const clamp = (t) => Math.max(0, Math.min(1, t)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => 1 - (1 - t) * (1 - t);
const P = (r, a, x = CX, y = CY) => [x + cos(a) * r, y + sin(a) * r];
const f1 = (p) => p.map((n) => n.toFixed(1)).join(' ');
const arcD = (x, y, r, a0, a1) => `M${f1(P(r, a0, x, y))} A${r.toFixed(1)} ${r.toFixed(1)} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${f1(P(r, a1, x, y))}`;
const smooth = (pp) => `M${f1(pp[0])} ` + pp.slice(1, -1).map((p, k) => { const q = pp[k + 2]; return `Q${f1(p)} ${f1(k === pp.length - 3 ? q : [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2])}`; }).join(' ');
/** Nét sáng có viền mực. */
const neon = (d, w, col, op = 1, core = true) => path(d, 'none', { sw: w + 3.2, stroke: C.ink, op: op * 0.85 }) + path(d, 'none', { sw: w, stroke: col, op }) + (core ? path(d, 'none', { sw: w * 0.36, stroke: C.white, op: op * 0.9 }) : '');
/** Dải vuốt nhọn hai đầu dọc theo các điểm. */
const ribbon = (pp, w, fill, { op = 1, sw = 2.2, core = false } = {}) => {
  const n = pp.length - 1, shape = (ww) => { const l = [], r = []; pp.forEach(([x, y], k) => { const a = pp[Math.max(0, k - 1)], b = pp[Math.min(n, k + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = k / n, h = (t < 0.72 ? (t / 0.72) ** 0.8 : 1 - ((t - 0.72) / 0.28) ** 2) * ww / 2, nx = (-(b[1] - a[1]) / d) * h, ny = ((b[0] - a[0]) / d) * h; l.push([x + nx, y + ny]); r.push([x - nx, y - ny]); }); return [...l, ...r.reverse()]; };
  return poly(shape(w), fill, { sw, op }) + (core ? poly(shape(w * 0.38), C.white, { sw: 0, op }) : '');
};
const seg = (x0, y0, x1, y1, bow = 0, n = 10) => { const d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d, ny = (x1 - x0) / d; return Array.from({ length: n + 1 }, (_, k) => { const t = k / n, b = Math.sin(Math.PI * t) * bow; return [lerp(x0, x1, t) + nx * b, lerp(y0, y1, t) + ny * b]; }); };
const arc = (r, a0, a1, r1 = r, x = CX, y = CY, n = 14) => Array.from({ length: n + 1 }, (_, k) => P(lerp(r, r1, k / n), lerp(a0, a1, k / n), x, y));
const flash = (s, x, y, r, rot, col, op = 1) => s.add(s.glow(x, y, r * 1.5, col, 0.7 * op), poly(star(x, y, r, r * 0.24, 4, rot), col, { sw: 2, op }), poly(star(x, y, r * 0.55, r * 0.14, 4, rot), C.white, { sw: 0, op }));
/** Mảnh nhọn bay. */
const shard = (x, y, L, a, col, op = 1) => at(x.toFixed(1), y.toFixed(1), 1, { rot: a.toFixed(1) }, 0, 0, poly([[-L, 0], [0, -L * 0.28], [L, 0], [0, L * 0.28]], col, { sw: 1.4, op }));
/** Lông vũ nhọn. */
const feather = (x, y, L, a, op = 1) => at(x.toFixed(1), y.toFixed(1), 1, { rot: a.toFixed(1) }, 0, 0, poly([[-L, 0], [-L * 0.3, -L * 0.34], [L, 0], [-L * 0.3, L * 0.34]], A.fur, { sw: 1.8, op }), line(-L * 0.9, 0, L * 0.5, 0, A.main, 1.6, { op }));
/** Dây gai: đường mượt + gai hai bên. */
const bramble = (pp, w, k = 1, op = 1, every = 3, ink = 4) => vine(smooth(pp), w, { op, ink }) + pp.map(([x, y], i) => { if (!i || i === pp.length - 1 || i % every) return ''; const [ux, uy] = pp[i - 1], [vx, vy] = pp[i + 1]; const a = (Math.atan2(vy - uy, vx - ux) * 180) / Math.PI + (Math.floor(i / every) % 2 ? 0 : 180); return thorn(x + cos(a - 90) * w * 0.5, y + sin(a - 90) * w * 0.5, a, k, A.leafL, Math.min(1.9, 1.9 * (ink / 3))); }).join('');
/** Nền vùng: ruột mờ + viền kép đúng bán kính. */
const floor = (s, col, colL, { fill = 0.16, glow = 0.3, w = 3.4, dash, op = 1, r = R } = {}) => s.add(circle(CX, CY, r, col, { op: fill * op }), s.glow(CX, CY, r, col, glow * op), circle(CX, CY, r - 1, 'none', { sw: w * 1.9, stroke: C.ink, op: 0.55 * op }), circle(CX, CY, r - 1, 'none', { sw: w, stroke: colL, op: 0.95 * op, dash }));
const svg = (draw) => (i) => { const s = new Svg(128); draw(s, i); return String(s); };

// ============================================================ ĐÒN THƯỜNG
/** Còi: ba vành sóng hổ phách đẩy về trước (lặp). */
const whistleWave = svg((s, i) => {
  const p = i / 4;
  s.add(s.glow(64, 64, 34, A.ne, 0.5));
  for (let k = 0; k < 3; k++) { const q = (k + p) / 3, r = 14 + q * 34; s.add(neon(arcD(36, 64, r, -46 + q * 6, 46 - q * 6), 3.4 + q * 2.6, k === 2 ? A.ne : A.light, 0.35 + 0.65 * Math.sin(Math.PI * clamp(q * 0.9 + 0.1)))); }
  s.add(paw(46, 64, 0.85 + 0.08 * Math.sin(p * 6.28), A.neW, { rot: 90, sw: 1.8 }));
});
const whistleHit = svg((s, i) => {
  const o = [1, 1, 0.75, 0.35][i], r = [12, 22, 29, 34][i];
  flash(s, 64, 64, [20, 25, 19, 11][i], i * 15, A.ne, o);
  for (const a of [-60, 60, 180]) s.add(neon(arcD(64, 64, r, a - 34, a + 34), 4 - i * 0.6, A.ne, o));
  for (let k = 0; k < 4; k++) s.add(shard(...P(r + 8, k * 90 + 45 + i * 5), 5, k * 90 + 45, A.fur, o));
});
/** Trượng: vuốt thú giáng xuống, dấu chân in sáng rực, vòng nổ đúng r = 54. */
const staffSlam = svg((s, i) => {
  const r = [0.5, 0.8, 1, 1, 1, 1, 1][i] * R, o = [0.9, 1, 1, 1, 0.8, 0.55, 0.25][i];
  s.add(circle(CX, CY, r, A.main, { op: 0.2 * o }), s.glow(CX, CY, r, A.ne, 0.6 * o), circle(CX, CY, r - 3, 'none', { sw: [3, 5, 6, 5, 4, 3, 2][i] + 3.2, stroke: C.ink, op: o * 0.85 }), circle(CX, CY, r - 3, 'none', { sw: [3, 5, 6, 5, 4, 3, 2][i], stroke: A.ne, op: o }), i > 0 && i < 4 ? circle(CX, CY, r - 3, 'none', { sw: 2, stroke: C.white, op: 0.9 }) : '');
  if (i === 0) for (const x of [-16, 0, 16]) s.add(ribbon(seg(CX + x * 1.5 + 12, 8, CX + x, 62, x * 0.2), 9, A.ne, { core: true }));
  else s.add(paw(CX, CY + 2, [0, 5.4, 4.7, 4.4, 4.3, 4.2, 4.1][i], i < 3 ? A.neW : A.ne, { sw: 0.8, op: o }));
  if (i > 0) for (let k = 0; k < 8; k++) { const a = k * 45 + 22, d = lerp(20, 46, ease(clamp(i / 5))); s.add(shard(...P(d, a), 7 - i * 0.5, a, k % 2 ? A.fur : A.light, o)); }
});
/** Roi: gốc tay (20,64), tầm 70; quất cung 100° từ trên xuống, mũi nổ giữa cung. */
const LX = 20, LR = 70;
const lash = svg((s, i) => {
  const a = [-50, -26, 4, 32, 50, 50][i], o = [1, 1, 1, 1, 0.75, 0.35][i], a0 = Math.max(-50, a - 62);
  if (i) s.add(ribbon(arc(LR - 5, a0, a, LR - 5, LX, 64, 16), 10, A.leaf, { op: 0.55 * o, sw: 1 }), ribbon(arc(LR - 3, lerp(a0, a, 0.3), a, LR - 3, LX, 64, 14), 4, A.leafL, { op: 0.9 * o, sw: 0 }));
  s.add(s.glow(...P(LR - 10, a, LX, 64), 18, C.lime, 0.45 * o));
  const bend = [34, 30, 24, 16, 6, 2][i];
  const pp = Array.from({ length: 10 }, (_, k) => { const t = k / 9; return P(9 + t * (LR - 13), a - Math.sin(Math.PI * t) * bend * 0.55 + Math.sin(t * 7) * 3, LX, 64); });
  s.add(bramble(pp, 2.5, 0.5, o, 2, 1.8), tip(...P(LR - 3, a, LX, 64), a + 18, 0.62));
  if (i === 2 || i === 3) flash(s, ...P(LR - 4, a, LX, 64), i === 2 ? 10 : 7, 20, A.ne, o);
});
const lashHit = svg((s, i) => {
  const o = [1, 1, 0.75, 0.35][i], d = [10, 20, 28, 34][i];
  flash(s, 64, 64, [18, 24, 18, 10][i], 45 + i * 10, A.leafL, o);
  for (let k = 0; k < 6; k++) { const a = k * 60 + 15; s.add(at(...P(d, a), 1, { rot: a + 90 + i * 12 }, 0, -10, `<g opacity="${o}">${leaf(0, 0, 0, 0.72)}</g>`)); }
  s.add(neon(arcD(64, 64, d * 0.72, -140 + i * 20, 20 + i * 20), 4 - i * 0.6, A.leaf, o, false));
});
/** Dấu trói: hai vòng dây gai siết quanh thân quái (chỉ vẽ nửa trước: nửa sau khuất sau thân), khoá hổ phách; lặp, siết nhẹ theo nhịp. */
const rootWrap = svg((s, i) => {
  const q = 0.5 + 0.5 * Math.cos((i / 6) * 2 * Math.PI), rx = 40 - q * 3;
  s.add(s.glow(64, 76, 44, C.lime, 0.35, 30));
  for (const [y, k] of [[62, 0.84], [84, 1]]) { const w = rx * k, h = w * 0.34, e = (f) => `M${64 - w} ${y} A${w} ${h} 0 0 ${f} ${64 + w} ${y}`;
    s.add(vine(e(0), 6.4));
    for (const a of [30, 68, 112, 150]) { const x = 64 + cos(a) * w, yy = y + sin(a) * h; s.add(thorn(x, yy + 2, a < 90 ? 150 : 210, 1.05)); }
  }
  s.add(poly(ngon(64, 97, 10 + q * 1.5, 4), A.ne, { sw: 3 }), poly(ngon(64, 97, 4.5, 4), A.neW, { sw: 0 }));
});

// ============================================================ SINH VẬT (hổ phách)
/** Vệt phi của sói (lặp): thân sói của atlas `beasts` đặt ở tâm; ở đây là dải gió, dấu chân sáng, mũi gió trước mõm. */
const wolfTrail = (big) => svg((s, i) => {
  const p = i / 4, rows = big ? [[-26, 9, A.main], [-13, 11, A.light], [2, 15, A.ne], [17, 11, A.light], [29, 8, A.main]] : [[-15, 9, A.light], [1, 13, A.ne], [16, 8, A.light]];
  s.add(s.glow(58, 66, big ? 48 : 38, A.ne, 0.5, big ? 34 : 26));
  rows.forEach(([dy, w, c], k) => { const u = (p + k * 0.37) % 1; s.add(ribbon(seg(6 + u * 12 + Math.abs(dy) * 0.3, 64 + dy, 62 - Math.abs(dy) * 0.4, 64 + dy * 0.8), w, c, { op: 0.95 - u * 0.3, core: c === A.ne })); });
  for (let k = 0; k < (big ? 3 : 2); k++) { const u = (k + 1 - p) / (big ? 3 : 2); s.add(paw(12 + u * 40, 64 + (big ? 42 : 33) + (k % 2 ? 4 : -4), 0.95, A.ne, { rot: 90, op: u * 0.9, sw: 1.8 })); }
  s.add(neon(arcD(big ? 64 : 68, 64, (big ? 54 : 47) + Math.sin(p * 6.28) * 1.5, big ? -40 : -30, big ? 40 : 30), big ? 4 : 3, A.neW, 0.8, false));
});
/** Cắn: hai hàm nanh khép lại + chớp; bầy thì thêm ba vết vuốt. */
const jaws = (o, gap, k) => [1, -1].map((d) => at(64, 64 - d * gap, k, {}, 0, 0, g(`scale(1 ${d})`, poly([[-31, 3], [-25, -13], [0, -21], [25, -13], [31, 3], [20, -7], [0, -11], [-20, -7]], A.main, { sw: 2.8, op: o }), ...[-20, -7, 7, 20].map((x) => poly([[x - 5.5, Math.abs(x) > 10 ? -6 : -10], [x + 5.5, Math.abs(x) > 10 ? -6 : -10], [x * 0.9, Math.abs(x) > 10 ? 13 : 4]], A.neW, { sw: 2.2, op: o })))));
const gash = (s, n, L, rot, col, o, grow = 1, w = 11, sw = 2.2) => { for (let k = 0; k < n; k++) { const c = (k - (n - 1) / 2) * 15, l = L * (1 - Math.abs(k - (n - 1) / 2) * 0.14) * grow; s.add(at(64, 64, 1, { rot }, 0, 0, ribbon(seg(c + 7, -l, c - 7, l * 0.95, -9), w, col, { op: o, core: true, sw }))); } };
const biteHit = svg((s, i) => {
  const o = [1, 1, 0.9, 0.55, 0.25][i];
  s.add(s.glow(64, 64, 42, A.ne, 0.6 * o));
  if (i < 3) s.add(jaws([1, 1, 0.5][i], [24, 7, 12][i], 1));
  if (i) flash(s, 64, 64, [0, 26, 21, 14, 9][i], 45, A.ne, o);
  for (let k = 0; k < 6; k++) s.add(shard(...P(18 + i * 7, k * 60 + 10), 6, k * 60 + 10, k % 2 ? A.fur : A.ne, o));
});
const packHit = svg((s, i) => {
  const o = [1, 1, 1, 0.6, 0.28][i];
  s.add(s.glow(64, 64, 54, A.ne, 0.65 * o), circle(64, 64, [26, 38, 46, 50, 52][i], 'none', { sw: 3.4, stroke: A.light, op: 0.8 * o }));
  gash(s, 3, 36, 24, A.ne, o, [0.55, 1, 1, 1, 1][i]);
  if (i) gash(s, 3, 33, -42, A.light, o * 0.95, [0, 0.7, 1, 1, 1][i]);
  for (let k = 0; k < 8; k++) s.add(shard(...P(24 + i * 7, k * 45), 7, k * 45, k % 2 ? A.fur : A.ne, o));
});
/** Chim Sáng: vòng soi đi theo bé, hai tia quét đối nhau quay đều, ba lông vũ bay (lặp). */
const birdScan = svg((s, i) => {
  const rot = i * 22.5;
  floor(s, A.light, A.ne, { fill: 0.07, glow: 0.16, w: 1.3, dash: '7 5' });
  for (const a of [rot, rot + 180]) s.add(path(`M64 64 L${f1(P(50, a - 30))} A50 50 0 0 1 ${f1(P(50, a))} Z`, A.ne, { sw: 0, op: 0.24 }), line(...P(8, a), ...P(50, a), A.neW, 0.9, { op: 0.8 }));
  for (let k = 0; k < 3; k++) { const a = -i * 15 + k * 120; s.add(at(...P(41, a), 0.5, {}, 0, 0, feather(0, 0, 9, a - 78))); }
  for (const a of [0, 90, 180, 270]) s.add(line(...P(49, a), ...P(57, a), C.ink, 2.6), line(...P(49.5, a), ...P(56.5, a), A.neW, 1.2));
});
/** Gấu kéo: mũi vuốt chạy VÀO tâm theo tám hướng, vòng co dần (lặp). */
const bearPull = svg((s, i) => {
  const p = i / 8;
  floor(s, A.main, A.ne, { fill: 0.14, w: 1.5 });
  for (const j of [0, 0.5]) { const q = (p + j) % 1; s.add(circle(64, 64, 50 - q * 34, 'none', { sw: 0.8 + q, stroke: A.light, op: Math.sin(Math.PI * q) * 0.85 })); }
  for (let k = 0; k < 8; k++) for (const j of [0, 0.5]) { const a = k * 45 + 22.5, q = (p + j) % 1, r = 47 - q * 27; s.add(at(...P(r, a), 0.52 - q * 0.12, { rot: a + 180 }, 0, 0, poly([[9, 0], [-4, -8], [0, 0], [-4, 8]], q < 0.5 ? A.ne : A.neW, { sw: 2.4, op: 0.25 + 0.75 * Math.sin(Math.PI * clamp(q + 0.12)) }))); }
});
/** Hổ: sân săn, viền vuốt xoay, bốn vạch vằn (lặp); đòn vả ở clip _hit. */
const tigerZone = svg((s, i) => {
  const rot = i * 90 / 8; // màu xen kẽ nên chu kỳ kín là 90°
  floor(s, A.tiger, A.ne, { fill: 0.15, glow: 0.35, w: 2 });
  for (let k = 0; k < 8; k++) { const a = k * 45 + rot; s.add(poly([P(53, a - 5), P(42 + 2 * Math.cos(rad(i * 45)), a + 2), P(53, a + 5)], k % 2 ? A.light : A.tiger, { sw: 1.4 })); }
  for (let k = 0; k < 4; k++) { const a = k * 90 - rot * 2; s.add(path(arcD(64, 64, 30, a, a + 46), 'none', { sw: 1.5, stroke: A.ne, op: 0.55 })); }
});
const tigerHit = svg((s, i) => {
  const o = [0.95, 1, 1, 0.8, 0.5, 0.22][i], r = [0.7, 0.95, 1, 1, 1, 1][i] * (R - 2);
  s.add(s.glow(64, 64, 56, A.tiger, 0.6 * o), circle(64, 64, r, 'none', { sw: 5 - i * 0.6, stroke: A.ne, op: o }));
  gash(s, 4, 43, 32, i < 3 ? A.ne : A.tiger, o, [0.45, 0.9, 1, 1, 1, 1][i], 6.5, 1.4);
  if (i === 1 || i === 2) flash(s, 64, 64, i === 1 ? 13 : 17, 10, A.neW, 0.9);
  if (i) for (let k = 0; k < 7; k++) { const a = k * 51.4 + 8; s.add(shard(...P(26 + i * 4.5, a), 4, a, k % 2 ? A.fur : A.light, o)); }
});

// ============================================================ THỰC VẬT (xanh lá gai, lõi hổ phách)
/** Dây mọc từ viền vào tâm; u = đã mọc bao nhiêu. */
const creeper = (a, u, r0 = 52, bow = 22, w = 5, r1 = 12, k = 0.95, ink = 4) => { const n = 8, m = Math.max(2, Math.round(n * u)); const pp = Array.from({ length: m + 1 }, (_, k) => { const t = k / n; return P(lerp(r0, r1, t), a + Math.sin(t * Math.PI * 1.1) * bow); }); return bramble(pp, w, k, 1, 2, ink); };
/** Roi Dây: sáu dây quất từ viền vào siết ở tâm; đúng 1 giây, khung cuối vẫn đủ hình để giữ khi vùng lâu hơn. */
const vineSnare = svg((s, i) => {
  const u = [0.45, 0.8, 1, 1, 1, 1, 1, 1][i], sq = [0, 0, 0, 4, 2, 4, 2, 3][i];
  floor(s, A.leaf, A.leafL, { fill: 0.16, glow: 0.35, w: 2.4 });
  for (let k = 0; k < 6; k++) s.add(creeper(k * 60 + 10, u, 52, 24 + sq, 4, 13 - sq * 0.6, 0.8, 2.8));
  if (i >= 2) s.add(poly(ngon(64, 64, 11 + (i === 3 ? 4 : 0), 6), A.dk, { sw: 2.8 }), poly(ngon(64, 64, 6.5, 4), A.ne, { sw: 2 }));
  if (i === 2 || i === 3) for (let k = 0; k < 6; k++) s.add(shard(...P(24 + i * 3, k * 60 + 40), 6, k * 60 + 40, A.leafL));
});
/** Dây Trói Lan: dây gai xoắn đôi lao tới, mũi hổ phách (lặp). */
const vineBolt = svg((s, i) => {
  const ph = (i / 4) * 2 * Math.PI, strand = (d) => Array.from({ length: 10 }, (_, k) => [16 + k * 6.6, 64 + d * Math.sin(k * 0.85 - ph) * (4 + k * 0.75)]);
  s.add(s.glow(62, 64, 40, C.lime, 0.5, 24), bramble(strand(1), 5, 0.85, 1, 3), bramble(strand(-1), 5, 0.85, 1, 3));
  s.add(poly([[74, 50], [102, 64], [74, 78], [82, 64]], A.ne, { sw: 3.2 }), poly([[82, 58], [95, 64], [82, 70], [86, 64]], A.neW, { sw: 0 }));
});
const vineBoltHit = svg((s, i) => {
  const o = [1, 1, 1, 0.65, 0.3][i], u = [0.4, 0.75, 1, 1, 1][i];
  s.add(s.glow(64, 64, 46, C.lime, 0.5 * o));
  s.add(`<g opacity="${o}">${Array.from({ length: 5 }, (_, k) => { const n = 7, m = Math.max(2, Math.round(n * u)); return bramble(Array.from({ length: m + 1 }, (_, j) => P(8 + (j / n) * 38, k * 72 - 90 + (j / n) ** 2 * 62)), 4.8, 0.9, 1, 2); }).join('')}</g>`);
  flash(s, 64, 64, [22, 25, 18, 12, 8][i], i * 12, A.ne, o);
});
/** Vòng hồi toả ra + dấu cộng bay lên (chu kỳ 1 giây = nhịp hồi). */
const heal = (s, p, n, r0, max, z = 0.55) => {
  s.add(circle(64, 64, 10 + p * (max - 10), 'none', { sw: 2.2 - p * 1.3, stroke: A.neW, op: (1 - p) * 0.9 }));
  for (let k = 0; k < n; k++) { const q = (p + k / n) % 1, [x, y] = P(r0 + (k % 2) * 7, (k * 360) / n + 24); s.add(`<g opacity="${(Math.sin(Math.PI * q) ** 0.7).toFixed(2)}">${plus(x, y + 5 - q * 10, 6.4 * z, A.neW, 2.6 * z)}</g>`); }
};
const rim = (n, rot, k, every) => Array.from({ length: n }, (_, j) => { const a = (j * 360) / n + rot; return leaf(...P(R - 4, a), a + 90 + (j % 2 ? 24 : -24), k, j % every ? A.leaf : A.leafL); }).join('');
/** Thú Cây Nở: vòng dây có lá, rễ toả từ tâm, hồi mỗi giây (lặp). */
const treantZone = svg((s, i) => {
  const p = i / 8, sw = Math.sin(p * 2 * Math.PI);
  floor(s, A.leaf, A.leafL, { fill: 0.15, w: 1.7 });
  for (let k = 0; k < 8; k++) s.add(creeper(k * 45 + sw * 2, 1, 50, 22 + sw * 3, 2.2, 22, 0.5, 1.7));
  s.add(rim(20, sw * 2, 0.36, 2));
  heal(s, p, 4, 27, 46);
});
/** Rừng Thú: vòng rừng dày, chồi nhọn dựng quanh viền đung đưa (lặp). */
const sprout = (x, y, k, sway) => at(x, y, k, {}, 0, 0, poly([[-7, 2], [sway - 12, -15], [-2, -6]], A.leafD, { sw: 2.6 }), poly([[7, 2], [sway + 12, -15], [2, -6]], A.leaf, { sw: 2.6 }), poly([[-5, 3], [sway, -24], [5, 3]], A.leafL, { sw: 2.6 }));
const groveZone = svg((s, i) => {
  const t = (i / 8) * 2 * Math.PI;
  floor(s, A.leafD, A.leaf, { fill: 0.2, w: 1.7 });
  for (let k = 0; k < 7; k++) s.add(creeper(k * 51.4 + 20, 1, 51, 30 + Math.sin(t) * 3, 1.8, 12, 0.42, 1.5));
  [...Array(18).keys()].map((k) => [k, P(k % 2 ? 48 : 41, k * 20 + 10)]).sort((a, b) => a[1][1] - b[1][1]).forEach(([k, [x, y]]) => s.add(sprout(x, y + 4, 0.34 + (k % 3) * 0.05, Math.sin(t + k) * 3)));
});
const groveHit = svg((s, i) => {
  const o = [0.95, 1, 1, 0.8, 0.5, 0.22][i], h = [0.5, 1, 1.15, 1.05, 0.9, 0.75][i];
  s.add(s.glow(64, 64, 56, C.lime, 0.5 * o), circle(64, 64, [30, 44, 52, 53, 53, 53][i], 'none', { sw: 2.6 - i * 0.3, stroke: A.leafL, op: o }));
  const pts = [0, 1, 2, 3, 4].flatMap((j) => { const n = [3, 4, 5, 4, 3][j]; return Array.from({ length: n }, (_, c) => [64 + (c - (n - 1) / 2) * 20, 30 + j * 20]); });
  s.add(`<g opacity="${o}">${pts.map(([x, y], k) => sprout(x, y, (k % 2 ? 0.6 : 0.74) * h, k % 2 ? 3 : -3)).join('')}</g>`);
});
/** Cây Sinh Mệnh: mạng rễ mười hai nhánh, vòng kép, đèn hổ phách chạy dọc rễ về viền, hồi mỗi giây (lặp). */
const lifeZone = svg((s, i) => {
  const p = i / 8;
  floor(s, A.leaf, A.leafL, { fill: 0.14, glow: 0.4, w: 1.6 });
  s.add(circle(64, 64, 45, 'none', { sw: 1, stroke: A.ne, op: 0.85, dash: '5 3.5' }));
  for (let k = 0; k < 12; k++) { const a = k * 30 + 15, [x1, y1] = P(30, a), pp = [P(9, a), P(20, a + 7), [x1, y1], P(42, a - 8), P(50, a - 3)]; s.add(vine(smooth(pp), 1.8, { ink: 1.5 })); const q = (p + (k % 2) * 0.5) % 1, [lx, ly] = P(12 + q * 36, a - 2); s.add(s.glow(lx, ly, 5, A.ne, 0.7), poly(ngon(lx, ly, 2, 6), A.ne, { sw: 1 })); }
  s.add(rim(28, 0, 0.28, 2));
  heal(s, p, 8, 28, 52, 0.42);
});

// ============================================================ BỔ SUNG K-251231-986: đạn Trượng, hai chiêu phụ của cây, hoa của Roi Hoa
/** Đạn Trượng: bộ vuốt giáp ba móng lao tới, kéo ba vệt xé (lặp). Dáng đinh ba nhọn, không có quả cầu → không lẫn đạn Gậy của Pháp Sư; chạm đích thì thành `beaststaff_slam`. */
const staffBolt = svg((s, i) => {
  const p = i / 4, op = 2 + Math.sin(p * 2 * Math.PI) * 2; // op = độ xoè của móng
  s.add(s.glow(70, 64, 34, A.ne, 0.6, 24), '<g transform="translate(64 64) scale(0.72) translate(-66 -64)">');
  [[-15, 6, A.light], [0, 9, A.ne], [15, 6, A.light]].forEach(([dy, w, c], k) => { const u = (p + k * 0.34) % 1; s.add(ribbon(seg(8 + u * 14 - (k === 1 ? 4 : 0), 64 + dy, 50 + (k === 1 ? 0 : 8), 64 + dy), w, c, { op: 0.95 - u * 0.3, core: k === 1 })); });
  s.add(poly([[72, 56], [114, 64], [72, 72]], A.neW, { sw: 3 }), poly([[74, 64], [112, 64], [74, 71]], A.furD, { sw: 0 }));
  for (const d of [-1, 1]) { const y = (v) => 64 + d * v; s.add(path(`M58 ${y(15)} Q72 ${y(31 + op)} 90 ${y(27 + op)} Q102 ${y(23 + op)} 109 ${y(11 + op)} Q94 ${y(17 + op)} 84 ${y(12)} L74 ${y(7)} Z`, A.neW, { sw: 3 })); }
  s.add(poly([[44, 64], [54, 49], [70, 45], [64, 56], [84, 60], [88, 64], [84, 68], [64, 72], [70, 83], [54, 79]], A.main, { sw: 3.2 }), poly([[46, 64], [87, 64], [84, 67], [62, 71], [67, 81], [55, 77.5]], A.shade, { sw: 0 }), poly([[52, 64], [60, 57], [72, 64], [60, 71]], A.ne, { sw: 2.2 }), poly([[57, 64], [61, 60.8], [67, 64], [61, 67.2]], A.neW, { sw: 0 }));
  s.add('</g>');
});
/** Gấu Chắn: vành tám tấm giáp dựng quanh vùng, sáng lần lượt; mũi vuốt chạy VÀO tâm (kéo). Khác Gọi Gấu: có giáp viền = gấu đứng chắn. 1 giây × 4 = 4 giây. */
const bearGuard = svg((s, i) => {
  const p = i / 8;
  floor(s, A.main, A.ne, { fill: 0.14, glow: 0.3, w: 1.2 });
  for (let k = 0; k < 8; k++) for (const j of [0, 0.5]) { const a = k * 45, q = (p + j) % 1, r = 41 - q * 22; s.add(at(...P(r, a), 0.5 - q * 0.12, { rot: a + 180 }, 0, 0, poly([[9, 0], [-4, -8], [0, 0], [-4, 8]], q < 0.5 ? A.ne : A.neW, { sw: 2.4, op: 0.2 + 0.75 * Math.sin(Math.PI * clamp(q + 0.1)) }))); }
  for (let k = 0; k < 8; k++) {
    const a = k * 45 + 22.5, lit = [1, 0.55, 0.2, 0][(i + 8 - k) % 4];
    s.add(poly([P(53.5, a - 19), P(54.5, a - 9), P(54.5, a + 9), P(53.5, a + 19), P(47, a + 16), P(44.5, a), P(47, a - 16)], A.dk2, { sw: 1.8 }), poly([P(52, a - 16), P(52.6, a), P(52, a + 16), P(48.6, a + 13), P(46.8, a), P(48.6, a - 13)], A.main, { sw: 0 }), lit ? poly([P(52, a - 16), P(52.6, a), P(52, a + 16), P(48.6, a + 13), P(46.8, a), P(48.6, a - 13)], A.ne, { sw: 0, op: lit }) : '', poly([P(51.4, a - 3.2), P(51.4, a + 3.2), P(48, a)], A.neW, { sw: 0.9 }));
  }
});
/** Vòng dây bện hai sợi quanh tâm. */
const braid = (r, amp, n, rot, w, ink) => [0, 180].map((ph) => vine(smooth(Array.from({ length: 73 }, (_, k) => P(r + amp * sin(n * k * 5 + ph), k * 5 + rot))), w, { ink })).join('');
/** Dây Siết: thòng lọng dây bện có gai chĩa vào trong, bốn khoá hổ phách, bốn dây căng ra viền. Siết một nhịp mỗi giây (khung 0 = đang siết chặt), 1 giây × 3 = 3 giây. Khác Roi Dây: có vòng khép kín, tâm để trống cho quái. */
const nooseZone = svg((s, i) => {
  const q = [1, 0.92, 0.7, 0.42, 0.18, 0, 0.3, 0.75][i], r = 34 - q * 7, tw = q * 16;
  floor(s, A.leafD, A.leafL, { fill: 0.2, glow: 0.3, w: 1.5 });
  for (let k = 0; k < 4; k++) { const a = k * 90 + 45; s.add(bramble(Array.from({ length: 9 }, (_, j) => { const t = j / 8; return P(lerp(52, r, t), a - 34 * (1 - t) + tw * t + Math.sin(t * Math.PI) * (1 - q) * 8); }), 3, 0.6, 1, 2, 2.2)); }
  s.add(braid(50.5, 1.9, 10, 0, 1.9, 1.7), braid(r, 2.4, 6, tw, 3, 2.3));
  for (let k = 0; k < 12; k++) { const a = k * 30 + 15 + tw; s.add(thorn(...P(r - 3.5, a), a - 90, 0.78, A.leafL, 1.4)); }
  for (let k = 0; k < 4; k++) { const [x, y] = P(r, k * 90 + 45 + tw); s.add(q > 0.6 ? s.glow(x, y, 11, A.ne, 0.8 * q) : '', poly(ngon(x, y, 5.4, 4), A.ne, { sw: 2 }), poly(ngon(x, y, 2.4, 4), q > 0.6 ? C.white : A.neW, { sw: 0 })); }
});
/** Roi Hoa: hoa gai sáu cánh giáp bung dưới chân bé được hồi, lõi dấu cộng, dấu cộng bay lên; màu đúng icon `tp_beastmaster_vk3_f1`. */
const FL = '#F06CB4', FLL = '#FFB3E0', FLD = '#9C2F74';
const bloom = svg((s, i) => {
  const k = [0.34, 0.72, 1.06, 1, 1, 0.97, 0.94][i], o = [1, 1, 1, 1, 0.85, 0.55, 0.24][i], rot = -24 + ease(clamp(i / 3)) * 24;
  s.add(s.glow(64, 64, 50, FLL, 0.5 * o));
  if (i && i < 5) s.add(circle(64, 64, [0, 30, 46, 53, 56][i], 'none', { sw: [0, 4, 3.4, 2.4, 1.4][i], stroke: A.leafL, op: 0.8 * o }));
  const petal = (r, L, w, c, cd) => at(64, 64, k, { rot: r + rot }, 0, 0, poly([[0, -6], [-w, -L * 0.5], [-w * 0.72, -L * 0.74], [0, -L], [w * 0.72, -L * 0.74], [w, -L * 0.5]], c, { sw: 3 }), poly([[0, -8], [w, -L * 0.5], [w * 0.72, -L * 0.74], [0, -L]], cd, { sw: 0, op: 0.55 }), line(0, -14, 0, -L * 0.78, C.white, 1.8, { op: 0.9 }));
  s.add(`<g opacity="${o}">${[0, 1, 2, 3, 4, 5].map((j) => at(64, 64, k, { rot: j * 60 + 30 + rot }, 0, 0, poly([[-5, -12], [0, -42], [5, -12]], j % 2 ? A.leaf : A.leafL, { sw: 2.6 }))).join('')}${[0, 1, 2, 3, 4, 5].map((j) => petal(j * 60, 41, 12, j % 2 ? FLL : FL, j % 2 ? FL : FLD)).join('')}${poly(ngon(64, 64, 12.5 * k, 6), A.dk, { sw: 3 })}${poly(ngon(64, 64, 9 * k, 6), 'none', { sw: 1.6, stroke: A.ne })}${plus(64, 64, 6.6 * k, A.neW, 0)}</g>`);
  if (i) for (let j = 0; j < 4; j++) { const u = clamp(i / 6 - (j % 2) * 0.1); s.add(`<g opacity="${(o * 0.5 + 0.5 * (i < 6 ? 1 : 0.3)).toFixed(2)}">${plus([22, 105, 38, 92][j], [66, 60, 34, 30][j] - u * 16, [6, 6, 4.6, 4.6][j], A.neW, 2.4)}</g>`); }
  if (i > 2) for (let j = 0; j < 6; j++) s.add(shard(...P(36 + i * 3.4, j * 60 + 26 + i * 6), 5, j * 60 + 70 + i * 14, j % 2 ? FL : FLL, o));
});

const B = 'kit_beastmaster_';
/** tên clip → [khung, fps, lặp, hàm vẽ]. */
const FX = {
  whistle_wave: [4, 14, true, whistleWave], whistle_hit: [4, 22, false, whistleHit],
  beaststaff_slam: [7, 18, false, staffSlam],
  vinewhip_lash: [6, 20, false, lash], vinewhip_hit: [4, 22, false, lashHit],
  beast_root_wrap: [6, 8, true, rootWrap],
  [`${B}sinhvat_10`]: [4, 16, true, wolfTrail(false)], [`${B}sinhvat_10_hit`]: [5, 20, false, biteHit],
  [`${B}sinhvat_20`]: [8, 8, true, birdScan], [`${B}sinhvat_30`]: [8, 10, true, bearPull],
  [`${B}sinhvat_40`]: [4, 16, true, wolfTrail(true)], [`${B}sinhvat_40_hit`]: [5, 20, false, packHit],
  [`${B}sinhvat_50`]: [8, 10, true, tigerZone], [`${B}sinhvat_50_hit`]: [6, 16, false, tigerHit],
  [`${B}thucvat_10`]: [8, 8, false, vineSnare],
  [`${B}thucvat_20`]: [4, 14, true, vineBolt], [`${B}thucvat_20_hit`]: [5, 18, false, vineBoltHit],
  [`${B}thucvat_30`]: [8, 8, true, treantZone],
  [`${B}thucvat_40`]: [8, 8, true, groveZone], [`${B}thucvat_40_hit`]: [6, 14, false, groveHit],
  [`${B}thucvat_50`]: [8, 8, true, lifeZone],
  beaststaff_bolt: [4, 14, true, staffBolt],
  tal_beastmaster_he1_f0: [8, 8, true, bearGuard], tal_beastmaster_he1_f1: [8, 8, true, nooseZone],
  vinewhip_bloom: [7, 12, false, bloom],
};
export const BEAST_CLIPS = Object.fromEntries(Object.entries(FX).map(([k, [frames, fps, loop]]) => [k, { fps, loop, facings: ['side'], frames }]));
export const BEAST_GEN = Object.fromEntries(Object.entries(FX).map(([k, v]) => [k, v[3]]));
