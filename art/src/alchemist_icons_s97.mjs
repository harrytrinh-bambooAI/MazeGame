// Icon nghề DƯỢC SĨ (hệ Độc dược + Y dược) cho 0.9.7 · thẻ S97-05 (K-251231-652) · Heather (DES-2), 31/12/2026.
// K-251231-665 (S97-06): vẽ lại tông "anh hùng ngầu" (giáp thép, năng lượng) + thêm mark_stun (sao choáng quái, K-643).
// Nguồn: GAMEPLAY-NEXT-PLAN §0B.1 (3 vũ khí) + §0B.2 (10 chiêu) + §3.3 / 3.4 (màu, "vui, không đáng sợ") ·
//        TRAN-PHAI-ASCENDANCY v1.07 §Dược Sĩ (13 nút) · SPRINT-097 S97-05 (dấu độc / 💤 trên quái) · PD-656..660.
// Cùng luật họ hình với icon Sát Thủ (assassin_icons_s96.mjs, K-395 / K-519): icon = HỌ HÌNH theo hệ × hành vi.
//   K-665 (Harry: phong cách "anh hùng ngầu" — siêu nhân / robot / giáp kim loại, KHÔNG dễ thương; thắng chữ "vui" PLAN 3.3):
//   H-Độc dược = ống thuốc giáp thép vát cạnh + quả cầu khí độc năng lượng + lò phản ứng; lime axit + xám than.
//   H-Y dược   = ống thuốc giáp + chữ thập năng lượng / khiên vát / giày phản lực; xanh bạc hà + trắng phát sáng (thay hồng pastel).
//   Không đầu lâu, không máu, không mặt đau (PLAN 3.3). Màu nghề: lime #B6F03C theo Dom S97-04 (f3573ce1), K-251231-679; Y dược hồng neon #FF4F9A (K-679 phần C, khớp atlas / chân dung Dom a7c4b702), chỉ là neon nhấn, không tim.
// Tên khung (64×64, atlas icons_skills) đặt TẠM theo mẫu Sát Thủ, Dev đổi tên khung dễ nếu id thật khác:
//   atk_<vũ khí> · kit_alchemist_<doc|y>_<mốc> · tp_alchemist_<id nút, '.' → '_'> · mark_poison (độc) · mark_sleep (💤).
// Icon buff trên đầu bạn: dùng lại kit_alchemist_y_10 / y_20 / y_30 (3 bình buff), không thêm khung.
// Gọi sau addAssassinIcons trong skills_packs.mjs. Không đổi khung nào của nghề cũ.
import { C, circle, ellipse, g, line, path, poly, star } from './lib.mjs';
import { rad, inkLine, inkPath } from './weapon_skill_icons_k395.mjs';

const DOC = { l: '#F2FFC4', c: '#B6F03C', m: '#86C81E', d: '#3B4250', k: '#262B36' };
// Y dược (K-665 tông "anh hùng ngầu"; K-679 phần C: hồng neon #FF4F9A thay bạc hà, khớp Dom a7c4b702): neon nhấn trên giáp tối, không tim.
const YD = { l: '#FFFFFF', c: '#FF4F9A', m: '#D6337A', d: '#7A1F4A', p: '#FFD3E6' };
const STEEL = '#6E7891', STEEL_L = '#A9B4CA', STEEL_HI = '#E4ECF8';
const BODY = '#59627A'; // xám than sáng hơn một nấc để thân lò / ống không chìm vào nền thẻ tối
const ZZ = '#9FD4FF';

// ---------------------------------------------------------------- họ hình Dược (K-665: giáp kim loại, cạnh vát, năng lượng)
/** Quả cầu năng lượng (khí độc / thuốc dạng năng lượng): lõi trắng + vòng plasma, viền mực. */
const bubble = (x, y, r, col = DOC.c, op = 0.95, sw = 2.2) => g(null,
  circle(x, y, r, col, { sw, op }),
  circle(x, y, r * 0.62, 'none', { sw: Math.max(1, r * 0.14), stroke: C.white, op: 0.55 }),
  circle(x, y, r * 0.28, C.white, { sw: 0, op: 0.9 }));
