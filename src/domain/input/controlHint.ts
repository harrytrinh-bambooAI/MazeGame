// Nhãn nút trong lời hướng dẫn theo CHẾ ĐỘ ĐIỀU KHIỂN đang dùng (IN-49): bàn phím → E/J/K…; cảm ứng → nút trên màn; tay cầm → theo loại (PS ✕○□△ L1 R1 L2 R2; Xbox A B X Y LB RB LT RT; chưa rõ ghi cả hai).
// Một hàm duy nhất `hintText` đổi cả câu; lời gốc viết theo bàn phím. Thuần chuỗi, không DOM.
import { GAME_ACT, type PadBtn } from './gamepadMap';

export type ControlMode = 'keyboard' | 'touch' | 'pad';

/** Loại tay cầm theo `gamepad.id`: PS (DualShock/DualSense/Sony), Xbox (Xbox/XInput/Microsoft), còn lại = chưa rõ → ghi cả hai. */
export type PadKind = 'ps' | 'xbox' | 'unknown';
export function padKindOf(id: string | null | undefined): PadKind {
  const t = (id ?? '').toLowerCase();
  if (/dualshock|dualsense|playstation|sony|054c|wireless controller/.test(t)) return 'ps';
  if (/xbox|xinput|microsoft|045e/.test(t)) return 'xbox';
  return 'unknown';
}
let curKind: PadKind = 'unknown';
export const setPadKind = (k: PadKind) => void (curKind = k);
export const getPadKind = () => curKind;

const PS: Record<PadBtn, string> = { cross: '✕', circle: '○', square: '□', triangle: '△', l1: 'L1', r1: 'R1', l2: 'L2', r2: 'R2', share: 'Share', options: 'Options', touchpad: 'Chạm', up: '↑', down: '↓', left: '←', right: '→' };
const XB: Record<PadBtn, string> = { cross: 'A', circle: 'B', square: 'X', triangle: 'Y', l1: 'LB', r1: 'RB', l2: 'LT', r2: 'RT', share: 'View', options: 'Menu', touchpad: 'Chạm', up: '↑', down: '↓', left: '←', right: '→' };
/** Nhãn một nút tay cầm theo loại; chưa rõ → "✕/A", "R1/RB"… (mũi tên và Chạm giữ nguyên). */
export function padSym(b: PadBtn, kind: PadKind = curKind): string {
  if (kind === 'ps') return PS[b];
  if (kind === 'xbox') return XB[b];
  return PS[b] === XB[b] ? PS[b] : `${PS[b]}/${XB[b]}`;
}
/** Nút tay cầm chính của từng thao tác (nút đầu tiên trong GAME_ACT; Share trước Touchpad cho Balo). */
function padOf(act: string): string {
  const b = (Object.keys(GAME_ACT) as PadBtn[]).find((k) => GAME_ACT[k] === act);
  return b ? padSym(b) : '';
}
/** Nhãn nút trên màn cho từng thao tác theo chế độ: bàn phím → phím; tay cầm → nút theo loại; cảm ứng → rỗng. */
export const ACT_KEY: Record<string, string> = { attack: 'J', K: 'K', L: 'L', SPACE: '␣', interact: 'E', potion: 'H', lantern: 'U', map: 'M', pause: 'Esc', bag: 'Tab', hint: 'G' };
export function actLabel(act: string, mode: ControlMode): string {
  if (mode === 'touch') return '';
  if (mode === 'keyboard') return ACT_KEY[act] ?? '';
  return padOf(act);
}

/** Không dùng lookbehind (Safari cũ không chạy): bắt ký tự đứng trước ở nhóm 1 rồi trả lại bằng $1. */
const NOT_LETTER = '(^|[^\\p{L}\\p{N}])';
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
    .replace(key('Tab'), '$1' + padOf('bag'))
    .replace(key('E'), '$1' + padOf('interact'))
    .replace(key('J'), '$1' + padOf('attack'))
    .replace(key('K'), '$1' + padOf('K'))
    .replace(key('L'), '$1' + padOf('L'))
    .replace(/␣/g, padOf('SPACE'))
    .replace(key('M'), '$1' + padOf('map'))
    .replace(key('H'), '$1' + padOf('potion'));
}
