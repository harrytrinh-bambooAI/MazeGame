// «Giữ Cổng», «Giữ Đèn» (US-102 5-x, 6-x; mẫu GIU-CONG-HUD-102 ảnh 10–13): bảng Thắng / Thua trên ván. Icon trước, không đếm ngược, không mua bán.
// Thắng: túi vàng + số, danh hiệu lần đầu, 🔁 = ván mới. Thua: 4 dấu đợt, 🔁 Thử lại. Khách: 🔁 mờ ⏳, 🏠 rời riêng.
import { useEffect, useState } from 'preact/hooks';
import type { App, HoldEnd } from '@/app/App';
import { onIconsLoaded, loadAtlasFrames } from '@/assets/iconFrames';
import { gatePicture, holdSprite } from '@/assets/holdArt';
import { sayHold } from '@/app/holdVoice';
import { waveMarks } from '@/domain/holdGate';
import { holdModeOf } from '@/domain/race';
import { holdCaptain, holdReplay } from '@/party/nextRound';
import { useKeyboardNav, useStore } from './hooks';
import { MateStrip, useVictoryParty, type VictoryParty } from './victoryParty';
import { replayRegionOf } from './replayRegion';
import './holdResult.css';

export function HoldResult({ app }: { app: App }) {
  const end = useStore(app.store, (s) => s.holdEnd) as HoldEnd | null;
  return end ? <Board key={end.won ? 'w' : 'l'} app={app} end={end} /> : null;
}

/** Phần tử DOM dựng sẵn (hình cổng, khung atlas) đặt vào cây preact. */
const Dom = ({ make, cls }: { make: () => Node | null; cls: string }) => (
  <span
    class={cls}
    aria-hidden="true"
    ref={(host) => {
      const node = host && make();
      if (host) host.replaceChildren(...(node ? [node] : []));
    }}
  />
);

