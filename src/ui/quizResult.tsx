// #66 Đố Vui: bảng «Thắng!» trên ván (AC-103Q-2-7/2-8). Không thưởng nên chỉ có hình chế độ, 🔁 (đội trưởng) và 🏠.
// Dùng lại khung và luật 🔁 của hai trò giữ (`holdResult.css`, `holdReplay`).
import { useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { QUIZ_MODE } from '@/net/protocol';
import { holdCaptain, holdReplay } from '@/party/nextRound';
import { useKeyboardNav, useStore } from './hooks';
import { ModePic } from './modePicker';
import { MateStrip, useVictoryParty } from './victoryParty';
import './holdResult.css';

export function QuizResult({ app }: { app: App }) {
  const end = useStore(app.store, (s) => s.quizEnd);
  return end ? <Board app={app} atWin={end.captain} /> : null;
}

function Board({ app, atWin }: { app: App; atWin: boolean }) {
  const charId = useStore(app.store, (s) => s.charId);
  const levelId = useStore(app.store, (s) => s.levelId);
  const [going, setGoing] = useState(false);
  const home = () => {
    if (going || !charId) return;
    setGoing(true);
    void app.enterVillage(charId);
  };
  const party = useVictoryParty(app, 'forest', levelId, charId, home);
  const guest = !holdCaptain(app.keptLobby?.room, atWin) || party.st.kind === 'guest';
  const again = () => {
    if (guest || going || party.moving || !charId) return;
    if (holdReplay(app.keptLobby, QUIZ_MODE) !== 'solo') return;
    setGoing(true);
    void app.play(charId, levelId ?? undefined);
  };
  const ref = useKeyboardNav(home);
  const mates = party.mates.length > 1 ? party.mates.map((m) => ({ ...m, blocked: false })) : [];
  const mode = app.content.modes.find((m) => m.id === QUIZ_MODE)!;
  return (
    <div class="overlay center hold-veil" ref={ref}>
      <div class={`panel hold-end won${mates.length ? ' team' : ''}`} role="dialog" aria-label="Thắng!" data-testid="quiz-result">
        <div class="he-body" style={{ gridColumn: '1 / 3' }}>
          <h2 class="he-title" style={{ textAlign: 'center' }}>Thắng!</h2>
          <div style={{ width: 260, maxWidth: '100%', margin: '0 auto' }}>
            <ModePic art={mode.card} icon={mode.icon} />
          </div>
        </div>
        <div class="he-buttons">
          {mates.length > 0 && <MateStrip mates={mates} roomSeat={party.roomSeat} />}
          <button class="btn primary vic-big he-again" data-nav {...(guest ? { 'aria-disabled': 'true' } : { 'data-autofocus': true })} aria-label="Chơi lại" data-testid="quiz-again" onClick={again}>
            <span aria-hidden="true">🔁</span>
            {guest && <span aria-hidden="true"> ⏳</span>}
          </button>
          <button class="btn vic-big he-home" data-nav {...(guest ? { 'data-autofocus': true } : {})} data-testid="quiz-home" onClick={home}>
            <span aria-hidden="true">🏠</span> Về làng
          </button>
        </div>
      </div>
    </div>
  );
}
