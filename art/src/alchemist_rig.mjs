// Rig Dược Sĩ (atlas alchemist_m / alchemist_f) · bộ "Thầy Thuốc Đom Đóm" (Y dược) + mẫu "Pháp Chế Bong Bóng" (Độc dược)
// S97-04, K-251231-651 (Dom). Chạy: node art/src/alchemist_m.mjs && node art/src/alchemist_f.mjs && npm run assets
//
// Cách dựng (cùng đường rẻ của Sát Thủ K-551, PLAN §3.4 "dùng khung búp bê có sẵn, vẽ riêng chi tiết"):
//  - Khung xương, tư thế, số khung, fps, sự kiện: rig Hộ vệ (guardian_rig.mjs, KHÔNG sửa tệp đó) → 41 clip như Sát Thủ.
//  - Bộ phận vẽ mới (ghi đè theo id): mũ giáp góc cạnh + tấm che mặt (visor) chữ V neon + mặt nạ thở, dấu cộng y tế sắc
//    trong lục giác hoá học, giáp tối kiểu áo choàng bác sĩ robot, đai gắn 3 lọ thuốc, bình bồn sau lưng có ống dẫn neon;
//    bình ném (tay chính), lọ hồng (tay phụ). K-251231-686: tông "anh hùng ngầu" — bỏ tim / kính tròn / giáp trắng.
//  - Vũ khí (PLAN 0B.1 cột "dùng lại"): Bình Ném = bộ kiếm (vung ném vòng cung, gỡ vệt chém, thêm bình bay + bong bóng) ·
//    Vạc Thuốc = bộ búa (vạc thay đầu búa, cùng hitbox vùng; bong bóng nở ở khung nện) · Ống Phun Bong Bóng = bộ gun
//    (suy từ clip kiếm như Phi Tiêu Sát Thủ; chùm bong bóng ở khung bắn).
//  - Trạng thái riêng nghề: ném bình = attack_sword · buff = block (vòm khiên hồng mờ) + levelup (vòng bong bóng) ·
//    ngã = hurt (bong bóng / tia hồng bật ra, không máu, không mặt đau).
//  - Màu: bảng LOOKS (dd = Thầy Thuốc Đom Đóm, atlas; bb = Pháp Chế Bong Bóng, chỉ dựng ảnh mẫu bộ đồ, chưa thành atlas).
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildGuardian, CLIPS as G_CLIPS } from './guardian_rig.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ART = resolve(HERE, '..');
const INK = '#14122B';

/** Hai bảng màu theo bộ. lime = thuốc độc (bong bóng), ne = neon nghề (hồng Y dược). */
export const LOOKS = {
  // Thầy Thuốc Đom Đóm (K-686): giáp than chì (gần không sắc độ, tách khỏi dải lam Hộ vệ khi đo giống), hồng #FF4F9A CHỈ ở neon (viền, đèn, ống dẫn); bình độc lime.
  dd: { main: '#4D4F5B', shade: '#35363F', light: '#717483', dk: '#17171D', ne: '#FF4F9A', neW: '#FFD3E6', acc: '#62646F', accD: '#42434D', lime: '#B6F03C', limeD: '#6FA61B', glass: '#DFF7FF' },
  // Pháp Chế Bong Bóng: giáp xám than + lime, neon lime, ống dẫn; điểm hồng nhỏ.
  bb: { main: '#5A6070', shade: '#3C4150', light: '#7C8396', dk: '#24232E', ne: '#B6F03C', neW: '#F2FFD6', acc: '#B6F03C', accD: '#6FA61B', lime: '#B6F03C', limeD: '#6FA61B', glass: '#E8FFD0' },
};
const SKIN = '#F1C6A0';

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const toHex = (a) => '#' + a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase();
const mix = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t));

/** Đổi màu Hộ vệ → bảng của bộ (áp lên khung đã sinh: thân + hiệu ứng có sẵn của rig). */
const palOf = (L) => ({
  '#2F6BFF': L.main,
  '#1E4BC2': L.shade,
  '#3D7BFF': L.light,
  '#232A45': L.dk,
  '#2DE2FF': L.ne,
  '#E9FDFF': L.neW,
  '#FF7A1A': L.acc,
  '#FFF1D6': '#FFF4EA',
  '#9EA3D6': mix(L.ne, '#9AA0B4', 0.55),
  '#8A2BE2': L.lime,
  '#8C97AD': L.shade,
  '#5B6478': L.dk,
});

