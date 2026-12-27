// Icon trang bị 3 BỘ NGHỀ (sets.json có `classAffinity`) + NHẪN của 5 bộ vùng → khung `set_<setId>_<slot>` trong icons_items.
// K-251227-188 (Dom): mỗi bộ một "ngôn ngữ hình" riêng, đọc khác nhau ở 44 px (không chỉ đổi màu):
//   dawn_guard    (Vệ Binh Bình Minh, Hộ vệ) — giáp tấm VUÔNG dày, chùm TIA NẮNG nhọn tỏa lên, mặt trời mọc (nửa đĩa trên vạch chân trời)
//   wind_traveler (Lữ Khách Gió, Xạ thủ)     — dáng thon, LƯỠI VÂY vuốt ngược về sau-phải, vệt gió, mũi tên
//   starlight     (Tinh Tú, Pháp sư)          — chóp NHỌN, sao 4 cánh, vòng QUỸ ĐẠO, sừng trăng lưỡi liềm
// Khiên Vệ Binh có sẵn vẽ lại cùng họa tiết (SET-TIER-COLOR v1.01 §4).
// Nhẫn bộ vùng giữ bảng màu + họa tiết của set_regions.mjs (REGION_SETS).
// Gọi từ icons_items.mjs: addClassSetIcons(put, icon, { cel }) và addRegionSetRings(put, icon, { cel }).
import { C, poly, path, line, polyline, circle, ellipse, rect, g, ngon, star, mix } from './lib.mjs';
import { REGION_SETS } from './set_regions.mjs';

export const CLASS_SETS = {
  dawn_guard: { m: '#F2A33A', d: '#B8620E', hi: '#FFE3A0', dk: '#2A1A12', e: C.gold, e2: '#FF5A2A' },
  wind_traveler: { m: '#23A58A', d: '#146A5A', hi: '#A8F5DC', dk: '#0F2A24', e: C.lime, e2: C.orange },
  starlight: { m: '#6A3DE8', d: '#4E2BB8', hi: '#B9A4FF', dk: '#1A1240', e: C.gold, e2: '#8FE8FF' },
};

// ------------------------------------------------------------------ ký hiệu bộ
/** Mặt trời mọc: nửa đĩa trên vạch chân trời + 5 tia. */
function sunSym(x, y, r, P) {
  let o = '';
  for (let k = 0; k < 5; k++) {
    const a = Math.PI + ((k + 0.5) / 5) * Math.PI;
    const c = Math.cos(a), s = Math.sin(a), px = -s, py = c;
    o += poly([[x + c * r * 0.95 + px * r * 0.22, y + s * r * 0.95 + py * r * 0.22], [x + c * r * 1.7, y + s * r * 1.7], [x + c * r * 0.95 - px * r * 0.22, y + s * r * 0.95 - py * r * 0.22]], P.e, { sw: 1.4 });
  }
  o += path(`M${x - r * 0.8} ${y} A${r * 0.8} ${r * 0.8} 0 0 1 ${x + r * 0.8} ${y}Z`, P.e, { sw: 1.8 });
  o += line(x - r * 1.35, y + 0.5, x + r * 1.35, y + 0.5, C.ink, 2.6) + line(x - r * 1.1, y + 0.5, x + r * 1.1, y + 0.5, P.e2, 1.3);
  return o;
}
/** Hai vệt gió + mũi tên vuốt về phải. */
function windSym(x, y, r, P) {
  return path(`M${x - r} ${y - r * 0.55} Q${x} ${y - r * 0.9} ${x + r * 0.9} ${y - r * 0.1}`, 'none', { sw: 2.4, stroke: P.e }) +
    path(`M${x - r} ${y + r * 0.35} Q${x - r * 0.1} ${y} ${x + r * 0.5} ${y + r * 0.6}`, 'none', { sw: 2.2, stroke: P.e }) +
    poly([[x + r * 0.3, y - r * 0.7], [x + r * 1.15, y - r * 0.05], [x + r * 0.25, y + r * 0.35]], P.e2, { sw: 1.4 });
}
/** Sao 4 cánh vàng. */
function starSym(x, y, r, P) {
  return poly(star(x, y, r * 1.15, r * 0.38, 4), P.e, { sw: 1.6 }) + circle(x, y, r * 0.22, '#FFF6C8');
}
const SYM = { dawn_guard: sunSym, wind_traveler: windSym, starlight: starSym };

/** Lõi huy hiệu: nền tối + ký hiệu bộ. */
function core(s, id, P, x, y, r, shape = 'hex') {
  s.add(s.glow(x, y, r * 2, P.e, 0.5));
  if (shape === 'circle') s.add(circle(x, y, r, P.dk, { sw: 2.5 }));
  else if (shape === 'diamond') s.add(poly([[x, y - r * 1.2], [x + r, y], [x, y + r * 1.2], [x - r, y]], P.dk, { sw: 2.5 }));
  else if (shape === 'rect') s.add(rect(x - r * 1.2, y - r * 0.9, r * 2.4, r * 1.8, P.dk, { sw: 2.5, rx: 1.5 }));
  else s.add(poly(ngon(x, y, r, 6, -90), P.dk, { sw: 2.5 }));
  s.add(SYM[id](x, shape === 'rect' && id === 'dawn_guard' ? y + r * 0.35 : y, r * 0.62, P));
}

