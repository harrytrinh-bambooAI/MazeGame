// Sinh tileset Rừng Đom Đóm → art/tiles/tiles_forest/*.svg + art/spec/tiles_forest.json
// Theo bảng Design/03-ban-do/1-rung-dom-dom/map-1-forest.dc.html, option A "Rào xanh khung thép".
// Chạy: node art/src/forest.mjs
//
// Quy ước lớp (gợi ý cho game):
//  - floor_*, floor_path, wall_top_*: ô đặc (phủ kín 64×64).
//  - wall_face_*: vẽ ở ô NỀN ngay dưới ô tường; mặt thép chiếm 16px trên cùng + bóng đổ 10px, phần còn lại trong suốt.
//  - Mọi vật còn lại (cửa, chìa, rương, cổng, bẫy, công tắc, trụ, trang trí): nền trong suốt, đặt chồng lên nền.
//  - wall_top_<mask>: mask = hàng xóm cũng là tường, N=1, E=2, S=4, W=8. Cạnh KHÔNG nối có viền khung thép.
import { Svg, C, poly, path, line, polyline, circle, ellipse, rect, g, ngon, bolt, rng, writeArt, cleanDir } from './lib.mjs';

const ATLAS = 'tiles_forest';
const OUT = `tiles/${ATLAS}`;
const T = 64;

// Màu nền rừng
const F = {
  base: '#1E3D29',
  dark: '#183222',
  light: '#24492F',
  moss: '#2B6238',
  stone: '#33503D',
  stoneHi: '#47684F',
  path: '#2C3A2E',
  pathStone: '#495548',
  pathStoneHi: '#66715F',
  hedge: C.leaf,
  hedgeD: C.leafD,
  hedgeHi: '#45B567',
};

const files = {};
const put = (name, svg) => (files[name] = String(svg));

// ---------- Nền ----------
function floorBase(s) {
  s.add(rect(0, 0, T, T, F.base));
}
// Chi tiết đều nằm trong lề 5px để ghép liền không lộ mép ô.
function blotch(s, cx, cy, r, color, seed) {
  const R = rng(seed);
  const p = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + R() * 0.5;
    const rr = r * (0.7 + R() * 0.4);
    p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.75]);
  }
  s.add(poly(p, color, { sw: 0 }));
}
function grassTick(s, x, y, color = F.moss) {
  s.add(polyline([[x - 3, y], [x - 1, y - 5], [x, y]], color, 1.6), polyline([[x, y], [x + 2, y - 6], [x + 3, y]], color, 1.6));
}
function firefly(s, x, y, r = 1.6) {
  s.add(s.glow(x, y, r * 3.2, C.lime, 0.55), circle(x, y, r, C.lime));
}
function slab(s, points, fill = F.stone, hi = F.stoneHi) {
  s.add(poly(points, fill, { sw: 2 }));
  s.add(polyline(points.slice(0, 2), hi, 1.5, { op: 0.9 }));
}

