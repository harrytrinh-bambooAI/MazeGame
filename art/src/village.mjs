// Sinh tileset Làng Đom Đóm → art/tiles/tiles_village/*.svg + art/spec/tiles_village.json
// Theo bảng Design/03-ban-do/0-lang-dom-dom/map-0-village.dc.html, phương án A "Căn cứ vòng Đèn Trụ" (ĐÃ CHỐT):
// quảng trường sàn thép tấm, đường đất tỏa ra cổng vùng, rào năng lượng, cột đèn cyan; làng KHÔNG có ngày/đêm.
// Chạy: node art/src/village.mjs
//
// Bộ tên khung TRÙNG tiles_forest để game dùng chung code lát nền:
//  - floor_0..3, floor_path, wall_top_0..15, wall_face_0..2, safe_pad, exit_open, exit_closed, deco_0..5.
//  - floor_*, floor_path, wall_top_*, tower_*: ô đặc (phủ kín 64×64).
//  - wall_face_*: vẽ ở ô NỀN ngay dưới ô tường; mặt thép 16px trên cùng + bóng đổ, phần còn lại trong suốt.
//  - wall_top_<mask>: mask = hàng xóm cũng là tường, N=1, E=2, S=4, W=8. Ống năng lượng nối theo cạnh nối; cạnh hở có khung thép.
//  - exit_open / exit_closed: cổng vùng TRUNG TÍNH (khung xám, trường năng lượng trắng) — game tô màu vùng bằng tint
//    (Rừng lime, Mỏ cyan, Đầm hồng, Thành Cổ đồng, Lâu Đài vàng — DECISIONS.md).
//  - safe_pad, pedestal, deco_*: nền trong suốt, đặt chồng lên nền.
// Thêm riêng cho làng:
//  - tower_0..tower_8: chân tháp Đèn Trụ 3×3 ô, đánh số theo hàng (0 = trên-trái, 4 = tâm, 8 = dưới-phải):
//      0 1 2
//      3 4 5
//      6 7 8
//    Ô đặc (đã có sàn thép bên dưới) nên đặt thay ô nền. Thân tháp 5 đoạn KHÔNG nằm trong tileset (sprite riêng, cắm ở tâm ô 4).
//  - pedestal: Bệ Đồng Hành (đổi pet), 3 đèn lime / vàng / tím pha lê #C08BFF, pha lê tím trên đỉnh.
//  - lamp_nest, mailbox, loi_ve: đồ trang trí làng (phần thưởng sưu tầm), 64×64, nền trong suốt, có bóng, chân ở đáy ô.
//  - outpost: trạm gác vùng TRUNG TÍNH (xám-trắng) đánh dấu chỗ NPC vùng đứng — game tô tint màu vùng như exit_*.
import { Svg, C, poly, path, line, polyline, circle, ellipse, rect, g, ngon, rng, writeArt, cleanDir } from './lib.mjs';
import { drawLampNest, drawMailbox, drawLoiVe, drawOutpost } from './collectibles.mjs';

const ATLAS = 'tiles_village';
const OUT = `tiles/${ATLAS}`;
const T = 64;

// Màu làng (lấy từ bảng thiết kế map-0, phương án A)
const V = {
  plate: '#3B4560',
  plateD: '#343D57',
  plateL: '#434E6B',
  seam: '#4A5577',
  seamD: '#2C3349',
  rivet: '#6A7594',
  dirt: '#6B5A44',
  dirtD: '#5A4A37',
  dirtL: '#7D6A51',
  pebble: '#8C7A60',
  bush: C.leaf,
  bushD: C.leafD,
  bushHi: '#7FD49A',
  wall: '#2A3150',
  wallL: '#343C60',
  purple: '#C08BFF',
  purpleD: '#8E52F0',
};

const files = {};
const put = (name, svg) => (files[name] = String(svg));
const shadow = (s, cx, cy, rx, ry = rx * 0.3) => s.add(ellipse(cx, cy, rx, ry, '#000', { op: 0.3 }));