/** Chùm tia nhọn tỏa từ tâm (x,y) theo dải góc [a0..a1] độ. */
function rays(x, y, n, a0, a1, rIn, rOut, w, fill) {
  let o = '';
  for (let k = 0; k < n; k++) {
    const a = ((a0 + (n === 1 ? 0 : (k / (n - 1)) * (a1 - a0))) * Math.PI) / 180;
    const c = Math.cos(a), s = Math.sin(a), px = -s, py = c;
    const ro = rOut * (k % 2 && n > 3 ? 0.82 : 1);
    o += poly([[x + c * rIn + px * w, y + s * rIn + py * w], [x + c * ro, y + s * ro], [x + c * rIn - px * w, y + s * rIn - py * w]], fill, { sw: 2.2 });
  }
  return o;
}
/** Lưỡi vây cong vuốt ngược: gốc (x,y), hướng (dx,dy), độ dày w. */
function fin(x, y, dx, dy, w, fill, hi) {
  const ex = x + dx, ey = y + dy;
  const nx = -dy, ny = dx, L = Math.hypot(dx, dy) || 1;
  const ox = (nx / L) * w, oy = (ny / L) * w;
  return path(`M${x - ox} ${y - oy} Q${x + dx * 0.45 - ox * 1.6} ${y + dy * 0.45 - oy * 1.6} ${ex} ${ey} Q${x + dx * 0.55 + ox * 0.4} ${y + dy * 0.55 + oy * 0.4} ${x + ox} ${y + oy}Z`, fill, { sw: 2.4 }) +
    (hi ? line(x - ox * 0.4, y - oy * 0.4, x + dx * 0.7 - ox * 0.6, y + dy * 0.7 - oy * 0.6, hi, 1.4) : '');
}
const sparkle = (x, y, r, col) => poly(star(x, y, r, r * 0.3, 4), col, { sw: 1.2 });

// ================================================================== HỘ VỆ — VỆ BINH BÌNH MINH (vuông + tia nắng)
const D = {
  helmet(s, P, h) {
    s.add(rays(32, 20, 5, -150, -30, 12, 26, 3.6, P.e));
    const shell = [[13, 14], [51, 14], [55, 28], [53, 50], [43, 59], [21, 59], [11, 50], [9, 28]];
    s.add(h.cel(s, shell, P.m, P.d));
    s.add(line(15, 18, 49, 18, P.hi, 2.2));
    s.add(rect(9, 30, 46, 9, P.dk, { sw: 3 }), rect(30, 30, 4, 22, P.dk, { sw: 0 }));
    s.add(s.glow(32, 34, 18, P.e, 0.5, 6), line(13, 34.5, 28, 34.5, P.e, 2.4), line(36, 34.5, 51, 34.5, P.e, 2.4));
    s.add(rect(28, 39, 8, 14, P.dk, { sw: 2.5 }));
    for (const x of [16, 48]) s.add(rect(x - 3, 44, 6, 8, P.d, { sw: 2 }));
    s.add(sunSym(32, 26, 4.2, P));
  },
  armor(s, P, h) {
    const t = [[17, 12], [47, 12], [52, 30], [48, 58], [16, 58], [12, 30]];
    s.add(h.cel(s, t, P.m, P.d));
    s.add(line(20, 46, 44, 46, C.ink, 2), line(18, 52, 46, 52, C.ink, 2), line(24, 14, 40, 14, P.hi, 2));
    // Giáp vai vuông khổng lồ + 3 tia trên mỗi vai.
    s.add(rays(10, 16, 3, -150, -70, 2, 13, 2.8, P.e), rays(54, 16, 3, -110, -30, 2, 13, 2.8, P.e));
    s.add(rect(1, 14, 20, 16, P.hi, { sw: 3, rx: 1 }), rect(43, 14, 20, 16, P.m, { sw: 3, rx: 1 }));
    s.add(line(4, 24, 18, 24, P.d, 2), line(46, 24, 60, 24, P.dk, 2));
    // Ngực = mặt trời mọc lớn.
    s.add(s.glow(32, 32, 16, P.e, 0.55));
    s.add(rect(21, 24, 22, 16, P.dk, { sw: 2.5, rx: 2 }));
    s.add(sunSym(32, 35, 5.8, P));
  },
  belt(s, P, h) {
    s.add(rect(3, 22, 58, 16, P.dk, { sw: 3.5 }), line(5, 26, 59, 26, mix(P.dk, '#FFFFFF', 0.25), 2));
    for (const x of [5, 47]) s.add(rect(x, 37, 12, 16, x < 30 ? P.m : P.d, { sw: 3 }), line(x + 2, 44, x + 10, 44, P.dk, 1.8));
    s.add(rays(32, 30, 5, -160, -20, 12, 20, 3, P.e));
    s.add(rect(18, 18, 28, 24, P.m, { sw: 3.5, rx: 1 }), rect(18, 18, 28, 4, P.hi, { sw: 0 }));
    core(s, 'dawn_guard', P, 32, 31, 8.5, 'rect');
  },
  pants(s, P, h) {
    const p = [[12, 6], [52, 6], [54, 58], [36, 58], [34, 26], [30, 26], [28, 58], [10, 58]];
    s.add(h.cel(s, p, P.m, P.d));
    s.add(rect(10, 3, 44, 9, P.dk, { sw: 3 }), rect(28, 4, 8, 7, P.e, { sw: 2 }));
    s.add(rect(12, 14, 17, 12, P.hi, { sw: 2.5 }), rect(35, 14, 17, 12, P.m, { sw: 2.5 }));
    // Bịt gối = đĩa nắng có gai.
    for (const x of [19.5, 44.5]) {
      s.add(poly(star(x, 41, 10, 6, 8, -90), P.e, { sw: 2.2 }));
      s.add(circle(x, 41, 5.5, P.dk, { sw: 2 }), circle(x, 41, 2.5, P.e2));
    }
  },
  gloves(s, P, h) {
    const f = [[6, 20], [44, 14], [56, 22], [56, 40], [26, 46], [8, 40]];
    s.add(rays(30, 16, 3, -125, -60, 3, 14, 3.2, P.e));
    s.add(h.cel(s, f, P.m, P.d, 36));
    s.add(line(10, 24, 42, 18, P.hi, 2));
    for (const x of [16, 27, 38]) s.add(rect(x - 4, 21, 8, 6, P.d, { sw: 2 }));
    core(s, 'dawn_guard', P, 32, 34, 6.5, 'rect');
    s.add(rect(14, 44, 26, 16, P.dk, { sw: 3 }), rect(14, 44, 26, 4, P.d, { sw: 0 }), line(18, 53, 36, 53, P.e, 2.2));
  },
  boots(s, P, h) {
    s.add(s.glow(30, 60, 24, P.e2, 0.45, 5));
    s.add(rays(31, 8, 3, -140, -40, 2, 10, 3, P.e));
    const b = [[17, 6], [45, 6], [45, 32], [60, 40], [60, 56], [8, 56], [10, 34]];
    s.add(h.cel(s, b, P.m, P.d, 34));
    s.add(rect(15, 4, 32, 7, P.hi, { sw: 3 }));
    s.add(rect(4, 26, 12, 22, P.d, { sw: 3 }));
    s.add(rect(8, 49, 54, 10, P.dk, { sw: 3 }), line(12, 54, 58, 54, P.e, 2));
    s.add(rays(31, 26, 5, -170, -10, 8, 17, 2.8, P.e));
    core(s, 'dawn_guard', P, 31, 26, 7, 'rect');
  },
  necklace(s, P, h) {
    const chain = [[10, 4], [18, 24], [32, 32], [46, 24], [54, 4]];
    s.add(polyline(chain, C.ink, 6), polyline(chain, P.hi, 3, { dash: '4 2.5' }));
    s.add(s.glow(32, 48, 20, P.e, 0.55));
    // Mặt trời mọc: nửa đĩa trên thanh chân trời, tia tỏa.
    s.add(rays(32, 52, 7, -170, -10, 10, 22, 3.2, P.e));
    s.add(path('M19 52 A13 13 0 0 1 45 52Z', P.e2, { sw: 3 }), path('M24 52 A8 8 0 0 1 40 52Z', P.e, { sw: 0 }));
    s.add(rect(12, 52, 40, 7, P.dk, { sw: 3 }), line(16, 55.5, 48, 55.5, P.e, 2));
  },
  shield(s, P, h) {
    s.add(rays(32, 30, 7, -165, -15, 20, 31, 3.4, P.e));
    const t = [[10, 12], [54, 12], [54, 40], [32, 62], [10, 40]];
    s.add(h.cel(s, t, P.m, P.d));
    s.add(polyline([[13, 15], [51, 15]], P.hi, 2.2));
    s.add(poly([[16, 18], [48, 18], [48, 38], [32, 54], [16, 38]], 'none', { sw: 2.5, stroke: P.dk }));
    s.add(s.glow(32, 34, 16, P.e, 0.55));
    s.add(sunSym(32, 38, 8, P));
  },
};