{
  // floor_0: đất rừng trơn
  const s = new Svg(T);
  floorBase(s);
  blotch(s, 18, 20, 9, F.dark, 3);
  blotch(s, 46, 44, 11, F.dark, 7);
  blotch(s, 44, 16, 5, F.light, 11);
  blotch(s, 20, 48, 6, F.light, 13);
  grassTick(s, 30, 34);
  grassTick(s, 54, 26);
  s.add(circle(12, 36, 1.2, F.stoneHi), circle(38, 56, 1, F.stoneHi));
  put('floor_0', s);
}
{
  // floor_1: phiến đá
  const s = new Svg(T);
  floorBase(s);
  blotch(s, 46, 46, 10, F.dark, 21);
  slab(s, [[12, 14], [30, 10], [34, 26], [16, 30]]);
  slab(s, [[36, 36], [52, 40], [48, 54], [32, 50]]);
  grassTick(s, 14, 50);
  grassTick(s, 52, 18);
  put('floor_1', s);
}
{
  // floor_2: rêu sáng + đom đóm
  const s = new Svg(T);
  floorBase(s);
  blotch(s, 22, 40, 13, F.moss, 31);
  blotch(s, 44, 18, 9, F.moss, 37);
  blotch(s, 24, 42, 6, '#357A44', 41);
  firefly(s, 24, 38, 1.6);
  firefly(s, 46, 16, 1.3);
  firefly(s, 50, 48, 1.1);
  grassTick(s, 36, 30, '#357A44');
  put('floor_2', s);
}
{
  // floor_3: lá rụng + sỏi
  const s = new Svg(T);
  floorBase(s);
  blotch(s, 32, 32, 14, F.light, 51);
  const leaf = (x, y, a, c) =>
    s.add(g(`translate(${x} ${y}) rotate(${a})`, path('M-5 0 Q0 -3.5 5 0 Q0 3.5 -5 0Z', c, { sw: 1.2 }), line(-4, 0, 4, 0, C.ink, 0.8)));
  leaf(16, 18, 30, '#3D7A3F');
  leaf(44, 24, -20, '#6B8A2E');
  leaf(26, 48, 70, '#3D7A3F');
  leaf(50, 50, 10, '#8A6A2E');
  s.add(ellipse(36, 38, 2.6, 2, F.stoneHi, { sw: 1.2 }), ellipse(12, 40, 2, 1.5, F.stone, { sw: 1.2 }));
  put('floor_3', s);
}
{
  // floor_path: lối mòn lát đá (khảm 2×2, mép ô trùng khe giữa các viên)
  const s = new Svg(T);
  s.add(rect(0, 0, T, T, F.path));
  const st = [
    [[2, 2], [30, 2], [30, 29], [2, 29]],
    [[34, 2], [62, 2], [62, 22], [34, 22]],
    [[34, 26], [62, 26], [62, 62], [34, 62]],
    [[2, 33], [30, 33], [30, 62], [2, 62]],
  ];
  st.forEach((p) => {
    s.add(poly(p, F.pathStone, { sw: 0 }));
    s.add(polyline([p[3], p[0], p[1]], F.pathStoneHi, 2));
    s.add(polyline([p[1], p[2], p[3]], '#3A4439', 2));
  });
  s.add(line(10, 14, 18, 18, '#3A4439', 1.4), line(44, 40, 52, 46, '#3A4439', 1.4));
  grassTick(s, 32, 33, F.moss);
  put('floor_path', s);
}

// ---------- Tường: nóc theo bitmask ----------
function wallTop(mask) {
  const s = new Svg(T);
  const N = mask & 1, E = mask & 2, S = mask & 4, W = mask & 8;
  s.add(rect(0, 0, T, T, F.hedge));
  // mảng tối cel phía nam (mép dưới bụi) nếu nam hở
  if (!S) s.add(rect(0, 46, T, 12, F.hedgeD));
  if (!N) s.add(rect(0, 6, T, 5, F.hedgeHi));
  // vân lá hình mũi tên (^) — vị trí cố định, nằm trong lề
  const R = rng(100 + mask);
  const marks = [[20, 24], [44, 34], [28, 44], [48, 18]];
  marks.forEach(([x, y], i) => {
    const dx = (R() - 0.5) * 4;
    s.add(poly([[x - 5 + dx, y + 3], [x + dx, y - 3], [x + 5 + dx, y + 3]], F.hedgeD, { sw: 0 }));
    if (i % 2 === 0) s.add(line(x - 3 + dx, y - 1, x + dx, y - 4, F.hedgeHi, 1.4));
  });
  if (mask === 15) s.add(circle(32, 32, 1.4, C.lime, { op: 0.8 }));
  // khung thép ở cạnh hở
  const rim = 6;
  if (!N) s.add(rect(0, 0, T, rim, C.steelL), line(0, 1.5, T, 1.5, C.steelHi, 1.5), line(0, rim, T, rim, C.ink, 2));
  if (!S) s.add(rect(0, T - rim, T, rim, C.steel), line(0, T - rim, T, T - rim, C.ink, 2), line(0, T - 1.5, T, T - 1.5, C.ink, 3));
  if (!W) s.add(rect(0, 0, rim, T, C.steelL), line(rim, 0, rim, T, C.ink, 2), line(1.5, 0, 1.5, T, C.ink, 3));
  if (!E) s.add(rect(T - rim, 0, rim, T, C.steel), line(T - rim, 0, T - rim, T, C.ink, 2), line(T - 1.5, 0, T - 1.5, T, C.ink, 3));
  if (!N) s.add(line(0, 0.75, T, 0.75, C.ink, 1.5));
  // ke góc thép ở góc mà cả hai cạnh kề đều hở
  const bracket = (x, y) => s.add(rect(x, y, 10, 10, C.steel, { sw: 2 }), circle(x + 5, y + 5, 1.6, C.steelHi));
  if (!N && !W) bracket(0, 0);
  if (!N && !E) bracket(T - 10, 0);
  if (!S && !W) bracket(0, T - 10);
  if (!S && !E) bracket(T - 10, T - 10);
  // đèn cyan nhỏ trên khung thép (mỗi ô hở bắc có 1 đèn)
  if (!N) s.add(rect(28, 1.5, 8, 3, C.cyan));
  return s;
}
for (let m = 0; m < 16; m++) put(`wall_top_${m}`, wallTop(m));

