// Vật nhặt trên map — hình riêng từng loại (Heather K-251227-192). Trước đây mọi bước "nhặt" (chìa cửa phụ, bản vẽ, bản ghi,
// lá thư, ngọc năng lượng, bộ phận…) và nhiệm vụ "Thu hồi vật tư" đều dùng chung `supply_crate` có chữ thập lime → trẻ đọc
// nhầm là "hộp cứu thương / hồi máu". Ô 64×64 nền trong suốt, cùng quy ước props_quest (mực #14122B, bóng elip, quầng sáng).
// Chọn khung theo câu mục tiêu của bước ở lớp hình: src/game/view/pickupLook.ts (sim không đổi).
//   supply_crate_<vùng> ×5 — thùng vật tư theo chủ đề vùng (gỗ lá · pha lê · thùng phuy đầm · đồng bánh răng · vàng nhật nguyệt)
//   pickup_key        — chìa đồng cổ (cửa phụ) — khác chìa vùng (cán + lưỡi màu vùng)
//   pickup_sign       — mảnh bảng gỗ chỉ đường, mũi tên trắng, mép gãy
//   pickup_blueprint  — cuộn bản vẽ xanh mở hé (sơ đồ / bản vẽ / bản thiết kế / bản rèn)
//   pickup_record     — đĩa ghi hologram cyan (bản ghi / bản đo)
//   pickup_part       — bánh răng + bu-lông (bộ phận, chi tiết sửa chữa)
//   pickup_wheel      — bánh xe gỗ niềng sắt
//   pickup_material   — bó ván gỗ buộc dây + đinh (vật liệu sửa cổng)
//   pickup_letter     — phong thư trắng dấu sáp đỏ
//   pickup_parcel     — kiện hàng giấy nâu buộc dây, thẻ đánh dấu cam
//   pickup_gem        — ngọc năng lượng tím-cyan có tia sét (hình thoi — khác bình mana)
//   stop_flag         — cờ ga dừng của xe hộ tống (trước mượn dấu "!" nhiệm vụ)
import { Svg, C, poly, path, line, polyline, circle, ellipse, rect, g, ngon, star, bolt } from './lib.mjs';
import { gearPts, mechLeaf } from './collectibles.mjs';

const T = 64;
const HD = { hd: true };
const shadow = (s, cx, cy, rx, ry = rx * 0.25) => s.add(ellipse(cx, cy, rx, ry, '#000', { op: 0.3 }));
const spark = (s, x, y, r, col = C.white) => s.add(poly(star(x, y, r, r * 0.35, 4), col, { sw: 0 }));

