// Icon nghề SÁT THỦ (hệ Ám + Gió) cho 0.9.6 · thẻ S96-05 · Heather (DES-2), 31/12/2026.
// Nguồn: GAMEPLAY-NEXT-PLAN §0B.1 (3 vũ khí) + §0B.2 (10 chiêu) · TRAN-PHAI-ASCENDANCY v1.07 §Sát Thủ (16 nút) · SPRINT-096 S96-05 (dấu 🌙 / "?").
// Luật K-395 / K-519: icon = HỌ HÌNH theo hệ × cách bay. Hệ Ám là họ hình MỚI, khác 7 hệ cũ:
//   H-Ám = trăng lưỡi liềm + bóng mũ trùm tròn không tai (mắt khe sáng) + khói chàm + sao 4 cánh; màu chàm / tím xanh / bạc trăng
//   (hướng tím-xanh 245°, tránh tím Sét 275°). Dòng Gió của Sát Thủ = vệt gió bạc hà (họ Gió) + lưỡi đoản đao (khác Xạ thủ: mũi tên).
// Tên khung (64×64, atlas icons_skills → 64 + @2x 128) đặt TẠM theo mẫu có sẵn, Dev đổi tên khung dễ nếu id thật khác:
//   atk_<vũ khí> · kit_assassin_<am|gio>_<mốc> · tp_assassin_<id nút, '.' → '_'> · mark_stealth (🌙) · mark_lost ("?").
// Gọi sau addWeaponSkillIconsK519 trong skills_packs.mjs. Không đổi khung nào của 3 nghề cũ.
import { C, circle, ellipse, g, line, path, poly, polyline, star } from './lib.mjs';
import { rad, inkLine, inkPath, WIND } from './weapon_skill_icons_k395.mjs';

const AM = { l: '#E9E6FF', c: '#8E8BFF', m: '#4C48C4', d: '#221E66', s: '#C9D3EE', e: '#B8F1FF' };
const MOON = '#E6EEFF';

// ---------------------------------------------------------------- họ hình Ám
/** Trăng lưỡi liềm: hình tròn r trừ hình tròn lệch (off theo hướng rot độ), mũi hướng ngược phía lệch. */
const moon = (cx, cy, r, rot = 0, k = 0.62, fill = MOON) => {
  const ri = r * 0.86, d = r * k; // tâm vòng trong lệch d
  const a = Math.acos((d * d + r * r - ri * ri) / (2 * d * r)); // góc giao trên vòng ngoài
  const p1 = [Math.cos(a) * r, Math.sin(a) * r], p2 = [Math.cos(a) * r, -Math.sin(a) * r];
  const dd = `M${p1[0].toFixed(2)} ${p1[1].toFixed(2)} A${r} ${r} 0 1 1 ${p2[0].toFixed(2)} ${p2[1].toFixed(2)} A${ri} ${ri} 0 1 0 ${p1[0].toFixed(2)} ${p1[1].toFixed(2)}Z`;
  return g(`translate(${cx} ${cy}) rotate(${rot})`, path(dd, fill, { sw: 2.6 }));
};
/** Sao 4 cánh nhỏ (sao trên áo choàng / sao trăng). */
const spark = (x, y, r, col = AM.l, sw = 1.4) => poly(star(x, y, r, r * 0.34, 4, -90), col, { sw });
/** Khói chàm: 3–4 cụm tròn. */
const smoke = (x, y, s, col = AM.m, op = 0.85) => g(null,
  ...[[-1, 0.2, 0.62], [0, -0.25, 0.8], [1, 0.15, 0.6], [0.45, 0.45, 0.5], [-0.5, 0.5, 0.45]].map(([dx, dy, r]) => circle(x + dx * s, y + dy * s, r * s, col, { sw: 2.2, op })));