// ---------- Mặt trước tường (vẽ ở ô dưới) ----------
function wallFace(v) {
  const s = new Svg(T);
  const H = 16;
  s.add(rect(0, H, T, 12, s.vgrad([[0, '#000', 0.45], [1, '#000', 0]])));
  s.add(rect(0, 0, T, H, C.steel));
  s.add(rect(0, 0, T, 3, C.steelL));
  s.add(rect(0, H - 4, T, 4, '#454C5E'));
  s.add(line(0, H, T, H, C.ink, 2.5));
  s.add(line(21, 3, 21, H - 1, '#3E4559', 1.5), line(43, 3, 43, H - 1, '#3E4559', 1.5));
  if (v === 0) {
    for (const x of [7, 27, 49]) s.add(s.glow(x + 4, 8, 7, C.cyan, 0.45), rect(x, 6.5, 8, 3, C.cyan));
  } else if (v === 1) {
    s.add(s.glow(32, 8, 26, C.cyan, 0.3, 6), rect(8, 7, 48, 2.5, C.cyan));
    for (const x of [4, 60]) s.add(circle(x, 8, 1.6, C.steelHi));
  } else {
    // rêu rủ + khe thông gió
    for (const x of [26, 30, 34, 38]) s.add(line(x, 6, x, 11, '#2E3446', 2));
    s.add(s.glow(12, 8, 6, C.cyan, 0.45), rect(8, 6.5, 8, 3, C.cyan));
    s.add(path('M40 0 L62 0 L62 4 Q58 10 55 5 Q52 12 49 5 Q46 8 43 4 Q41 6 40 3Z', F.hedge, { sw: 1.5 }));
  }
  return s;
}
for (let v = 0; v < 3; v++) put(`wall_face_${v}`, wallFace(v));

// ---------- Vật tương tác ----------
function shadow(s, cx, cy, rx, ry = rx * 0.3) {
  s.add(ellipse(cx, cy, rx, ry, '#000', { op: 0.3 }));
}
// biểu tượng lá (dùng cho khóa cửa và chìa)
function leafShape(cx, cy, w, h, fill, dark, sw = 2.5) {
  const d = `M${cx} ${cy - h / 2} Q${cx + w / 2 + 2} ${cy - h / 6} ${cx} ${cy + h / 2} Q${cx - w / 2 - 2} ${cy - h / 6} ${cx} ${cy - h / 2}Z`;
  const half = `M${cx} ${cy - h / 2} Q${cx + w / 2 + 2} ${cy - h / 6} ${cx} ${cy + h / 2}Z`;
  return [
    path(d, fill, { sw }),
    path(half, dark, { sw: 0 }),
    path(d, 'none', { sw }),
    line(cx, cy - h / 2 + 3, cx, cy + h / 2 - 2, C.ink, 1.5),
    line(cx, cy, cx + w / 4, cy - h / 6, C.ink, 1.2),
    line(cx, cy + h / 6, cx - w / 4, cy, C.ink, 1.2),
  ].join('');
}

