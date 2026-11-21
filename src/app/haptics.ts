// Rung nhẹ trên máy cảm ứng (navigator.vibrate) — có kiểm tra hỗ trợ, tôn trọng cài đặt "Rung khi chạm".
export function haptic(s: { haptics?: boolean }, pattern: number | number[]) {
  if (s.haptics === false) return;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate(pattern);
  } catch {
    // Trình duyệt chặn rung — bỏ qua.
  }
}