/** Bóng mũ trùm tròn nhìn thẳng (cùng dáng mũ trong assassin_rig.mjs, không tai K-260101-263): đầu + vai, mắt khe sáng. ghost = viền đứt mờ (đang tàng hình). */
const hood = (x, y, s, { fill = AM.d, eye = AM.e, ghost = false, op = 1 } = {}) => {
  const P = (pts) => pts.map(([a, b]) => [x + a * s, y + b * s]);
  const head = P([[-0.52, 0.05], [-0.58, -0.3], [-0.4, -0.56], [0, -0.7], [0.4, -0.56], [0.58, -0.3], [0.52, 0.05], [0.36, 0.36], [0, 0.5], [-0.36, 0.36]]);
  const band = P([[-0.54, -0.16], [0.54, -0.16], [0.52, 0.14], [-0.52, 0.14]]);
  const body = P([[-0.5, 0.36], [0.5, 0.36], [0.95, 1.05], [-0.95, 1.05]]);
  const o = ghost ? { sw: 2.2, stroke: AM.c, op: op * 0.55 } : { sw: 2.8, op };
  return g(null,
    poly(body, fill, o), poly(head, fill, o),
    ghost ? poly(head, 'none', { sw: 1.6, stroke: AM.l, op, extra: ' stroke-dasharray="4 3"' }) : '',
    ghost ? poly(body, 'none', { sw: 1.6, stroke: AM.l, op, extra: ' stroke-dasharray="4 3"' }) : '',
    ghost ? '' : poly(band, AM.m, { sw: 0, op }),
    poly(P([[-0.42, -0.1], [-0.07, 0.04], [-0.36, 0.08]]), eye, { sw: 0, op }), poly(P([[0.42, -0.1], [0.07, 0.04], [0.36, 0.08]]), eye, { sw: 0, op }));
};
/** Lưỡi đoản đao trăng (cong) từ chuôi (x,y) theo hướng a, dài L. */
const blade = (x, y, a, L, col = AM.s, edge = AM.c) => g(`translate(${x} ${y}) rotate(${a})`,
  line(-L * 0.28, 0, 0, 0, C.ink, 6.5), line(-L * 0.28, 0, 0, 0, AM.m, 3),
  line(0, -L * 0.13, 0, L * 0.13, C.ink, 5.5), line(0, -L * 0.13, 0, L * 0.13, AM.c, 2.4),
  path(`M1 -${L * 0.09} Q${L * 0.55} -${L * 0.2} ${L} ${L * 0.12} Q${L * 0.5} ${L * 0.02} 1 ${L * 0.09}Z`, col, { sw: 2.4 }),
  path(`M${L * 0.2} ${L * 0.02} Q${L * 0.6} -${L * 0.08} ${L * 0.92} ${L * 0.1}`, 'none', { sw: 1.4, stroke: edge }));
/** Phi tiêu sao 4 cánh có lỗ giữa. */
const shuriken = (x, y, r, rot = 0, col = AM.c) => g(`rotate(${rot} ${x} ${y})`,
  poly(star(x, y, r, r * 0.32, 4, -90), col, { sw: 2.6 }), poly(star(x, y, r * 0.62, r * 0.2, 4, -90), AM.l, { sw: 0, op: 0.7 }), circle(x, y, r * 0.18, AM.d, { sw: 1.6 }));
/** Ba vệt cào (Móng Vuốt). */
const claws = (x, y, L, a = -40, col = AM.c, gap = 8) => g(`translate(${x} ${y}) rotate(${a})`,
  ...[-1, 0, 1].flatMap((k) => inkPath(`M${-L / 2} ${k * gap - 2} Q0 ${k * gap + 4} ${L / 2} ${k * gap - 2}`, col, 3.4)));
/** Vệt gió bạc hà (họ Gió). */
const wind = (d, w = 2.6, col = WIND.c) => inkPath(d, col, w);
/** Đồng hồ cát nhỏ (thời gian lâu). */
const glass = (x, y, s) => g(null,
  poly([[x - s, y - s * 1.3], [x + s, y - s * 1.3], [x, y], [x + s, y + s * 1.3], [x - s, y + s * 1.3], [x, y]], AM.l, { sw: 2.2 }),
  poly([[x - s * 0.55, y + s * 1.25], [x + s * 0.55, y + s * 1.25], [x, y + s * 0.45]], C.gold, { sw: 0 }),
  line(x - s * 1.25, y - s * 1.35, x + s * 1.25, y - s * 1.35, C.ink, 3), line(x - s * 1.25, y + s * 1.35, x + s * 1.25, y + s * 1.35, C.ink, 3));
