#!/usr/bin/env node
// Kỹ năng gói I/II/III (skills.json, progression.skillUnlocks pack_1..3): 9 icon ô kỹ năng + 9 clip hiệu ứng.
//  - Icon → art/icons/icons_skills/<skillId>.svg (64×64, bundle core). HUD đặt icon lên khung "Lõi Lục Giác" (icons_core.skill_frame).
//    Mỗi icon một hình bóng riêng (khiên lục giác / mũi tên chéo / cầu lửa / giày sấm / lưới bẫy / vòng băng / vòm / mưa sao / cột sáng)
//    — không dựa vào màu. Màu lớp: Hộ vệ lam #2F6BFF + cyan, Xạ thủ lá + lime, Pháp sư vàng/cam.
//  - Clip → art/sprites/fx_skills/<skillId>_side/NN.svg (sprite 128, neo (64,112)). Tên clip = id kỹ năng, chỉ hướng "side".
//    Clip vùng/đòn (thunder_step_2, vine_trap_2, ice_ring_2, star_rain_3, light_storm_3, light_dome_3, star_shield_1) vẽ quanh
//    tâm khung (64,64), vòng vùng bán kính ZR = 54 px → game phóng theo bán kính thật (FxView).
//    Clip bắn (leaf_arrow_1, fireball_1) vẽ hướng sang phải từ tâm — game xoay theo hướng ngắm.
// Chạy: node art/src/skills_packs.mjs && npm run assets
import { C, Svg, bolt, circle, cleanDir, ellipse, g, line, nn, ngon, path, poly, polyline, rect, star, writeArt } from './lib.mjs';
import { addClassKitIcons } from './class_kit_icons.mjs';
import { addSkillVfxLot1 } from './skill_vfx_lot1.mjs';
import { addClassKitIconsOwn } from './class_kit_icons_own.mjs';
import { addWeaponSkillIcons, addWeaponSkillVariantIcons } from './weapon_skill_icons.mjs';
import { addWeaponSkillIconsK395 } from './weapon_skill_icons_k395.mjs';
import { addWeaponSkillIconsK519 } from './weapon_skill_icons_k519.mjs';
import { addAssassinIcons } from './assassin_icons_s96.mjs';
import { addAlchemistIcons } from './alchemist_icons_s97.mjs';
import { addTalentSkillIcons } from './talent_skill_icons_k732.mjs';
import { addTalentT4Icons } from './talent_t4_icons_k747.mjs';
import { addSkillVfxLot2 } from './skill_vfx_lot2.mjs';
import { addSkillVfxHammerScepter } from './skill_vfx_hammer_scepter.mjs';
import { addSkillVfxAssassinAm } from './skill_vfx_assassin_am.mjs';
import { addSkillVfxAssassinGio } from './skill_vfx_assassin_gio.mjs';

const ICONS = 'icons_skills';
const FX = 'fx_skills';
const BLUE = '#2F6BFF';
const GOLD_L = '#FFF6C8';
const ICE = '#7FE9FF';
const ICE_L = '#DDFBFF';
const ZR = 54; // bán kính vòng vùng trong khung clip (px)
const CX = 64, CY = 64;

const rad = (d) => (d * Math.PI) / 180;
const diamond = (x, y, rx, ry, fill, o = {}) => poly([[x, y - ry], [x + rx, y], [x, y + ry], [x - rx, y]], fill, o);

// ======================================================================= ICON 64×64
const icons = {};
const icon = (id, draw) => {
  const s = new Svg(64);
  draw(s);
  icons[id] = String(s);
};

// Hộ vệ · gói I · Khiên Sao: khiên lục giác đứng + sao giữa + tia phản công bắn ra góc trên phải.
icon('star_shield_1', (s) => {
  s.add(s.glow(30, 34, 30, C.cyan, 0.4));
  const hex = ngon(28, 36, 22, 6, -90);
  s.add(poly(hex, BLUE, { sw: 4 }));
  s.add(poly([hex[0], hex[1], hex[2], hex[3], [28, 36]], '#1E48B8', { sw: 0 }));
  s.add(poly(hex, 'none', { sw: 4 }));
  s.add(poly(ngon(28, 36, 15, 6, -90), 'none', { sw: 2, stroke: C.cyan }));
  s.add(poly(star(28, 36, 11, 4.5, 5, -90), C.white, { sw: 2 }));
  // Tia phản công (mũi sao lao chéo).
  s.add(polyline([[40, 24], [50, 14]], C.ink, 7), polyline([[40, 24], [50, 14]], C.cyan, 3.5));
  s.add(poly(star(54, 10, 8, 3, 4, -45), C.cyan, { sw: 2 }));
  s.add(circle(54, 10, 2, C.white));
});

// Xạ thủ · gói I · Tên Xuyên Lá: mũi tên chéo đầu lá xuyên qua 2 vòng (xuyên mọi quái).
icon('leaf_arrow_1', (s) => {
  s.add(s.glow(34, 30, 30, C.lime, 0.35));
  for (const [x, y] of [[26, 38], [38, 26]]) s.add(ellipse(x, y, 5, 10, 'none', { sw: 5, stroke: C.ink }).replace('/>', ` transform="rotate(45 ${x} ${y})"/>`), ellipse(x, y, 5, 10, 'none', { sw: 2.5, stroke: C.lime }).replace('/>', ` transform="rotate(45 ${x} ${y})"/>`));
  s.add(line(8, 56, 46, 18, C.ink, 7), line(8, 56, 46, 18, '#C9A27A', 3.5));
  // Lông đuôi.
  s.add(poly([[8, 56], [4, 48], [12, 50]], C.leaf, { sw: 2 }), poly([[8, 56], [16, 60], [14, 52]], C.leaf, { sw: 2 }));
  // Đầu lá.
  s.add(g('rotate(-45 50 14)', path('M38 14 Q50 4 62 14 Q50 24 38 14Z', C.lime, { sw: 3 }), path('M38 14 Q50 4 62 14Z', '#5FCB1E', { sw: 0 }), line(40, 14, 60, 14, C.ink, 1.5)));
  s.add(line(18, 46, 30, 34, C.white, 1.5, { op: 0.8 }));
});

// Pháp sư · gói I · Cầu Lửa: cầu lửa lớn bay chéo xuống, đuôi lửa 3 lưỡi, vòng nổ quanh.
icon('fireball_1', (s) => {
  s.add(s.glow(36, 36, 30, C.orange, 0.5));
  s.add(path('M30 30 Q14 18 4 6 Q18 10 24 14 Q16 4 14 2 Q30 8 38 22 Z', C.orange, { sw: 3 }));
  s.add(path('M32 28 Q22 18 16 10 Q28 14 36 24 Z', C.gold, { sw: 0 }));
  s.add(circle(38, 38, 15, C.orange, { sw: 3.5 }));
  s.add(circle(39, 37, 10, C.gold));
  s.add(circle(41, 35, 5, GOLD_L));
  for (let k = 0; k < 6; k++) {
    const a = rad(k * 60 + 15);
    s.add(diamond(38 + Math.cos(a) * 22, 38 + Math.sin(a) * 22, 2.5, 2.5, C.gold, { sw: 1.2 }));
  }
});

// Hộ vệ · gói II · Bước Chân Sấm: giày giáp nghiêng lao tới + tia sét + vệt tốc độ.
icon('thunder_step_2', (s) => {
  s.add(s.glow(36, 34, 30, C.gold, 0.35));
  for (const [y, l] of [[22, 16], [32, 22], [42, 14]]) s.add(line(4, y, 4 + l, y, C.cyan, 3));
  const boot = [[22, 10], [38, 10], [40, 30], [56, 38], [58, 50], [20, 50], [20, 30]];
  s.add(poly(boot, C.armor, { sw: 4 }));
  s.add(poly([[22, 10], [38, 10], [39, 22], [21, 22]], BLUE, { sw: 0 }));
  s.add(poly([[20, 44], [58, 44], [58, 50], [20, 50]], C.steelL, { sw: 0 }));
  s.add(poly(boot, 'none', { sw: 4 }));
  s.add(line(24, 14, 34, 14, C.cyan, 2));
  const b = [[44, 4], [36, 22], [44, 22], [34, 40]];
  s.add(polyline(b, C.ink, 7), polyline(b, C.gold, 4), polyline(b, C.white, 1.5));
  s.add(poly(ngon(42, 56, 4, 6), C.gold, { sw: 1.5 }), poly(ngon(30, 58, 3, 6), C.cyan, { sw: 1.5 }));
});

// Xạ thủ · gói II · Bẫy Dây Leo: đĩa bẫy bát giác, lưới dây leo gai bung ra 4 hướng.
icon('vine_trap_2', (s) => {
  s.add(s.glow(32, 32, 30, C.lime, 0.35));
  for (let k = 0; k < 4; k++) {
    const a = rad(k * 90 + 45);
    const x = 32 + Math.cos(a) * 26, y = 32 + Math.sin(a) * 26;
    s.add(path(`M32 32 Q${32 + Math.cos(a + 0.6) * 16} ${32 + Math.sin(a + 0.6) * 16} ${x} ${y}`, 'none', { sw: 6, stroke: C.ink }));
    s.add(path(`M32 32 Q${32 + Math.cos(a + 0.6) * 16} ${32 + Math.sin(a + 0.6) * 16} ${x} ${y}`, 'none', { sw: 3, stroke: C.leaf }));
    s.add(poly([[x, y], [x + Math.cos(a + 2) * 6, y + Math.sin(a + 2) * 6], [x + Math.cos(a) * 6, y + Math.sin(a) * 6]], C.lime, { sw: 1.5 }));
  }
  s.add(poly(ngon(32, 32, 26, 8, -90 + 22.5), 'none', { sw: 2, stroke: C.lime, op: 0.8 }));
  s.add(poly(ngon(32, 32, 13, 8, -90 + 22.5), C.steel, { sw: 3.5 }));
  s.add(poly(ngon(32, 32, 7, 8, -90 + 22.5), C.lime, { sw: 2 }));
  s.add(circle(30, 30, 2, C.white));
});