function Board({ app, end }: { app: App; end: HoldEnd }) {
  const charId = useStore(app.store, (s) => s.charId);
  const levelId = useStore(app.store, (s) => s.levelId);
  const [, force] = useState(0);
  const [going, setGoing] = useState(false);
  const mode = holdModeOf(levelId ?? '');
  const lamp = mode === 'lamp';
  useEffect(() => {
    const off = onIconsLoaded(() => force((n) => n + 1));
    void loadAtlasFrames(['props_hold', 'icons_ui', 'icons_portraits']);
    sayHold(app.store.get().settings, end.won ? 'V6' : 'V7', mode); // một lần mỗi lần bảng hiện (đổi chủ, thưởng về không đọc lại)
    return off;
  }, []);
  const home = () => {
    if (going || !charId) return;
    setGoing(true);
    void app.enterVillage(charId);
  };
  // Đội: sau khi thắng phòng đã về sảnh → 🔁 đi theo luật ván kế sẵn có (đội trưởng bắt đầu, mọi máy cùng vào).
  const party = useVictoryParty(app, replayRegionOf(app.content, levelId, app.character?.unlockedRegions ?? []), levelId, charId, home);
  // Thua thì cảnh đang chơi tự cập nhật `captain`; thắng thì ván đã đóng nên hỏi phòng.
  const captain = end.won ? holdCaptain(app.keptLobby?.room, end.captain) : end.captain;
  const guest = !captain || party.st.kind === 'guest';
  const busy = !!end.pending || party.moving;
  const again = () => {
    if (guest) return sayHold(app.store.get().settings, 'V8', mode);
    if (going || !charId) return;
    if (!end.won) return app.holdRetry?.();
    if (busy) return;
    const r = holdReplay(app.keptLobby, mode);
    if (r !== 'solo') return;
    setGoing(true);
    void app.play(charId, levelId ?? undefined);
  };
  const ref = useKeyboardNav(home);
  const mates = teamOf(app, party);
  const snap = app.holdMarks();
  // Cổng nguyên vẹn (cao = 4 × rộng) cao bằng lòng bảng (232 / 260 / 270 trừ lề).
  const tall = window.innerHeight >= 400;
  // Đèn Trụ một khung 128×168: rộng theo cột hình của bảng.
  const picW = lamp ? (tall ? 118 : 108) : end.won && mates.length ? 60 : tall ? 58 : 51;
  return (
    <div class="overlay center hold-veil" ref={ref}>
      <div class={`panel hold-end ${end.won ? 'won' : 'lost'}${mates.length ? ' team' : ''}${lamp ? ' lamp' : ''}`} role="dialog" aria-label={end.won ? 'Thắng!' : lamp ? 'Đèn tắt' : 'Cổng tối'} data-testid="hold-result" data-won={end.won ? '1' : '0'}>
        <Dom cls="he-gate" make={() => gatePicture(end.won ? 'whole' : 'breaking', picW, false, mode)} />
        <div class="he-body">
          {end.won && <h2 class="he-title">Thắng!</h2>}
          {end.won && (
            <div class="he-reward" data-testid="hold-gold" aria-label={end.gold === undefined ? 'Vàng' : `Vàng +${end.gold}`}>
              <span aria-hidden="true">💰</span>
              <b>{end.pending ? '⏳' : end.gold === undefined ? '✓' : `+${end.gold.toLocaleString('vi-VN')}`}</b>
            </div>
          )}
          {end.won && end.first && (
            <div class="he-badge" data-testid="hold-title">
              <Dom cls="he-badge-art" make={() => (lamp ? gatePicture('whole', 16, true, 'lamp') : holdSprite(['props_hold/title_gate', 'icons_ui/title_gate', 'props_hold/role_shield'], 28))} />
              <span>{lamp ? 'Người Giữ Đèn' : 'Người Giữ Cổng'}</span>
            </div>
          )}
          {!end.won && snap && (
            <div class="he-marks" role="img" aria-label="Các đợt" data-testid="hold-end-marks">
              {waveMarks(snap.snap, snap.waves).map((state, i, all) => (
                <i key={i} class={`${state}${i === all.length - 1 ? ' boss' : ''}`} data-state={state}>
                  {i === all.length - 1 && <Dom cls="he-crown" make={() => holdSprite(['icons_ui/crown'], 22)} />}
                </i>
              ))}
            </div>
          )}
        </div>
        <div class="he-buttons">
          {mates.length > 0 && <MateStrip mates={mates} roomSeat={party.roomSeat} />}
          <button class="btn primary vic-big he-again" data-nav {...(guest ? { 'aria-disabled': 'true' } : { 'data-autofocus': true })} aria-label="Thử lại" data-testid="hold-again" onClick={again}>
            <span aria-hidden="true">🔁</span>
            {!end.won && ' Thử lại'}
            {guest && <span aria-hidden="true"> ⏳</span>}
          </button>
          <button class="btn vic-big he-home" data-nav {...(guest ? { 'data-autofocus': true } : {})} data-testid="hold-home" onClick={home}>
            <span aria-hidden="true">🏠</span> Về làng
          </button>
        </div>
      </div>
    </div>
  );
}

/** Hàng ảnh đội 2–3 bé: sau khi thắng lấy từ phòng; lúc thua (phòng còn trong ván) lấy từ ván. */
function teamOf(app: App, party: VictoryParty): VictoryParty['mates'] {
  // Trò giữ không đòi mở vùng / đủ cấp: không hiện 🔒 của mê cung thường trên ảnh bạn.
  if (party.mates.length > 1) return party.mates.map((m) => ({ ...m, blocked: false }));
  const p = app.party;
  if (!p) return [];
  const room = p.session.room;
  const out = p.info.party.flatMap((seat, i) => {
    const m = room.members.find((x) => x.seat === seat);
    const prof = p.info.profiles[i];
    if (!prof || !m || m.away) return [];
    return [{ seat, cls: prof.cls, g: prof.g, lk: prof.lk, name: prof.n ?? '', blocked: false, host: seat === room.host, me: seat === room.me }];
  });
  return out.length > 1 ? out : [];
}
