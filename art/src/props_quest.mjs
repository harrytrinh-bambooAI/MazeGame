// Đồ vật nhiệm vụ (dùng chung mọi vùng — bundle core, US-M4X-36) → art/tiles/props_quest/*.svg + art/spec/props_quest.json
// Ô 64×64 nền trong suốt, đặt chồng lên ô nền (cùng quy ước vật tương tác của tiles_forest).
//   cage_closed / cage_open — lồng năng lượng nhốt cư dân; song tím/đỏ = Bóng Tối khóa; mở = song tan thành đom đóm
//   clue                  — mảnh bản đồ hologram cam trên bệ nhỏ
//   supply_crate          — thùng vật tư kim loại, đèn lime, đai ốc (xe hộ tống + vật tư khi vùng chưa có thùng riêng)
//   supply_crate_<vùng>, pickup_*, stop_flag — vật nhặt riêng từng loại: art/src/props_pickups.mjs (K-251227-192)
//   coop_*, role_*         — vật nhiệm vụ đội và huy hiệu 4 vai: art/src/props_coop.mjs (K-260101-263)
//   treasure_chest_closed / _open — rương kho báu lớn, viền vàng #FFD23F (khác rương thép thường)
// Chạy: node art/src/props_quest.mjs
import { Svg, C, poly, path, line, polyline, circle, ellipse, rect, g, ngon, star, bolt, writeArt, cleanDir } from './lib.mjs';
import { addPickups } from './props_pickups.mjs';
import { addCoop, COOP_SIZES } from './props_coop.mjs';

const ATLAS = 'props_quest';
const OUT = `tiles/${ATLAS}`;
const T = 64;
const files = {};
const put = (name, svg) => (files[name] = String(svg));
const shadow = (s, cx, cy, rx, ry = rx * 0.25) => s.add(ellipse(cx, cy, rx, ry, '#000', { op: 0.3 }));
const firefly = (s, x, y, r = 1.6) => s.add(s.glow(x, y, r * 3.4, C.lime, 0.6), circle(x, y, r, C.lime));

// ---------- Lồng cư dân ----------
function resident(s) {
  // cư dân đội mũ trùm (theo bảng map-1: áo tím nhạt, mũ trùm), thu mình chờ cứu
  s.add(path('M24 52 L26 38 L38 38 L40 52 Z', '#7A6A9E', { sw: 2 }));
  s.add(path('M22 32 L25 21 L32 17 L39 21 L42 32 L37 39 L27 39 Z', '#9C8CC4', { sw: 2 }));
  s.add(path('M27 27 L37 27 L35.5 35 L28.5 35 Z', '#F1C6A0', { sw: 1.5 }));
  s.add(line(29, 30.5, 31, 30.5, C.ink, 1.5), line(33, 30.5, 35, 30.5, C.ink, 1.5));
  s.add(line(28, 44, 36, 44, '#5E4F86', 1.5));
}
function cageFrame(s, closed) {
  // đế thép
  s.add(poly([[8, 50], [56, 50], [58, 57], [6, 57]], C.steel, { sw: 2.5 }));
  s.add(line(9, 52, 55, 52, C.steelL, 1.5));
  s.add(rect(14, 53, 6, 2.2, closed ? C.toxic : C.lime), rect(44, 53, 6, 2.2, closed ? C.toxic : C.lime));
  // trụ góc
  for (const x of [10, 54]) s.add(rect(x - 3, 10, 6, 41, C.steelL, { sw: 2.5 }), line(x - 1, 12, x - 1, 48, C.steelHi, 1.2));
  // nắp
  s.add(poly([[6, 6], [58, 6], [56, 13], [8, 13]], C.steel, { sw: 2.5 }));
  s.add(line(9, 8, 55, 8, C.steelL, 1.5));
  s.add(poly(ngon(32, 9.5, 3.4, 6), closed ? C.eye : C.cyan, { sw: 1.4 }));
}
{
  const s = new Svg(T);
  shadow(s, 32, 57, 28, 4);
  s.add(s.glow(32, 32, 30, C.toxic, 0.45));
  s.add(rect(13, 13, 38, 37, '#1A1030', { op: 0.4 }));
  cageFrame(s, true);
  resident(s);
  // song năng lượng Bóng Tối: tím ngoài, lõi đỏ cam
  for (const x of [17, 24.5, 39.5, 47]) {
    s.add(line(x, 13, x, 50, C.toxic, 4.2), line(x, 13, x, 50, C.eye, 1.4));
  }
  // song ngang mảnh (để thấy rõ cư dân ở giữa)
  s.add(line(13, 18, 51, 18, C.toxic, 2.4, { op: 0.9 }), line(13, 42, 51, 42, C.toxic, 2.4, { op: 0.9 }));
  // vết nứt bóng tối trên song
  s.add(polyline(bolt(17, 22, 24.5, 32, 3, 2, 2), '#D9A6FF', 1.2), polyline(bolt(39.5, 30, 47, 40, 3, 2, 5), '#D9A6FF', 1.2));
  // ổ khóa Bóng Tối
  s.add(s.glow(32, 52, 10, C.eye, 0.6));
  s.add(poly(ngon(32, 52, 6.5, 6), C.shadowPurple, { sw: 2.5 }), poly(ngon(32, 52, 3.3, 6), C.eye, { sw: 0 }), circle(32, 52, 1.2, '#FFD0B8'));
  s.add(polyline([[24, 54], [21, 55], [18, 54.5]], C.toxic, 1.6), polyline([[40, 54], [43, 55], [46, 54.5]], C.toxic, 1.6));
  put('cage_closed', s);
}
{
  const s = new Svg(T);
  shadow(s, 32, 57, 28, 4);
  s.add(s.glow(32, 30, 28, C.lime, 0.3));
  cageFrame(s, false);
  // song tan: mẩu song gãy còn dính nắp/đế, mờ dần
  for (const x of [18, 25, 32, 39, 46]) s.add(line(x, 13, x, 17, C.steelL, 2.5), line(x, 46, x, 50, C.steelL, 2.5));
  // đom đóm bay lên từ chỗ song cũ
  const flies = [[18, 40, 1.4], [25, 30, 1.8], [32, 42, 1.4], [39, 26, 1.8], [46, 36, 1.4], [21, 22, 1.2], [36, 18, 1.3], [44, 20, 1.1], [29, 24, 1.1], [30, 48, 1]];
  for (const [x, y, r] of flies) firefly(s, x, y, r);
  s.add(path('M32 31 L33.3 34 L36.5 35 L33.3 36 L32 39 L30.7 36 L27.5 35 L30.7 34Z', C.white, { sw: 0 }));
  put('cage_open', s);
}