/** Hình chữ nhật vát góc (cạnh sắc kiểu giáp). */
const plate = (x1, y1, x2, y2, k, fill, o = {}) => poly([[x1 + k, y1], [x2 - k, y1], [x2, y1 + k], [x2, y2 - k], [x2 - k, y2], [x1 + k, y2], [x1, y2 - k], [x1, y1 + k]], fill, o);
/** Ống thuốc giáp kim loại: vỏ thép vát góc, cửa sổ thuốc phát sáng, nắp thép + đầu phát năng lượng; rot độ quanh tâm. */
const flask = (x, y, r, liq = DOC.c, rot = 0) => g(`rotate(${rot} ${x} ${y})`,
  poly([[x - r * 0.42, y - r * 1.25], [x - r * 0.3, y - r * 1.7], [x + r * 0.3, y - r * 1.7], [x + r * 0.42, y - r * 1.25]], STEEL_L, { sw: 2.4 }),
  poly([[x, y - r * 2.05], [x + r * 0.22, y - r * 1.75], [x, y - r * 1.6], [x - r * 0.22, y - r * 1.75]], liq, { sw: 1.6 }),
  plate(x - r * 0.78, y - r * 1.3, x + r * 0.78, y + r, r * 0.28, STEEL, { sw: 2.8 }),
  plate(x - r * 0.48, y - r * 0.98, x + r * 0.48, y + r * 0.7, r * 0.16, liq, { sw: 1.8 }),
  line(x - r * 0.26, y - r * 0.8, x - r * 0.26, y + r * 0.45, C.white, Math.max(1.4, r * 0.12), { op: 0.85 }),
  line(x - r * 0.78, y - r * 0.1, x + r * 0.78, y - r * 0.1, C.ink, 2));
/** Lò phản ứng: thân thép vát, khe sáng trên miệng, 2 rãnh tản nhiệt phát sáng, 2 chân. */
const cauldron = (x, y, s, liq = DOC.c) => g(null,
  line(x - s * 0.62, y + s * 0.6, x - s * 0.86, y + s * 0.98, C.ink, 5), line(x + s * 0.62, y + s * 0.6, x + s * 0.86, y + s * 0.98, C.ink, 5),
  poly([[x - s, y - s * 0.1], [x + s, y - s * 0.1], [x + s * 0.88, y + s * 0.62], [x + s * 0.62, y + s * 0.86], [x - s * 0.62, y + s * 0.86], [x - s * 0.88, y + s * 0.62]], BODY, { sw: 2.8 }),
  line(x - s * 0.42, y + s * 0.14, x - s * 0.34, y + s * 0.62, liq, 2.4), line(x + s * 0.42, y + s * 0.14, x + s * 0.34, y + s * 0.62, liq, 2.4),
  circle(x, y + s * 0.38, s * 0.1, STEEL_HI, { sw: 1.4 }),
  plate(x - s * 1.1, y - s * 0.34, x + s * 1.1, y - s * 0.02, s * 0.1, STEEL_L, { sw: 2.6 }),
  poly([[x - s * 0.86, y - s * 0.24], [x + s * 0.86, y - s * 0.24], [x + s * 0.78, y - s * 0.12], [x - s * 0.78, y - s * 0.12]], liq, { sw: 0 }));
/** Ống phun năng lượng: thân thép viền sáng + bình chứa vát góc + vòi neon + tay cầm; hướng a độ (0 = sang phải). */
const blaster = (x, y, L, a = 0, col = DOC.c) => g(`translate(${x} ${y}) rotate(${a})`,
  poly([[L * 0.12, L * 0.08], [L * 0.32, L * 0.08], [L * 0.24, L * 0.46], [L * 0.04, L * 0.46]], DOC.k, { sw: 2.4 }),
  poly([[0, -L * 0.16], [L * 0.86, -L * 0.12], [L * 0.86, L * 0.12], [0, L * 0.16]], BODY, { sw: 2.8 }),
  line(L * 0.06, -L * 0.05, L * 0.8, -L * 0.04, '#9AA5BB', 2),
  poly([[L * 0.84, -L * 0.18], [L * 1.04, -L * 0.26], [L * 1.04, L * 0.26], [L * 0.84, L * 0.18]], col, { sw: 2.4 }),
  plate(L * 0.24, -L * 0.56, L * 0.6, -L * 0.14, L * 0.08, col, { sw: 2.6 }), line(L * 0.32, -L * 0.48, L * 0.32, -L * 0.24, C.white, 2, { op: 0.85 }));