/** Bong bóng (tròn + chấm sáng). */
const bub = (x, y, r, fill, op = 1) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" fill-opacity="${(0.55 * op).toFixed(2)}" stroke="${INK}" stroke-width="${r > 5 ? 2 : 1.4}" stroke-opacity="${op.toFixed(2)}"/><circle cx="${(x - r * 0.35).toFixed(1)}" cy="${(y - r * 0.35).toFixed(1)}" r="${(r * 0.28).toFixed(1)}" fill="#FFFFFF" opacity="${(0.9 * op).toFixed(2)}"/>`;
/** Điểm lục giác quanh (x, y), đỉnh nhọn trên. */
const hexPts = (x, y, r) => [0, 60, 120, 180, 240, 300].map((a) => { const t = ((a - 90) * Math.PI) / 180; return `${(x + Math.cos(t) * r).toFixed(1)},${(y + Math.sin(t) * r).toFixed(1)}`; }).join(' ');
/** Dấu nghề (Y dược, K-686): lục giác hoá học tối + dấu cộng y tế sắc neon (thay dấu tim). */
const medMark = (x, y, s, fill) => {
  const a = 1.3 * s, b = 4.2 * s;
  const plus = `M${x - a} ${y - b} L${x + a} ${y - b} L${x + a} ${y - a} L${x + b} ${y - a} L${x + b} ${y + a} L${x + a} ${y + a} L${x + a} ${y + b} L${x - a} ${y + b} L${x - a} ${y + a} L${x - b} ${y + a} L${x - b} ${y - a} L${x - a} ${y - a} Z`;
  return `<polygon points="${hexPts(x, y, 6.2 * s)}" fill="#161827" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><polygon points="${hexPts(x, y, 6.2 * s)}" fill="none" stroke="${fill}" stroke-width="${(0.9 * s).toFixed(1)}" stroke-opacity="0.55"/><path d="${plus}" fill="${fill}" stroke="${INK}" stroke-width="1" stroke-linejoin="miter"/>`;
};
/** Lọ thuốc nhỏ trên đai (đứng). */
const vial = (x, y, fill) => `<path d="M${x - 2} ${y - 7} L${x + 2} ${y - 7} L${x + 2} ${y - 4} L${x + 3.5} ${y - 2} L${x + 3.5} ${y + 3} L${x - 3.5} ${y + 3} L${x - 3.5} ${y - 2} L${x - 2} ${y - 4} Z" fill="${fill}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;

/** Bộ phận chung nam/nữ. `hair` = màu tóc lộ dưới mũ giáp; `L` = bảng màu bộ. */
export function alchemistDefs({ hair, L }) {
  const hairD = mix(hair, '#0B0A1F', 0.3);
  const g = (id, body, sw = 3) => `<g id="${id}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round">${body}</g>`;
  const leg = (main, shade) => ({ main, shade });
  const n = leg(L.main, L.shade);
  const f = leg(L.shade, L.dk);
  const thigh = (P) => `<path d="M-7 -3 L7 -3 L6.5 25 L-6.5 25 Z" fill="${L.dk}"/><path d="M-5.5 2 L7.5 1 L7 14 L-4.5 15 Z" fill="${P.main}" stroke-width="2.5"/>`;
  const shin = (P) => `<path d="M-6.5 0 L7 0 L7.5 23 L-7 23 Z" fill="${P.main}"/><path d="M-6.5 7 L7 7" stroke="${L.ne}" stroke-width="2.2"/><path d="M-6.5 16 L7 16 L7.5 23 L-7 23 Z" fill="${L.dk}" stroke-width="2"/>`;
  const foot = (P) => `<path d="M-8 -3 L6 -3 L16 3 L16 8 L-9 8 Z" fill="${P.main}"/><path d="M-9 4.5 L16 4.5 L16 8 L-9 8 Z" fill="${L.dk}" stroke-width="2"/><circle cx="9" cy="1" r="1.6" fill="${L.ne}" stroke="none"/>`;
  // Mũ giáp góc cạnh hướng ngang (nhìn phải): khối mặt phẳng + ống tai lục giác, visor neon nhọn, mặt nạ thở, gai ăng-ten.
  const SH = 'M-19 -24 L-13 -40 L3 -46 L17 -39 L21 -27 L21 -12 L9 1 L-12 -3 L-20 -10 Z';
  const sideHelm =
    `<path d="${SH}" fill="${L.main}"/><path d="M-18 -24 L-13 -38 L-4 -42 L-7 -4 L-12 -3 L-19 -10 Z" fill="${L.shade}" stroke="none"/><path d="${SH}" fill="none"/>` +
    `<path d="M6 -14 L20 -14 L19 -3 L7 0 Z" fill="${SKIN}" stroke-width="2.5"/><path d="M4 -27 L21 -27 L20 -23 L13 -24 L8 -21 L5 -23 Z" fill="${hair}" stroke-width="2"/>` +
    // Mặt nạ thở (che nửa dưới mặt): tấm giáp tối + khe neon.
    `<path d="M7 -10 L21 -11 L20 -3 L9 1 Z" fill="${L.dk}" stroke-width="2.2"/>` +
    `<polygon points="${hexPts(-10, -19, 7.5)}" fill="${L.dk}" stroke-width="2.5"/><polygon points="${hexPts(-10, -19, 3.4)}" fill="${L.lime}" stroke-width="1.6"/>` +
    `<path d="M-13 -42 L-9 -55 L-4 -44" fill="${L.dk}" stroke-width="2.2"/>`;
  const sideHelmFx = `<path d="M3 -27 L22 -26 L21 -18 L8 -20 Z" fill="${L.ne}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M3 -27 L22 -26 L21 -18 L8 -20 Z" fill="${L.ne}" opacity="0.55" filter="url(#gmA-blur)"/><path d="M12 -23.5 L20 -22 L12 -21 Z" fill="#FFFFFF"/><path d="M11 -6 L19 -7" stroke="${L.ne}" stroke-width="1.8" stroke-linecap="round"/>${medMark(5, -36, 0.9, L.ne)}<path d="M-12 -38 L3 -44 L15 -38" fill="none" stroke="${L.ne}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>`;
  // Mũ giáp mặt trước: khối góc cạnh, 2 ống tai lục giác, visor chữ V neon (cùng ngôn ngữ Hộ vệ), mặt nạ thở, 2 gai ăng-ten.
  const FH = 'M-21 -26 L-16 -42 L0 -48 L16 -42 L21 -26 L21 -11 L12 -1 L0 2 L-12 -1 L-21 -11 Z';
  const FH_R = 'M0 -48 L16 -42 L21 -26 L21 -11 L12 -1 L0 2 Z';
  const antenna = `<path d="M-8 -45 L-12 -56 L-5 -46 Z" fill="${L.dk}" stroke-width="2"/><path d="M8 -45 L12 -56 L5 -46 Z" fill="${L.dk}" stroke-width="2"/>`;
  const ears = `<polygon points="${hexPts(-23, -21, 7)}" fill="${L.dk}" stroke-width="2.5"/><polygon points="${hexPts(23, -21, 7)}" fill="${L.dk}" stroke-width="2.5"/>`;
  const frontHelm =
    `<path d="${FH}" fill="${L.main}"/><path d="${FH_R}" fill="${L.shade}" stroke="none"/><path d="${FH}" fill="none"/>` +
    `<path d="M-13 -15 L13 -15 L11 -4 L0 0 L-11 -4 Z" fill="${SKIN}" stroke-width="2.5"/><path d="M-14 -28 L14 -28 L14 -24 L8 -25 L3 -23 L-2 -25 L-8 -23.5 L-14 -24.5 Z" fill="${hair}" stroke-width="2"/>` +
    // Mặt nạ thở: tấm tối che miệng + cằm (nét mặt nghiêm, không cười).
    `<path d="M-12 -11 L12 -11 L10 -3 L0 1 L-10 -3 Z" fill="${L.dk}" stroke-width="2.2"/>` +
    ears + `<polygon points="${hexPts(-23, -21, 3)}" fill="${L.lime}" stroke-width="1.4"/><polygon points="${hexPts(23, -21, 3)}" fill="${L.lime}" stroke-width="1.4"/>` +
    antenna;
  // Visor chữ V: mép dưới nhọn xuống giữa, 2 vệt sáng xiên (ánh mắt nghiêm).
  const VIS = 'M-17 -29 L17 -29 L15 -19 L3 -16 L0 -14 L-3 -16 L-15 -19 Z';
  const frontHelmFx =
    `<path d="${VIS}" fill="${L.ne}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="${VIS}" fill="${L.ne}" opacity="0.55" filter="url(#gmA-blur)"/>` +
    `<path d="M-13 -22 L-3.5 -25.5 L-4 -21.5 Z" fill="#FFFFFF"/><path d="M13 -22 L3.5 -25.5 L4 -21.5 Z" fill="#FFFFFF"/><path d="M-14 -27 L14 -27" stroke="${L.neW}" stroke-width="1.4"/>` +
    `<path d="M-7 -7 L-2 -7 M2 -7 L7 -7" stroke="${L.ne}" stroke-width="1.8" stroke-linecap="round"/>${medMark(0, -37, 0.95, L.ne)}` +
    `<path d="M-16 -40 L0 -46 L16 -40" fill="none" stroke="${L.ne}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>`;
  const backHelm =
    `<path d="${FH}" fill="${L.main}"/><path d="${FH_R}" fill="${L.shade}" stroke="none"/><path d="${FH}" fill="none"/>` +
    ears + antenna +
    `<path d="M0 -46 L0 -26" stroke-width="2"/><path d="M-9 -18 L9 -18 L8 -6 L-8 -6 Z" fill="${L.dk}" stroke-width="2.5"/>`;
  const backHelmFx = `<path d="M-15 -24 L15 -24" stroke="${L.ne}" stroke-width="1.8" opacity="0.85"/><path d="M-5 -14 L5 -14 M-5 -10 L5 -10" stroke="${L.ne}" stroke-width="2"/><path d="M-16 -40 L0 -46 L16 -40" fill="none" stroke="${L.ne}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.7"/>`;
  // Bình bồn sau lưng (hướng ngang): bồn lime + ống dẫn neon cong ra trước.
  const tankSide =
    `<path d="M-24 -46 L-12 -46 L-12 -12 L-24 -12 Z" fill="${L.dk}"/><path d="M-22.5 -42 L-13.5 -42 L-13.5 -16 L-22.5 -16 Z" fill="${L.lime}" stroke-width="2"/><path d="M-21 -39 L-21 -20" stroke="#FFFFFF" stroke-width="1.6" opacity="0.8"/>${bub(-17, -30, 2.4, L.neW)}` +
    `<path d="M-18 -46 Q-16 -56 -4 -52" fill="none" stroke="${INK}" stroke-width="5"/><path d="M-18 -46 Q-16 -56 -4 -52" fill="none" stroke="${L.ne}" stroke-width="2.4"/>`;
  // Vạt áo choàng bác sĩ robot sau lưng (hướng ngang).
  const coatSide = `<path d="M-10 -10 L-22 -6 L-28 14 L-16 10 L-10 4 Z" fill="${L.main}"/><path d="M-12 -6 L-22 -2 L-25 10 L-16 8 Z" fill="${L.acc}" stroke="none" opacity="0.65"/>`;
  const belt = (w) => `<path d="M${-w} -10 L${w} -10 L${w - 0.5} 2 L${-w + 0.5} 2 Z" fill="${L.dk}" stroke-width="2.5"/>`;
  const torsoSide =
    tankSide + coatSide +
    `<path d="M-5 -49 L5 -49 L5 -42 L-5 -42 Z" fill="${L.dk}"/><path d="M-13 -44 L9 -46 L17 -36 L15 -20 L10 -8 L10 4 L-11 4 L-12 -8 L-15 -26 Z" fill="${L.main}"/><path d="M-12 -43 L-3 -44 L-5 -9 L-10 3 L-11 -8 L-14 -26 Z" fill="${L.shade}" stroke="none"/><path d="M-13 -44 L9 -46 L17 -36 L15 -20 L10 -8 L10 4 L-11 4 L-12 -8 L-15 -26 Z" fill="none"/>` +
    `<path d="M4 -45 L9 -46 L16 -36 L14 -22 L9 -12 Z" fill="${L.light}" stroke-width="2"/><path d="M2 -44 L7 -12" stroke="${L.ne}" stroke-width="2.2"/>${medMark(9, -32, 0.95, L.ne)}` +
    belt(12) + vial(-6, -4, L.lime) + vial(1, -4, L.ne) + vial(8, -4, L.lime);
  const torsoFront =
    `<path d="M-6 -50 L6 -50 L6 -42 L-6 -42 Z" fill="${L.dk}"/><path d="M-21 -46 L21 -46 L18 -28 L13 -11 L15 6 L-15 6 L-13 -11 L-18 -28 Z" fill="${L.main}"/><path d="M0 -46 L21 -46 L18 -28 L13 -11 L15 6 L0 6 Z" fill="${L.shade}" stroke="none"/><path d="M-21 -46 L21 -46 L18 -28 L13 -11 L15 6 L-15 6 L-13 -11 L-18 -28 Z" fill="none"/>` +
    // Ve áo choàng bác sĩ robot: hai vạt chéo giáp tối, mép neon, đường giữa than; dấu cộng y tế trong lục giác.
    `<path d="M-14 -46 L-3 -46 L0 -30 L-9 -14 L-12 -14 Z" fill="${L.acc}" stroke-width="2.2"/><path d="M14 -46 L3 -46 L0 -30 L9 -14 L12 -14 Z" fill="${L.accD}" stroke-width="2.2"/><path d="M-3 -45 L0 -30 L-8 -16 M3 -45 L0 -30 L8 -16" fill="none" stroke="${L.ne}" stroke-width="1.6" stroke-linejoin="round"/><path d="M0 -30 L0 -12" stroke="${L.dk}" stroke-width="2.4"/>` +
    `${medMark(-10, -36, 0.95, L.ne)}<path d="M-18 -22 L-13 -22 M13 -22 L18 -22" stroke="${L.ne}" stroke-width="2"/>` +
    belt(13) + vial(-7, -4, L.lime) + vial(0, -4, L.ne) + vial(7, -4, L.lime);
  const torsoBack =
    `<path d="M-6 -50 L6 -50 L6 -42 L-6 -42 Z" fill="${L.dk}"/><path d="M-21 -46 L21 -46 L18 -28 L13 -11 L15 6 L-15 6 L-13 -11 L-18 -28 Z" fill="${L.main}"/><path d="M0 -46 L21 -46 L18 -28 L13 -11 L15 6 L0 6 Z" fill="${L.shade}" stroke="none"/><path d="M-21 -46 L21 -46 L18 -28 L13 -11 L15 6 L-15 6 L-13 -11 L-18 -28 Z" fill="none"/>` +
    // Bình bồn lime sau lưng + 2 ống dẫn neon lên vai.
    `<path d="M-10 -44 L10 -44 L10 -12 L-10 -12 Z" fill="${L.dk}" stroke-width="2.5"/><path d="M-7.5 -40 L7.5 -40 L7.5 -16 L-7.5 -16 Z" fill="${L.lime}" stroke-width="2"/><path d="M-5 -37 L-5 -19" stroke="#FFFFFF" stroke-width="1.8" opacity="0.8"/>${bub(2, -30, 2.6, L.neW)}${bub(-1, -22, 1.8, L.neW)}` +
    `<path d="M-8 -44 Q-14 -52 -18 -46 M8 -44 Q14 -52 18 -46" fill="none" stroke="${INK}" stroke-width="5"/><path d="M-8 -44 Q-14 -52 -18 -46 M8 -44 Q14 -52 18 -46" fill="none" stroke="${L.ne}" stroke-width="2.4"/>` +
    `<path d="M-13 -11 L13 -11 L13 2 L-13 2 Z" fill="${L.dk}" stroke-width="2.5"/>${medMark(0, -5, 0.8, L.ne)}`;
  return {
    'gmA-thigh-n': g('gmA-thigh-n', thigh(n)),
    'gmA-shin-n': g('gmA-shin-n', shin(n)),
    'gmA-foot-n': g('gmA-foot-n', foot(n)),
    'gmA-uarm-n': g('gmA-uarm-n', `<path d="M-5 -3 L5 -3 L4.5 17 L-4.5 17 Z" fill="${L.main}"/><path d="M-5 8 L5 8" stroke="${L.ne}" stroke-width="2.2"/>`),
    'gmA-farm-n': g('gmA-farm-n', `<path d="M-5 -1 L5 -1 L6.5 13 L-6.5 13 Z" fill="${L.dk}"/><path d="M-5.5 5 L5.5 5" stroke="${L.ne}" stroke-width="2.2"/>`),
    'gmA-fist-n': g('gmA-fist-n', `<path d="M-6 -5 L6 -5 L7 5 L-6 6 Z" fill="${L.main}"/><path d="M-5 0 L6 0" stroke="${L.shade}" stroke-width="1.6"/>`, 2.5),
    'gmA-pad-n': g('gmA-pad-n', `<path d="M-9 -6 Q0 -10 8 -6 L10 2 L-7 6 Z" fill="${L.acc}"/><circle cx="0" cy="-1" r="2" fill="${L.ne}" stroke-width="1.4"/>`),
    'gmA-thigh-f': g('gmA-thigh-f', thigh(f)),
    'gmA-shin-f': g('gmA-shin-f', shin(f)),
    'gmA-foot-f': g('gmA-foot-f', foot(f)),
    'gmA-uarm-f': g('gmA-uarm-f', `<path d="M-5 -3 L5 -3 L4.5 17 L-4.5 17 Z" fill="${L.shade}"/>`),
    'gmA-farm-f': g('gmA-farm-f', `<path d="M-5 -1 L5 -1 L6.5 13 L-6.5 13 Z" fill="${L.dk}"/><path d="M-5.5 5 L5.5 5" stroke="${L.ne}" stroke-width="2"/>`),
    'gmA-fist-f': g('gmA-fist-f', `<path d="M-6 -5 L6 -5 L7 5 L-6 6 Z" fill="${L.shade}"/>`, 2.5),
    'gmA-pad-f': g('gmA-pad-f', `<path d="M-9 -6 Q0 -10 8 -6 L10 2 L-7 6 Z" fill="${L.accD}"/>`),
    'gmA-torso': g('gmA-torso', torsoSide),
    'gmA-head': `<g id="gmA-head"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round">${sideHelm}</g>${sideHelmFx}</g>`,
    'gmA-corehex': `<g id="gmA-corehex" stroke="${INK}" stroke-linejoin="round">${medMark(0, 0, 1.1, L.ne)}</g>`,
    // Bình Ném (tay chính): cổ bình + bầu tròn thuốc lime, nút bần, quầng lime.
    'gmA-sword': `<g id="gmA-sword"><circle cx="17" cy="0" r="13" fill="${L.lime}" opacity="0.45" filter="url(#gmA-blur)"/><g stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M-6 -2.5 L0 -2.5 L0 2.5 L-6 2.5 Z" fill="${L.dk}"/><path d="M0 -4 L6 -4 L6 4 L0 4 Z" fill="${L.accD}"/><path d="M6 -3.5 L9 -3.5 Q10 -10 17 -10 Q27 -10 27 0 Q27 10 17 10 Q10 10 9 3.5 L6 3.5 Z" fill="${L.glass}"/><path d="M10.5 1 Q11 9 17 9 Q25.5 9 25.5 1 Z" fill="${L.lime}" stroke-width="1.8"/></g><circle cx="20" cy="-4" r="2.2" fill="#FFFFFF"/><circle cx="15" cy="4" r="1.8" fill="${L.neW}"/><circle cx="21" cy="5" r="1.2" fill="${L.neW}"/></g>`,
    // Tay phụ (thay khiên): lọ thuốc hồng treo tay (Y dược) — mặt trước và lưng.
    'gmA-shield': `<g id="gmA-shield" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M-2.5 -9 L2.5 -9 L2.5 -3 L-2.5 -3 Z" fill="${L.accD}"/><path d="M-3 -3 L3 -3 L3 0 Q9 3 9 10 Q9 18 0 18 Q-9 18 -9 10 Q-9 3 -3 0 Z" fill="${L.glass}"/><path d="M-7.5 9 Q-7.5 16.5 0 16.5 Q7.5 16.5 7.5 9 Z" fill="${L.ne}" stroke-width="1.6"/><circle cx="-3" cy="5" r="1.6" fill="#FFFFFF" stroke="none"/></g>`,
    'gB-shield': `<g id="gB-shield" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M-2.5 -9 L2.5 -9 L2.5 -3 L-2.5 -3 Z" fill="${L.accD}"/><path d="M-3 -3 L3 -3 L3 0 Q9 3 9 10 Q9 18 0 18 Q-9 18 -9 10 Q-9 3 -3 0 Z" fill="${L.ne}"/></g>`,
    'gF-thigh-l': g('gF-thigh-l', `<path d="M-8 -2 L8 -2 L7 23 L-7 23 Z" fill="${L.dk}"/><path d="M-6 2 L6 2 L5.5 14 L-5.5 14 Z" fill="${L.main}" stroke-width="2.5"/>`),
    'gF-thigh-r': g('gF-thigh-r', `<path d="M-8 -2 L8 -2 L7 23 L-7 23 Z" fill="${L.dk}"/><path d="M-6 2 L6 2 L5.5 14 L-5.5 14 Z" fill="${L.shade}" stroke-width="2.5"/>`),
    'gF-shin-l': g('gF-shin-l', `<path d="M-7.5 0 L7.5 0 L8.5 19 L-8.5 19 Z" fill="${L.main}"/><path d="M-7 8 L7 8" stroke="${L.ne}" stroke-width="2.2"/>`),
    'gF-shin-r': g('gF-shin-r', `<path d="M-7.5 0 L7.5 0 L8.5 19 L-8.5 19 Z" fill="${L.shade}"/><path d="M-7 8 L7 8" stroke="${L.ne}" stroke-width="2.2"/>`),
    'gF-boot-l': g('gF-boot-l', `<path d="M-9 -11 L9 -11 L12 -3 L-12 -3 Z" fill="${L.main}"/><path d="M-12.5 -4 L12.5 -4 L12.5 1 L-12.5 1 Z" fill="${L.dk}" stroke-width="2.5"/>`),
    'gF-boot-r': g('gF-boot-r', `<path d="M-9 -11 L9 -11 L12 -3 L-12 -3 Z" fill="${L.shade}"/><path d="M-12.5 -4 L12.5 -4 L12.5 1 L-12.5 1 Z" fill="${L.dk}" stroke-width="2.5"/>`),
    'gF-pad-l': g('gF-pad-l', `<path d="M-10 -6 Q-1 -11 8 -8 L10 4 L-11 6 Z" fill="${L.acc}"/><circle cx="-1" cy="-1" r="2.2" fill="${L.ne}" stroke-width="1.4"/>`),
    'gF-pad-r': g('gF-pad-r', `<path d="M10 -6 Q1 -11 -8 -8 L-10 4 L11 6 Z" fill="${L.accD}"/><circle cx="1" cy="-1" r="2.2" fill="${L.ne}" stroke-width="1.4"/>`),
    'gF-torso': g('gF-torso', torsoFront),
    'gB-torso': g('gB-torso', torsoBack),
    'gF-head': `<g id="gF-head"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round">${frontHelm}</g>${frontHelmFx}</g>`,
    'gB-head': `<g id="gB-head"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round">${backHelm}</g>${backHelmFx}</g>`,
    // Bản nữ: đuôi tóc buộc cao thò sau mũ giáp + vạt áo choàng bác sĩ (thay váy giáp).
    'gfA-sec': g('gfA-sec', `<path d="M2 -5 L-10 -10 L-24 -8 L-34 0 L-38 12 L-29 8 L-22 16 L-13 10 L-6 16 L2 6 Z" fill="${hair}"/><path d="M-10 -1 L-24 -2 L-34 6 L-29 8 L-22 16 L-13 10 L-6 16 L-2 9 Z" fill="${hairD}" stroke="none"/><path d="M-4 -8 L3 -4 L2 5 L-5 1 Z" fill="${L.ne}" stroke-width="2"/>`, 2.5),
    'gfA-skirt-f': g('gfA-skirt-f', `<path d="M-15 -3 L15 -3 L19 20 L4 20 L0 8 L-4 20 L-19 20 Z" fill="${L.main}"/><path d="M0 -3 L15 -3 L19 20 L4 20 L0 8 Z" fill="${L.shade}" stroke="none"/><path d="M-15 -3 L15 -3 L19 20 L4 20 L0 8 L-4 20 L-19 20 Z" fill="none"/><path d="M-17 15 L-5 15 M5 15 L17 15" stroke="${L.ne}" stroke-width="2.4"/>`),
    'gfA-skirt-b': g('gfA-skirt-b', `<path d="M-15 -3 L15 -3 L19 20 L-19 20 Z" fill="${L.shade}"/><path d="M-17 15 L17 15" stroke="${L.ne}" stroke-width="2.4"/>`),
  };
}