// ---------- Nền: sàn thép tấm ----------
// Khe tấm nằm đúng mép ô (nửa nét mỗi bên) + 1 khe giữa → ghép liền thành lưới tấm 64×32.
function plateBase(s) {
  s.add(rect(0, 0, T, T, V.plate));
  s.add(line(0, 0.75, T, 0.75, V.seamD, 1.5), line(0, T - 0.75, T, T - 0.75, V.seam, 1.5));
  s.add(line(0.75, 0, 0.75, T, V.seamD, 1.5), line(T - 0.75, 0, T - 0.75, T, V.seam, 1.5));
  s.add(line(0, 32, T, 32, V.seam, 2.5), line(0, 33.5, T, 33.5, V.seamD, 1));
}
function rivets(s, pts) {
  for (const [x, y] of pts) s.add(circle(x, y, 1.6, V.rivet), circle(x - 0.4, y - 0.4, 0.7, C.steelHi, { op: 0.7 }));
}
{
  // floor_0: tấm thép trơn
  const s = new Svg(T);
  plateBase(s);
  s.add(rect(4, 4, 56, 4, V.plateL, { op: 0.6 }), rect(4, 37, 56, 4, V.plateL, { op: 0.6 }));
  rivets(s, [[6, 26], [58, 26], [6, 58], [58, 58]]);
  put('floor_0', s);
}
{
  // floor_1: tấm thép + vết xước + bu lông
  const s = new Svg(T);
  plateBase(s);
  s.add(rect(4, 4, 56, 4, V.plateL, { op: 0.6 }));
  s.add(rect(36, 40, 22, 18, V.plateD, { sw: 0 }));
  s.add(line(14, 46, 26, 52, V.plateD, 1.5), line(18, 14, 30, 18, V.plateD, 1.5));
  rivets(s, [[6, 6], [58, 6], [6, 26], [58, 26], [38, 42], [56, 42], [38, 56], [56, 56]]);
  put('floor_1', s);
}
{
  // floor_2: tấm có dải đèn cyan âm sàn
  const s = new Svg(T);
  plateBase(s);
  s.add(s.glow(32, 16, 28, C.cyan, 0.35, 8));
  s.add(rect(8, 14, 48, 5, C.armor, { sw: 1.5 }), rect(10, 15.5, 44, 2, C.cyan));
  s.add(rect(4, 37, 56, 4, V.plateL, { op: 0.6 }));
  rivets(s, [[6, 58], [58, 58]]);
  put('floor_2', s);
}
{
  // floor_3: tấm có lưới thông gió
  const s = new Svg(T);
  plateBase(s);
  s.add(rect(4, 4, 56, 4, V.plateL, { op: 0.6 }));
  s.add(rect(16, 40, 32, 16, '#1E2438', { sw: 2 }));
  for (const x of [22, 28, 34, 40]) s.add(line(x, 42, x, 54, V.seam, 2));
  rivets(s, [[13, 38], [51, 38], [13, 58], [51, 58], [8, 16], [56, 16]]);
  put('floor_3', s);
}
{
  // floor_path: đường đất nện có vệt bánh xe, chi tiết trong lề để ghép liền
  const s = new Svg(T);
  s.add(rect(0, 0, T, T, V.dirt));
  const R = rng(77);
  for (let i = 0; i < 6; i++) {
    const x = 8 + R() * 48, y = 8 + R() * 48;
    s.add(ellipse(x, y, 5 + R() * 4, 3 + R() * 2, i % 2 ? V.dirtD : V.dirtL, { op: 0.8 }));
  }
  s.add(line(20, 6, 20, 58, V.dirtD, 2, { op: 0.7, dash: '6 5' }), line(44, 6, 44, 58, V.dirtD, 2, { op: 0.7, dash: '6 5' }));
  for (const [x, y, r] of [[12, 20, 2.2], [52, 44, 2.6], [30, 52, 1.8], [36, 14, 1.6]]) s.add(ellipse(x, y, r, r * 0.75, V.pebble, { sw: 1 }));
  put('floor_path', s);
}

