// Icon chiêu lớn tầng 4 của 6 Lối · K-251231-747 · Dom (DES-1), 31/12/2026. Gọi cuối phần icon trong skills_packs.mjs → atlas icons_skills, 64×64, viền mực #14122B.
// Tên khung = id chiêu `tal_<lối>_t4` (engines.json) nên kitIconFrame / Icon tự lấy, không cần sửa mã. Cùng nét với 11 chiêu phụ K-732; hình bóng theo tác dụng thật (behavior + params).
import { C, circle, ellipse, g, line, ngon, path, poly, rect, star } from './lib.mjs';
import { inkLine } from './weapon_skill_icons_k395.mjs';

const BLUE = '#2F6BFF', BLUE_D = '#1E48B8', ICE_L = '#DDFBFF';
const VIO = '#B266FF', VIO_L = '#E6CCFF', VIO_D = '#5B2BA8';
const FOE = '#7A4FD0', FOE_D = '#4B2E8A', GOLD_L = '#FFF6C8', RED = '#E8372A';

/** Quái máy: khối lục giác tím, khe mắt đỏ (cùng hình với K-732). */
const foe = (x, y, r) => g(null,
  poly(ngon(x, y, r, 6, 0), FOE, { sw: 2.8 }),
  poly([[x - r * 0.95, y], [x + r * 0.95, y], [x + r * 0.5, y + r * 0.82], [x - r * 0.5, y + r * 0.82]], FOE_D, { sw: 0 }),
  poly(ngon(x, y, r, 6, 0), 'none', { sw: 2.8 }),
  rect(x - r * 0.55, y - r * 0.3, r * 1.1, r * 0.38, C.eye, { sw: 1.6 }));
/** Đầu mũi tên đặc, chĩa theo góc a (độ). */
const head = (x, y, r, a, col) => g(`translate(${x} ${y}) rotate(${a})`, poly([[r, 0], [-r * 0.8, -r * 0.85], [-r * 0.35, 0], [-r * 0.8, r * 0.85]], col, { sw: 2.6 }));

