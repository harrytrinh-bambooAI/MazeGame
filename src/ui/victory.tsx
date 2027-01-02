// Màn thắng: thẻ Ba Đom Đóm, câu hỏi lớn "🏡 Về làng?" / "▶ Chơi tiếp", nút 📸 thẻ kỷ niệm sau boss.
import { charAtlas, portraitOf } from '@/domain/character/look';
import { useEffect, useState } from 'preact/hooks';
import type { App, RunSummary } from '@/app/App';
import { titleOf } from '@/domain/character/collection';
import { regionOf } from '@/net/room';
import { classesForParty } from '@/party/summary';
import { againLacks } from '@/party/nextRound';
import { useKeyboardNav, useStore } from './hooks';
import { Icon } from './icons';
import { AtlasSprite } from './atlasSprite';
import { CloseX, DlgWait } from './closeX';
import './uiShared.css';
import { FireflyCard } from './fireflyCard';
import { TeamCardView } from './teamCard';
import { replayRegionOf } from './replayRegion';
import { mapBadge, playingRegion } from './mapBadge';
import { mainDoneCount, mainQuests } from '@/domain/story/journeyView';
import { bossQuestFor, nextMain, storyDone, storyStatus } from '@/domain/story/story';
import { MateStrip, useVictoryParty } from './victoryParty';
import { RoleRow } from './roleRow';
import { ConfirmBtn } from './partyControls';
import { useAutoRead } from './readAloud';
import { BOSS_EMOJI, canvasToBlob, memoryFileName, renderMemoryCard, shareOrSave } from './memoryCard';
import './wave1b.css';

