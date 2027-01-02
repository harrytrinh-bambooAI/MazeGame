// Hệ chiêu theo dòng (Docs/design/CLASS-SKILL-PROPOSAL.md v1.02, IN-28): 20 icon chiêu MỚI + 7 icon dòng.
// Dom (DES-1), K-251227-109. Gọi từ skills_packs.mjs → cùng atlas icons_skills, 64×64, cùng nét viền #14122B.
// Tên khung = id kebab-case không dấu từ tên chiêu (classKit.json chưa có id; bảng ở Docs/design/CLASS-KIT-ICONS.md).
// Mỗi chiêu một hình bóng riêng (không dựa vào màu); màu theo DÒNG:
//   Thổ nâu-đá · Kim bạc-vàng · Băng lam băng · Nước lam đậm · Sét vàng + tím · Lửa cam-vàng · Gió bạc hà · Thực vật lá-lime.
// Icon dòng = huy hiệu tròn viền kép + 1 ký hiệu lớn (khác khối với icon chiêu để bé biết "đây là dòng, không phải chiêu").
import { C, bolt, circle, ellipse, g, line, ngon, path, poly, polyline, rect, star } from './lib.mjs';

const EARTH = '#B07A4A';
const EARTH_D = '#6E4A2E';
const EARTH_L = '#E0B07A';
const ICE = '#7FE9FF';
const ICE_L = '#DDFBFF';
const WATER = '#2F9BFF';
const WATER_D = '#1B5FC2';
const VOLT = '#B266FF';
const VOLT_L = '#D9B3FF';
const GOLD_L = '#FFF6C8';
const WIND = '#A8FFE6';
const WIND_D = '#3FCFB0';
const STORM = '#3B2C66';

const rad = (d) => (d * Math.PI) / 180;
const diamond = (x, y, rx, ry, fill, o = {}) => poly([[x, y - ry], [x + rx, y], [x, y + ry], [x - rx, y]], fill, o);
/** Nét có viền mực: vẽ nét mực dày rồi nét màu mảnh lên trên. */
const inkLine = (p, color, w = 3.5) => [polyline(p, C.ink, w + 3.5), polyline(p, color, w)];
const inkPath = (d, color, w = 3.5) => [path(d, 'none', { sw: w + 3.5, stroke: C.ink }), path(d, 'none', { sw: w, stroke: color })];
/** Tia sét đặc (đa giác zigzag dày) từ trên xuống. */
const fatBolt = (x, y, h, w, fill) =>
  poly([[x + w * 0.2, y], [x + w, y], [x + w * 0.55, y + h * 0.42], [x + w * 0.95, y + h * 0.42], [x + w * 0.05, y + h], [x + w * 0.35, y + h * 0.55], [x - w * 0.05, y + h * 0.55]], fill, { sw: 2.5 });

