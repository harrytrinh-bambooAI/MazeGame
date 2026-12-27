// Nhãn nút trong lời hướng dẫn theo CHẾ ĐỘ ĐIỀU KHIỂN đang dùng (IN-49): bàn phím → E/J/K…; cảm ứng → nút trên màn; tay cầm → ✕○□△ L1 R1 L2 R2 theo GAME_ACT.
// Một hàm duy nhất `hintText` đổi cả câu; lời gốc viết theo bàn phím. Thuần chuỗi, không DOM.
import { GAME_ACT, type PadBtn } from './gamepadMap';

export type ControlMode = 'keyboard' | 'touch' | 'pad';

const PAD_SYM: Record<PadBtn, string> = { cross: '✕', circle: '○', square: '□', triangle: '△', l1: 'L1', r1: 'R1', l2: 'L2', r2: 'R2', share: 'Share', options: 'Options', touchpad: 'Chạm', up: '↑', down: '↓', left: '←', right: '→' };
/** Nút tay cầm chính của từng thao tác (nút đầu tiên trong GAME_ACT; Share trước Touchpad cho Balo). */
function padOf(act: string): string {
  const b = (Object.keys(GAME_ACT) as PadBtn[]).find((k) => GAME_ACT[k] === act);
  return b ? PAD_SYM[b] : '';
}

const NOT_LETTER = '(?<![\\p{L}\\p{N}])';
const NOT_LETTER_AFTER = '(?![\\p{L}\\p{N}])';
const key = (k: string) => new RegExp(`${NOT_LETTER}${k}${NOT_LETTER_AFTER}`, 'gu');

/** Đổi mọi chỗ nhắc phím trong câu hướng dẫn sang chế độ đang dùng. Bàn phím: giữ nguyên. */
export function hintText(text: string, mode: ControlMode): string {
  if (mode === 'keyboard') return text;
  if (mode === 'touch') {
    return text
      .replace(/Nhấn E/g, 'Chạm nút E')
      .replace(/W A S D hoặc phím mũi tên/g, 'cần điều khiển bên trái')
      .replace(/W A S D/g, 'cần điều khiển bên trái')
      .replace(/phím (?=[EJKLMF](?![\p{L}\p{N}]))/gu, 'nút ');
  }
  return text
    .replace(/nút E \(hoặc phím E\)/g, padOf('interact'))
    .replace(/W A S D hoặc phím mũi tên/g, 'cần trái hoặc D-pad')
    .replace(/W A S D/g, 'cần trái hoặc D-pad')
    .replace(/phím (?=[EJKLMF](?![\p{L}\p{N}]))/gu, '')
    .replace(/nút (?=E(?![\p{L}\p{N}]))/gu, '')
    .replace(key('Tab'), padOf('bag'))
    .replace(key('E'), padOf('interact'))
    .replace(key('J'), padOf('attack'))
    .replace(key('K'), padOf('K'))
    .replace(key('L'), padOf('L'))
    .replace(/␣/g, padOf('SPACE'))
    .replace(key('M'), padOf('map'))
    .replace(key('H'), padOf('potion'));
}
