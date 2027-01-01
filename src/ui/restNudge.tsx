// Nhắc nghỉ thân thiện: thú cưng ngáp + 😴 ở giữa-trên màn chơi (không chặn, không modal). Tới điểm an toàn thì hiện 🏡 mời về làng.
import { portraitOf } from '@/domain/character/look';
import type { App } from '@/app/App';
import { useStore } from './hooks';
import { Icon } from './icons';
import './wave1b.css';

const PET_FACE: Record<string, string> = { drone: '🤖', fox: '🦊', turtle: '🐢', titach: '🐿️' };

export function RestNudge({ app }: { app: App }) {
  const on = useStore(app.store, (s) => s.restNudge);
  const screen = useStore(app.store, (s) => s.screen);
  const safe = useStore(app.store, (s) => s.restSafe);
  const rm = useStore(app.store, (s) => s.settings.reduceMotion);
  useStore(app.store, (s) => s.rev);
  if (!on || screen !== 'playing') return null;
  const c = app.character;
  const pet = c?.petId ? PET_FACE[c.petId] : undefined;
  return (
    <div class={`rest-nudge${safe ? ' safe' : ''}${rm ? ' rm' : ''}`} data-testid="rest-nudge" role="status" aria-label="Nghỉ một chút nhé">
      <span class="rn-pet" aria-hidden="true">
        {pet ?? (c ? <Icon atlas="icons_portraits" frame={portraitOf(c)} size={36} /> : '🐾')}
        <span class="rn-mouth" />
      </span>
      <span class="rn-z" aria-hidden="true">😴</span>
      <button class="rn-btn rn-x" data-testid="rest-close" aria-label="Đóng" onClick={() => app.restDismiss()}>✖</button>
      {safe && (
        <>
          <button class="rn-btn go" data-testid="rest-village" aria-label="Về làng" onClick={() => void app.restGoVillage()}>🏡</button>
          <button class="rn-btn" data-testid="rest-dismiss" aria-label="Tiếp tục" onClick={() => app.restDismiss()}>▶</button>
        </>
      )}
    </div>
  );
}
