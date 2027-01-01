// Hình cho mục "Chú ý" của màn bản đồ to (0.9.8, K-251231-783, Heather). Bảng tên khung ↔ dòng: Docs/design/MAP-FULL-098.md mục 11.
// Gọi từ icons_ui.mjs → cùng atlas icons_ui (bundle core). Chữ bên cạnh chỉ 11 px nên hình phải đọc được ở 22 px:
// mỗi hình một dáng lớn, viền mực 4, tối đa 3 khối màu; không hình nào chỉ khác nhau bằng màu.
import fs from 'node:fs';
import nodePath from 'node:path';
import { ART_ROOT, C, circle, ellipse, g, line, ngon, path, poly, polyline, rect, star } from './lib.mjs';

const RED = '#FF3B4E';
const RED_D = '#A3142A';
const STONE = '#9AA6BD';
const STONE_D = '#5F6A82';
const COPPER = '#D9853B';
const COPPER_D = '#8A4B1C';
const MUD = '#9A6B3F';
const MUD_D = '#5C3C20';
const PLANK = '#C99A5B';
const PLANK_D = '#86602F';
const IVORY = '#EEF1FB';
const VIO = '#8B5CF6';

/** Nét có viền mực. */
const stroke = (pts, col, sw = 5) => [polyline(pts, C.ink, sw + 5), polyline(pts, col, sw)];
const wheel = (x, y, r) => [circle(x, y, r, C.steel, { sw: 4 }), circle(x, y, r * 0.35, C.steelHi)];
/** Mũi tên ngang đặc, hướng phải; dir -1 = trái. */
const arrow = (x, y, col, dir = 1, k = 1) => {
  const p = [[0, -4], [8, -4], [8, -11], [21, 0], [8, 11], [8, 4], [0, 4]].map(([a, b]) => [x + a * dir * k, y + b * k]);
  return poly(p, col, { sw: 3.5 });
};
/** Thân goòng nhìn ngang. */
const cart = (x, y, w, h, col = COPPER, dark = COPPER_D) => {
  const P = [[x, y], [x + w, y], [x + w - 6, y + h], [x + 6, y + h]];
  return [poly(P, col, { sw: 4 }), poly([[x + 3, y + h * 0.55], [x + w - 3, y + h * 0.55], [x + w - 6, y + h], [x + 6, y + h]], dark, { sw: 0 }), poly(P, 'none', { sw: 4 }), rect(x - 3, y - 4, w + 6, 8, C.steelHi, { sw: 4 })];
};