// ================================================================== XẠ THỦ — LỮ KHÁCH GIÓ (thon + vây vuốt ngược)
const W = {
  helmet(s, P, h) {
    s.add(fin(22, 14, 38, -10, 4, P.hi, C.white), fin(20, 22, 40, -2, 3.2, P.m, P.hi));
    const shell = [[30, 8], [46, 12], [54, 26], [52, 42], [44, 54], [26, 58], [14, 50], [10, 32], [16, 16]];
    s.add(h.cel(s, shell, P.m, P.d));
    s.add(polyline([[16, 18], [24, 11], [31, 9]], P.hi, 2));
    // Kính chữ V xếch.
    s.add(s.glow(32, 32, 20, P.e, 0.45, 8));
    s.add(poly([[10, 26], [33, 34], [55, 24], [52, 34], [33, 42], [13, 35]], P.e, { sw: 3 }), line(16, 30, 30, 35, C.white, 2));
    s.add(path('M20 46 Q32 52 44 44 L42 50 Q32 57 22 51Z', P.dk, { sw: 2.5 }));
    s.add(windSym(42, 18, 4.5, P));
  },
  armor(s, P, h) {
    const t = [[19, 10], [45, 10], [49, 30], [43, 58], [21, 58], [15, 30]];
    s.add(h.cel(s, t, P.m, P.d));
    s.add(polyline([[21, 12], [32, 26], [43, 12]], C.ink, 2.2), line(26, 11, 38, 11, P.hi, 2));
    // Vai trái có 2 lưỡi vây vuốt ngược; vai phải gọn.
    s.add(fin(14, 18, -12, -14, 3.6, P.hi, C.white), fin(16, 24, -14, -4, 3, P.m));
    s.add(poly([[6, 18], [20, 12], [24, 22], [18, 30], [8, 28]], P.hi, { sw: 3 }));
    s.add(poly([[58, 20], [46, 12], [41, 22], [46, 28]], P.d, { sw: 3 }));
    // Dây đeo chéo + vệt gió.
    s.add(path('M18 16 L46 52', 'none', { sw: 7, stroke: C.ink }), path('M18 16 L46 52', 'none', { sw: 4, stroke: P.dk }));
    for (const [x, y] of [[24, 24], [31, 33], [38, 42]]) s.add(rect(x - 2, y - 2, 4, 4, P.e, { sw: 1.2 }));
    s.add(path('M20 48 Q30 44 40 50', 'none', { sw: 2.2, stroke: P.e }), path('M22 54 Q30 51 36 55', 'none', { sw: 2, stroke: P.e, op: 0.8 }));
  },
  belt(s, P, h) {
    // Dải băng tung bay về phải.
    s.add(path('M40 36 Q52 44 62 40 Q56 50 60 58 Q48 52 38 44Z', P.e2, { sw: 2.5 }));
    s.add(rect(2, 26, 60, 11, P.dk, { sw: 3.5 }), line(4, 29, 60, 29, mix(P.dk, '#FFFFFF', 0.25), 1.8));
    // Túi tên bên trái.
    s.add(rect(5, 34, 12, 18, P.m, { sw: 3, rx: 2 }), line(8, 38, 14, 38, P.e, 2));
    for (const x of [8, 11.5, 15]) s.add(poly([[x - 1.5, 34], [x, 28], [x + 1.5, 34]], P.hi, { sw: 1.4 }));
    // Khóa mũi tên.
    s.add(poly([[20, 22], [40, 22], [48, 31.5], [40, 41], [20, 41], [26, 31.5]], P.m, { sw: 3 }));
    s.add(s.glow(35, 31.5, 10, P.e, 0.5), poly([[28, 26], [38, 26], [43, 31.5], [38, 37], [28, 37], [32, 31.5]], P.dk, { sw: 2 }));
    s.add(poly([[31, 28], [40, 31.5], [31, 35]], P.e, { sw: 1.4 }));
  },
  pants(s, P, h) {
    const p = [[16, 6], [48, 6], [50, 58], [36, 58], [33, 26], [31, 26], [28, 58], [14, 58]];
    s.add(h.cel(s, p, P.m, P.d));
    s.add(rect(14, 4, 36, 7, P.dk, { sw: 3 }), poly([[29, 5], [36, 7.5], [29, 10]], P.e, { sw: 1.4 }));
    // Sọc tốc độ xéo.
    for (const [x, y] of [[16, 18], [36, 18], [16, 26], [36, 26]]) s.add(poly([[x, y + 4], [x + 9, y - 2], [x + 12, y - 2], [x + 3, y + 4]], P.e, { sw: 1.4 }));
    // Vây gối vuốt ngược.
    s.add(fin(16, 42, -14, -8, 3.2, P.hi, C.white), fin(48, 42, 14, -8, 3.2, P.hi, C.white));
    s.add(poly([[14, 38], [28, 38], [28, 46], [15, 46]], P.dk, { sw: 2.5 }), poly([[36, 38], [50, 38], [49, 46], [36, 46]], P.dk, { sw: 2.5 }));
  },
  gloves(s, P, h) {
    // Bao tay cung thủ: ngón hở, cổ tay có vây vuốt ngược.
    s.add(fin(36, 50, 26, 8, 3.8, P.hi, C.white));
    const f = [[10, 24], [40, 16], [50, 22], [50, 38], [28, 46], [14, 40]];
    s.add(h.cel(s, f, P.m, P.d, 36));
    for (const [x, y] of [[12, 20], [21, 17.5], [30, 15]]) s.add(rect(x, y - 4, 6, 7, P.d, { sw: 2, rx: 2 }), line(x + 1.5, y - 2.5, x + 4.5, y - 2.5, P.hi, 1.2));
    s.add(path('M14 32 Q28 26 46 28', 'none', { sw: 2.4, stroke: P.e }));
    s.add(poly([[18, 42], [36, 38], [40, 56], [20, 58]], P.dk, { sw: 3 }), line(22, 50, 37, 47, P.e, 2));
    s.add(windSym(31, 34, 4, P));
  },
  boots(s, P, h) {
    // Vệt gió kéo sau gót + cánh lưỡi ở gót.
    s.add(path('M0 46 Q10 42 18 46', 'none', { sw: 2.4, stroke: P.e }), path('M0 54 Q8 51 14 54', 'none', { sw: 2.2, stroke: P.e, op: 0.8 }));
    const b = [[22, 4], [40, 4], [40, 34], [62, 46], [60, 56], [14, 56], [16, 34]];
    s.add(h.cel(s, b, P.m, P.d, 32));
    s.add(fin(18, 24, -16, -18, 4, P.hi, C.white), fin(17, 32, -16, -8, 3.4, P.m, P.hi));
    s.add(rect(20, 2, 22, 6, P.hi, { sw: 3 }));
    s.add(path('M14 50 L62 50 L60 57 L14 57Z', P.dk, { sw: 3 }), line(20, 53.5, 56, 53.5, P.e, 2));
    s.add(poly([[22, 16], [34, 12], [36, 16], [24, 20]], P.e, { sw: 1.4 }), poly([[22, 26], [34, 22], [36, 26], [24, 30]], P.e, { sw: 1.4 }));
  },
  necklace(s, P, h) {
    const chain = [[10, 4], [18, 24], [32, 32], [46, 24], [54, 4]];
    s.add(polyline(chain, C.ink, 6), polyline(chain, P.hi, 3, { dash: '4 2.5' }));
    s.add(s.glow(32, 48, 18, P.e, 0.5));
    // Mặt lông vũ-lưỡi chéo + mũi tên cam.
    s.add(path('M22 62 Q18 44 40 34 Q46 46 26 62Z', P.m, { sw: 3 }), path('M24 60 Q30 46 40 36', 'none', { sw: 2, stroke: P.e }));
    for (const [x, y] of [[27, 52], [31, 46], [35, 41]]) s.add(line(x, y, x + 6, y + 3, P.hi, 1.4));
    s.add(poly([[36, 30], [48, 28], [42, 40]], P.e2, { sw: 2.2 }));
  },
};

