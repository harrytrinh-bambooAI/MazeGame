// Icon Trấn Phái K-251231-732 · Dom (DES-1), 31/12/2026. Gọi cuối phần icon trong skills_packs.mjs → atlas icons_skills, 64×64, viền mực #14122B.
// 1) 3 huy hiệu hàng Kho chiêu còn thiếu: kit_line_doc, kit_line_yduoc, kit_line_talent (cùng khung tròn với class_kit_icons.mjs).
// 2) 11 chiêu phụ của Hộ vệ (4), Pháp sư (3), Xạ thủ (4): tên khung = id chiêu `tal_…` (kitIconFrame lấy khung cùng id trước).
//    Mỗi chiêu một hình bóng riêng theo tác dụng (behavior trong talents.json), không dựa vào màu.
import { C, circle, ellipse, g, line, ngon, path, poly, rect, star } from './lib.mjs';
import { inkLine, inkPath } from './weapon_skill_icons_k395.mjs';

const ICE = '#7FE9FF', ICE_L = '#DDFBFF', ICE_D = '#2F9BFF';
const EARTH = '#B07A4A', EARTH_D = '#6E4A2E', EARTH_L = '#E0B07A';
const BLUE = '#2F6BFF', BLUE_D = '#1E48B8';
const LIME = '#B6F03C', PINK = '#FF4F9A', VIO = '#B266FF', GOLD_L = '#FFF6C8';
const FOE = '#7A4FD0', FOE_D = '#4B2E8A';

/** Quái máy: khối lục giác tím, khe mắt đỏ. */
const foe = (x, y, r) => g(null,
  poly(ngon(x, y, r, 6, 0), FOE, { sw: 2.8 }),
  poly([[x - r * 0.95, y], [x + r * 0.95, y], [x + r * 0.5, y + r * 0.82], [x - r * 0.5, y + r * 0.82]], FOE_D, { sw: 0 }),
  poly(ngon(x, y, r, 6, 0), 'none', { sw: 2.8 }),
  rect(x - r * 0.55, y - r * 0.3, r * 1.1, r * 0.38, C.eye, { sw: 1.6 }));
const hit = (x, y, r, col = C.gold) => poly(star(x, y, r, r * 0.42, 4, -90), col, { sw: 2 });
const bolt4 = (x, y, r) => [circle(x, y, r, C.orange, { sw: 3 }), circle(x + r * 0.12, y - r * 0.1, r * 0.62, C.gold, { sw: 0 }), circle(x + r * 0.2, y - r * 0.2, r * 0.28, GOLD_L, { sw: 0 })];
/** Đầu mũi tên đặc, chĩa theo góc a (độ). */
const head = (x, y, r, a, col) => g(`translate(${x} ${y}) rotate(${a})`, poly([[r, 0], [-r * 0.8, -r * 0.85], [-r * 0.35, 0], [-r * 0.8, r * 0.85]], col, { sw: 2.6 }));