/** Nổ sao (choáng / nổ bóng). */
const burst = (x, y, r, col = AM.c, n = 8) => [poly(star(x, y, r, r * 0.5, n, -90), col, { sw: 2.2 }), poly(star(x, y, r * 0.5, r * 0.25, n, -90), C.white, { sw: 0 })];
const plus = (x, y, r, col = AM.l) => poly([[x - r * 0.35, y - r], [x + r * 0.35, y - r], [x + r * 0.35, y - r * 0.35], [x + r, y - r * 0.35], [x + r, y + r * 0.35], [x + r * 0.35, y + r * 0.35],
  [x + r * 0.35, y + r], [x - r * 0.35, y + r], [x - r * 0.35, y + r * 0.35], [x - r, y + r * 0.35], [x - r, y - r * 0.35], [x - r * 0.35, y - r * 0.35]], col, { sw: 2 });
/** Huy hiệu tròn của nút "hệ chiêu" trong cây (phân biệt với icon chiêu ở ô). */
const coin = (s, col, rim) => s.add(poly([[32, 3], [61, 32], [32, 61], [3, 32]], col, { sw: 3.5 }), poly([[32, 10], [54, 32], [32, 54], [10, 32]], 'none', { sw: 1.6, stroke: rim, extra: ' stroke-dasharray="3 3"' }));

// Hướng bố cục chốt sau khi đo (h96work/search.py): xoay / lật cả hình để mọi cặp với toàn atlas < ngưỡng Vừa 73,7 %.
const LAT = 'matrix(-1 0 0 1 64 0)', UP_DOWN = 'matrix(1 0 0 -1 0 64)';
const TURN = {
  atk_shadow_claw: 'rotate(90 32 32)',
  atk_shadow_star: 'rotate(180 32 32)',
  kit_assassin_am_40: LAT,
  kit_assassin_gio_10: 'rotate(270 32 32)',
  kit_assassin_gio_40: UP_DOWN,
  tp_assassin_loi1_1: LAT,
  tp_assassin_loi1_f0: LAT,
  tp_assassin_loi2_1: 'rotate(90 32 32)',
  tp_assassin_loi2_2: LAT,
  tp_assassin_vk1_2: UP_DOWN,
};