// ---------- Tường: rào năng lượng (nóc theo bitmask) ----------
function wallTop(mask) {
  const s = new Svg(T);
  const N = mask & 1, E = mask & 2, S = mask & 4, W = mask & 8;
  s.add(rect(0, 0, T, T, V.wall));
  // mảng tối phía nam nếu hở (cel)
  if (!S) s.add(rect(0, 44, T, 14, '#232945'));
  if (!N) s.add(rect(0, 6, T, 4, V.wallL));
  // tấm vát chéo
  s.add(poly([[16, 16], [48, 16], [48, 48], [16, 48]], V.wallL, { sw: 2, stroke: '#1A1F36' }));
  // ống năng lượng nối theo cạnh nối
  const ends = [];
  if (N) ends.push([32, 0]);
  if (E) ends.push([T, 32]);
  if (S) ends.push([32, T]);
  if (W) ends.push([0, 32]);
  for (const [x, y] of ends) {
    s.add(line(32, 32, x, y, '#1A1F36', 8));
    s.add(line(32, 32, x, y, C.cyan, 3, { op: 0.9 }));
  }
  if (!ends.length) s.add(s.glow(32, 32, 14, C.cyan, 0.4));
  // nút lục giác trung tâm
  s.add(poly(ngon(32, 32, 9, 6, -90), C.steel, { sw: 2 }));
  s.add(s.glow(32, 32, 7, C.cyan, 0.8), poly(ngon(32, 32, 4.5, 6, -90), C.cyan, { sw: 0 }));
  // khung thép ở cạnh hở
  const rim = 6;
  if (!N) s.add(rect(0, 0, T, rim, C.steelL), line(0, 1.5, T, 1.5, C.steelHi, 1.5), line(0, rim, T, rim, C.ink, 2));
  if (!S) s.add(rect(0, T - rim, T, rim, C.steel), line(0, T - rim, T, T - rim, C.ink, 2), line(0, T - 1.5, T, T - 1.5, C.ink, 3));
  if (!W) s.add(rect(0, 0, rim, T, C.steelL), line(rim, 0, rim, T, C.ink, 2), line(1.5, 0, 1.5, T, C.ink, 3));
  if (!E) s.add(rect(T - rim, 0, rim, T, C.steel), line(T - rim, 0, T - rim, T, C.ink, 2), line(T - 1.5, 0, T - 1.5, T, C.ink, 3));
  if (!N) s.add(line(0, 0.75, T, 0.75, C.ink, 1.5));
  const bracket = (x, y) => s.add(rect(x, y, 10, 10, C.steel, { sw: 2 }), circle(x + 5, y + 5, 1.6, C.steelHi));
  if (!N && !W) bracket(0, 0);
  if (!N && !E) bracket(T - 10, 0);
  if (!S && !W) bracket(0, T - 10);
  if (!S && !E) bracket(T - 10, T - 10);
  // đèn cam căn cứ trên khung bắc
  if (!N) s.add(rect(26, 1.5, 12, 3, C.orange));
  return s;
}
for (let m = 0; m < 16; m++) put(`wall_top_${m}`, wallTop(m));

// ---------- Mặt trước rào (vẽ ở ô dưới) ----------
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
    // dải cam căn cứ + đèn cyan
    s.add(rect(0, 5, T, 3, C.orange, { op: 0.9 }));
    for (const x of [8, 50]) s.add(s.glow(x + 3, 10, 6, C.cyan, 0.5), rect(x, 9, 6, 2.5, C.cyan));
  } else if (v === 1) {
    s.add(s.glow(32, 8, 26, C.cyan, 0.3, 6), rect(8, 7, 48, 2.5, C.cyan));
    for (const x of [4, 60]) s.add(circle(x, 8, 1.6, C.steelHi));
  } else {
    // bụi cây cảnh rủ qua mép + khe gió
    for (const x of [26, 30, 34, 38]) s.add(line(x, 6, x, 11, '#2E3446', 2));
    s.add(s.glow(12, 8, 6, C.cyan, 0.45), rect(8, 6.5, 8, 3, C.cyan));
    s.add(path('M40 0 L62 0 L62 5 L57 9 L53 4 L49 10 L45 5 L41 6Z', V.bush, { sw: 1.5 }));
    s.add(line(46, 2, 54, 1, V.bushHi, 1.4));
  }
  return s;
}
for (let v = 0; v < 3; v++) put(`wall_face_${v}`, wallFace(v));