// ---------- Thùng vật tư theo vùng ----------
/** Thân thùng hộp: mặt trên + mặt trước, trả về để vẽ huy hiệu ở giữa (32, 37). */
function crateBox(s, top, front, band, edge = C.ink) {
  shadow(s, 32, 57, 26, 4);
  s.add(poly([[10, 21], [18, 13], [54, 13], [54, 21]], top, { sw: 2.5, stroke: edge }));
  const f = [[10, 21], [54, 21], [54, 56], [10, 56]];
  s.add(poly(f, front, { sw: 0 }));
  s.add(rect(10, 47, 44, 9, band, { op: 0.9 }));
  s.add(poly(f, 'none', { sw: 3, stroke: edge }));
  s.add(rect(10, 21, 44, 4, top, { sw: 2, stroke: edge }), rect(10, 52, 44, 4, band, { sw: 2, stroke: edge }));
}
function crateForest() {
  const s = new Svg(T, HD);
  crateBox(s, '#B07A52', C.wood, '#4E3328');
  for (const y of [32, 40]) s.add(line(12, y, 52, y, '#4E3328', 1.6));
  s.add(line(14, 25, 50, 51, '#5A3C2E', 3.4));
  s.add(path('M10 30 Q32 26 54 30', 'none', { sw: 2.2, stroke: '#D9B77A' })); // dây thừng
  s.add(s.glow(32, 37, 14, C.lime, 0.5));
  s.add(mechLeaf(24, 44, 18, 7, -55, C.lime, C.leafD, 2.2));
  s.add(mechLeaf(32, 44, 14, 6, -20, '#5FC21E', C.leafD, 2));
  return s;
}
function crateMine() {
  const s = new Svg(T, HD);
  crateBox(s, '#7A6A9E', '#3B3566', '#2A2548');
  // pha lê nhô khỏi nắp
  s.add(s.glow(32, 14, 20, C.cyan, 0.55, 12));
  s.add(poly([[20, 16], [24, 3], [28, 16]], '#9FE8FF', { sw: 2.2 }), poly([[28, 16], [33, 0], [38, 16]], C.cyan, { sw: 2.2 }), poly([[38, 16], [43, 6], [47, 16]], '#9FE8FF', { sw: 2.2 }));
  s.add(line(33, 3, 33, 14, C.white, 1.4, { op: 0.8 }));
  s.add(rect(22, 29, 20, 15, C.armor, { sw: 2.2 }));
  s.add(poly([[32, 31], [38, 36.5], [32, 42], [26, 36.5]], C.cyan, { sw: 1.6 }));
  spark(s, 47, 27, 3.5);
  return s;
}
function crateSwamp() {
  const s = new Svg(T, HD);
  shadow(s, 32, 58, 22, 4);
  // thùng phuy gỗ đai xanh ngọc
  s.add(path('M14 14 Q10 35 14 56 L50 56 Q54 35 50 14 Z', '#7A5A44', { sw: 3 }));
  s.add(ellipse(32, 14, 18, 4.5, '#A07A5E', { sw: 2.5 }));
  for (const x of [22, 32, 42]) s.add(line(x, 18, x, 55, '#5A4232', 1.4));
  for (const y of [22, 48]) s.add(path(`M12.6 ${y} Q32 ${y + 4} 51.4 ${y}`, 'none', { sw: 4, stroke: '#3FB8A8' }), path(`M12.6 ${y} Q32 ${y + 4} 51.4 ${y}`, 'none', { sw: 1.2, stroke: '#BFF7EE' }));
  // huy hiệu sen sương
  s.add(s.glow(32, 36, 13, '#BFF7EE', 0.55));
  s.add(circle(32, 36, 7.5, C.armor, { sw: 2 }));
  for (const a of [-60, -90, -120]) s.add(g(`rotate(${a + 90} 32 38)`, path('M32 38 Q28 32 32 28 Q36 32 32 38 Z', '#BFF7EE', { sw: 1.2 })));
  return s;
}
function crateGear() {
  const s = new Svg(T, HD);
  crateBox(s, '#E8B070', '#B87333', '#7A4A22');
  for (const [x, y] of [[14, 28], [50, 28], [14, 48], [50, 48]]) s.add(circle(x, y, 1.6, '#FFE0B0', { sw: 0.8 }));
  s.add(s.glow(32, 37, 14, C.orange, 0.5));
  s.add(poly(gearPts(32, 37, 10, 8, 0.24), '#FFD08A', { sw: 2.2 }));
  s.add(circle(32, 37, 3.6, C.armor, { sw: 1.6 }));
  return s;
}
function crateCastle() {
  const s = new Svg(T, HD);
  crateBox(s, '#3A3F7A', '#2B2F5A', '#1E2145');
  s.add(rect(10, 21, 44, 4, C.gold, { sw: 2 }), rect(10, 52, 44, 4, C.gold, { sw: 2 }));
  s.add(line(17, 25, 17, 52, C.gold, 2.4), line(47, 25, 47, 52, C.gold, 2.4));
  s.add(s.glow(32, 37, 14, C.gold, 0.5));
  // mặt trời + trăng lưỡi liềm
  s.add(poly(star(29, 37, 9, 6, 8), C.gold, { sw: 1.6 }));
  s.add(path('M35 30 A8 8 0 1 0 35 44 A6 6 0 1 1 35 30 Z', '#C9C4FF', { sw: 1.6 }));
  return s;
}

