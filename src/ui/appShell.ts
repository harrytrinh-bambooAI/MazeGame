// Vỏ web app trên điện thoại (Docs/platform/MOBILE.md D7): phát hiện chế độ standalone (đã cài), nút "Cài app" (Android Chrome:
// beforeinstallprompt), tấm hướng dẫn iOS (Chia sẻ › Thêm vào Màn hình chính, hiện một lần), toàn màn hình + khóa ngang
// khi bấm Bắt đầu trên trình duyệt, giữ màn hình sáng khi đang chơi, tự tạm dừng khi mất focus trên máy cảm ứng.
// Mọi API trình duyệt đều có thể thiếu → lỗi thì bỏ qua lặng lẽ.
import type { App } from '@/app/App';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
interface WakeLockSentinelLike extends EventTarget {
  released: boolean;
  release(): Promise<void>;
}

export const IOS_HINT_KEY = 'mca.iosHint.v1';

let deferred: BeforeInstallPromptEvent | null = null;
let iosSheet = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((f) => f());

/** Báo khi trạng thái cài app / tấm iOS đổi (component đăng ký để vẽ lại). */
export function onShellChange(f: () => void): () => void {
  listeners.add(f);
  return () => listeners.delete(f);
}

/** Đang chạy như app đã cài (màn hình chính) chứ không phải tab trình duyệt. */
export function isStandalone(): boolean {
  try {
    if ((navigator as Navigator & { standalone?: boolean }).standalone === true) return true;
    if (matchMedia('(display-mode: standalone)').matches) return true;
    // display-mode: fullscreen cũng khớp khi tab bật toàn màn hình bằng Fullscreen API → chỉ tính khi không có phần tử toàn màn hình.
    return matchMedia('(display-mode: fullscreen)').matches && !document.fullscreenElement;
  } catch {
    return false;
  }
}

/** iPhone/iPad (kể cả iPadOS báo là Mac). Mọi trình duyệt trên iOS đều thêm vào MH chính qua nút Chia sẻ. */
export function isIos(): boolean {
  const ua = navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

export function isTouchDevice(): boolean {
  try {
    return navigator.maxTouchPoints > 0 || matchMedia('(pointer: coarse)').matches;
  } catch {
    return false;
  }
}

/** Có nên hiện nút "Cài app": Android có lời mời cài; iOS trình duyệt (mở lại tấm hướng dẫn). */
export function canInstall(): boolean {
  if (isStandalone()) return false;
  return !!deferred || isIos();
}

export function iosSheetOpen(): boolean {
  return iosSheet;
}

export function setIosSheet(open: boolean) {
  iosSheet = open;
  if (!open) {
    try {
      localStorage.setItem(IOS_HINT_KEY, '1');
    } catch {
      /* bỏ qua */
    }
  }
  emit();
}

/** Bấm "Cài app": Android → hộp thoại cài của trình duyệt; iOS → tấm hướng dẫn. */
export async function promptInstall(): Promise<void> {
  if (deferred) {
    const e = deferred;
    deferred = null; // lời mời chỉ dùng được một lần
    emit();
    try {
      await e.prompt();
      await e.userChoice;
    } catch {
      /* bỏ qua */
    }
    return;
  }
  if (isIos()) setIosSheet(true);
}

/** Tự hiện tấm iOS một lần ở màn tiêu đề (trình duyệt tự động hóa chỉ khi có ?ioshint, như splash). */
export function maybeShowIosHint(search = location.search) {
  if (!isIos() || isStandalone() || iosSheet) return;
  if (navigator.webdriver && !new URLSearchParams(search).has('ioshint')) return;
  try {
    if (localStorage.getItem(IOS_HINT_KEY)) return;
  } catch {
    return;
  }
  setIosSheet(true);
}

/** Bấm "Bắt đầu" trên trình duyệt ở máy cảm ứng: xin toàn màn hình rồi khóa ngang (nếu được). Gọi ngay trong sự kiện chạm. */
export function enterAppMode(search = location.search): void {
  try {
    // Trình duyệt tự động hóa (e2e) bỏ qua — toàn màn hình làm hỏng setViewportSize của spec khác; ép bằng ?fullscreen.
    if (navigator.webdriver && !new URLSearchParams(search).has('fullscreen')) return;
    if (!isTouchDevice() || isStandalone() || document.fullscreenElement || !document.fullscreenEnabled) return;
    const el = document.documentElement;
    const lock = () => {
      const o = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
      return o?.lock?.('landscape').catch(() => {});
    };
    void el
      .requestFullscreen?.({ navigationUI: 'hide' })
      .then(lock)
      .catch(() => {});
  } catch {
    /* bỏ qua */
  }
}

/** Gắn vỏ app: lời mời cài, lớp `standalone` trên <html>, giữ màn hình sáng khi chơi, tạm dừng khi mất focus (máy cảm ứng). */
export function installAppShell(app: App) {
  const root = document.documentElement;
  const syncMode = () => root.classList.toggle('standalone', isStandalone());
  syncMode();
  try {
    matchMedia('(display-mode: standalone)').addEventListener('change', syncMode);
  } catch {
    /* bỏ qua */
  }
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // giữ lại, hiện nút "Cài app" của game thay cho thanh mặc định
    deferred = e as BeforeInstallPromptEvent;
    emit();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    emit();
  });

  // Giữ màn hình sáng khi đang ở mê cung/làng (kể cả mở balo) (Screen Wake Lock). Trình duyệt tự nhả khi ẩn app → xin lại khi quay về nếu vẫn đang chơi.
  let lock: WakeLockSentinelLike | null = null;
  let want = false;
  let pending = false;
  const wl = (navigator as Navigator & { wakeLock?: { request(type: 'screen'): Promise<WakeLockSentinelLike> } }).wakeLock;
  const sync = () => {
    const screen = app.store.get().screen;
    want = (screen === 'playing' || screen === 'bag') && document.visibilityState === 'visible';
    if (!wl) return;
    if (want && !lock && !pending) {
      pending = true;
      wl.request('screen')
        .then((s) => {
          pending = false;
          if (!want) return void s.release().catch(() => {});
          lock = s;
          s.addEventListener('release', () => {
            if (lock === s) lock = null;
          });
        })
        .catch(() => {
          pending = false;
        });
    } else if (!want && lock) {
      const s = lock;
      lock = null;
      void s.release().catch(() => {});
    }
  };
  let last = app.store.get().screen;
  app.store.subscribe((s) => {
    if (s.screen === last) return;
    last = s.screen;
    sync();
  });
  document.addEventListener('visibilitychange', sync);

  // Máy cảm ứng: kéo thanh thông báo / cuộc gọi đến làm mất focus → tạm dừng (ẩn app đã có ở main.ts). Máy tính giữ nguyên.
  window.addEventListener('blur', () => {
    if (isTouchDevice()) app.pause();
  });
  window.addEventListener('pagehide', () => app.pause());
}