export function addTalentSkillIcons(icon) {
  // ============================================================ HUY HIỆU HÀNG
  const badge = (id, dark, accent, draw) =>
    icon(id, (s) => {
      s.add(circle(32, 32, 28, dark, { sw: 4 }));
      s.add(circle(32, 32, 23, 'none', { sw: 2, stroke: accent }));
      s.add(path('M12 22 A22 22 0 0 1 28 10', 'none', { sw: 2, stroke: C.white, op: 0.6 }));
      draw(s);
    });
  // Độc: bình thuốc tam giác cổ thép, thuốc lime sôi bong bóng.
  badge('kit_line_doc', '#25360F', LIME, (s) => {
    s.add(poly([[27, 14], [37, 14], [37, 27], [49, 47], [46, 51], [18, 51], [15, 47], [27, 27]], '#3B4250', { sw: 3 }));
    s.add(poly([[24.5, 35], [39.5, 35], [46, 46.5], [44, 48.5], [20, 48.5], [18, 46.5]], LIME, { sw: 0 }));
    s.add(rect(23, 11, 18, 5, C.steelHi, { sw: 2.5 }));
    s.add(circle(28, 42, 3.4, C.white, { sw: 0 }), circle(37, 43.5, 2.4, C.white, { sw: 0 }), circle(32, 28, 2.8, LIME, { sw: 0 }));
  });
  // Y dược: chữ thập năng lượng hồng, lõi trắng.
  badge('kit_line_yduoc', '#45152F', PINK, (s) => {
    const cr = (r, w, col, o) => poly([[32 - w, 32 - r], [32 + w, 32 - r], [32 + w, 32 - w], [32 + r, 32 - w], [32 + r, 32 + w], [32 + w, 32 + w], [32 + w, 32 + r], [32 - w, 32 + r], [32 - w, 32 + w], [32 - r, 32 + w], [32 - r, 32 - w], [32 - w, 32 - w]], col, o);
    s.add(cr(19, 7, PINK, { sw: 3 }), cr(12, 2.6, C.white, { sw: 0 }));
  });
  // Trấn Phái: ngôi sao vàng (dấu ⭐ của tab Trấn Phái) trên 2 vạch cấp bậc.
  badge('kit_line_talent', '#2E1F5C', C.gold, (s) => {
    s.add(poly([[14, 38], [32, 50], [50, 38], [50, 45], [32, 57], [14, 45]], C.steelHi, { sw: 2.6 }));
    const st = star(32, 28, 19, 8, 5, -90);
    s.add(poly(st, C.gold, { sw: 3 }), poly([st[0], st[1], [32, 28], st[9]], GOLD_L, { sw: 0 }));
  });

  // ============================================================ HỘ VỆ
  // Lao Cứu (dash): nắm đấm giáp lao sang phải, vệt gió sau, 2 quái văng lên / xuống.
  icon('tal_guardian_he1_f0', (s) => {
    s.add(s.glow(36, 32, 28, C.cyan, 0.4));
    s.add(...inkLine([[2, 22], [16, 22]], C.cyan, 4), ...inkLine([[2, 42], [16, 42]], C.cyan, 4), ...inkLine([[2, 32], [12, 32]], C.white, 3));
    s.add(poly([[16, 21], [28, 18], [28, 46], [16, 43]], BLUE_D, { sw: 3 }));
    s.add(poly([[27, 17], [45, 15], [52, 21], [52, 43], [45, 49], [27, 47]], BLUE, { sw: 3.2 }));
    s.add(line(36, 25, 52, 25, C.ink, 2.4), line(36, 32, 52, 32, C.ink, 2.4), line(36, 39, 52, 39, C.ink, 2.4), line(31, 21, 43, 19.5, C.white, 2.2));
    s.add(poly([[30, 42], [44, 38], [48, 43], [45, 49], [31, 50]], C.steelHi, { sw: 2.8 }));
    s.add(foe(55, 9, 8), foe(56, 55, 8));
  });
  // Neo Bạn (khiên che bạn): khiên lớn cắm đất phía trước, bạn nhỏ đứng nép sau.
  icon('tal_guardian_he1_f1', (s) => {
    s.add(s.glow(32, 34, 30, C.cyan, 0.35));
    s.add(line(4, 57, 60, 57, C.ink, 7), line(5, 57, 59, 57, C.steelL, 3.4));
    s.add(poly([[6, 55], [8, 38], [26, 38], [28, 55]], C.orange, { sw: 3 }));
    s.add(circle(17, 27, 10, C.steelHi, { sw: 3 }), rect(11, 24, 13, 5, C.cyan, { sw: 1.8 }));
    s.add(poly([[33, 8], [46, 4], [59, 8], [59, 38], [46, 57], [33, 38]], BLUE, { sw: 3.2 }), poly([[46, 4], [59, 8], [59, 38], [46, 57]], BLUE_D, { sw: 0 }), poly([[33, 8], [46, 4], [59, 8], [59, 38], [46, 57], [33, 38]], 'none', { sw: 3.2 }));
    s.add(circle(46, 17, 4, 'none', { sw: 3, stroke: C.gold }), line(46, 21, 46, 42, C.gold, 3.4), path('M37 32 Q39 42 46 42 Q53 42 55 32', 'none', { sw: 3.4, stroke: C.gold }));
  });
  // Núi Trấn (vòng băng làm chậm): núi băng nặng đè giữa vòng băng trên đất.
  icon('tal_guardian_he2_f0', (s) => {
    s.add(s.glow(32, 40, 30, ICE, 0.4));
    s.add(ellipse(32, 47, 29, 12, ICE_D, { sw: 3 }), ellipse(32, 47, 22, 8, 'none', { sw: 2.2, stroke: ICE_L, dash: '5 3' }));
    s.add(poly([[13, 47], [32, 5], [51, 47], [32, 52]], ICE, { sw: 3.2 }), poly([[32, 5], [51, 47], [32, 52]], ICE_D, { sw: 0 }));
    s.add(poly([[32, 5], [40, 23], [35, 20], [32, 26], [28, 20], [24, 23]], C.white, { sw: 2.2 }));
    s.add(poly([[13, 47], [32, 5], [51, 47], [32, 52]], 'none', { sw: 3.2 }));
  });
  // Đất Trói (bẫy trói): 2 vuốt đá trồi lên kẹp chặt một quái.
  icon('tal_guardian_he2_f1', (s) => {
    s.add(s.glow(32, 36, 28, C.orange, 0.3));
    s.add(foe(32, 30, 14));
    s.add(path('M10 54 Q-2 24 20 8 Q14 26 25 33 L27 42 L26 54 Z', EARTH, { sw: 3 }), path('M54 54 Q66 24 44 8 Q50 26 39 33 L37 42 L38 54 Z', EARTH, { sw: 3 }));
    s.add(path('M10 40 Q9 24 15 17', 'none', { sw: 2.4, stroke: EARTH_L }), path('M54 40 Q55 24 49 17', 'none', { sw: 2.4, stroke: EARTH_L }));
    s.add(poly([[4, 60], [9, 46], [20, 51], [32, 46], [44, 51], [55, 46], [60, 60]], EARTH_D, { sw: 3 }));
  });

  // ============================================================ PHÁP SƯ
  // Băng Chắn (tường băng): bức tường gạch băng, đạn lửa đập vào vỡ tung.
  icon('tal_mage_he1_f0', (s) => {
    s.add(s.glow(40, 32, 28, ICE, 0.4));
    s.add(poly([[28, 9], [57, 5], [60, 58], [28, 58]], ICE, { sw: 3.2 }));
    s.add(poly([[28, 9], [57, 5], [57.4, 12], [28, 16]], C.white, { sw: 0 }));
    s.add(line(28, 25, 58, 23, C.ink, 2.6), line(28, 42, 59, 41, C.ink, 2.6), line(43, 7, 43, 24, C.ink, 2.6), line(37, 25, 37, 42, C.ink, 2.6), line(50, 24, 50, 41, C.ink, 2.6), line(44, 42, 44, 58, C.ink, 2.6));
    s.add(poly([[28, 9], [57, 5], [60, 58], [28, 58]], 'none', { sw: 3.2 }));
    s.add(...inkLine([[2, 33], [12, 33]], C.orange, 4));
    s.add(poly(star(21, 33, 14, 6, 7, 0), C.orange, { sw: 2.6 }), circle(21, 33, 4.5, GOLD_L, { sw: 0 }));
  });
  // Mưa Phép (3 đợt cột sáng): vòng phép trên cao, 3 cột sáng chéo dội xuống nổ sao.
  icon('tal_mage_he1_f1', (s) => {
    s.add(s.glow(32, 30, 30, C.gold, 0.35));
    for (const [x, y] of [[8, 41], [27, 52], [46, 41]]) {
      s.add(poly([[x + 6, 12], [x + 16, 12], [x + 8, y], [x - 2, y]], C.gold, { sw: 2.8 }), line(x + 10, 15, x + 3, y - 2, GOLD_L, 2.6));
    }
    s.add(ellipse(34, 11, 27, 8, VIO, { sw: 3 }), ellipse(34, 11, 17, 4, 'none', { sw: 2, stroke: C.white }));
    s.add(hit(11, 47, 10, C.white), hit(30, 55, 8.5, C.white), hit(49, 47, 10, C.white));
  });
  // Cầu Nảy (nảy 3 lần): cầu lửa lớn dội zigzag giữa các quái.
  icon('tal_mage_he1_f2', (s) => {
    s.add(s.glow(46, 18, 20, C.orange, 0.6));
    s.add(...inkLine([[5, 20], [18, 44], [31, 20], [44, 44], [48, 24]], C.orange, 4.6));
    s.add(foe(18, 52, 9), foe(31, 10, 8), foe(45, 53, 9));
    s.add(...bolt4(50, 19, 11));
  });

  // ============================================================ XẠ THỦ
  // Bẫy Dây (trói con đầu tiên): bàn chân quái giẫm vào bẫy, dây leo quấn 2 vòng quanh cổ chân, ghì vào cọc.
  icon('tal_ranger_he1_f0', (s) => {
    s.add(s.glow(26, 34, 28, C.lime, 0.35));
    s.add(ellipse(26, 54, 25, 8, C.leafD, { sw: 3 }));
    s.add(poly([[13, 2], [35, 2], [33, 30], [44, 42], [44, 53], [5, 53], [5, 42], [15, 30]], FOE, { sw: 3.2 }), poly([[28, 3.5], [33.5, 3.5], [31.5, 31], [42.5, 43], [42.5, 51.5], [32, 51.5]], FOE_D, { sw: 0 }));
    for (const x of [5, 18.5, 32]) s.add(poly([[x, 45], [x + 12, 45], [x + 6, 60]], C.white, { sw: 2.6 }));
    s.add(...inkPath('M32 31 Q48 34 55 24', C.lime, 4.4));
    s.add(...inkPath('M11 20 Q24 28 37 20', C.lime, 5.2), ...inkPath('M11 30 Q24 38 37 30', C.lime, 5.2));
    s.add(poly([[50, 13], [55.5, 6], [61, 13], [60, 58], [55.5, 63], [51, 58]], C.wood, { sw: 2.8 }), ...inkLine([[50, 25], [61, 22]], C.lime, 4));
  });
  // Gai Rào (bãi gai làm chậm): hàng rào 2 cọc, 2 dây gai lớn bắt chéo.
  icon('tal_ranger_he1_f1', (s) => {
    s.add(s.glow(32, 36, 28, C.lime, 0.3));
    for (const x of [6, 48]) s.add(poly([[x, 14], [x + 5, 5], [x + 10, 14], [x + 10, 59], [x, 59]], C.wood, { sw: 3 }));
    for (const d of [[[10, 20], [54, 48]], [[10, 48], [54, 20]]]) {
      const [[x1, y1], [x2, y2]] = d;
      const a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a), ny = Math.cos(a), ux = Math.cos(a), uy = Math.sin(a);
      for (const [t, k] of [[0.2, 1], [0.35, -1], [0.68, 1], [0.83, -1]]) {
        const x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
        s.add(poly([[x - ux * 4.5, y - uy * 4.5], [x + nx * 13 * k, y + ny * 13 * k], [x + ux * 4.5, y + uy * 4.5]], C.lime, { sw: 2.2 }));
      }
      s.add(...inkLine(d, C.leaf, 5));
    }
    s.add(hit(32, 34, 8, C.lime));
  });
  // Phát Xuyên (xuyên mọi quái trên đường thẳng): mũi tên thẳng đâm xuyên 3 tấm giáp quái liên tiếp.
  icon('tal_ranger_he2_f0', (s) => {
    s.add(s.glow(54, 32, 18, C.lime, 0.5));
    s.add(...inkLine([[1, 32], [14, 32]], C.white, 5));
    for (const x of [14, 28, 42]) s.add(ellipse(x, 32, 6.5, 24, FOE, { sw: 3 }), ellipse(x, 32, 2.8, 7, FOE_D, { sw: 1.8 }), ...inkLine([[x + 1, 32], [x + 8, 32]], C.white, 5));
    s.add(poly([[63, 32], [46, 19], [50, 32], [46, 45]], C.lime, { sw: 3 }));
  });
  // Tên Nảy (nảy 3 lần): mũi tên gấp khúc chữ W, sao va ở mỗi điểm nảy.
  icon('tal_ranger_he2_f1', (s) => {
    s.add(s.glow(48, 16, 20, C.lime, 0.45));
    s.add(...inkLine([[5, 14], [18, 50], [32, 24], [44, 50], [54, 20]], C.lime, 5));
    s.add(head(56, 13, 11, -72, C.white));
    s.add(hit(18, 53, 9), hit(32, 19, 9), hit(44, 53, 9));
  });
}