// Pháp sư · gói II · Vòng Băng: vòng 6 tinh thể băng nhọn hướng ra ngoài quanh lõi rỗng.
icon('ice_ring_2', (s) => {
  s.add(s.glow(32, 32, 30, ICE, 0.45));
  s.add(circle(32, 32, 17, 'none', { sw: 6, stroke: C.ink }), circle(32, 32, 17, 'none', { sw: 3, stroke: ICE }));
  for (let k = 0; k < 6; k++) {
    const a = rad(k * 60 - 90);
    const ca = Math.cos(a), sa = Math.sin(a);
    const px = -sa, py = ca;
    const p = [[32 + ca * 12 + px * 5, 32 + sa * 12 + py * 5], [32 + ca * 29, 32 + sa * 29], [32 + ca * 12 - px * 5, 32 + sa * 12 - py * 5]];
    s.add(poly(p, ICE_L, { sw: 2.5 }), poly([p[1], p[2], [32 + ca * 14, 32 + sa * 14]], ICE, { sw: 0 }));
  }
  s.add(poly(star(32, 32, 7, 2.5, 6, -90), C.white, { sw: 1.5 }));
});

// Hộ vệ · gói III · Hộ Thần Ánh Sáng: vòm bán cầu lưới lục giác trên vạch đất, bóng người ở giữa.
icon('light_dome_3', (s) => {
  s.add(s.glow(32, 36, 30, C.cyan, 0.45));
  s.add(path('M6 50 A26 30 0 0 1 58 50 Z', BLUE, { sw: 0, op: 0.45 }));
  s.add(path('M6 50 A26 30 0 0 1 58 50', 'none', { sw: 6, stroke: C.ink }));
  s.add(path('M6 50 A26 30 0 0 1 58 50', 'none', { sw: 3, stroke: C.cyan }));
  for (const [x, y] of [[20, 38], [32, 30], [44, 38], [26, 46], [38, 46], [32, 20]]) s.add(poly(ngon(x, y, 5, 6), 'none', { sw: 1.5, stroke: C.cyan, op: 0.9 }));
  // Hộ vệ đứng giữa (bóng giáp).
  s.add(poly([[28, 50], [28, 40], [32, 36], [36, 40], [36, 50]], C.armor, { sw: 2 }), circle(32, 33, 3.5, C.armor, { sw: 2 }));
  s.add(rect(4, 49, 56, 5, C.steelL, { sw: 2.5 }));
  s.add(poly(star(50, 16, 6, 2, 4), C.white, { sw: 1.2 }));
});

// Xạ thủ · gói III · Mưa Sao: 3 sao rơi chéo, vệt đuôi dài, chạm đất chớp.
icon('star_rain_3', (s) => {
  s.add(s.glow(34, 34, 30, C.gold, 0.35));
  for (const [x, y, r] of [[18, 22, 8], [44, 16, 6.5], [38, 46, 9]]) {
    s.add(polyline([[x - 14, y - 16], [x, y]], C.ink, 6), polyline([[x - 14, y - 16], [x, y]], C.lime, 3));
    s.add(poly(star(x, y, r, r * 0.42, 5, -90), C.gold, { sw: 2.5 }), circle(x, y, r * 0.25, C.white));
  }
  s.add(line(28, 60, 48, 60, C.lime, 2.5), line(32, 56, 34, 58, C.white, 1.5));
});

// Pháp sư · gói III · Bão Ánh Sáng: 3 cột sáng dọc giáng từ đĩa lục giác trên cao xuống vòng đất.
icon('light_storm_3', (s) => {
  s.add(s.glow(32, 36, 30, C.gold, 0.45));
  s.add(ellipse(32, 54, 26, 7, C.gold, { op: 0.3 }), ellipse(32, 54, 26, 7, 'none', { sw: 2.5, stroke: C.gold }));
  for (const [x, w, top] of [[14, 6, 18], [32, 10, 12], [50, 6, 18]]) {
    s.add(rect(x - w / 2, top, w, 54 - top, C.gold, { sw: 2.5 }), rect(x - w / 6, top, w / 3, 54 - top, GOLD_L));
  }
  s.add(poly(ngon(32, 10, 9, 6, -90, 6), '#B266FF', { sw: 2.5 }), poly(ngon(32, 10, 4, 6, -90, 3), C.white, { sw: 0 }));
  for (const [x, y] of [[8, 34], [56, 30]]) s.add(diamond(x, y, 2.5, 4, '#B266FF', { sw: 1.2 }));
});

// ----------------------------------------------------------------------- Biến thể (skills.json `variantOf`)
// Tên khung = id biến thể (<gốc>_v). Hình bóng khác hẳn icon gốc; giữ màu lớp. HUD ưu tiên khung này, thiếu → icon gốc.

// Hộ vệ · Khiên Neo: bức tường khiên 3 tấm cắm xuống vạch đất (cọc neo), đạn bay tới vỡ tia ở mặt trước.
icon('star_shield_1_v', (s) => {
  s.add(s.glow(30, 34, 30, C.cyan, 0.35));
  s.add(rect(2, 52, 60, 6, C.steelL, { sw: 2.5 }));
  for (const x of [10, 30, 50]) s.add(poly([[x - 3, 52], [x + 3, 52], [x, 61]], C.steel, { sw: 2 }));
  for (const [x, top] of [[4, 20], [22, 12], [40, 20]]) {
    s.add(poly([[x, top + 4], [x + 4, top], [x + 16, top], [x + 20, top + 4], [x + 20, 52], [x, 52]], BLUE, { sw: 3.5 }));
    s.add(rect(x + 11, top + 2, 7, 49, '#1E48B8'));
    s.add(poly([[x, top + 4], [x + 4, top], [x + 16, top], [x + 20, top + 4], [x + 20, 52], [x, 52]], 'none', { sw: 3.5 }));
    s.add(line(x + 5, top + 6, x + 5, 46, C.cyan, 2));
  }
  s.add(poly(star(32, 30, 7, 3, 5, -90), C.white, { sw: 1.8 }));
  // Đạn đến từ bên phải, vỡ tia ở mép tường.
  s.add(polyline([[62, 8], [56, 12]], C.orange, 3), poly(star(56, 14, 6, 2, 4, 0), C.white, { sw: 1.5 }));
});

// Hộ vệ · Sấm Rền: búa sấm nện thẳng xuống, sóng chấn động elip 2 vòng trên mặt đất, tia sét bắn ngang 2 bên.
icon('thunder_step_2_v', (s) => {
  s.add(s.glow(32, 46, 30, C.gold, 0.4, 18));
  s.add(ellipse(32, 50, 29, 9, 'none', { sw: 5, stroke: C.ink }), ellipse(32, 50, 29, 9, 'none', { sw: 2.5, stroke: C.gold }));
  s.add(ellipse(32, 50, 17, 5, 'none', { sw: 4, stroke: C.ink }), ellipse(32, 50, 17, 5, 'none', { sw: 2, stroke: C.cyan }));
  for (const d of [-1, 1]) {
    const b = bolt(32 + d * 8, 48, 32 + d * 30, 40, 3, 3, d + 3);
    s.add(polyline(b, C.ink, 5), polyline(b, C.gold, 2.5));
  }
  s.add(rect(28, 2, 8, 24, C.armor, { sw: 3 }), line(28.5, 10, 35.5, 10, C.cyan, 2));
  s.add(rect(14, 24, 36, 20, C.steelL, { sw: 3.5 }), rect(32, 24, 18, 20, C.steel, { op: 0.6 }), rect(14, 24, 36, 20, 'none', { sw: 3.5 }));
  s.add(rect(10, 26, 6, 16, BLUE, { sw: 2.5 }), rect(48, 26, 6, 16, BLUE, { sw: 2.5 }));
  const z = [[34, 27], [29, 34], [34, 34], [29, 41]];
  s.add(polyline(z, C.ink, 4.5), polyline(z, C.gold, 2.5));
});

// Xạ thủ · Tên Chẻ Ba: 3 mũi tên toả hình quạt từ một điểm bắn góc dưới trái, cung quạt lime.
icon('leaf_arrow_1_v', (s) => {
  s.add(s.glow(36, 28, 30, C.lime, 0.32));
  s.add(path('M38 6 A40 40 0 0 1 58 26', 'none', { sw: 2, stroke: C.lime, op: 0.8 }));
  for (const deg of [-75, -45, -15]) {
    const a = rad(deg);
    const x2 = 8 + Math.cos(a) * 48, y2 = 56 + Math.sin(a) * 48;
    s.add(line(8, 56, x2, y2, C.ink, 6), line(8, 56, x2, y2, '#C9A27A', 3));
    const hx = Math.cos(a), hy = Math.sin(a), px = -hy, py = hx;
    s.add(poly([[x2 + hx * 9, y2 + hy * 9], [x2 + px * 5, y2 + py * 5], [x2 - px * 5, y2 - py * 5]], C.lime, { sw: 2.2 }));
  }
  s.add(poly([[8, 56], [2, 48], [12, 50]], C.leaf, { sw: 2 }), poly([[8, 56], [16, 62], [14, 52]], C.leaf, { sw: 2 }));
  s.add(poly(ngon(8, 56, 4.5, 6), C.lime, { sw: 2 }));
});

// Xạ thủ · Dây Trói: cọc giáp (quái bị trói) quấn 3 vòng dây leo gai chéo, nút buộc lime, vòng đất.
icon('vine_trap_2_v', (s) => {
  s.add(s.glow(32, 34, 28, C.lime, 0.35));
  s.add(ellipse(32, 54, 24, 6, C.leafD, { sw: 2.5 }));
  s.add(rect(22, 8, 20, 46, C.armor, { sw: 3.5 }), rect(32, 9, 9, 44, '#1A2036'));
  s.add(poly(ngon(32, 16, 4, 6), '#FF4D2E', { sw: 1.5 }));
  for (const y of [22, 34, 46]) {
    const d = `M14 ${y + 6} Q32 ${y - 8} 50 ${y - 2}`;
    s.add(path(d, 'none', { sw: 7, stroke: C.ink }), path(d, 'none', { sw: 3.5, stroke: C.leaf }));
    for (const x of [20, 44]) s.add(poly([[x, y + (x < 32 ? 1 : -3)], [x + 2, y - 6 + (x < 32 ? 1 : -3)], [x + 4, y + (x < 32 ? 1 : -3)]], C.lime, { sw: 1.2 }));
  }
  s.add(poly(ngon(50, 32, 6, 4, 0), C.lime, { sw: 2.2 }), circle(50, 32, 2, C.white));
});

