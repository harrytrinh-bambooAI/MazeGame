// Ba bộ trang trí map riêng một vùng (US-090 · B-K-251229-305), cùng cách làm bộ Neon (art/src/neon.mjs):
//   🤖 Robot   (K4 "Nghĩa Địa Robot", Rừng)  → art/tiles/tiles_robot_forest
//   💎 Pha Lê  (K5 "Hang Pha Lê Sáng", Mỏ)   → art/tiles/tiles_crystal_crystal_mine
//   🏕️ Nhà Cây (K1 "Căn Cứ Cây", Làng)        → art/tiles/tiles_treebase_village
// R1: chỉ vẽ lại khung nền SKIN_FRAMES (floor_0..3, floor_path, wall_top_0..15, wall_face_0..2, deco_0..5).
// R2: mọi khung khác (cửa, chìa, rương, cổng, bẫy, công tắc, ô an toàn, vật nhặt, tháp làng…) CHÉP NGUYÊN từ tiles_<vùng>
//     → cùng tên khung, cùng cỡ 64×64; code chỉ đổi tên atlas (mapSkins.json). Kiểm: node tools/check-neon-frames.mjs
// R3: sàn tối, mặt trên tường sáng hơn rõ (≥ 3:1, cả ngày lẫn đêm vì lớp đêm tối đều cả hai). R4: viền mực #14122B,
//     máy móc / thép, không hồng phấn, không mặt cười (đầu robot chỉ có khe kính mờ). R5: không hiệu ứng động.
// Chạy: node art/src/region_skins.mjs   (rồi npm run assets)
import { copyFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { Svg, C, poly, path, line, circle, rect, ellipse, ngon, writeArt, cleanDir, ART_ROOT } from './lib.mjs';
import { SKIN_FRAMES } from './neon.mjs';

const T = 64;
const R = 7; // bề dày gờ ở cạnh hở của tường

function build(skin, region, D) {
  const ATLAS = `tiles_${skin}_${region}`;
  const OUT = `tiles/${ATLAS}`;
  const SRC = join(ART_ROOT, 'tiles', `tiles_${region}`);
  const files = {};
  const put = (name, svg) => (files[name] = String(svg));
  for (let v = 0; v < 4; v++) put(`floor_${v}`, D.floor(v));
  put('floor_path', D.floorPath());
  for (let m = 0; m < 16; m++) put(`wall_top_${m}`, D.wallTop(m));
  for (let v = 0; v < 3; v++) put(`wall_face_${v}`, D.wallFace(v));
  for (let i = 0; i < 6; i++) put(`deco_${i}`, D.deco(i));
  const miss = SKIN_FRAMES.filter((f) => !files[f]);
  if (miss.length) throw new Error(`${ATLAS} thiếu khung nền: ${miss.join(', ')}`);

  cleanDir(OUT);
  for (const [name, svg] of Object.entries(files)) writeArt(`${OUT}/${name}.svg`, svg);
  let copied = 0;
  for (const f of readdirSync(SRC)) {
    if (!f.endsWith('.svg') || files[f.slice(0, -4)]) continue;
    copyFileSync(join(SRC, f), join(ART_ROOT, OUT, f));
    copied++;
  }
  writeArt(`spec/${ATLAS}.json`, JSON.stringify({ atlas: ATLAS, bundle: `${skin}_${region}` }, null, 2) + '\n');
  console.log(`${ATLAS}: ${Object.keys(files).length} khung vẽ mới + ${copied} khung chép nguyên`);
}

// ---------------------------------------------------------------- Dùng chung
const bits = (mask) => ({ n: mask & 1, e: mask & 2, s: mask & 4, w: mask & 8 });
function shadow(s, cx, cy, rx) {
  s.add(ellipse(cx, cy, rx, rx * 0.3, '#000', { op: 0.35 }));
}
/** Gờ ở cạnh hở + nét mực ngoài + nét nhấn (màu riêng mỗi bộ) → đường biên tường / lối đi rõ. */
function rims(s, mask, rim, accent, accentOp = 1) {
  const { n, e, s: so, w } = bits(mask);
  if (!n) s.add(rect(0, 0, T, R, rim), line(0, R - 2.5, T, R - 2.5, accent, 2, { op: accentOp }), line(0, R, T, R, C.ink, 1.5));
  if (!so) s.add(rect(0, T - R, T, R, rim), line(0, T - R + 2.5, T, T - R + 2.5, accent, 2, { op: accentOp }), line(0, T - R, T, T - R, C.ink, 1.5));
  if (!w) s.add(rect(0, 0, R, T, rim), line(R - 2.5, 0, R - 2.5, T, accent, 2, { op: accentOp }), line(R, 0, R, T, C.ink, 1.5));
  if (!e) s.add(rect(T - R, 0, R, T, rim), line(T - R + 2.5, 0, T - R + 2.5, T, accent, 2, { op: accentOp }), line(T - R, 0, T - R, T, C.ink, 1.5));
  if (!n) s.add(line(0, 0.75, T, 0.75, C.ink, 1.5));
  if (!so) s.add(line(0, T - 1.5, T, T - 1.5, C.ink, 3));
  if (!w) s.add(line(1.5, 0, 1.5, T, C.ink, 3));
  if (!e) s.add(line(T - 1.5, 0, T - 1.5, T, C.ink, 3));
}
function corners(mask, fn) {
  const { n, e, s: so, w } = bits(mask);
  if (!n && !w) fn(0, 0);
  if (!n && !e) fn(T - 10, 0);
  if (!so && !w) fn(0, T - 10);
  if (!so && !e) fn(T - 10, T - 10);
}
function faceBase(s, face, faceHi) {
  // Mặt tường 16 px vẽ ở ô sàn ngay dưới tường + bóng đổ; phần còn lại trong suốt (giống bộ gốc / Neon).
  s.add(rect(0, 16, T, 12, s.vgrad([[0, '#000', 0.5], [1, '#000', 0]])));
  s.add(rect(0, 0, T, 16, face), rect(0, 0, T, 3, faceHi));
  s.add(line(0, 16, T, 16, C.ink, 2.5));
}

// ================================================================ 🤖 Nghĩa Địa Robot (Rừng)
// Xác người máy khổng lồ nằm giữa rừng: sàn rêu tối + mảnh thép vỡ; tường = khối thép sườn robot (sáng);
// đèn hiệu lime (không dùng đỏ — đỏ là mắt quái, R3). Đêm Rừng: tường thép sáng vẫn nổi trên sàn rêu.
function ROBOT() {
  const P = {
    floor: '#1C2F24', floorD: '#142219', moss: '#2B6238', mossHi: '#3E7F4C',
    plate: '#3A4656', plateHi: '#56637A', bolt: '#7A869C',
    wall: '#B6BFD0', wallHi: '#D6DDEA', rib: '#7A859B', ribD: '#4A5468', rim: '#4A5468',
    face: '#3A4356', faceHi: '#56607A', rust: '#B87333', lamp: C.lime,
  };
  const floorBase = (s) => {
    s.add(rect(0, 0, T, T, P.floor));
    s.add(line(0, 0.75, T, 0.75, P.moss, 1.5, { op: 0.6 }), line(0.75, 0, 0.75, T, P.moss, 1.5, { op: 0.6 }));
    s.add(line(0, T - 0.75, T, T - 0.75, P.floorD, 1.5), line(T - 0.75, 0, T - 0.75, T, P.floorD, 1.5));
  };
  const tick = (s, x, y) => s.add(path(`M${x} ${y} l-2 -5 M${x} ${y} l1 -6 M${x} ${y} l3 -4`, 'none', { sw: 1.5, stroke: P.mossHi }));
  return {
    floor(v) {
      const s = new Svg(T);
      floorBase(s);
      if (v === 0) {
        // Sàn chính: vài cọng rêu thưa — yên để cửa / vật nhặt nổi.
        tick(s, 14, 22); tick(s, 46, 48);
        s.add(circle(50, 16, 1.4, P.bolt, { op: 0.7 }));
      } else if (v === 1) {
        // Mảnh thép vỡ nằm lẫn rêu.
        s.add(poly([[14, 38], [34, 30], [42, 44], [22, 50]], P.plate, { sw: 1.5 }), line(18, 40, 33, 34, P.plateHi, 1.5));
        s.add(circle(24, 44, 1.5, P.bolt), circle(35, 40, 1.5, P.bolt));
        tick(s, 46, 24);
      } else if (v === 2) {
        // Ốc, đinh tán rơi rải rác.
        for (const [x, y] of [[18, 20], [44, 30], [26, 46]]) s.add(circle(x, y, 2.4, P.plate, { sw: 1, stroke: C.ink }), circle(x, y, 0.9, P.bolt));
        s.add(line(38, 46, 46, 42, P.plate, 2.5));
      } else {
        // Tấm thép nứt có rêu mọc qua khe.
        s.add(rect(16, 18, 32, 28, P.plate, { sw: 1.5 }), path('M24 18 L30 30 L26 46', 'none', { sw: 1.5, stroke: C.ink }));
        tick(s, 30, 34);
        for (const [x, y] of [[20, 22], [44, 22], [20, 42], [44, 42]]) s.add(circle(x, y, 1.2, P.bolt));
      }
      return s;
    },
    floorPath() {
      // Tuyến chính: tấm thép dẫn đường + đèn lime tròn giữa ô (không hướng, như Neon).
      const s = new Svg(T);
      floorBase(s);
      s.add(rect(18, 18, 28, 28, '#2C3644', { sw: 1.5 }), line(18, 19, 46, 19, P.plate, 1.5));
      s.add(s.glow(32, 32, 14, P.lamp, 0.18), circle(32, 32, 6, 'none', { sw: 2, stroke: P.lamp }), circle(32, 32, 2.5, P.lamp));
      return s;
    },
    wallTop(mask) {
      const s = new Svg(T);
      const { n, e, s: so, w } = bits(mask);
      s.add(rect(0, 0, T, T, P.wall));
      // Sống lưng thép chạy theo hướng nối; xương sườn ngang qua sống lưng → "khung xương robot".
      const spine = (x1, y1, x2, y2) => s.add(line(x1, y1, x2, y2, C.ink, 9), line(x1, y1, x2, y2, P.rib, 6), line(x1, y1, x2, y2, P.wallHi, 1.5, { op: 0.8 }));
      if (n) spine(32, 32, 32, 0);
      if (so) spine(32, 32, 32, T);
      if (w) spine(32, 32, 0, 32);
      if (e) spine(32, 32, T, 32);
      const vert = (n || so) && !(e || w);
      const horiz = (e || w) && !(n || so);
      if (vert) for (const y of [14, 50]) s.add(rect(18, y - 3, 28, 6, P.rib, { sw: 1.5 }), line(19, y - 2, 45, y - 2, P.wallHi, 1));
      if (horiz) for (const x of [14, 50]) s.add(rect(x - 3, 18, 6, 28, P.rib, { sw: 1.5 }), line(x - 2, 19, x - 2, 45, P.wallHi, 1));
      // Khớp nối tròn ở tâm (đinh tán lớn) — khối lẻ / đầu cụt / ngã ba.
      const links = (n ? 1 : 0) + (e ? 1 : 0) + (so ? 1 : 0) + (w ? 1 : 0);
      if (links !== 2 || !(vert || horiz)) s.add(circle(32, 32, 7, P.ribD, { sw: 2 }), circle(32, 32, 2.5, links ? P.bolt : P.lamp));
      // Vệt rêu / gỉ theo bitmask (cố định, không ngẫu nhiên).
      if (mask % 3 === 0) s.add(path('M10 46 q4 -6 10 -2', 'none', { sw: 2.5, stroke: P.moss }));
      if (mask % 4 === 1) s.add(circle(48, 16, 3, P.rust, { op: 0.6 }));
      rims(s, mask, P.rim, P.moss);
      corners(mask, (x, y) => s.add(rect(x, y, 10, 10, P.ribD, { sw: 2 }), circle(x + 5, y + 5, 2, P.bolt)));
      return s;
    },
    wallFace(v) {
      const s = new Svg(T);
      faceBase(s, P.face, P.faceHi);
      if (v === 0) for (let x = 6; x < T; x += 12) s.add(line(x, 5, x, 12, P.ribD, 2.5));
      if (v === 1) s.add(rect(24, 5, 16, 7, P.ribD, { sw: 1.5 }), circle(32, 8.5, 1.8, P.lamp, { op: 0.75 }));
      if (v === 2) s.add(path('M8 3 q2 6 -1 12 M50 3 q3 5 0 11', 'none', { sw: 2.5, stroke: P.moss }), circle(30, 9, 2.2, P.rust, { op: 0.7 }));
      return s;
    },
    deco(i) {
      const s = new Svg(T);
      if (i === 0) {
        // Đầu robot vùi nửa trong đất: mũ thép + khe kính mờ (không mặt, không cười).
        shadow(s, 32, 48, 16);
        s.add(path('M16 48 V36 Q16 20 32 20 Q48 20 48 36 V48 Z', P.plate, { sw: 2.5 }));
        s.add(rect(20, 31, 24, 6, C.ink, { sw: 0 }), rect(22, 32.5, 20, 3, P.lamp, { sw: 0, op: 0.35 }));
        s.add(line(26, 20, 24, 12, C.ink, 2.5), circle(24, 11, 2, P.bolt), path('M18 44 q4 -4 8 0', 'none', { sw: 2, stroke: P.moss }));
      } else if (i === 1) {
        // Bàn tay máy chĩa lên, ba ngón khớp vuông.
        shadow(s, 32, 50, 14);
        s.add(rect(26, 38, 12, 12, P.plate, { sw: 2.5 }));
        for (const x of [24, 31, 38]) s.add(rect(x, 22, 6, 17, P.plateHi, { sw: 2 }), line(x, 30, x + 6, 30, C.ink, 1.5));
        s.add(path('M22 49 q5 -5 10 0', 'none', { sw: 2, stroke: P.moss }));
      } else if (i === 2) {
        // Bó cáp đứt lòi ra khỏi đất.
        s.add(path('M14 44 Q22 32 30 42 T50 36', 'none', { sw: 6, stroke: C.ink }), path('M14 44 Q22 32 30 42 T50 36', 'none', { sw: 3, stroke: '#5A6478' }));
        s.add(path('M16 46 Q26 38 34 46', 'none', { sw: 4, stroke: C.ink }), path('M16 46 Q26 38 34 46', 'none', { sw: 2, stroke: P.rust }));
        s.add(circle(50, 36, 2, P.lamp, { op: 0.8 }));
      } else if (i === 3) {
        // Bánh răng gãy cắm nghiêng.
        shadow(s, 32, 48, 13);
        s.add(poly(ngon(32, 36, 13, 16, 0, 13).map(([x, y], k) => (k % 2 ? [32 + (x - 32) * 0.78, 36 + (y - 36) * 0.78] : [x, y])), P.plate, { sw: 2.5 }));
        s.add(circle(32, 36, 4.5, P.floorD, { sw: 2 }), path('M38 26 L44 30 L40 34', 'none', { sw: 2, stroke: C.ink }));
      } else if (i === 4) {
        // Ăng-ten gãy, đèn lime yếu.
        shadow(s, 32, 50, 9);
        s.add(rect(29, 22, 6, 28, P.plate, { sw: 2.5 }), line(32, 22, 40, 12, C.ink, 3), line(32, 22, 40, 12, P.bolt, 1.5));
        s.add(s.glow(40, 12, 7, P.lamp, 0.4), circle(40, 12, 2.2, P.lamp));
      } else {
        // Đoạn sườn thép cong nằm trên rêu.
        shadow(s, 32, 46, 16);
        s.add(path('M14 46 Q14 22 40 20', 'none', { sw: 8, stroke: C.ink }), path('M14 46 Q14 22 40 20', 'none', { sw: 5, stroke: P.rib }));
        s.add(path('M26 46 Q26 32 44 30', 'none', { sw: 7, stroke: C.ink }), path('M26 46 Q26 32 44 30', 'none', { sw: 4, stroke: P.rib }));
        tick(s, 40, 48);
      }
      return s;
    },
  };
}

// ================================================================ 💎 Hang Pha Lê Sáng (Mỏ)
// Sàn đá tối; mặt trên tường = cụm cột pha lê lục giác (nhìn từ trên) nằm gọn trong ô vuông, tím nhạt / cyan nhạt
// sáng dịu; trang trí: tháp pha lê nứt tím, cụm tinh thể nhỏ. Không phát sáng gắt để cửa / vật nhặt vẫn nổi.
function CRYSTAL() {
  const P = {
    floor: '#161B2E', floorD: '#10142A', grid: '#262E48', crack: '#0C1022',
    stone: '#8A86CA', stoneD: '#4C4A80', rim: '#3B3A6A',
    xA: '#C9BBFF', xAHi: '#ECE6FF', xAD: '#9A86F0', xB: '#A6EEFF', xBHi: '#E4FBFF', xBD: '#6FCBE6',
    face: '#2A2F4E', faceHi: '#3B4268', lamp: C.cyan, violet: '#B266FF',
  };
  const floorBase = (s) => {
    s.add(rect(0, 0, T, T, P.floor));
    s.add(line(0, 0.75, T, 0.75, P.grid, 1.5), line(0.75, 0, 0.75, T, P.grid, 1.5));
    s.add(line(0, T - 0.75, T, T - 0.75, P.floorD, 1.5), line(T - 0.75, 0, T - 0.75, T, P.floorD, 1.5));
  };
  /** Cột pha lê lục giác nhìn từ trên: mặt đỉnh sáng + 2 mặt vát tối hơn. */
  const hex = (s, x, y, r, A) => {
    const [base, hi, dark] = A ? [P.xA, P.xAHi, P.xAD] : [P.xB, P.xBHi, P.xBD];
    s.add(poly(ngon(x, y, r, 6, 0), dark, { sw: 2 }));
    s.add(poly(ngon(x, y - 1, r * 0.62, 6, 0), base, { sw: 0 }));
    s.add(poly([[x - r * 0.31, y - 1 - r * 0.54], [x + r * 0.31, y - 1 - r * 0.54], [x, y - 1]], hi, { sw: 0, op: 0.9 }));
  };
  return {
    floor(v) {
      const s = new Svg(T);
      floorBase(s);
      if (v === 0) {
        for (const [x, y] of [[10, 12], [52, 50]]) s.add(circle(x, y, 1.2, P.xA, { op: 0.45 }));
      } else if (v === 1) {
        // Mảnh pha lê vụn nhỏ, mờ.
        s.add(poly([[20, 42], [24, 34], [28, 42]], P.stoneD, { sw: 1.5 }), poly([[30, 44], [33, 38], [36, 44]], P.stoneD, { sw: 1.5 }));
        s.add(line(24, 35, 24, 41, P.xA, 1, { op: 0.6 }));
      } else if (v === 2) {
        // Vết nứt đá.
        s.add(path('M10 20 L24 28 L22 40 L34 50', 'none', { sw: 2, stroke: P.crack }), path('M24 28 L38 24', 'none', { sw: 1.5, stroke: P.crack }));
      } else {
        // Sỏi đá.
        for (const [x, y, r] of [[18, 22, 4], [42, 40, 5], [30, 48, 3]]) s.add(ellipse(x, y, r, r * 0.7, P.grid, { sw: 1.2, stroke: C.ink }));
      }
      return s;
    },
    floorPath() {
      // Tuyến chính: vệt bụi pha lê + đèn cyan tròn giữa ô.
      const s = new Svg(T);
      floorBase(s);
      s.add(s.glow(32, 32, 16, P.lamp, 0.15));
      s.add(poly(ngon(32, 32, 8, 6, 0), 'none', { sw: 2, stroke: P.lamp }), circle(32, 32, 2.8, P.xA));
      return s;
    },
    wallTop(mask) {
      const s = new Svg(T);
      const { n, e, s: so, w } = bits(mask);
      s.add(rect(0, 0, T, T, P.stone));
      // Cột lớn ở tâm + cột nhỏ hướng về khối tường kề (cụm liền mạch giữa các ô).
      if (n) hex(s, 32, 9, 9, mask % 2 === 0);
      if (so) hex(s, 32, 55, 9, mask % 2 === 1);
      if (w) hex(s, 9, 32, 9, true);
      if (e) hex(s, 55, 32, 9, false);
      // Góc trống khi không có cạnh hở ở hai phía → cột vừa lấp kín.
      if (n && w) hex(s, 12, 12, 7, false);
      if (n && e) hex(s, 52, 12, 7, true);
      if (so && w) hex(s, 12, 52, 7, true);
      if (so && e) hex(s, 52, 52, 7, false);
      hex(s, 32, 33, 16, (mask & 3) !== 1);
      rims(s, mask, P.rim, P.violet, 0.9);
      // Lõi sáng nhạt trên vạch tím (tím tối không đủ tương phản một mình).
      const { n: n2, e: e2, s: s2, w: w2 } = bits(mask);
      if (!n2) s.add(line(0, R - 2.5, T, R - 2.5, '#FFFFFF', 0.8, { op: 0.6 }));
      if (!s2) s.add(line(0, T - R + 2.5, T, T - R + 2.5, '#FFFFFF', 0.8, { op: 0.6 }));
      if (!w2) s.add(line(R - 2.5, 0, R - 2.5, T, '#FFFFFF', 0.8, { op: 0.6 }));
      if (!e2) s.add(line(T - R + 2.5, 0, T - R + 2.5, T, '#FFFFFF', 0.8, { op: 0.6 }));
      corners(mask, (x, y) => s.add(rect(x, y, 10, 10, P.rim, { sw: 2 }), poly(ngon(x + 5, y + 5, 3, 4, 0), P.xB, { sw: 0 })));
      return s;
    },
    wallFace(v) {
      const s = new Svg(T);
      faceBase(s, P.face, P.faceHi);
      if (v === 0) for (const x of [12, 40]) s.add(poly([[x, 14], [x + 4, 4], [x + 8, 14]], P.xAD, { sw: 1.5 }));
      if (v === 1) s.add(poly([[26, 14], [32, 2], [38, 14]], P.xBD, { sw: 1.5 }), s.glow(32, 9, 8, P.lamp, 0.3));
      if (v === 2) s.add(path('M6 4 L14 10 L10 14 M46 3 L52 9', 'none', { sw: 1.5, stroke: P.crack }));
      return s;
    },
    deco(i) {
      const s = new Svg(T);
      if (i === 0) {
        // Tháp pha lê tím nứt (cao, đứng trên đế đá).
        shadow(s, 32, 50, 13);
        s.add(poly([[24, 50], [26, 22], [32, 10], [38, 22], [40, 50]], P.xAD, { sw: 2.5 }));
        s.add(poly([[32, 10], [38, 22], [36, 50], [32, 50]], P.xA, { sw: 0 }), path('M30 24 L34 32 L30 40', 'none', { sw: 1.5, stroke: C.ink }));
        s.add(rect(20, 46, 24, 6, P.stoneD, { sw: 2 }));
      } else if (i === 1) {
        // Cụm tinh thể nhỏ cyan, 3 mũi.
        shadow(s, 32, 46, 12);
        for (const [x, h, A] of [[24, 14, false], [32, 22, true], [40, 12, false]]) s.add(poly([[x - 4, 46], [x, 46 - h], [x + 4, 46]], A ? P.xA : P.xB, { sw: 2 }));
      } else if (i === 2) {
        // Đèn mỏ cyan trên cột thép.
        shadow(s, 32, 50, 9);
        s.add(rect(30, 22, 4, 28, '#3B4560', { sw: 2 }), s.glow(32, 18, 10, P.lamp, 0.4), rect(26, 12, 12, 10, P.lamp, { sw: 2.5, op: 0.85 }));
      } else if (i === 3) {
        // Hốc đá vỡ (geode): vỏ đá, lòng tinh thể.
        shadow(s, 32, 46, 14);
        s.add(path('M18 46 Q18 28 32 28 Q46 28 46 46 Z', P.stoneD, { sw: 2.5 }), path('M23 45 Q23 33 32 33 Q41 33 41 45 Z', P.xAD, { sw: 1.5 }));
        s.add(poly([[28, 45], [32, 36], [36, 45]], P.xAHi, { sw: 0, op: 0.8 }));
      } else if (i === 4) {
        // Xe goòng mỏ trên ray ngắn, chở đá.
        shadow(s, 32, 48, 15);
        s.add(line(14, 48, 50, 48, C.ink, 2.5), poly([[20, 32], [44, 32], [41, 44], [23, 44]], '#3B4560', { sw: 2.5 }));
        s.add(circle(26, 46, 3, P.stoneD, { sw: 2 }), circle(38, 46, 3, P.stoneD, { sw: 2 }), poly([[24, 32], [30, 26], [36, 32]], P.xBD, { sw: 1.5 }));
      } else {
        // Gốc pha lê bị chặt, mặt cắt lục giác.
        shadow(s, 32, 46, 13);
        s.add(path('M21 46 V34 H43 V46 Z', P.xAD, { sw: 2.5 }), poly(ngon(32, 34, 11, 6, 0, 5), P.xAHi, { sw: 2 }));
        s.add(line(28, 34, 34, 46, C.ink, 1.5));
      }
      return s;
    },
  };
}

// ================================================================ 🏕️ Căn Cứ Cây (Làng)
// Căn cứ bí mật trên cây: sàn ván gỗ tối viền thép; tường = bục thép sáng có lan can + đèn cyan ở góc;
// trang trí: tán lá, buồng thang máy cyan (tĩnh), kính tiềm vọng, ra-đa. Tránh thùng gỗ và lá rời trên bục (lẫn vật nhặt).
function TREEBASE() {
  const P = {
    floor: '#3A281E', floorD: '#2A1C15', grain: '#4A3426', seam: '#22160F', bolt: '#8C97AD',
    deck: '#C6CDD9', deckHi: '#E4E9F0', tread: '#A8B0BE', rim: '#4E5668', rail: '#2A3042',
    face: '#5A3E2C', faceHi: '#6E4D37', leaf: C.leaf, leafD: C.leafD, leafHi: '#45B567', lamp: C.cyan,
  };
  const planks = (s, horiz = true) => {
    s.add(rect(0, 0, T, T, P.floor));
    for (let k = 16; k < T; k += 16) s.add(horiz ? line(0, k, T, k, P.seam, 2) : line(k, 0, k, T, P.seam, 2));
    s.add(horiz ? line(0, 0.75, T, 0.75, P.grain, 1.5) : line(0.75, 0, 0.75, T, P.grain, 1.5));
    s.add(line(0, T - 0.75, T, T - 0.75, P.floorD, 1.5), line(T - 0.75, 0, T - 0.75, T, P.floorD, 1.5));
  };
  return {
    floor(v) {
      const s = new Svg(T);
      planks(s, v !== 2);
      if (v === 0) {
        s.add(line(8, 8, 22, 8, P.grain, 1.5), line(36, 40, 54, 40, P.grain, 1.5));
      } else if (v === 1) {
        // Nẹp thép bắt vít ngang ván.
        s.add(rect(0, 28, T, 8, '#4E5668', { sw: 1.2 }));
        for (const x of [8, 32, 56]) s.add(circle(x, 32, 1.4, P.bolt));
      } else if (v === 2) {
        // Ván dọc + mắt gỗ.
        s.add(ellipse(40, 26, 4, 2.5, P.seam, { op: 0.8 }), line(24, 44, 24, 56, P.grain, 1.5));
      } else {
        // Nắp hầm thép.
        s.add(rect(16, 16, 32, 32, '#4E5668', { sw: 2 }), line(20, 24, 44, 24, P.rail, 2), line(20, 40, 44, 40, P.rail, 2), circle(40, 32, 2, P.bolt));
      }
      return s;
    },
    floorPath() {
      // Tuyến chính: dải thép sáng nhẹ ở giữa ván + đèn cyan tròn (không hướng).
      const s = new Svg(T);
      planks(s, true);
      s.add(s.glow(32, 32, 15, P.lamp, 0.2));
      s.add(circle(32, 32, 7.5, 'none', { sw: 2, stroke: P.lamp }), circle(32, 32, 2.8, P.deckHi));
      return s;
    },
    wallTop(mask) {
      const s = new Svg(T);
      const { n, e, s: so, w } = bits(mask);
      s.add(rect(0, 0, T, T, P.deck));
      // Tấm thép chống trượt (vạch chéo ngắn).
      for (let y = 12; y < T - 6; y += 12) for (let x = 12; x < T - 6; x += 12) s.add(line(x - 3, y + 3, x + 3, y - 3, P.tread, 2));
      s.add(line(R, R + 1, T - R, R + 1, P.deckHi, 1.5));
      // Lan can ở cạnh hở: thanh ray tối + cột nhỏ.
      const rail = (x1, y1, x2, y2) => s.add(line(x1, y1, x2, y2, C.ink, 4.5), line(x1, y1, x2, y2, P.rail, 2.5));
      if (!n) rail(0, R + 3, T, R + 3);
      if (!so) rail(0, T - R - 3, T, T - R - 3);
      if (!w) rail(R + 3, 0, R + 3, T);
      if (!e) rail(T - R - 3, 0, T - R - 3, T);
      rims(s, mask, P.rim, P.lamp, 0.55);
      corners(mask, (x, y) => s.add(rect(x, y, 10, 10, P.rail, { sw: 2 }), circle(x + 5, y + 5, 2.4, P.lamp)));
      return s;
    },
    wallFace(v) {
      // Mặt dưới bục: dầm gỗ + giá đỡ thép.
      const s = new Svg(T);
      faceBase(s, P.face, P.faceHi);
      s.add(line(0, 8, T, 8, '#4A3326', 1.5));
      if (v === 0) for (const x of [10, 54]) s.add(path(`M${x - 5} 3 H${x + 5} L${x} 14 Z`, '#5B6478', { sw: 1.5 }));
      if (v === 1) s.add(s.glow(32, 9, 8, P.lamp, 0.45), rect(28, 6, 8, 5, P.lamp, { sw: 1 }));
      if (v === 2) s.add(path('M14 2 q-3 7 2 14 M46 2 q4 6 -1 13', 'none', { sw: 2.5, stroke: P.leafD }));
      return s;
    },
    deco(i) {
      const s = new Svg(T);
      if (i === 0) {
        // Tán lá trên vòng thép.
        shadow(s, 32, 48, 15);
        s.add(path('M16 40 Q14 26 26 24 Q30 14 40 20 Q52 22 48 36 Q50 46 36 46 Q22 48 16 40 Z', P.leaf, { sw: 2.5 }));
        s.add(path('M24 30 q6 -4 12 0 M30 38 q6 -4 12 0', 'none', { sw: 2, stroke: P.leafHi }), ellipse(32, 46, 13, 3, 'none', { sw: 2, stroke: '#5B6478' }));
      } else if (i === 1) {
        // Buồng thang máy cyan (tĩnh).
        shadow(s, 32, 52, 12);
        s.add(rect(22, 14, 20, 38, '#3B4560', { sw: 2.5 }), rect(26, 20, 12, 18, P.lamp, { sw: 1.5, op: 0.55 }), line(32, 6, 32, 14, C.ink, 2.5));
        s.add(line(22, 44, 42, 44, C.ink, 1.5), circle(38, 48, 1.6, P.lamp));
      } else if (i === 2) {
        // Thang dây treo (nhìn từ trên: hai dây + bậc).
        s.add(line(24, 10, 24, 54, '#8A6A4A', 3), line(40, 10, 40, 54, '#8A6A4A', 3));
        for (let y = 16; y <= 50; y += 8) s.add(rect(22, y - 2, 20, 4, P.face, { sw: 1.5 }));
      } else if (i === 3) {
        // Đèn tín hiệu cyan trên cột thép.
        shadow(s, 32, 50, 9);
        s.add(rect(29, 22, 6, 28, '#5B6478', { sw: 2.5 }), s.glow(32, 16, 11, P.lamp, 0.45), poly([[24, 20], [40, 20], [36, 10], [28, 10]], P.lamp, { sw: 2.5, op: 0.9 }));
      } else if (i === 4) {
        // Kính tiềm vọng.
        shadow(s, 32, 50, 9);
        s.add(rect(29, 22, 6, 28, '#5B6478', { sw: 2.5 }), rect(26, 14, 16, 9, '#3B4560', { sw: 2.5 }), rect(38, 16, 5, 5, P.lamp, { sw: 1.5, op: 0.85 }));
      } else {
        // Chảo ra-đa nhỏ.
        shadow(s, 32, 50, 12);
        s.add(line(32, 50, 32, 34, C.ink, 4), line(32, 50, 32, 34, '#5B6478', 2));
        s.add(path('M18 30 Q32 44 46 22 Z', P.deck, { sw: 2.5 }), line(32, 31, 40, 22, C.ink, 1.5), circle(40, 22, 2, P.lamp));
      }
      return s;
    },
  };
}

// Chạy cuối tệp (các hằng const ở trên phải khởi tạo trước).
if (process.argv[1] && process.argv[1].endsWith('region_skins.mjs')) {
  build('robot', 'forest', ROBOT());
  build('crystal', 'crystal_mine', CRYSTAL());
  build('treebase', 'village', TREEBASE());
}