// ---------- Manh mối: mảnh bản đồ hologram ----------
{
  const s = new Svg(T);
  shadow(s, 32, 57, 16, 3.5);
  // chùm chiếu
  s.add(poly([[27, 46], [10, 12], [54, 12], [37, 46]], C.orange, { sw: 0, op: 0.16 }));
  s.add(s.glow(32, 24, 22, C.orange, 0.45, 16));
  // mảnh bản đồ rách mép
  const frag = [[14, 12], [30, 9], [34, 13], [50, 10], [48, 22], [52, 28], [46, 36], [30, 34], [26, 38], [16, 34], [18, 24]];
  s.add(poly(frag, C.orange, { sw: 0, op: 0.28 }));
  s.add(poly(frag, 'none', { sw: 2, stroke: C.orange }));
  s.add(polyline([[19, 30], [24, 24], [31, 26], [36, 18], [43, 19]], '#FFD0A0', 1.8, { dash: '2.5 2' }));
  s.add(line(42, 16, 47, 21, C.white, 2.2), line(47, 16, 42, 21, C.white, 2.2));
  s.add(line(18, 15, 28, 14, C.orange, 1.2, { op: 0.8 }), line(36, 31, 44, 31, C.orange, 1.2, { op: 0.8 }));
  // bệ
  s.add(poly([[22, 57], [42, 57], [39, 47], [25, 47]], C.steel, { sw: 2.5 }));
  s.add(line(25.5, 49, 38.5, 49, C.steelL, 1.5));
  s.add(rect(27, 43, 10, 5, C.armor, { sw: 2 }), rect(29, 44, 6, 2.4, C.orange));
  put('clue', s);
}

// ---------- Thùng vật tư ----------
{
  const s = new Svg(T);
  shadow(s, 32, 57, 26, 4);
  // mặt trên
  s.add(poly([[10, 20], [22, 12], [54, 12], [54, 20]], C.steelL, { sw: 0 }));
  s.add(poly([[10, 20], [18, 13], [54, 13], [54, 20]], C.steelL, { sw: 2.5 }));
  s.add(line(20, 15.5, 52, 15.5, C.steelHi, 1.5));
  // mặt trước
  const front = [[10, 20], [54, 20], [54, 56], [10, 56]];
  s.add(poly(front, C.steel, { sw: 0 }));
  s.add(rect(10, 46, 44, 10, '#454C5E'));
  // nẹp chéo
  s.add(line(14, 24, 50, 52, '#3E4559', 4), line(50, 24, 14, 52, '#3E4559', 4));
  s.add(poly(front, 'none', { sw: 3 }));
  // khung viền + đinh tán
  s.add(rect(10, 20, 44, 4, C.steelL, { sw: 2 }), rect(10, 52, 44, 4, '#3E4559', { sw: 2 }));
  for (const [x, y] of [[13, 27], [51, 27], [13, 49], [51, 49]]) s.add(circle(x, y, 1.3, C.steelHi));
  // đèn lime + biểu tượng vật tư (đai ốc lục giác — K-251227-192 bỏ chữ thập vì trẻ đọc thành "hồi máu")
  s.add(s.glow(32, 36, 14, C.lime, 0.55));
  s.add(rect(24, 29, 16, 15, C.armor, { sw: 2.2 }));
  s.add(poly(ngon(32, 36.5, 6.2, 6, 0), C.lime, { sw: 1.4 }), circle(32, 36.5, 2.4, C.armor));
  s.add(rect(18, 21, 8, 2, C.lime), rect(38, 21, 8, 2, C.lime));
  put('supply_crate', s);
}