function door(open) {
  const s = new Svg(T);
  shadow(s, 32, 60, 30, 3);
  // trụ hai bên
  for (const x of [3, 49]) {
    s.add(poly([[x, 8], [x + 12, 8], [x + 12, 60], [x, 60]], C.steel, { sw: 3 }));
    s.add(rect(x + 2, 10, 3, 48, C.steelL));
    s.add(poly([[x - 1, 4], [x + 13, 4], [x + 12, 10], [x, 10]], C.steelL, { sw: 2.5 }));
    const lamp = open ? C.lime : C.orange;
    s.add(s.glow(x + 6, 20, 6, lamp, 0.6), rect(x + 4, 18, 4, 5, lamp, { sw: 1.5 }));
  }
  if (!open) {
    for (const y of [16, 26, 42, 52]) s.add(s.glow(32, y, 22, C.cyan, 0.35, 4), rect(15, y - 2, 34, 4, C.cyan), line(15, y - 1, 49, y - 1, C.white, 1, { op: 0.7 }));
    // khóa lá ở giữa
    s.add(s.glow(32, 34, 16, C.lime, 0.6));
    s.add(poly(ngon(32, 34, 12, 4, -90, 15), C.armor, { sw: 3 }));
    s.add(leafShape(32, 34, 11, 18, C.lime, '#5FCB1E', 2));
  } else {
    // thanh năng lượng rút vào trụ
    for (const y of [16, 26, 42, 52]) s.add(rect(15, y - 2, 4, 4, C.cyan), rect(45, y - 2, 4, 4, C.cyan));
    s.add(poly(ngon(32, 34, 9, 4, -90, 11), C.armor, { sw: 2.5, op: 0.85 }));
    s.add(g('', leafShape(32, 34, 7, 12, '#4C7A2E', '#3A5E22', 1.5)));
  }
  return s;
}
put('door_locked', door(false));
put('door_open', door(true));

{
  // key: thẻ chìa hình lá
  const s = new Svg(T);
  shadow(s, 32, 56, 14, 3.5);
  s.add(s.glow(32, 30, 28, C.lime, 0.5));
  s.add(
    g(
      'rotate(-30 32 30)',
      circle(32, 48, 6, C.steelL, { sw: 3 }),
      circle(32, 48, 2.5, C.ink),
      rect(29.5, 36, 5, 8, C.steel, { sw: 2.5 }),
      rect(34, 40, 4, 2.5, C.steel, { sw: 1.5 }),
      leafShape(32, 22, 20, 30, C.lime, '#5FCB1E', 3),
      line(26, 14, 28, 10, C.white, 1.5),
    ),
  );
  s.add(path('M50 10 L51.5 13.5 L55 15 L51.5 16.5 L50 20 L48.5 16.5 L45 15 L48.5 13.5Z', C.white, { sw: 0 }));
  s.add(circle(14, 44, 1.5, C.white));
  put('key', s);
}