/** Chữ thập năng lượng (Y dược): thập xanh bạc hà viền mực + lõi thập trắng phát sáng. */
const cross = (x, y, s, col = YD.c, sw = 2.8) => g(null,
  plus(x, y, s, col, sw),
  plus(x, y, s * 0.55, C.white, 0));
/** Dấu cộng dày (lớp / hồi). */
const plus = (x, y, r, col = C.white, sw = 2) => poly([[x - r * 0.35, y - r], [x + r * 0.35, y - r], [x + r * 0.35, y - r * 0.35], [x + r, y - r * 0.35], [x + r, y + r * 0.35], [x + r * 0.35, y + r * 0.35],
  [x + r * 0.35, y + r], [x - r * 0.35, y + r], [x - r * 0.35, y + r * 0.35], [x - r, y + r * 0.35], [x - r, y - r * 0.35], [x - r * 0.35, y - r * 0.35]], col, { sw });
/** Chữ Z viền mực (chỉ dùng cho dấu 💤 mark_sleep). */
const zee = (x, y, s, col = ZZ, w = 3) => inkLine([[x - s, y - s], [x + s, y - s], [x - s, y + s], [x + s, y + s]], col, w);
/** Ký hiệu tắt nguồn ⏻ (ngủ gật kiểu robot): cung mở trên + vạch đứng. */
const power = (x, y, r, col = DOC.k, w = 3.4) => [
  path(`M${x - r * 0.62} ${y - r * 0.62} A${r} ${r} 0 1 0 ${x + r * 0.62} ${y - r * 0.62}`, 'none', { sw: w, stroke: col }),
  line(x, y - r * 1.15, x, y - r * 0.1, col, w)];
/** Nổ năng lượng: sao 8 cánh sắc + lõi trắng. */
const pop = (x, y, r, col = DOC.c, n = 8) => [poly(star(x, y, r, r * 0.44, n, -90), col, { sw: 2.4 }), circle(x, y, r * 0.34, C.white, { sw: 0, op: 0.9 })];
/** Mũi tên dày từ (x1,y1) tới (x2,y2). */
const arrow = (x1, y1, x2, y2, col, w = 3.4) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 7;
  const tip = [[x2, y2], [x2 - Math.cos(a - 0.5) * h, y2 - Math.sin(a - 0.5) * h], [x2 - Math.cos(a + 0.5) * h, y2 - Math.sin(a + 0.5) * h]];
  return [...inkLine([[x1, y1], [x2 - Math.cos(a) * 4, y2 - Math.sin(a) * 4]], col, w), poly(tip, col, { sw: 2.2 })];
};
/** Đồng hồ cát nhỏ (khung thép). */
const glass = (x, y, s, col = YD.l) => g(null,
  poly([[x - s, y - s * 1.3], [x + s, y - s * 1.3], [x, y], [x + s, y + s * 1.3], [x - s, y + s * 1.3], [x, y]], col, { sw: 2.2 }),
  poly([[x - s * 0.55, y + s * 1.25], [x + s * 0.55, y + s * 1.25], [x, y + s * 0.45]], DOC.c, { sw: 0 }),
  line(x - s * 1.25, y - s * 1.35, x + s * 1.25, y - s * 1.35, C.ink, 3), line(x - s * 1.25, y + s * 1.35, x + s * 1.25, y + s * 1.35, C.ink, 3));
/** Khiên giáp vát cạnh: thân thép sáng, chữ V năng lượng. */
const shield = (x, y, s, col = STEEL_HI, rim = YD.c) => g(null,
  poly([[x, y - s], [x + s * 0.92, y - s * 0.62], [x + s * 0.78, y + s * 0.3], [x, y + s], [x - s * 0.78, y + s * 0.3], [x - s * 0.92, y - s * 0.62]], col, { sw: 3 }),
  poly([[x - s * 0.5, y - s * 0.36], [x, y + s * 0.22], [x + s * 0.5, y - s * 0.36], [x + s * 0.5, y - s * 0.06], [x, y + s * 0.52], [x - s * 0.5, y - s * 0.06]], rim, { sw: 2 }));
