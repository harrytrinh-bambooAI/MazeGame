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
  /** Trang đóng hẳn (tải lại / đóng tab). */
  closing?(): void;
}

/**
 * Gắn nghe sự kiện vòng đời. `isHidden()` đọc `document.hidden` lúc gắn (trang đã ẩn sẵn → báo nghỉ ngay).
 * Trả hàm gỡ.
 */
export function watchPageLifecycle(session: PausableSession, doc: LifecycleTarget, win: LifecycleTarget, isHidden: () => boolean): () => void {
  // Trang đóng HẲN (tải lại / đóng tab: `pagehide` không vào bfcache) không phải tạm nghỉ: để relay coi là rớt mạng,
  // chủ phòng giữa ván thì sau hạn chờ đội có chủ mới. `visibilitychange` bắn sau đó không được báo nghỉ lại.
  let gone = false;
  const hide = () => {
    if (!gone) session.setPaused(true);
  };
  // pageshow/resume: trang ra khỏi bfcache / hết đóng băng — có thể `visibilitychange` không bắn lại.
  const sync = () => {
    if (!gone) session.setPaused(isHidden());
  };
  const show = () => {
    gone = false;
    sync();
  };
  const pagehide = (ev: unknown) => {
    if ((ev as { persisted?: boolean }).persisted !== false) return hide();
    session.setPaused(false);
    gone = true;
    session.closing?.();
  };
  const online = () => session.kick();
  doc.addEventListener('visibilitychange', sync);
  doc.addEventListener('freeze', hide);
  doc.addEventListener('resume', sync);
  win.addEventListener('pagehide', pagehide);
  win.addEventListener('pageshow', show);
  win.addEventListener('online', online);
  if (isHidden()) hide();
  return () => {
    doc.removeEventListener('visibilitychange', sync);
    doc.removeEventListener('freeze', hide);
    doc.removeEventListener('resume', sync);
    win.removeEventListener('pagehide', pagehide);
    win.removeEventListener('pageshow', show);
    win.removeEventListener('online', online);
  };
}