// ================================================================== PHÁP SƯ — TINH TÚ (chóp nhọn + sao 4 cánh + quỹ đạo)
const S = {
  helmet(s, P, h) {
    // Sừng trăng lưỡi liềm hai bên.
    s.add(path('M14 26 Q2 14 8 0 Q10 14 20 20Z', P.e, { sw: 2.5 }), path('M50 26 Q62 14 56 0 Q54 14 44 20Z', P.e, { sw: 2.5 }));
    const shell = [[32, 2], [44, 14], [52, 30], [48, 48], [40, 58], [24, 58], [16, 48], [12, 30], [20, 14]];
    s.add(h.cel(s, shell, P.m, P.d));
    s.add(polyline([[22, 16], [28, 9], [32, 5]], P.hi, 2));
    s.add(s.glow(32, 37, 18, P.e2, 0.45, 7));
    s.add(poly([[15, 33], [32, 38], [49, 33], [46, 41], [32, 44], [18, 41]], P.dk, { sw: 3 }));
    s.add(line(20, 37.5, 28, 39.5, P.e2, 2.4), line(36, 39.5, 44, 37.5, P.e2, 2.4));
    s.add(poly([[26, 47], [38, 47], [34, 56], [30, 56]], P.dk, { sw: 2 }));
    s.add(ellipse(32, 22, 13, 4, 'none', { sw: 1.6, stroke: P.e, dash: '3 2' }));
    s.add(s.glow(32, 22, 10, P.e, 0.6), starSym(32, 22, 6, P));
  },
  armor(s, P, h) {
    // Áo giáp-áo choàng: vạt dài loe, cổ cao nhọn.
    const t = [[18, 12], [46, 12], [50, 32], [56, 62], [8, 62], [14, 32]];
    s.add(h.cel(s, t, P.m, P.d));
    s.add(poly([[18, 12], [12, 2], [26, 10]], P.d, { sw: 2.5 }), poly([[46, 12], [52, 2], [38, 10]], P.d, { sw: 2.5 }));
    s.add(polyline([[10, 58], [54, 58]], P.e, 2.4), line(32, 44, 32, 62, C.ink, 2));
    // Giáp vai tròn có trăng liềm.
    for (const [x, col] of [[10, P.hi], [54, P.m]]) {
      s.add(circle(x, 22, 9, col, { sw: 3 }));
      s.add(path(`M${x - 2} ${15} A7 7 0 1 0 ${x + 4} ${28} A5.5 5.5 0 1 1 ${x - 2} ${15}Z`, P.e, { sw: 1.4 }));
    }
    s.add(ellipse(32, 31, 16, 5, 'none', { sw: 2, stroke: P.e, dash: '4 2' }));
    s.add(s.glow(32, 30, 14, P.e, 0.6), starSym(32, 30, 7.5, P));
    s.add(sparkle(22, 48, 2.6, P.e2), sparkle(42, 50, 2.2, P.e2));
  },
  belt(s, P, h) {
    s.add(rect(4, 24, 56, 13, P.dk, { sw: 3.5 }), line(6, 27.5, 58, 27.5, mix(P.dk, '#FFFFFF', 0.25), 2));
    // Dây treo bùa trăng.
    s.add(polyline([[14, 36], [12, 46]], C.ink, 3.5), polyline([[14, 36], [12, 46]], P.e, 1.6));
    s.add(path('M10 46 A6 6 0 1 0 18 54 A4.5 4.5 0 1 1 10 46Z', P.e, { sw: 2 }));
    s.add(polyline([[50, 36], [52, 44]], C.ink, 3.5), polyline([[50, 36], [52, 44]], P.e, 1.6), sparkle(52, 50, 5, P.e2));
    // Khóa tròn + vòng quỹ đạo.
    s.add(circle(32, 30.5, 13, P.m, { sw: 3.5 }));
    s.add(ellipse(32, 30.5, 19, 5.5, 'none', { sw: 2, stroke: P.e, dash: '4 2' }));
    core(s, 'starlight', P, 32, 30.5, 8, 'circle');
  },
  pants(s, P, h) {
    const p = [[14, 6], [50, 6], [52, 58], [36, 58], [33, 30], [31, 30], [28, 58], [12, 58]];
    s.add(h.cel(s, p, P.d, P.dk));
    // Vạt áo choàng trước dạng mũi nhọn.
    s.add(poly([[18, 10], [46, 10], [44, 34], [32, 46], [20, 34]], P.m, { sw: 3 }));
    s.add(polyline([[20, 34], [32, 46], [44, 34]], P.e, 2.2));
    s.add(rect(12, 3, 40, 8, P.dk, { sw: 3 }), circle(32, 7, 3, P.e, { sw: 1.5 }));
    s.add(s.glow(32, 24, 10, P.e, 0.55), starSym(32, 24, 6, P));
    s.add(polyline([[12, 54], [28, 54]], P.e, 2.2), polyline([[36, 54], [52, 54]], P.e, 2.2));
  },
  gloves(s, P, h) {
    // Cổ tay loe nhọn viền vàng.
    s.add(poly([[14, 42], [36, 38], [46, 62], [28, 56], [10, 62]], P.dk, { sw: 3 }), polyline([[10, 62], [28, 56], [46, 62]], P.e, 2));
    const f = [[8, 22], [40, 12], [52, 18], [54, 36], [28, 46], [12, 40]];
    s.add(poly([[50, 18], [60, 14], [62, 30], [54, 34]], P.d, { sw: 3 }));
    s.add(h.cel(s, f, P.m, P.d, 36));
    s.add(line(12, 26, 38, 17, P.hi, 2));
    s.add(g('rotate(-18 31 29)', ellipse(31, 29, 14, 4.5, 'none', { sw: 1.8, stroke: P.e, dash: '3 2' })));
    s.add(s.glow(31, 29, 12, P.e, 0.65), starSym(31, 29, 6.5, P));
  },
  boots(s, P, h) {
    // Bụi sao sau gót.
    s.add(sparkle(6, 50, 3.4, P.e2), sparkle(12, 60, 2.4, P.e), sparkle(4, 40, 2, P.e));
    const b = [[20, 6], [42, 6], [42, 34], [52, 42], [63, 52], [12, 56], [14, 36]];
    s.add(h.cel(s, b, P.m, P.d, 34));
    // Cổ giày loe nhọn 3 mũi.
    s.add(poly([[14, 10], [18, 0], [24, 6], [31, 0], [38, 6], [44, 0], [48, 10], [42, 12], [20, 12]], P.dk, { sw: 2.5 }), polyline([[18, 10], [44, 10]], P.e, 2));
    s.add(path('M12 50 L52 50 L63 54 L12 58Z', P.dk, { sw: 3 }), line(16, 54, 50, 54, P.e, 1.8));
    s.add(s.glow(29, 26, 11, P.e, 0.6), starSym(29, 26, 6.5, P));
  },
  necklace(s, P, h) {
    const chain = [[10, 4], [18, 24], [32, 33], [46, 24], [54, 4]];
    s.add(polyline(chain, C.ink, 6), polyline(chain, P.e, 3, { dash: '4 2.5' }));
    s.add(s.glow(32, 49, 18, P.e2, 0.5));
    // Trăng liềm ôm sao 4 cánh.
    s.add(path('M26 36 A14 14 0 1 0 44 60 A11 11 0 1 1 26 36Z', P.m, { sw: 3 }), path('M28 39 A11 11 0 0 0 30 58', 'none', { sw: 1.6, stroke: P.hi }));
    s.add(starSym(38, 46, 6.5, P));
  },
};

