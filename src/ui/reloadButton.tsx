// UPD-03: nút 🔄 Tải lại trò chơi dùng chung (≥ 44 px). Bấm → lưu ngay → có bản mới thì kích hoạt (UPD-01), không thì tải lại trang.
// Đang trong ván / chơi chung → hỏi "Tải lại? Con sẽ rời ván" (🔄✔ / ✖) trước.
import { createPortal } from 'preact/compat';
import { useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { needsReloadConfirm, partyOpenStore, reloadNow } from '@/app/swUpdate';
import { useStore } from './hooks';
import { Icon } from './icons';
import './reloadButton.css';

export function ReloadButton({ app, class: cls = '', testId = 'reload-btn' }: { app: App; class?: string; testId?: string }) {
  const [asking, setAsking] = useState(false);
  const screen = useStore(app.store, (s) => s.screen);
  const settingsReturn = useStore(app.store, (s) => s.settingsReturn);
  const inParty = useStore(partyOpenStore, (s) => s.open) || !!app.party || !!app['lobbySess'];
  const go = () => {
    setAsking(false);
    void reloadNow(async () => {
      app.bus.emit('saveNow', undefined);
      await app.flushPlaytime();
    });
  };
  const onClick = () => (needsReloadConfirm(screen, settingsReturn, inParty) ? setAsking(true) : go());
  return (
    <>
      <button class={`btn reload-btn ${cls}`} data-nav data-testid={testId} aria-label="Tải lại trò chơi" title="Tải lại trò chơi" onClick={onClick}>
        <Icon atlas="icons_ui" frame="update" size={24} />
      </button>
      {asking &&
        createPortal(
        <div class="reload-ask" role="alertdialog" aria-label="Tải lại?" data-testid="reload-ask">
          <div class="reload-ask-card">
            <div class="reload-ask-t">Tải lại? Con sẽ rời ván</div>
            <div class="reload-ask-b">
              <button class="btn primary" data-nav data-testid="reload-yes" aria-label="Tải lại" onClick={go}>
                🔄✔
              </button>
              <button class="btn ghost" data-nav data-testid="reload-no" aria-label="Ở lại" onClick={() => setAsking(false)}>
                ✖
              </button>
            </div>
          </div>
        </div>,
        document.body,
        )}
    </>
  );
}