/** Giày giáp có đẩy phản lực (tốc độ). */
const boot = (x, y, s, col = STEEL_HI, trim = YD.c) => g(null,
  poly([[x - s * 0.95, y + s * 0.2], [x - s * 1.5, y + s * 0.45], [x - s * 0.95, y + s * 0.66]], trim, { sw: 2.2 }),
  poly([[x - s * 0.55, y - s], [x + s * 0.1, y - s], [x + s * 0.18, y - s * 0.12], [x + s * 0.85, y + s * 0.18], [x + s * 0.98, y + s * 0.7], [x - s * 0.7, y + s * 0.7], [x - s * 0.7, y - s * 0.2]], col, { sw: 3 }),
  line(x - s * 0.55, y - s * 0.55, x + s * 0.1, y - s * 0.55, trim, 2.4),
  line(x - s * 0.7, y + s * 0.5, x + s * 0.98, y + s * 0.5, DOC.d, 2.6));
/** Vòng vùng trên đất (elip đứt). */
const zone = (x, y, rx, ry, col) => [ellipse(x, y, rx, ry, col, { sw: 0, op: 0.35 }), ellipse(x, y, rx, ry, 'none', { sw: 4.5, stroke: C.ink }), ellipse(x, y, rx, ry, 'none', { sw: 2, stroke: col, dash: '5 3' })];
/** Kiếm nhỏ thẳng đứng (sức mạnh / sát thương). */
const sword = (x, y, L, col = STEEL_HI) => g(null,
  poly([[x - L * 0.09, y + L * 0.2], [x - L * 0.09, y - L * 0.55], [x, y - L * 0.72], [x + L * 0.09, y - L * 0.55], [x + L * 0.09, y + L * 0.2]], col, { sw: 2.4 }),
  line(x - L * 0.26, y + L * 0.22, x + L * 0.26, y + L * 0.22, C.ink, 5.5), line(x - L * 0.26, y + L * 0.22, x + L * 0.26, y + L * 0.22, YD.c, 2.4),
  line(x, y + L * 0.24, x, y + L * 0.42, C.ink, 5), line(x, y + L * 0.24, x, y + L * 0.42, STEEL, 2.4));

