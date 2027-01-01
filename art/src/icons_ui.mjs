// Icon HỆ THỐNG (DES-ICON-01, ICON-01) → art/icons/icons_ui/*.svg + art/spec/icons_ui.json (bundle core).
// Cùng ngôn ngữ với icon chiêu (skills_packs.mjs): viền mực đậm 3.5–4, khối 2 tông (mặt sáng + mặt tối), vệt sáng trắng,
// quầng glow màu nhóm; dáng góc cạnh kiểu giáp/robot anh hùng, KHÔNG tròn mềm dễ thương. Rõ ở 30–44 px.
// Nhóm màu: hệ thống/điều hướng = cyan · tiền = vàng · đồng ý = lime · huỷ/nguy hiểm = cam · đội/đồng hành = tím nhạt.
// Khung tối bo góc do nút (CSS .ui-ico-btn / HUD) vẽ, icon nền trong suốt — giống icon chiêu nằm trong skill_frame.
// Chạy: node art/src/icons_ui.mjs   rồi   npm run assets
import { C, Svg, circle, cleanDir, ellipse, g, line, ngon, path, poly, polyline, rect, star, writeArt } from './lib.mjs';
import { addUiLot1 } from './icons_ui_lot1.mjs';
import { addUiFullHd } from './icons_ui_fullhd.mjs';
import { addUiNotes } from './icons_ui_notes.mjs';

const ATLAS = 'icons_ui';
const files = {};
const icon = (id, draw) => {
  const s = new Svg(64);
  draw(s);
  files[id] = String(s);
};
const BLUE = '#2F6BFF';
const VIO = '#B98CFF';
const VIO_D = '#6B3FC4';
const ORANGE_D = '#B84A00';
const LIME_D = '#4E9E12';
const GOLD_D = '#B88400';
const CY_D = '#1597B8';

