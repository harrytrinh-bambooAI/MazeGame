// «Giữ Cổng» (US-102 mục 5, AC-102-9-2): đọc một câu V theo công tắc âm thanh sẵn có (tắt tiếng / âm lượng giọng).
// Không cần «Đọc to»: như câu nhắc nhiệm vụ, đây là lời dẫn của trò cho bé chưa biết đọc. `speak` tự dừng câu đang đọc nên không chồng.
import { holdLine, type HoldLine } from '@/domain/holdGate';
import type { HoldMode } from '@/domain/race';
import { speech } from './speech';

export function sayHold(settings: { muted?: boolean; voiceVolume?: number }, line: HoldLine, mode: HoldMode = 'gate') {
  if (!settings.muted && (settings.voiceVolume ?? 1) > 0 && speech.unlocked) speech.speak(holdLine(line, mode));
}