function chest(open) {
  const s = new Svg(T);
  shadow(s, 32, 56, 26, 4);
  if (open) {
    s.add(s.glow(32, 24, 26, C.lime, 0.6));
    // nắp bật ra sau
    s.add(poly([[12, 8], [52, 8], [56, 22], [8, 22]], '#3E4559', { sw: 3 }));
    s.add(poly([[14, 11], [50, 11], [52, 19], [12, 19]], C.steel, { sw: 0 }));
    // lòng rương sáng
    s.add(poly([[8, 22], [56, 22], [56, 30], [8, 30]], '#0F2418', { sw: 3 }));
    s.add(rect(12, 24, 40, 5, C.lime, { op: 0.85 }));
    for (const [x, y] of [[22, 14], [38, 10], [30, 4]]) s.add(circle(x, y, 1.6, C.lime));
  } else {
    // nắp đóng
    s.add(poly([[10, 14], [54, 14], [56, 30], [8, 30]], C.steelL, { sw: 3 }));
    s.add(line(12, 17, 52, 17, C.steelHi, 2));
  }
  // thân
  s.add(poly([[8, 30], [56, 30], [54, 54], [10, 54]], C.steel, { sw: 3 }));
  s.add(rect(10, 46, 44, 7, '#454C5E'));
  s.add(poly([[8, 30], [56, 30], [54, 54], [10, 54]], 'none', { sw: 3 }));
  s.add(rect(12, 36, 12, 4, C.orange, { sw: 1.5 }), rect(40, 36, 12, 4, C.orange, { sw: 1.5 }));
  // khóa lõi
  const lock = open ? '#3E4559' : C.cyan;
  if (!open) s.add(s.glow(32, 34, 12, C.cyan, 0.6));
  s.add(poly(ngon(32, open ? 36 : 32, 7, 6), C.armor, { sw: 2.5 }), poly(ngon(32, open ? 36 : 32, 4, 6), lock, { sw: 0 }));
  return s;
}
put('chest_closed', chest(false));
put('chest_open', chest(true));

function exitGate(open) {
  const s = new Svg(T);
  shadow(s, 32, 60, 30, 3);
  const inner = [[16, 60], [16, 22], [22, 14], [42, 14], [48, 22], [48, 60]];
  if (open) {
    s.add(s.glow(32, 36, 34, C.lime, 0.55));
    s.add(poly(inner, s.vgrad([[0, '#E9FFD0', 1], [0.5, C.lime, 1], [1, '#3F9A1E', 1]]), { sw: 0 }));
  } else {
    s.add(poly(inner, '#0D1A14', { sw: 0 }));
    for (const y of [26, 36, 46]) s.add(line(20, y, 44, y, '#26402A', 2));
  }
  // khung vòm thép
  s.add(path('M4 60 L4 22 L16 6 L48 6 L60 22 L60 60 L48 60 L48 22 L42 14 L22 14 L16 22 L16 60Z', C.steel, { sw: 3 }));
  s.add(polyline([[6, 58], [6, 23], [17, 8], [47, 8]], C.steelL, 2));
  s.add(poly([[14, 2], [50, 2], [52, 8], [12, 8]], C.steelHi, { sw: 2.5 }));
  // đèn hai bên
  const lamp = open ? C.lime : '#35502C';
  for (const x of [7, 51]) {
    if (open) s.add(s.glow(x + 3, 34, 8, C.lime, 0.7));
    s.add(rect(x, 30, 6, 9, lamp, { sw: 2 }));
  }
  // mũi tên lên
  const arrow = [[32, 22], [42, 33], [36, 33], [36, 48], [28, 48], [28, 33], [22, 33]];
  s.add(poly(arrow, open ? C.white : 'none', { sw: open ? 3 : 2, stroke: open ? C.ink : '#3D5A3A' }));
  return s;
}
put('exit_closed', exitGate(false));
put('exit_open', exitGate(true));

