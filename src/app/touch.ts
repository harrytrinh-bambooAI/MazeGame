// Nhận diện thiết bị cảm ứng + chế độ "Nút cảm ứng" (Tự động/Bật/Tắt). Dùng chung cho game (nút ảo) và giao diện.
export type TouchSetting = 'auto' | 'on' | 'off';

let sawTouch = false;
const listeners = new Set<() => void>();

/** Máy có màn hình cảm ứng làm thiết bị trỏ chính (iPad/điện thoại/tablet), hoặc đã thấy một lần chạm thật. */
export function deviceHasTouch(): boolean {
  if (sawTouch) return true;
  try {
    const mm = (q: string) => globalThis.matchMedia?.(q).matches ?? false;
    if (mm('(pointer: coarse)')) return true;
    const points = globalThis.navigator?.maxTouchPoints ?? 0;
    return points > 0 && !mm('(hover: hover) and (pointer: fine)');
  } catch {
    return false;
  }
}

let padOn = false;
/** Tay cầm đang cắm (PAD-01): ẩn nút cảm ứng (trừ khi người chơi chọn "Tắt" — vốn đã ẩn). */
export function setPadActive(on: boolean) {
  if (on === padOn) return;
  padOn = on;
  for (const f of listeners) f();
}
export function padActive(): boolean {
  return padOn;
}

/** Chế độ điều khiển đang dùng (IN-49): tay cầm > cảm ứng > bàn phím. */
export function controlMode(setting: TouchSetting | undefined): 'keyboard' | 'touch' | 'pad' {
  return padOn ? 'pad' : touchActive(setting) ? 'touch' : 'keyboard';
}

/** Cụm nút hành động trên màn (đánh, 3 chiêu, E, bình máu, đèn, Balo, Dừng, bản đồ): hiện ở MỌI máy, kể cả máy tính (chuột bấm được,
 *  nhãn theo bàn phím / tay cầm) — trừ khi người chơi chọn "Tắt" ở Cài đặt › Nút cảm ứng (IN-51). `touchActive` vẫn chỉ nói máy cảm ứng. */
export function clusterActive(setting: TouchSetting | undefined): boolean {
  return setting !== 'off';
}

export function touchActive(setting: TouchSetting | undefined): boolean {
  if (padOn) return false;
  if (setting === 'on') return true;
  if (setting === 'off') return false;
  return deviceHasTouch();
}

/** Gọi `fn` khi trạng thái nhận diện đổi (lần chạm đầu tiên trên máy lai bàn phím + cảm ứng). */
export function onTouchDetected(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

if (typeof window !== 'undefined') {
  window.addEventListener(
    'touchstart',
    () => {
      if (sawTouch) return;
      sawTouch = true;
      for (const f of listeners) f();
    },
    { passive: true, capture: true },
  );
}

/** Màn hình dọc trên máy cảm ứng → nhắc xoay ngang. */
export function isPortrait(): boolean {
  return globalThis.matchMedia?.('(orientation: portrait)').matches ?? false;
}

/** Cửa sổ hẹp hơn mức này (CSS px) thì khung 16:9 còn quá thấp để chữ HUD đạt ~11px → xin mở rộng cửa sổ. */
export const NARROW_MIN_W = 600;

/** Máy (màn hình vật lý) đang nằm ngang? — iPad Split View/Stage Manager: cửa sổ dọc nhưng máy vẫn ngang. */
export function deviceLandscape(): boolean {
  const type = globalThis.screen?.orientation?.type;
  if (type) return type.startsWith('landscape');
  const o = (globalThis as unknown as { orientation?: number }).orientation; // Safari cũ
  if (typeof o === 'number') return Math.abs(o) === 90;
  const s = globalThis.screen;
  return !!s && s.width > s.height;
}

/**
 * Lời nhắc theo hình dạng cửa sổ (máy cảm ứng):
 * • 'rotate' — máy đang dọc → xoay ngang.
 * • 'narrow' — máy ngang nhưng cửa sổ dọc & hẹp (< NARROW_MIN_W, vd. iPad Split View 1/3) → kéo rộng cửa sổ (KHÔNG bảo xoay máy).
 * • null — chơi được (cửa sổ dọc nhưng đủ rộng trên máy ngang: khung 16:9 có viền trên/dưới, nút nằm trong viền).
 */
export function windowAdvice(): 'rotate' | 'narrow' | null {
  if (!isPortrait()) return null;
  if (!deviceLandscape()) return 'rotate';
  return (globalThis.innerWidth ?? 0) < NARROW_MIN_W ? 'narrow' : null;
}