// Pháp sư · Lửa Nảy: 3 cầu lửa nhỏ dần nối bằng đường nảy cong nét đứt, chớp nảy ở mỗi điểm chạm.
icon('fireball_1_v', (s) => {
  s.add(s.glow(32, 34, 30, C.orange, 0.4));
  s.add(path('M12 48 Q20 14 34 34 Q44 50 54 16', 'none', { sw: 2.5, stroke: C.gold, extra: ' stroke-dasharray="4 4"' }));
  for (const [x, y] of [[23, 26], [43, 42]]) s.add(poly(star(x, y, 5, 1.8, 4, 0), C.white, { sw: 1 }));
  for (const [x, y, r] of [[12, 48, 10], [34, 34, 7.5], [54, 16, 5.5]]) {
    s.add(circle(x, y, r, C.orange, { sw: 3 }), circle(x + 0.5, y - 0.5, r * 0.62, C.gold), circle(x + 1, y - 1.5, r * 0.28, GOLD_L));
  }
  s.add(path('M4 56 Q2 50 6 46', 'none', { sw: 2.5, stroke: C.orange }));
});

// Pháp sư · Tường Băng: bức tường 3 khối lăng trụ băng đứng thành hàng trên vạch băng, đỉnh nhọn so le.
icon('ice_ring_2_v', (s) => {
  s.add(s.glow(32, 36, 30, ICE, 0.42));
  s.add(rect(2, 50, 60, 6, ICE, { sw: 2.5 }), line(6, 52, 58, 52, ICE_L, 1.2));
  for (const [x, top] of [[4, 18], [22, 8], [40, 16]]) {
    const p = [[x, 50], [x, top + 8], [x + 9, top], [x + 18, top + 8], [x + 18, 50]];
    s.add(poly(p, ICE_L, { sw: 3 }), poly([[x + 9, top], [x + 18, top + 8], [x + 18, 50], [x + 9, 50]], ICE, { sw: 0 }), poly(p, 'none', { sw: 3 }));
    s.add(line(x + 4, top + 10, x + 4, 44, C.white, 1.5));
  }
  s.add(poly(star(31, 30, 5, 1.6, 6, -90), C.white, { sw: 1.2 }));
});

// ----------------------------------------------------------------------- Nhập môn (skill_k_intro) · DES-SKILL-01 (Dom, 26/12)
// Bản "tập sự" của chiêu gói I: cùng họ hình với icon gói I nhưng đơn giản hơn, không có chi tiết nâng cấp
// (khiên không tia phản công, tên không xuyên vòng, đốm lửa nhỏ không đuôi) → bé thấy "cùng chiêu, bậc thấp".

// Hộ vệ · Khiên Sao · Nhập môn: khiên lục giác trơn chắn trước, cung chắn cyan phía trước, không tia phản công.
icon('star_shield_intro', (s) => {
  s.add(s.glow(30, 34, 28, C.cyan, 0.35));
  s.add(path('M48 12 A30 30 0 0 1 48 56', 'none', { sw: 6, stroke: C.ink }), path('M48 12 A30 30 0 0 1 48 56', 'none', { sw: 3, stroke: C.cyan }));
  const hex = ngon(28, 34, 22, 6, -90);
  s.add(poly(hex, BLUE, { sw: 4 }));
  s.add(poly([hex[0], hex[1], hex[2], hex[3], [28, 34]], '#1E48B8', { sw: 0 }));
  s.add(poly(hex, 'none', { sw: 4 }));
  s.add(poly(ngon(28, 34, 14, 6, -90), 'none', { sw: 2, stroke: C.cyan }));
  s.add(poly(star(28, 34, 7, 3, 5, -90), C.white, { sw: 1.8 }));
});

// Xạ thủ · Tên Xuyên Lá · Nhập môn: một mũi tên chéo đầu lá, vòng nạp lực ở đuôi (nạp rồi bắn), không vòng xuyên.
icon('leaf_arrow_intro', (s) => {
  s.add(s.glow(34, 30, 28, C.lime, 0.3));
  s.add(circle(14, 50, 11, 'none', { sw: 5, stroke: C.ink }), circle(14, 50, 11, 'none', { sw: 2.5, stroke: C.lime }));
  s.add(path('M5 44 A11 11 0 0 1 20 40', 'none', { sw: 2, stroke: C.white, op: 0.9 }));
  s.add(line(12, 52, 46, 18, C.ink, 7), line(12, 52, 46, 18, '#C9A27A', 3.5));
  s.add(poly([[12, 52], [6, 46], [14, 46]], C.leaf, { sw: 2 }), poly([[12, 52], [18, 58], [18, 50]], C.leaf, { sw: 2 }));
  s.add(g('rotate(-45 50 14)', path('M40 14 Q50 6 60 14 Q50 22 40 14Z', C.lime, { sw: 3 }), path('M40 14 Q50 6 60 14Z', '#5FCB1E', { sw: 0 }), line(42, 14, 58, 14, C.ink, 1.5)));
});

// Pháp sư · Tia Lửa: đốm lửa hình thoi nhọn lao chéo, vệt tia ngắn phía sau, chớp nổ nhỏ ở mũi.
icon('fire_spark', (s) => {
  s.add(s.glow(38, 28, 26, C.orange, 0.45));
  for (const [x1, y1, x2, y2] of [[8, 58, 26, 40], [6, 46, 18, 36], [20, 60, 30, 48]]) s.add(line(x1, y1, x2, y2, C.ink, 5), line(x1, y1, x2, y2, C.orange, 2.5));
  s.add(g('rotate(-45 36 30)', path('M18 30 Q30 22 52 30 Q30 38 18 30Z', C.orange, { sw: 3 }), path('M24 30 Q34 26 48 30 Q34 34 24 30Z', C.gold, { sw: 0 })));
  s.add(poly(star(50, 16, 10, 3, 4, 0), C.white, { sw: 1.8 }), circle(50, 16, 2.5, C.gold));
  for (const [x, y] of [[58, 28], [40, 8]]) s.add(diamond(x, y, 2, 2.5, C.gold, { sw: 1 }));
});

// ----------------------------------------------------------------------- Đòn J theo vũ khí · DES-SKILL-01 (Dom, 26/12)
// Tên khung = atk_<weaponTypes.id>. Mỗi vũ khí một hình bóng (kiếm chéo / búa nện / cung giương / nỏ ngang /
// pháo tia / súng / gậy phép / quyền trượng) + 1 dấu "đòn" (vệt chém, sóng nện, tia bắn). Màu kim loại + nhấn màu đòn.

// Kiếm: lưỡi kiếm chéo + vệt chém cung trắng-cyan.
icon('atk_sword', (s) => {
  s.add(s.glow(32, 32, 28, C.cyan, 0.3));
  s.add(path('M10 20 A30 30 0 0 1 48 58', 'none', { sw: 7, stroke: C.ink }), path('M10 20 A30 30 0 0 1 48 58', 'none', { sw: 3.5, stroke: C.cyan }), path('M14 22 A26 26 0 0 1 46 52', 'none', { sw: 1.5, stroke: C.white, op: 0.8 }));
  s.add(poly([[50, 6], [58, 6], [58, 14], [26, 46], [18, 38]], C.steelHi, { sw: 3.5 }), poly([[58, 6], [58, 14], [26, 46], [22, 42]], C.steelL, { sw: 0 }), poly([[50, 6], [58, 6], [58, 14], [26, 46], [18, 38]], 'none', { sw: 3.5 }));
  s.add(line(14, 34, 30, 50, C.ink, 8), line(14, 34, 30, 50, C.gold, 4));
  s.add(line(10, 54, 20, 44, C.ink, 7), line(10, 54, 20, 44, C.armor, 3.5));
  s.add(circle(8, 56, 3.5, C.gold, { sw: 2 }));
});

// Búa (DES-ICON-01, DQ-3): búa tạ vung CHÉO từ trên phải xuống trái + 2 vệt vung + sao nện ở góc dưới trái
// — dáng chéo, khác hẳn thunder_step_2_v (búa đứng thẳng + vòng sóng).
icon('atk_hammer', (s) => {
  s.add(s.glow(20, 44, 24, C.gold, 0.45));
  s.add(path('M52 40 A30 30 0 0 0 26 10', 'none', { sw: 6, stroke: C.ink }), path('M52 40 A30 30 0 0 0 26 10', 'none', { sw: 2.5, stroke: C.gold }));
  s.add(path('M58 30 A34 34 0 0 0 38 6', 'none', { sw: 4.5, stroke: C.ink }), path('M58 30 A34 34 0 0 0 38 6', 'none', { sw: 1.8, stroke: C.white, op: 0.8 }));
  s.add(line(56, 58, 30, 32, C.ink, 9), line(56, 58, 30, 32, C.wood, 4.5), line(52, 54, 48, 50, C.gold, 4.5));
  s.add(g('rotate(45 24 26)', rect(8, 14, 32, 24, C.steel, { sw: 4 }), rect(8, 14, 32, 8, C.steelHi), rect(8, 14, 32, 24, 'none', { sw: 4 }), rect(4, 17, 6, 18, C.armor, { sw: 2.5 }), rect(38, 17, 6, 18, C.armor, { sw: 2.5 }), poly(ngon(24, 26, 5, 6), C.gold, { sw: 2 })));
  s.add(poly(star(10, 54, 9, 3.2, 4), C.gold, { sw: 2 }), circle(10, 54, 2, C.white));
});

