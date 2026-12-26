// Nút "Cài app" + tấm hướng dẫn iOS (D7). Logic ở appShell.ts.
import { useEffect, useState } from 'preact/hooks';
import { canInstall, iosSheetOpen, onShellChange, promptInstall, setIosSheet } from './appShell';
import { CloseX } from './closeX';
import './uiShared.css';

function useShell() {
  const [, force] = useState(0);
  useEffect(() => onShellChange(() => force((n) => n + 1)), []);
}

/** Nút cài app; chỉ hiện khi cài được (Android có lời mời / iOS trình duyệt). `variant` theo nơi đặt. */
export function InstallButton({ variant = 'btn' }: { variant?: 'btn' | 'splash' }) {
  useShell();
  if (!canInstall()) return null;
  return (
    <button
      class={variant === 'splash' ? 'splash-exit install-app' : 'btn ghost install-app'}
      data-nav
      data-testid="install-app"
      title="Cài Mê Cung Ánh Sáng lên màn hình chính — mở toàn màn hình, chơi cả khi không có mạng"
      onClick={() => void promptInstall()}
    >
      <InstallIcon /> Cài app
    </button>
  );
}

function InstallIcon() {
  return (
    <svg class="install-ico" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d="M12 3v11m0 0l-4.5-4.5M12 14l4.5-4.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M4 15v3.5A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5V15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" />
    </svg>
  );
}

/** Tấm hướng dẫn iOS: Chia sẻ › Thêm vào Màn hình chính. Hiện một lần (appShell.maybeShowIosHint), mở lại bằng nút Cài app. */
export function IosInstallSheet() {
  useShell();
  useEffect(() => {
    if (!iosSheetOpen()) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setIosSheet(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  if (!iosSheetOpen()) return null;
  return (
    <div class="ios-veil" onClick={(e) => e.target === e.currentTarget && setIosSheet(false)}>
      <div class="ios-sheet dlg-host" role="dialog" aria-label="Cài app lên màn hình chính" data-testid="ios-install">
        <CloseX onClose={() => setIosSheet(false)} />
        <div class="ios-head">
          <div>
            <div class="eyebrow">Cài như app · miễn phí</div>
            <b class="ios-title">Đưa Mê Cung Ánh Sáng lên màn hình chính</b>
          </div>
        </div>
        <ol class="ios-steps">
          <li>
            <span class="ios-num">1</span>
            <span>
              Bấm nút <b>Chia sẻ</b> <ShareIcon /> trên thanh Safari
            </span>
          </li>
          <li>
            <span class="ios-num">2</span>
            <span>
              Chọn <b>"Thêm vào Màn hình chính"</b> <AddIcon />
            </span>
          </li>
          <li>
            <span class="ios-num">3</span>
            <span>Mở game từ biểu tượng mới — toàn màn hình, chơi được cả khi không có mạng</span>
          </li>
        </ol>
        <button class="btn primary" data-testid="ios-install-close" onClick={() => setIosSheet(false)}>
          Đã hiểu
        </button>
      </div>
    </div>
  );
}

function ShareIcon() {
  return (
    <svg class="ios-ico" viewBox="0 0 24 24" width="22" height="22" aria-label="biểu tượng Chia sẻ">
      <path d="M12 3v12M12 3l-4 4M12 3l4 4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M8 10H6.5A1.5 1.5 0 0 0 5 11.5v8A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 17.5 10H16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
    </svg>
  );
}

function AddIcon() {
  return (
    <svg class="ios-ico" viewBox="0 0 24 24" width="22" height="22" aria-label="biểu tượng Thêm">
      <rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="2.2" />
      <path d="M12 8.5v7M8.5 12h7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
    </svg>
  );
}