export function addClassKitIcons(icon) {
  // ================================================================ SỮA HỘ VỆ · ⛰️ THỔ / ⚔️ KIM
  // Giáp Đá (Thổ 10): áo giáp ngực ghép từ tấm đá nứt, vai đá nhô, ánh cyan hộ vệ ở viền.
  icon('kit_guardian_tho_10', (s) => {
    s.add(s.glow(32, 34, 30, EARTH_L, 0.4));
    const plate = [[14, 14], [24, 10], [32, 16], [40, 10], [50, 14], [54, 28], [46, 30], [46, 54], [18, 54], [18, 30], [10, 28]];
    s.add(poly(plate, EARTH, { sw: 4 }));
    s.add(poly([[32, 16], [40, 10], [50, 14], [54, 28], [46, 30], [46, 54], [32, 54]], EARTH_D, { sw: 0 }));
    s.add(poly(plate, 'none', { sw: 4 }));
    s.add(polyline([[32, 18], [32, 54]], C.ink, 2.5), polyline([[18, 38], [46, 38]], C.ink, 2.5));
    s.add(polyline([[24, 22], [27, 28], [24, 32]], C.ink, 1.8), polyline([[40, 42], [37, 47], [41, 51]], C.ink, 1.8));
    s.add(poly(ngon(32, 30, 6, 6, -90), C.cyan, { sw: 2.5 }), poly(ngon(32, 30, 2.5, 6, -90), C.white, { sw: 0 }));
    s.add(line(21, 42, 21, 50, EARTH_L, 2), line(15, 18, 22, 14, EARTH_L, 2));
  });

  // Tường Đá (Thổ 30): bức tường đá xây so le 3 hàng, đỉnh răng cưa, nằm trên vạch đất; mũi tên địch gãy ở mặt tường.
  icon('kit_guardian_tho_30', (s) => {
    s.add(s.glow(32, 36, 30, EARTH_L, 0.35));
    s.add(poly([[6, 54], [6, 18], [14, 14], [22, 18], [30, 12], [38, 18], [46, 13], [58, 18], [58, 54]], EARTH, { sw: 4 }));
    for (const y of [27, 40]) s.add(line(7, y, 57, y, C.ink, 2.5));
    for (const [x, y1, y2] of [[20, 18, 27], [40, 18, 27], [12, 27, 40], [30, 27, 40], [48, 27, 40], [22, 40, 54], [42, 40, 54]]) s.add(line(x, y1, x, y2, C.ink, 2.5));
    for (const [x, y] of [[8, 29], [32, 29], [24, 42], [44, 42]]) s.add(rect(x, y, 6, 3, EARTH_L));
    s.add(rect(2, 53, 60, 6, EARTH_D, { sw: 2.5 }));
    s.add(poly(star(10, 8, 6, 2, 4, 0), C.white, { sw: 1.2 }));
    s.add(line(2, 4, 7, 7, C.steelL, 2.5));
  });

  // Chém Kim (Kim 40): lưỡi trăng khuyết kim loại khổng lồ quét ngang + 3 mảnh kiếm bay, vòng vùng nét đứt.
  icon('kit_guardian_kim_40', (s) => {
    s.add(s.glow(32, 32, 30, C.gold, 0.35));
    s.add(ellipse(32, 48, 26, 8, 'none', { sw: 2, stroke: C.gold, dash: '4 3' }));
    s.add(path('M6 40 Q14 8 52 8 Q30 16 22 44 Z', C.steelHi, { sw: 3.5 }));
    s.add(path('M12 38 Q20 14 46 10 Q28 18 22 40 Z', C.steelL, { sw: 0 }));
    s.add(path('M10 39 Q16 18 40 11', 'none', { sw: 2, stroke: C.white }));
    s.add(path('M22 44 Q30 22 56 14', 'none', { sw: 2.5, stroke: C.gold }));
    for (const [x, y, a] of [[44, 30, 30], [52, 40, 10], [38, 42, 50]]) s.add(g(`rotate(${a} ${x} ${y})`, poly([[x - 7, y], [x + 5, y - 2.5], [x + 8, y], [x + 5, y + 2.5]], C.steelHi, { sw: 2 })));
    s.add(poly(star(54, 10, 6, 2, 4, 0), C.gold, { sw: 1.2 }));
  });

  // Động Đất (Thổ 40): mặt đất nứt toác hình chữ Z, tảng đá bật lên 2 bên, sao choáng phía trên.
  icon('kit_guardian_tho_40', (s) => {
    s.add(s.glow(32, 40, 30, C.orange, 0.3));
    s.add(poly([[2, 44], [26, 38], [62, 42], [62, 60], [2, 60]], EARTH, { sw: 3.5 }));
    s.add(poly([[28, 38], [22, 46], [30, 50], [24, 60], [38, 60], [34, 50], [42, 46], [36, 39]], C.ink, { sw: 0 }));
    s.add(poly([[30, 42], [27, 46], [33, 50], [30, 57], [33, 57], [37, 50], [32, 46]], C.orange, { sw: 0 }));
    s.add(poly([[6, 36], [14, 26], [22, 30], [20, 40], [8, 42]], EARTH_D, { sw: 3 }), line(10, 32, 16, 29, EARTH_L, 2));
    s.add(poly([[42, 32], [50, 22], [60, 28], [58, 38], [44, 40]], EARTH_D, { sw: 3 }), line(48, 28, 54, 25, EARTH_L, 2));
    s.add(poly([[26, 22], [30, 16], [34, 22], [30, 26]], EARTH, { sw: 2 }));
    for (const [x, y] of [[16, 10], [30, 6], [44, 10]]) s.add(poly(star(x, y, 5, 2, 5, -90), C.gold, { sw: 1.5 }));
  });

  // Núi Chắn (Thổ 50): ngọn núi đá đỉnh tuyết, khiên lục giác hộ vệ gắn trước chân núi, đá vỡ văng 2 bên.
  icon('kit_guardian_tho_50', (s) => {
    s.add(s.glow(32, 36, 30, C.cyan, 0.35));
    s.add(poly([[2, 56], [24, 10], [34, 22], [40, 16], [62, 56]], C.steel, { sw: 4 }));
    s.add(poly([[24, 10], [34, 22], [40, 16], [62, 56], [32, 56]], '#454D62', { sw: 0 }));
    s.add(poly([[2, 56], [24, 10], [34, 22], [40, 16], [62, 56]], 'none', { sw: 4 }));
    s.add(poly([[17, 24], [24, 10], [31, 20], [27, 24], [23, 21]], C.white, { sw: 2 }));
    const hex = ngon(32, 44, 13, 6, -90);
    s.add(poly(hex, '#2F6BFF', { sw: 3.5 }), poly(ngon(32, 44, 8, 6, -90), 'none', { sw: 2, stroke: C.cyan }));
    s.add(poly(star(32, 44, 5, 2, 4, -90), C.white, { sw: 1 }));
    s.add(rect(0, 55, 64, 5, EARTH_D, { sw: 2.5 }));
    for (const [x, y] of [[6, 46], [58, 44]]) s.add(diamond(x, y, 3, 3, EARTH_L, { sw: 1.5 }));
  });

  // ================================================================ KEM PHÁP SƯ · ❄️ BĂNG-NƯỚC / ⚡ SÉT / 🔥 LỬA
  // Tia Băng (Băng 10): ngọn giáo băng dài bay chéo lên phải, vệt sương 3 vạch, bông tuyết nhỏ ở đuôi.
  icon('kit_mage_bang_10', (s) => {
    s.add(s.glow(38, 26, 28, ICE, 0.45));
    for (const [x1, y1, x2, y2] of [[4, 46, 14, 40], [10, 56, 22, 48], [20, 60, 28, 55]]) s.add(line(x1, y1, x2, y2, ICE, 2.5, { op: 0.9 }));
    const sp = [[10, 50], [38, 16], [61, 3], [48, 28], [16, 58]];
    s.add(poly(sp, ICE_L, { sw: 3.5 }));
    s.add(poly([[38, 16], [61, 3], [48, 28], [28, 44]], ICE, { sw: 0 }));
    s.add(poly(sp, 'none', { sw: 3.5 }));
    s.add(line(17, 48, 42, 18, C.white, 2));
    s.add(poly([[22, 44], [14, 40], [18, 48]], ICE, { sw: 1.8 }), poly([[30, 48], [34, 56], [26, 52]], ICE, { sw: 1.8 }));
    s.add(poly(star(12, 56, 7, 2, 6, -90), C.white, { sw: 1.5 }));
  });

  // Tia Sét (Sét 10): quả cầu điện tím-vàng lao chéo, đuôi zigzag phía sau, vòng tia quanh cầu (choáng).
  icon('kit_mage_set_10', (s) => {
    s.add(s.glow(40, 26, 28, VOLT, 0.45));
    s.add(...inkLine(bolt(6, 58, 30, 34, 4, 5, 3), C.gold, 3));
    s.add(...inkLine(bolt(4, 44, 26, 30, 3, 4, 7), VOLT_L, 2));
    s.add(circle(40, 24, 15, VOLT, { sw: 3.5 }), circle(41, 23, 9, C.gold), circle(43, 21, 4, GOLD_L));
    for (let k = 0; k < 5; k++) {
      const a = rad(k * 72 - 60);
      s.add(...inkLine(bolt(40 + Math.cos(a) * 15, 24 + Math.sin(a) * 15, 40 + Math.cos(a) * 23, 24 + Math.sin(a) * 23, 2, 2, k + 1), C.gold, 2));
    }
  });

  // Sét Chuỗi (Sét 20): 4 quái-mục tiêu (lục giác tối) nối bằng tia sét nảy hình chữ W.
  icon('kit_mage_set_20', (s) => {
    s.add(s.glow(32, 32, 30, VOLT, 0.35));
    const nodes = [[8, 16], [22, 48], [42, 18], [56, 48]];
    for (let i = 0; i < 3; i++) s.add(...inkLine(bolt(...nodes[i], ...nodes[i + 1], 4, 3, i + 2), C.gold, 3));
    nodes.forEach(([x, y], i) => {
      s.add(poly(ngon(x, y, 7, 6, -90), C.armor, { sw: 2.5 }), circle(x, y, 3, i === 0 ? GOLD_L : VOLT_L));
    });
    s.add(poly(star(32, 6, 5, 2, 4, 0), C.white, { sw: 1.2 }));
  });

  // Mưa Lửa (Lửa 30): 3 thiên thạch lửa hình giọt rơi thẳng xuống, mặt đất cháy viền cam.
  icon('kit_mage_lua_30', (s) => {
    s.add(s.glow(32, 32, 30, C.orange, 0.45));
    for (const [x, y, r] of [[14, 22, 7], [34, 14, 8], [50, 30, 7]]) {
      s.add(path(`M${x - r} ${y} Q${x - r} ${y - r * 1.4} ${x} ${y - r * 2.6} Q${x + r} ${y - r * 1.4} ${x + r} ${y} A${r} ${r} 0 0 1 ${x - r} ${y} Z`, C.orange, { sw: 3 }));
      s.add(circle(x, y, r * 0.6, C.gold), circle(x + 1, y - 1, r * 0.28, GOLD_L));
    }
    s.add(ellipse(32, 54, 28, 6, C.orange, { op: 0.4 }), ellipse(32, 54, 28, 6, 'none', { sw: 2.5, stroke: C.orange }));
    for (const x of [16, 32, 48]) s.add(path(`M${x - 4} 56 Q${x} 46 ${x + 4} 56 Z`, C.gold, { sw: 1.5 }));
  });

  // Lưới Điện (Sét 30): lưới thoi điện nằm phối cảnh trên mặt đất, nút giao chớp, tia bắn lên ở mép.
  icon('kit_mage_set_30', (s) => {
    s.add(s.glow(32, 40, 30, VOLT, 0.4));
    const D = [[32, 26], [60, 42], [32, 58], [4, 42]];
    s.add(poly(D, STORM, { sw: 3.5, op: 0.9 }), poly(D, 'none', { sw: 3.5 }));
    for (const t of [0.33, 0.66]) {
      const a = [32 + (60 - 32) * t, 26 + 16 * t], b = [4 + 28 * t, 42 + 16 * t];
      const c = [32 - 28 * t, 26 + 16 * t], d = [60 - 28 * t, 42 + 16 * t];
      s.add(line(a[0], a[1], b[0], b[1], C.gold, 2), line(c[0], c[1], d[0], d[1], C.gold, 2));
    }
    s.add(poly(D, 'none', { sw: 2, stroke: VOLT_L }));
    for (const [x, y] of [[32, 42], [23, 37], [41, 37], [23, 47], [41, 47]]) s.add(circle(x, y, 2.5, GOLD_L, { sw: 1 }));
    s.add(...inkLine(bolt(14, 34, 12, 8, 3, 3, 4), C.gold, 2.5), ...inkLine(bolt(50, 34, 54, 6, 3, 3, 5), C.gold, 2.5));
    s.add(poly(star(32, 12, 6, 2, 4, 0), C.white, { sw: 1.2 }));
  });

  // Sóng Nước (Băng-Nước 40): con sóng lớn cuộn bọt trắng, đổ sang phải; giọt nước bắn.
  icon('kit_mage_bang_40', (s) => {
    s.add(s.glow(32, 34, 30, WATER, 0.4));
    s.add(path('M2 58 L2 44 Q8 24 26 14 Q46 6 56 18 Q60 26 52 30 Q46 22 38 26 Q32 30 36 38 Q42 46 62 46 L62 58 Z', WATER, { sw: 3.5 }));
    s.add(path('M2 58 L2 50 Q20 40 36 44 Q46 48 62 46 L62 58 Z', WATER_D, { sw: 0 }));
    s.add(path('M14 30 Q24 16 40 14 Q52 14 54 22', 'none', { sw: 3, stroke: ICE_L }));
    s.add(path('M52 30 Q46 22 38 26 Q32 30 36 38', 'none', { sw: 2.5, stroke: C.white }));
    s.add(path('M2 58 L2 44 Q8 24 26 14 Q46 6 56 18 Q60 26 52 30', 'none', { sw: 3.5 }));
    for (const [x, y, r] of [[58, 10, 2.5], [62, 20, 2], [50, 6, 1.8]]) s.add(circle(x, y, r, ICE_L, { sw: 1.2 }));
    s.add(line(8, 52, 20, 50, ICE, 2), line(40, 54, 52, 53, ICE, 2));
  });

  // Mưa Sét (Sét 40): đám mây giông tím đậm, 3 tia sét đặc giáng xuống vạch đất.
  icon('kit_mage_set_40', (s) => {
    s.add(s.glow(32, 30, 30, VOLT, 0.4));
    s.add(path('M10 24 Q4 24 4 18 Q4 10 14 11 Q18 2 30 4 Q38 0 46 6 Q58 4 60 14 Q62 24 52 24 Z', STORM, { sw: 3.5 }));
    s.add(path('M14 12 Q20 6 28 8', 'none', { sw: 2, stroke: VOLT_L }));
    for (const [x, h] of [[10, 30], [27, 36], [44, 30]]) s.add(fatBolt(x, 22, h, 12, C.gold));
    s.add(line(4, 60, 60, 60, VOLT, 2.5));
    for (const x of [14, 31, 48]) s.add(poly(star(x, 58, 4, 1.5, 4, 0), C.white, { sw: 1 }));
  });

  // Núi Lửa (Lửa 50): núi lửa nâu, miệng phun cột dung nham + đá lửa bay, dòng dung nham chảy.
  icon('kit_mage_lua_50', (s) => {
    s.add(s.glow(32, 22, 30, C.orange, 0.5));
    s.add(poly([[2, 60], [22, 28], [42, 28], [62, 60]], EARTH_D, { sw: 4 }));
    s.add(poly([[22, 28], [42, 28], [48, 38], [36, 36], [32, 44], [26, 34], [18, 34]], C.orange, { sw: 2.5 }));
    s.add(path('M32 44 Q28 52 30 60', 'none', { sw: 4, stroke: C.orange }));
    s.add(path('M24 30 Q18 16 26 4 Q30 14 32 8 Q36 16 40 4 Q46 16 40 30 Z', C.orange, { sw: 3 }));
    s.add(path('M28 30 Q26 20 30 14 Q32 20 36 14 Q38 22 36 30 Z', C.gold, { sw: 0 }));
    for (const [x, y] of [[10, 12], [54, 10], [50, 22]]) s.add(poly(ngon(x, y, 3.5, 5, -90), C.gold, { sw: 1.5 }));
  });

  // Bão Tuyết (Băng 50): bông tuyết 6 nhánh lớn giữa xoáy gió 3 vòng cung, hạt tuyết bay quanh.
  icon('kit_mage_bang_50', (s) => {
    s.add(s.glow(32, 32, 30, ICE, 0.45));
    for (let k = 0; k < 3; k++) {
      const a = rad(k * 120 - 30);
      const x1 = 32 + Math.cos(a) * 26, y1 = 32 + Math.sin(a) * 26;
      const x2 = 32 + Math.cos(a + 1.6) * 26, y2 = 32 + Math.sin(a + 1.6) * 26;
      s.add(...inkPath(`M${x1} ${y1} A26 26 0 0 1 ${x2} ${y2}`, ICE_L, 2.5));
    }
    for (let k = 0; k < 6; k++) {
      const a = rad(k * 60 - 90);
      const ca = Math.cos(a), sa = Math.sin(a);
      s.add(line(32, 32, 32 + ca * 17, 32 + sa * 17, C.ink, 6));
      s.add(line(32, 32, 32 + ca * 17, 32 + sa * 17, C.white, 3));
      for (const sgn of [1, -1]) {
        const b = a + sgn * rad(40);
        s.add(line(32 + ca * 10, 32 + sa * 10, 32 + ca * 10 + Math.cos(b) * 6, 32 + sa * 10 + Math.sin(b) * 6, ICE, 2.5));
      }
    }
    s.add(poly(ngon(32, 32, 5, 6, -90), ICE, { sw: 2 }));
    for (const [x, y] of [[6, 10], [58, 54], [8, 54]]) s.add(poly(star(x, y, 4, 1.5, 6, -90), C.white, { sw: 1 }));
  });

  // Thiên Lôi (Sét 50): một tia sét khổng lồ giáng thẳng từ đỉnh, nổ chớp hình sao ở mặt đất.
  icon('kit_mage_set_50', (s) => {
    s.add(s.glow(32, 32, 32, VOLT, 0.5));
    s.add(ellipse(32, 56, 26, 6, VOLT, { op: 0.4 }), ellipse(32, 56, 26, 6, 'none', { sw: 2.5, stroke: VOLT_L }));
    s.add(poly(star(32, 54, 16, 6, 8, -90), C.gold, { sw: 2.5 }));
    s.add(fatBolt(18, 0, 56, 28, C.gold));
    s.add(poly([[26, 4], [40, 4], [34, 22]], GOLD_L, { sw: 0 }));
    for (const [x, y] of [[8, 14], [56, 18]]) s.add(diamond(x, y, 2.5, 4, VOLT_L, { sw: 1.2 }));
  });

  // ================================================================ BƠ CUNG THỦ · 💨 GIÓ / 🌿 THỰC VẬT
  // Tên Gió (Gió 10): mũi tên nằm ngang, gió cuộn xoắn ốc quanh thân, vạch đẩy lùi ở mũi.
  icon('kit_ranger_gio_10', (s) => {
    s.add(s.glow(34, 32, 30, WIND, 0.4));
    s.add(line(6, 32, 50, 32, C.ink, 7), line(6, 32, 50, 32, '#C9A27A', 3.5));
    s.add(poly([[6, 32], [2, 24], [12, 28]], C.leaf, { sw: 2 }), poly([[6, 32], [2, 40], [12, 36]], C.leaf, { sw: 2 }));
    s.add(poly([[46, 24], [62, 32], [46, 40], [50, 32]], C.steelHi, { sw: 3 }));
    for (const x of [18, 30]) s.add(...inkPath(`M${x} 20 Q${x + 10} 26 ${x + 4} 32 Q${x - 2} 38 ${x + 8} 44`, WIND, 2.5));
    s.add(...inkPath('M44 14 Q56 14 58 8', WIND_D, 2.5), ...inkPath('M44 50 Q56 50 58 56', WIND_D, 2.5));
  });

  // Lốc Xoáy (Gió 30): phễu lốc đứng thẳng, các vòng xoáy hẹp dần xuống đất, lá bị hút vào.
  icon('kit_ranger_gio_30', (s) => {
    s.add(s.glow(32, 32, 30, WIND, 0.4));
    const F = 'M4 8 Q32 0 60 10 Q52 20 44 28 Q36 38 40 48 Q42 56 34 61 Q32 52 28 46 Q20 36 18 26 Q12 16 4 8 Z';
    s.add(path(F, WIND, { sw: 3.5 }));
    s.add(path('M34 6 Q48 6 60 10 Q52 20 44 28 Q36 38 40 48 Q42 56 34 61 Q36 48 34 40 Q38 28 34 6 Z', WIND_D, { sw: 0, op: 0.75 }));
    s.add(path(F, 'none', { sw: 3.5 }));
    for (const [y, w, cx] of [[15, 22, 32], [26, 14, 31], [37, 9, 32], [48, 5, 37]]) s.add(path(`M${cx - w} ${y - 2} Q${cx} ${y + 5} ${cx + w} ${y - 2}`, 'none', { sw: 2.5, stroke: C.ink }));
    s.add(path('M10 10 Q30 6 50 10', 'none', { sw: 2, stroke: C.white, op: 0.8 }));
    for (const [x, y, a] of [[7, 32, 30], [57, 38, -30]]) s.add(g(`rotate(${a} ${x} ${y})`, path(`M${x - 6} ${y} Q${x} ${y - 5} ${x + 6} ${y} Q${x} ${y + 5} ${x - 6} ${y}Z`, C.lime, { sw: 1.8 })));
    s.add(...inkPath('M6 46 Q14 42 22 46', WIND, 2), ...inkPath('M48 54 Q54 50 60 54', WIND, 2));
  });

  // Hạt Nổ (Thực vật 40): hạt dẻ to giữa vụ nổ gai 8 cánh, mảnh vỏ văng ra.
  icon('kit_ranger_thucvat_40', (s) => {
    s.add(s.glow(32, 32, 30, C.lime, 0.4));
    s.add(poly(star(32, 34, 29, 15, 8, -90), C.gold, { sw: 3 }), poly(star(32, 34, 20, 11, 8, -67.5), C.orange, { sw: 0 }));
    s.add(path('M20 34 Q20 50 32 54 Q44 50 44 34 Z', EARTH, { sw: 3 }));
    s.add(path('M32 34 Q44 34 44 34 Q44 50 32 54 Z', EARTH_D, { sw: 0 }));
    s.add(path('M20 34 Q20 50 32 54 Q44 50 44 34 Z', 'none', { sw: 3 }));
    s.add(path('M16 34 Q18 22 32 22 Q46 22 48 34 Z', C.leaf, { sw: 3 }));
    s.add(line(32, 22, 34, 14, C.ink, 4), line(32, 22, 34, 14, C.wood, 2));
    s.add(line(24, 38, 25, 46, EARTH_L, 2));
    for (const [x, y] of [[6, 10], [58, 12], [56, 58]]) s.add(diamond(x, y, 2.5, 2.5, C.leaf, { sw: 1.2 }));
  });

  // Rừng Gai (Thực vật 50): 3 thân gai cong mọc lên từ vòng đất, gai nhọn 2 bên, vòng vùng lime.
  icon('kit_ranger_thucvat_50', (s) => {
    s.add(s.glow(32, 36, 30, C.lime, 0.4));
    s.add(ellipse(32, 54, 28, 7, C.leafD, { op: 0.6 }), ellipse(32, 54, 28, 7, 'none', { sw: 2.5, stroke: C.lime }));
    for (const [x, top, bend] of [[14, 22, -6], [32, 6, 4], [50, 20, 6]]) {
      s.add(path(`M${x - 7} 56 Q${x + bend - 2} ${(56 + top) / 2} ${x + bend * 0.6} ${top} Q${x + bend + 4} ${(56 + top) / 2} ${x + 7} 56 Z`, '#3FAF5E', { sw: 3 }));
      s.add(path(`M${x - 2} 54 Q${x + bend - 1} ${(56 + top) / 2} ${x + bend * 0.6} ${top + 6}`, 'none', { sw: 1.8, stroke: C.lime }));
      for (const t of [0.35, 0.65]) {
        const y = 56 - (56 - top) * t;
        const cx = x + bend * t;
        s.add(poly([[cx - 4, y + 1], [cx - 12, y - 4], [cx - 4, y - 4]], C.lime, { sw: 1.8 }), poly([[cx + 4, y - 1], [cx + 12, y - 6], [cx + 4, y - 6]], C.lime, { sw: 1.8 }));
      }
    }
  });

  // Bão Gió (Gió 50): mắt bão nhìn từ trên, 4 tay xoắn ốc bạc hà, hạt gió bay ra mép.
  icon('kit_ranger_gio_50', (s) => {
    s.add(s.glow(32, 32, 30, WIND, 0.45));
    for (let k = 0; k < 4; k++) {
      const a = rad(k * 90);
      const p = (r, da) => [32 + Math.cos(a + da) * r, 32 + Math.sin(a + da) * r];
      const [x0, y0] = p(6, 0), [x1, y1] = p(18, 0.9), [x2, y2] = p(28, 1.9);
      s.add(...inkPath(`M${x0} ${y0} Q${x1} ${y1} ${x2} ${y2}`, k % 2 ? WIND_D : WIND, 4));
    }
    s.add(circle(32, 32, 7, C.armor, { sw: 3 }), circle(32, 32, 3, WIND));
    for (const [x, y] of [[6, 8], [58, 10], [56, 56], [8, 56]]) s.add(diamond(x, y, 2, 2, C.white, { sw: 1 }));
  });

  // ================================================================ ICON DÒNG (huy hiệu)
  // Khung chung: vòng tròn r=28 nền tối theo dòng, viền mực 4 + vòng trong màu dòng; ký hiệu lớn giữa.
  const badge = (id, dark, accent, draw) =>
    icon(id, (s) => {
      s.add(circle(32, 32, 28, dark, { sw: 4 }));
      s.add(circle(32, 32, 23, 'none', { sw: 2, stroke: accent }));
      s.add(path('M12 22 A22 22 0 0 1 28 10', 'none', { sw: 2, stroke: C.white, op: 0.6 }));
      draw(s);
    });

  // 🔥 Lửa: ngọn lửa 3 lưỡi.
  badge('kit_line_lua', '#5A1E0A', C.orange, (s) => {
    s.add(path('M32 52 Q18 50 18 38 Q18 28 26 20 Q26 28 30 30 Q28 18 36 10 Q36 22 42 26 Q46 30 46 38 Q46 50 32 52 Z', C.orange, { sw: 3 }));
    s.add(path('M32 50 Q24 48 24 40 Q24 34 30 30 Q30 36 34 38 Q36 32 38 30 Q40 36 40 42 Q40 50 32 50 Z', C.gold, { sw: 0 }));
    s.add(path('M32 48 Q28 46 29 42 Q31 40 32 38 Q35 42 35 45 Q35 48 32 48 Z', GOLD_L, { sw: 0 }));
  });

  // ❄️ Băng-Nước: giọt nước lam chứa bông tuyết trắng.
  badge('kit_line_bang', '#0E2E5C', ICE, (s) => {
    s.add(path('M32 10 Q46 28 46 38 A14 14 0 0 1 18 38 Q18 28 32 10 Z', WATER, { sw: 3 }));
    s.add(path('M32 10 Q46 28 46 38 A14 14 0 0 1 32 52 Z', WATER_D, { sw: 0, op: 0.6 }));
    s.add(path('M32 10 Q46 28 46 38 A14 14 0 0 1 18 38 Q18 28 32 10 Z', 'none', { sw: 3 }));
    for (let k = 0; k < 3; k++) {
      const a = rad(k * 60);
      s.add(line(32 - Math.cos(a) * 8, 39 - Math.sin(a) * 8, 32 + Math.cos(a) * 8, 39 + Math.sin(a) * 8, C.white, 2.5));
    }
    s.add(circle(32, 39, 2, ICE_L));
  });

  // ⚡ Sét: tia sét đặc.
  badge('kit_line_set', STORM, VOLT, (s) => {
    s.add(fatBolt(20, 9, 46, 24, C.gold));
    s.add(poly([[26, 11], [38, 11], [33, 22]], GOLD_L, { sw: 0 }));
  });

  // 💨 Gió: 3 vệt gió cuộn đuôi.
  badge('kit_line_gio', '#0F4A44', WIND, (s) => {
    s.add(...inkPath('M12 24 L36 24 Q44 24 44 18 Q44 12 38 13', WIND, 3.5));
    s.add(...inkPath('M12 33 L46 33 Q54 33 54 40 Q54 46 47 45', WIND_D, 3.5));
    s.add(...inkPath('M16 42 L30 42 Q36 42 36 47 Q36 51 31 51', WIND, 3));
  });

  // 🌿 Thực vật: mầm 2 lá có gân.
  badge('kit_line_thucvat', '#123D22', C.lime, (s) => {
    s.add(line(32, 52, 32, 30, C.ink, 6), line(32, 52, 32, 30, C.leaf, 3));
    s.add(path('M32 34 Q16 34 12 20 Q28 16 32 34 Z', C.lime, { sw: 3 }), line(30, 32, 18, 22, C.leafD, 1.8));
    s.add(path('M32 30 Q38 12 54 12 Q52 30 32 30 Z', C.leaf, { sw: 3 }), line(34, 28, 50, 15, C.lime, 1.8));
  });

  // ⚔️ Kim: 2 thanh kiếm bạc bắt chéo, chuôi vàng.
  badge('kit_line_kim', '#2A3045', C.gold, (s) => {
    for (const sgn of [1, -1]) {
      s.add(g(`rotate(${sgn * 45} 32 32)`,
        poly([[29, 8], [32, 4], [35, 8], [35, 40], [29, 40]], C.steelHi, { sw: 2.5 }),
        line(32, 8, 32, 38, C.white, 1.2),
        rect(24, 40, 16, 4, C.gold, { sw: 2 }),
        rect(30, 44, 4, 9, C.wood, { sw: 1.8 }),
      ));
    }
  });

  // ⛰️ Thổ: 2 đỉnh núi đá + vết nứt.
  badge('kit_line_tho', '#3A2615', EARTH_L, (s) => {
    s.add(poly([[10, 48], [26, 16], [34, 30], [40, 22], [54, 48]], EARTH, { sw: 3 }));
    s.add(poly([[26, 16], [34, 30], [40, 22], [54, 48], [32, 48]], EARTH_D, { sw: 0 }));
    s.add(poly([[10, 48], [26, 16], [34, 30], [40, 22], [54, 48]], 'none', { sw: 3 }));
    s.add(poly([[21, 26], [26, 16], [31, 25], [27, 28]], EARTH_L, { sw: 1.5 }));
    s.add(polyline([[24, 48], [27, 40], [24, 34]], C.ink, 2));
  });

  // ⇄ Học chéo (K-260101-337, US-103K L8, một ô ở Kho chiêu, hiện 36 px): huy hiệu khiên (nghề này) và bình thuốc
  // (nghề kia), hai mũi tên vòng trao chiêu. Một huy hiệu tối hình sáng, một huy hiệu sáng hình tối để còn tách nhau khi khoá mất màu.
  icon('kit_cross_learn', (s) => drawCross(s));
}