/** Vạc Thuốc (2 tay) — thay đầu búa (cùng gốc tay, cùng góc vung = cùng hitbox vùng): cán than, vạc tròn miệng rộng, thuốc lime sủi. */
const cauldron = (L) =>
  `<g id="gmA-hammer"><circle cx="40" cy="0" r="19" fill="${L.lime}" opacity="0.4" filter="url(#gmA-blur)"/><g stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M-14 -3 L26 -3.5 L26 3.5 L-14 3 Z" fill="${L.dk}"/><path d="M-17 -3.5 L-12 -3.5 L-12 3.5 L-17 3.5 Z" fill="${L.accD}"/>` +
  `<path d="M26 -15 L30 -15 Q32 -20 40 -20 Q54 -20 54 -3 L54 3 Q54 20 40 20 Q32 20 30 15 L26 15 Z" fill="${L.main}"/><path d="M40 -20 Q54 -20 54 -3 L54 3 Q54 20 40 20 Z" fill="${L.shade}" stroke="none"/><path d="M26 -15 L30 -15 Q32 -20 40 -20 Q54 -20 54 -3 L54 3 Q54 20 40 20 Q32 20 30 15 L26 15 Z" fill="none"/>` +
  `<path d="M52 -16 L58 -16 L58 16 L52 16 Z" fill="${L.dk}"/><path d="M54 -13 L57 -13 L57 13 L54 13 Z" fill="${L.lime}" stroke-width="1.6"/><path d="M32 -8 L46 -8 M32 8 L46 8" stroke="${L.ne}" stroke-width="2.2"/></g>` +
  `${bub(62, -9, 4.5, L.lime)}${bub(66, 4, 3.4, L.lime)}${bub(63, 13, 2.4, L.lime)}${medMark(40, 0, 1, L.ne)}</g>`;