{
  // safe_pad: trạm sạc lục giác, vòng cyan = ranh giới an toàn
  const s = new Svg(T);
  s.add(s.glow(32, 34, 31, C.cyan, 0.35, 26));
  s.add(ellipse(32, 34, 29, 24, 'none', { sw: 2.5, stroke: C.cyan, dash: '6 4' }));
  s.add(poly(ngon(32, 35, 20, 6, -90, 16), '#2A3350', { sw: 3 }));
  s.add(poly(ngon(32, 33, 20, 6, -90, 16), C.steel, { sw: 3 }));
  s.add(poly(ngon(32, 33, 14, 6, -90, 11), C.armor, { sw: 2 }));
  s.add(s.glow(32, 33, 12, C.cyan, 0.8));
  s.add(poly(ngon(32, 33, 9, 6, -90, 7.5), C.cyan, { sw: 2 }));
  s.add(rect(30.5, 28, 3, 10, C.white), rect(27, 31.5, 10, 3, C.white));
  for (const a of [0, 1, 2, 3, 4, 5]) {
    const p = ngon(32, 33, 17, 6, -90, 13.6)[a];
    s.add(circle(p[0], p[1], 1.2, C.cyan));
  }
  put('safe_pad', s);
}

function sw(on) {
  const s = new Svg(T);
  const dy = on ? 2 : 0;
  s.add(poly(ngon(32, 36, 24, 8, -67.5, 20), '#2A3350', { sw: 3 }));
  if (on) s.add(s.glow(32, 34, 30, C.cyan, 0.45));
  s.add(poly(ngon(32, 32 + dy, 22, 8, -67.5, 18), C.steel, { sw: 3 }));
  if (!on) s.add(polyline(ngon(32, 32, 22, 8, -67.5, 18).slice(5, 8).concat([ngon(32, 32, 22, 8, -67.5, 18)[0]]), C.steelHi, 2));
  s.add(poly(ngon(32, 32 + dy, 12, 6, -90, 10), C.armor, { sw: 2.5 }));
  if (on) s.add(s.glow(32, 32 + dy, 12, C.cyan, 0.9));
  s.add(poly(ngon(32, 32 + dy, 8, 6, -90, 6.5), on ? C.cyan : '#3B4A6B', { sw: on ? 0 : 1.5, stroke: C.cyan }));
  if (!on) s.add(poly(ngon(32, 32, 8, 6, -90, 6.5), 'none', { sw: 1.5, stroke: '#2DE2FF' }));
  if (on) s.add(circle(30, 30 + dy, 1.8, C.white));
  return s;
}
put('switch_off', sw(false));
put('switch_on', sw(true));

// spike_0 ẩn · spike_1 báo trước · spike_2 bật · spike_3 thu
function spike(st) {
  const s = new Svg(T);
  const holes = [[20, 22], [44, 22], [32, 33], [20, 44], [44, 44]];
  if (st === 1) s.add(s.glow(32, 33, 32, C.orange, 0.55));
  if (st === 2) s.add(s.glow(32, 33, 32, C.gold, 0.45));
  s.add(rect(7, 9, 50, 48, '#343B4E', { sw: 3, rx: 3 }));
  s.add(line(9, 11, 55, 11, C.steelL, 1.5));
  // vạch cảnh báo ở góc (luôn hiện → trẻ nhận ra bẫy ngay cả khi ẩn)
  const warn = st === 0 ? '#A85A22' : C.orange;
  for (const [x, y, sx, sy] of [[9, 11, 1, 1], [55, 11, -1, 1], [9, 55, 1, -1], [55, 55, -1, -1]]) {
    s.add(poly([[x, y], [x + 9 * sx, y], [x, y + 9 * sy]], warn, { sw: 0 }));
  }
  if (st === 1) s.add(ellipse(32, 33, 27, 25, 'none', { sw: 3, stroke: C.orange, dash: '7 4' }));
  const hole = st === 1 ? C.orange : '#14122B';
  for (const [x, y] of holes) {
    if (st === 1) s.add(s.glow(x, y, 7, C.orange, 0.8));
    s.add(ellipse(x, y + 1, 4.5, 3, hole, { sw: 1.5 }));
  }
  const h = st === 2 ? 14 : st === 3 ? 6 : 0;
  if (h) {
    for (const [x, y] of holes) {
      s.add(poly([[x - 4, y + 1], [x, y + 1 - h], [x + 4, y + 1]], C.steelL, { sw: 2 }));
      s.add(line(x - 1, y - 1, x, y + 1 - h + 2, C.steelHi, 1.2));
    }
  }
  if (st === 1) {
    s.add(polyline(bolt(14, 16, 22, 8, 3, 2.5, 3), C.gold, 2.2), polyline(bolt(50, 16, 44, 7, 3, 2.5, 5), C.gold, 2.2));
  }
  if (st === 2) {
    s.add(polyline(bolt(20, 22 - h, 32, 33 - h, 3, 2.5, 7), C.gold, 2), polyline(bolt(44, 22 - h, 32, 33 - h, 3, 2.5, 9), C.gold, 2));
    s.add(polyline(bolt(20, 44 - h, 44, 44 - h, 4, 3, 11), C.cyan, 1.8));
  }
  return s;
}
for (let i = 0; i < 4; i++) put(`spike_${i}`, spike(i));

