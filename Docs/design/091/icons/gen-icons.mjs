// Icon 3 Lối 0.9.1 (Dom DES-1, B-K-251229-311) · Phiên bản: v1.00 · 2026-12-29
// Mỗi Lối: 1 icon Lối (bảng §0.4 kế hoạch) + 5 icon tầng T0–T4 (tên tạm US-091 §2.1). T4 = chiêu lớn cuối.
// Chuẩn như class_kit_icons_own.mjs: 64×64, viền mực #14122B, 2 tông + vệt sáng, quầng màu hệ; bảng màu hệ = Docs/design/SKILL-VFX.md §2.
// ART-SYNC-01: một Lối = một hệ = một họ hình: Kim → khiên lục giác thép + cyan; Sét → tia tím-trắng (KHÔNG vàng); Thực vật → lá + vòng ngắm lime.
// Tầng lớn dần theo mẫu kế hoạch §0.3: T0 nhỏ → T1 mở cỗ máy → T2 mở rộng → T3 bắt đầu bùng → T4 bùng nổ (to nhất, quầng rộng nhất).
// Chạy: node Docs/design/091/icons/gen-icons.mjs  → ghi *.svg cạnh tệp này. Không đụng atlas; Dev chép sang art/src khi gắn.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { C, Svg, circle, line, ngon, path, poly, polyline, star } from '../../../../art/src/lib.mjs';

const OUT = dirname(fileURLToPath(import.meta.url));
const KIM = { core: '#FFFFFF', main: '#DDE6F5', sub: '#B9C6DC', dark: '#5B6478', acc: C.cyan, gold: C.gold };
const SET = { core: '#FFFFFF', main: '#D9B8FF', sub: '#B266FF', dark: '#6A2BD9' };
const TV = { core: '#E6FFB0', main: '#9BFF3C', sub: '#2F8F4E', dark: '#1F5F38' };
const rad = (d) => (d * Math.PI) / 180;
const ink = (p, col, w = 3.5) => [polyline(p, C.ink, w + 3.5), polyline(p, col, w)];
const inkD = (d, col, w = 3.5) => [path(d, 'none', { sw: w + 3.5, stroke: C.ink }), path(d, 'none', { sw: w, stroke: col })];
const rays = (cx, cy, r1, r2, n, col, w = 3, a0 = 0) => {
  const o = [];
  for (let k = 0; k < n; k++) { const a = rad(a0 + (k * 360) / n); o.push(...ink([[cx + Math.cos(a) * r1, cy + Math.sin(a) * r1], [cx + Math.cos(a) * r2, cy + Math.sin(a) * r2]], col, w)); }
  return o;
};
const spark = (x, y, r, col = C.white) => poly(star(x, y, r, r * 0.32, 4), col, { sw: 1.8 });

/* ---------- Kim: khiên lục giác ---------- */
const shield = (cx, cy, r, op = 1) => {
  const hex = ngon(cx, cy, r, 6, -90);
  const half = [hex[0], hex[1], hex[2], hex[3]];
  return [poly(hex, KIM.main, { sw: 3.5, op }), poly(half, KIM.sub, { sw: 0, op }), poly(hex, 'none', { sw: 3.5 }),
    poly(ngon(cx, cy, r * 0.68, 6, -90), '#232A45', { sw: 2.5 }), poly(ngon(cx, cy, r * 0.68, 6, -90), 'none', { sw: 2, stroke: KIM.acc })];
};
const plus = (x, y, r, col = KIM.gold) => poly([[x - r * 0.33, y - r], [x + r * 0.33, y - r], [x + r * 0.33, y - r * 0.33], [x + r, y - r * 0.33], [x + r, y + r * 0.33], [x + r * 0.33, y + r * 0.33], [x + r * 0.33, y + r], [x - r * 0.33, y + r], [x - r * 0.33, y + r * 0.33], [x - r, y + r * 0.33], [x - r, y - r * 0.33], [x - r * 0.33, y - r * 0.33]], col, { sw: 2.5 });
const KHIEN = {
  loi: (s) => { s.add(s.glow(30, 34, 28, KIM.acc, 0.4), ...shield(28, 34, 22), plus(50, 16, 9)); },
  t0: (s) => { s.add(s.glow(32, 34, 20, KIM.acc, 0.3), ...shield(32, 34, 17)); },
  t1: (s) => { s.add(s.glow(32, 34, 26, KIM.acc, 0.38), ...shield(32, 34, 24), poly(star(32, 34, 9, 3, 4), KIM.gold, { sw: 2 })); },
  t2: (s) => { s.add(s.glow(32, 36, 30, KIM.acc, 0.42), ...shield(20, 38, 16, 0.9), ...shield(30, 34, 19), ...shield(40, 30, 20), plus(52, 52, 8)); },
  t3: (s) => {
    s.add(s.glow(32, 34, 31, KIM.acc, 0.5), ...rays(32, 34, 24, 31, 6, KIM.acc, 3, -60), ...shield(32, 34, 22));
    for (const [x, y] of [[8, 14], [56, 14], [8, 54], [56, 54]]) s.add(poly(ngon(x, y, 5, 3, rad(x) * 30), KIM.main, { sw: 2 }));
    s.add(spark(32, 34, 9, KIM.gold));
  },
  t4: (s) => {
    s.add(s.glow(32, 34, 32, KIM.acc, 0.6), s.glow(32, 34, 20, KIM.gold, 0.5), circle(32, 34, 29, 'none', { sw: 3, stroke: KIM.acc }));
    s.add(...rays(32, 34, 22, 31, 12, KIM.gold, 2.6, -90), ...shield(32, 34, 21), spark(32, 34, 11, C.white), spark(52, 12, 6, KIM.gold), spark(12, 54, 5, KIM.acc));
  },
};