function drawCross(s) {
  const arrow = (d, tip, color) => [path(d, 'none', { sw: 11, stroke: C.ink }), poly(tip, color, { sw: 3 }), path(d, 'none', { sw: 5.5, stroke: color })];
  s.add(...arrow('M35 7 Q54 6 54 19', [[45, 18], [63, 18], [54, 29]], C.gold), ...arrow('M29 57 Q10 58 10 45', [[1, 46], [19, 46], [10, 35]], C.gold));
  s.add(circle(20, 20, 17.5, C.cyan, { sw: 3 }), circle(20, 20, 14.5, '#12306E'), circle(44, 44, 17.5, C.leaf, { sw: 3 }), circle(44, 44, 14.5, '#C9FF8A'));
  s.add(poly([[20, 8], [30, 12], [29, 23], [20, 32], [11, 23], [10, 12]], C.white, { sw: 2.5 }), poly([[20, 12], [26, 14.5], [25.5, 22], [20, 27.5]], C.cyan, { sw: 0 }));
  s.add(path('M40 32 H48 V39 L55 52 Q56 56 52 56 H36 Q32 56 33 52 L40 39 Z', C.white, { sw: 2.5 }), path('M38.5 45 H49.5 L53 52 Q53.5 54 51 54 H37 Q34.5 54 35 52 Z', C.toxic, { sw: 0 }), rect(37.5, 29.5, 13, 4.5, C.wood, { sw: 2 }));
}