// Cung: cung giương dọc, dây kéo căng, mũi tên đặt sẵn hướng phải.
icon('atk_bow', (s) => {
  s.add(s.glow(32, 32, 28, C.lime, 0.3));
  s.add(path('M22 6 Q2 32 22 58', 'none', { sw: 8, stroke: C.ink }), path('M22 6 Q2 32 22 58', 'none', { sw: 4.5, stroke: C.wood }), path('M20 10 Q6 32 20 54', 'none', { sw: 1.5, stroke: C.lime }));
  s.add(polyline([[22, 6], [34, 32], [22, 58]], C.white, 1.5));
  s.add(line(34, 32, 54, 32, C.ink, 6), line(34, 32, 54, 32, '#C9A27A', 3));
  s.add(poly([[62, 32], [52, 26], [52, 38]], C.lime, { sw: 2.2 }));
  s.add(poly([[34, 32], [30, 26], [38, 28]], C.leaf, { sw: 1.5 }), poly([[34, 32], [30, 38], [38, 36]], C.leaf, { sw: 1.5 }));
});

// Nỏ: nỏ nằm ngang có báng, cánh cung ngang, mũi tên ngắn bắn phải + vệt.
icon('atk_crossbow', (s) => {
  s.add(s.glow(32, 32, 28, C.lime, 0.28));
  s.add(path('M40 10 Q30 32 40 54', 'none', { sw: 8, stroke: C.ink }), path('M40 10 Q30 32 40 54', 'none', { sw: 4.5, stroke: C.steelL }));
  s.add(polyline([[40, 10], [24, 32], [40, 54]], C.white, 1.5));
  s.add(rect(6, 28, 40, 9, C.wood, { sw: 3 }), rect(6, 34, 14, 10, C.wood, { sw: 2.5 }), rect(30, 28, 10, 9, C.armor));
  s.add(line(24, 32, 54, 32, C.ink, 5), line(24, 32, 54, 32, C.steelHi, 2.5), poly([[62, 32], [53, 27], [53, 37]], C.lime, { sw: 2 }));
  for (const y of [20, 44]) s.add(line(48, y, 58, y, C.lime, 2.5));
});

// Pháo tia sáng: nòng pháo dày hai tay, miệng pháo hút sáng, chùm tia vàng-trắng bắn phải.
icon('atk_beam_cannon', (s) => {
  s.add(s.glow(46, 30, 26, C.gold, 0.45));
  s.add(rect(36, 25, 28, 10, C.gold, { op: 0.55 }), rect(36, 28, 28, 4, GOLD_L));
  s.add(rect(6, 20, 32, 20, C.armor, { sw: 3.5 }), rect(6, 20, 32, 6, BLUE), rect(6, 20, 32, 20, 'none', { sw: 3.5 }));
  s.add(rect(14, 40, 8, 12, C.steel, { sw: 2.5 }));
  s.add(circle(40, 30, 9, C.steel, { sw: 3 }), circle(40, 30, 5, C.gold), circle(40, 30, 2.2, C.white));
  s.add(poly(star(58, 30, 7, 2, 4, 0), C.white, { sw: 1.2 }));
  for (const x of [12, 20, 28]) s.add(line(x, 30, x, 36, C.cyan, 2));
});

// Súng ánh sáng: súng ngắn một tay, nòng cyan, viên đạn sáng + chớp nòng.
icon('atk_gun', (s) => {
  s.add(s.glow(40, 26, 26, C.cyan, 0.38));
  s.add(poly([[8, 18], [42, 18], [42, 30], [26, 30], [22, 48], [10, 48], [14, 30], [8, 30]], C.armor, { sw: 3.5 }));
  s.add(rect(10, 20, 30, 4, C.steelL));
  s.add(rect(40, 20, 8, 8, C.cyan, { sw: 2.5 }));
  s.add(line(18, 36, 24, 36, C.cyan, 2));
  s.add(poly(star(52, 24, 7, 2.5, 4, 0), C.white, { sw: 1.5 }));
  s.add(rect(56, 22, 6, 4, C.cyan, { sw: 1.2 }));
});

// Gậy phép: gậy ngắn chéo, đầu tinh thể tím, phóng quả cầu phép vàng.
icon('atk_wand', (s) => {
  s.add(s.glow(40, 22, 26, '#B266FF', 0.38));
  s.add(line(10, 56, 36, 30, C.ink, 7), line(10, 56, 36, 30, C.wood, 3.5));
  s.add(poly([[34, 24], [42, 22], [44, 30], [38, 34]], C.gold, { sw: 2 }));
  s.add(poly([[40, 12], [48, 18], [44, 28], [36, 24]], '#B266FF', { sw: 2.5 }), poly([[40, 12], [48, 18], [44, 22]], '#D9B3FF', { sw: 0 }));
  s.add(circle(54, 10, 6, C.gold, { sw: 2.5 }), circle(54, 10, 2.5, GOLD_L));
  for (const [x, y] of [[58, 22], [46, 4]]) s.add(diamond(x, y, 2, 2.5, '#B266FF', { sw: 1 }));
});

// Quyền trượng: trượng dài hai tay đứng thẳng, vòng lục giác + lõi sáng ở đỉnh, vòng sóng phép quanh đỉnh.
icon('atk_scepter', (s) => {
  s.add(s.glow(32, 18, 26, C.gold, 0.4));
  s.add(circle(32, 18, 18, 'none', { sw: 2, stroke: '#B266FF', op: 0.85 }));
  s.add(rect(29, 26, 6, 34, C.wood, { sw: 2.5 }), rect(26, 56, 12, 5, C.gold, { sw: 2 }));
  s.add(poly(ngon(32, 18, 11, 6, -90), 'none', { sw: 6, stroke: C.ink }), poly(ngon(32, 18, 11, 6, -90), 'none', { sw: 3, stroke: C.gold }));
  s.add(poly(star(32, 18, 7, 3, 4, -90), C.white, { sw: 1.5 }), circle(32, 18, 2.2, C.gold));
  s.add(rect(24, 28, 16, 4, C.gold, { sw: 2 }));
});

// ======================================================================= CLIP 128×128
const CLIPS = {
  star_shield_1: { fps: 16, loop: false, facings: ['side'], frames: 6 },
  leaf_arrow_1: { fps: 20, loop: false, facings: ['side'], frames: 6 },
  fireball_1: { fps: 18, loop: false, facings: ['side'], frames: 6 },
  thunder_step_2: { fps: 20, loop: false, facings: ['side'], frames: 7 },
  vine_trap_2: { fps: 14, loop: false, facings: ['side'], frames: 8 },
  ice_ring_2: { fps: 14, loop: false, facings: ['side'], frames: 8 },
  light_dome_3: { fps: 14, loop: false, facings: ['side'], frames: 8 },
  star_rain_3: { fps: 18, loop: false, facings: ['side'], frames: 7 },
  light_storm_3: { fps: 18, loop: false, facings: ['side'], frames: 7 },
  // Biến thể (skills.json `variantOf`) — tên clip = id biến thể.
  star_shield_1_v: { fps: 16, loop: false, facings: ['side'], frames: 6 },
  ice_ring_2_v: { fps: 16, loop: false, facings: ['side'], frames: 6 },
  thunder_step_2_v: { fps: 20, loop: false, facings: ['side'], frames: 7 },
  leaf_arrow_1_v: { fps: 20, loop: false, facings: ['side'], frames: 6 },
  vine_trap_2_v: { fps: 16, loop: false, facings: ['side'], frames: 6 },
  vine_trap_2_v_bind: { fps: 18, loop: false, facings: ['side'], frames: 6 },
  fireball_1_v: { fps: 18, loop: false, facings: ['side'], frames: 5 },
};

// Khiên Sao (gói I) — chớp phản công: sao 5 cánh bừng ở tâm + vòng lục giác lan + 4 tia điện cyan.
function starShield1(i) {
  const s = new Svg(128);
  const t = i / 5;
  const op = [1, 1, 1, 0.8, 0.5, 0.25][i];
  const r = 14 + t * 34;
  s.add(s.glow(CX, CY, 24 + r, C.cyan, 0.6 * op));
  s.add(poly(ngon(CX, CY, r, 6, -90 + i * 5), 'none', { sw: [6, 5, 4, 3.5, 3, 2][i], stroke: C.cyan, op }));
  if (i >= 1) s.add(poly(ngon(CX, CY, r * 0.62, 6, -60), 'none', { sw: 2, stroke: BLUE, op }));
  if (i <= 3) {
    for (let k = 0; k < 4; k++) {
      const a = rad(k * 90 + 45 + i * 6);
      const L = [16, 30, 40, 44][i];
      const p = bolt(CX + Math.cos(a) * 8, CY + Math.sin(a) * 8, CX + Math.cos(a) * L, CY + Math.sin(a) * L, 4, 3.5, k + 2);
      s.add(polyline(p, C.ink, 5, { op }), polyline(p, C.cyan, 3, { op }), polyline(p, C.white, 1.1, { op }));
    }
  }
  const sr = [10, 16, 14, 11, 8, 5][i];
  s.add(poly(star(CX, CY, sr, sr * 0.42, 5, -90), C.white, { sw: 2, op }), poly(star(CX, CY, sr * 0.55, sr * 0.24, 5, -90), C.cyan, { sw: 0, op }));
  return s.toString();
}

// Tên Xuyên Lá (gói I) — chớp nòng xuyên: sóng xung hình nón sang phải, mảnh lá văng, vệt lime dài.
function leafArrow1(i) {
  const s = new Svg(128);
  const op = [1, 1, 0.9, 0.7, 0.45, 0.2][i];
  const L = [20, 44, 58, 62, 62, 62][i];
  s.add(s.glow(CX + L * 0.4, CY, 20 + L * 0.5, C.lime, 0.5 * op, 16));
  s.add(poly([[CX - 6, CY - 3], [CX + L, CY], [CX - 6, CY + 3]], C.white, { sw: 0, op }));
  s.add(polyline([[CX - 8, CY], [CX + L, CY]], C.lime, 2.5, { op }));
  for (const k of [0, 1]) {
    const rr = 10 + i * 6 + k * 8;
    s.add(path(`M${CX + rr * 0.3} ${CY - rr} Q${CX + rr} ${CY} ${CX + rr * 0.3} ${CY + rr}`, 'none', { sw: 3.5 - k, stroke: k ? C.leaf : C.lime, op: op * (1 - k * 0.3) }));
  }
  if (i >= 1) {
    for (const [a, d0, rot] of [[-40, 10, 20], [35, 14, -30], [-75, 8, 60], [80, 12, -70]]) {
      const d = d0 + i * 8;
      const x = CX + Math.cos(rad(a)) * d, y = CY + Math.sin(rad(a)) * d;
      s.add(g(`rotate(${rot + i * 25} ${x} ${y})`, path(`M${x - 5} ${y} Q${x} ${y - 4} ${x + 5} ${y} Q${x} ${y + 4} ${x - 5} ${y}Z`, C.lime, { sw: 1.5, op })));
    }
  }
  if (i <= 1) s.add(poly(star(CX, CY, 12 - i * 3, 3, 4, -90), C.white, { sw: 1.5 }));
  return s.toString();
}