export function addTalentT4Icons(icon) {
  // Khiên Bùng (khiên 360°, hồi máu cả đội): khiên lớn mang chữ thập hồi máu, 2 khiên đồng đội xoè hai bên, tia bùng phía trên.
  icon('tal_khien_day_len_t4', (s) => {
    s.add(s.glow(32, 30, 32, C.cyan, 0.5));
    for (const p of [[[32, 1], [36, 14], [28, 14]], [[15, 4], [25, 14], [18, 18]], [[49, 4], [39, 14], [46, 18]]]) s.add(poly(p, C.cyan, { sw: 2.4 }));
    const wing = (k) => g(k < 0 ? 'translate(64 0) scale(-1 1)' : null, poly([[38, 20], [62, 14], [61, 37], [46, 54], [38, 48]], C.cyan, { sw: 3 }), poly([[42, 25], [57, 21], [56, 35], [46, 46], [42, 43]], BLUE_D, { sw: 0 }));
    s.add(wing(1), wing(-1));
    const sh = [[32, 11], [48, 17], [47, 40], [32, 61], [17, 40], [16, 17]];
    s.add(poly(sh, C.steelHi, { sw: 3.2 }), poly([[32, 17], [42.5, 21], [42, 38], [32, 53], [22, 38], [21.5, 21]], BLUE, { sw: 2.2 }), poly([[32, 17], [42.5, 21], [42, 38], [32, 53]], BLUE_D, { sw: 0 }));
    s.add(poly([[28.5, 24], [35.5, 24], [35.5, 29.5], [41, 29.5], [41, 36.5], [35.5, 36.5], [35.5, 42], [28.5, 42], [28.5, 36.5], [23, 36.5], [23, 29.5], [28.5, 29.5]], C.lime, { sw: 2.4 }));
  });
  // Sét Phủ (4 đợt sét phủ vùng rộng): lõi sét trên cao xoè 4 tia nanh xuống cả mặt đất.
  icon('tal_set_nhay_t4', (s) => {
    s.add(s.glow(32, 24, 32, VIO, 0.5));
    s.add(ellipse(32, 54, 30, 8, VIO_D, { sw: 3 }), ellipse(32, 54, 23, 5, 'none', { sw: 2.2, stroke: VIO }));
    const ray = (x, y, col) => { // tia gấp khúc từ lõi tới (x, y): thân dày, mũi nhọn
      const dx = x - 32, dy = y - 12, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
      const p = (t, k) => [32 + dx * t + nx * k, 12 + dy * t + ny * k];
      return poly([p(0, 5), p(0.5, 7), p(0.46, 2), p(1, 0), p(0.56, -6.5), p(0.6, -1.5), p(0, -5)], col, { sw: 2.6 });
    };
    s.add(ray(2, 40, VIO), ray(62, 40, VIO), ray(17, 58, C.gold), ray(47, 58, C.gold));
    s.add(poly(star(32, 53, 8, 3.4, 4, -90), C.white, { sw: 2.2 }));
    s.add(poly(star(32, 13, 14, 8, 8, -90), VIO, { sw: 3 }), circle(32, 13, 6, VIO_L, { sw: 0 }), circle(32, 13, 3, C.white, { sw: 0 }));
  });
  // Phát Bắn Hạ Gục (1 phát cực mạnh, nổ vùng khi trúng): mũi tên thép cắm vỡ đôi quái, chùm nổ gai sau lưng.
  icon('tal_dau_chong_t4', (s) => {
    s.add(s.glow(42, 32, 30, C.lime, 0.5));
    s.add(poly(star(40, 32, 31, 19, 10, -90), C.lime, { sw: 3 }), poly(star(40, 32, 24, 16, 10, -90), GOLD_L, { sw: 0 }));
    s.add(poly([[36, 15], [48, 15], [56, 28], [47, 29], [42, 25], [36, 28], [29, 26]], FOE, { sw: 3 }), poly([[29, 38], [36, 36], [42, 39], [48, 35], [56, 36], [48, 49], [36, 49]], FOE_D, { sw: 3 }));
    s.add(rect(37.5, 18.5, 10, 4.5, C.eye, { sw: 1.8 }));
    s.add(...inkLine([[4, 32], [32, 32]], C.leaf, 6));
    s.add(poly([[1, 21], [11, 28], [11, 36], [1, 43], [5, 32]], C.lime, { sw: 2.6 }));
    s.add(poly([[54, 32], [28, 20], [33, 32], [28, 44]], C.steelHi, { sw: 3 }), poly([[54, 32], [33, 32], [28, 44]], C.steelL, { sw: 0 }), poly([[54, 32], [28, 20], [33, 32], [28, 44]], 'none', { sw: 3 }));
  });
  // Giáo Rền (nện giáo xuống, sóng lan quanh người): giáo lớn cắm thẳng, 2 vòng sóng, mảnh đất bật lên.
  icon('tal_giao_xuyen_nay_t4', (s) => {
    s.add(s.glow(32, 46, 30, C.cyan, 0.55));
    s.add(ellipse(32, 50, 30, 11.5, BLUE_D, { sw: 3 }), ellipse(32, 50, 25, 8.5, 'none', { sw: 3, stroke: C.cyan }), ellipse(32, 50, 14, 5, C.cyan, { sw: 2.4 }));
    s.add(poly([[7, 41], [3, 24], [15, 36]], C.cyan, { sw: 2.6 }), poly([[57, 41], [61, 24], [49, 36]], C.cyan, { sw: 2.6 }));
    s.add(poly([[29, 1], [35, 1], [35, 22], [29, 22]], BLUE, { sw: 2.8 }));
    s.add(poly([[17, 17], [32, 22], [47, 17], [44, 26], [20, 26]], C.gold, { sw: 2.8 }));
    s.add(poly([[22, 25], [42, 25], [44, 33], [32, 55], [20, 33]], C.steelHi, { sw: 3.2 }), poly([[32, 25], [42, 25], [44, 33], [32, 55]], C.steelL, { sw: 0 }), poly([[22, 25], [42, 25], [44, 33], [32, 55], [20, 33]], 'none', { sw: 3.2 }), line(32, 28, 32, 46, C.ink, 2));
  });
  // Phép Vòng (4 đợt mưa lửa nối nhau): 4 cầu lửa đuôi cong đuổi nhau thành vòng, lõi nổ trắng ở giữa.
  icon('tal_phep_kich_phep_t4', (s) => {
    s.add(s.glow(32, 32, 32, C.orange, 0.5));
    for (const a of [0, 90, 180, 270]) {
      s.add(g(`rotate(${a} 32 32)`,
        path('M50 21 Q44 5 22 4 Q31 9 32 15 Q35 24 43 27 Z', a % 180 ? RED : C.orange, { sw: 2.8 }),
        circle(48, 21, 9, C.orange, { sw: 2.8 }), circle(49, 20, 5.4, C.gold, { sw: 0 }), circle(50, 19, 2.4, GOLD_L, { sw: 0 })));
    }
    s.add(poly(star(32, 32, 10, 4.4, 4, -90), C.white, { sw: 2.4 }));
  });
  // Hạ Rền (hạ quái giữa → đạn tự nối sang quái kề): quái giữa nổ, 3 mũi tên toả ra 3 quái chung quanh.
  icon('tal_ha_mot_no_nhieu_t4', (s) => {
    s.add(s.glow(32, 34, 30, C.lime, 0.45));
    for (const [a, r] of [[-90, 15], [30, 15], [150, 15]]) {
      const c = Math.cos((a * Math.PI) / 180), d = Math.sin((a * Math.PI) / 180), X = 32, Y = 35;
      s.add(foe(X + c * 27, Y + d * 27, 7.5));
      s.add(...inkLine([[X, Y], [X + c * 12, Y + d * 12]], C.lime, 5.4), head(X + c * r, Y + d * r, 8, a, C.lime));
    }
    s.add(poly(star(32, 35, 11, 6, 6, -60), C.gold, { sw: 2.8 }), circle(32, 35, 3.6, C.white, { sw: 0 }));
  });
}
