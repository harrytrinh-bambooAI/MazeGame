// Cập nhật bản mới (UPD-01): nút 🔄 nổi ở màn chính / Hành trình khi có bản đang chờ + dòng "Kiểm tra cập nhật" trong Cài đặt.
import type { App } from '@/app/App';
import { APP_VERSION } from '@/app/version';
import { canApplyUpdateNow, canShowUpdateChip, partyOpenStore, updateActions, updateStore } from '@/app/swUpdate';
import { useStore } from './hooks';
import { Icon } from './icons';
import './updateChip.css';

export function UpdateChip({ app }: { app: App }) {
  const status = useStore(updateStore, (s) => s.status);
  const screen = useStore(app.store, (s) => s.screen);
  const splash = useStore(app.store, (s) => s.splash);
  const rm = useStore(app.store, (s) => s.settings.reduceMotion);
  const inParty = useStore(partyOpenStore, (s) => s.open);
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
      <span class="upd-status" data-testid="update-status" data-status={status} role="status" aria-live="polite">
        {status === 'latest' ? '✓' : status === 'error' ? '⚠️' : ''}
      </span>
    </div>
  );
}