// Cầu Lửa (gói I) — nạp lửa khi phóng: vòng lửa xoáy thu vào, lõi bừng, bắn bọt lửa ra phía trước (phải).
function fireball1(i) {
  const s = new Svg(128);
  const op = [0.9, 1, 1, 1, 0.7, 0.35][i];
  const ring = [36, 28, 20, 14, 22, 30][i];
  s.add(s.glow(CX, CY, ring + 20, C.orange, 0.6 * op));
  for (let k = 0; k < 6; k++) {
    const a = rad(k * 60 + i * 30);
    const x = CX + Math.cos(a) * ring, y = CY + Math.sin(a) * ring;
    s.add(path(`M${x} ${y} Q${CX + Math.cos(a + 0.5) * ring * 0.8} ${CY + Math.sin(a + 0.5) * ring * 0.8} ${CX + Math.cos(a + 0.9) * ring * 0.55} ${CY + Math.sin(a + 0.9) * ring * 0.55}`, 'none', { sw: 4, stroke: C.orange, op }));
    s.add(circle(x, y, 3.5, C.gold, { sw: 1.2, op }));
  }
  const core = [6, 9, 12, 15, 10, 6][i];
  s.add(circle(CX, CY, core, C.orange, { sw: 2.5, op }), circle(CX, CY - 1, core * 0.62, C.gold, { op }), circle(CX + 1, CY - 2, core * 0.3, GOLD_L, { op }));
  if (i >= 3) {
    const d = (i - 2) * 16;
    s.add(poly([[CX + 10, CY - 8], [CX + 18 + d, CY], [CX + 10, CY + 8]], C.orange, { sw: 2, op }), poly([[CX + 12, CY - 4], [CX + 14 + d, CY], [CX + 12, CY + 4]], C.gold, { sw: 0, op }));
  }
  if (i === 3) s.add(poly(star(CX, CY, 20, 5, 4, -45), C.white, { sw: 1.5, op: 0.9 }));
  return s.toString();
}

// Bước Chân Sấm (gói II) — tiếp đất sau cú lao: vệt tốc độ phía sau (trái), sét giáng, vòng sốc vàng/cyan lan.
function thunderStep2(i) {
  const s = new Svg(128);
  const op = [1, 1, 1, 0.9, 0.7, 0.45, 0.2][i];
  const r = [10, 22, 32, 40, 46, 50, 52][i];
  s.add(s.glow(CX, CY, r + 18, C.gold, 0.55 * op));
  s.add(circle(CX, CY, r, 'none', { sw: [8, 6, 5, 4, 3, 2.5, 2][i], stroke: C.gold, op }));
  s.add(circle(CX, CY, r * 0.7, 'none', { sw: 2, stroke: C.cyan, op: op * 0.8, dash: '6 6' }));
  for (const [dy, l] of [[-14, 40], [0, 54], [14, 36]]) {
    const len = l * (1 - i / 7);
    if (len > 4) s.add(line(CX - 14 - len, CY + dy, CX - 14, CY + dy, C.cyan, 3, { op }));
  }
  if (i <= 3) {
    const p = bolt(CX + 4, CY - 60, CX, CY, 6, 7, i + 3);
    s.add(polyline(p, C.ink, 8, { op }), polyline(p, C.gold, 5, { op }), polyline(p, C.white, 2, { op }));
  }
  if (i >= 1 && i <= 5) {
    for (let k = 0; k < 6; k++) {
      const a = rad(k * 60 + 30);
      const d = r * 0.9 + 4;
      s.add(poly(ngon(CX + Math.cos(a) * d, CY + Math.sin(a) * d, 3.5, 6), k % 2 ? C.cyan : C.gold, { sw: 1.2, op }));
    }
  }
  if (i <= 1) s.add(poly(star(CX, CY, 16 - i * 4, 4, 4, -90), C.white, { sw: 1.5 }));
  return s.toString();
}

// Bẫy Dây Leo (gói II) — đĩa bẫy rơi xuống, bung 8 dây leo + lưới bát giác tới mép vùng (khung cuối giữ nguyên khi vùng còn).
function vineTrap2(i) {
  const s = new Svg(128);
  const t = Math.min(1, i / 5);
  const R = ZR * t;
  if (i >= 2) s.add(circle(CX, CY, R, C.lime, { op: 0.12 }));
  // Dây leo tỏa.
  if (i >= 1) {
    for (let k = 0; k < 8; k++) {
      const a = rad(k * 45 + 22.5);
      const x = CX + Math.cos(a) * R, y = CY + Math.sin(a) * R;
      const q = `M${CX} ${CY} Q${CX + Math.cos(a + 0.45) * R * 0.6} ${CY + Math.sin(a + 0.45) * R * 0.6} ${x} ${y}`;
      s.add(path(q, 'none', { sw: 6, stroke: C.ink }), path(q, 'none', { sw: 3, stroke: C.leaf }));
      if (i >= 3) s.add(poly([[x, y], [x + Math.cos(a + 2.2) * 6, y + Math.sin(a + 2.2) * 6], [x + Math.cos(a) * 7, y + Math.sin(a) * 7]], C.lime, { sw: 1.5 }));
    }
  }
  // Lưới bát giác 2 tầng.
  if (i >= 3) {
    const o = Math.min(1, (i - 2) / 3);
    s.add(poly(ngon(CX, CY, R, 8, -90 + 22.5), 'none', { sw: 2.5, stroke: C.lime, op: o }));
    s.add(poly(ngon(CX, CY, R * 0.6, 8, -90 + 22.5), 'none', { sw: 2, stroke: C.lime, op: o * 0.8, dash: '5 4' }));
  }
  // Đĩa bẫy: rơi từ trên xuống ở khung 0, rồi nằm ở tâm.
  const dy = i === 0 ? -28 : 0;
  if (i === 0) s.add(line(CX, CY - 60, CX, CY - 36, C.lime, 2.5, { op: 0.7 }));
  s.add(poly(ngon(CX, CY + dy, 13, 8, -90 + 22.5), C.steel, { sw: 3.5 }));
  s.add(poly(ngon(CX, CY + dy, 7, 8, -90 + 22.5), C.lime, { sw: 2 }));
  if (i === 1) s.add(s.glow(CX, CY, 30, C.lime, 0.7), poly(star(CX, CY, 18, 4, 4, -90), C.white, { sw: 1.5 }));
  return s.toString();
}

// Vòng Băng (gói II) — mặt đất đóng băng lan ra, 8 tinh thể băng trồi lên quanh mép vùng (khung cuối giữ).
function iceRing2(i) {
  const s = new Svg(128);
  const t = Math.min(1, (i + 1) / 5);
  const R = ZR * t;
  s.add(circle(CX, CY, R, ICE, { op: 0.16 }));
  s.add(circle(CX, CY, R, 'none', { sw: 5, stroke: C.ink, op: 0.5 }), circle(CX, CY, R, 'none', { sw: 3, stroke: ICE }));
  // Vết nứt băng hướng tâm.
  for (let k = 0; k < 6; k++) {
    const a = rad(k * 60 + 10);
    s.add(polyline([[CX + Math.cos(a) * 6, CY + Math.sin(a) * 6], [CX + Math.cos(a + 0.15) * R * 0.5, CY + Math.sin(a + 0.15) * R * 0.5], [CX + Math.cos(a - 0.05) * R * 0.85, CY + Math.sin(a - 0.05) * R * 0.85]], ICE_L, 1.5, { op: 0.8 }));
  }
  // Tinh thể trồi lên mép (cao dần).
  if (i >= 3) {
    const hi = [0, 0, 0, 6, 12, 15, 14, 14][i];
    for (let k = 0; k < 8; k++) {
      const a = rad(k * 45);
      const x = CX + Math.cos(a) * R, y = CY + Math.sin(a) * R;
      const h = Math.min(hi, y - 2.5); // gai trên cùng thấp hơn để không bị khung cắt đỉnh (K-901)
      const p = [[x - 5, y + 3], [x - 1, y - h], [x + 2, y - h * 0.7], [x + 5, y + 3]];
      s.add(poly(p, ICE_L, { sw: 2 }), poly([p[1], p[2], p[3], [x, y + 3]], ICE, { sw: 0 }));
    }
  }
  if (i <= 2) s.add(s.glow(CX, CY, 26, ICE, 0.7), poly(star(CX, CY, 14 - i * 3, 3, 6, -90), C.white, { sw: 1.5 }));
  if (i >= 5) for (const [x, y] of [[CX - 18, CY - 12], [CX + 14, CY + 16], [CX + 20, CY - 20]]) s.add(poly(star(x, y + (i % 2) * 2, 3.5, 1, 4), C.white, { sw: 0, op: 0.85 }));
  return s.toString();
}

