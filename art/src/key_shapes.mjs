// Chìa khóa dùng chung (B-K-251228-290, Heather): thân thép + 2 răng vuông rõ, đầu chìa đổi theo vùng.
// Rừng: đầu là lá giáp vát góc (lá kim loại, lỗ lục giác) — trẻ nhìn ra CHÌA trước, rồi mới thấy lá.
// Vùng khác: cùng thân/răng, đầu là viên pha lê màu vùng (ART-SYNC-01: một kiểu chìa mọi nơi).
// Vẽ nằm ngang (đầu trái, mũi phải) rồi xoay 45° → đầu trên-trái, mũi dưới-phải, răng quay xuống-trái.
import { C, poly, line, rect, g, ngon } from './lib.mjs';

/** Thân + cổ + 2 răng (toạ độ khung ngang 64). */
function shaft() {
  return [
    rect(33, 28.5, 29, 7, C.steelL, { sw: 3 }),
    poly([[46, 35], [52, 35], [52, 44], [46, 44]], C.steelL, { sw: 3 }),
    poly([[55, 35], [61, 35], [61, 41], [55, 41]], C.steelL, { sw: 3 }),
    rect(33, 32, 29, 3.5, C.steel, { sw: 0 }),
    line(36, 30.5, 59, 30.5, C.steelHi, 1.6),
    poly([[29, 25], [36, 25], [36, 39], [29, 39]], C.steel, { sw: 3 }),
    line(31, 27.5, 31, 36.5, C.steelHi, 1.4),
  ];
}

/** Đầu lá giáp: lá vát 8 cạnh nhọn về trái, nửa dưới tối, gân giữa, lỗ lục giác. */
function leafHead(light = '#9BFF3C', dark = '#5FCB1E') {
  const leaf = [[-3, 32], [5, 24.5], [14, 19.5], [24, 19], [32, 26], [32, 38], [24, 45], [14, 44.5], [5, 39.5]];
  return [
    poly(leaf, light, { sw: 3.5 }),
    poly([[-3, 32], [32, 32], [32, 38], [24, 45], [14, 44.5], [5, 39.5]], dark, { sw: 0 }),
    poly(leaf, 'none', { sw: 3.5 }),
    line(0, 32, 15, 32, C.ink, 2.2),
    line(4, 32, 9, 26, C.ink, 1.6),
    line(4, 32, 9, 38, C.ink, 1.6),
    line(10, 32, 14, 23.5, C.ink, 1.6),
    line(10, 32, 14, 40.5, C.ink, 1.6),
    poly(ngon(21, 32, 5.5, 6, 0), C.ink, { sw: 0 }),
    poly(ngon(21, 32, 2.4, 6, 0), light, { sw: 0 }),
    line(6, 26, 12, 22, C.white, 2),
  ];
}

/** Đầu pha lê vùng: thoi vát, nửa dưới màu phụ, lỗ lục giác. */
function gemHead(accent, accent2) {
  const gem = [[1, 32], [11, 19], [27, 19], [32, 25], [32, 39], [27, 45], [11, 45]];
  return [
    poly(gem, accent, { sw: 3.5 }),
    poly([[1, 32], [32, 32], [32, 39], [27, 45], [11, 45]], accent2, { sw: 0, op: 0.7 }),
    line(1, 32, 32, 32, C.ink, 1.4, { op: 0.5 }),
    line(11, 19, 13.5, 32, C.ink, 1.4, { op: 0.5 }),
    line(11, 45, 13.5, 32, C.ink, 1.4, { op: 0.5 }),
    poly(gem, 'none', { sw: 3.5 }),
    poly(ngon(19, 32, 5.5, 6, 0), C.ink, { sw: 0 }),
    poly(ngon(19, 32, 2.4, 6, 0), accent, { sw: 0 }),
    line(9, 26, 14, 21, C.white, 2),
  ];
}

/** Chìa lá (Rừng) — trả về chuỗi <g> đã xoay, tâm (cx, cy) của khung 64. */
export function leafKey(cx = 32, cy = 32) {
  return g(`translate(${cx - 32} ${cy - 32}) rotate(45 32 32)`, ...shaft(), ...leafHead());
}

/** Chìa pha lê (Mỏ/Đầm/Thành/Lâu Đài) — cùng thân/răng với chìa lá. */
export function gemKey(accent, accent2, cx = 32, cy = 32) {
  return g(`translate(${cx - 32} ${cy - 32}) rotate(45 32 32)`, ...shaft(), ...gemHead(accent, accent2));
}