// Hướng bố cục chốt sau khi đo (h652work/search.py): xoay / lật cả hình để mọi cặp với toàn atlas < ngưỡng Vừa 73,7 %.
const LAT = 'matrix(-1 0 0 1 64 0)';
const TURN = {
  atk_bubble_blaster: LAT,
  atk_cauldron: LAT,
  atk_potion_flask: LAT,
  kit_alchemist_doc_20: LAT,
  kit_alchemist_doc_30: LAT,
  kit_alchemist_doc_40: LAT,
  kit_alchemist_y_10: LAT,
  kit_alchemist_y_20: LAT,
  kit_alchemist_y_30: LAT,
  kit_alchemist_y_50: LAT,
  tp_alchemist_loi1_1: LAT,
  tp_alchemist_loi1_f1: LAT,
  tp_alchemist_vk1_2: LAT,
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
    s.add(...inkLine([[44, 6], [36, 32]], STEEL_L, 3.2), poly([[44, 2], [48, 6], [44, 10], [40, 6]], DOC.c, { sw: 1.6 }));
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
  // 10 Độc · Bong Bóng Ngủ Gật: quả cầu năng lượng lime to, giữa có ký hiệu tắt nguồn ⏻ (không chữ Z — Z là của mark_sleep).
  icon('kit_alchemist_doc_10', (s) => {
    s.add(s.glow(30, 34, 30, DOC.c, 0.4));
    s.add(circle(30, 36, 22, DOC.m, { sw: 3, op: 0.95 }), circle(30, 36, 16, 'none', { sw: 2, stroke: DOC.l, op: 0.6 }));
    s.add(...power(30, 38, 10, DOC.k, 3.6));
    s.add(bubble(54, 50, 5), bubble(54, 14, 3.5, DOC.l));
  });
  // 10 Y dược · Bình Sức Mạnh: ống thuốc bạc hà + kiếm thép dựng lên, mũi tên tăng.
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
  // 20 Y dược · Bình Chạy Nhanh: giày giáp phản lực + ống thuốc nhỏ, vệt chạy năng lượng.
  icon('kit_alchemist_y_20', (s) => {
    s.add(s.glow(36, 36, 26, YD.c, 0.4));
    s.add(...inkLine([[4, 30], [20, 30]], YD.m, 2.6), ...inkLine([[2, 42], [18, 42]], YD.p, 2.6), ...inkLine([[6, 54], [20, 54]], YD.m, 2.6));
    s.add(boot(38, 38, 20));
    s.add(flask(50, 18, 8, YD.c));
  });
  // 30 Độc · Độc Tích Lớp: tháp 3 bong bóng chồng lớp + cộng.
  icon('kit_alchemist_doc_30', (s) => {
    s.add(s.glow(28, 36, 28, DOC.c, 0.35));
    s.add(bubble(28, 50, 12), bubble(28, 30, 10, DOC.m), bubble(28, 14, 8, DOC.l));
    s.add(plus(52, 20, 8, C.gold));
  });
  // 30 Y dược · Bình Giáp: khiên giáp vát cạnh chữ V năng lượng, ống thuốc đứng trước.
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
  // 40 Y dược · Phước Vô Tận: chữ thập năng lượng lớn, vòng vô cực thép sáng vắt ngang, 2 tia năng lượng.
  icon('kit_alchemist_y_40', (s) => {
    s.add(s.glow(32, 32, 30, YD.c, 0.4));
    s.add(cross(32, 34, 22));
    s.add(...inkPath('M14 34 C14 24 26 24 32 34 C38 44 50 44 50 34 C50 24 38 24 32 34 C26 44 14 44 14 34Z', STEEL_HI, 2.6));
    s.add(poly(star(10, 12, 6, 2, 4), YD.p, { sw: 1.8 }), poly(star(54, 10, 5, 1.8, 4), YD.c, { sw: 1.8 }));
  });
  // 50 Độc · Dịch Bùng Phát: nổ "bụp" lime lớn giữa, bong bóng văng ra 5 hướng.
  icon('kit_alchemist_doc_50', (s) => {
    s.add(s.glow(32, 32, 30, DOC.c, 0.45));
    s.add(...pop(32, 34, 20, DOC.c, 12));
    for (const a of [-90, -18, 54, 126, 198]) { const c = Math.cos(rad(a)), n = Math.sin(rad(a)); s.add(bubble(32 + c * 25, 34 + n * 25, 5, DOC.m)); }
    s.add(circle(32, 34, 5, DOC.d, { sw: 1.8 }));
  });
  // 50 Y dược · Mưa Thuốc Thần: phi thuyền thả thuốc (thân thép vát, 2 cánh quạt, đèn năng lượng), 3 ống thuốc rơi xuống.
  icon('kit_alchemist_y_50', (s) => {
    s.add(s.glow(32, 22, 28, YD.c, 0.35));
    s.add(line(4, 8, 24, 8, C.ink, 5), line(4, 8, 24, 8, STEEL_L, 2.4), line(40, 8, 60, 8, C.ink, 5), line(40, 8, 60, 8, STEEL_L, 2.4));
    s.add(line(14, 9, 18, 16, C.ink, 3), line(50, 9, 46, 16, C.ink, 3));
    s.add(poly([[16, 14], [48, 14], [58, 22], [46, 30], [18, 30], [6, 22]], STEEL_HI, { sw: 3 }));
    s.add(line(18, 24, 46, 24, YD.c, 3), circle(32, 21, 3, YD.c, { sw: 1.6 }));
    s.add(flask(16, 48, 6, YD.c, -15), flask(33, 56, 6, YD.m), flask(50, 46, 6, YD.c, 15));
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
  // loi1.f1 Phước Hồng (vùng hồi cho bạn): vòng năng lượng trên đất, chữ thập năng lượng + cộng bay lên.
  icon('tp_alchemist_loi1_f1', (s) => {
    s.add(...zone(32, 48, 28, 11, YD.c));
    s.add(s.glow(32, 26, 22, YD.c, 0.4));
    s.add(cross(32, 28, 14));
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
  // ht1.1 Áo Trắng (def +): giáp ngực thép trắng vát cạnh, lõi chữ thập năng lượng giữa ngực, hộp thuốc thép bên hông.
  icon('tp_alchemist_ht1_1', (s) => {
    s.add(s.glow(32, 34, 28, YD.c, 0.3));
    s.add(poly([[20, 6], [44, 6], [58, 14], [56, 40], [42, 58], [22, 58], [8, 40], [6, 14]], STEEL_HI, { sw: 3 }));
    s.add(poly([[20, 6], [32, 18], [44, 6]], DOC.d, { sw: 2.4 }), line(32, 40, 32, 58, C.ink, 2.4), line(10, 30, 22, 30, STEEL, 2.4), line(42, 30, 54, 30, STEEL, 2.4));
    s.add(circle(32, 30, 10, DOC.d, { sw: 2.4 }), cross(32, 30, 7, YD.c, 2), rect2(40, 42, 12, 8));
  });
  // ht1.2 Bước Thuốc (speed +): giày giáp phản lực, ống thuốc gắn cổ giày, vệt bước năng lượng.
  icon('tp_alchemist_ht1_2', (s) => {
    s.add(s.glow(30, 36, 26, YD.c, 0.3));
    s.add(boot(30, 36, 22, YD.l, DOC.c));
    s.add(flask(14, 18, 6, YD.c), ...inkLine([[44, 14], [58, 14]], YD.c, 2.4), ...inkLine([[48, 24], [60, 24]], YD.c, 2.4));
  });
  // ht1.3 Hồi Thuốc (hồi máu theo thời gian): chữ thập năng lượng, vòng mũi tên hồi quanh.
  icon('tp_alchemist_ht1_3', (s) => {
    s.add(s.glow(32, 32, 28, YD.c, 0.35));
    s.add(...inkPath('M10 26 A23 23 0 0 1 50 14', YD.p, 2.6), poly([[54, 8], [54, 20], [44, 16]], YD.p, { sw: 2 }));
    s.add(...inkPath('M54 38 A23 23 0 0 1 14 50', YD.p, 2.6), poly([[10, 56], [10, 44], [20, 48]], YD.p, { sw: 2 }));
    s.add(cross(32, 32, 15));
  });

  // ============================================================ DẤU (trên quái)
  // Độc: cụm 3 quả cầu khí độc năng lượng lime (không đầu lâu).
  icon('mark_poison', (s) => {
    s.add(s.glow(32, 34, 30, DOC.c, 0.5));
    s.add(bubble(24, 40, 14), bubble(42, 26, 11, DOC.m), bubble(44, 48, 7));
    s.add(circle(16, 16, 3.5, DOC.l, { sw: 1.8 }));
  });
  // 💤 Ngủ gật: 3 chữ Z xanh lạnh to dần lên phải, quả cầu năng lượng nhỏ.
  icon('mark_sleep', (s) => {
    s.add(s.glow(32, 32, 30, ZZ, 0.45));
    s.add(...zee(18, 46, 8, ZZ, 3.6), ...zee(36, 28, 7, C.white, 3.2), ...zee(52, 12, 5, ZZ, 2.6));
    s.add(bubble(52, 50, 6, DOC.c));
  });
  // Choáng (K-643, gộp vào K-251231-665): thay glyph chữ '★' của sự kiện enemyStunned ở 2D (FxView) và 3D (render3d).
  // Sao vàng kim loại 5 cánh mặt vát + 2 sao nhỏ trên quỹ đạo elip thép nghiêng (choáng = sao quay quanh đầu).
  icon('mark_stun', (s) => {
    s.add(s.glow(32, 32, 30, C.gold, 0.45));
    s.add(ellipse(32, 38, 28, 10, 'none', { sw: 5, stroke: C.ink }), ellipse(32, 38, 28, 10, 'none', { sw: 2.4, stroke: STEEL_L }));
    const P = star(30, 28, 18, 7.6, 5, -90);
    s.add(poly(P, C.gold, { sw: 3 }));
    for (let k = 0; k < 5; k++) s.add(poly([[30, 28], P[2 * k], P[(2 * k + 1) % 10]], '#E0A000', { sw: 0, op: 0.55 }));
    s.add(poly(P, 'none', { sw: 3 }));
    s.add(poly(star(8, 40, 6, 2.4, 5, -90), C.gold, { sw: 2 }), poly(star(56, 34, 5, 2, 5, -90), STEEL_HI, { sw: 2 }));
  });
}

/** Hộp thuốc thép nhỏ có chữ thập năng lượng. */
function rect2(x, y, w, h) {
  return g(null, plate(x, y, x + w, y + h, 2, STEEL, { sw: 2.2 }), line(x + w / 2, y + 2, x + w / 2, y + h - 2, YD.c, 2), line(x + 2.5, y + h / 2, x + w - 2.5, y + h / 2, YD.c, 2));
}