// Hộ Thần Ánh Sáng (gói III) — vòm lục giác dựng quanh Hộ vệ: vòng đất lan, ô lục giác bật sáng lần lượt, chớp rồi dịu.
function lightDome3(i) {
  const s = new Svg(128);
  const R = ZR * Math.min(1, (i + 1) / 4);
  const op = i >= 6 ? 0.6 : 1;
  s.add(s.glow(CX, CY, R + 12, C.cyan, 0.45 * op));
  s.add(circle(CX, CY, R, BLUE, { op: 0.2 * op }));
  s.add(circle(CX, CY, R, 'none', { sw: 6, stroke: C.ink, op: 0.55 * op }), circle(CX, CY, R, 'none', { sw: 3.5, stroke: C.cyan, op }));
  // Lưới lục giác bên trong (bật dần theo vòng).
  const cells = [];
  for (let q = -3; q <= 3; q++) for (let r = -3; r <= 3; r++) {
    const x = CX + 15 * (q + r / 2), y = CY + 13 * r;
    const d = Math.hypot(x - CX, y - CY);
    if (d < R - 7) cells.push([x, y, d]);
  }
  for (const [x, y, d] of cells) {
    const lit = i >= 2 && d <= (i - 1) * 14;
    s.add(poly(ngon(x, y, 7, 6, -90), lit ? C.cyan : 'none', { sw: 1.5, stroke: C.cyan, op: (lit ? 0.35 : 0.6) * op }));
  }
  if (i === 4) s.add(circle(CX, CY, R, C.white, { op: 0.25 }));
  // Hạt sáng bay quanh vòm.
  for (let k = 0; k < 3; k++) {
    const a = rad(k * 120 + i * 30);
    s.add(poly(ngon(CX + Math.cos(a) * R, CY + Math.sin(a) * R, 3, 6), C.white, { sw: 1, op }));
  }
  return s.toString();
}

// Mưa Sao (gói III) — một sao rơi chéo từ trên cao, chạm tâm vùng: chớp sao 5 cánh + vòng lan + mảnh sao văng.
function starRain3(i) {
  const s = new Svg(128);
  if (i <= 1) {
    const x = CX - 30 + i * 22, y = 6 + i * 40;
    s.add(polyline([[x - 26, y - 26], [x, y]], C.ink, 7), polyline([[x - 26, y - 26], [x, y]], C.lime, 3.5));
    s.add(s.glow(x, y, 16, C.gold, 0.7), poly(star(x, y, 10, 4, 5, -90 + i * 30), C.gold, { sw: 2.5 }), circle(x, y, 2.5, C.white));
    s.add(circle(CX, CY, ZR, 'none', { sw: 2, stroke: C.gold, op: 0.35 + i * 0.2, dash: '6 6' }));
    return s.toString();
  }
  const k = i - 2; // 0..4
  const op = [1, 1, 0.8, 0.5, 0.25][k];
  const r = [16, 32, 44, 52, 54][k];
  s.add(s.glow(CX, CY, r + 16, C.gold, 0.7 * op));
  s.add(circle(CX, CY, r, 'none', { sw: [7, 5, 4, 3, 2][k], stroke: C.gold, op }));
  s.add(circle(CX, CY, r * 0.75, 'none', { sw: 2, stroke: C.lime, op: op * 0.8 }));
  const sr = [20, 16, 11, 7, 4][k];
  s.add(poly(star(CX, CY, sr, sr * 0.42, 5, -90), C.gold, { sw: 2.5, op }), poly(star(CX, CY, sr * 0.5, sr * 0.2, 5, -90), C.white, { sw: 0, op }));
  for (let m = 0; m < 6; m++) {
    const a = rad(m * 60 + 15);
    const d = r * 0.85;
    s.add(poly(star(CX + Math.cos(a) * d, CY + Math.sin(a) * d, 4, 1.6, 4, m * 20), m % 2 ? C.lime : C.gold, { sw: 1.2, op }));
  }
  return s.toString();
}

// Bão Ánh Sáng (gói III) — cột sáng giáng thẳng xuống tâm vùng: báo trước (vòng), cột bừng, sóng sáng lan, tia tím-vàng.
function lightStorm3(i) {
  const s = new Svg(128);
  const op = [0.6, 1, 1, 1, 0.75, 0.45, 0.2][i];
  if (i === 0) {
    s.add(circle(CX, CY, ZR, 'none', { sw: 2.5, stroke: C.gold, op: 0.6, dash: '8 6' }), poly(ngon(CX, CY, 10, 6), 'none', { sw: 2, stroke: '#B266FF' }));
    s.add(rect(CX - 2, 0, 4, CY, GOLD_L, { op: 0.5 }));
    return s.toString();
  }
  const r = [0, 18, 32, 44, 52, 54, 54][i];
  const w = [0, 22, 30, 24, 16, 10, 6][i];
  s.add(s.glow(CX, CY, r + 18, C.gold, 0.6 * op));
  s.add(circle(CX, CY, r, C.gold, { op: 0.15 * op }), circle(CX, CY, r, 'none', { sw: 3.5, stroke: C.gold, op }));
  // Cột sáng (từ mép trên khung xuống tâm), lõi trắng.
  s.add(rect(CX - w / 2, 0, w, CY + 4, C.gold, { op: 0.85 * op }), rect(CX - w / 5, 0, (w * 2) / 5, CY + 4, C.white, { op }));
  s.add(ellipse(CX, CY, w * 0.9 + 4, w * 0.45 + 2, GOLD_L, { op }));
  if (i >= 2 && i <= 5) {
    for (let k = 0; k < 4; k++) {
      const a = rad(k * 90 + 45 + i * 10);
      const L = r * 0.9;
      const p = bolt(CX + Math.cos(a) * 10, CY + Math.sin(a) * 10, CX + Math.cos(a) * L, CY + Math.sin(a) * L, 4, 4, k + i);
      s.add(polyline(p, C.ink, 5, { op }), polyline(p, k % 2 ? '#B266FF' : C.gold, 3, { op }));
    }
  }
  if (i >= 3) for (const [a, d] of [[-30, 0.7], [100, 0.6], [210, 0.8]]) s.add(diamond(CX + Math.cos(rad(a)) * r * d, CY + Math.sin(rad(a)) * r * d, 3, 4.5, '#B266FF', { sw: 1.2, op }));
  return s.toString();
}

// ----------------------------------------------------------------------- Biến thể: clip riêng
// Trụ tường (Khiên Neo / Tường Băng): vẽ ĐỨNG trên mặt đất, chân ở neo (64,112) — game rải nhiều trụ dọc đoạn tường.
const GY = 112;

// Khiên Neo — cọc neo vàng giáng xuống, khung thép bật lên, trường năng lượng lục giác cyan giữa khung, sao hộ vệ.
function anchorPylon(i) {
  const s = new Svg(128);
  const k = [0, 0.25, 0.7, 1.08, 1, 1][i];
  const H = 64 * k;
  s.add(ellipse(CX, GY, 24, 6, '#000', { op: 0.3 }));
  if (i === 0) {
    s.add(rect(CX - 3, 0, 6, GY - 6, C.gold, { op: 0.55 }), rect(CX - 1, 0, 2, GY - 6, C.white, { op: 0.9 }));
    s.add(s.glow(CX, GY, 26, C.gold, 0.8, 9), poly([[CX - 6, GY - 22], [CX + 6, GY - 22], [CX, GY - 2]], C.gold, { sw: 2.5 }));
    return s.toString();
  }
  // Vết nứt + quầng dưới chân.
  s.add(s.glow(CX, GY - 2, 30, C.cyan, i === 3 ? 0.7 : 0.4, 9));
  for (const [dx, dy] of [[-22, 3], [20, 4], [-12, 6], [14, -2]]) s.add(polyline([[CX + dx * 0.4, GY], [CX + dx * 0.75, GY + dy * 0.5], [CX + dx, GY + dy]], C.ink, 2, { op: 0.7 }));
  const top = GY - 4 - H;
  if (H > 6) {
    const L = CX - 18, R = CX + 18;
    // Trường năng lượng.
    const field = [[L + 3, GY - 6], [L + 3, top + 10], [CX, top + 2], [R - 3, top + 10], [R - 3, GY - 6]];
    s.add(poly(field, C.cyan, { sw: 0, op: 0.28 }));
    for (let y = GY - 14; y > top + 12; y -= 12) for (const x of [CX - 7, CX + 7]) s.add(poly(ngon(x + ((y / 12) % 2 ? 7 : 0) - 3.5, y, 6, 6), 'none', { sw: 1.2, stroke: ICE_L, op: 0.6 }));
    // Khung thép hai trụ + mái lục giác.
    s.add(rect(L - 3, top + 8, 7, GY - 6 - top - 8, C.armor, { sw: 2.5 }), rect(R - 4, top + 8, 7, GY - 6 - top - 8, '#1A2036', { sw: 2.5 }));
    s.add(line(L, top + 12, L, GY - 10, C.cyan, 1.6), line(R, top + 12, R, GY - 10, BLUE, 1.6));
    s.add(poly([[L - 4, top + 12], [CX, top], [R + 4, top + 12], [R, top + 16], [CX, top + 6], [L, top + 16]], BLUE, { sw: 2.5 }));
    s.add(poly(field, 'none', { sw: 2, stroke: C.cyan }));
    if (H > 30) s.add(poly(star(CX, top + H * 0.42 + 8, 8, 3.4, 5, -90), C.white, { sw: 1.8 }), poly(star(CX, top + H * 0.42 + 8, 4, 1.7, 5, -90), C.gold, { sw: 0 }));
  }
  // Chân cọc neo (vuốt thép cắm đất).
  s.add(poly([[CX - 22, GY - 4], [CX - 12, GY - 8], [CX - 8, GY + 2]], C.steelL, { sw: 2 }), poly([[CX + 22, GY - 4], [CX + 12, GY - 8], [CX + 8, GY + 2]], C.steel, { sw: 2 }));
  s.add(rect(CX - 10, GY - 10, 20, 8, C.gold, { sw: 2.5 }), line(CX - 7, GY - 7, CX + 7, GY - 7, GOLD_L, 1.4));
  if (i === 3) s.add(s.glow(CX, top + 20, 30, C.white, 0.6), poly(star(CX, top + 4, 12, 3, 4, -90), C.white, { sw: 1.5 }));
  if (i === 4) for (const [x, y] of [[CX - 26, top + 14], [CX + 25, top + 30], [CX - 22, GY - 26]]) s.add(poly(star(x, y, 4, 1.4, 4), C.cyan, { sw: 1 }));
  return s.toString();
}