const fmtTime = (ms: number) => {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export function Victory({ app }: { app: App }) {
  const summary = useStore(app.store, (s) => s.summary) as RunSummary | null;
  const charId = useStore(app.store, (s) => s.charId);
  const levelId = useStore(app.store, (s) => s.levelId);
  const rest = useStore(app.store, (s) => s.restNudge);
  const calm = useStore(app.store, (s) => s.settings?.reduceMotion);
  const [cardUrl, setCardUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [team, setTeam] = useState(false);
  // UI-DLG-01: bấm là có phản hồi ngay (⏳ + khoá nút chống bấm đôi); lỗi/kẹt quá 8 s → báo + mở lại nút (không im lặng).
  const [nav, setNav] = useState<null | 'village' | 'again'>(null);
  useEffect(() => {
    if (!nav) return;
    const t = setTimeout(() => {
      setNav(null);
      app.toast('😕 Chưa được — bấm lại nhé', 'warn');
    }, 8000);
    return () => clearTimeout(t);
  }, [nav, app]);
  const go = (kind: 'village' | 'again', run: () => Promise<unknown>) => {
    if (nav || !charId) return;
    setNav(kind);
    app.restDismiss();
    run().catch((e: unknown) => {
      setNav(null);
      app.toast('😕 Không mở được: ' + (e instanceof Error ? e.message : 'thử lại nhé'), 'warn');
    });
  };
  const fallbackRegion = replayRegionOf(app.content, levelId, app.character?.unlockedRegions ?? []);
  // PARTY-NEXT-01: chơi chung → Chơi tiếp / Chơi lại / Về làng cho CẢ ĐỘI (đội trưởng); khách chờ 👑⏳.
  const goHome = () => go('village', () => app.enterVillage(charId!));
  const party = useVictoryParty(app, fallbackRegion, levelId, charId, () => {
    app.toast('🏡', 'info');
    goHome();
  });
  const playedRegion = playingRegion(app.content, levelId);
  const pk = party.st.kind;
  const playedRegionNext = pk === 'guest' ? app.content.regionById.get(party.region) : undefined;
  // IN-34: nói rõ đã hoàn thành màn cốt truyện nào + x/y của vùng; mê cung tự do (Chơi tiếp) không tính cốt truyện.
  const stageQ = levelId ? app.content.storyById.get(/\|s=([A-Za-z0-9_-]+)/.exec(levelId ?? '')?.[1] ?? '') : undefined;
  const progRegion = stageQ?.region ?? playedRegion?.id;
  const prog = progRegion && app.character ? `${mainDoneCount(app.content, app.character, progRegion)}/${mainQuests(app.content, progRegion).length}` : '';
  const stageNote = stageQ && app.character ? (storyDone(app.content, app.character, stageQ) ? `✓ Đã hoàn thành ${stageQ.title}` : `Chưa xong nhiệm vụ ${stageQ.title}`) : progRegion ? '🌀 Mê cung tự do · không tính cốt truyện' : '';
  const inParty = pk === 'wait' || pk === 'ready' || pk === 'blocked' || pk === 'guest';
  useAutoRead(app, pk === 'blocked' ? 'Có bạn chưa vào được màn này.' : '');
  const village = () => {
    if (inParty && pk !== 'guest') {
      if (party.villageAll()) return setNav('village'); // làng chung: phòng `started` → cả đội (kể cả đội trưởng) vào ván village
      party.homeAll();
    }
    goHome();
  };
  // K-386: xong màn cốt truyện (thường / phụ / boss, kể cả boss vào từ Hành trình) → "Chơi tiếp" vào màn chính kế của chiến dịch (qua cả vùng sau); boss / chưa đủ cấp / vùng chưa mở → Hành trình (thẻ chỉ rõ cần gì). Hết chiến dịch → Hành trình (thẻ "✓ Xong cốt truyện"). Mê cung tự do giữ như cũ.
  const bossRegion = /^boss:([a-z0-9_]+)/.exec(levelId ?? '')?.[1];
  const storyRun = stageQ ?? (bossRegion ? bossQuestFor(app.content, bossRegion) : undefined);
  const nextStory = storyRun && app.character ? nextMain(app.content, app.character)?.quest : undefined;
  const playNextStory = (q: NonNullable<typeof nextStory>) => {
    if (!charId || !app.character) return;
    const isBoss = q.stages.some((s) => s.type === 'boss');
    const regionOpen = q.region === 'forest' || app.character.unlockedRegions.includes(q.region);
    app.restDismiss();
    if (isBoss) return app.openJourneys(regionOpen ? q.region : undefined);
    if (storyStatus(app.content, app.character, q) === 'available' && regionOpen) return app.startStory(charId, q.id);
    if (regionOpen) app.startStory(charId, q.id); // chỉ để báo "Cần cấp …" / "Hãy hoàn thành … trước"
    else app.toast('🔒', 'warn');
    app.openJourneys(regionOpen ? q.region : undefined);
  };
  // HOTFIX 0.7.7: một mình mà không phải màn cốt truyện → nút dẫn tới mê cung tự do thì ghi "Mê cung nữa", không ghi Chơi tiếp / Đi tiếp.
  const freeNext = !inParty && !storyRun;
  const soloAgain = () => go('again', () => app.play(charId!, app.newMazeId(fallbackRegion)));
  const again = () => {
    if (pk === 'guest') return; // IN-54: chỉ đội trưởng bấm Chơi tiếp; khách chờ, không tự rẽ chơi lẻ
    if (!charId) return proceed();
    // Một phiên mỗi ID (K-383): máy đã bị đá thì "Chơi tiếp" không vào ván mà về màn chọn người chơi → nhập lại ID (như `pick` ở screens.tsx).
    void (app.accounts.needsLogin?.(charId) ?? Promise.resolve(false)).then((kicked) => {
      if (!kicked) return proceed();
      app.toast('🔒 📱', 'warn');
      void app.quitToTitle();
    });
  };
  const proceed = () => {
    if (pk === 'guest') return; // IN-54: chỉ đội trưởng bấm Chơi tiếp; khách chờ, không tự rẽ chơi lẻ
    if (pk === 'wait' || pk === 'blocked' || party.moving) {
      if (pk === 'blocked') app.toast('🔒', 'warn');
      return;
    }
    if (pk !== 'ready') return nextStory ? playNextStory(nextStory) : storyRun ? app.openJourneys(storyRun.region) : soloAgain();
    startTeam(party.next);
  };
  // PD-688 / N13: ván kế bị chặn vì máy trong nhóm thiếu cờ nghề mới, hoặc 🔁 mà thiếu trò → 🔒🔄 như sảnh.
  const startTeam = (start: () => boolean, again?: string | null) =>
    go('again', async () => {
      if (start()) return;
      const s = app.keptLobby;
      const r = s?.room;
      const group = r && { me: r.me, members: r.members.filter((m) => !m.away && m.hero && regionOf(r, m.seat) === regionOf(r, r.host)) };
      if (!group || (classesForParty(group, s) && !againLacks(r, again))) throw new Error('đội chưa sẵn sàng');
      setNav(null);
      app.toast('🔒🔄', 'info');
    });
  const replay = () => {
    if (pk === 'guest') return;
    if (pk === 'ready' || pk === 'blocked' || pk === 'wait') {
      startTeam(party.replay, levelId); // N13: còn một mình đủ trò → 🔒🔄
    } else if (charId) void app.play(charId, levelId ?? undefined);
  };
  const ff = summary?.fireflies;
  const makeCard = async () => {
    const c = app.character;
    const region = summary?.regionId ? app.content.regionById.get(summary.regionId) : undefined;
    if (!summary || !c || !region || busy) return;
    setBusy(true);
    try {
      const cv = await renderMemoryCard({
        name: c.name,
        classId: c.classId,
        gender: c.gender,
        portrait: portraitOf(c),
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
  // [X] và Esc/○ = Về làng (an toàn: phần thưởng đã lưu lúc thắng, không mất tiến trình). Hộp thông tin con (thẻ đội/kỷ niệm) tự đóng trước.
  const ref = useKeyboardNav(team ? undefined : cardUrl ? closeCard : pk === 'guest' ? undefined : village);
  if (!summary) return null;
  // Đội 4–6 bé: hàng ảnh đội lên đầu bảng, chạy hết bề ngang (PARTY-101-4-6 mục 4).
  const bigTeam = inParty && party.mates.length > 3;
  const strip = inParty ? <MateStrip mates={party.mates} order={summary.team?.party} roomSeat={party.roomSeat} onKick={pk === 'guest' ? undefined : (seat) => { if (!party.kick(seat)) app.toast('👢…', 'info'); }} /> : null;
  return (
    <div class="overlay center dim" ref={ref}>
      <div class={`panel victory${inParty ? ` vic-party${pk === 'guest' ? ' vic-guest' : ''}` : ''}${bigTeam ? ` p6${pk === 'guest' ? ' guest' : ''}` : ''}${summary.roles ? ' has-roles' : ''}`} data-testid="victory" data-busy={nav ?? undefined}>
        {pk !== 'guest' && <CloseX onClose={village} label="Về làng" />}
        {bigTeam && strip}
        {summary.roles && <RoleRow badges={summary.roles} />}
        <div class="vic-left">
          <div class="eyebrow vic-eyebrow"><small>Hoàn thành</small><span class="vic-where">{summary.levelName}{playedRegion ? <span class="chip vic-badge" data-testid="victory-map">{mapBadge(playedRegion)}</span> : null}</span></div>
          {stageNote && <div class="vic-stage" data-testid="victory-progress"><span>{stageNote}</span> <span class="vic-prog">📜 {prog}</span></div>}
          <div class="stats vic-stats">
            <div><b>{fmtTime(summary.timeMs)}</b><small>⏱</small></div>
            <div><b class="exp">+{summary.exp}</b><small>EXP</small></div>
            <div><b class="gold">+{summary.gold}</b><small><Icon atlas="icons_ui" frame="cur_goldbag" size={16} /></small></div>
            <div><b>{summary.defeated}</b><small>⚔️</small></div>
            <div><b>{summary.chests}</b><small>🧰</small></div>
          </div>
          {ff && <FireflyCard app={app} result={ff} />}
        </div>
        <div class="vic-right">
          {/* S98-23: anh hùng (và pet) ăn mừng ở khoảng trống trên nút; chơi chung đã có MateStrip. */}
          {!inParty && c && (
            <div class="vic-cheer" aria-hidden="true" data-testid="vic-cheer" data-cls={c.classId}>
              <AtlasSprite group={charAtlas(c)} names={['levelup_down']} size={112} still={calm} />
              {c.petId && <AtlasSprite group={`pet_${c.petId}`} names={['idle_down']} size={80} still={calm} />}
            </div>
          )}
          {(pk === 'wait' || pk === 'ready' || pk === 'blocked') && party.regions.length > 1 && (
            <div class="vic-maps" role="tablist" data-testid="vic-maps">
              {party.regions.map((r) => (
                <button key={r.id} class={`chip vic-map${party.region === r.id ? ' selected' : ''}`} data-nav data-testid={`vic-map-${r.id}`} aria-pressed={party.region === r.id} aria-label={`${r.name} · Màn ${r.index}`} onClick={() => party.choose(r.id)}>
                  {r.index} <small>Cấp <span class="vic-range">{r.range[0]}–{r.range[1]}</span></small>
                </button>
              ))}
            </div>
          )}
          {pk === 'guest' && playedRegionNext && (
            <div class="vic-maps" data-testid="vic-maps-guest"><span class="chip vic-map selected" data-testid="vic-map-picked" aria-label={`${playedRegionNext.name} · Màn ${playedRegionNext.index}`}>{playedRegionNext.index} <small>Cấp <span class="vic-range">{playedRegionNext.levelRange![0]}–{playedRegionNext.levelRange![1]}</span></small></span></div>
          )}
          {!bigTeam && strip}
          {/* K-284: màn thấp chơi chung đặt hai nút chính cạnh nhau; màn khác khung này không tạo hộp (display: contents). */}
          <div class="vic-go">
            {pk !== 'guest' && (
              <button class={`btn vic-big ${rest ? 'primary' : 'ghost'}`} data-nav data-testid="victory-village" aria-label="Về làng" aria-disabled={nav ? 'true' : undefined} onClick={village}>
                <span class="vic-ico">🏡</span> Về làng
              </button>
            )}
            {pk === 'guest' ? (
              <button class="btn vic-big ghost" data-nav data-autofocus data-testid="victory-wait-lead" aria-label="Chờ đội trưởng" aria-disabled="true" onClick={() => undefined}>
                <span class="vic-ico">⏳</span> <small class="vic-wait-txt">Chờ đội trưởng…</small>
              </button>
            ) : (
              <button
                class={`btn vic-big ${rest ? 'ghost' : 'primary'}${pk === 'blocked' || pk === 'wait' ? ' dim' : ''}`}
                data-nav
                data-autofocus
                data-testid="new-maze"
                data-next={pk}
                aria-label={freeNext ? 'Mê cung nữa' : 'Đi tiếp'}
                aria-disabled={nav || pk === 'blocked' || pk === 'wait' ? 'true' : undefined}
                onClick={again}
              >
                <span class="vic-ico">{freeNext ? '🌀' : '▶'}</span> {pk === 'blocked' ? '🔒' : freeNext ? 'Mê cung nữa' : 'Đi tiếp'}
              </button>
            )}
          </div>
          {nav && <DlgWait text={nav === 'village' ? '🏡' : '▶'} />}
          <div class="vic-small">
            {pk === 'guest' && <ConfirmBtn icon="🚪" label="Rời đội" testid="victory-leave" cls="btn ghost vic-mini" onYes={() => { app.keptLobby?.leave(); goHome(); }} />}
            {pk !== 'guest' && <button class="btn ghost vic-mini" data-nav data-testid="replay" aria-label="Chơi lại bố cục này" onClick={replay}>🔁</button>}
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
          <CloseX onClose={closeCard} testid="memory-close" />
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
          </div>
        </div>
      )}
    </div>
  );
}
