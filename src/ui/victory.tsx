// Màn thắng: thẻ Ba Đom Đóm, câu hỏi lớn "🏡 Về làng?" / "▶ Chơi tiếp", nút 📸 thẻ kỷ niệm sau boss.
import { useState } from 'preact/hooks';
import type { App, RunSummary } from '@/app/App';
import { titleOf } from '@/domain/character/collection';
import { useKeyboardNav, useStore } from './hooks';
import { Icon } from './icons';
import { FireflyCard } from './fireflyCard';
import { TeamCardView } from './teamCard';
import { replayRegionOf } from './replayRegion';
import { BOSS_EMOJI, canvasToBlob, memoryFileName, renderMemoryCard, shareOrSave } from './memoryCard';
import './wave1b.css';

const fmtTime = (ms: number) => {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export function Victory({ app }: { app: App }) {
  const summary = useStore(app.store, (s) => s.summary) as RunSummary | null;
  const ref = useKeyboardNav();
  const charId = useStore(app.store, (s) => s.charId);
  const levelId = useStore(app.store, (s) => s.levelId);
  const rest = useStore(app.store, (s) => s.restNudge);
  const [cardUrl, setCardUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [team, setTeam] = useState(false);
  if (!summary) return null;
  const ff = summary.fireflies;
  const village = () => {
    app.restDismiss();
    if (charId) void app.enterVillage(charId);
  };
  const again = () => {
    app.restDismiss();
    if (charId) void app.play(charId, app.newMazeId(replayRegionOf(app.content, levelId, app.character?.unlockedRegions ?? [])));
  };
  const makeCard = async () => {
    const c = app.character;
    const region = summary.regionId ? app.content.regionById.get(summary.regionId) : undefined;
    if (!c || !region || busy) return;
    setBusy(true);
    try {
      const cv = await renderMemoryCard({
        name: c.name,
        classId: c.classId,
        gender: c.gender,
        bossName: region.bossName ?? '',
        bossEmoji: BOSS_EMOJI[summary.bossId ?? ''] ?? '⭐',
        fireflies: ff ? ff.goals.map((g) => g.ok) : [true, true, true],
        color: region.gateColor,
        date: new Date(),
      });
      const b = await canvasToBlob(cv);
      setBlob(b);
      setCardUrl(URL.createObjectURL(b));
    } finally {
      setBusy(false);
    }
  };
  const closeCard = () => {
    if (cardUrl) URL.revokeObjectURL(cardUrl);
    setCardUrl(null);
    setBlob(null);
  };
  const c = app.character;
  return (
    <div class="overlay center dim" ref={ref}>
      <div class="panel victory" data-testid="victory">
        <div class="vic-left">
          <div class="eyebrow">Hoàn thành · {summary.levelName}</div>
          <div class="stats vic-stats">
            <div><b>{fmtTime(summary.timeMs)}</b><small>⏱</small></div>
            <div><b class="exp">+{summary.exp}</b><small>EXP</small></div>
            <div><b class="gold">+{summary.gold}</b><small>🪙</small></div>
            <div><b>{summary.defeated}</b><small>⚔️</small></div>
            <div><b>{summary.chests}</b><small>🧰</small></div>
          </div>
          {ff && <FireflyCard app={app} result={ff} />}
        </div>
        <div class="vic-right">
          <div class={`vic-ask${rest ? ' tired' : ''}`} aria-hidden="true">{rest ? '😴 ' : ''}🏡 ?</div>
          <button class={`btn vic-big ${rest ? 'primary' : 'ghost'}`} data-nav data-testid="victory-village" aria-label="Về làng" onClick={village}>
            <span class="vic-ico">🏡</span> Về làng
          </button>
          <button class={`btn vic-big ${rest ? 'ghost' : 'primary'}`} data-nav data-autofocus data-testid="new-maze" aria-label="Chơi tiếp" onClick={again}>
            <span class="vic-ico">▶</span> Chơi tiếp
          </button>
          <div class="vic-small">
            <button class="btn ghost vic-mini" data-nav data-testid="replay" aria-label="Chơi lại bố cục này" onClick={() => charId && void app.play(charId, levelId ?? undefined)}>🔁</button>
            {summary.bossId && (
              <button class="btn ghost vic-mini" data-nav data-testid="memory-btn" aria-label="Thẻ kỷ niệm" disabled={busy} onClick={() => void makeCard()}>📸</button>
            )}
            {summary.team && (
              <button class="btn ghost vic-mini" data-nav data-testid="victory-team" aria-label="Thẻ Đội" onClick={() => setTeam(true)}>🪪</button>
            )}
            <button class="btn ghost vic-mini" data-nav data-testid="victory-switch" aria-label="Đổi người chơi" onClick={() => void app.switchPlayer()}><Icon atlas="icons_ui" frame="switch_player" size={28} /></button>
          </div>
        </div>
      </div>
      {team && summary.team && <TeamCardView data={summary.team} stats onClose={() => setTeam(false)} />}
      {cardUrl && (
        <div class="mem-veil" data-testid="memory-preview" role="dialog" aria-label="Thẻ kỷ niệm">
          <img src={cardUrl} alt={`Thẻ kỷ niệm của ${c?.name ?? ''}${c ? (titleOf(c) ? ' ' + titleOf(c) : '') : ''}`} class="mem-img" />
          <div class="mem-actions">
            <button
              class="btn primary vic-mini wide"
              data-nav
              data-autofocus
              data-testid="memory-save"
              aria-label="Lưu hoặc chia sẻ"
              onClick={() => blob && void shareOrSave(blob, memoryFileName(c?.name ?? 'anh-hung', new Date()))}
            >
              📤
            </button>
            <button class="btn ghost vic-mini" data-nav data-testid="memory-close" aria-label="Đóng" onClick={closeCard}>✖</button>
          </div>
        </div>
      )}
    </div>
  );
}
