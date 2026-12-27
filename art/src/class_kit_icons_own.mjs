// Icon RIÊNG cho 15 chiêu đang dùng lại icon chiêu cũ (Harry 27/12 "kiểm tra bộ icon đã đủ cho chiêu mới"). Heather (DES-2), K-251227-154.
// Tên khung = id chiêu trong classKit.json. Cùng atlas icons_skills, 64×64, viền mực #14122B, 2 tông + vệt sáng, quầng màu hệ; mỗi chiêu một hình bóng riêng.
// Chuẩn: Docs/design/CLASS-KIT-ICONS.md. Gọi từ skills_packs.mjs. Dev đổi kitIconFrame ưu tiên khung này nếu có (Designer không sửa src/).
import { C, circle, ellipse, g, line, ngon, path, poly, polyline, rect, star } from './lib.mjs';

const GOLD_D = '#B88400', ORANGE_D = '#B84A00', BLUE = '#2F6BFF', BLUE_D = '#1E48B8';
const ICE = '#7FE9FF', ICE_D = '#2FA8FF', ICE_L = '#DDFBFF';
const EARTH = '#B07A4A', EARTH_D = '#6E4A2E', EARTH_L = '#E0B07A';
const LEAF = '#9BFF3C', LEAF_D = '#2F8F4E', WIND = '#A8FFE6', WIND_D = '#3FCFB0';
const rad = (d) => (d * Math.PI) / 180;
const inkLine = (p, color, w = 3.5) => [polyline(p, C.ink, w + 3.5), polyline(p, color, w)];
const inkPath = (d, color, w = 3.5) => [path(d, 'none', { sw: w + 3.5, stroke: C.ink }), path(d, 'none', { sw: w, stroke: color })];
const block = (pts, fill, dark, darkPts, sw = 4) => [poly(pts, fill, { sw }), darkPts ? poly(darkPts, dark, { sw: 0 }) : null, poly(pts, 'none', { sw })];
/** Mũi tên chéo: đuôi (x1,y1) → mũi (x2,y2). */
const arrow = (x1, y1, x2, y2, col, head = C.steelHi) => {
  const a = Math.atan2(y2 - y1, x2 - x1), hx = Math.cos(a), hy = Math.sin(a);
  const bx = x2 - hx * 9, by = y2 - hy * 9;
  return [...inkLine([[x1, y1], [bx, by]], col, 2.6),
    poly([[x2, y2], [bx - hy * 5, by + hx * 5], [bx + hy * 5, by - hx * 5]], head, { sw: 2 }),
    poly([[x1, y1], [x1 + hx * 7 - hy * 4, y1 + hy * 7 + hx * 4], [x1 + hx * 4, y1 + hy * 4], [x1 + hx * 7 + hy * 4, y1 + hy * 7 - hx * 4]], col, { sw: 1.5 })];
};