/* ---------- Sét: tia tím-trắng nhảy giữa các chấm ---------- */
const zig = (pts, w = 4) => [polyline(pts, C.ink, w + 4), polyline(pts, SET.sub, w + 1.5), polyline(pts, SET.core, w - 1.5)];
const node = (x, y, r = 5) => [circle(x, y, r + 2, C.ink), circle(x, y, r, SET.main), circle(x - r * 0.3, y - r * 0.3, r * 0.35, C.white)];
const boltShape = (cx, cy, k = 1) => poly([[cx + 3 * k, cy - 22 * k], [cx - 10 * k, cy + 2 * k], [cx - 1 * k, cy + 2 * k], [cx - 5 * k, cy + 22 * k], [cx + 11 * k, cy - 4 * k], [cx + 2 * k, cy - 4 * k]], SET.main, { sw: 3.5 });
const SETN = {
  loi: (s) => { s.add(s.glow(26, 34, 26, SET.sub, 0.45), boltShape(24, 34, 1.05), ...ink([[38, 46], [54, 18]], SET.core, 3), poly([[56, 12], [58, 26], [47, 20]], SET.main, { sw: 2.5 })); },
  t0: (s) => { s.add(s.glow(32, 34, 20, SET.sub, 0.35), boltShape(32, 34, 0.8)); },
  t1: (s) => { s.add(s.glow(30, 34, 28, SET.sub, 0.45), boltShape(20, 34, 0.9), ...zig([[30, 30], [38, 22], [42, 28], [50, 18]]), ...node(52, 16, 6)); },
  t2: (s) => { s.add(s.glow(32, 34, 30, SET.sub, 0.5), ...zig([[10, 50], [20, 38], [24, 44], [34, 30]]), ...zig([[34, 30], [42, 36], [46, 24], [54, 18]]), ...node(10, 50, 5), ...node(34, 30, 6), ...node(54, 18, 6)); },
  t3: (s) => {
    s.add(s.glow(32, 32, 31, SET.sub, 0.55));
    const P = [[12, 14], [52, 12], [56, 50], [10, 52], [32, 32]];
    for (const [a, b] of [[0, 4], [1, 4], [2, 4], [3, 4], [0, 1], [1, 2], [2, 3], [3, 0]]) s.add(...zig([P[a], [(P[a][0] + P[b][0]) / 2 + 3, (P[a][1] + P[b][1]) / 2 - 3], P[b]], 3));
    for (const p of P) s.add(...node(p[0], p[1], 5));
  },
  t4: (s) => {
    s.add(s.glow(32, 30, 32, SET.sub, 0.65), s.glow(32, 22, 18, SET.core, 0.5));
    s.add(path('M8 26 Q8 12 20 14 Q24 4 36 8 Q46 4 52 14 Q60 14 58 26 Z', SET.dark, { sw: 3.5 }), path('M14 22 Q20 16 28 18 Q36 12 44 18 Q52 18 54 22', 'none', { sw: 2.5, stroke: SET.main }));
    for (const [x, k] of [[16, 0.6], [32, 0.85], [48, 0.6]]) s.add(boltShape(x, 44, k));
    s.add(spark(32, 58, 5, SET.core), spark(8, 46, 4, SET.main), spark(56, 46, 4, SET.main));
  },
};