// ---------- Trạm sạc ----------
{
  // safe_pad: đế lục giác + cột thép đầu cyan giữa vòng nét đứt (bảng thiết kế "Trạm sạc")
  const s = new Svg(T);
  s.add(s.glow(32, 40, 31, C.cyan, 0.3, 22));
  s.add(ellipse(32, 42, 29, 19, 'none', { sw: 2.5, stroke: C.cyan, dash: '6 4' }));
  s.add(poly(ngon(32, 46, 18, 6, -90, 11), '#2A3350', { sw: 3 }));
  s.add(poly(ngon(32, 44, 18, 6, -90, 11), C.steel, { sw: 3 }));
  s.add(poly(ngon(32, 44, 11, 6, -90, 7), C.armor, { sw: 2 }));
  // cột
  s.add(poly([[27, 44], [28, 18], [36, 18], [37, 44]], C.steel, { sw: 2.5 }));
  s.add(poly([[32, 18], [36, 18], [37, 44], [32, 44]], '#454C5E', { sw: 0 }));
  s.add(poly([[27, 44], [28, 18], [36, 18], [37, 44]], 'none', { sw: 2.5 }));
  s.add(line(29.5, 22, 29.5, 40, C.steelL, 1.2));
  for (const y of [26, 33]) s.add(rect(29, y, 6, 2, C.cyan));
  // đỉnh cyan
  s.add(s.glow(32, 12, 12, C.cyan, 0.8));
  s.add(poly([[32, 3], [37, 12], [32, 19], [27, 12]], C.cyan, { sw: 2.5 }));
  s.add(line(31, 7, 29.5, 11, C.white, 1.4));
  put('safe_pad', s);
}

// ---------- Cổng vùng (trung tính để game tint) ----------
function exitGate(open) {
  const s = new Svg(T);
  shadow(s, 32, 60, 30, 3);
  const inner = [[16, 60], [16, 22], [22, 14], [42, 14], [48, 22], [48, 60]];
  if (open) {
    s.add(s.glow(32, 36, 34, C.white, 0.5));
    s.add(poly(inner, s.vgrad([[0, '#FFFFFF', 1], [0.55, '#E4E8F0', 1], [1, '#AEB6C6', 1]]), { sw: 0 }));
    for (const y of [28, 40, 52]) s.add(line(20, y, 44, y, '#FFFFFF', 1.5, { op: 0.8 }));
  } else {
    s.add(poly(inner, '#151926', { sw: 0 }));
    for (const y of [24, 34, 44, 54]) s.add(rect(17, y - 2, 30, 4, '#3A4152', { sw: 1.5 }));
  }
  // khung vòm thép xám trung tính
  s.add(path('M4 60 L4 22 L16 6 L48 6 L60 22 L60 60 L48 60 L48 22 L42 14 L22 14 L16 22 L16 60Z', '#6E7280', { sw: 3 }));
  s.add(polyline([[6, 58], [6, 23], [17, 8], [47, 8]], '#A3A7B3', 2));
  s.add(poly([[14, 2], [50, 2], [52, 8], [12, 8]], '#C9CCD4', { sw: 2.5 }));
  // đèn đỉnh + hai bên (trắng khi mở → nhận màu vùng; tối khi đóng)
  const lamp = open ? '#FFFFFF' : '#3A3E4A';
  if (open) s.add(s.glow(32, 5, 7, C.white, 0.8));
  s.add(circle(32, 5, 3, lamp, { sw: 2 }));
  for (const x of [7, 51]) {
    if (open) s.add(s.glow(x + 3, 34, 8, C.white, 0.7));
    s.add(rect(x, 30, 6, 9, lamp, { sw: 2 }));
  }
  // mũi tên lên
  const arrow = [[32, 22], [42, 33], [36, 33], [36, 48], [28, 48], [28, 33], [22, 33]];
  s.add(poly(arrow, open ? '#FFFFFF' : 'none', { sw: open ? 3 : 2, stroke: open ? C.ink : '#4A5060' }));
  return s;
}
put('exit_closed', exitGate(false));
put('exit_open', exitGate(true));