// Tường Băng — vòng sương giá trên đất, lăng trụ băng chính + 2 mảnh phụ trồi lên (vượt đà rồi khựng), lấp lánh.
function icePylon(i) {
  const s = new Svg(128);
  const k = [0.12, 0.45, 0.85, 1.08, 1, 1][i];
  s.add(ellipse(CX, GY, 26, 6.5, ICE, { op: 0.35 }), ellipse(CX, GY, 26, 6.5, 'none', { sw: 2, stroke: ICE_L, op: 0.8 }));
  s.add(s.glow(CX, GY - 10, 34, ICE, i === 3 ? 0.6 : 0.35, 22));
  const prism = (x, w, h, lean) => {
    const top = GY - 2 - h;
    const p = [[x - w / 2, GY - 1], [x - w / 2 + lean * 0.4, top + 10], [x + lean, top], [x + w / 2 + lean * 0.4, top + 10], [x + w / 2, GY - 1]];
    s.add(poly(p, ICE_L, { sw: 2.5, op: 0.92 }));
    s.add(poly([[x + lean, top], [x + w / 2 + lean * 0.4, top + 10], [x + w / 2, GY - 1], [x + lean * 0.2, GY - 1]], ICE, { sw: 0, op: 0.9 }));
    s.add(poly(p, 'none', { sw: 2.5 }));
    s.add(line(x - w / 2 + 4, top + 14, x - w / 2 + 4, GY - 8, C.white, 1.6, { op: 0.9 }));
  };
  prism(CX - 15, 16, 34 * k, -4);
  prism(CX + 15, 16, 42 * k, 4);
  prism(CX, 24, 66 * k, 0);
  // Gai băng nhỏ quanh chân.
  for (const [x, h] of [[CX - 25, 8], [CX + 25, 9], [CX - 6, 6]]) s.add(poly([[x - 3, GY], [x, GY - h * Math.min(1, k + 0.3)], [x + 3, GY]], ICE_L, { sw: 1.5 }));
  if (i === 3) s.add(poly(star(CX, GY - 66 * k, 12, 3, 4, -90), C.white, { sw: 1.5 }));
  if (i >= 4) for (const [x, y] of [[CX - 20, GY - 38], [CX + 10, GY - 56], [CX + 22, GY - 20]]) s.add(poly(star(x, y + (i % 2) * 3, 3.5, 1, 4), C.white, { sw: 0, op: 0.9 }));
  return s.toString();
}

// Sấm Rền — búa sấm nện: chớp trắng-vàng ở tâm, sét giáng, sóng chấn động vàng có tia điện bò trên vành, nứt đất, đá văng.
function thunderSlam(i) {
  const s = new Svg(128);
  const op = [1, 1, 1, 0.9, 0.7, 0.45, 0.2][i];
  const r = [12, 24, 36, 46, 52, 54, 54][i];
  s.add(s.glow(CX, CY, r + 20, C.gold, 0.6 * op));
  // Nứt đất tỏa (giữ từ khung 1).
  if (i >= 1) {
    for (let k = 0; k < 7; k++) {
      const a = rad(k * 51 + 10);
      const L = Math.min(r, 48);
      const p = [[CX + Math.cos(a) * 8, CY + Math.sin(a) * 8], [CX + Math.cos(a + 0.18) * L * 0.55, CY + Math.sin(a + 0.18) * L * 0.55], [CX + Math.cos(a - 0.05) * L, CY + Math.sin(a - 0.05) * L]];
      s.add(polyline(p, C.ink, 4, { op: op * 0.8 }), polyline(p, C.gold, 1.6, { op }));
    }
  }
  // Vành sóng + tia điện bò trên vành.
  s.add(circle(CX, CY, r, 'none', { sw: [9, 7, 6, 5, 4, 3, 2][i] + 3, stroke: C.ink, op: op * 0.6 }), circle(CX, CY, r, 'none', { sw: [9, 7, 6, 5, 4, 3, 2][i], stroke: C.gold, op }));
  if (i >= 1 && i <= 5) {
    for (let k = 0; k < 6; k++) {
      const a0 = rad(k * 60 + i * 17), a1 = a0 + rad(26);
      const p = bolt(CX + Math.cos(a0) * r, CY + Math.sin(a0) * r, CX + Math.cos(a1) * r, CY + Math.sin(a1) * r, 3, 4, k + i);
      s.add(polyline(p, C.cyan, 2.5, { op }), polyline(p, C.white, 1, { op }));
    }
    // Đá văng.
    for (let k = 0; k < 5; k++) {
      const a = rad(k * 72 + 30);
      const d = r * 0.7 + 6;
      s.add(poly(ngon(CX + Math.cos(a) * d, CY + Math.sin(a) * d - (i < 4 ? 6 - i : 0), 4.5 - i * 0.5, 5, k * 20), C.steelL, { sw: 1.5, op }));
    }
  }
  // Sét giáng + chớp tâm (đầu búa).
  if (i <= 2) {
    const p = bolt(CX - 6, CY - 64, CX, CY, 6, 8, i + 7);
    s.add(polyline(p, C.ink, 9, { op }), polyline(p, C.gold, 5.5, { op }), polyline(p, C.white, 2, { op }));
    s.add(rect(CX - 14, CY - 10 - (2 - i) * 6, 28, 16, C.steelL, { sw: 3, op: 1 - i * 0.3 }), rect(CX - 18, CY - 8 - (2 - i) * 6, 6, 12, BLUE, { sw: 2, op: 1 - i * 0.3 }), rect(CX + 12, CY - 8 - (2 - i) * 6, 6, 12, BLUE, { sw: 2, op: 1 - i * 0.3 }));
  }
  if (i <= 1) s.add(poly(star(CX, CY, 22 - i * 4, 5, 8, -90), C.white, { sw: 1.5 }), circle(CX, CY, 7, GOLD_L));
  return s.toString();
}

// Tên Chẻ Ba — chớp nòng: dây cung lóe, 3 vệt lime tỏa quạt ±15° sang phải, đầu mũi tên chevron, lá thép văng.
function leafArrowV(i) {
  const s = new Svg(128);
  const op = [1, 1, 1, 0.8, 0.5, 0.25][i];
  const L = [10, 34, 54, 60, 60, 60][i];
  s.add(s.glow(CX + 20, CY, 34, C.lime, 0.4 * op, 24));
  s.add(path(`M${CX - 6} ${CY - 22} Q${CX - 14} ${CY} ${CX - 6} ${CY + 22}`, 'none', { sw: 3, stroke: C.lime, op }));
  for (const deg of [-15, 0, 15]) {
    const a = rad(deg), c = Math.cos(a), sn = Math.sin(a);
    const x2 = CX + c * L, y2 = CY + sn * L;
    s.add(line(CX - 4, CY, x2, y2, C.ink, 6, { op: op * 0.7 }), line(CX - 4, CY, x2, y2, C.lime, 3.5, { op }), line(CX - 4, CY, x2, y2, C.white, 1.2, { op }));
    if (i >= 1) {
      const px = -sn, py = c;
      s.add(poly([[x2 + c * 8, y2 + sn * 8], [x2 + px * 5, y2 + py * 5], [x2 + c * 2, y2 + sn * 2], [x2 - px * 5, y2 - py * 5]], C.lime, { sw: 1.8, op }));
    }
  }
  // Cung quạt nét đứt nối 3 đầu.
  if (i >= 2) s.add(path(`M${CX + Math.cos(rad(-15)) * L * 0.8} ${CY + Math.sin(rad(-15)) * L * 0.8} A${L * 0.8} ${L * 0.8} 0 0 1 ${CX + Math.cos(rad(15)) * L * 0.8} ${CY + Math.sin(rad(15)) * L * 0.8}`, 'none', { sw: 2, stroke: C.lime, op: op * 0.8, extra: ' stroke-dasharray="4 3"' }));
  if (i >= 1) for (const [a, d0, rot] of [[-60, 10, 30], [70, 12, -40], [180, 8, 0]]) {
    const d = d0 + i * 6;
    const x = CX + Math.cos(rad(a)) * d, y = CY + Math.sin(rad(a)) * d;
    s.add(g(`rotate(${rot + i * 30} ${x} ${y})`, poly([[x - 5, y], [x, y - 3], [x + 5, y], [x, y + 3]], C.leaf, { sw: 1.4, op })));
  }
  if (i <= 1) s.add(poly(ngon(CX, CY, 9 - i * 3, 6), C.lime, { sw: 2 }), poly(star(CX, CY, 14, 3, 4, -90), C.white, { sw: 1.2 }));
  return s.toString();
}

// Dây Trói (bẫy) — vỏ hạt thép rơi, nổ bung thành hàm bẫy: vành dây leo + 10 răng gai hướng tâm, ký hiệu lime giữa (khung cuối giữ khi bẫy còn).
function vineSnare(i) {
  const s = new Svg(128);
  const R = ZR - 4;
  if (i === 0) {
    s.add(line(CX, CY - 62, CX, CY - 30, C.lime, 2.5, { op: 0.7 }));
    s.add(poly(ngon(CX, CY - 22, 10, 6), C.steel, { sw: 3 }), poly(ngon(CX, CY - 22, 4.5, 6), C.lime, { sw: 1.5 }));
    s.add(circle(CX, CY, R, 'none', { sw: 2, stroke: C.lime, op: 0.4, dash: '5 5' }));
    return s.toString();
  }
  const t = Math.min(1, i / 4);
  s.add(circle(CX, CY, R, C.leafD, { op: 0.22 }));
  // Vành dây leo xoắn (2 sợi lệch pha).
  for (const [ph, col] of [[0, C.leaf], [Math.PI / 6, C.lime]]) {
    const pts = [];
    for (let k = 0; k <= 36; k++) {
      const a = (k / 36) * Math.PI * 2;
      const rr = R + Math.sin(a * 6 + ph) * 3;
      pts.push([CX + Math.cos(a) * rr, CY + Math.sin(a) * rr]);
    }
    s.add(polyline(pts, C.ink, 5.5), polyline(pts, col, 2.6));
  }
  // Răng gai hướng tâm (dài dần).
  for (let k = 0; k < 10; k++) {
    const a = rad(k * 36 + 18);
    const L = 18 * t;
    const bx = CX + Math.cos(a) * R, by = CY + Math.sin(a) * R;
    const tx = CX + Math.cos(a) * (R - L), ty = CY + Math.sin(a) * (R - L);
    const px = -Math.sin(a) * 4, py = Math.cos(a) * 4;
    if (L > 2) s.add(poly([[bx + px, by + py], [tx + px * 0.6, ty + py * 0.6], [tx - px * 0.2, ty - py * 0.2], [bx - px, by - py]], C.lime, { sw: 2 }));
  }
  // Lõi bẫy: đĩa thép + ký hiệu lá.
  s.add(poly(ngon(CX, CY, 11, 6), C.steel, { sw: 3 }));
  s.add(path(`M${CX} ${CY - 7} Q${CX + 7} ${CY} ${CX} ${CY + 7} Q${CX - 7} ${CY} ${CX} ${CY - 7}Z`, i === 5 ? GOLD_L : C.lime, { sw: 1.5 }));
  if (i === 1) s.add(s.glow(CX, CY, 34, C.lime, 0.7), poly(star(CX, CY, 20, 4, 4, -90), C.white, { sw: 1.5 }));
  return s.toString();
}