const BY_SET = { dawn_guard: D, wind_traveler: W, starlight: S };

// ================================================================== NHẪN (8 bộ): vòng chung, mặt nhẫn theo bộ
function band(s, P, h, shape = 8) {
  const o = ngon(32, 45, 16, shape, shape === 8 ? -67.5 : -90);
  const i = ngon(32, 45, 9, shape, shape === 8 ? -67.5 : -90);
  const d = `M${o.map((p) => p.join(' ')).join(' L')}Z M${i.map((p) => p.join(' ')).join(' L')}Z`;
  s.add(`<path d="${d}" fill="${P.m}" fill-rule="evenodd" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"/>`);
  s.add(polyline(o.slice(shape === 8 ? 5 : 3, shape === 8 ? 8 : 6), P.hi, 2));
  s.add(rect(27, 24, 10, 7, P.d, { sw: 2.5 }));
}
const RING_TOP = {
  dawn_guard(s, P) {
    s.add(s.glow(32, 16, 18, P.e, 0.6), rays(32, 20, 5, -160, -20, 7, 17, 2.8, P.e));
    s.add(rect(21, 16, 22, 10, P.m, { sw: 3 }), rect(24, 19, 16, 6, P.dk, { sw: 0 }), sunSym(32, 23.5, 4.2, P));
  },
  wind_traveler(s, P) {
    s.add(s.glow(34, 14, 16, P.e, 0.55));
    s.add(fin(22, 22, 34, -16, 4, P.hi, C.white));
    s.add(poly([[22, 12], [42, 14], [30, 26]], P.e, { sw: 2.6 }), poly([[40, 10], [52, 14], [42, 20]], P.e2, { sw: 2 }));
  },
  starlight(s, P) {
    s.add(s.glow(32, 13, 17, P.e, 0.6), ellipse(32, 14, 16, 4.5, 'none', { sw: 1.8, stroke: P.e2, dash: '3 2' }));
    s.add(poly(star(32, 13, 12, 4, 4), P.e, { sw: 2.4 }), circle(32, 13, 2.2, '#FFF6C8'));
  },
};
const REGION_RING_TOP = {
  moss(s, R) {
    s.add(s.glow(32, 14, 16, R.e, 0.55));
    s.add(path('M32 2 Q46 12 32 26 Q18 12 32 2Z', R.m, { sw: 3 }), path('M32 2 Q46 12 32 26Z', R.d, { sw: 0 }), path('M32 2 Q46 12 32 26 Q18 12 32 2Z', 'none', { sw: 3 }));
    s.add(line(32, 5, 32, 23, R.e, 1.8), path('M18 26 Q20 18 26 22 Q30 16 34 22 Q40 18 46 26Z', R.e, { sw: 2 }));
  },
  crystal(s, R) {
    s.add(s.glow(32, 14, 18, R.e, 0.6), rect(22, 20, 20, 8, R.dk, { sw: 2.5 }));
    for (const [x, ht, col] of [[24, 12, R.e2], [32, 20, R.e], [40, 12, R.e2]]) s.add(poly([[x - 5, 22], [x, 22 - ht], [x + 5, 22]], col, { sw: 2.4 }), line(x - 1, 20, x, 24 - ht, '#F0FDFF', 1.2));
  },
  mist(s, R) {
    s.add(s.glow(32, 14, 16, R.e, 0.55));
    s.add(rect(23, 4, 18, 22, R.d, { sw: 3, rx: 6 }), rect(26, 11, 12, 12, R.e, { rx: 4 }), rect(24, 2, 16, 5, R.hi, { sw: 2 }));
    s.add(line(28, 13, 28, 21, C.white, 1.4, { op: 0.7 }), path('M14 18 Q20 14 24 18', 'none', { sw: 2, stroke: R.e2 }), path('M40 18 Q44 14 50 18', 'none', { sw: 2, stroke: R.e2 }));
  },
  gear(s, R) {
    const pts = [];
    for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; const rr = k % 2 ? 9 : 12.5; pts.push([32 + Math.cos(a) * rr, 14 + Math.sin(a) * rr]); }
    s.add(s.glow(32, 14, 16, R.e, 0.5), poly(pts, R.hi, { sw: 2.8 }), circle(32, 14, 5.5, R.dk, { sw: 2 }), circle(32, 14, 2.6, R.e));
  },
  sunmoon(s, R) {
    for (let k = 0; k < 8; k++) s.add(g(`rotate(${k * 45} 32 14)`, poly([[30, 0], [34, 0], [32, 4]], R.e, { sw: 1.4 })));
    s.add(s.glow(32, 14, 15, R.e2, 0.5), circle(32, 14, 9.5, R.dk, { sw: 3 }), path('M32 4.5 A9.5 9.5 0 0 0 32 23.5Z', R.e, { sw: 0 }), circle(32, 14, 9.5, 'none', { sw: 3 }));
  },
};

