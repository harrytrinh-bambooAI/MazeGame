// Icon nghề DƯỢC SĨ (hệ Độc dược + Y dược) cho 0.9.7 · thẻ S97-05 (K-251231-652) · Heather (DES-2), 31/12/2026.
// Nguồn: GAMEPLAY-NEXT-PLAN §0B.1 (3 vũ khí) + §0B.2 (10 chiêu) + §3.3 / 3.4 (màu, "vui, không đáng sợ") ·
//        TRAN-PHAI-ASCENDANCY v1.07 §Dược Sĩ (13 nút) · SPRINT-097 S97-05 (dấu độc / 💤 trên quái) · PD-656..660.
// Cùng luật họ hình với icon Sát Thủ (assassin_icons_s96.mjs, K-395 / K-519): icon = HỌ HÌNH theo hệ × hành vi.
//   H-Độc dược = bình tròn + bong bóng có điểm sáng + vạc; lime axit + xám than (PLAN 3.4 bộ Pháp Chế Bong Bóng).
//   H-Y dược   = bình tròn + tim / dấu cộng + vòng sáng; hồng đào + trắng (PLAN 3.4 bộ Thầy Thuốc Đom Đóm).
//   Không đầu lâu, không máu, không mặt đau (PLAN 3.3). Màu nghề: Dom S97-04 chưa chốt → TẠM theo PLAN 3.4.
// Tên khung (64×64, atlas icons_skills) đặt TẠM theo mẫu Sát Thủ, Dev đổi tên khung dễ nếu id thật khác:
//   atk_<vũ khí> · kit_alchemist_<doc|y>_<mốc> · tp_alchemist_<id nút, '.' → '_'> · mark_poison (độc) · mark_sleep (💤).
// Icon buff trên đầu bạn: dùng lại kit_alchemist_y_10 / y_20 / y_30 (3 bình buff), không thêm khung.
// Gọi sau addAssassinIcons trong skills_packs.mjs. Không đổi khung nào của nghề cũ.
import { C, circle, ellipse, g, line, path, poly, star } from './lib.mjs';
import { rad, inkLine, inkPath } from './weapon_skill_icons_k395.mjs';

const DOC = { l: '#F2FFC4', c: '#C6F53A', m: '#86C81E', d: '#3B4250', k: '#262B36' };
const YD = { l: '#FFFFFF', c: '#FF9DB0', m: '#FF6F91', d: '#B23E68', p: '#FFD2BE' };
const GLASS = '#DDF1FF';
const CORK = '#C98A4B';
const BODY = '#59627A'; // xám than sáng hơn một nấc để thân vạc / ống không chìm vào nền thẻ tối
const ZZ = '#BFD9FF';

// ---------------------------------------------------------------- họ hình Dược
/** Bong bóng: tròn màu, viền mực, chấm sáng trên trái. */
const bubble = (x, y, r, col = DOC.c, op = 0.95, sw = 2.2) => g(null,
  circle(x, y, r, col, { sw, op }),
  ellipse(x - r * 0.36, y - r * 0.38, r * 0.3, r * 0.2, C.white, { sw: 0, op: 0.85 }));
/** Bình tròn đáy cầu: thân màu (thuốc), cổ thủy tinh, nút bần; rot độ quanh tâm thân. */
const flask = (x, y, r, liq = DOC.c, rot = 0) => g(`rotate(${rot} ${x} ${y})`,
  poly([[x - r * 0.32, y - r * 0.7], [x - r * 0.32, y - r * 1.45], [x + r * 0.32, y - r * 1.45], [x + r * 0.32, y - r * 0.7]], GLASS, { sw: 2.6 }),
  poly([[x - r * 0.42, y - r * 1.45], [x - r * 0.42, y - r * 1.85], [x + r * 0.42, y - r * 1.85], [x + r * 0.42, y - r * 1.45]], CORK, { sw: 2.4 }),
  circle(x, y, r, liq, { sw: 2.8 }),
  path(`M${x - r * 0.92} ${y - r * 0.1} Q${x} ${y - r * 0.42} ${x + r * 0.92} ${y - r * 0.1}`, 'none', { sw: 1.6, stroke: C.white, op: 0.7 }),
  ellipse(x - r * 0.42, y - r * 0.5, r * 0.2, r * 0.13, C.white, { sw: 0, op: 0.9 }),
  circle(x + r * 0.3, y + r * 0.3, r * 0.14, C.white, { sw: 0, op: 0.6 }));
