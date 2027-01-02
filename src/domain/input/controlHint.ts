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

/** Phím bàn phím được nhắc trong lời hướng dẫn; đứng riêng (không dính chữ, số). */
const K = '(E|J|K|L|H|U|M|G|F|Tab|Esc|Space|␣)(?![\\p{L}\\p{N}])';
const rx = (src: string) => new RegExp(src, 'gu');
/** Không dùng lookbehind (Safari cũ không chạy): bắt ký tự đứng trước ở nhóm 1 rồi trả lại bằng $1. */
const BEFORE = '(^|[^\\p{L}\\p{N}])';

const TOUCH_NAME: Record<string, string> = { E: 'nút Dùng', J: 'nút đánh', K: 'nút kỹ năng', L: 'nút kỹ năng', SPACE: 'nút kỹ năng', Space: 'nút kỹ năng', '␣': 'nút kỹ năng', H: 'nút Máu', U: 'nút Đèn lồng', M: 'bản đồ nhỏ', G: 'nút Gợi ý', F: 'nút 🤝', Tab: 'nút Balo', Esc: 'nút Dừng' };
const PAD_ACT: Record<string, string> = { E: 'interact', J: 'attack', K: 'K', L: 'L', Space: 'SPACE', '␣': 'SPACE', H: 'potion', U: 'lantern', M: 'map', Tab: 'bag', Esc: 'pause' };
const TOUCH_VERB: Record<string, string> = { Nhấn: 'Chạm', nhấn: 'chạm', Bấm: 'Chạm', bấm: 'chạm' };

/**
 * Đổi mọi chỗ nhắc phím trong câu hướng dẫn sang chế độ đang dùng. Bàn phím: giữ nguyên. Chỉ đổi khi chữ cái rõ ràng là phím
 * (sau «nhấn / bấm / chạm / giữ / nút / phím», trong ngoặc, trước «để», hoặc cả chuỗi là một phím) nên «khu E», «nhóm K» giữ nguyên.
 * Câu đưa cho giọng đọc là câu GỐC (tệp giọng tra theo chữ gốc), không phải câu đã đổi.
 */
export function hintText(text: string, mode: ControlMode): string {
  if (mode === 'keyboard') return text;
  const touch = mode === 'touch';
  // Gợi ý và trợ giúp không có nút tay cầm riêng → gọi tên nút trên màn.
  const name = (k: string) => (touch ? TOUCH_NAME[k]! : padOf(PAD_ACT[k] ?? '') || TOUCH_NAME[k]!);
  const move = touch ? 'cần điều khiển bên trái' : 'cần trái hoặc D-pad';
  if (new RegExp(`^${K}$`, 'u').test(text)) return name(text);
  const cap = (n: string) => n.charAt(0).toUpperCase() + n.slice(1);
  return text
    .replace(/nút E \(hoặc phím E\)/g, name('E'))
    .replace(/([Bb]ấm|[Nn]hấn) (?=W A S D)/g, (v) => (/^[BN]/.test(v) ? (touch ? 'Kéo ' : 'Gạt ') : touch ? 'kéo ' : 'gạt '))
    .replace(/W A S D hoặc phím mũi tên|W A S D/g, move)
    .replace(/ \(phím F\)/g, '')
    .replace(/ô K L ␣/g, touch ? 'ô nút kỹ năng' : `ô ${name('K')} ${name('L')} ${name('␣')}`)
    .replace(rx(`([Bb]ình máu|[Bb]ản đồ) ${K}`), (_, what: string, k: string) => (touch ? what : `${what} ${name(k)}`))
    // phím đứng đầu câu: «E ở xe để đẩy», «K (Gói I…)»
    .replace(rx(`(^|[.!?] )${K}(?= ở | \\()`), (_, b: string, k: string) => `${b}${cap(name(k))}`)
    .replace(rx(`([Kk])ỹ năng (?:phím )?${K}`), (_, c: string, k: string) => {
      if (!touch) return `${c}ỹ năng ${name(k)}`;
      return c === 'K' ? 'Nút kỹ năng' : 'nút kỹ năng';
    })
    .replace(rx(`${BEFORE}(Nhấn|nhấn|Bấm|bấm|Chạm|chạm|GIỮ|Giữ|giữ)( nút| phím)? ${K}`), (_, b: string, verb: string, _noun: string | undefined, k: string) =>
      `${b}${touch ? (TOUCH_VERB[verb] ?? verb) : verb} ${name(k)}`)
    .replace(rx(`${BEFORE}([Nn]út|[Pp]hím) ${K}`), (_, b: string, noun: string, k: string) => {
      const n = name(k);
      return `${b}${touch && /^[NP]/.test(noun) ? cap(n) : n}`;
    })
    .replace(rx(`\\(${K}\\)`), (_, k: string) => `(${name(k)})`)
    .replace(rx(`([,·:] )${K}(?=[ ;,.]|$)`), (_, b: string, k: string) => `${b}${name(k)}`)
    .replace(rx(`${BEFORE}${K}(?= để )`), (_, b: string, k: string) => `${b}${name(k)}`)
    .replace(/(^|[^n] )([Pp])hím /g, (_, b: string, p: string) => `${b}${p === 'P' ? 'Nút' : 'nút'} `);
}