function pillar(on) {
  const s = new Svg(T);
  shadow(s, 32, 59, 16, 4);
  if (on) s.add(s.glow(32, 14, 26, C.lime, 0.6));
  s.add(poly([[22, 58], [22, 20], [26, 14], [38, 14], [42, 20], [42, 58]], C.steel, { sw: 3 }));
  s.add(poly([[34, 15], [38, 15], [41, 20], [41, 57], [34, 57]], '#454C5E', { sw: 0 }));
  s.add(poly([[22, 58], [22, 20], [26, 14], [38, 14], [42, 20], [42, 58]], 'none', { sw: 3 }));
  s.add(line(24.5, 22, 24.5, 50, C.steelL, 1.5));
  // mũi lõi
  s.add(poly([[25, 14], [32, 2], [39, 14]], on ? C.lime : '#3A5230', { sw: 3 }));
  if (on) s.add(line(30, 7, 28.5, 11, C.white, 1.5));
  const slit = on ? C.lime : '#2A3040';
  for (const y of [26, 33]) s.add(rect(26, y, 12, 3, slit, { sw: 1 }));
  // rêu ở chân
  s.add(path('M20 58 Q21 48 26 50 Q29 44 33 50 Q38 46 40 52 Q44 50 44 58Z', F.hedge, { sw: 2.5 }));
  if (on) s.add(circle(28, 52, 1.2, C.lime), circle(38, 54, 1, C.lime));
  return s;
}
put('light_pillar_off', pillar(false));
put('light_pillar_on', pillar(true));