/** Vạc: thân xám than, miệng elip có nước thuốc, 2 chân. */
const cauldron = (x, y, s, liq = DOC.c) => g(null,
  line(x - s * 0.62, y + s * 0.55, x - s * 0.78, y + s * 0.95, C.ink, 5), line(x + s * 0.62, y + s * 0.55, x + s * 0.78, y + s * 0.95, C.ink, 5),
  path(`M${x - s} ${y - s * 0.1} Q${x - s * 1.02} ${y + s * 0.85} ${x} ${y + s * 0.85} Q${x + s * 1.02} ${y + s * 0.85} ${x + s} ${y - s * 0.1}Z`, BODY, { sw: 2.8 }),
  path(`M${x - s * 0.78} ${y + s * 0.2} Q${x - s * 0.7} ${y + s * 0.62} ${x - s * 0.3} ${y + s * 0.7}`, 'none', { sw: 2, stroke: '#A3AEC4' }),
  ellipse(x, y - s * 0.1, s * 1.08, s * 0.3, '#8C97AD', { sw: 2.8 }),
  ellipse(x, y - s * 0.1, s * 0.86, s * 0.2, liq, { sw: 0 }));
/** Ống phun bong bóng: thân ống xám than viền sáng + bầu chứa lime + vòi neon + tay cầm; hướng a độ (0 = sang phải). */
const blaster = (x, y, L, a = 0, col = DOC.c) => g(`translate(${x} ${y}) rotate(${a})`,
  poly([[L * 0.12, L * 0.08], [L * 0.32, L * 0.08], [L * 0.24, L * 0.46], [L * 0.04, L * 0.46]], DOC.k, { sw: 2.4 }),
  poly([[0, -L * 0.16], [L * 0.86, -L * 0.12], [L * 0.86, L * 0.12], [0, L * 0.16]], BODY, { sw: 2.8 }),
  line(L * 0.06, -L * 0.05, L * 0.8, -L * 0.04, '#9AA5BB', 2),
  poly([[L * 0.84, -L * 0.18], [L * 1.04, -L * 0.2], [L * 1.04, L * 0.2], [L * 0.84, L * 0.18]], col, { sw: 2.4 }),
  circle(L * 0.42, -L * 0.34, L * 0.22, col, { sw: 2.6 }), ellipse(L * 0.35, -L * 0.42, L * 0.07, L * 0.045, C.white, { sw: 0 }),
  line(L * 0.42, -L * 0.14, L * 0.42, -L * 0.12, C.ink, 4));
/** Tim (Y dược). */
const heart = (x, y, s, col = YD.m, sw = 2.8) => path(
  `M${x} ${y + s * 0.9} C${x - s * 1.25} ${y + s * 0.1} ${x - s * 1.1} ${y - s * 0.95} ${x - s * 0.45} ${y - s * 0.95} C${x - s * 0.15} ${y - s * 0.95} ${x} ${y - s * 0.7} ${x} ${y - s * 0.45} ` +
  `C${x} ${y - s * 0.7} ${x + s * 0.15} ${y - s * 0.95} ${x + s * 0.45} ${y - s * 0.95} C${x + s * 1.1} ${y - s * 0.95} ${x + s * 1.25} ${y + s * 0.1} ${x} ${y + s * 0.9}Z`, col, { sw });
/** Dấu cộng dày (lớp / hồi). */
const plus = (x, y, r, col = C.white) => poly([[x - r * 0.35, y - r], [x + r * 0.35, y - r], [x + r * 0.35, y - r * 0.35], [x + r, y - r * 0.35], [x + r, y + r * 0.35], [x + r * 0.35, y + r * 0.35],
  [x + r * 0.35, y + r], [x - r * 0.35, y + r], [x - r * 0.35, y + r * 0.35], [x - r, y + r * 0.35], [x - r, y - r * 0.35], [x - r * 0.35, y - r * 0.35]], col, { sw: 2 });
