import type { HoldMode } from './race';

// «Giữ Cổng» (US-102): hai quy tắc hiển thị dùng chung cho HUD trong ván và bảng kết quả.
export type GateStage = 'whole' | 'cracked' | 'breaking';
/** BALANCE 2.1: lành > 60, nứt 31–60, sắp vỡ ≤ 30 (đề xuất, chưa đo). */
export const gateStage = (hp: number): GateStage => (hp > 60 ? 'whole' : hp > 30 ? 'cracked' : 'breaking');

export type MarkState = 'todo' | 'next' | 'now' | 'done';
/** `waves` chấm đợt + 1 dấu boss (dấu cuối). */
export function waveMarks(s: { ph: 'prep' | 'wave' | 'boss' | 'won' | 'lost'; wave: number }, waves: number): MarkState[] {
  return Array.from({ length: waves + 1 }, (_, i) => {
    if (s.ph === 'won' || i < s.wave) return 'done';
    if (i > s.wave) return 'todo';
    return s.ph === 'prep' ? 'next' : 'now';
  });
}

/** US-102 mục 5: câu đọc trong ván, nguyên văn (V1, V9, V10 thuộc sảnh). `tools/tts-gen.mjs` thu từ đây. */
export const HOLD_LINES = {
  V2: 'Chọn chỗ đứng, rồi bấm nút tam giác nhé.',
  V3: 'Quái đến rồi!',
  V4: 'Trùm nhỏ tới. Cùng giữ cổng!',
  V5: 'Cổng yếu rồi, mau về giữ cổng!',
  V6: 'Cổng vẫn sáng. Con giữ giỏi lắm!',
  V7: 'Cổng tối rồi. Mình thử lại nhé!',
  V8: 'Chờ đội trưởng nhé.',
} as const;
export type HoldLine = keyof typeof HOLD_LINES;

/** US-102 «Giữ Đèn» mục 5, nguyên văn. D3 dùng chung câu V3, D1 thuộc sảnh. */
export const LAMP_LINES = {
  D2: 'Đứng cạnh Đèn, hoặc bấm nút tam giác nhé.',
  D4: 'Trùm nhỏ tới. Cùng giữ đèn!',
  D5: 'Đèn yếu rồi, mau về giữ đèn!',
  D6: 'Đèn vẫn sáng. Con giữ giỏi lắm!',
  D7: 'Đèn tắt rồi. Mình thử lại nhé!',
} as const;
const LAMP_FOR: Partial<Record<HoldLine, keyof typeof LAMP_LINES>> = { V2: 'D2', V4: 'D4', V5: 'D5', V6: 'D6', V7: 'D7' };
/** Câu của một mốc theo trò; mã mốc là mã V của Giữ Cổng. */
export const holdLine = (line: HoldLine, mode: HoldMode = 'gate'): string => {
  const own = mode === 'lamp' ? LAMP_FOR[line] : undefined;
  return own ? LAMP_LINES[own] : HOLD_LINES[line];
};