export function addClassKitIconsOwn(icon) {
  // Khiên Sao (Kim 10): khiên lục giác thép viền cyan, sao 4 cánh vàng giữa.
  icon('kit_guardian_kim_10', (s) => {
    s.add(s.glow(32, 34, 30, C.cyan, 0.4));
    const hex = ngon(32, 33, 26, 6, -90);
    s.add(...block(hex, C.steelHi, C.steelL, [[32, 7], [54.5, 20], [54.5, 46], [32, 59]]));
    s.add(poly(ngon(32, 33, 19, 6, -90), C.armor, { sw: 3 }), poly(ngon(32, 33, 19, 6, -90), 'none', { sw: 2, stroke: C.cyan }));
    s.add(poly(star(32, 33, 14, 4.5, 4), C.gold, { sw: 2.5 }), circle(32, 33, 2.4, C.white));
  });
  // Lao Kim (Kim 20): mũi giáo thép lao sang phải, vạch tốc độ, tia cyan phía sau.
  icon('kit_guardian_kim_20', (s) => {
    s.add(s.glow(38, 32, 28, C.cyan, 0.4));
    for (const [y, x] of [[18, 6], [32, 2], [46, 10]]) s.add(...inkLine([[x, y], [x + 22, y]], C.cyan, 3));
    s.add(...block([[16, 14], [44, 14], [60, 32], [44, 50], [16, 50], [24, 32]], C.steelHi, C.steelL, [[24, 32], [60, 32], [44, 50], [16, 50]]));
    s.add(poly([[34, 22], [48, 32], [34, 42]], C.gold, { sw: 2.5 }), line(24, 20, 38, 20, C.white, 2, { op: 0.8 }));
  });
  // Khiên Neo (Kim 30): mỏ neo thép đứng trước tấm khiên, vòng cyan.
  icon('kit_guardian_kim_30', (s) => {
    s.add(s.glow(32, 34, 30, C.cyan, 0.35));
    s.add(...block([[10, 12], [54, 12], [54, 40], [32, 58], [10, 40]], C.armor, '#1A2036', [[32, 12], [54, 12], [54, 40], [32, 58]]));
    s.add(circle(32, 16, 6, 'none', { sw: 6.5, stroke: C.ink }), circle(32, 16, 6, 'none', { sw: 3, stroke: C.steelHi }));
    s.add(...inkLine([[32, 22], [32, 50]], C.steelHi, 4), ...inkLine([[22, 28], [42, 28]], C.steelHi, 3.5));
    s.add(...inkPath('M14 40 Q20 54 32 52 Q44 54 50 40', C.steelHi, 4), poly([[10, 40], [18, 36], [16, 46]], C.gold, { sw: 2 }), poly([[54, 40], [46, 36], [48, 46]], C.gold, { sw: 2 }));
  });
  // Hộ Thần Ánh Sáng (Kim 50): vòm sáng vàng toả tia quanh khiên nhỏ cyan.
  icon('kit_guardian_kim_50', (s) => {
    s.add(s.glow(32, 34, 30, C.gold, 0.5));
    for (let k = 0; k < 8; k++) { const a = rad(k * 45 + 22); s.add(...inkLine([[32 + Math.cos(a) * 20, 34 + Math.sin(a) * 20], [32 + Math.cos(a) * 29, 34 + Math.sin(a) * 29]], C.gold, 3)); }
    s.add(poly(ngon(32, 34, 20, 8, -90 + 22.5), '#FFF4C2', { sw: 4 }), poly(ngon(32, 34, 20, 8, -90 + 22.5), 'none', { sw: 2.5, stroke: C.gold }));
    s.add(...block([[32, 18], [44, 24], [44, 38], [32, 50], [20, 38], [20, 24]], BLUE, BLUE_D, [[32, 18], [44, 24], [44, 38], [32, 50]], 3.5));
    s.add(poly(star(32, 34, 8, 2.6, 4), C.cyan, { sw: 1.8 }));
  });
  // Nện Đất (Thổ 20): nắm đấm giáp từ trên đập xuống, nứt đất toả ra, đá văng.
  icon('kit_guardian_tho_20', (s) => {
    s.add(s.glow(32, 46, 30, EARTH_L, 0.4));
    s.add(...inkLine([[4, 56], [20, 50], [28, 58]], C.ink, 2), ...inkLine([[60, 56], [44, 50], [36, 58]], C.ink, 2));
    s.add(poly([[2, 58], [62, 58], [58, 52], [6, 52]], EARTH, { sw: 3.5 }));
    for (const [x, y, r] of [[10, 44, 4], [54, 42, 4.5], [18, 36, 3]]) s.add(poly(ngon(x, y, r, 5), EARTH_L, { sw: 2 }));
    s.add(...block([[16, 6], [48, 6], [52, 14], [52, 36], [44, 46], [20, 46], [12, 36], [12, 14]], C.steelHi, C.steelL, [[32, 6], [48, 6], [52, 14], [52, 36], [44, 46], [32, 46]]));
    for (const x of [24, 32, 40]) s.add(line(x, 30, x, 42, C.ink, 2.5));
    s.add(rect(14, 20, 36, 5, C.orange, { sw: 2.5 }), line(18, 12, 26, 12, C.white, 2.2, { op: 0.8 }));
  });
  // Cầu Lửa (Lửa 10): cầu lửa tròn lõi sáng, 3 lưỡi lửa kéo về góc dưới trái.
  icon('kit_mage_lua_10', (s) => {
    s.add(s.glow(38, 28, 30, C.orange, 0.5));
    for (const [dx, dy] of [[-4, 0], [-8, 12], [6, 14]]) s.add(path(`M${40 + dx} ${26 + dy * 0.2} Q${24 + dx} ${34 + dy} ${6 + dx * 0.5} ${58 - dy * 0.4} Q${30 + dx} ${42} ${44} ${34}Z`, C.orange, { sw: 3 }));
    s.add(circle(40, 26, 18, C.orange, { sw: 4 }), circle(42, 24, 12, C.gold), circle(43, 23, 6, '#FFF6C8'));
    s.add(line(30, 16, 36, 12, C.white, 2.2, { op: 0.8 }));
  });
  // Lửa Nảy (Lửa 20): đường nảy zích-zắc có 3 cầu lửa nhỏ, mũi tên nảy.
  icon('kit_mage_lua_20', (s) => {
    s.add(s.glow(32, 36, 30, C.orange, 0.35));
    s.add(...inkLine([[6, 48], [20, 22], [34, 48], [48, 20], [58, 30]], C.orange, 3));
    for (const [x, y, r] of [[20, 22, 8], [34, 48, 8], [48, 20, 10]]) s.add(circle(x, y, r, C.orange, { sw: 3 }), circle(x + 1, y - 1, r * 0.6, C.gold), circle(x + 1, y - 1, r * 0.28, '#FFF6C8'));
    s.add(ellipse(20, 56, 8, 2.5, C.ink, { op: 0.4 }), ellipse(48, 56, 8, 2.5, C.ink, { op: 0.4 }));
  });
  // Bão Lửa (Lửa 40): lốc lửa hình phễu 4 tầng cong, tàn lửa bay.
  icon('kit_mage_lua_40', (s) => {
    s.add(s.glow(32, 32, 30, C.orange, 0.45));
    const cols = [C.gold, C.orange, C.gold, C.orange];
    [[6, 8, 58, 20], [12, 20, 52, 32], [18, 33, 46, 44], [25, 45, 39, 56]].forEach(([x1, y, x2, h], k) => {
      s.add(poly([[x1, y], [x2, y - 2 * (k % 2)], [x2 - 4, y + 11], [x1 + 5, y + 11]], cols[k], { sw: 3.2 }));
    });
    s.add(poly([[29, 56], [35, 56], [32, 62]], C.orange, { sw: 2.5 }));
    for (const [x, y] of [[4, 22], [58, 40], [8, 50]]) s.add(poly([[x, y - 3], [x + 2.5, y], [x, y + 3], [x - 2.5, y]], C.gold, { sw: 1.5 }));
  });
  // Vòng Băng (Băng 20): vòng 6 mảnh băng nhọn quanh bông tuyết giữa.
  icon('kit_mage_bang_20', (s) => {
    s.add(s.glow(32, 32, 30, ICE, 0.45));
    for (let k = 0; k < 6; k++) { const a = rad(k * 60 - 90), x = 32 + Math.cos(a) * 20, y = 32 + Math.sin(a) * 20; s.add(g(`rotate(${k * 60} ${x} ${y})`, poly([[x, y - 11], [x + 6, y + 4], [x - 6, y + 4]], k % 2 ? ICE : ICE_L, { sw: 3 }))); }
    s.add(circle(32, 32, 20, 'none', { sw: 2, stroke: ICE_D, op: 0.8 }));
    for (let k = 0; k < 3; k++) { const a = rad(k * 60); s.add(...inkLine([[32 - Math.cos(a) * 11, 32 - Math.sin(a) * 11], [32 + Math.cos(a) * 11, 32 + Math.sin(a) * 11]], ICE_L, 3)); }
    s.add(circle(32, 32, 3, C.white));
  });
  // Tường Băng (Băng 30): hàng 3 cột băng nhọn cao thấp trên nền đóng băng.
  icon('kit_mage_bang_30', (s) => {
    s.add(s.glow(32, 38, 30, ICE, 0.4));
    s.add(poly([[4, 58], [60, 58], [56, 52], [8, 52]], ICE_D, { sw: 3.5 }));
    for (const [x, w, h, c] of [[14, 9, 32, ICE], [32, 11, 46, ICE_L], [50, 9, 34, ICE]]) {
      s.add(poly([[x - w, 54], [x, 54 - h], [x + w, 54]], c, { sw: 3.5 }), poly([[x, 54], [x, 54 - h], [x + w, 54]], ICE_D, { sw: 0, op: 0.55 }), poly([[x - w, 54], [x, 54 - h], [x + w, 54]], 'none', { sw: 3.5 }));
      s.add(line(x - w * 0.35, 48, x - w * 0.1, 54 - h * 0.7, C.white, 2, { op: 0.9 }));
    }
  });
  // Tên Xuyên Lá (Thực vật 10): mũi tên xuyên thủng một chiếc lá lớn.
  icon('kit_ranger_thucvat_10', (s) => {
    s.add(s.glow(32, 32, 30, LEAF, 0.4));
    s.add(path('M10 54 Q8 20 38 8 Q56 26 40 52 Q24 62 10 54Z', LEAF, { sw: 4 }), path('M10 54 Q24 34 38 8', 'none', { sw: 3, stroke: LEAF_D }));
    s.add(poly([[26, 30], [38, 38], [26, 46]], LEAF_D, { sw: 0, op: 0.4 }));
    s.add(...arrow(4, 46, 60, 22, C.wood, C.steelHi));
  });
  // Bẫy Dây Leo (Thực vật 20): vòng dây leo có gai thắt thành nút bẫy trên đất.
  icon('kit_ranger_thucvat_20', (s) => {
    s.add(s.glow(32, 36, 30, LEAF, 0.4));
    s.add(ellipse(32, 38, 26, 16, LEAF_D, { sw: 4 }), ellipse(32, 38, 15, 8, C.armor, { sw: 3 }));
    s.add(...inkPath('M10 36 Q22 14 32 38 Q44 12 54 36', LEAF, 4));
    for (let k = 0; k < 6; k++) { const a = rad(k * 60 + 15), x = 32 + Math.cos(a) * 26, y = 38 + Math.sin(a) * 16; s.add(poly([[x - 3, y + 2], [x + Math.cos(a) * 4, y - 9], [x + 3, y + 2]], '#E6FFB0', { sw: 1.8 })); }
    s.add(circle(32, 38, 3, C.eye, { sw: 2 }));
  });
  // Dây Trói (Thực vật 30): thân người giáp xám bị 3 vòng dây leo quấn chặt.
  icon('kit_ranger_thucvat_30', (s) => {
    s.add(s.glow(32, 34, 30, LEAF, 0.4));
    s.add(...block([[20, 8], [44, 8], [48, 26], [44, 58], [20, 58], [16, 26]], C.steel, C.armor, [[32, 8], [44, 8], [48, 26], [44, 58], [32, 58]]));
    for (const y of [20, 34, 48]) s.add(...inkPath(`M12 ${y + 4} Q32 ${y - 8} 52 ${y + 4}`, LEAF, 4.5), poly([[14, y + 4], [10, y - 4], [19, y + 1]], '#E6FFB0', { sw: 1.6 }));
    s.add(poly([[50, 8], [58, 14], [52, 20]], LEAF, { sw: 2 }));
  });
  // Tên Chẻ Ba (Gió 20): 3 mũi tên xoè quạt từ một điểm, vệt gió bạc hà.
  icon('kit_ranger_gio_20', (s) => {
    s.add(s.glow(34, 32, 30, WIND, 0.45));
    s.add(...inkPath('M6 50 Q14 36 8 22', WIND_D, 2.5));
    for (const [x2, y2] of [[58, 10], [60, 32], [56, 54]]) s.add(...arrow(10, 32, x2, y2, WIND_D, WIND));
    s.add(circle(10, 32, 4, C.steelHi, { sw: 2.5 }));
  });
  // Mưa Tên Gió (Gió 40): 4 mũi tên rơi chéo xuống vòng gió xoáy trên đất.
  icon('kit_ranger_gio_40', (s) => {
    s.add(s.glow(32, 42, 30, WIND, 0.4));
    s.add(ellipse(32, 52, 26, 8, WIND, { sw: 3.5, op: 0.9 }), ellipse(32, 52, 14, 4, 'none', { sw: 2.5, stroke: WIND_D }));
    for (const [x, y] of [[14, 36], [28, 40], [42, 34], [54, 42]]) s.add(...arrow(x - 8, y - 30, x, y, WIND_D, WIND));
    s.add(...inkPath('M6 22 Q12 14 22 18', WIND, 2.5));
  });
}