/** Chữ Z viền mực. */
const zee = (x, y, s, col = ZZ, w = 3) => inkLine([[x - s, y - s], [x + s, y - s], [x - s, y + s], [x + s, y + s]], col, w);
/** Nổ "bụp": sao nhiều cánh tròn + lõi trắng. */
const pop = (x, y, r, col = DOC.c, n = 10) => [poly(star(x, y, r, r * 0.62, n, -90), col, { sw: 2.4 }), circle(x, y, r * 0.38, C.white, { sw: 0, op: 0.9 })];
/** Mũi tên dày từ (x1,y1) tới (x2,y2). */
const arrow = (x1, y1, x2, y2, col, w = 3.4) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 7;
  const tip = [[x2, y2], [x2 - Math.cos(a - 0.5) * h, y2 - Math.sin(a - 0.5) * h], [x2 - Math.cos(a + 0.5) * h, y2 - Math.sin(a + 0.5) * h]];
  return [...inkLine([[x1, y1], [x2 - Math.cos(a) * 4, y2 - Math.sin(a) * 4]], col, w), poly(tip, col, { sw: 2.2 })];
};
/** Đồng hồ cát nhỏ. */
const glass = (x, y, s, col = YD.l) => g(null,
  poly([[x - s, y - s * 1.3], [x + s, y - s * 1.3], [x, y], [x + s, y + s * 1.3], [x - s, y + s * 1.3], [x, y]], col, { sw: 2.2 }),
  poly([[x - s * 0.55, y + s * 1.25], [x + s * 0.55, y + s * 1.25], [x, y + s * 0.45]], DOC.c, { sw: 0 }),
  line(x - s * 1.25, y - s * 1.35, x + s * 1.25, y - s * 1.35, C.ink, 3), line(x - s * 1.25, y + s * 1.35, x + s * 1.25, y + s * 1.35, C.ink, 3));
/** Khiên tròn đầu. */
const shield = (x, y, s, col = YD.l, rim = YD.m) => g(null,
  path(`M${x} ${y - s} L${x + s * 0.9} ${y - s * 0.65} Q${x + s * 0.9} ${y + s * 0.55} ${x} ${y + s} Q${x - s * 0.9} ${y + s * 0.55} ${x - s * 0.9} ${y - s * 0.65}Z`, col, { sw: 3 }),
  path(`M${x} ${y - s * 0.7} L${x + s * 0.62} ${y - s * 0.45} Q${x + s * 0.62} ${y + s * 0.4} ${x} ${y + s * 0.7}`, 'none', { sw: 2.2, stroke: rim }));
/** Giày chạy (tốc độ). */
const boot = (x, y, s, col = YD.l, trim = YD.m) => g(null,
  poly([[x - s * 0.55, y - s], [x + s * 0.1, y - s], [x + s * 0.1, y - s * 0.1], [x + s * 0.85, y + s * 0.25], [x + s * 0.95, y + s * 0.7], [x - s * 0.6, y + s * 0.7]], col, { sw: 3 }),
  line(x - s * 0.55, y - s * 0.55, x + s * 0.1, y - s * 0.55, trim, 2.4),
  line(x - s * 0.6, y + s * 0.5, x + s * 0.95, y + s * 0.5, DOC.d, 2.6));
/** Vòng vùng trên đất (elip đứt). */
const zone = (x, y, rx, ry, col) => [ellipse(x, y, rx, ry, col, { sw: 0, op: 0.35 }), ellipse(x, y, rx, ry, 'none', { sw: 4.5, stroke: C.ink }), ellipse(x, y, rx, ry, 'none', { sw: 2, stroke: col, dash: '5 3' })];
/** Kiếm nhỏ thẳng đứng (sức mạnh / sát thương). */
const sword = (x, y, L, col = YD.l) => g(null,
  poly([[x - L * 0.09, y + L * 0.2], [x - L * 0.09, y - L * 0.55], [x, y - L * 0.72], [x + L * 0.09, y - L * 0.55], [x + L * 0.09, y + L * 0.2]], col, { sw: 2.4 }),
  line(x - L * 0.26, y + L * 0.22, x + L * 0.26, y + L * 0.22, C.ink, 5.5), line(x - L * 0.26, y + L * 0.22, x + L * 0.26, y + L * 0.22, YD.m, 2.4),
  line(x, y + L * 0.24, x, y + L * 0.42, C.ink, 5), line(x, y + L * 0.24, x, y + L * 0.42, CORK, 2.4));

