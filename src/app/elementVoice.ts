// TECH-103-HE E5 / P5: chữ được đọc ở trang «bánh xe hệ» của Cẩm nang. Chữ chốt ở US-103-BAT-HE mục 6 (V2, V3) và
// US-103-PHAN-UNG-HE mục 4 (tên sáu phản ứng); giọng thu sẵn theo danh sách trong `tools/tts-gen.mjs` (he:*, react:*).
import type { App } from './App';
import { speech } from './speech';

export const WHEEL_LINE = 'Nhìn hình dưới chân quái, rồi chọn chiêu.';
export const MEDIC_LINE = 'Thuốc giúp bạn nào cũng được.';
export const REACTION_NAMES: Readonly<Record<string, string>> = { R1: 'Hơi Nước', R2: 'Cuộn Lửa', R3: 'Giật Lan', R4: 'Thú Bóng', R5: 'Bong Bóng Bay', R6: 'Thuốc Lâu' };

/** Câu phát một lần mỗi hồ sơ: V1 hệ (AC-103E-2-6: lần đầu thấy ▲), V1 phản ứng (lần đầu nổ). */
export const FIRST_LINES = {
  he: { id: 'voice:he', line: 'Mũi tên lên là đánh mạnh đó!' },
  react: { id: 'voice:react', line: 'Hai màu gặp nhau, nổ vui chưa!' },
} as const;

/**
 * Đọc câu lần đầu: không hộp, không dừng ván, theo «Đọc to», không cắt câu đang đọc. Chỉ ghi «đã nghe» khi đọc thật
 * (chưa đọc được thì lần sau đọc). Ghi vào `tutorialSeenBy[nhân vật]` sẵn có, nên xoá nhân vật là xoá luôn.
 */
export function sayFirst(app: Pick<App, 'store' | 'updateSettings'>, kind: keyof typeof FIRST_LINES, voice: Pick<typeof speech, 'unlocked' | 'speaking' | 'canSay' | 'speak'> = speech): boolean {
  const { charId, settings } = app.store.get();
  if (!charId) return false;
  const { id, line } = FIRST_LINES[kind];
  const mine = settings.tutorialSeenBy[charId] ?? [];
  if (mine.includes(id) || !settings.readAloud || settings.muted || !voice.unlocked || voice.speaking || !voice.canSay(line)) return false;
  app.updateSettings({ tutorialSeenBy: { ...settings.tutorialSeenBy, [charId]: [...mine, id] } });
  voice.speak(line);
  return true;
}