// ---------------------------------------------------------------- THANH TAB CĂN CỨ
// Balo: balo giáp chiến thuật — thân vát góc, nắp gập, khoá lục giác cyan, 2 túi hông.
icon('bag', (s) => {
  s.add(s.glow(32, 36, 30, C.cyan, 0.35));
  s.add(path('M22 14 Q22 6 32 6 Q42 6 42 14', 'none', { sw: 7, stroke: C.ink }), path('M22 14 Q22 6 32 6 Q42 6 42 14', 'none', { sw: 3, stroke: C.steelL }));
  const body = [[16, 18], [48, 18], [54, 26], [54, 54], [48, 60], [16, 60], [10, 54], [10, 26]];
  s.add(poly(body, C.armor, { sw: 4 }));
  s.add(poly([[32, 18], [48, 18], [54, 26], [54, 54], [48, 60], [32, 60]], '#1A2036', { sw: 0 }));
  s.add(poly(body, 'none', { sw: 4 }));
  s.add(poly([[14, 20], [50, 20], [50, 34], [32, 40], [14, 34]], BLUE, { sw: 3.5 }));
  s.add(poly([[32, 20], [50, 20], [50, 34], [32, 40]], '#1E48B8', { sw: 0 }), poly([[14, 20], [50, 20], [50, 34], [32, 40], [14, 34]], 'none', { sw: 3.5 }));
  s.add(poly(ngon(32, 38, 5.5, 6), C.cyan, { sw: 2.5 }), circle(32, 38, 1.8, C.white));
  s.add(rect(14, 44, 10, 11, C.steel, { sw: 2.5 }), rect(40, 44, 10, 11, C.steel, { sw: 2.5 }));
  s.add(line(16, 24, 26, 24, C.white, 2, { op: 0.7 }));
});
// Cửa hàng: quầy hàng có mái sọc vát + đồng vàng lục giác trên quầy.
icon('shop', (s) => {
  s.add(s.glow(32, 34, 30, C.gold, 0.35));
  s.add(rect(12, 28, 40, 28, C.armor, { sw: 4 }), rect(32, 28, 20, 28, '#1A2036'), rect(12, 28, 40, 28, 'none', { sw: 4 }));
  s.add(rect(22, 38, 20, 18, C.steel, { sw: 3 }));
  const roof = [[8, 28], [14, 10], [50, 10], [56, 28]];
  s.add(poly(roof, C.orange, { sw: 4 }));
  for (const x of [20, 32, 44]) s.add(poly([[x - 4, 10], [x + 2, 10], [x + 4, 28], [x - 4, 28]], ORANGE_D, { sw: 0 }));
  s.add(poly(roof, 'none', { sw: 4 }));
  s.add(polyline([[8, 28], [56, 28]], C.ink, 4));
  s.add(circle(32, 46, 8, C.gold, { sw: 3 }), poly(ngon(32, 46, 4.5, 6), '#FFE88A', { sw: 1.8 }));
  s.add(line(16, 14, 22, 14, C.white, 2, { op: 0.8 }));
});
// Xưởng: búa rèn chéo trên đe thép, tia lửa cam.
icon('forge', (s) => {
  s.add(s.glow(32, 40, 30, C.orange, 0.38));
  const anvil = [[8, 36], [50, 36], [58, 30], [58, 40], [46, 46], [42, 54], [50, 60], [18, 60], [26, 54], [22, 46], [8, 42]];
  s.add(poly(anvil, C.steel, { sw: 4 }));
  s.add(poly([[8, 36], [50, 36], [58, 30], [58, 34], [8, 40]], C.steelHi, { sw: 0 }), poly(anvil, 'none', { sw: 4 }));
  s.add(line(28, 22, 52, 4, C.ink, 8), line(28, 22, 52, 4, C.wood, 4));
  s.add(g('rotate(53 22 26)', rect(10, 19, 24, 14, C.steelL, { sw: 3.5 }), rect(10, 19, 24, 5, C.steelHi), rect(10, 19, 24, 14, 'none', { sw: 3.5 })));
  for (const [x1, y1, x2, y2] of [[8, 30, 3, 24], [14, 30, 12, 22], [38, 32, 46, 28]]) s.add(line(x1, y1, x2, y2, C.orange, 3));
  s.add(poly(star(40, 30, 6, 2.2, 4), C.gold, { sw: 1.5 }));
});
// Đồng hành: dấu móng robot — đệm lục giác + 3 ngón vát, viền tím.
icon('pet', (s) => {
  s.add(s.glow(32, 36, 30, VIO, 0.4));
  s.add(poly([[20, 40], [32, 32], [44, 40], [46, 52], [38, 58], [26, 58], [18, 52]], VIO, { sw: 4 }));
  s.add(poly([[32, 32], [44, 40], [46, 52], [38, 58], [32, 58]], VIO_D, { sw: 0 }), poly([[20, 40], [32, 32], [44, 40], [46, 52], [38, 58], [26, 58], [18, 52]], 'none', { sw: 4 }));
  for (const [x, y, a] of [[14, 24, -25], [32, 14, 0], [50, 24, 25]]) {
    s.add(g(`rotate(${a} ${x} ${y})`, poly([[x - 6, y + 8], [x - 6, y - 4], [x, y - 10], [x + 6, y - 4], [x + 6, y + 8]], VIO, { sw: 3.5 }), poly([[x, y - 10], [x + 6, y - 4], [x + 6, y + 8], [x, y + 8]], VIO_D, { sw: 0 }), poly([[x - 6, y + 8], [x - 6, y - 4], [x, y - 10], [x + 6, y - 4], [x + 6, y + 8]], 'none', { sw: 3.5 })));
  }
  s.add(poly(ngon(32, 46, 4, 6), C.cyan, { sw: 2 }));
});
// Bộ sưu tập: huy chương sao 5 cánh trên dải băng chữ V.
icon('collection', (s) => {
  s.add(s.glow(32, 38, 30, C.gold, 0.38));
  s.add(poly([[18, 4], [30, 4], [36, 26], [26, 30]], BLUE, { sw: 3.5 }), poly([[46, 4], [34, 4], [28, 26], [38, 30]], C.orange, { sw: 3.5 }));
  s.add(poly(ngon(32, 42, 19, 8, -90 + 22.5), C.gold, { sw: 4 }));
  s.add(poly(ngon(32, 42, 19, 8, -90 + 22.5).slice(1, 6).concat([[32, 42]]), GOLD_D, { sw: 0 }), poly(ngon(32, 42, 19, 8, -90 + 22.5), 'none', { sw: 4 }));
  s.add(poly(star(32, 42, 11, 4.6, 5), '#FFF4C2', { sw: 2.5 }));
  s.add(line(18, 36, 22, 30, C.white, 2, { op: 0.8 }));
});