// ---------- Trang trí ----------
{
  // deco_0: bụi cỏ
  const s = new Svg(T);
  shadow(s, 32, 50, 16, 3.5);
  const blades = [[18, -30], [24, -14], [30, -4], [36, 6], [42, 18], [46, 30]];
  blades.forEach(([x, a], i) => {
    const h = 18 + (i % 3) * 5;
    s.add(g(`rotate(${a * 0.6} ${x} 50)`, poly([[x - 3, 50], [x, 50 - h], [x + 3, 50]], i % 2 ? C.leaf : '#3FA35A', { sw: 2 })));
  });
  s.add(circle(30, 26, 1.5, C.lime), circle(40, 30, 1.2, C.lime));
  put('deco_0', s);
}
{
  // deco_1: cụm nấm phát sáng
  const s = new Svg(T);
  shadow(s, 32, 50, 18, 3.5);
  const m = (x, y, r, cap) => {
    s.add(rect(x - 2.5, y, 5, 50 - y, '#D7E0C8', { sw: 2 }));
    s.add(s.glow(x, y, r * 2, cap, 0.5));
    s.add(path(`M${x - r} ${y + 1} Q${x - r} ${y - r} ${x} ${y - r} Q${x + r} ${y - r} ${x + r} ${y + 1}Z`, cap, { sw: 2.5 }));
    s.add(circle(x - r / 3, y - r / 2, r / 5, C.white, { op: 0.8 }));
  };
  m(24, 32, 9, C.lime);
  m(40, 38, 7, C.cyan);
  m(32, 42, 5, C.lime);
  put('deco_1', s);
}
{
  // deco_2: rễ cây
  const s = new Svg(T);
  s.add(path('M4 40 Q16 30 30 34 Q44 38 60 26 L60 32 Q46 44 30 40 Q16 38 6 46Z', C.wood, { sw: 2.5 }));
  s.add(path('M26 36 Q30 48 22 58 L28 58 Q36 48 32 38Z', '#5A3D30', { sw: 2.5 }));
  s.add(polyline([[10, 40], [20, 36], [30, 37]], '#8A6650', 1.5));
  s.add(path('M40 34 Q44 30 50 31 Q46 36 40 34Z', F.hedge, { sw: 1.5 }));
  put('deco_2', s);
}
{
  // deco_3: đá phủ rêu
  const s = new Svg(T);
  shadow(s, 32, 52, 22, 4);
  s.add(poly([[12, 50], [16, 30], [28, 20], [44, 22], [54, 36], [52, 50]], C.steel, { sw: 3 }));
  s.add(poly([[40, 23], [44, 22], [54, 36], [52, 50], [38, 50]], '#454C5E', { sw: 0 }));
  s.add(poly([[12, 50], [16, 30], [28, 20], [44, 22], [54, 36], [52, 50]], 'none', { sw: 3 }));
  s.add(path('M15 34 Q22 22 32 22 Q40 22 44 27 Q36 28 30 32 Q22 34 15 34Z', F.hedge, { sw: 2 }));
  s.add(line(20, 40, 26, 46, '#3E4559', 1.5));
  put('deco_3', s);
}
{
  // deco_4: bánh răng tàn tích công nghệ phủ rêu
  const s = new Svg(T);
  shadow(s, 32, 50, 22, 4);
  const teeth = [];
  for (let i = 0; i < 8; i++) {
    const a0 = (i / 8) * Math.PI * 2;
    teeth.push(...[a0 - 0.18, a0 + 0.18].map((a) => [32 + Math.cos(a) * 20, 38 + Math.sin(a) * 14]));
    teeth.push(...[a0 + 0.28, a0 + 0.6].map((a) => [32 + Math.cos(a) * 16, 38 + Math.sin(a) * 11]));
  }
  s.add(poly(teeth, C.steel, { sw: 2.5 }));
  s.add(ellipse(32, 38, 7, 5, C.armor, { sw: 2 }));
  s.add(s.glow(32, 38, 6, C.cyan, 0.8), circle(32, 38, 2, C.cyan));
  s.add(path('M12 44 Q18 34 26 40 Q30 46 22 50 Q14 50 12 44Z', F.hedge, { sw: 2 }));
  s.add(path('M40 28 Q48 24 52 32 Q46 34 40 28Z', F.hedge, { sw: 1.5 }));
  put('deco_4', s);
}
{
  // deco_5: lá rơi + đom đóm
  const s = new Svg(T);
  const leaf = (x, y, a, c) =>
    s.add(g(`translate(${x} ${y}) rotate(${a})`, path('M-7 0 Q0 -5 7 0 Q0 5 -7 0Z', c, { sw: 1.5 }), line(-5, 0, 5, 0, C.ink, 1)));
  leaf(20, 44, 20, '#3FA35A');
  leaf(40, 48, -30, '#6B8A2E');
  leaf(30, 54, 80, C.leaf);
  firefly(s, 22, 22, 2);
  firefly(s, 42, 16, 1.6);
  firefly(s, 46, 32, 1.3);
  put('deco_5', s);
}

// ---------- Ghi ----------
cleanDir(OUT);
for (const [name, svg] of Object.entries(files)) writeArt(`${OUT}/${name}.svg`, svg);
writeArt(`spec/${ATLAS}.json`, JSON.stringify({ atlas: ATLAS, bundle: 'forest' }, null, 2) + '\n');
console.log(`${ATLAS}: ${Object.keys(files).length} ô`);