export function addAssassinIcons(icon0) {
  const icon = (id, draw) => icon0(id, (s) => { draw(s); if (TURN[id]) s.body = [g(TURN[id], ...s.body)]; });
  // ============================================================ VŨ KHÍ (đòn J) · atk_<vũ khí>
  // Song Đoản Đao: hai lưỡi trăng bắt chéo, vệt trăng liềm sau lưng.
  icon('atk_twin_dagger', (s) => {
    s.add(s.glow(32, 32, 30, AM.c, 0.35));
    s.add(...inkPath('M8 40 A26 26 0 0 1 40 8', AM.c, 3));
    s.add(blade(14, 50, -45, 40), blade(50, 50, -135, 40));
    s.add(spark(52, 12, 5), spark(10, 22, 3.5));
  });
  // Phi Tiêu Bóng: phi tiêu sao 4 cánh to lao chéo, vệt sao tím phía sau.
  icon('atk_shadow_star', (s) => {
    s.add(s.glow(40, 26, 26, AM.c, 0.35));
    for (const [o, w] of [[0, 3.2], [9, 2.4]]) s.add(...inkLine([[6 + o, 58 - o * 0.2], [28 + o * 0.4, 38 - o * 0.6]], AM.m, w));
    s.add(shuriken(40, 26, 20, 12, AM.s));
    s.add(spark(14, 34, 3.5), spark(22, 52, 3));
  });
  // Móng Vuốt Bóng: găng vuốt bạc góc dưới trái + ba vệt cào tím lớn chéo lên phải.
  icon('atk_shadow_claw', (s) => {
    s.add(s.glow(38, 26, 28, AM.c, 0.3));
    s.add(claws(38, 24, 36, -40, AM.s, 9));
    s.add(poly([[4, 46], [18, 36], [28, 46], [18, 62], [4, 62]], AM.m, { sw: 2.8 }), line(8, 52, 20, 44, AM.c, 2));
    for (const [x, y] of [[18, 38], [23, 42], [27, 47]]) s.add(poly([[x - 2, y], [x + 9, y - 10], [x + 2, y + 3]], AM.s, { sw: 2 }));
  });

  // ============================================================ 10 CHIÊU · kit_assassin_<am|gio>_<mốc>
  // 10 Ám · Hóa Bóng: bóng mũ trùm viền đứt (đang tan vào màn đêm), trăng liềm sau đầu, khói chàm dưới chân.
  icon('kit_assassin_am_10', (s) => {
    s.add(s.glow(32, 30, 30, AM.m, 0.45));
    s.add(moon(46, 16, 12, 200));
    s.add(hood(28, 28, 20, { ghost: true, fill: AM.m, op: 0.9 }));
    s.add(smoke(30, 54, 9, AM.d, 0.9));
  });
  // 10 Gió · Lướt Gió: lưỡi đao lao ngang sang phải, 3 vệt gió dài phía sau, vệt chém cung phía trước.
  icon('kit_assassin_gio_10', (s) => {
    s.add(s.glow(40, 32, 26, WIND.c, 0.35));
    s.add(...wind('M4 20 L30 20'), ...wind('M2 32 L26 32', 3.2), ...wind('M4 44 L30 44'));
    s.add(blade(30, 32, 0, 26));
    s.add(...inkPath('M54 12 Q66 32 54 52', WIND.m, 3));
  });
  // 20 Ám · Nhát Sau Lưng: đường cong vòng ra SAU quái (khối tròn tối có gai lưng), lưỡi đao đâm từ phía sau, sao chí mạng.
  icon('kit_assassin_am_20', (s) => {
    s.add(s.glow(26, 34, 24, AM.c, 0.3));
    s.add(circle(24, 36, 14, '#3B2D52', { sw: 3 }), poly([[14, 26], [18, 18], [22, 24], [26, 16], [30, 24], [34, 20], [34, 30]], '#5C4A78', { sw: 2.4 }));
    s.add(...inkPath('M6 56 Q2 20 30 10 Q54 4 52 30', AM.c, 2.8, ), poly([[46, 28], [56, 28], [52, 36]], AM.c, { sw: 2 }));
    s.add(blade(56, 50, -150, 22));
    s.add(...burst(38, 40, 9, C.gold, 6));
  });
  // 20 Gió · Lướt Chẻ Đôi: hai vệt lướt chữ V (xuống rồi lên), mỗi đầu một lưỡi đao.
  icon('kit_assassin_gio_20', (s) => {
    s.add(s.glow(32, 36, 28, WIND.c, 0.3));
    s.add(...wind('M6 12 L30 50', 4), ...wind('M30 50 L54 14', 4));
    s.add(...wind('M14 10 L34 42', 1.6, WIND.l), ...wind('M36 42 L58 12', 1.6, WIND.l));
    s.add(blade(52, 18, -60, 18), blade(26, 46, 60, 16));
  });
  // 30 Ám · Bóng Đánh Theo: bóng mờ lớn phía sau chép theo bóng đặc nhỏ phía trước, cả hai giơ đao.
  icon('kit_assassin_am_30', (s) => {
    s.add(s.glow(30, 34, 30, AM.m, 0.4));
    s.add(hood(40, 22, 15, { ghost: true, fill: AM.m, op: 0.7 }), blade(52, 26, -50, 14, AM.s));
    s.add(hood(22, 36, 15), blade(34, 40, -50, 16));
    s.add(spark(8, 12, 4), spark(58, 56, 3.5));
  });
  // 30 Gió · Lốc Dao: 4 lưỡi đao xoay vòng quanh tâm, xoáy gió giữa.
  icon('kit_assassin_gio_30', (s) => {
    s.add(s.glow(32, 32, 30, WIND.c, 0.35));
    s.add(...wind('M32 32 Q40 26 36 20 Q28 14 22 24 Q16 36 28 42 Q42 48 46 34', 2.4));
    for (let k = 0; k < 4; k++) { const a = k * 90 + 20, x = 32 + Math.cos(rad(a)) * 22, y = 32 + Math.sin(rad(a)) * 22; s.add(blade(x, y, a + 100, 17)); }
  });
  // 40 Ám · Màn Đêm: vòm đêm chàm úp xuống nền, sao bên trong, trăng liềm trên đỉnh.
  icon('kit_assassin_am_40', (s) => {
    s.add(s.glow(32, 40, 32, AM.d, 0.5, 22));
    s.add(ellipse(32, 52, 29, 8, '#0D0B26', { sw: 3 }));
    s.add(path('M4 52 A28 30 0 0 1 60 52 Z', '#121040', { sw: 3, op: 0.92 }));
    s.add(path('M10 50 A22 24 0 0 1 54 50', 'none', { sw: 1.6, stroke: AM.c, op: 0.9, extra: ' stroke-dasharray="4 3"' }));
    for (const [x, y, r] of [[20, 38, 3.5], [40, 30, 4.2], [46, 44, 3], [28, 46, 2.6]]) s.add(spark(x, y, r, C.gold));
    s.add(moon(32, 12, 10, 150, 0.62, C.gold));
  });
  // 40 Gió · Lướt Liên Hoàn: đường gió gấp khúc nối 3 quái nhỏ (chấm tối), lưỡi đao ở cuối.
  icon('kit_assassin_gio_40', (s) => {
    s.add(s.glow(32, 32, 28, WIND.c, 0.3));
    s.add(...wind('M4 52 L20 18 L36 46 L52 14', 3.2));
    for (const [x, y] of [[20, 18], [36, 46], [12, 34]]) s.add(circle(x, y, 6.5, '#3B2D52', { sw: 2.4 }), circle(x, y, 2.4, WIND.l));
    s.add(blade(50, 18, -65, 18));
    s.add(...inkLine([[26, 32], [30, 34]], WIND.l, 1.6));
  });
  // 50 Ám · Phân Thân Bóng: 2 bóng giả hai bên đối xứng, giữa là nổ choáng sao vàng.
  icon('kit_assassin_am_50', (s) => {
    s.add(s.glow(32, 30, 30, AM.c, 0.35));
    s.add(hood(14, 30, 12, { ghost: true, fill: AM.m, op: 0.85 }), hood(50, 30, 12, { ghost: true, fill: AM.m, op: 0.85 }));
    s.add(...burst(32, 20, 13, C.gold, 10));
    s.add(...[-1, 0, 1].map((k) => spark(32 + k * 9, 50 + (k ? 0 : 4), 4, C.gold)));
  });
  // 50 Gió · Bão Dao: phễu lốc xoáy bạc hà, 4 lưỡi đao văng ra hai bên.
  icon('kit_assassin_gio_50', (s) => {
    s.add(s.glow(32, 30, 30, WIND.c, 0.35));
    s.add(...wind('M10 10 L54 10', 3.6), ...wind('M16 22 L48 22', 3.2), ...wind('M22 34 L42 34', 2.8), ...wind('M27 46 L37 46', 2.6), ...wind('M30 56 L33 58', 2.4));
    s.add(blade(52, 30, 20, 13), blade(12, 30, 160, 13), blade(56, 50, 45, 11), blade(8, 50, 135, 11));
  });

  // ============================================================ CÂY TRẤN PHÁI · tp_assassin_<id>
  // loi1.1 Bóng Phụ (🌙👥): hai bóng nhỏ cạnh nhau + dấu cộng.
  icon('tp_assassin_loi1_1', (s) => {
    s.add(s.glow(30, 34, 28, AM.m, 0.35));
    s.add(hood(20, 26, 13), hood(40, 30, 13, { ghost: true, fill: AM.m }));
    s.add(plus(52, 12, 8));
  });
  // loi1.f0 Bóng Nổ: bóng mờ vỡ thành vòng mảnh nổ chàm, tia vàng bắn ra 4 góc.
  icon('tp_assassin_loi1_f0', (s) => {
    s.add(s.glow(32, 32, 30, C.gold, 0.25));
    s.add(...burst(32, 34, 26, AM.d, 10));
    for (const a of [45, 135, 225, 315]) { const c = Math.cos(rad(a)), n = Math.sin(rad(a)); s.add(...inkLine([[32 + c * 20, 34 + n * 20], [32 + c * 29, 34 + n * 29]], C.gold, 2.6)); }
    s.add(hood(32, 30, 11, { ghost: true, fill: AM.m }));
  });
  // loi1.f1 Bóng Lâu: bóng mờ + đồng hồ cát.
  icon('tp_assassin_loi1_f1', (s) => {
    s.add(s.glow(26, 34, 26, AM.m, 0.35));
    s.add(hood(22, 28, 15, { ghost: true, fill: AM.m }));
    s.add(glass(48, 36, 9));
  });
  // loi2.1 Nhát Nhanh: một lưỡi đao đâm ngang, hai chữ V tốc độ phía sau.
  icon('tp_assassin_loi2_1', (s) => {
    s.add(s.glow(36, 32, 26, AM.c, 0.3));
    s.add(...inkLine([[6, 18], [16, 32], [6, 46]], AM.c, 3.4), ...inkLine([[16, 18], [26, 32], [16, 46]], AM.c, 3.4));
    s.add(blade(30, 32, 0, 28));
  });
  // loi2.2 Nhát Sâu: lưỡi đao đâm thẳng xuống, mũi xuyên qua 2 lớp giáp (vạch ngang), tia vàng ở mũi, dấu cộng.
  icon('tp_assassin_loi2_2', (s) => {
    s.add(s.glow(26, 46, 22, C.gold, 0.3));
    s.add(...inkLine([[8, 40], [44, 40]], AM.s, 3), ...inkLine([[10, 48], [42, 48]], AM.s, 3));
    s.add(blade(26, 6, 90, 46));
    s.add(...burst(26, 54, 8, C.gold, 6));
    s.add(plus(52, 18, 8));
  });
  // he1.f0 Hóa Bóng (nút hệ chiêu): đồng tiền chàm, trong là trăng liềm ôm khe mắt sáng.
  icon('tp_assassin_he1_f0', (s) => {
    coin(s, AM.d, AM.c);
    s.add(moon(30, 32, 17, 0, 0.55, AM.c));
    s.add(poly([[34, 30], [48, 33], [34, 36]], AM.e, { sw: 1.6 }));
  });
  // he1.f1 Lướt Gió (nút hệ chiêu): đồng tiền xanh gió, trong là mũi lướt 2 tầng.
  icon('tp_assassin_he1_f1', (s) => {
    coin(s, AM.d, WIND.c);
    s.add(...wind('M14 24 L32 24', 2.4), ...wind('M12 40 L30 40', 2.4));
    s.add(poly([[28, 16], [50, 32], [28, 48], [36, 32]], WIND.c, { sw: 2.6 }));
  });
  // vk1.1 Đao Sắc: lưỡi đao dựng đứng giữa, mép sáng loé 3 sao trắng, đá mài vàng dưới chuôi.
  icon('tp_assassin_vk1_1', (s) => {
    s.add(s.glow(32, 24, 22, AM.s, 0.4));
    s.add(poly([[14, 54], [50, 54], [46, 62], [18, 62]], '#C99A3C', { sw: 2.6 }));
    s.add(blade(30, 52, -90, 44));
    for (const [x, y, r] of [[44, 14, 8], [18, 26, 5], [42, 36, 4]]) s.add(poly(star(x, y, r, r * 0.24, 4, -90), C.white, { sw: 1.6 }));
  });
  // vk1.2 Đao Nhanh: hai đao song song + cung đồng hồ quét.
  icon('tp_assassin_vk1_2', (s) => {
    s.add(s.glow(32, 32, 28, AM.c, 0.3));
    s.add(...inkPath('M12 12 A26 26 0 1 1 8 40', AM.c, 2.6), poly([[4, 36], [14, 38], [8, 46]], AM.c, { sw: 2 }));
    s.add(blade(20, 44, -30, 26), blade(24, 54, -30, 26));
  });
  // vk2.1 Tiêu Nhanh: phi tiêu + 3 vệt tốc độ ngang.
  icon('tp_assassin_vk2_1', (s) => {
    s.add(s.glow(42, 32, 24, AM.c, 0.3));
    for (const y of [22, 32, 42]) s.add(...inkLine([[4, y], [22, y]], AM.c, 2.6));
    s.add(shuriken(42, 32, 17, 20));
  });
  // vk2.2 Tiêu Xa: phi tiêu nhỏ ở xa góc trên phải, đường chấm thước đo dài.
  icon('tp_assassin_vk2_2', (s) => {
    s.add(s.glow(50, 14, 16, AM.c, 0.4));
    s.add(polyline([[8, 56], [44, 20]], C.ink, 5, { dash: '2 5' }), polyline([[8, 56], [44, 20]], AM.c, 2.4, { dash: '2 5' }));
    s.add(...inkLine([[4, 52], [12, 60]], AM.s, 2.4), ...inkLine([[40, 16], [48, 24]], AM.s, 2.4));
    s.add(shuriken(50, 14, 10, 0));
  });
  // vk2.3 Tiêu Nảy: đường phi tiêu chạm tường phải rồi nảy ngược (chữ V nằm).
  icon('tp_assassin_vk2_3', (s) => {
    s.add(s.glow(32, 32, 28, AM.c, 0.3));
    s.add(poly([[54, 4], [62, 4], [62, 60], [54, 60]], '#3B3E5C', { sw: 2.6 }));
    s.add(...inkLine([[6, 12], [52, 32], [14, 54]], AM.c, 2.6));
    s.add(...burst(52, 32, 6, AM.l, 6), shuriken(14, 52, 9, 30));
  });
  // vk3.1 Móng Xé: ba vệt cào lớn xé ngang qua vòng vùng.
  icon('tp_assassin_vk3_1', (s) => {
    s.add(s.glow(32, 32, 30, AM.c, 0.35));
    s.add(circle(32, 34, 24, 'none', { sw: 5, stroke: C.ink }), circle(32, 34, 24, 'none', { sw: 2, stroke: AM.c, dash: '5 3' }));
    s.add(claws(32, 32, 46, 30, AM.l, 10));
  });
  // ht1.1 Áo Chàm: áo choàng chàm trùm đầu tai nhọn (không mặt), sao rải trên vạt áo.
  icon('tp_assassin_ht1_1', (s) => {
    s.add(s.glow(32, 34, 28, AM.m, 0.35));
    s.add(poly([[32, 6], [41, 8], [48, 16], [56, 58], [32, 52], [8, 58], [16, 16], [23, 8]], AM.d, { sw: 3 }));
    s.add(path('M22 20 Q32 30 42 20 Q38 12 32 12 Q26 12 22 20Z', '#0D0B26', { sw: 0 }));
    s.add(...inkLine([[18, 20], [8, 58]], AM.c, 2.2), ...inkLine([[46, 20], [56, 58]], AM.c, 2.2));
    s.add(circle(32, 32, 4.5, AM.s, { sw: 2.2 }));
    for (const [x, y, r] of [[22, 42, 3.2], [40, 40, 3.8], [32, 52, 2.6]]) s.add(spark(x, y, r, AM.s));
  });
  // ht2.1 Bước Nhẹ: giày ninja mũi chẻ đôi bước nhón, vệt gió nhẹ dưới đế.
  icon('tp_assassin_ht2_1', (s) => {
    s.add(s.glow(32, 32, 28, WIND.c, 0.25));
    s.add(poly([[20, 8], [36, 8], [36, 30], [52, 38], [56, 46], [44, 48], [40, 44], [38, 48], [16, 48], [18, 30]], AM.d, { sw: 3 }));
    s.add(line(20, 16, 36, 16, AM.c, 2.4), line(19, 24, 36, 24, AM.c, 2.4), line(40, 40, 40, 47, C.ink, 2.4));
    s.add(...wind('M8 56 L40 56', 2.6), ...wind('M44 56 L56 56', 2.2));
  });
  // ht2.2 Hồi Bóng: lục giác chàm, trăng liềm bạc ôm một chiếc lá lục, dấu cộng lục (PD-975: không dùng hình trái tim).
  icon('tp_assassin_ht2_2', (s) => {
    s.add(s.glow(32, 32, 30, AM.c, 0.3));
    s.add(poly([0, 1, 2, 3, 4, 5].map((k) => [30 + Math.cos(rad(60 * k - 90)) * 27, 34 + Math.sin(rad(60 * k - 90)) * 27]), AM.m, { sw: 3 }));
    s.add(poly([0, 1, 2, 3, 4, 5].map((k) => [30 + Math.cos(rad(60 * k - 90)) * 21.5, 34 + Math.sin(rad(60 * k - 90)) * 21.5]), AM.d, { sw: 1.6, stroke: AM.c }));
    s.add(moon(25, 35, 17, 0, 0.52));
    s.add(path('M28 49 Q21 29 46 21 Q52 45 28 49Z', '#5BE377', { sw: 2.6 }), path('M25 53 Q33 43 41 29', 'none', { sw: 2.2, stroke: '#14632B' }));
    s.add(plus(52, 13, 8, '#7CFF8A'));
  });

  // ============================================================ ICON DÒNG Ám (huy hiệu kit_line_am, cùng khung 7 dòng cũ ở class_kit_icons.mjs)
  // Trăng liềm bạc lớn ôm lưỡi đoản đao chéo, khói chàm dưới đáy; không dùng mặt nạ / tai.
  icon('kit_line_am', (s) => {
    s.add(circle(32, 32, 28, '#1A1650', { sw: 4 }));
    s.add(circle(32, 32, 23, 'none', { sw: 2, stroke: AM.c }));
    s.add(path('M12 22 A22 22 0 0 1 28 10', 'none', { sw: 2, stroke: C.white, op: 0.6 }));
    s.add(smoke(32, 47, 6, AM.m, 0.95));
    s.add(moon(32, 26, 16, 90, 0.5));
    s.add(blade(18, 40, -20, 32));
    s.add(spark(46, 16, 4.5, AM.e));
  });

  // ============================================================ DẤU
  // 🌙 Tàng hình (HUD / trên đầu Sát Thủ): trăng liềm lớn, quầng chàm, 2 sao.
  icon('mark_stealth', (s) => {
    s.add(s.glow(32, 32, 30, AM.m, 0.55));
    s.add(moon(30, 32, 24, 0, 0.5));
    s.add(spark(50, 18, 6), spark(52, 44, 4));
  });
  // "?" trên quái mất dấu: dấu hỏi vàng viền mực đậm trên bóng nói mây.
  icon('mark_lost', (s) => {
    s.add(path('M14 10 H50 Q58 10 58 18 V40 Q58 48 50 48 H34 L24 58 L26 48 H14 Q6 48 6 40 V18 Q6 10 14 10Z', '#FFFFFF', { sw: 3.2 }));
    const q = 'M23 22 Q23 15 32 15 Q41 15 41 22 Q41 27 34 30 L32 32 L32 35';
    s.add(path(q, 'none', { sw: 9, stroke: C.ink }), path(q, 'none', { sw: 5, stroke: C.gold }));
    s.add(circle(32, 42, 4.2, C.gold, { sw: 2.6 }));
  });
}