// ---------------------------------------------------------------- MÀN CHÍNH / HỆ THỐNG
// Cài đặt: bánh răng 8 răng vuông, lõi lục giác cyan.
icon('settings', (s) => {
  s.add(s.glow(32, 32, 30, C.cyan, 0.35));
  const gear = [];
  for (let i = 0; i < 8; i++) {
    const a0 = (i * 45 - 11) * (Math.PI / 180), a1 = (i * 45 + 11) * (Math.PI / 180), b0 = (i * 45 + 17) * (Math.PI / 180), b1 = (i * 45 + 28) * (Math.PI / 180);
    gear.push([32 + 27 * Math.cos(a0), 32 + 27 * Math.sin(a0)], [32 + 27 * Math.cos(a1), 32 + 27 * Math.sin(a1)], [32 + 20 * Math.cos(b0), 32 + 20 * Math.sin(b0)], [32 + 20 * Math.cos(b1), 32 + 20 * Math.sin(b1)]);
  }
  s.add(poly(gear, C.steelL, { sw: 4 }));
  s.add(path('M32 12 A20 20 0 0 1 32 52 Z', C.steel, { sw: 0, op: 0.7 }), poly(gear, 'none', { sw: 4 }));
  s.add(poly(ngon(32, 32, 10, 6), C.armor, { sw: 3.5 }), poly(ngon(32, 32, 5, 6), C.cyan, { sw: 2 }));
  s.add(line(18, 22, 22, 16, C.white, 2, { op: 0.8 }));
});
// Chơi cùng: 3 mũ giáp anh hùng xếp vai (giữa cao hơn) + 2 vạch sóng liên lạc.
const helm = (cx, cy, k, fill, dark, visor) => {
  const P = (pts) => pts.map(([x, y]) => [cx + x * k, cy + y * k]);
  const shell = P([[-10, 10], [-11, -2], [-6, -10], [6, -10], [11, -2], [10, 10], [4, 12], [-4, 12]]);
  return [
    poly(shell, fill, { sw: 3.5 }),
    poly(P([[0, -10], [6, -10], [11, -2], [10, 10], [4, 12], [0, 12]]), dark, { sw: 0 }),
    poly(shell, 'none', { sw: 3.5 }),
    poly(P([[-8, 0], [8, 0], [6, 5], [-6, 5]]), visor, { sw: 2.5 }),
    line(cx, cy - 10 * k, cx, cy - 2 * k, C.ink, 2),
  ];
};
icon('coop', (s) => {
  s.add(s.glow(32, 38, 30, C.cyan, 0.35));
  s.add(...helm(14, 42, 1, C.orange, ORANGE_D, C.cyan), ...helm(50, 42, 1, C.lime, LIME_D, C.cyan), ...helm(32, 34, 1.25, BLUE, '#1E48B8', C.cyan));
  s.add(path('M22 12 Q32 4 42 12', 'none', { sw: 6, stroke: C.ink }), path('M22 12 Q32 4 42 12', 'none', { sw: 3, stroke: C.cyan }));
  s.add(path('M27 17 Q32 13 37 17', 'none', { sw: 5, stroke: C.ink }), path('M27 17 Q32 13 37 17', 'none', { sw: 2.5, stroke: C.cyan }));
});
// Người chơi / đổi người chơi: một mũ giáp lớn + vòng hai mũi tên đổi.
icon('player', (s) => {
  s.add(s.glow(32, 32, 30, C.cyan, 0.32));
  s.add(...helm(32, 32, 2, BLUE, '#1E48B8', C.cyan));
  s.add(line(16, 22, 20, 16, C.white, 2.5, { op: 0.8 }));
});
icon('switch_player', (s) => {
  s.add(s.glow(32, 34, 30, VIO, 0.32));
  s.add(...helm(32, 34, 1.45, BLUE, '#1E48B8', C.cyan));
  s.add(path('M8 26 A26 26 0 0 1 48 10', 'none', { sw: 7, stroke: C.ink }), path('M8 26 A26 26 0 0 1 48 10', 'none', { sw: 3.5, stroke: VIO }));
  s.add(poly([[44, 2], [56, 10], [44, 18]], VIO, { sw: 2.5 }));
  s.add(path('M56 42 A26 26 0 0 1 16 58', 'none', { sw: 7, stroke: C.ink }), path('M56 42 A26 26 0 0 1 16 58', 'none', { sw: 3.5, stroke: VIO }));
  s.add(poly([[20, 50], [8, 58], [20, 64]], VIO, { sw: 2.5 }));
});
// Cập nhật bản mới: 2 mũi tên vòng giáp quanh lõi lục giác (khác dáng đổi người chơi: không có mũ).
icon('update', (s) => {
  s.add(s.glow(32, 32, 30, C.lime, 0.38));
  s.add(path('M12 30 A20 20 0 0 1 46 16', 'none', { sw: 9, stroke: C.ink }), path('M12 30 A20 20 0 0 1 46 16', 'none', { sw: 5, stroke: C.lime }));
  s.add(poly([[40, 6], [56, 14], [42, 26]], C.lime, { sw: 3 }));
  s.add(path('M52 34 A20 20 0 0 1 18 48', 'none', { sw: 9, stroke: C.ink }), path('M52 34 A20 20 0 0 1 18 48', 'none', { sw: 5, stroke: C.lime }));
  s.add(poly([[24, 58], [8, 50], [22, 38]], C.lime, { sw: 3 }));
  s.add(poly(ngon(32, 32, 7, 6), C.armor, { sw: 3 }), poly(ngon(32, 32, 3.5, 6), C.white, { sw: 0 }));
});
// Căn cứ (🏡): pháo đài nhỏ có cờ, cổng vòm cyan.
icon('base', (s) => {
  s.add(s.glow(32, 38, 30, C.cyan, 0.32));
  const fort = [[8, 60], [8, 26], [14, 26], [14, 32], [20, 32], [20, 22], [44, 22], [44, 32], [50, 32], [50, 26], [56, 26], [56, 60]];
  s.add(poly(fort, C.steel, { sw: 4 }));
  s.add(poly([[32, 22], [44, 22], [44, 32], [50, 32], [50, 26], [56, 26], [56, 60], [32, 60]], '#454D61', { sw: 0 }), poly(fort, 'none', { sw: 4 }));
  s.add(path('M24 60 L24 46 Q32 36 40 46 L40 60 Z', C.armor, { sw: 3 }), path('M27 58 L27 47 Q32 41 37 47 L37 58 Z', C.cyan, { sw: 0, op: 0.85 }));
  s.add(line(32, 22, 32, 4, C.ink, 4), line(32, 22, 32, 4, C.steelHi, 2));
  s.add(poly([[33, 4], [46, 8], [33, 13]], C.orange, { sw: 2.5 }));
});
// Bản đồ: bản đồ gấp 3 nếp, đường nét đứt + dấu X cam.
icon('map', (s) => {
  s.add(s.glow(32, 34, 30, C.cyan, 0.3));
  const m = [[6, 14], [22, 8], [42, 14], [58, 8], [58, 52], [42, 58], [22, 52], [6, 58]];
  s.add(poly(m, '#D8C8A0', { sw: 4 }));
  s.add(poly([[22, 8], [42, 14], [42, 58], [22, 52]], '#B8A578', { sw: 0 }), poly(m, 'none', { sw: 4 }));
  s.add(line(22, 8, 22, 52, C.ink, 2.5), line(42, 14, 42, 58, C.ink, 2.5));
  s.add(polyline([[12, 46], [20, 38], [30, 42], [38, 30], [46, 26]], BLUE, 3, { dash: '4 3' }));
  s.add(line(46, 18, 54, 26, C.ink, 6), line(54, 18, 46, 26, C.ink, 6), line(46, 18, 54, 26, C.orange, 3), line(54, 18, 46, 26, C.orange, 3));
});
// Khoá: ổ khoá thép vát góc, lỗ khoá cyan.
icon('lock', (s) => {
  s.add(path('M20 30 L20 20 Q20 8 32 8 Q44 8 44 20 L44 30', 'none', { sw: 10, stroke: C.ink }), path('M20 30 L20 20 Q20 8 32 8 Q44 8 44 20 L44 30', 'none', { sw: 5, stroke: C.steelL }));
  const b = [[14, 28], [50, 28], [54, 32], [54, 54], [50, 58], [14, 58], [10, 54], [10, 32]];
  s.add(poly(b, C.gold, { sw: 4 }), poly([[32, 28], [50, 28], [54, 32], [54, 54], [50, 58], [32, 58]], GOLD_D, { sw: 0 }), poly(b, 'none', { sw: 4 }));
  s.add(circle(32, 40, 4.5, C.armor), poly([[30, 42], [34, 42], [35, 51], [29, 51]], C.armor));
});
// Kim cương: viên ngọc cắt mặt cyan (tiền hiếm / sắp theo độ hiếm).
icon('gem', (s) => {
  s.add(s.glow(32, 32, 30, C.cyan, 0.45));
  const d = [[16, 10], [48, 10], [60, 24], [32, 58], [4, 24]];
  s.add(poly(d, C.cyan, { sw: 4 }));
  s.add(poly([[4, 24], [60, 24], [32, 58]], CY_D, { sw: 0 }), poly([[16, 10], [24, 24], [32, 10]], '#B8F7FF', { sw: 0 }), poly([[40, 24], [32, 58], [48, 10], [60, 24]], '#0E6F8A', { sw: 0, op: 0.6 }));
  s.add(poly(d, 'none', { sw: 4 }));
  s.add(polyline([[4, 24], [60, 24]], C.ink, 2), polyline([[16, 10], [24, 24], [32, 58], [40, 24], [48, 10]], C.ink, 2), polyline([[24, 24], [32, 10], [40, 24]], C.ink, 2));
  s.add(line(12, 22, 18, 14, C.white, 2.5));
});
// Âm thanh bật / tắt: loa giáp + sóng (bật) hoặc dấu X cam (tắt).
const speaker = (s) => {
  s.add(poly([[6, 24], [18, 24], [32, 10], [32, 54], [18, 40], [6, 40]], C.steelL, { sw: 4 }));
  s.add(poly([[18, 32], [32, 32], [32, 54], [18, 40]], C.steel, { sw: 0 }), poly([[6, 24], [18, 24], [32, 10], [32, 54], [18, 40], [6, 40]], 'none', { sw: 4 }));
};
icon('sound_on', (s) => {
  s.add(s.glow(32, 32, 30, C.cyan, 0.3));
  speaker(s);
  for (const r of [10, 20]) s.add(path(`M${36 + r * 0.2} ${32 - r} A${r} ${r} 0 0 1 ${36 + r * 0.2} ${32 + r}`, 'none', { sw: 7, stroke: C.ink }), path(`M${36 + r * 0.2} ${32 - r} A${r} ${r} 0 0 1 ${36 + r * 0.2} ${32 + r}`, 'none', { sw: 3.5, stroke: C.cyan }));
});
icon('sound_off', (s) => {
  speaker(s);
  s.add(line(40, 22, 58, 42, C.ink, 9), line(58, 22, 40, 42, C.ink, 9), line(40, 22, 58, 42, C.orange, 4.5), line(58, 22, 40, 42, C.orange, 4.5));
});
// Đồng ý / huỷ / quay lại: dấu tích, chữ X, mũi tên trái — khối vát dày.
icon('ok', (s) => {
  s.add(s.glow(32, 32, 30, C.lime, 0.4));
  const ck = [[6, 34], [16, 24], [26, 34], [48, 10], [58, 20], [26, 54]];
  s.add(poly(ck, C.lime, { sw: 4 }), poly([[26, 34], [48, 10], [58, 20], [26, 54]], LIME_D, { sw: 0 }), poly(ck, 'none', { sw: 4 }));
  s.add(line(10, 34, 16, 28, C.white, 2, { op: 0.8 }));
});
icon('close', (s) => {
  s.add(s.glow(32, 32, 30, C.orange, 0.38));
  const x = [[8, 18], [18, 8], [32, 22], [46, 8], [56, 18], [42, 32], [56, 46], [46, 56], [32, 42], [18, 56], [8, 46], [22, 32]];
  s.add(poly(x, C.orange, { sw: 4 }), poly([[32, 22], [46, 8], [56, 18], [42, 32], [56, 46], [46, 56], [32, 42]], ORANGE_D, { sw: 0 }), poly(x, 'none', { sw: 4 }));
});
icon('back', (s) => {
  s.add(s.glow(32, 32, 30, C.cyan, 0.32));
  const a = [[4, 32], [28, 8], [28, 22], [58, 22], [58, 42], [28, 42], [28, 56]];
  s.add(poly(a, C.cyan, { sw: 4 }), poly([[4, 32], [58, 32], [58, 42], [28, 42], [28, 56]], CY_D, { sw: 0 }), poly(a, 'none', { sw: 4 }));
});
// Mạng / chờ mạng: cột ăng-ten + 2 cung sóng.
icon('net', (s) => {
  s.add(s.glow(32, 30, 30, C.cyan, 0.32));
  s.add(poly([[26, 58], [32, 26], [38, 58]], C.steel, { sw: 3.5 }), line(28, 46, 36, 46, C.ink, 2.5));
  s.add(poly(ngon(32, 24, 6, 6), C.cyan, { sw: 3 }));
  for (const r of [13, 22]) {
    s.add(path(`M${32 - r} ${24 + r * 0.3} A${r} ${r} 0 0 1 ${32 - r * 0.3} ${24 - r * 0.95}`, 'none', { sw: 6, stroke: C.ink }), path(`M${32 - r} ${24 + r * 0.3} A${r} ${r} 0 0 1 ${32 - r * 0.3} ${24 - r * 0.95}`, 'none', { sw: 3, stroke: C.cyan }));
    s.add(path(`M${32 + r} ${24 + r * 0.3} A${r} ${r} 0 0 0 ${32 + r * 0.3} ${24 - r * 0.95}`, 'none', { sw: 6, stroke: C.ink }), path(`M${32 + r} ${24 + r * 0.3} A${r} ${r} 0 0 0 ${32 + r * 0.3} ${24 - r * 0.95}`, 'none', { sw: 3, stroke: C.cyan }));
  }
});
// Đội trưởng: vương miện giáp 3 mũi, ngọc cyan giữa.
icon('crown', (s) => {
  s.add(s.glow(32, 36, 30, C.gold, 0.4));
  const cr = [[6, 20], [20, 32], [32, 10], [44, 32], [58, 20], [52, 50], [12, 50]];
  s.add(poly(cr, C.gold, { sw: 4 }), poly([[32, 10], [44, 32], [58, 20], [52, 50], [32, 50]], GOLD_D, { sw: 0 }), poly(cr, 'none', { sw: 4 }));
  s.add(rect(12, 50, 40, 8, C.orange, { sw: 3.5 }));
  s.add(poly([[32, 30], [38, 38], [32, 46], [26, 38]], C.cyan, { sw: 2.5 }));
});
// Chỗ an toàn / lưu: trạm sạc lục giác + tia sét lime.
icon('save', (s) => {
  s.add(s.glow(32, 32, 30, C.lime, 0.36));
  s.add(poly(ngon(32, 32, 26, 6), C.armor, { sw: 4 }), poly(ngon(32, 32, 26, 6), 'none', { sw: 2, stroke: C.lime }));
  s.add(poly([[36, 8], [18, 36], [30, 36], [26, 56], [46, 26], [34, 26]], C.lime, { sw: 3.5 }));
  s.add(line(30, 16, 24, 26, C.white, 2, { op: 0.8 }));
});
// Cốt truyện: cuộn giấy giáp có trục thép hai đầu.
icon('story', (s) => {
  s.add(s.glow(32, 32, 30, C.gold, 0.3));
  s.add(rect(14, 12, 36, 40, '#E8D9B0', { sw: 4 }), rect(32, 12, 18, 40, '#C9B78A'), rect(14, 12, 36, 40, 'none', { sw: 4 }));
  for (const y of [22, 30, 38]) s.add(line(20, y, 44, y, C.ink, 2.5));
  for (const y of [10, 54]) s.add(rect(8, y - 4, 48, 8, C.steel, { sw: 3.5, rx: 2 }), circle(8, y, 4, C.gold, { sw: 2.5 }), circle(56, y, 4, C.gold, { sw: 2.5 }));
});