// Dây Trói (trúng) — 4 dây leo quất từ đất lên quấn quanh quái: xoắn khép dần thành cột, vòng siết lime, chớp lóe.
function vineBind(i) {
  const s = new Svg(128);
  const t = Math.min(1, (i + 1) / 4);
  const op = i === 5 ? 0.6 : 1;
  s.add(ellipse(CX, CY + 22, 26, 8, C.leafD, { op: 0.35 * op }));
  for (let k = 0; k < 4; k++) {
    const a0 = rad(k * 90 + 20);
    const pts = [];
    const n = 12;
    for (let m = 0; m <= n * t; m++) {
      const u = m / n;
      const a = a0 + u * Math.PI * 1.6;
      const rr = 26 * (1 - u * 0.62);
      pts.push([CX + Math.cos(a) * rr, CY + 22 - u * 52 + Math.sin(a) * rr * 0.35]);
    }
    if (pts.length > 1) s.add(polyline(pts, C.ink, 6, { op }), polyline(pts, k % 2 ? C.leaf : C.lime, 3, { op }));
    if (pts.length > 1) {
      const [x, y] = pts[pts.length - 1];
      s.add(poly([[x - 3, y + 2], [x, y - 5], [x + 3, y + 2]], C.lime, { sw: 1.2, op }));
    }
  }
  if (i >= 3) for (const y of [CY + 8, CY - 6, CY - 20]) s.add(ellipse(CX, y, 13, 4, 'none', { sw: 4.5, stroke: C.ink, op }), ellipse(CX, y, 13, 4, 'none', { sw: 2.2, stroke: C.lime, op }));
  if (i === 2) s.add(s.glow(CX, CY - 4, 30, C.lime, 0.7), poly(star(CX, CY - 4, 18, 4, 4, -90), C.white, { sw: 1.5 }));
  return s.toString();
}

// Lửa Nảy — dải kéo giãn (phủ hết bề ngang 128): vệt lửa nảy hình cung từ trái sang phải, cầu lửa ở đầu, chớp nảy khi chạm.
function fireBounce(i) {
  const s = new Svg(128);
  const Y = 64;
  const at = (u) => [u * 128, Y - 30 * Math.sin(Math.PI * u)];
  const head = [0.35, 0.7, 1, 1, 1][i];
  const tail = [0, 0.1, 0.35, 0.7, 0.9][i];
  const op = [1, 1, 1, 0.75, 0.4][i];
  const pts = [];
  for (let u = tail; u <= head + 1e-6; u += 0.04) pts.push(at(Math.min(u, head)));
  if (pts.length > 1) s.add(polyline(pts, C.orange, 11, { op: 0.45 * op }), polyline(pts, C.gold, 5.5, { op }), polyline(pts, GOLD_L, 2, { op }));
  // Mốc mép trái/phải (trong suốt gần như hoàn toàn) để khung không bị cắt viền → kéo giãn đúng 2 đầu.
  s.add(rect(0, Y - 1, 1, 2, C.white, { op: 0.02 }), rect(127, Y - 1, 1, 2, C.white, { op: 0.02 }));
  const [hx, hy] = at(head);
  if (i <= 2) s.add(s.glow(hx, hy, 18, C.orange, 0.8), circle(hx, hy, 8, C.orange, { sw: 2.5 }), circle(hx + 0.5, hy - 0.5, 5, C.gold), circle(hx + 1, hy - 1.5, 2.2, GOLD_L));
  if (i >= 2) s.add(s.glow(122, Y, 20, C.orange, 0.7 * op), poly(star(122, Y, [14, 11, 7][i - 2], 3, 4, 0), C.white, { sw: 1.5, op }));
  for (const u of [0.2, 0.45, 0.6]) if (u > tail && u < head) {
    const [x, y] = at(u);
    s.add(diamond(x + 3, y + 7, 2, 3, C.gold, { sw: 1, op }));
  }
  return s.toString();
}

const GEN = {
  star_shield_1_v: anchorPylon,
  ice_ring_2_v: icePylon,
  thunder_step_2_v: thunderSlam,
  leaf_arrow_1_v: leafArrowV,
  vine_trap_2_v: vineSnare,
  vine_trap_2_v_bind: vineBind,
  fireball_1_v: fireBounce,
  star_shield_1: starShield1,
  leaf_arrow_1: leafArrow1,
  fireball_1: fireball1,
  thunder_step_2: thunderStep2,
  vine_trap_2: vineTrap2,
  ice_ring_2: iceRing2,
  light_dome_3: lightDome3,
  star_rain_3: starRain3,
  light_storm_3: lightStorm3,
};

// Hệ chiêu theo dòng (IN-28, K-251227-109): 20 chiêu MỚI + 7 icon dòng, vẽ ở class_kit_icons.mjs.
addClassKitIcons(icon);
// 15 icon riêng cho chiêu đang dùng lại icon cũ (Heather K-154), tên khung = id chiêu.
addClassKitIconsOwn(icon);
// 25 icon riêng cho bộ chiêu theo vũ khí (IN-59 B, Heather K-251227-157): 10 Búa + 15 Gậy 2 tay, tên khung = id chiêu.
addWeaponSkillIcons(icon);
addWeaponSkillVariantIcons(icon); // 22 icon biến thể dạng 2 `<id chiêu vũ khí>_v1` (K-251227-182)
addWeaponSkillIconsK395(icon); // vẽ lại 24 icon trùng hình theo SKILL-VISUAL-AUDIT (K-251229-395), ghi đè cùng tên
addWeaponSkillIconsK519(icon); // vẽ lại 53 icon vũ khí còn lại cùng luật K-395 (H-46, K-251230-519), ghi đè cùng tên
addAssassinIcons(icon); // 31 icon nghề Sát Thủ: 3 vũ khí atk_*, 10 chiêu kit_assassin_*, 16 nút tp_assassin_*, dấu mark_stealth / mark_lost (S96-05, Heather)
addAlchemistIcons(icon); // 28 icon nghề Dược Sĩ: 3 vũ khí atk_*, 10 chiêu kit_alchemist_*, 13 nút tp_alchemist_*, dấu mark_poison / mark_sleep (S97-05, Heather)
addTalentSkillIcons(icon); // 3 huy hiệu hàng kit_line_doc / yduoc / talent + 11 chiêu phụ Trấn Phái tal_* của Hộ vệ, Pháp sư, Xạ thủ (K-251231-732, Dom)
addTalentT4Icons(icon); // 6 icon chiêu lớn tầng 4 tal_<lối>_t4 (K-251231-747, Dom)

// Hiệu ứng chiêu riêng lô 1 (IN-41a, K-251227-132): 23 clip mới tên theo id chiêu kit_*, vẽ ở skill_vfx_lot1.mjs.
addSkillVfxLot1(CLIPS, GEN);

// Hiệu ứng chiêu riêng lô 2 (IN-41a, K-251227-154, Heather): 22 clip mới cho 16 chiêu mượn cùng hệ, vẽ ở skill_vfx_lot2.mjs.
addSkillVfxLot2(CLIPS, GEN);

// Hiệu ứng chiêu theo vũ khí Búa + Gậy 2 tay (K-251227-169, Heather): 31 clip cho 25 chiêu <id>_hammer / <id>_scepter, vẽ ở skill_vfx_hammer_scepter.mjs.
addSkillVfxHammerScepter(CLIPS, GEN);

// Hiệu ứng chiêu hệ Ám của Sát Thủ (K-251231-558, Heather): 5 clip kit_assassin_am_<mốc> (vệt trăng, khói chàm, bóng mũ trùm không tai), vẽ ở skill_vfx_assassin_am.mjs.
addSkillVfxAssassinAm(CLIPS, GEN);

// Hiệu ứng chiêu hệ Gió của Sát Thủ (K-251231-848, Heather): 5 clip kit_assassin_gio_<mốc> (vệt gió bạc hà + đoản đao), vẽ ở skill_vfx_assassin_gio.mjs.
addSkillVfxAssassinGio(CLIPS, GEN);

// ----------------------------------------------------------------------- ghi file
cleanDir(`icons/${ICONS}`);
for (const [n, svg] of Object.entries(icons)) writeArt(`icons/${ICONS}/${n}.svg`, svg);
writeArt(`spec/${ICONS}.json`, JSON.stringify({ atlas: ICONS, bundle: 'core' }, null, 2) + '\n');

cleanDir(`sprites/${FX}`);
let n = 0;
for (const [clip, c] of Object.entries(CLIPS)) {
  for (let i = 0; i < c.frames; i++) {
    writeArt(`sprites/${FX}/${clip}_side/${nn(i)}.svg`, GEN[clip](i));
    n++;
  }
}
writeArt(`spec/${FX}.json`, JSON.stringify({ atlas: FX, bundle: 'core', clips: CLIPS }, null, 2) + '\n');
console.log(`✓ ${ICONS}: ${Object.keys(icons).length} icon · ${FX}: ${n} khung SVG`);
