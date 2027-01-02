// Full HD lô 1 (K-251227-154, Heather DES-2): vẽ lại nút HUD để nét/rõ ở 1920×1080 khi icon chỉ cao 26–34 px.
// Cùng tên khung cũ (interact, help, lantern, hud_pause, bag, hint, potion_hp, potion_mana) → code không đổi.
// Khác bản cũ: (1) hình lấp ~92% ô 64 (bỏ quầng glow chiếm chỗ), (2) VIỀN SÁNG ngoài viền mực — nền nút tối nên mực #14122B
// mất hút, viền sáng giữ bóng hình, (3) bớt chi tiết nhỏ (< 3 đơn vị), nét mực dày hơn 4–4.5, (4) mặt tối 2 tông rõ.
// Dáng góc cạnh giáp/robot, KHÔNG tròn mềm dễ thương. Gọi từ icons_ui.mjs (sau lô 1) và icons_core.mjs (potion).
import { C, Svg, circle, g, line, ngon, path, poly, polyline, rect, star } from './lib.mjs';

const RIM = '#DDE6F5';
const BLUE = '#2F6BFF';
const BLUE_D = '#1E48B8';
const ORANGE_D = '#B84A00';
const GOLD_D = '#B88400';
const CY_D = '#1597B8';

/** Khối có viền sáng ngoài + viền mực + mặt tối. */
const solid = (pts, fill, dark, darkPts, sw = 4.5) => [
  poly(pts, 'none', { sw: sw + 3.5, stroke: RIM }),
  poly(pts, fill, { sw }),
  darkPts ? poly(darkPts, dark, { sw: 0 }) : null,
  poly(pts, 'none', { sw }),
];

/** Thu 0.9 quanh tâm để viền sáng không bị cắt ở mép ô 64. */
const fit = (s) => {
  s.body = ['<g transform="translate(32 32) scale(0.9) translate(-32 -32)">', ...s.body, '</g>'];
};