/** Vẽ mặt nhẫn vào lớp riêng rồi trả về để phóng to (mặt nhẫn phải đọc được ở 44 px). */
function topOf(s, fn) {
  const keep = s.body;
  s.body = [];
  fn();
  const out = s.body;
  s.body = keep;
  return out;
}

export function addClassSetIcons(put, icon, h) {
  for (const [setId, P] of Object.entries(CLASS_SETS)) {
    const slots = { ...BY_SET[setId] };
    for (const [slot, fn] of Object.entries(slots)) put(`set_${setId}_${slot}`, icon((s) => fn(s, P, h)));
    put(`set_${setId}_ring`, icon((s) => { band(s, P, h, setId === 'dawn_guard' ? 6 : 8); s.add(g('translate(32 12) scale(1.25) translate(-32 -14)', ...topOf(s, () => RING_TOP[setId](s, P)))); }));
  }
}
export function addRegionSetRings(put, icon, h) {
  for (const [setId, R] of Object.entries(REGION_SETS)) {
    put(`set_${setId}_ring`, icon((s) => { band(s, R, h); s.add(g('translate(32 12) scale(1.25) translate(-32 -14)', ...topOf(s, () => REGION_RING_TOP[R.motif](s, R)))); }));
  }
}

// ================================================================== ÁO CHOÀNG (thêm 27/12 theo Harry: ô Áo choàng) — nhìn từ sau lưng
/** Thân áo choàng: cổ hẹp (y=8) loe xuống mép dưới; `hem` = danh sách điểm mép dưới từ phải sang trái. */
function cape(s, h, P, hem, { top = 8, wTop = 12, fill = P.m, dark = P.d } = {}) {
  const body = [[32 - wTop, top], [32 + wTop, top], ...hem];
  s.add(h.cel(s, body, fill, dark));
  return body;
}
const sawHem = (n, y0, x0 = 58, x1 = 6, d = 6) => { const o = []; for (let k = 0; k <= n * 2; k++) o.push([x0 - ((x0 - x1) * k) / (n * 2), k % 2 ? y0 : y0 - d]); return o; };
function collar(s, P, col = P.dk, clasp = P.e) {
  s.add(path('M16 10 Q32 18 48 10 L46 4 Q32 10 18 4Z', col, { sw: 2.8 }));
  s.add(s.glow(32, 10, 9, clasp, 0.6), poly(ngon(32, 10, 5, 6, -90), clasp, { sw: 2.2 }));
}
const CLOAK = {
  generic(s, h) {
    const P = { m: '#8C97AD', d: '#5B6478', hi: '#DDE6F5', dk: '#3A4258', e: C.cyan };
    cape(s, h, P, [[54, 58], [10, 58]]);
    s.add(line(24, 16, 18, 54, P.d, 2), line(40, 16, 46, 54, P.dk, 2), line(30, 14, 28, 56, P.hi, 1.6));
    collar(s, P);
  },
  dawn_guard(s, h, P) {
    // Dài, đỏ cam, mép răng cưa; tấm vai vuông + tia nắng sau cổ.
    s.add(rays(32, 12, 5, -160, -20, 6, 14, 2.6, P.e));
    cape(s, h, P, sawHem(4, 62, 58, 6, 7), { fill: '#E2502A', dark: '#A8321A', wTop: 14 });
    s.add(line(22, 18, 16, 52, '#A8321A', 2), line(42, 18, 48, 52, C.ink, 1.6, { op: 0.5 }));
    s.add(rect(10, 6, 16, 9, P.m, { sw: 2.8 }), rect(38, 6, 16, 9, P.d, { sw: 2.8 }));
    s.add(s.glow(32, 36, 12, P.e, 0.5), sunSym(32, 38, 6, P));
    collar(s, P, P.dk, P.e);
  },
  wind_traveler(s, h, P) {
    // Ngắn, xẻ dài giữa, hai vạt bay ngược về sau-phải.
    s.add(fin(36, 30, 26, 18, 6, P.m, P.hi));
    cape(s, h, P, [[50, 40], [60, 54], [40, 46], [33, 30], [28, 48], [8, 52], [16, 36]], { wTop: 11 });
    s.add(path('M14 44 Q24 40 30 44', 'none', { sw: 2.2, stroke: P.e }), path('M44 40 Q52 44 58 50', 'none', { sw: 2.2, stroke: P.e }));
    s.add(windSym(24, 24, 4.2, P));
    collar(s, P, P.dk, P.e2);
  },
  starlight(s, h, P) {
    // Áo choàng đêm dài, dải ngân hà chéo, sao rắc.
    cape(s, h, P, [[58, 62], [6, 62]], { fill: P.dk, dark: '#100B2A', wTop: 13 });
    s.add(path('M12 50 Q30 34 54 28 L56 36 Q32 42 14 58Z', P.m, { sw: 0, op: 0.9 }), path('M16 52 Q32 40 52 34', 'none', { sw: 1.6, stroke: P.hi, dash: '2 3' }));
    for (const [x, y, r] of [[20, 30, 3], [44, 50, 2.6], [30, 52, 2], [48, 22, 2]]) s.add(sparkle(x, y, r, P.e2));
    s.add(polyline([[6, 62], [58, 62]], P.e, 2.4), starSym(32, 40, 5, P));
    collar(s, P, P.d, P.e);
  },
  moss(s, h, R) {
    // Một lá lớn: gân sáng, mép lá gợn.
    cape(s, h, R, [[56, 50], [44, 56], [32, 63], [20, 56], [8, 50]], { wTop: 10 });
    s.add(line(32, 12, 32, 60, R.e, 2.2));
    for (const y of [22, 32, 42]) s.add(line(32, y, 46, y - 6, R.e, 1.6), line(32, y + 4, 18, y - 2, R.e, 1.6));
    s.add(path('M12 12 Q6 4 2 6 Q4 14 14 16Z', R.e, { sw: 2 }), path('M52 12 Q58 4 62 6 Q60 14 50 16Z', R.e, { sw: 2 }));
    collar(s, R, R.dk, R.e2);
  },
  crystal(s, h, R) {
    // Vải bạt sẫm, mảnh pha lê ghim dọc mép.
    cape(s, h, R, [[56, 58], [44, 60], [32, 57], [20, 60], [8, 58]], { fill: '#6E6A5A', dark: '#4A4738' });
    s.add(line(24, 16, 20, 54, '#4A4738', 2), line(40, 16, 44, 54, C.ink, 1.6, { op: 0.5 }));
    for (const [x, y, a] of [[12, 30, -150], [52, 30, -30], [16, 48, 160], [48, 48, 20], [32, 60, 90]]) {
      const c = Math.cos((a * Math.PI) / 180), sn = Math.sin((a * Math.PI) / 180);
      s.add(poly([[x + c * 9, y + sn * 9], [x - sn * 3.4, y + c * 3.4], [x + sn * 3.4, y - c * 3.4]], R.e, { sw: 2 }));
    }
    collar(s, R, R.dk, R.e2);
  },
  mist(s, h, R) {
    // Sương mờ, rìa tan thành bọt.
    cape(s, h, R, [[54, 46], [48, 52], [40, 48], [32, 54], [24, 48], [16, 52], [10, 46]]);
    s.add(path('M12 30 Q24 24 32 30 T52 30', 'none', { sw: 2.2, stroke: R.e2 }));
    for (const [x, y, r] of [[14, 56, 3.2], [26, 58, 2.6], [38, 59, 3], [50, 56, 2.6], [20, 62, 1.8], [44, 62, 2]]) s.add(circle(x, y, r, R.e2, { sw: 1.4, op: 0.9 }));
    s.add(rect(26, 36, 12, 8, R.d, { sw: 2, rx: 2 }), rect(29, 38, 6, 4, R.e));
    collar(s, R, R.dk, R.e);
  },
  gear(s, h, R) {
    // Tấm thép ghép dải ngang, đinh tán, bánh răng cổ.
    const b = cape(s, h, R, [[56, 60], [8, 60]]);
    for (const y of [22, 34, 46]) s.add(line(10 + (y - 8) * 0.04, y, 54 - (y - 8) * 0.04, y, C.ink, 2.2));
    for (const [x, y] of [[16, 28], [48, 28], [14, 40], [50, 40], [12, 52], [52, 52]]) s.add(circle(x, y, 2, R.hi, { sw: 1.3 }));
    const pts = [];
    for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; const rr = k % 2 ? 6.5 : 9; pts.push([32 + Math.cos(a) * rr, 10 + Math.sin(a) * rr]); }
    s.add(path('M16 10 Q32 18 48 10 L46 4 Q32 10 18 4Z', R.dk, { sw: 2.8 }), poly(pts, R.hi, { sw: 2.2 }), circle(32, 10, 3, R.e));
  },
  sunmoon(s, h, R) {
    // Hai nửa sáng (bạc, nhật vàng) và tối (chàm, nguyệt), mép dưới răng thành lâu đài.
    const hem = [[58, 62], [58, 56], [50, 56], [50, 62], [42, 62], [42, 56], [34, 56], [34, 62], [30, 62], [30, 56], [22, 56], [22, 62], [14, 62], [14, 56], [6, 56], [6, 62]];
    cape(s, h, R, hem, { fill: R.m, dark: R.dk, wTop: 13 });
    s.add(line(32, 12, 32, 62, R.e, 2.2));
    s.add(circle(20, 34, 6, R.e, { sw: 2 }), path('M44 28 A6 6 0 1 0 50 40 A4.5 4.5 0 1 1 44 28Z', R.e2, { sw: 1.8 }));
    collar(s, R, R.dk, R.e);
  },
};

export function addCloakIcons(put, icon, h) {
  put('cloak', icon((s) => CLOAK.generic(s, h)));
  for (const [setId, P] of Object.entries(CLASS_SETS)) put(`set_${setId}_cloak`, icon((s) => CLOAK[setId](s, h, P)));
  for (const [setId, R] of Object.entries(REGION_SETS)) put(`set_${setId}_cloak`, icon((s) => CLOAK[R.motif](s, h, R)));
}