/** Ống Phun Bong Bóng cầm tay (thay kiếm trong clip *_gun): thân ống than, bồn lime, nòng loe neon. */
const blaster = (L) =>
  `<g id="al-blaster"><g stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"><path d="M-6 -3 L0 -3 L0 3 L-6 3 Z" fill="${L.dk}"/><path d="M0 -5 L22 -5 L22 5 L0 5 Z" fill="${L.main}"/><path d="M4 -13 L14 -13 L14 -5 L4 -5 Z" fill="${L.glass}"/><path d="M5.5 -10 L12.5 -10 L12.5 -6.5 L5.5 -6.5 Z" fill="${L.lime}" stroke-width="1.4"/><path d="M22 -4 L30 -8 L30 8 L22 4 Z" fill="${L.ne}"/><path d="M2 5 L7 5 L6 11 L2 11 Z" fill="${L.dk}"/></g><path d="M3 0 L20 0" stroke="${L.ne}" stroke-width="1.8"/>${bub(35, -2, 3, L.lime)}</g>`;
const EMPTY = '<g id="al-none"/>';

const dirOf = (face) => (face === 'side' ? [1, 0] : face === 'down' ? [0, 1] : [0, -1]);
/** Bình bay vòng cung (đòn ném): bình xoay + vệt chấm lime theo cung; k = 1..2. */
function flaskArc(face, k, L) {
  const d = dirOf(face);
  const o = face === 'side' ? [24, -84] : face === 'down' ? [12, -60] : [-12, -108];
  const t = k / 2;
  const x = o[0] + d[0] * 46 * t + (face === 'side' ? 0 : 6 * t), y = o[1] + d[1] * 30 * t - (face === 'side' ? 22 * Math.sin(Math.PI * t * 0.8) : 0);
  const dots = [0.25, 0.5, 0.75].map((q) => {
    const tq = t * q;
    const xx = o[0] + d[0] * 46 * tq, yy = o[1] + d[1] * 30 * tq - (face === 'side' ? 22 * Math.sin(Math.PI * tq * 0.8) : 0);
    return `<circle cx="${xx.toFixed(1)}" cy="${yy.toFixed(1)}" r="${(1.6 + 1.4 * q).toFixed(1)}" fill="${L.lime}" stroke="${INK}" stroke-width="1"/>`;
  });
  return `${dots.join('')}<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(k * 70).toFixed(0)})"><g stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"><path d="M-2.5 -11 L2.5 -11 L2.5 -7 L-2.5 -7 Z" fill="${L.accD}"/><path d="M-3 -7 L3 -7 L3 -4 Q9 -1 9 5 Q9 12 0 12 Q-9 12 -9 5 Q-9 -1 -3 -4 Z" fill="${L.glass}"/><path d="M-7.5 4 Q-7.5 10.5 0 10.5 Q7.5 10.5 7.5 4 Z" fill="${L.lime}" stroke-width="1.4"/></g></g>`;
}
/** Bong bóng nở (vạc nện / bình vỡ), tâm theo hướng; k = độ nở 0..1. */
function bubbleBurst(face, k, L) {
  const c = face === 'side' ? [44, -46] : face === 'down' ? [0, -16] : [0, -122];
  const R = 10 + 16 * k;
  return [0, 60, 120, 180, 240, 300]
    .map((a, i) => {
      const r = ((a + 20 * k) * Math.PI) / 180;
      return bub(+(c[0] + Math.cos(r) * R).toFixed(1), +(c[1] + Math.sin(r) * R * 0.7).toFixed(1), i % 2 ? 4 : 6, L.lime, 1 - 0.35 * k);
    })
    .join('') + bub(c[0], c[1], 7 + 3 * k, L.lime, 1 - 0.4 * k);
}
/** Chùm bong bóng bay (Ống Phun): n bong bóng theo hướng, k = khung. */
function bubbleStream(face, k, L, n = 5, spread = 0) {
  const d = dirOf(face);
  const o = face === 'side' ? [34, -68] : face === 'down' ? [10, -40] : [-10, -106];
  let s = '';
  for (let i = 0; i < n; i++) {
    const q = (i + k) / (n + 1);
    const a = spread ? (i - (n - 1) / 2) * spread : 0;
    const ra = (a * Math.PI) / 180;
    const dx = d[0] * Math.cos(ra) - d[1] * Math.sin(ra), dy = d[0] * Math.sin(ra) + d[1] * Math.cos(ra);
    const wob = (i % 2 ? 3 : -3) * (face === 'side' ? 1 : 0);
    s += bub(+(o[0] + dx * 50 * q + (face === 'side' ? 0 : wob)).toFixed(1), +(o[1] + dy * 34 * q + (face === 'side' ? wob : 0)).toFixed(1), i % 2 ? 3.2 : 4.4, L.lime);
  }
  return s;
}
/** Trúng đòn: bong bóng + tia hồng bật ra sau lưng (không máu). k = độ đậm. */
function hurtPop(face, k, L) {
  const bx = face === 'side' ? -40 : face === 'down' ? -34 : 34;
  return `<g opacity="${k.toFixed(2)}">${bub(bx, -78, 7, L.neW)}${bub(bx - 8, -98, 5, L.ne)}${bub(bx + 6, -58, 4, L.neW)}${bub(-bx * 0.8, -100, 4, L.ne)}<path d="M${bx + 12} -90 l6 -4 M${bx + 14} -78 l8 0 M${bx + 12} -66 l6 4" stroke="${L.ne}" stroke-width="2.4" stroke-linecap="round"/></g>`;
}
/** Buff (đỡ đòn → khiên neon hồng mờ): vòm lục giác trong suốt quanh bé + dấu cộng y tế. k = độ đậm. */
function buffDome(k, L) {
  const pts = [0, 60, 120, 180, 240, 300].map((a) => {
    const r = ((a - 90) * Math.PI) / 180;
    return `${(Math.cos(r) * 40).toFixed(1)},${(-60 + Math.sin(r) * 54).toFixed(1)}`;
  });
  return `<polygon points="${pts.join(' ')}" fill="${L.ne}" fill-opacity="${(0.16 * k).toFixed(2)}" stroke="${L.ne}" stroke-width="3" stroke-opacity="${(0.85 * k).toFixed(2)}" stroke-linejoin="round"/>${medMark(30, -104, 1.3, L.ne)}`;
}
/** Lên cấp: vòng bong bóng lime + hồng xoay quanh bé. */
function bubbleRing(k, L) {
  return [0, 60, 120, 180, 240, 300]
    .map((a) => {
      const r = ((a + k * 25) * Math.PI) / 180;
      return bub(+(Math.cos(r) * 38).toFixed(1), +(-64 + Math.sin(r) * 46).toFixed(1), a % 120 ? 5 : 7, a % 120 ? L.lime : L.ne);
    })
    .join('');
}