// ---------- Trang trí ----------
{
  // deco_0: cột đèn đường đầu cyan
  const s = new Svg(T);
  s.add(s.glow(32, 14, 22, C.cyan, 0.4));
  shadow(s, 32, 58, 10, 3);
  s.add(poly([[26, 58], [27, 52], [37, 52], [38, 58]], C.steel, { sw: 2.5 }));
  s.add(rect(30, 18, 4, 35, '#3E4656', { sw: 2.5 }));
  s.add(line(31, 22, 31, 48, C.steelL, 1));
  s.add(poly([[24, 8], [40, 8], [37, 18], [27, 18]], C.cyan, { sw: 2.5 }));
  s.add(rect(23, 5, 18, 4, C.armor, { sw: 2 }));
  s.add(line(27, 11, 28, 15, C.white, 1.4));
  put('deco_0', s);
}
{
  // deco_1: chồng thùng tiếp tế vạch cam
  const s = new Svg(T);
  shadow(s, 32, 58, 26, 4);
  const crate = (x, y, w, h) => {
    s.add(rect(x, y, w, h, C.steel, { sw: 2.5 }));
    s.add(rect(x, y, w, 4, C.steelL, { sw: 1.5 }));
    s.add(rect(x, y + h * 0.45, w, 5, C.orange, { sw: 1.5 }));
    s.add(poly(ngon(x + w / 2, y + h * 0.45 + 2.5, 4, 6, -90), C.gold, { sw: 1.5 }));
  };
  crate(8, 34, 26, 22);
  crate(32, 38, 24, 18);
  crate(18, 14, 24, 20);
  put('deco_1', s);
}
{
  // deco_2: chậu cây cảnh góc cạnh (khung thép)
  const s = new Svg(T);
  shadow(s, 32, 58, 22, 4);
  s.add(poly([[14, 44], [50, 44], [46, 58], [18, 58]], C.steel, { sw: 2.5 }));
  s.add(rect(14, 44, 36, 4, C.steelL, { sw: 1.5 }));
  s.add(rect(22, 51, 20, 2.5, C.orange));
  s.add(path('M12 42 L16 24 L28 14 L44 16 L54 30 L50 44 Z', V.bush, { sw: 2.5 }));
  s.add(path('M12 42 L50 44 L54 30 L40 36 L20 32 Z', V.bushD, { sw: 2 }));
  s.add(line(22, 24, 32, 18, V.bushHi, 2));
  s.add(s.glow(40, 26, 5, C.lime, 0.7), circle(40, 26, 1.4, C.lime), circle(24, 36, 1.2, C.lime));
  put('deco_2', s);
}
{
  // deco_3: bảng hologram (bảng tin căn cứ)
  const s = new Svg(T);
  shadow(s, 32, 58, 16, 3.5);
  s.add(poly([[22, 58], [24, 50], [40, 50], [42, 58]], C.steel, { sw: 2.5 }));
  s.add(rect(30, 36, 4, 15, '#3E4656', { sw: 2 }));
  s.add(poly(ngon(32, 36, 5, 6, -90, 3), C.armor, { sw: 1.5 }), circle(32, 36, 1.6, C.cyan));
  s.add(s.glow(32, 20, 24, C.cyan, 0.35, 16));
  s.add(poly([[12, 6], [52, 4], [52, 30], [12, 32]], C.cyan, { sw: 0, op: 0.22 }));
  s.add(poly([[12, 6], [52, 4], [52, 30], [12, 32]], 'none', { sw: 2, stroke: C.cyan }));
  for (const [y, w] of [[12, 30], [18, 22], [24, 28]]) s.add(line(17, y, 17 + w, y - 1, '#9FF3FF', 2));
  s.add(poly([[16, 34], [32, 36], [48, 32]], 'none', { sw: 1, stroke: C.cyan, op: 0.5 }));
  put('deco_3', s);
}
{
  // deco_4: thùng pin năng lượng (bình lục giác)
  const s = new Svg(T);
  shadow(s, 32, 58, 16, 4);
  s.add(poly([[20, 56], [20, 22], [24, 18], [40, 18], [44, 22], [44, 56]], C.steel, { sw: 2.5 }));
  s.add(poly([[34, 19], [40, 19], [43, 22], [43, 55], [34, 55]], '#454C5E', { sw: 0 }));
  s.add(poly([[20, 56], [20, 22], [24, 18], [40, 18], [44, 22], [44, 56]], 'none', { sw: 2.5 }));
  s.add(rect(18, 30, 28, 4, C.armor, { sw: 1.5 }), rect(18, 46, 28, 4, C.armor, { sw: 1.5 }));
  s.add(s.glow(32, 40, 10, C.lime, 0.7), rect(26, 36, 12, 8, C.lime, { sw: 1.5 }));
  s.add(rect(26, 12, 12, 6, '#3E4656', { sw: 2 }));
  s.add(line(23, 24, 23, 50, C.steelL, 1.2));
  put('deco_4', s);
}
{
  // deco_5: bồn hoa tròn có đom đóm năng lượng
  const s = new Svg(T);
  shadow(s, 32, 54, 26, 5);
  s.add(ellipse(32, 46, 26, 12, C.steel, { sw: 2.5 }));
  s.add(ellipse(32, 44, 22, 9, '#4A3F2E', { sw: 2 }));
  const R = rng(5);
  for (let i = 0; i < 7; i++) {
    const x = 14 + i * 6, y = 44 + (i % 2 ? -2 : 2);
    s.add(poly([[x - 3, y], [x, y - 10 - R() * 6], [x + 3, y]], i % 2 ? V.bush : '#3FA35A', { sw: 1.5 }));
  }
  for (const [x, y, r] of [[20, 26, 1.8], [34, 20, 2], [46, 28, 1.6], [28, 32, 1.2]]) s.add(s.glow(x, y, r * 3.2, C.lime, 0.55), circle(x, y, r, C.lime));
  s.add(rect(24, 53, 16, 2.5, C.orange));
  put('deco_5', s);
}