export function addUiNotes(icon) {
  // Đòn đỏ: vùng sàn đỏ + dấu chấm than thép.
  icon('note_red_strike', (s) => {
    s.add(ellipse(32, 46, 29, 15, RED, { sw: 4 }), ellipse(32, 46, 18, 8, RED_D));
    const e = [[19, 2], [45, 2], [39, 33], [25, 33]];
    s.add(poly(e, C.white, { sw: 4 }), poly([[32, 2], [45, 2], [39, 33], [32, 33]], '#FFC9CF', { sw: 0 }), poly(e, 'none', { sw: 4 }));
    s.add(poly(ngon(32, 45, 9, 6), C.white, { sw: 4 }));
  });
  // Quầng sáng: đầu quái có sừng nằm trong vòng khiên trắng xanh (đúng màu eliteShield).
  icon('note_shield_glow', (s) => {
    s.add(s.glow(32, 32, 31, C.cyan, 0.8));
    s.add(circle(32, 32, 27, 'none', { sw: 9, stroke: C.ink }), circle(32, 32, 27, 'none', { sw: 5, stroke: C.white }), circle(32, 32, 21.5, 'none', { sw: 3, stroke: C.cyan }));
    s.add(poly([[16, 17], [25, 24], [39, 24], [48, 17], [45, 35], [38, 45], [26, 45], [19, 35]], C.armor, { sw: 4 }));
    s.add(poly([[22, 30], [30, 33], [28, 37], [23, 35]], C.eye, { sw: 0 }), poly([[42, 30], [34, 33], [36, 37], [41, 35]], C.eye, { sw: 0 }));
  });
  // Rêu tối: bụi rêu gai lởm chởm bám trên phiến đá.
  icon('note_dark_moss', (s) => {
    s.add(poly([[4, 50], [60, 50], [54, 61], [10, 61]], STONE_D, { sw: 4 }));
    const m = [[3, 50], [6, 30], [14, 38], [17, 14], [27, 32], [34, 5], [40, 31], [50, 15], [51, 38], [59, 28], [61, 50]];
    s.add(poly(m, C.leaf, { sw: 4 }), poly([[3, 50], [14, 44], [26, 40], [36, 38], [50, 42], [61, 50]], C.leafD, { sw: 0 }), poly(m, 'none', { sw: 4 }));
    s.add(line(34, 14, 34, 28, C.lime, 3), line(18, 23, 20, 32, C.lime, 3), line(49, 23, 47, 32, C.lime, 3));
  });
  // Ban đêm: trăng khuyết vát + sao 4 cánh.
  icon('note_night', (s) => {
    s.add(s.glow(28, 34, 30, C.gold, 0.35));
    s.add(path('M37 5 A28 28 0 1 0 58 43 A22 22 0 0 1 37 5 Z', C.gold, { sw: 4 }), path('M13 46 A26 26 0 0 0 54 46 A23 23 0 0 1 13 46 Z', '#B88400', { sw: 0 }));
    s.add(poly(star(49, 18, 13, 4, 4), C.white, { sw: 3.5 }));
  });
  // Đá rơi: tảng đá góc cạnh lao xuống vòng cam.
  icon('note_rockfall', (s) => {
    s.add(ellipse(32, 54, 27, 8, 'none', { sw: 9, stroke: C.ink }), ellipse(32, 54, 27, 8, 'none', { sw: 5, stroke: C.orange }));
    s.add(...stroke([[16, 3], [16, 12]], C.white, 3.5), ...stroke([[32, 2], [32, 8]], C.white, 3.5), ...stroke([[48, 3], [48, 12]], C.white, 3.5));
    const r = [[20, 14], [42, 12], [54, 26], [48, 43], [30, 50], [12, 38], [11, 24]];
    s.add(poly(r, STONE, { sw: 4 }), poly([[54, 26], [48, 43], [30, 50], [12, 38], [30, 32], [42, 28]], STONE_D, { sw: 0 }), poly(r, 'none', { sw: 4 }), polyline([[20, 14], [30, 32], [30, 50]], C.ink, 2.5));
  });
  // Xe lao: goòng nhìn thẳng mặt, đèn pha chói, chạy tới trên ray.
  icon('note_cart_rush', (s) => {
    s.add(...stroke([[24, 40], [6, 61]], STONE, 4), ...stroke([[40, 40], [58, 61]], STONE, 4), ...stroke([[14, 56], [50, 56]], PLANK, 4));
    const b = [[8, 9], [56, 9], [50, 46], [14, 46]];
    s.add(poly(b, RED, { sw: 4 }), poly([[11, 28], [53, 28], [50, 46], [14, 46]], RED_D, { sw: 0 }), poly(b, 'none', { sw: 4 }), rect(5, 4, 54, 9, C.steelHi, { sw: 4 }));
    s.add(s.glow(32, 29, 24, '#FFF3B0', 0.9), circle(32, 29, 10.5, '#FFF3B0', { sw: 4 }), circle(32, 29, 5, C.white));
  });
  // Bãi bùn: chiếc ủng giáp lún trong vũng bùn.
  icon('note_mud', (s) => {
    const p = [[2, 48], [12, 40], [52, 39], [62, 47], [55, 58], [34, 62], [10, 58]];
    s.add(poly(p, MUD, { sw: 4 }), poly([[2, 48], [62, 47], [55, 58], [34, 62], [10, 58]], MUD_D, { sw: 0 }), poly(p, 'none', { sw: 4 }));
    const b = [[19, 4], [39, 4], [39, 25], [54, 32], [55, 46], [19, 46]];
    s.add(poly(b, C.steelL, { sw: 4 }), poly([[30, 4], [39, 4], [39, 25], [54, 32], [55, 46], [30, 46]], C.steel, { sw: 0 }), poly(b, 'none', { sw: 4 }), rect(16, 3, 26, 9, C.orange, { sw: 4 }));
    s.add(path('M10 46 Q20 39 30 46 Q40 52 48 45 Q54 41 60 47 L58 53 Q34 60 10 53 Z', MUD, { sw: 0 }), path('M10 46 Q20 39 30 46 Q40 52 48 45 Q54 41 60 47', 'none', { sw: 3.5 }));
  });
  // Sương dày: đèn cam rẽ đôi ba dải sương.
  icon('note_fog', (s) => {
    for (const [y, x0, x1] of [[14, 3, 44], [30, 12, 61], [46, 3, 50]]) {
      const b = [[x0 + 5, y - 6], [x1 - 5, y - 6], [x1, y], [x1 - 5, y + 6], [x0 + 5, y + 6], [x0, y]];
      s.add(poly(b, '#CFE4E6', { sw: 3.5 }), poly([[x0, y], [x1, y], [x1 - 5, y + 6], [x0 + 5, y + 6]], '#8FB0B8', { sw: 0 }));
    }
    s.add(s.glow(45, 34, 24, C.orange, 0.85), rect(42, 42, 7, 20, C.steel, { sw: 3.5 }), poly(ngon(45.5, 32, 14, 6), C.orange, { sw: 4 }), poly(ngon(45.5, 32, 6, 6), '#FFE9B0', { sw: 0 }));
  });
  // Cầu gãy: hai đầu ván gãy răng cưa, hở giữa, nước bên dưới.
  icon('note_bridge_broken', (s) => {
    s.add(path('M2 56 Q12 47 22 54 Q32 61 42 54 Q52 47 62 56', 'none', { sw: 10, stroke: C.ink }), path('M2 56 Q12 47 22 54 Q32 61 42 54 Q52 47 62 56', 'none', { sw: 5, stroke: C.cyan }));
    const L = [[1, 18], [25, 18], [19, 25], [28, 31], [20, 40], [1, 40]];
    const R = [[63, 18], [43, 18], [48, 26], [37, 32], [45, 40], [63, 40]];
    for (const q of [L, R]) s.add(poly(q, PLANK, { sw: 4 }));
    s.add(rect(3, 32, 17, 6, PLANK_D), rect(45, 32, 16, 6, PLANK_D));
    s.add(...stroke([[4, 16], [4, 5], [18, 9]], STONE, 5), ...stroke([[60, 16], [60, 5], [46, 9]], STONE, 5));
  });
  // Cầu ánh sáng: nhịp cầu vòm phát sáng nối hai trụ đèn.
  icon('note_bridge_light', (s) => {
    s.add(s.glow(32, 32, 31, C.cyan, 0.5));
    s.add(path('M8 44 Q32 8 56 44', 'none', { sw: 17, stroke: C.ink }), path('M8 44 Q32 8 56 44', 'none', { sw: 10, stroke: C.cyan }), path('M8 44 Q32 8 56 44', 'none', { sw: 4, stroke: C.white }));
    for (const x of [9, 55]) s.add(rect(x - 6, 38, 12, 23, C.steel, { sw: 4 }), poly(ngon(x, 34, 8, 6), C.gold, { sw: 4 }));
  });
  // Cửa van: bánh lái van trên cửa cống.
  icon('note_valve_gate', (s) => {
    s.add(rect(3, 40, 58, 20, STONE_D, { sw: 4 }));
    for (const x of [14, 26, 38, 50]) s.add(line(x, 44, x, 57, C.ink, 4));
    s.add(rect(27, 26, 10, 18, C.steelL, { sw: 4 }));
    s.add(circle(32, 23, 17, 'none', { sw: 13, stroke: C.ink }), circle(32, 23, 17, 'none', { sw: 6.5, stroke: C.orange }));
    for (const a of [0, 60, 120]) { const c = 15 * Math.cos((a * Math.PI) / 180), d = 15 * Math.sin((a * Math.PI) / 180); s.add(line(32 - c, 23 - d, 32 + c, 23 + d, C.orange, 4)); }
    s.add(circle(32, 23, 5, C.steelHi, { sw: 3 }));
  });
  // Bùn phun: miệng hố bùn sủi ba bong bóng lớn (dấu báo trước mà câu nhắc nói tới), giọt bùn bắn lên.
  icon('note_geyser', (s) => {
    s.add(ellipse(32, 52, 30, 10, MUD, { sw: 4 }), ellipse(32, 52, 20, 5.5, MUD_D));
    for (const [x, y, r] of [[17, 36, 10], [44, 32, 13], [27, 14, 8]]) s.add(circle(x, y, r, '#C79BE8', { sw: 4 }), path(`M${x - r * 0.55} ${y} A${r * 0.55} ${r * 0.55} 0 0 1 ${x} ${y - r * 0.55}`, 'none', { sw: 3, stroke: C.white }));
    for (const [x, y] of [[49, 3], [8, 10]]) s.add(poly([[x, y], [x + 5, y + 9], [x, y + 14], [x - 5, y + 9]], MUD, { sw: 3.5 }));
  });
  // Tường đổi chỗ: khối tường gạch, hai mũi tên đẩy hai bên.
  icon('note_shift_wall', (s) => {
    s.add(rect(18, 4, 28, 56, COPPER, { sw: 4 }), rect(32, 6, 12, 52, COPPER_D));
    for (const y of [18, 32, 46]) s.add(line(18, y, 46, y, C.ink, 3.5));
    for (const [x, y] of [[32, 4], [26, 18], [38, 18], [32, 32], [26, 46], [38, 46]]) s.add(line(x, y, x, y + 14, C.ink, 3));
    s.add(rect(18, 4, 28, 56, 'none', { sw: 4 }));
    s.add(poly([[14, 21], [2, 32], [14, 43]], C.gold, { sw: 4 }), poly([[50, 21], [62, 32], [50, 43]], C.gold, { sw: 4 }));
  });
  // Búa đập: đầu búa máy nện xuống sàn.
  icon('note_piston', (s) => {
    s.add(rect(24, 1, 16, 14, C.steelL, { sw: 4 }));
    const h = [[8, 12], [56, 12], [56, 28], [46, 40], [18, 40], [8, 28]];
    s.add(poly(h, STONE, { sw: 4 }), poly([[8, 24], [56, 24], [56, 28], [46, 40], [18, 40], [8, 28]], STONE_D, { sw: 0 }));
    for (const x of [13, 27, 41]) s.add(poly([[x, 14], [x + 7, 14], [x + 3, 23], [x - 4, 23]], C.gold, { sw: 0 }));
    s.add(poly(h, 'none', { sw: 4 }), rect(2, 53, 60, 8, COPPER, { sw: 4 }));
    for (const q of [[[13, 48], [2, 38]], [[51, 48], [62, 38]], [[32, 45], [32, 50]]]) s.add(...stroke(q, C.orange, 4));
  });
  // Đẩy hộp: thùng đồng + mũi tên đẩy sang phải.
  icon('note_push_crate', (s) => {
    s.add(rect(26, 14, 36, 38, COPPER, { sw: 4 }), rect(28, 33, 32, 17, COPPER_D), line(29, 17, 59, 49, C.ink, 7), line(29, 17, 59, 49, PLANK, 3), line(59, 17, 29, 49, C.ink, 7), line(59, 17, 29, 49, PLANK, 3), rect(26, 14, 36, 38, 'none', { sw: 5 }));
    s.add(arrow(1, 33, C.lime, 1, 1.12), rect(2, 55, 60, 6, C.steelL, { sw: 3.5 }));
  });
  // Cửa Nguyệt: cửa vòm có đĩa nửa mặt trời nửa mặt trăng.
  icon('note_sunmoon_gate', (s) => {
    s.add(path('M6 61 L6 26 Q32 -12 58 26 L58 61 Z', IVORY, { sw: 4 }), path('M32 8 Q46 8 56 27 L56 59 L32 59 Z', '#AEB6D2', { sw: 0 }), path('M6 61 L6 26 Q32 -12 58 26 L58 61 Z', 'none', { sw: 4 }));
    s.add(circle(32, 34, 17, C.gold, { sw: 4 }), path('M32 19 A15 15 0 0 1 32 49 Z', VIO, { sw: 0 }), path('M36 24 A11 11 0 0 1 36 44 A15 15 0 0 0 36 24 Z', C.white, { sw: 0 }), line(32, 17, 32, 61, C.ink, 4));
  });
  // Gương xoay: tia sáng gấp góc ở mặt gương chéo.
  icon('note_mirror', (s) => {
    s.add(...stroke([[2, 24], [32, 24], [32, 61]], C.gold, 7), polyline([[2, 24], [32, 24], [32, 61]], C.white, 2.5));
    s.add(g('rotate(-45 38 18)', rect(12, 11, 52, 14, C.steel, { sw: 4 }), rect(15, 14, 46, 5, '#BFF6FF')));
    s.add(path('M44 46 A15 15 0 0 0 58 32', 'none', { sw: 9, stroke: C.ink }), path('M44 46 A15 15 0 0 0 58 32', 'none', { sw: 4.5, stroke: C.lime }), poly([[50, 33], [58, 21], [64, 34]], C.lime, { sw: 3 }));
  });
  // Tia nắng: mặt trời chiếu ba tia xuống ô sàn sáng.
  icon('note_sunbeam', (s) => {
    s.add(poly([[3, 54], [14, 46], [50, 46], [61, 54], [50, 62], [14, 62]], STONE_D, { sw: 4 }), poly([[16, 54], [22, 50], [42, 50], [48, 54], [42, 58], [22, 58]], '#FFE27A', { sw: 0 }));
    s.add(poly(star(32, 2, 27, 17, 12), C.orange, { sw: 4 }), circle(32, 2, 14, C.gold));
    for (const [x, y] of [[12, 50], [32, 56], [52, 50]]) s.add(...stroke([[x + (32 - x) * 0.25, 27], [x, y - 6]], '#FFE27A', 6));
  });
  // Cầu trên cao: nhịp cầu đá trên hai chân, bậc thang dẫn lên bên trái.
  icon('note_high_bridge', (s) => {
    const st = [[2, 61], [2, 50], [11, 50], [11, 39], [20, 39], [20, 28], [29, 28], [29, 61]];
    s.add(poly(st, '#AEB6D2', { sw: 4 }), rect(50, 24, 11, 37, '#AEB6D2', { sw: 4 }));
    s.add(rect(24, 14, 38, 13, IVORY, { sw: 4 }), rect(26, 20, 34, 5, C.gold), rect(24, 14, 38, 13, 'none', { sw: 4 }));
    s.add(...stroke([[29, 13], [29, 5], [58, 5], [58, 13]], C.gold, 3.5));
    s.add(poly([[6, 38], [6, 26], [1, 26], [11, 12], [21, 26], [16, 26], [16, 38]], C.lime, { sw: 3.5 }));
  });
  // Xe tốc hành: goòng chở pha lê phóng nhanh, ba vệt gió.
  icon('note_express_cart', (s) => {
    s.add(...stroke([[2, 18], [12, 18]], C.cyan, 4.5), ...stroke([[2, 31], [9, 31]], C.cyan, 4.5), ...stroke([[2, 44], [13, 44]], C.cyan, 4.5));
    s.add(poly([[21, 24], [28, 3], [37, 24]], VIO, { sw: 4 }), poly([[34, 24], [45, 7], [51, 24]], C.cyan, { sw: 4 }));
    s.add(...cart(14, 24, 43, 23), ...wheel(25, 52, 8), ...wheel(46, 52, 8));
  });
  // Căn cứ: Đèn Trụ sáng trong khiên.
  icon('note_base', (s) => {
    const k = [[32, 2], [58, 11], [56, 38], [32, 62], [8, 38], [6, 11]];
    s.add(poly(k, '#2F6BFF', { sw: 4 }), poly([[32, 2], [58, 11], [56, 38], [32, 62]], '#1E48B8', { sw: 0 }), poly(k, 'none', { sw: 4 }));
    s.add(s.glow(32, 21, 20, C.cyan, 0.9), poly([[27, 30], [37, 30], [40, 48], [24, 48]], C.steelHi, { sw: 3.5 }), poly([[32, 8], [41, 20], [32, 32], [23, 20]], C.cyan, { sw: 3.5 }), poly([[32, 14], [36, 20], [32, 26], [28, 20]], C.white, { sw: 0 }));
  });
  // Tí Tách (người giao việc): dùng lại hình thú đồng hành pet_titach idle_down/00, cắt sát thân cho vừa ô người giao 24 px.
  icon('npc_titach', (s) => {
    const svg = fs.readFileSync(nodePath.join(ART_ROOT, 'sprites/pet_titach/idle_down/00.svg'), 'utf8');
    const [, defs, body] = svg.match(/<defs>(.*?)<\/defs>(.*)<\/svg>/s);
    s.defs.push(defs);
    s.add(g('translate(32 34) scale(1.02) translate(-64 -68)', body.replace(/^(<ellipse[^>]*\/>){2}/, ''))); // bỏ bóng dưới đất
  });
}