export function addUiFullHd(rawIcon) {
  // Dấu «đổi được» ở góc ô vật phẩm (K-260101-364): đĩa tối viền sáng, hai mũi tên vàng ngược chiều (cùng nghĩa ⇄ đang dùng); đọc được ở 18 px.
  rawIcon('slot_swap', (s) => {
    s.add(circle(32, 32, 30, RIM), circle(32, 32, 26.5, C.ink));
    for (const a of [0, 180]) s.add(g(`rotate(${a} 32 32)`, poly([[13, 18], [32, 18], [32, 8.5], [51, 22.5], [32, 29.5], [32, 27], [13, 27]], C.gold, { sw: 0 })));
  });
  // Dấu «đang gắn ở ô này» trong bảng đổi món: đĩa xanh lá, dấu tích đậm (cùng nghĩa với ✓ của thẻ chọn trò).
  rawIcon('slot_on', (s) => {
    s.add(circle(32, 32, 30, C.ink), circle(32, 32, 26.5, C.lime));
    s.add(polyline([[18, 33], [28, 44], [47, 21]], C.ink, 9));
  });
  const icon = (id, draw) => rawIcon(id, (s) => (draw(s), fit(s)));
  // Dùng / tương tác: găng giáp chỉ ngón + vòng chạm cyan (tăng cỡ ngón, bỏ sao nhỏ).
  icon('interact', (s) => {
    const glove = [[14, 60], [8, 42], [14, 34], [22, 34], [22, 12], [28, 6], [36, 12], [36, 32], [44, 32], [52, 38], [56, 46], [52, 58]];
    s.add(...solid(glove, BLUE, BLUE_D, [[36, 32], [44, 32], [52, 38], [56, 46], [52, 58], [36, 60], [36, 40]]));
    s.add(line(36, 38, 36, 52, C.ink, 3), line(45, 40, 45, 52, C.ink, 3));
    s.add(line(26, 14, 26, 28, C.white, 3, { op: 0.9 }));
    s.add(path('M44 10 A12 12 0 0 1 56 22', 'none', { sw: 8, stroke: C.ink }), path('M44 10 A12 12 0 0 1 56 22', 'none', { sw: 4, stroke: C.cyan }));
    s.add(path('M48 3 A18 18 0 0 1 61 16', 'none', { sw: 7, stroke: C.ink }), path('M48 3 A18 18 0 0 1 61 16', 'none', { sw: 3, stroke: C.cyan }));
    s.add(rect(10, 54, 36, 8, C.steel, { sw: 3.5 }), line(14, 57.5, 40, 57.5, C.steelHi, 2));
  });

  // Giúp bạn: hai nắm giáp chạm nhau (cam / xanh) + chớp lime lớn.
  const fist = (dir, fill, dark) => {
    const X = (x) => (dir > 0 ? x : 64 - x);
    const f = [[X(6), 28], [X(30), 28], [X(33), 32], [X(33), 52], [X(30), 56], [X(6), 56]];
    return [
      ...solid(f, fill, dark, [[X(6), 44], [X(33), 44], [X(33), 52], [X(30), 56], [X(6), 56]], 4),
      ...[34, 39, 44].map((y) => line(X(22), y, X(33), y, C.ink, 2.8)),
      line(X(10), 33, X(18), 33, C.white, 2.6, { op: 0.85 }),
    ];
  };
  icon('help', (s) => {
    s.add(...fist(1, C.orange, ORANGE_D), ...fist(-1, BLUE, BLUE_D));
    s.add(poly(star(32, 14, 13, 4.5, 4), C.lime, { sw: 2.5 }), circle(32, 14, 2.4, C.white));
    for (const [x1, y1, x2, y2] of [[16, 10, 10, 4], [48, 10, 54, 4]]) s.add(line(x1, y1, x2, y2, C.ink, 7), line(x1, y1, x2, y2, C.lime, 3.5));
    s.add(line(32, 52, 32, 62, C.ink, 7), line(32, 52, 32, 62, C.lime, 3.5));
  });

  // Đèn lồng: khung thép, lõi lửa vàng-cam to; chân + quai đơn giản.
  icon('lantern', (s) => {
    s.add(path('M22 12 Q32 -2 42 12', 'none', { sw: 8, stroke: C.ink }), path('M22 12 Q32 -2 42 12', 'none', { sw: 3.5, stroke: C.steelHi }));
    s.add(...solid([[16, 10], [48, 10], [54, 18], [10, 18]], C.steel, null, null, 4));
    const body = [[14, 18], [50, 18], [58, 34], [50, 54], [14, 54], [6, 34]];
    s.add(...solid(body, '#FFE88A', C.gold, [[32, 18], [50, 18], [58, 34], [50, 54], [32, 54]], 4.5));
    s.add(line(24, 20, 22, 52, C.ink, 3), line(40, 20, 42, 52, C.ink, 3));
    s.add(path('M32 22 Q44 36 32 50 Q20 36 32 22Z', C.orange, { sw: 3 }), path('M32 33 Q37 40 32 47 Q27 40 32 33Z', C.white, { sw: 0 }));
    s.add(...solid([[14, 54], [50, 54], [44, 62], [20, 62]], C.steel, null, null, 4));
  });

  // Tạm dừng: 2 thanh giáp dày, mặt tối bên phải.
  icon('hud_pause', (s) => {
    for (const x of [6, 36]) {
      const b = [[x + 4, 6], [x + 18, 6], [x + 22, 10], [x + 22, 54], [x + 18, 58], [x + 4, 58], [x, 54], [x, 10]];
      s.add(...solid(b, C.steelHi, C.steelL, [[x + 11, 6], [x + 18, 6], [x + 22, 10], [x + 22, 54], [x + 18, 58], [x + 11, 58]], 4.5));
      s.add(line(x + 5, 12, x + 5, 28, C.white, 3));
      s.add(rect(x + 3, 48, 16, 4, C.cyan, { sw: 0 }));
    }
  });

  // Balo: giáp chiến thuật, thân to, nắp xanh + khoá lục giác cyan lớn, quai dày.
  icon('bag', (s) => {
    s.add(path('M20 16 Q20 3 32 3 Q44 3 44 16', 'none', { sw: 10, stroke: C.ink }), path('M20 16 Q20 3 32 3 Q44 3 44 16', 'none', { sw: 5, stroke: C.steelHi }));
    const body = [[14, 14], [50, 14], [60, 24], [60, 54], [52, 62], [12, 62], [4, 54], [4, 24]];
    s.add(...solid(body, C.armor, '#1A2036', [[32, 14], [50, 14], [60, 24], [60, 54], [52, 62], [32, 62]], 4.5));
    const flap = [[10, 18], [54, 18], [54, 36], [32, 44], [10, 36]];
    s.add(poly(flap, BLUE, { sw: 4 }), poly([[32, 18], [54, 18], [54, 36], [32, 44]], BLUE_D, { sw: 0 }), poly(flap, 'none', { sw: 4 }));
    s.add(poly(ngon(32, 40, 8, 6), C.cyan, { sw: 3 }), circle(32, 40, 2.6, C.white));
    s.add(rect(10, 48, 13, 11, C.steel, { sw: 3 }), rect(41, 48, 13, 11, C.steel, { sw: 3 }));
    s.add(line(14, 24, 26, 24, C.white, 2.6, { op: 0.8 }));
  });

  // Gợi ý: la bàn giáp lục giác lớn, kim cam/trắng to, vòng cyan.
  icon('hint', (s) => {
    s.add(...solid(ngon(32, 32, 29, 8, -90 + 22.5), C.steel, null, null, 4.5));
    s.add(poly(ngon(32, 32, 22, 8, -90 + 22.5), C.armor, { sw: 3.5 }), poly(ngon(32, 32, 22, 8, -90 + 22.5), 'none', { sw: 2.2, stroke: C.cyan }));
    s.add(poly([[32, 8], [41, 32], [32, 37], [23, 32]], C.orange, { sw: 3 }), poly([[32, 56], [41, 32], [32, 27], [23, 32]], C.steelHi, { sw: 3 }));
    s.add(circle(32, 32, 4.5, C.gold, { sw: 2.5 }));
  });
}

