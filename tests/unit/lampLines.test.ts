// US-102 «Giữ Đèn» (thẻ Đ8): lời đọc theo chế độ. Tệp giọng do `voiceCoverage` canh (Jarvis thu).
import { describe, expect, it } from 'vitest';
// @ts-expect-error tệp .mjs không có kiểu
import { collectTexts } from '../../tools/tts-gen.mjs';
import { HOLD_LINES, LAMP_LINES, holdLine, type HoldLine } from '@/domain/holdGate';

describe('câu đọc trong ván «Giữ Đèn» (US-102D mục 5)', () => {
  it('năm câu mới nguyên văn theo US', () => {
    expect(LAMP_LINES).toEqual({
      D2: 'Đứng cạnh Đèn, hoặc bấm nút tam giác nhé.',
      D4: 'Trùm nhỏ tới. Cùng giữ đèn!',
      D5: 'Đèn yếu rồi, mau về giữ đèn!',
      D6: 'Đèn vẫn sáng. Con giữ giỏi lắm!',
      D7: 'Đèn tắt rồi. Mình thử lại nhé!',
    });
  });
  it('mỗi mốc lấy câu theo chế độ; D3 và V8 dùng chung; không ghi chế độ thì là Giữ Cổng', () => {
    const ids: HoldLine[] = ['V2', 'V3', 'V4', 'V5', 'V6', 'V7', 'V8'];
    expect(ids.map((id) => holdLine(id, 'lamp'))).toEqual([LAMP_LINES.D2, HOLD_LINES.V3, LAMP_LINES.D4, LAMP_LINES.D5, LAMP_LINES.D6, LAMP_LINES.D7, HOLD_LINES.V8]);
    expect(ids.map((id) => holdLine(id))).toEqual(ids.map((id) => HOLD_LINES[id]));
  });
  it('năm câu nằm trong danh sách câu cần thu', async () => {
    const texts: Map<string, string> = await collectTexts();
    for (const [id, t] of Object.entries(LAMP_LINES)) expect(texts.get(t), id).toBe(`hold:${id}`);
  });
});
