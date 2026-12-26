// Rung nhẹ trên máy cảm ứng (navigator.vibrate) — có kiểm tra hỗ trợ, tôn trọng cài đặt "Rung khi chạm".
import { padRumble } from './gamepad';

export function haptic(s: { haptics?: boolean; reduceMotion?: boolean }, pattern: number | number[]) {
  if (s.haptics === false) return;
  if (!s.reduceMotion) padRumble(Array.isArray(pattern) ? pattern.reduce((a, b) => a + b, 0) : pattern); // rung tay cầm PS (PAD-01)
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate(pattern);
  } catch {
    // Trình duyệt chặn rung — bỏ qua.
  }
}