// ---------- Bệ Đồng Hành ----------
{
  const s = new Svg(T);
  s.add(s.glow(32, 22, 22, V.purple, 0.5));
  shadow(s, 32, 56, 30, 4);
  // bệ lục giác dài
  s.add(poly([[4, 46], [10, 38], [54, 38], [60, 46], [54, 54], [10, 54]], C.armor, { sw: 2.5 }));
  s.add(poly([[10, 38], [54, 38], [60, 46], [4, 46]], C.steel, { sw: 2 }));
  s.add(line(11, 40, 53, 40, C.steelL, 1.5));
  // 3 ô đèn: lime · vàng · tím pha lê
  [[16, C.lime], [32, C.gold], [48, V.purple]].forEach(([x, c]) => {
    s.add(s.glow(x, 49, 7, c, 0.7), rect(x - 5, 47.5, 10, 3, c, { sw: 1 }));
  });
  // cột giữa + pha lê tím nổi
  s.add(rect(29, 30, 6, 9, '#3E4656', { sw: 2 }));
  s.add(poly(ngon(32, 30, 8, 6, -90, 3), C.steel, { sw: 1.5 }));
  s.add(poly([[32, 4], [41, 16], [32, 28], [23, 16]], V.purple, { sw: 2.5 }));
  s.add(poly([[32, 4], [41, 16], [32, 28]], V.purpleD, { sw: 0 }));
  s.add(poly([[32, 4], [41, 16], [32, 28], [23, 16]], 'none', { sw: 2.5 }));
  s.add(line(27, 15, 31, 9, C.white, 1.6));
  for (const [x, y] of [[14, 22], [50, 18], [46, 30]]) s.add(circle(x, y, 1.3, V.purple));
  put('pedestal', s);
}

// ---------- Đồ trang trí sưu tầm + trạm gác vùng ----------
{
  const s = new Svg(T);
  shadow(s, 32, 60, 14, 3.5);
  drawLampNest(s);
  put('lamp_nest', s);
}
{
  const s = new Svg(T);
  shadow(s, 32, 60, 14, 3.5);
  drawMailbox(s);
  put('mailbox', s);
}
{
  const s = new Svg(T);
  shadow(s, 32, 60, 22, 3.5);
  drawLoiVe(s);
  put('loi_ve', s);
}
{
  const s = new Svg(T);
  shadow(s, 30, 59, 28, 4);
  s.add(drawOutpost(s));
  put('outpost', s);
}