// ---------- Rương kho báu (lớn, viền vàng) ----------
const GOLD = C.gold;
const GOLD_D = '#C9921A';
const BODY = '#2B2F5A';
const BODY_D = '#1E2145';
function treasure(open) {
  const s = new Svg(T);
  shadow(s, 32, 59, 30, 4);
  if (open) {
    s.add(s.glow(32, 22, 32, GOLD, 0.6));
    // tia sáng
    for (const [x2, y2] of [[10, 0], [32, -4], [54, 0], [2, 14], [62, 14]]) s.add(line(32, 26, x2, y2, GOLD, 3, { op: 0.35 }));
    // nắp bật ra sau
    s.add(poly([[6, 4], [58, 4], [60, 18], [4, 18]], BODY_D, { sw: 3 }));
    s.add(poly([[8, 6], [56, 6], [57, 9], [7, 9]], GOLD, { sw: 0 }));
    s.add(rect(4, 15, 56, 3, GOLD, { sw: 1.5 }));
    // lòng rương: vàng + đá quý
    s.add(poly([[4, 18], [60, 18], [60, 28], [4, 28]], '#3A2A10', { sw: 3 }));
    s.add(path('M7 27 Q14 18 22 23 Q30 15 38 22 Q46 17 57 27Z', GOLD, { sw: 2 }));
    for (const [x, y] of [[16, 24], [27, 21], [44, 22], [50, 25]]) s.add(circle(x, y, 2.4, '#FFE58A', { sw: 1.2 }));
    s.add(poly(ngon(33, 21, 3.4, 6), C.cyan, { sw: 1.4 }), poly([[41, 18], [44, 21], [41, 24], [38, 21]], '#B266FF', { sw: 1.4 }));
    s.add(path('M24 10 L25.5 13.5 L29 15 L25.5 16.5 L24 20 L22.5 16.5 L19 15 L22.5 13.5Z', C.white, { sw: 0 }));
  } else {
    s.add(s.glow(32, 34, 30, GOLD, 0.28));
    // nắp vòm vát
    const lid = [[4, 28], [6, 16], [14, 9], [50, 9], [58, 16], [60, 28]];
    s.add(poly(lid, BODY, { sw: 0 }));
    s.add(poly([[4, 28], [5, 22], [59, 22], [60, 28]], BODY_D, { sw: 0 }));
    s.add(poly(lid, 'none', { sw: 3 }));
    s.add(line(15, 11.5, 49, 11.5, '#5A5F9A', 1.6));
    // đai vàng trên nắp
    for (const x of [16, 48]) s.add(poly([[x - 3.5, 9.5], [x + 3.5, 9.5], [x + 4, 28], [x - 4, 28]], GOLD, { sw: 2 }));
    s.add(rect(4, 26, 56, 4, GOLD, { sw: 2 }));
  }
  // thân
  const body = [[4, 29], [60, 29], [58, 58], [6, 58]];
  s.add(poly(body, BODY, { sw: 0 }));
  s.add(poly([[5, 49], [59, 49], [58, 58], [6, 58]], BODY_D, { sw: 0 }));
  s.add(poly(body, 'none', { sw: 3 }));
  // viền vàng + góc ốp
  s.add(rect(5, 29, 54, 3.5, GOLD, { sw: 1.8 }), rect(6, 54, 52, 3.5, GOLD_D, { sw: 1.8 }));
  for (const x of [16, 48]) s.add(poly([[x - 4, 29], [x + 4, 29], [x + 3.5, 58], [x - 3.5, 58]], GOLD, { sw: 2 }));
  for (const [x, y, d] of [[6, 31, 1], [58, 31, -1], [7, 56, 1], [57, 56, -1]]) s.add(poly([[x, y], [x + 7 * d, y], [x, y + (y < 40 ? 7 : -7)]], GOLD_D, { sw: 1.6 }));
  // ổ khóa huy hiệu
  const ly = open ? 40 : 36;
  if (!open) s.add(s.glow(32, ly, 12, C.orange, 0.6));
  s.add(poly(ngon(32, ly, 9, 6), GOLD, { sw: 2.5 }));
  s.add(poly(ngon(32, ly, 5, 6), open ? '#7A5A1A' : C.orange, { sw: 1.6 }));
  if (!open) s.add(poly(star(32, ly, 3.4, 1.4, 4, 0), C.white, { sw: 0 }));
  return s;
}
put('treasure_chest_closed', treasure(false));
put('treasure_chest_open', treasure(true));

addPickups(put);
addCoop(put, Svg);

cleanDir(OUT);
for (const [name, svg] of Object.entries(files)) writeArt(`${OUT}/${name}.svg`, svg);
writeArt(`spec/${ATLAS}.json`, JSON.stringify({ atlas: ATLAS, bundle: 'core', sizes: COOP_SIZES }, null, 2) + '\n');
console.log(`${ATLAS}: ${Object.keys(files).length} ô`);