const GUN_CLIPS = {
  idle_gun: { fps: 12, loop: true, facings: ['down', 'side', 'up'], frames: 4 },
  run_gun: { fps: 12, loop: true, facings: ['down', 'side', 'up'], frames: 8, events: { 0: 'step', 4: 'step' } },
  attack_gun: { fps: 18, loop: false, facings: ['down', 'side', 'up'], frames: 4, events: { 1: 'release' } },
  skill_gun: { fps: 12, loop: false, facings: ['down', 'side', 'up'], frames: 8, events: { 4: 'release' } },
};

/** Đổi màu 1 khung: dải bóng HD (hdg-*) tính lại từ màu mới, rồi thay màu phẳng theo bảng. */
function recolor(svg, PAL) {
  let out = svg.replace(/<linearGradient id="hdg-([0-9A-F]{6})"[^>]*>.*?<\/linearGradient>/g, (m, c) => {
    const n = PAL['#' + c];
    if (!n) return m;
    return `<linearGradient id="hdg-${c}" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="${mix(n, '#FFFFFF', 0.22)}"/><stop offset="0.45" stop-color="${n}"/><stop offset="1" stop-color="${mix(n, '#0B0A1F', 0.28)}"/></linearGradient>`;
  });
  out = out.replace(/(stop-color|fill|stroke)="(#[0-9A-Fa-f]{6})"/g, (m, k, c) => (PAL[c.toUpperCase()] && !m.includes('hdg') ? `${k}="${PAL[c.toUpperCase()]}"` : m));
  return out;
}
const replaceDef = (svg, id, def) => svg.replace(new RegExp(`<g id="${id}">[^\\n]*`), def);
/** Gỡ vệt chém kiếm (slashArc của rig, đã đổi màu) — đòn ném / phun không có vệt chém. */
const stripSlash = (svg) =>
  svg.replace(/<g(?: transform="translate\(0,0\)")?><path d="[^"]*" fill="none" stroke="#[0-9A-F]{6}" stroke-width="[\d.]+" stroke-linecap="round" opacity="[\d.]+" filter="url\(#gmA-blur\)"\/><path d="[^"]*" fill="none" stroke="#FFFFFF"[^>]*\/>(?:<path d="[^"]*" fill="#[0-9A-F]{6}"\/>)*<\/g>/g, '');
