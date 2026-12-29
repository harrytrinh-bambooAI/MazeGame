import { Component, render, type ComponentChildren } from 'preact';
import type { App } from '@/app/App';
import { errorLog } from '@/app/errors';
import { Root } from './screens';
import './styles.css';

/** Màn báo lỗi thân thiện cho bé (icon to + một nút thử lại) thay cho màn trắng khi giao diện hoặc khởi động hỏng. */
export function FatalScreen() {
  return (
    <div
      role="alert"
      data-testid="fatal-screen"
      style="position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:#0b0c1a;color:#fff;font:600 18px/1.3 system-ui,sans-serif;text-align:center;padding:16px"
    >
      <div style="font-size:72px" aria-hidden="true">😵</div>
      <div>Ôi, game bị trục trặc nhỏ!</div>
      <button
        type="button"
        data-testid="fatal-retry"
        aria-label="Thử lại"
        onClick={() => location.reload()}
        style="min-height:64px;min-width:64px;padding:10px 28px;border-radius:16px;border:0;background:#ffd84a;color:#10243a;font:inherit;font-size:32px;cursor:pointer"
      >
        🔄 Thử lại
      </button>
    </div>
  );
}

/** Bắt lỗi dựng giao diện: ghi nhật ký cục bộ và hiện FatalScreen (nút thử lại tải lại trang; tiến trình đã lưu sẵn). */
class RootGuard extends Component<{ children?: ComponentChildren }, { failed: boolean }> {
  override state = { failed: false };
  static override getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch(err: unknown) {
    errorLog.add(err, 'error');
  }
  override render() {
    return this.state.failed ? <FatalScreen /> : this.props.children;
  }
}

export function mountUi(app: App, el: HTMLElement) {
  render(
    <RootGuard>
      <Root app={app} />
    </RootGuard>,
    el,
  );
}

/** Khởi động hỏng (trước khi giao diện dựng xong): hiện FatalScreen thay cho màn trắng. */
export function mountFatal(el: HTMLElement | null) {
  if (el) render(<FatalScreen />, el);
}
