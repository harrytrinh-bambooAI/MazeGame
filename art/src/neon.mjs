// Bộ trang trí map "Mê Cung Neon" (K13, MAP-SKIN-OPTIONS v1.00 · B-K-251229-297) → art/tiles/tiles_neon_<vùng>/*.svg
// + art/spec/tiles_neon_<vùng>.json (bundle riêng neon_<vùng>, CHƯA nối vào game — dev nối sau cờ MAP_SKIN_LIVE).
// Chỉ vẽ lại khung "nền cảnh" (R1): floor_0..3, floor_path, wall_top_0..15, wall_face_0..2, deco_0..5.
// Mọi khung khác (cửa, chìa, rương, cổng, bẫy, công tắc, ô an toàn, máy móc vùng…) CHÉP NGUYÊN từ tiles_<vùng> (R2),
// nên tên khung + kích thước 64×64 trùng 100% bộ gốc → code chỉ cần đổi tên atlas. Kiểm: node tools/check-neon-frames.mjs
// Phong cách: sàn lưới tối, khối tường xám chàm sáng hơn (tương phản ≥ 3:1 với sàn, R3), viền neon màu nhấn riêng từng vùng,
// ống dẫn cyan nối các khối tường; viền mực #14122B; không mặt cười, không hồng phấn (R4); không hiệu ứng động (R5).
// Chạy: node art/src/neon.mjs   (rồi npm run assets)
import { copyFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { Svg, C, poly, path, line, circle, rect, ngon, writeArt, cleanDir, ART_ROOT } from './lib.mjs';

const T = 64;
const K = C.cyan; // ống dẫn chung của bộ Neon

/** Mỗi vùng giữ 1 màu nhấn neon riêng (viền tường) + 1 hình biểu tượng cho trang trí deco_5. */
export const NEON = {
  village: { accent: '#2DE2FF', glyph: 'tower' },
  forest: { accent: '#00F0A8', glyph: 'leaf' },
  crystal_mine: { accent: '#B266FF', glyph: 'crystal' },
  mist_swamp: { accent: '#FF7A1A', glyph: 'wave' },
  gear_citadel: { accent: '#FF3B5C', glyph: 'gear' },
  sun_moon_castle: { accent: '#FFD23F', glyph: 'sun' },
};

/** Bảng màu chung. Sàn tối (giữ nhân vật viền mực còn đọc được, gần sàn Mỏ #1A2034), tường sáng hơn rõ. */
const P = {
  floor: '#171D38', floorD: '#10152B', grid: '#28305A', gridHi: '#343E70',
  wall: '#8C97D8', wallHi: '#AEB8EE', wallD: '#4E5790', panel: '#6E78B6',
  rim: '#47508C', face: '#2A3160', faceHi: '#3B4480',
};

export const SKIN_FRAMES = [
  'floor_0', 'floor_1', 'floor_2', 'floor_3', 'floor_path',
  ...Array.from({ length: 16 }, (_, i) => `wall_top_${i}`),
  'wall_face_0', 'wall_face_1', 'wall_face_2',
  ...Array.from({ length: 6 }, (_, i) => `deco_${i}`),
];

if (process.argv[1] && process.argv[1].endsWith('neon.mjs')) {
  for (const [region, N] of Object.entries(NEON)) build(region, N);
}

function build(region, N) {
  const ATLAS = `tiles_neon_${region}`;
  const OUT = `tiles/${ATLAS}`;
  const SRC = join(ART_ROOT, 'tiles', `tiles_${region}`);
  const files = {};
  const put = (name, svg) => (files[name] = String(svg));
  for (let v = 0; v < 4; v++) put(`floor_${v}`, floor(region, N, v));
  put('floor_path', floorPath(N));
  for (let m = 0; m < 16; m++) put(`wall_top_${m}`, wallTop(N, m));
  for (let v = 0; v < 3; v++) put(`wall_face_${v}`, wallFace(N, v));
  for (let i = 0; i < 6; i++) put(`deco_${i}`, deco(N, i));

  cleanDir(OUT);
  for (const [name, svg] of Object.entries(files)) writeArt(`${OUT}/${name}.svg`, svg);
  let copied = 0;
  for (const f of readdirSync(SRC)) {
    if (!f.endsWith('.svg') || files[f.slice(0, -4)]) continue;
    copyFileSync(join(SRC, f), join(ART_ROOT, OUT, f));
    copied++;
  }
  writeArt(`spec/${ATLAS}.json`, JSON.stringify({ atlas: ATLAS, bundle: `neon_${region}` }, null, 2) + '\n');
  console.log(`${ATLAS}: ${Object.keys(files).length} khung vẽ mới + ${copied} khung chép nguyên`);
}

// ---------------------------------------------------------------- Sàn
function floorBase(s) {
  s.add(rect(0, 0, T, T, P.floor));
  // Lưới mép ô: nét sáng trên/trái, tối dưới/phải → bé đếm được ô.
  s.add(line(0, 0.75, T, 0.75, P.gridHi, 1.5), line(0.75, 0, 0.75, T, P.gridHi, 1.5));
  s.add(line(0, T - 0.75, T, T - 0.75, P.floorD, 1.5), line(T - 0.75, 0, T - 0.75, T, P.floorD, 1.5));
}

function floor(region, N, v) {
  const s = new Svg(T);
  floorBase(s);
  const A = N.accent;
  if (region === 'sun_moon_castle') {
    // Lâu Đài: floor_0 là dấu đếm nhịp 3 ô (PD-405 · AC-M4CASTLE-01-1) → giữ kim cương, vẽ bằng neon vàng; floor_2 trơn.
    if (v === 0) s.add(s.glow(32, 32, 16, A, 0.35), poly([[32, 22], [42, 32], [32, 42], [22, 32]], A, { sw: 2 }), poly([[32, 27], [37, 32], [32, 37], [27, 32]], P.floorD, { sw: 0 }));
    if (v === 1) s.add(line(12, 32, 52, 32, P.grid, 2), line(32, 12, 32, 52, P.grid, 2));
    if (v === 3) s.add(circle(16, 18, 1.5, K, { op: 0.8 }), circle(46, 44, 1.2, A, { op: 0.8 }));
    return s;
  }
  if (v === 0) {
    // Sàn chính (~70 % ô): 4 chấm neon góc ô, rất nhỏ — nhịp lưới, không giành chú ý với cửa / vật nhặt.
    for (const [x, y] of [[6, 6], [58, 6], [6, 58], [58, 58]]) s.add(circle(x, y, 1.3, A, { op: 0.55 }));
  } else if (v === 1) {
    // Mạch điện mảnh cyan mờ.
    s.add(path('M8 44 H24 L32 36 H56', 'none', { sw: 1.5, stroke: K, op: 0.35 }), circle(8, 44, 2, K, { op: 0.45 }), circle(56, 36, 2, K, { op: 0.45 }));
  } else if (v === 2) {
    // Tấm sàn liền: khung chìm.
    s.add(rect(10, 10, 44, 44, 'none', { sw: 1.5, stroke: P.grid }));
  } else {
    // Nắp thông gió thép.
    s.add(rect(18, 22, 28, 20, P.floorD, { sw: 1.5, stroke: P.grid }));
    for (let x = 22; x <= 42; x += 5) s.add(line(x, 25, x, 39, P.grid, 2));
  }
  return s;
}

function floorPath(N) {
  // Tuyến chính: đèn dẫn đường tròn ở giữa ô — không có hướng (ô path không biết đường rẽ đi đâu, mũi tên sẽ chỉ sai).
  const s = new Svg(T);
  floorBase(s);
  s.add(s.glow(32, 32, 16, K, 0.2));
  s.add(circle(32, 32, 8, 'none', { sw: 2, stroke: K }), circle(32, 32, 3, N.accent, { sw: 0 }));
  return s;
}

// ---------------------------------------------------------------- Tường (bitmask N=1 E=2 S=4 W=8)
function wallTop(N, mask) {
  const s = new Svg(T);
  const n = mask & 1, e = mask & 2, so = mask & 4, w = mask & 8;
  const A = N.accent;
  s.add(rect(0, 0, T, T, P.wall));
  // Tấm ốp giữa + vạch chéo nhỏ (chất "máy").
  s.add(rect(14, 14, 36, 36, P.panel, { sw: 0 }), line(14, 14, 50, 14, P.wallHi, 1.5), line(14, 14, 14, 50, P.wallHi, 1.5));
  // Ống dẫn cyan nối sang khối tường kề (đọc thành "mạng lưới").
  // Ống mờ (op 0,55) để không giành chú ý với Hộ vệ / chiêu màu cyan (trade-off MAP-SKIN-OPTIONS §5).
  const pipe = (x1, y1, x2, y2) => s.add(line(x1, y1, x2, y2, C.ink, 5), line(x1, y1, x2, y2, K, 2.5, { op: 0.55 }));
  if (n) pipe(32, 32, 32, 0);
  if (so) pipe(32, 32, 32, T);
  if (w) pipe(32, 32, 0, 32);
  if (e) pipe(32, 32, T, 32);
  // Nút nối chỉ ở ngã ba / ngã tư / đầu cụt / khối lẻ (đoạn thẳng và góc không có nút → bớt rối).
  const links = (n ? 1 : 0) + (e ? 1 : 0) + (so ? 1 : 0) + (w ? 1 : 0);
  if (links !== 2) s.add(rect(27, 27, 10, 10, C.ink, { sw: 0 }), rect(29, 29, 6, 6, links ? K : A, { sw: 0 }));
  // Cạnh hở: gờ tối + vạch neon màu vùng (đường biên rõ giữa tường và lối đi, cả ngày lẫn đêm).
  const R = 7;
  if (!n) s.add(rect(0, 0, T, R, P.rim), line(0, R - 2.5, T, R - 2.5, A, 2.5), line(0, R, T, R, C.ink, 1.5));
  if (!so) s.add(rect(0, T - R, T, R, P.rim), line(0, T - R + 2.5, T, T - R + 2.5, A, 2.5), line(0, T - R, T, T - R, C.ink, 1.5));
  if (!w) s.add(rect(0, 0, R, T, P.rim), line(R - 2.5, 0, R - 2.5, T, A, 2.5), line(R, 0, R, T, C.ink, 1.5));
  if (!e) s.add(rect(T - R, 0, R, T, P.rim), line(T - R + 2.5, 0, T - R + 2.5, T, A, 2.5), line(T - R, 0, T - R, T, C.ink, 1.5));
  // Lõi sáng của ống neon (trắng mờ trên vạch màu) — giữ tương phản với sàn cả khi màu nhấn tối (tím / cam / đỏ).
  const core = (x1, y1, x2, y2) => s.add(line(x1, y1, x2, y2, '#FFFFFF', 1, { op: 0.7 }));
  if (!n) core(0, R - 2.5, T, R - 2.5);
  if (!so) core(0, T - R + 2.5, T, T - R + 2.5);
  if (!w) core(R - 2.5, 0, R - 2.5, T);
  if (!e) core(T - R + 2.5, 0, T - R + 2.5, T);
  if (!n) s.add(line(0, 0.75, T, 0.75, C.ink, 1.5));
  if (!so) s.add(line(0, T - 1.5, T, T - 1.5, C.ink, 3));
  if (!w) s.add(line(1.5, 0, 1.5, T, C.ink, 3));
  if (!e) s.add(line(T - 1.5, 0, T - 1.5, T, C.ink, 3));
  // Góc lồi: đinh neon (điểm định hướng ở khúc rẽ).
  const corner = (x, y) => s.add(rect(x, y, 10, 10, P.rim, { sw: 2 }), circle(x + 5, y + 5, 2.2, A));
  if (!n && !w) corner(0, 0);
  if (!n && !e) corner(T - 10, 0);
  if (!so && !w) corner(0, T - 10);
  if (!so && !e) corner(T - 10, T - 10);
  return s;
}

function wallFace(N, v) {
  // Vẽ ở ô sàn ngay dưới tường: mặt tường 16 px + bóng đổ; phần còn lại trong suốt.
  const s = new Svg(T);
  const H = 16;
  const A = N.accent;
  s.add(rect(0, H, T, 12, s.vgrad([[0, '#000', 0.5], [1, '#000', 0]])));
  s.add(rect(0, 0, T, H, P.face), rect(0, 0, T, 3, P.faceHi));
  s.add(line(0, H, T, H, C.ink, 2.5));
  if (v === 0) s.add(line(0, 9, T, 9, A, 2), line(0, 9, T, 9, A, 5, { op: 0.25 }));
  if (v === 1) for (const x of [16, 48]) s.add(s.glow(x, 9, 7, A, 0.5), rect(x - 4, 7, 8, 4, A, { sw: 1 }));
  if (v === 2) for (let x = 22; x <= 42; x += 5) s.add(line(x, 4, x, 13, P.rim, 2));
  return s;
}

// ---------------------------------------------------------------- Trang trí (nền trong suốt, nhỏ ở giữa ô, không giống vật nhặt)
function shadow(s, cx, cy, rx) {
  s.add(`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * 0.3}" fill="#000" opacity="0.35"/>`);
}

function deco(N, i) {
  const s = new Svg(T);
  const A = N.accent;
  if (i === 0) {
    // Cột đèn neon.
    shadow(s, 32, 50, 9);
    s.add(rect(28, 18, 8, 32, '#3B4480', { sw: 2.5 }), s.glow(32, 16, 12, A, 0.5), rect(25, 10, 14, 8, A, { sw: 2.5 }));
  } else if (i === 1) {
    // Bảng điều khiển nghiêng (holo tắt).
    shadow(s, 32, 48, 14);
    s.add(poly([[18, 46], [46, 46], [42, 30], [22, 30]], '#3B4480', { sw: 2.5 }), rect(24, 33, 16, 6, K, { sw: 1.5, op: 0.85 }), circle(40, 42, 1.8, A));
  } else if (i === 2) {
    // Thùng thép viền neon.
    shadow(s, 32, 48, 13);
    s.add(rect(20, 26, 24, 20, '#4E5790', { sw: 2.5 }), line(20, 33, 44, 33, A, 2), line(26, 26, 26, 46, C.ink, 1.5), line(38, 26, 38, 46, C.ink, 1.5));
  } else if (i === 3) {
    // Đèn hiệu sàn tam giác.
    shadow(s, 32, 44, 10);
    s.add(poly([[22, 42], [42, 42], [32, 26]], '#3B4480', { sw: 2.5 }), s.glow(32, 36, 8, A, 0.55), circle(32, 36, 2.5, A, { sw: 0 }));
  } else if (i === 4) {
    // Bó cáp nối máy, đầu cắm neon.
    s.add(path('M16 40 Q24 30 32 40 T48 38', 'none', { sw: 5, stroke: C.ink }), path('M16 40 Q24 30 32 40 T48 38', 'none', { sw: 2.5, stroke: '#5A64A2' }));
    s.add(rect(12, 36, 7, 8, '#3B4480', { sw: 2 }), rect(45, 34, 7, 8, '#3B4480', { sw: 2 }), circle(15.5, 40, 1.5, A), circle(48.5, 38, 1.5, K));
  } else {
    // Biểu tượng vùng khắc trên đế tròn (không phát sáng mạnh để khỏi lẫn vật nhặt).
    shadow(s, 32, 46, 13);
    s.add(poly(ngon(32, 38, 13, 8, 22.5, 8), '#2A3160', { sw: 2.5 }));
    s.add(glyph(N.glyph, 32, 37, A));
  }
  return s;
}

function glyph(kind, x, y, A) {
  const o = { sw: 1.5 };
  if (kind === 'tower') return poly([[x - 4, y + 4], [x - 2, y - 6], [x + 2, y - 6], [x + 4, y + 4]], A, o);
  if (kind === 'leaf') return poly([[x, y - 6], [x + 5, y], [x, y + 5], [x - 5, y]], A, o);
  if (kind === 'crystal') return poly([[x, y - 7], [x + 4, y - 1], [x, y + 5], [x - 4, y - 1]], A, o);
  if (kind === 'wave') return path(`M${x - 7} ${y} q3.5 -4 7 0 q3.5 4 7 0`, 'none', { sw: 2.5, stroke: A });
  if (kind === 'gear') return poly(ngon(x, y, 5, 6, 0, 3.4), A, o);
  return circle(x, y, 4.5, A, o);
}