const addPre = (svg, fx) => svg.replace(/(filter="url\(#g-shadowblur\)"\/>)/, `$1${fx}`);
const addFx = (svg, fx) => svg.replace(/<\/g><\/svg>\n?$/, `${fx}</g></svg>\n`);

/**
 * Dựng 1 atlas Dược Sĩ: rig Hộ vệ + bộ phận Dược Sĩ, đổi màu theo bộ, búa → vạc, kiếm → bình ném, thêm 4 clip Ống Phun (*_gun).
 * @param {{ atlas: string, female?: boolean, hair: string, look?: 'dd' | 'bb' }} o
 */
export function buildAlchemist({ atlas, female = false, hair, look = 'dd' }) {
  const L = LOOKS[look];
  const PAL = palOf(L);
  const side = JSON.parse(readFileSync(join(HERE, female ? 'guardian_f.side.json' : 'guardian_m.side.json'), 'utf8'));
  const defs = alchemistDefs({ hair, L });
  const NARROW = 0.9;
  const tailOf = (p) => Math.max(-22, Math.min(22, 4 + (p.bob ?? 0) * 2.5 + (p.lift ?? 0) * 1.2 + (p.tilt ?? 0) * 1.2 + (p.head ?? 0) * 0.6));
  buildGuardian({
    atlas,
    side,
    defs,
    ...(female && {
      shoulderX: 20,
      frontTorso: (down) => `<use href="#${down ? 'gfA-skirt-f' : 'gfA-skirt-b'}"/><g transform="scale(${NARROW},1)"><use href="#${down ? 'gF-torso' : 'gB-torso'}"/></g>`,
      frontHead: (down, P) => {
        const t = +(P.tail ?? 4).toFixed(1);
        if (down) return `<use href="#gfA-sec" transform="translate(13,-34) rotate(${18 + t}) scale(-1,1)"/><use href="#gF-head"/>`;
        return `<use href="#gB-head"/><use href="#gfA-sec" transform="translate(0,-22) rotate(${-90 + t * 0.7})"/>`;
      },
      frontPoses: (poses, loop) => poses.map((p, i) => ({ ...p, tail: tailOf(poses[i > 0 ? i - 1 : loop ? poses.length - 1 : 0]) })),
    }),
  });
  const dir = join(ART, 'sprites', atlas);
  const read = (clip) => readdirSync(join(dir, clip)).sort().map((f) => readFileSync(join(dir, clip, f), 'utf8'));
  const CAUL = cauldron(L);
  const all = {};
  for (const clip of readdirSync(dir)) {
    all[clip] = read(clip).map((s) => {
      let o = recolor(s, PAL);
      if (o.includes('id="gmA-hammer"')) o = replaceDef(o, 'gmA-hammer', CAUL);
      return o;
    });
  }
  const F = ['down', 'side', 'up'];
  for (const f of F) all[`hurt_${f}`] = all[`hurt_${f}`].map((s, i) => addPre(s, hurtPop(f, i ? 0.55 : 1, L)));
  for (const f of F)
    for (const c of ['attack_hammer', 'skill_hammer']) all[`${c}_${f}`] = all[`${c}_${f}`].map((s, i) => (i === 4 ? addFx(s, bubbleBurst(f, 0.4, L)) : i === 5 ? addFx(s, bubbleBurst(f, 1, L)) : s));
  // Ném bình (attack_sword 6 khung, sự kiện hit ở khung 2): gỡ vệt chém, bình bay vòng cung ở khung 2–3, vỡ bong bóng ở khung 4.
  for (const f of F)
    all[`attack_sword_${f}`] = all[`attack_sword_${f}`].map((s, i) => {
      const o = stripSlash(s);
      return i === 2 ? addFx(o, flaskArc(f, 1, L)) : i === 3 ? addFx(o, flaskArc(f, 2, L)) : i === 4 ? addFx(o, bubbleBurst(f, 0.7, L)) : o;
    });
  // Buff: đỡ đòn = vòm khiên hồng mờ (khung 1–3).
  for (const f of F) all[`block_${f}`] = all[`block_${f}`].map((s, i) => (i >= 1 ? addFx(s, buffDome(i === 2 ? 1 : 0.6, L)) : s));
  all.levelup_down = all.levelup_down.map((s, i) => (i >= 2 ? addFx(s, bubbleRing(i, L)) : s));
  // Clip Ống Phun: suy từ clip kiếm cùng hướng (bản đã gỡ vệt); bình → ống phun, lọ tay phụ → tay không.
  const BL = blaster(L);
  const toGun = (s) => stripSlash(s).replace(/href="#gmA-sword"/g, 'href="#al-blaster"').replace(/href="#(gmA|gB)-shield"/g, 'href="#al-none"').replace('</defs>', `${BL}${EMPTY}</defs>`);
  for (const f of F) {
    const idle = all[`idle_${f}`], run = all[`run_${f}`];
    const atkClean = read(`attack_sword_${f}`).map((s) => recolor(s, PAL));
    all[`idle_gun_${f}`] = idle.map(toGun);
    all[`run_gun_${f}`] = run.map(toGun);
    all[`attack_gun_${f}`] = [1, 2, 3, 5].map((i, k) => (k === 1 || k === 2 ? addFx(toGun(atkClean[i]), bubbleStream(f, k - 1, L)) : toGun(atkClean[i])));
    all[`skill_gun_${f}`] = [idle[0], atkClean[0], atkClean[1], atkClean[1], atkClean[2], atkClean[3], atkClean[4], atkClean[5]].map((s, k) =>
      k >= 4 && k <= 6 ? addFx(toGun(s), bubbleStream(f, k - 4, L, 7, 9)) : toGun(s),
    );
  }
  return all;
}

/** Ghi khung + spec (đồng bộ, sau buildAlchemist). */
export function writeAlchemist(atlas, all) {
  const dir = join(ART, 'sprites', atlas);
  rmSync(dir, { recursive: true, force: true });
  let n = 0;
  for (const clip of Object.keys(all).sort()) {
    mkdirSync(join(dir, clip), { recursive: true });
    all[clip].forEach((s, i) => {
      writeFileSync(join(dir, clip, `${String(i).padStart(2, '0')}.svg`), s);
      n++;
    });
  }
  const clips = { ...G_CLIPS, ...GUN_CLIPS };
  for (const [c, v] of Object.entries(clips)) for (const fc of v.facings) if (all[`${c}_${fc}`]?.length !== v.frames) throw new Error(`${c}_${fc}: ${all[`${c}_${fc}`]?.length} khung, spec cần ${v.frames}`);
  writeFileSync(join(ART, 'spec', `${atlas}.json`), JSON.stringify({ atlas, bundle: 'core', clips }, null, 2) + '\n');
  console.log(`✓ ${atlas}: ${n} khung SVG (Dược Sĩ) → art/sprites/${atlas}/, spec → art/spec/${atlas}.json`);
}
