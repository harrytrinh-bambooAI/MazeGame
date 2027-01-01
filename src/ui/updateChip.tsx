// Cập nhật bản mới (UPD-01): nút 🔄 nổi ở màn chính / Hành trình khi có bản đang chờ + dòng "Kiểm tra cập nhật" trong Cài đặt.
import type { App } from '@/app/App';
import { APP_VERSION } from '@/app/version';
import { useEffect, useState } from 'preact/hooks';
import { mapFull } from '@/app/mapFullApi';
import { UPDATE_CHIP_SCREENS, canApplyUpdateNow, canShowUpdateChip, partyOpenStore, reloadNow, updateActions, updateStore } from '@/app/swUpdate';
import { useStore } from './hooks';
import { Icon } from './icons';
import { ReloadButton } from './reloadButton';
import './updateChip.css';

export function UpdateChip({ app }: { app: App }) {
  const status = useStore(updateStore, (s) => s.status);
  const screen = useStore(app.store, (s) => s.screen);
  const splash = useStore(app.store, (s) => s.splash);
  const rm = useStore(app.store, (s) => s.settings.reduceMotion);
  const unsaved = useStore(app.store, (s) => s.unsaved);
  const [mapOpen, setMapOpen] = useState(mapFull.isOpen());
  useEffect(() => mapFull.subscribe(() => setMapOpen(mapFull.isOpen())), []);
  const inParty = useStore(partyOpenStore, (s) => s.open) || !!app.party || !!app['lobbySess']; // cùng điều kiện với ReloadButton / UpdateRow
  // B-293: có bản chờ mà đang ở màn tiêu đề / căn cứ (không giữa ván, không chơi chung) → tự áp dụng sau khi lưu, khỏi bấm 🔄.
  useEffect(() => {
    if (status !== 'available' || splash || inParty || !navigator.onLine || (screen !== 'title' && screen !== 'base')) return;
    void reloadNow(async () => {
      app.bus.emit('saveNow', undefined);
      await app.flushPlaytime();
    }, 'available');
  }, [status, screen, splash, inParty]);
  // K-838: chơi mà không được lưu → nút 🔄 vàng đứng suốt, cả trong ván và chơi chung (bấm thì hỏi trước); không khoá chơi.
  // Z1 (K-952): màn Dừng đã có «Tải lại» trong hàng nút — nút nổi sẽ đè «Tiếp tục».
  // Z2: bản đồ to phủ kín màn — nút đứng trong hàng đầu cột Nhiệm vụ (ui/mapFull), không nổi trên chữ và bản đồ.
  if (unsaved && !splash && (screen === 'paused' || (screen === 'playing' && mapOpen))) return null;
  if (unsaved && !splash) return <ReloadButton app={app} class={`upd-chip${rm ? ' rm' : ''}${screen === 'playing' ? ' in-run' : ''}`} testId="update-chip" />;
  // UPD-03: chưa có bản mới vẫn có nút 🔄 Tải lại (không đập) ở màn chính / Hành trình / căn cứ.
  if (status !== 'available' && !splash && !inParty && UPDATE_CHIP_SCREENS.includes(screen)) return <ReloadButton app={app} class="reload-chip" />;
  if (!canShowUpdateChip(status, screen, !!splash, inParty)) return null;
  return (
    <button class={`upd-chip${rm ? ' rm' : ''}`} data-testid="update-chip" aria-label="Có bản mới — bấm để cập nhật" onClick={() => updateActions.apply()}>
      <Icon atlas="icons_ui" frame="update" size={24} />
    </button>
  );
}

export function UpdateRow({ app }: { app: App }) {
  const status = useStore(updateStore, (s) => s.status);
  const settingsReturn = useStore(app.store, (s) => s.settingsReturn);
  const inParty = useStore(partyOpenStore, (s) => s.open) || !!app.party || !!app['lobbySess'];
  const canApply = canApplyUpdateNow(settingsReturn, inParty);
  return (
    <div class="row setting upd-row" data-testid="update-row">
      <span class="grow muted small" data-testid="app-version">
        Phiên bản {APP_VERSION}
      </span>
      {status === 'available' ? (
        <button class="btn" data-nav data-testid="update-apply" disabled={!canApply} aria-label={canApply ? undefined : 'Cập nhật khi về màn chính'} title={canApply ? undefined : 'Cập nhật khi về màn chính'} onClick={() => updateActions.apply()}>
          {canApply ? <><Icon atlas="icons_ui" frame="update" size={24} /> Cập nhật</> : <>⏸ <Icon atlas="icons_ui" frame="update" size={24} /></>}
        </button>
      ) : (
        <button class="btn ghost" data-nav data-testid="update-check" disabled={status === 'checking'} onClick={() => void updateActions.check()}>
          {status === 'checking' ? '⏳' : status === 'latest' ? '✓' : <Icon atlas="icons_ui" frame="update" size={24} />} Kiểm tra cập nhật
        </button>
      )}
      <ReloadButton app={app} testId="reload-settings" />
      <span class="upd-status" data-testid="update-status" data-status={status} role="status" aria-live="polite">
        {status === 'latest' ? '✓' : status === 'error' ? '⚠️' : ''}
      </span>
    </div>
  );
}