// ---------- Vật nhặt của bước nhiệm vụ ----------
function keyBrass() {
  const s = new Svg(T, HD);
  shadow(s, 32, 57, 14, 3);
  s.add(s.glow(30, 30, 22, C.gold, 0.5));
  // vòng cầm chạm hoa + ngọc giữa
  s.add(circle(22, 22, 12, '#E0A43A', { sw: 2.6 }));
  s.add(circle(22, 22, 5.5, C.armor, { sw: 2 }), circle(22, 22, 2.6, C.cyan));
  for (const a of [0, 90, 180, 270]) { const r = (a * Math.PI) / 180; s.add(circle(22 + Math.cos(r) * 12, 22 + Math.sin(r) * 12, 2.6, C.gold, { sw: 1.4 })); }
  // thân + răng chìa
  s.add(poly([[30, 28], [34, 26], [52, 46], [48, 50]], '#E0A43A', { sw: 2.4 }));
  s.add(poly([[44, 44], [50, 38], [53, 41], [48, 46]], '#E0A43A', { sw: 2 }), poly([[39, 40], [44, 35], [46.5, 37.5], [42, 42]], '#E0A43A', { sw: 2 }));
  s.add(line(33, 28.5, 49.5, 46.5, '#FFE9A8', 1.3));
  spark(s, 50, 16, 4);
  return s;
}
function signPiece() {
  const s = new Svg(T, HD);
  shadow(s, 32, 57, 20, 3.5);
  // tấm gỗ mép phải gãy răng cưa
  s.add(poly([[6, 18], [44, 16], [48, 22], [44, 28], [50, 33], [45, 40], [6, 42]], '#B07A52', { sw: 2.6 }));
  for (const y of [26, 34]) s.add(line(8, y, 42, y - 0.6, '#7A5238', 1.4));
  s.add(poly([[12, 29], [26, 29], [26, 23], [38, 30], [26, 37], [26, 31.5], [12, 31.5]], C.white, { sw: 1.8 }));
  // cọc gỗ gãy
  s.add(poly([[16, 42], [22, 42], [21, 55], [17, 55]], C.wood, { sw: 2.2 }));
  spark(s, 52, 14, 3.5, C.gold);
  return s;
}
function blueprint() {
  const s = new Svg(T, HD);
  shadow(s, 32, 57, 22, 3.5);
  s.add(s.glow(32, 32, 24, C.cyan, 0.4));
  // tờ giấy mở hé giữa 2 cuộn
  s.add(poly([[14, 16], [50, 16], [50, 46], [14, 46]], '#2F6FD0', { sw: 2.4 }));
  for (let x = 18; x < 50; x += 6) s.add(line(x, 18, x, 44, '#7FB2FF', 0.8, { op: 0.6 }));
  for (let y = 20; y < 46; y += 6) s.add(line(16, y, 48, y, '#7FB2FF', 0.8, { op: 0.6 }));
  // bản vẽ: bánh răng + thước
  s.add(circle(26, 31, 7, 'none', { sw: 1.8, stroke: C.white }), circle(26, 31, 2.2, C.white));
  s.add(polyline([[35, 24], [45, 24], [45, 38], [35, 38], [35, 24]], C.white, 1.6), line(35, 31, 45, 31, C.white, 1.2, { dash: '2 1.5' }));
  // 2 cuộn hai đầu
  for (const x of [12, 52]) s.add(rect(x - 4, 13, 8, 36, '#5A8FE0', { sw: 2.2 }), line(x - 1.5, 15, x - 1.5, 47, '#BFD8FF', 1.2), ellipse(x, 13, 4, 1.8, '#BFD8FF', { sw: 1.6 }));
  return s;
}
function recordDisc() {
  const s = new Svg(T, HD);
  shadow(s, 32, 57, 18, 3.5);
  // bệ chiếu nhỏ
  s.add(poly([[22, 57], [42, 57], [39, 50], [25, 50]], C.steel, { sw: 2.2 }));
  s.add(s.glow(32, 28, 22, C.cyan, 0.55));
  // đĩa ghi nghiêng
  s.add(ellipse(32, 28, 19, 17, '#1D3A66', { sw: 2.6 }));
  s.add(ellipse(32, 28, 14, 12.5, 'none', { sw: 1.4, stroke: C.cyan }), ellipse(32, 28, 9.5, 8.5, 'none', { sw: 1.2, stroke: '#9FE8FF' }));
  s.add(circle(32, 28, 4.2, C.cyan, { sw: 1.6 }), circle(32, 28, 1.5, C.ink));
  // sóng dữ liệu
  s.add(polyline([[17, 47], [21, 43], [25, 47], [29, 41], [33, 47], [37, 42], [41, 47], [45, 44], [48, 47]], C.cyan, 1.8));
  s.add(path('M19 20 Q24 14 31 13', 'none', { sw: 2, stroke: C.white, op: 0.7 }));
  return s;
}
function part() {
  const s = new Svg(T, HD);
  shadow(s, 32, 57, 20, 3.5);
  s.add(s.glow(30, 30, 22, C.orange, 0.4));
  s.add(poly(gearPts(26, 30, 15, 9, 0.24), C.steelL, { sw: 2.4 }));
  s.add(circle(26, 30, 6, C.armor, { sw: 2 }), circle(26, 30, 2.4, C.orange));
  // bu-lông chéo
  s.add(g('rotate(-40 44 40)', rect(38, 37, 18, 6, '#C98A3A', { sw: 2 }), poly(ngon(36, 40, 6, 6, 0), '#E8B070', { sw: 2 }), line(42, 37.5, 42, 42.5, '#7A4A22', 1.2), line(46, 37.5, 46, 42.5, '#7A4A22', 1.2), line(50, 37.5, 50, 42.5, '#7A4A22', 1.2)));
  spark(s, 50, 16, 3.5);
  return s;
}
function wheel() {
  const s = new Svg(T, HD);
  shadow(s, 32, 58, 20, 3.5);
  s.add(circle(32, 32, 23, '#5B6478', { sw: 2.6 }));
  s.add(circle(32, 32, 19, '#8C5A3C', { sw: 2.2 }), circle(32, 32, 15, 'none', { sw: 0 }));
  s.add(circle(32, 32, 15.5, '#3A2A22', { sw: 0, op: 0.35 }));
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; s.add(line(32 + Math.cos(a) * 5, 32 + Math.sin(a) * 5, 32 + Math.cos(a) * 17.5, 32 + Math.sin(a) * 17.5, '#C08A5E', 3.2)); }
  s.add(circle(32, 32, 6, '#B07A52', { sw: 2 }), circle(32, 32, 2.4, C.steelHi));
  for (let k = 0; k < 8; k++) { const a = (k / 8 + 1 / 16) * Math.PI * 2; s.add(circle(32 + Math.cos(a) * 21, 32 + Math.sin(a) * 21, 1.2, C.steelHi)); }
  return s;
}
function material() {
  const s = new Svg(T, HD);
  shadow(s, 32, 57, 24, 3.5);
  // 3 tấm ván xếp chéo
  for (const [y, c] of [[40, '#8C5A3C'], [32, '#B07A52'], [24, '#C99566']]) s.add(g(`rotate(-12 32 ${y})`, rect(8, y - 4, 48, 8, c, { sw: 2.2 }), line(11, y, 53, y, '#6B4A3A', 1, { op: 0.6 })));
  // dây buộc
  for (const x of [20, 42]) s.add(g('rotate(-12 32 32)', rect(x - 2.2, 18, 4.4, 28, '#D9B77A', { sw: 1.6 })));
  // đinh
  for (const [x, y] of [[46, 50], [51, 47]]) s.add(line(x, y, x - 3, y - 9, C.steelHi, 2.2), rect(x - 5.5, y - 11, 5, 2.2, C.steelL, { sw: 1 }));
  return s;
}
function letter() {
  const s = new Svg(T, HD);
  shadow(s, 32, 57, 20, 3.5);
  s.add(s.glow(32, 32, 22, C.gold, 0.35));
  s.add(g('rotate(-8 32 34)',
    rect(10, 20, 44, 28, '#F4EEDC', { sw: 2.6 }),
    polyline([[10, 20], [32, 36], [54, 20]], C.ink, 2.2),
    polyline([[10, 48], [26, 32]], '#C9BFA6', 1.4), polyline([[54, 48], [38, 32]], '#C9BFA6', 1.4),
    circle(32, 36, 6, '#D8323C', { sw: 2 }),
    poly(star(32, 36, 3.4, 1.6, 5), '#FF9AA0', { sw: 0 }),
  ));
  spark(s, 52, 14, 3.5, C.gold);
  return s;
}
function parcel() {
  const s = new Svg(T, HD);
  shadow(s, 32, 57, 22, 3.5);
  s.add(poly([[10, 24], [20, 16], [54, 16], [44, 24]], '#D2A36E', { sw: 2.4 }));
  s.add(poly([[44, 24], [54, 16], [54, 46], [44, 55]], '#9C6E44', { sw: 2.4 }));
  s.add(rect(10, 24, 34, 31, '#C08A5A', { sw: 2.6 }));
  // dây chữ thập buộc gói (mảnh, màu dây gai — không phải chữ thập y tế)
  s.add(line(27, 24, 27, 55, '#5A3C2E', 2.6), line(10, 39, 44, 39, '#5A3C2E', 2.6), line(27, 24, 37, 16, '#5A3C2E', 2.2));
  s.add(path('M27 24 Q21 18 24 15 Q28 15 27 24 Q31 17 35 18 Q35 22 27 24', '#7A5238', { sw: 1.6 }));
  // thẻ đánh dấu cam
  s.add(line(44, 30, 50, 34, C.ink, 1.4));
  s.add(poly([[48, 32], [58, 34], [56, 46], [46, 44]], C.orange, { sw: 2 }));
  s.add(circle(49.6, 34.6, 1.3, C.ink), line(51, 38, 55, 39, C.white, 1.6), line(50.5, 41, 54, 41.7, C.white, 1.6));
  return s;
}
function gem() {
  const s = new Svg(T, HD);
  shadow(s, 32, 58, 14, 3);
  s.add(s.glow(32, 30, 26, '#B44CFF', 0.55));
  const outer = [[32, 4], [50, 22], [32, 54], [14, 22]];
  s.add(poly(outer, '#7A3CE0', { sw: 2.6 }));
  s.add(poly([[14, 22], [50, 22], [32, 54]], '#5A22B8', { sw: 0, op: 0.75 }));
  s.add(poly([[22, 22], [32, 4], [42, 22], [32, 54]], '#9C6CFF', { sw: 0, op: 0.6 }));
  s.add(line(14, 22, 50, 22, C.ink, 1.8), poly(outer, 'none', { sw: 2.6 }));
  // tia sét năng lượng cyan
  s.add(poly([[34, 12], [26, 30], [32, 30], [29, 46], [39, 25], [33, 25], [37, 12]], C.cyan, { sw: 1.6 }));
  spark(s, 48, 10, 4);
  spark(s, 13, 40, 2.6, '#E0C8FF');
  return s;
}
function stopFlag() {
  const s = new Svg(T, HD);
  shadow(s, 26, 57, 14, 3);
  s.add(ellipse(24, 55, 10, 3, C.steel, { sw: 2 }));
  s.add(rect(22, 8, 4, 47, C.steelL, { sw: 2 }));
  s.add(s.glow(38, 20, 16, C.lime, 0.45));
  s.add(path('M26 10 Q38 6 50 12 Q44 18 50 26 Q38 22 26 26 Z', C.lime, { sw: 2.4 }));
  s.add(path('M26 18 Q38 14 46 19', 'none', { sw: 1.4, stroke: '#5FC21E' }));
  s.add(circle(24, 7, 3.2, C.gold, { sw: 1.6 }));
  return s;
}

export const REGION_CRATES = { forest: crateForest, crystal_mine: crateMine, mist_swamp: crateSwamp, gear_citadel: crateGear, sun_moon_castle: crateCastle };

/** Thêm toàn bộ khung vật nhặt vào atlas props_quest. */
export function addPickups(put) {
  for (const [r, fn] of Object.entries(REGION_CRATES)) put(`supply_crate_${r}`, fn());
  put('pickup_key', keyBrass());
  put('pickup_sign', signPiece());
  put('pickup_blueprint', blueprint());
  put('pickup_record', recordDisc());
  put('pickup_part', part());
  put('pickup_wheel', wheel());
  put('pickup_material', material());
  put('pickup_letter', letter());
  put('pickup_parcel', parcel());
  put('pickup_gem', gem());
  put('stop_flag', stopFlag());
}