// ---------- Chân tháp Đèn Trụ 3×3 ô ----------
// Vẽ 1 hình 192×192 rồi cắt 9 ô 64 (mỗi ô là 1 SVG viewBox 64, dịch hình lớn).
function towerBig(s) {
  const c = 96;
  const out = [];
  out.push(s.glow(c, c, 96, C.cyan, 0.3));
  // bệ tròn vát (đa giác 16 cạnh) + bậc
  out.push(poly(ngon(c, c + 6, 86, 16, -90 + 11.25, 80), '#252B44', { sw: 3 }));
  out.push(poly(ngon(c, c, 86, 16, -90 + 11.25, 80), '#4A5577', { sw: 3 }));
  out.push(poly(ngon(c, c, 78, 16, -90 + 11.25, 72), '#3B4560', { sw: 2 }));
  // vạch tia tấm thép
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    out.push(line(c + Math.cos(a) * 40, c + Math.sin(a) * 37, c + Math.cos(a) * 76, c + Math.sin(a) * 70, '#2C3349', 2));
  }
  // vòng cyan nét đứt (ranh giới tháp)
  out.push(ellipse(c, c, 66, 61, 'none', { sw: 3, stroke: C.cyan, dash: '10 7' }));
  // vòng cam căn cứ
  out.push(ellipse(c, c, 82, 76, 'none', { sw: 2.5, stroke: C.orange, op: 0.85, dash: '28 10' }));
  // đế lục giác
  out.push(poly(ngon(c, c + 6, 40, 6, -90, 34), '#252B44', { sw: 3 }));
  out.push(poly(ngon(c, c, 40, 6, -90, 34), C.steel, { sw: 3 }));
  out.push(poly(ngon(c, c, 30, 6, -90, 26), C.armor, { sw: 2.5 }));
  out.push(polyline(ngon(c, c, 40, 6, -90, 34).slice(3).concat([ngon(c, c, 40, 6, -90, 34)[0]]), C.steelHi, 2));
  // ổ cắm tháp (lõi năng lượng)
  out.push(s.glow(c, c, 26, C.cyan, 0.8));
  out.push(poly(ngon(c, c, 18, 6, -90, 15), '#1A1F36', { sw: 2.5 }));
  out.push(poly(ngon(c, c, 11, 6, -90, 9), C.cyan, { sw: 2 }));
  out.push(poly(ngon(c, c, 5, 6, -90, 4), C.white, { sw: 0 }));
  // 5 đèn đoạn (thanh tiến trình nhỏ ở chân) + đèn cam phía nam
  for (let i = 0; i < 5; i++) {
    const a = ((-90 + i * 72) * Math.PI) / 180;
    const x = c + Math.cos(a) * 52, y = c + Math.sin(a) * 48;
    out.push(poly(ngon(x, y, 6, 6, -90), C.armor, { sw: 2 }), poly(ngon(x, y, 3, 6, -90), C.cyan, { sw: 0 }));
  }
  out.push(rect(c - 12, c + 38, 24, 4, C.orange, { sw: 1.5 }));
  // bu lông viền
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    out.push(circle(c + Math.cos(a) * 82, c + Math.sin(a) * 76, 1.6, V.rivet));
  }
  return out.join('');
}
// Sàn thép 3×3 dưới bệ (cùng lưới khe với floor_0)
function plateGrid() {
  const out = [rect(0, 0, 192, 192, V.plate)];
  for (let k = 0; k <= 3; k++) {
    const p = k * 64;
    out.push(line(0, p - 0.75, 192, p - 0.75, V.seam, 1.5), line(0, p + 0.75, 192, p + 0.75, V.seamD, 1.5));
    out.push(line(p - 0.75, 0, p - 0.75, 192, V.seam, 1.5), line(p + 0.75, 0, p + 0.75, 192, V.seamD, 1.5));
    if (k < 3) out.push(line(0, p + 32, 192, p + 32, V.seam, 2.5), line(0, p + 33.5, 192, p + 33.5, V.seamD, 1));
  }
  return out.join('');
}
for (let i = 0; i < 9; i++) {
  const s = new Svg(T);
  const col = i % 3, row = Math.floor(i / 3);
  s.add(g(`translate(${-col * 64} ${-row * 64})`, plateGrid(), towerBig(s)));
  put(`tower_${i}`, s);
}

// ---------- Ghi ----------
cleanDir(OUT);
for (const [name, svg] of Object.entries(files)) writeArt(`${OUT}/${name}.svg`, svg);
writeArt(`spec/${ATLAS}.json`, JSON.stringify({ atlas: ATLAS, bundle: 'core' }, null, 2) + '\n');
console.log(`${ATLAS}: ${Object.keys(files).length} ô`);