// ---------------------------------------------------------------- NÚT HUD MÊ CUNG
// Tạm dừng: 2 thanh giáp vát (khác pause cũ của icons_core: có glow + mặt tối).
icon('hud_pause', (s) => {
  s.add(s.glow(32, 32, 30, C.cyan, 0.3));
  for (const x of [12, 36]) {
    const b = [[x + 3, 8], [x + 13, 8], [x + 16, 11], [x + 16, 53], [x + 13, 56], [x + 3, 56], [x, 53], [x, 11]];
    s.add(poly(b, C.steelHi, { sw: 4 }), poly([[x + 8, 8], [x + 13, 8], [x + 16, 11], [x + 16, 53], [x + 13, 56], [x + 8, 56]], C.steelL, { sw: 0 }), poly(b, 'none', { sw: 4 }));
  }
});
// Đèn lồng: đèn lồng thép khung lục giác, lõi lửa vàng.
icon('lantern', (s) => {
  s.add(s.glow(32, 36, 30, C.gold, 0.55));
  s.add(path('M24 10 Q32 0 40 10', 'none', { sw: 6, stroke: C.ink }), path('M24 10 Q32 0 40 10', 'none', { sw: 2.5, stroke: C.steelL }));
  s.add(poly([[20, 10], [44, 10], [48, 16], [16, 16]], C.steel, { sw: 3.5 }));
  const body = [[18, 16], [46, 16], [52, 34], [46, 52], [18, 52], [12, 34]];
  s.add(poly(body, '#FFE88A', { sw: 4 }), poly([[32, 16], [46, 16], [52, 34], [46, 52], [32, 52]], C.gold, { sw: 0 }), poly(body, 'none', { sw: 4 }));
  s.add(line(26, 16, 24, 52, C.ink, 2.5), line(38, 16, 40, 52, C.ink, 2.5));
  s.add(path('M32 24 Q40 34 32 44 Q24 34 32 24Z', C.orange, { sw: 2 }), path('M32 30 Q35 36 32 41 Q29 36 32 30Z', C.white, { sw: 0 }));
  s.add(poly([[18, 52], [46, 52], [42, 58], [22, 58]], C.steel, { sw: 3.5 }));
});
// Dùng / tương tác: găng tay giáp chạm vào tia sáng.
icon('interact', (s) => {
  s.add(s.glow(40, 22, 26, C.cyan, 0.45));
  const glove = [[10, 58], [10, 36], [16, 30], [20, 30], [20, 14], [26, 10], [30, 14], [30, 28], [34, 26], [40, 28], [44, 32], [48, 34], [50, 40], [46, 52], [40, 58]];
  s.add(poly(glove, BLUE, { sw: 4 }), poly([[30, 28], [34, 26], [40, 28], [44, 32], [48, 34], [50, 40], [46, 52], [40, 58], [30, 58]], '#1E48B8', { sw: 0 }), poly(glove, 'none', { sw: 4 }));
  s.add(line(30, 28, 30, 40, C.ink, 2), line(40, 28, 40, 40, C.ink, 2));
  s.add(rect(10, 52, 30, 8, C.steel, { sw: 3 }));
  s.add(poly(star(48, 12, 10, 3.5, 4), C.cyan, { sw: 2 }), circle(48, 12, 2.2, C.white));
});
// Gợi ý: la bàn giáp, kim chỉ cam (thay ? và 💡 — đúng ý "chỉ đường").
icon('hint', (s) => {
  s.add(s.glow(32, 32, 30, C.gold, 0.38));
  s.add(poly(ngon(32, 32, 26, 8, -90 + 22.5), C.steel, { sw: 4 }), poly(ngon(32, 32, 20, 8, -90 + 22.5), C.armor, { sw: 3 }));
  s.add(poly([[32, 12], [38, 32], [32, 36], [26, 32]], C.orange, { sw: 2.5 }), poly([[32, 52], [38, 32], [32, 28], [26, 32]], C.steelHi, { sw: 2.5 }));
  s.add(circle(32, 32, 3.5, C.gold, { sw: 2 }));
});
// Giúp bạn (🤝): hai nắm găng giáp đấm chạm nhau (cam trái, xanh phải) + chớp sáng lime.
const fist = (dir, fill, dark) => {
  const X = (x) => (dir > 0 ? x : 64 - x);
  const f = [[X(10), 30], [X(28), 30], [X(31), 33], [X(31), 49], [X(28), 52], [X(10), 52]];
  return [
    rect(dir > 0 ? 2 : 54, 33, 8, 16, C.steel, { sw: 3 }),
    poly(f, fill, { sw: 3.5 }),
    poly([[X(10), 42], [X(31), 42], [X(31), 49], [X(28), 52], [X(10), 52]], dark, { sw: 0 }),
    poly(f, 'none', { sw: 3.5 }),
    ...[36, 41, 46].map((y) => line(X(22), y, X(31), y, C.ink, 2)),
    line(X(13), 34, X(20), 34, C.white, 2, { op: 0.7 }),
  ];
};
icon('help', (s) => {
  s.add(s.glow(32, 32, 30, C.lime, 0.4));
  s.add(...fist(1, C.orange, ORANGE_D), ...fist(-1, BLUE, '#1E48B8'));
  s.add(poly(star(32, 16, 11, 3.5, 4), C.lime, { sw: 2 }), circle(32, 16, 2, C.white));
  for (const [x1, y1, x2, y2] of [[20, 14, 14, 8], [44, 14, 50, 8], [32, 56, 32, 62]]) s.add(line(x1, y1, x2, y2, C.lime, 3));
});