/* ---------- Thực vật: lá + vòng ngắm lime ---------- */
const leaf = (cx, cy, r, a = -45, col = TV.main) => {
  const c = Math.cos(rad(a)), sn = Math.sin(rad(a));
  const T = (x, y) => `${(cx + x * c - y * sn).toFixed(2)} ${(cy + x * sn + y * c).toFixed(2)}`;
  return [path(`M${T(-r, 0)} Q${T(0, -r * 0.7)} ${T(r, 0)} Q${T(0, r * 0.7)} ${T(-r, 0)} Z`, col, { sw: 2.6 }), path(`M${T(-r * 0.8, 0)} L${T(r * 0.8, 0)}`, 'none', { sw: 1.6, stroke: TV.dark })];
};
const reticle = (cx, cy, r, col = TV.main) => [circle(cx, cy, r, 'none', { sw: 7, stroke: C.ink }), circle(cx, cy, r, 'none', { sw: 3.5, stroke: col }),
  ...[0, 90, 180, 270].flatMap((d) => ink([[cx + Math.cos(rad(d)) * (r - 5), cy + Math.sin(rad(d)) * (r - 5)], [cx + Math.cos(rad(d)) * (r + 6), cy + Math.sin(rad(d)) * (r + 6)]], col, 3))];
const DAU = {
  loi: (s) => { s.add(s.glow(32, 34, 28, TV.main, 0.4), ...reticle(36, 30, 18), ...leaf(20, 46, 13, -40)); },
  t0: (s) => { s.add(s.glow(32, 34, 20, TV.main, 0.32), ...leaf(32, 34, 17, -40)); },
  t1: (s) => { s.add(s.glow(32, 32, 27, TV.main, 0.4), ...reticle(32, 32, 20), ...leaf(32, 32, 10, -40)); },
  t2: (s) => { s.add(s.glow(32, 32, 30, TV.main, 0.45), ...reticle(32, 32, 22), ...leaf(26, 36, 8, -30), ...leaf(32, 28, 8, -50), ...leaf(38, 36, 8, -70), poly([[50, 50], [54, 50], [54, 46], [58, 46], [58, 50], [62, 50], [62, 54], [58, 54], [58, 58], [54, 58], [54, 54], [50, 54]], TV.core, { sw: 2.2 })); },
  t3: (s) => {
    s.add(s.glow(32, 32, 31, TV.main, 0.52), ...reticle(32, 32, 16, TV.core));
    for (let k = 0; k < 6; k++) { const a = k * 60 - 90; s.add(...leaf(32 + Math.cos(rad(a)) * 23, 32 + Math.sin(rad(a)) * 23, 7, a)); }
    s.add(spark(32, 32, 9, TV.core));
  },
  t4: (s) => {
    s.add(s.glow(34, 32, 32, TV.main, 0.62), s.glow(40, 26, 16, TV.core, 0.5), ...reticle(40, 26, 17, TV.core));
    for (let k = 0; k < 8; k++) { const a = k * 45; s.add(...leaf(40 + Math.cos(rad(a)) * 26, 26 + Math.sin(rad(a)) * 26, 5.5, a)); }
    s.add(...ink([[6, 58], [36, 30]], '#6B4A3A', 4), poly([[42, 24], [30, 30], [36, 36]], KIM.main, { sw: 2.5 }), ...leaf(10, 52, 6, 45, TV.core), ...leaf(14, 58, 6, 15, TV.core), spark(40, 26, 7, C.white));
  },
};

const SETS = { khien_day_len: KHIEN, set_nhay: SETN, dau_chong: DAU };
const list = [];
for (const [lo, fns] of Object.entries(SETS))
  for (const [k, fn] of Object.entries(fns)) {
    const s = new Svg(64);
    fn(s);
    const name = `${lo}_${k}.svg`;
    writeFileSync(join(OUT, name), String(s));
    list.push(name);
  }
console.log(`ghi ${list.length} icon:`, list.join(' '));