/**
 * Bình năng lượng (K-260101-364): thân hình thoi như viên pha lê năng lượng + tia sét trắng lớn, khác hẳn đáy rộng của bình máu
 * nên bé mù màu hoặc lúc nút mờ vẫn phân biệt được. `rim` = viền sáng cho nền nút HUD; hình Balo không có viền này.
 */
export function manaFlask(s, { rim = true, sw = 4.5, cap = C.steelL } = {}) {
  const body = [[24, 9], [40, 9], [40, 17], [60, 38], [36, 63], [28, 63], [4, 38], [24, 17]];
  if (rim) s.add(poly(body, 'none', { sw: sw + 4, stroke: RIM }));
  s.add(poly(body, '#2A3350', { sw }));
  s.add(poly([[14.5, 27], [49.5, 27], [60, 38], [36, 63], [28, 63], [4, 38]], C.cyan, { sw: 0 }), poly([[32, 27], [49.5, 27], [60, 38], [36, 63], [32, 63]], CY_D, { sw: 0 }));
  s.add(line(15, 27, 49, 27, '#B8F7FF', 3.2), poly(body, 'none', { sw }));
  s.add(rect(20, 2, 24, 9, cap, { sw: Math.min(sw, 3.5) }), line(24, 5, 40, 5, C.steelHi, 2.2));
  s.add(poly([[37, 21], [17, 43], [29, 43], [25, 60], [47, 36], [35, 36], [43, 21]], C.white, { sw: 3.5 }));
  return s;
}

/** Bình thuốc Full HD: cổ + nắp dày, thân rộng, mực lỏng 2 tông, vệt sáng lớn (không bọt nhỏ). */
export function potionHd(liquid, dark, hi) {
  const s = new Svg(64);
  const flask = [[24, 8], [40, 8], [40, 22], [56, 42], [56, 54], [48, 62], [16, 62], [8, 54], [8, 42], [24, 22]];
  s.add(poly(flask, 'none', { sw: 8.5, stroke: RIM }));
  s.add(poly(flask, '#2A3350', { sw: 4.5 }));
  s.add(poly([[11, 40], [53, 40], [56, 43], [56, 54], [48, 62], [16, 62], [8, 54], [8, 43]], liquid, { sw: 0 }));
  s.add(poly([[32, 40], [53, 40], [56, 43], [56, 54], [48, 62], [32, 62]], dark, { sw: 0 }));
  s.add(line(11, 40, 53, 40, hi, 3.5));
  s.add(poly(flask, 'none', { sw: 4.5 }));
  s.add(rect(20, 2, 24, 9, C.steelL, { sw: 3.5 }), line(24, 5, 40, 5, C.steelHi, 2.2));
  s.add(line(16, 46, 16, 56, C.white, 3.2, { op: 0.9 }));
  fit(s);
  return s;
}