// IN-38 lô 1: 18 icon thay emoji (Balo, so Chiến lực, NPC) — Docs/design/ICON-REDESIGN.md.
addUiLot1(icon);
// Full HD lô 1 (Heather K-154): vẽ lại 6 nút HUD cùng tên khung (viền sáng, hình to, ít chi tiết nhỏ).
addUiFullHd(icon);
// 0.9.8 màn bản đồ to: hình mục "Chú ý" + Tí Tách (Heather K-251231-783).
addUiNotes(icon);

// Ghim (K-251231-849, thay emoji 📌 ở kệ ghim): đinh ghim thép chéo, mũ cam vát góc, kim cyan.
icon('pin', (s) => {
  s.add(s.glow(32, 30, 30, C.orange, 0.35));
  const cap = [[18, 6], [46, 6], [50, 11], [46, 18], [18, 18], [14, 11]];
  const neck = [[23, 18], [41, 18], [43, 32], [21, 32]];
  const base = [[16, 32], [48, 32], [53, 38], [48, 44], [16, 44], [11, 38]];
  s.add(g('translate(1 -1) rotate(38 32 32) translate(3.2 3.2) scale(0.9)', [
    poly([[28.5, 44], [35.5, 44], [32, 64]], C.cyan, { sw: 3 }),
    poly(neck, C.steel, { sw: 3.5 }), poly([[32, 18], [41, 18], [43, 32], [32, 32]], C.armor, { sw: 0 }), poly(neck, 'none', { sw: 3.5 }),
    poly(base, C.orange, { sw: 4 }), poly([[32, 32], [48, 32], [53, 38], [48, 44], [32, 44]], ORANGE_D, { sw: 0 }), poly(base, 'none', { sw: 4 }),
    poly(cap, C.orange, { sw: 4 }), poly([[32, 6], [46, 6], [50, 11], [46, 18], [32, 18]], ORANGE_D, { sw: 0 }), poly(cap, 'none', { sw: 4 }),
    line(20, 10, 28, 10, C.white, 2.2, { op: 0.85 }), line(18, 36.5, 27, 36.5, C.white, 2, { op: 0.7 }),
  ]));
});

cleanDir(`icons/${ATLAS}`);
for (const [n, svg] of Object.entries(files)) writeArt(`icons/${ATLAS}/${n}.svg`, svg);
writeArt(`spec/${ATLAS}.json`, JSON.stringify({ atlas: ATLAS, bundle: 'core' }, null, 2) + '\n');
console.log(`${ATLAS}: ${Object.keys(files).length} icon`);