// Hướng bố cục chốt sau khi đo (h652work/search.py): xoay / lật cả hình để mọi cặp với toàn atlas < ngưỡng Vừa 73,7 %.
const LAT = 'matrix(-1 0 0 1 64 0)';
const TURN = {
  atk_cauldron: LAT,
  atk_potion_flask: LAT,
  kit_alchemist_doc_20: LAT,
  kit_alchemist_doc_40: LAT,
  kit_alchemist_doc_50: LAT,
  kit_alchemist_y_30: LAT,
  kit_alchemist_y_40: LAT,
  tp_alchemist_ht1_1: LAT,
  tp_alchemist_loi1_1: LAT,
  tp_alchemist_loi1_2: LAT,
  tp_alchemist_loi1_f0: LAT,
  tp_alchemist_vk3_1: LAT,
};

export function addAlchemistIcons(icon0) {
  const icon = (id, draw) => icon0(id, (s) => { draw(s); if (TURN[id]) s.body = [g(TURN[id], ...s.body)]; });
  // ============================================================ VŨ KHÍ (đòn J) · atk_<vũ khí>
  // Bình Ném: bình lime nghiêng bay theo vòng cung đứt, bong bóng "bụp" ở cuối.
  icon('atk_potion_flask', (s) => {
    s.add(s.glow(22, 40, 24, DOC.c, 0.35));
    s.add(path('M24 26 Q38 2 56 30', 'none', { sw: 2.4, stroke: C.white, dash: '4 4', op: 0.8 }));
    s.add(...pop(54, 40, 9, C.gold));
    s.add(flask(20, 42, 13, DOC.c, -25));
    s.add(bubble(44, 54, 4), bubble(58, 54, 3));
  });
  // Vạc Thuốc: vạc xám than to, nước lime, 3 bong bóng bay lên, muôi khuấy.
  icon('atk_cauldron', (s) => {
    s.add(s.glow(32, 26, 28, DOC.c, 0.35));
    s.add(...inkLine([[44, 6], [36, 32]], CORK, 3.2));
    s.add(cauldron(32, 40, 22));
    s.add(bubble(22, 22, 6), bubble(34, 12, 4.5), bubble(14, 10, 3.5));
  });
  // Ống Phun Bong Bóng: ống neon chéo lên phải, chùm 5 bong bóng phun ra.
  icon('atk_bubble_blaster', (s) => {
    s.add(s.glow(46, 18, 22, DOC.c, 0.35));
    s.add(blaster(8, 52, 36, -35));
    for (const [x, y, r] of [[40, 24, 5], [49, 17, 4.2], [55, 26, 3.6], [52, 8, 3.2], [60, 14, 2.8]]) s.add(bubble(x, y, r));
  });

  // ============================================================ 10 CHIÊU · kit_alchemist_<doc|y>_<mốc>
  // 10 Độc · Bong Bóng Ngủ Gật: bong bóng lime to, trong có Zz.
  icon('kit_alchemist_doc_10', (s) => {
    s.add(s.glow(30, 34, 30, DOC.c, 0.4));
    s.add(bubble(30, 36, 22, DOC.m, 0.9, 3));
    s.add(...zee(26, 38, 6, DOC.k, 3.2), ...zee(42, 20, 4, ZZ, 2.6));
    s.add(bubble(54, 50, 5));
  });
  // 10 Y dược · Bình Sức Mạnh: bình hồng + kiếm trắng dựng lên, mũi tên tăng.
  icon('kit_alchemist_y_10', (s) => {
    s.add(s.glow(26, 40, 26, YD.c, 0.4));
    s.add(sword(46, 34, 44));
    s.add(flask(24, 44, 14, YD.c));
    s.add(...arrow(10, 22, 10, 6, YD.l, 3));
  });
  // 20 Độc · Độc Truyền Nhiễm: 3 bong bóng nối nhau bằng cung nhảy.
  icon('kit_alchemist_doc_20', (s) => {
    s.add(s.glow(32, 36, 30, DOC.m, 0.35));
    s.add(...inkPath('M14 48 Q22 24 32 36', DOC.c, 2.6), ...inkPath('M32 36 Q42 14 52 22', DOC.c, 2.6));
    s.add(bubble(12, 50, 9), bubble(32, 38, 7.5), bubble(52, 20, 6.5));
    s.add(poly([[56, 12], [60, 8], [61, 14]], DOC.c, { sw: 2 }));
  });
  // 20 Y dược · Bình Chạy Nhanh: giày trắng + bình hồng nhỏ, vệt chạy hồng.
  icon('kit_alchemist_y_20', (s) => {
    s.add(s.glow(36, 36, 26, YD.c, 0.4));
    s.add(...inkLine([[4, 30], [20, 30]], YD.c, 2.6), ...inkLine([[2, 42], [18, 42]], YD.c, 2.6), ...inkLine([[6, 54], [20, 54]], YD.c, 2.6));
    s.add(boot(38, 38, 20));
    s.add(flask(50, 18, 8, YD.c));
  });
  // 30 Độc · Độc Tích Lớp: tháp 3 bong bóng chồng lớp + cộng.
  icon('kit_alchemist_doc_30', (s) => {
    s.add(s.glow(28, 36, 28, DOC.c, 0.35));
    s.add(bubble(28, 50, 12), bubble(28, 30, 10, DOC.m), bubble(28, 14, 8, DOC.l));
    s.add(plus(52, 20, 8, C.gold));
  });
  // 30 Y dược · Bình Giáp: khiên trắng viền hồng, bình hồng đứng trước.
  icon('kit_alchemist_y_30', (s) => {
    s.add(s.glow(32, 30, 28, YD.c, 0.35));
    s.add(shield(38, 28, 22));
    s.add(flask(20, 46, 12, YD.c));
  });
  // 40 Độc · Vạc Bong Bóng Lớn: vùng elip lime đứt trên đất, vạc nhỏ giữa, bong bóng rải.
  icon('kit_alchemist_doc_40', (s) => {
    s.add(...zone(32, 46, 29, 13, DOC.c));
    s.add(cauldron(32, 36, 12));
    for (const [x, y, r] of [[12, 30, 5], [52, 28, 5.5], [22, 14, 4], [44, 10, 3.5], [8, 48, 3.5], [56, 48, 3.5]]) s.add(bubble(x, y, r));
  });
  // 40 Y dược · Phước Vô Tận: tim lớn hồng với vòng vô cực trắng, 2 tim nhỏ bay quanh.
  icon('kit_alchemist_y_40', (s) => {
    s.add(s.glow(32, 32, 30, YD.c, 0.4));
    s.add(heart(32, 34, 22));
    s.add(...inkPath('M20 30 C20 22 30 22 32 30 C34 38 44 38 44 30 C44 22 34 22 32 30 C30 38 20 38 20 30Z', YD.l, 2.6));
    s.add(heart(10, 12, 6, YD.p, 2.2), heart(54, 10, 5, YD.c, 2.2));
  });
  // 50 Độc · Dịch Bùng Phát: nổ "bụp" lime lớn giữa, bong bóng văng ra 5 hướng.
  icon('kit_alchemist_doc_50', (s) => {
    s.add(s.glow(32, 32, 30, DOC.c, 0.45));
    s.add(...pop(32, 34, 20, DOC.c, 12));
    for (const a of [-90, -18, 54, 126, 198]) { const c = Math.cos(rad(a)), n = Math.sin(rad(a)); s.add(bubble(32 + c * 25, 34 + n * 25, 5, DOC.m)); }
    s.add(circle(32, 34, 5, DOC.d, { sw: 1.8 }));
  });
  // 50 Y dược · Mưa Thuốc Thần: mây trắng, 3 bình hồng nhỏ rơi xuống.
  icon('kit_alchemist_y_50', (s) => {
    s.add(s.glow(32, 22, 28, YD.c, 0.35));
    s.add(path('M10 26 Q6 14 18 13 Q22 4 32 7 Q42 2 46 12 Q58 12 56 24 Q54 30 46 28 H18 Q10 30 10 26Z', YD.l, { sw: 3 }));
    s.add(flask(16, 46, 6.5, YD.c, -15), flask(33, 54, 6.5, YD.m), flask(50, 44, 6.5, YD.c, 15));
    s.add(...inkLine([[24, 34], [22, 40]], YD.c, 2), ...inkLine([[42, 34], [40, 40]], YD.c, 2));
  });

  // ============================================================ CÂY TRẤN PHÁI · tp_alchemist_<id>
  // loi1.1 Độc Gần (range +): bong bóng + mũi tên dài vươn ra xa, 2 vạch tầm.
  icon('tp_alchemist_loi1_1', (s) => {
    s.add(s.glow(18, 44, 22, DOC.c, 0.35));
    s.add(bubble(16, 46, 11));
    s.add(...arrow(26, 36, 56, 8, DOC.c, 3.2));
    s.add(line(36, 34, 44, 42, C.white, 2.4), line(44, 26, 52, 34, C.white, 2.4));
  });
  // loi1.2 Độc Nảy (jumps +1): bong bóng nảy 2 lần trên đất, cộng.
  icon('tp_alchemist_loi1_2', (s) => {
    s.add(s.glow(30, 40, 26, DOC.m, 0.35));
    s.add(line(4, 56, 60, 56, DOC.d, 3));
    s.add(path('M8 54 Q18 26 28 54 Q38 32 48 54', 'none', { sw: 2.4, stroke: DOC.c, dash: '4 3' }));
    s.add(bubble(48, 46, 8), bubble(28, 50, 4, DOC.m));
    s.add(plus(50, 14, 9, DOC.c));
  });
  // loi1.f0 Vạc Độc (vùng độc 5 s): vũng lime trên đất, bong bóng sủi lên, đồng hồ nhỏ.
  icon('tp_alchemist_loi1_f0', (s) => {
    s.add(s.glow(30, 44, 28, DOC.c, 0.35));
    s.add(path('M6 48 Q8 38 22 40 Q30 34 42 38 Q58 36 58 46 Q60 56 44 56 Q32 60 20 56 Q4 58 6 48Z', DOC.m, { sw: 2.8 }));
    s.add(bubble(20, 28, 6), bubble(34, 18, 7), bubble(46, 30, 4.5), bubble(28, 46, 3.5, DOC.c));
    s.add(glass(54, 12, 5, DOC.l));
  });
  // loi1.f1 Phước Hồng (vùng hồi cho bạn): vòng hồng trên đất, tim + cộng bay lên.
  icon('tp_alchemist_loi1_f1', (s) => {
    s.add(...zone(32, 48, 28, 11, YD.c));
    s.add(s.glow(32, 26, 22, YD.c, 0.4));
    s.add(heart(32, 28, 14));
    s.add(plus(12, 16, 6), plus(52, 18, 5));
  });
  // loi2.1 Độc Chồng: 2 bong bóng chồng lệch + chồng thêm 1 (mũi tên lên) — dấu lớp.
  icon('tp_alchemist_loi2_1', (s) => {
    s.add(s.glow(30, 36, 28, DOC.c, 0.35));
    s.add(bubble(22, 42, 14, DOC.m), bubble(38, 38, 12));
    s.add(...inkLine([[44, 18], [52, 10], [60, 18]], DOC.c, 3), ...inkLine([[44, 26], [52, 18], [60, 26]], DOC.l, 3));
  });
  // vk1.1 Bình Nhanh (cdr): bình lime + mũi tên vòng hồi chiêu.
  icon('tp_alchemist_vk1_1', (s) => {
    s.add(s.glow(30, 38, 26, DOC.c, 0.35));
    s.add(...inkPath('M12 30 A22 22 0 1 1 22 54', DOC.l, 2.6), poly([[22, 60], [26, 50], [16, 52]], DOC.l, { sw: 2 }));
    s.add(flask(32, 40, 11, DOC.c));
  });
  // vk1.2 Bình Nổ (radius +): bình vỡ giữa nổ "bụp" to, vòng nổ đứt rộng.
  icon('tp_alchemist_vk1_2', (s) => {
    s.add(circle(32, 34, 28, 'none', { sw: 5, stroke: C.ink }), circle(32, 34, 28, 'none', { sw: 2.2, stroke: DOC.c, dash: '5 3' }));
    s.add(...pop(32, 34, 18, DOC.c, 9));
    s.add(flask(32, 38, 7, DOC.m, 20));
  });
  // vk2.1 Vạc Rộng (radius +): vạc giữa, 2 mũi tên trái / phải ra rìa.
  icon('tp_alchemist_vk2_1', (s) => {
    s.add(s.glow(32, 36, 28, DOC.c, 0.3));
    s.add(cauldron(32, 38, 13));
    s.add(...arrow(18, 20, 3, 20, DOC.c, 3.6), ...arrow(46, 20, 61, 20, DOC.c, 3.6));
    s.add(bubble(32, 16, 5));
  });
  // vk2.2 Vạc Lâu (+1 s): vạc + đồng hồ cát.
  icon('tp_alchemist_vk2_2', (s) => {
    s.add(s.glow(24, 40, 24, DOC.c, 0.3));
    s.add(cauldron(24, 40, 15));
    s.add(glass(50, 22, 8));
    s.add(bubble(20, 18, 4.5));
  });
  // vk3.1 Ống Dài: ống phun ngang dài, thước tầm, thêm 1 bong bóng (+).
  icon('tp_alchemist_vk3_1', (s) => {
    s.add(s.glow(44, 28, 22, DOC.c, 0.3));
    s.add(blaster(4, 38, 38, 0));
    s.add(line(6, 56, 58, 56, C.ink, 5), line(6, 56, 58, 56, DOC.l, 2.2), line(58, 51, 58, 61, C.ink, 3));
    s.add(bubble(50, 36, 5), bubble(48, 22, 4));
    s.add(plus(56, 10, 6, DOC.c));
  });
  // ht1.1 Áo Trắng (def +): áo choàng trắng kiểu áo bác sĩ robot, ghim tim hồng.
  icon('tp_alchemist_ht1_1', (s) => {
    s.add(s.glow(32, 34, 28, YD.c, 0.3));
    s.add(poly([[22, 6], [42, 6], [56, 16], [58, 58], [6, 58], [8, 16]], YD.l, { sw: 3 }));
    s.add(poly([[22, 6], [32, 26], [42, 6]], DOC.d, { sw: 2.4 }), line(32, 26, 32, 58, C.ink, 2.4));
    s.add(heart(20, 36, 5, YD.m, 2), rect2(38, 40, 12, 8));
  });
  // ht1.2 Bước Thuốc (speed +): giày trắng với bình hồng gắn cổ giày, vệt bước.
  icon('tp_alchemist_ht1_2', (s) => {
    s.add(s.glow(30, 36, 26, YD.c, 0.3));
    s.add(boot(30, 36, 22, YD.l, DOC.c));
    s.add(flask(14, 18, 6, YD.c), ...inkLine([[44, 14], [58, 14]], YD.c, 2.4), ...inkLine([[48, 24], [60, 24]], YD.c, 2.4));
  });
  // ht1.3 Hồi Thuốc (hồi máu theo thời gian): tim hồng, vòng mũi tên hồi quanh, cộng trắng giữa.
  icon('tp_alchemist_ht1_3', (s) => {
    s.add(s.glow(32, 32, 28, YD.c, 0.35));
    s.add(...inkPath('M10 26 A23 23 0 0 1 50 14', YD.p, 2.6), poly([[54, 8], [54, 20], [44, 16]], YD.p, { sw: 2 }));
    s.add(...inkPath('M54 38 A23 23 0 0 1 14 50', YD.p, 2.6), poly([[10, 56], [10, 44], [20, 48]], YD.p, { sw: 2 }));
    s.add(heart(32, 33, 15));
    s.add(plus(32, 30, 6));
  });

  // ============================================================ DẤU (trên quái)
  // Độc: cụm 3 bong bóng lime (vui, không đầu lâu) trên vệt sủi.
  icon('mark_poison', (s) => {
    s.add(s.glow(32, 34, 30, DOC.c, 0.5));
    s.add(bubble(24, 40, 14), bubble(42, 26, 11, DOC.m), bubble(44, 48, 7));
    s.add(circle(16, 16, 3.5, DOC.l, { sw: 1.8 }));
  });
  // 💤 Ngủ gật: 3 chữ Z xanh nhạt to dần lên phải, bong bóng nhỏ.
  icon('mark_sleep', (s) => {
    s.add(s.glow(32, 32, 30, ZZ, 0.45));
    s.add(...zee(18, 46, 8, ZZ, 3.6), ...zee(36, 28, 7, C.white, 3.2), ...zee(52, 12, 5, ZZ, 2.6));
    s.add(bubble(52, 50, 6, DOC.c));
  });
}

/** Hộp thuốc nhỏ có dấu cộng (túi áo). */
function rect2(x, y, w, h) {
  return g(null, poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], YD.m, { sw: 2.2 }), line(x + w / 2, y + 2, x + w / 2, y + h - 2, C.white, 2), line(x + 2.5, y + h / 2, x + w - 2.5, y + h / 2, C.white, 2));
}
