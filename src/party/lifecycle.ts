// Vòng đời trang khi chơi chung (US-PARTY-18): ẩn trang / đóng băng (iOS PWA nền, chuyển app) → báo relay "tạm nghỉ"
// (chủ phòng nghỉ thì cả đội chờ, giữ chỗ); hiện lại / có mạng lại → báo quay lại + kiểm kết nối ngay để nối lại sớm.
// Không import DOM trực tiếp: nhận đối tượng có addEventListener (test truyền EventTarget giả).

export interface LifecycleTarget {
  addEventListener(type: string, fn: (ev: unknown) => void): void;
  removeEventListener(type: string, fn: (ev: unknown) => void): void;
}

export interface PausableSession {
  setPaused(on: boolean): void;
  kick(): void;
}

/**
 * Gắn nghe sự kiện vòng đời. `isHidden()` đọc `document.hidden` lúc gắn (trang đã ẩn sẵn → báo nghỉ ngay).
 * Trả hàm gỡ.
 */
export function watchPageLifecycle(session: PausableSession, doc: LifecycleTarget, win: LifecycleTarget, isHidden: () => boolean): () => void {
  const sync = () => session.setPaused(isHidden());
  const hide = () => session.setPaused(true);
  // pageshow/resume: trang ra khỏi bfcache / hết đóng băng — có thể `visibilitychange` không bắn lại.
  const show = () => session.setPaused(isHidden());
  const online = () => session.kick();
  doc.addEventListener('visibilitychange', sync);
  doc.addEventListener('freeze', hide);
  doc.addEventListener('resume', show);
  win.addEventListener('pagehide', hide);
  win.addEventListener('pageshow', show);
  win.addEventListener('online', online);
  if (isHidden()) hide();
  return () => {
    doc.removeEventListener('visibilitychange', sync);
    doc.removeEventListener('freeze', hide);
    doc.removeEventListener('resume', show);
    win.removeEventListener('pagehide', hide);
    win.removeEventListener('pageshow', show);
    win.removeEventListener('online', online);
  };
}
