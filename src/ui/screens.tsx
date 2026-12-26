import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import type { ClassId } from '@/content';
import type { CharacterRecord, Gender } from '@/domain/records';
import { nameKey } from '@/domain/character/character';
import { titleOf } from '@/domain/character/collection';
import { BaseScreen } from './base';
import { CoopIcon, Icon, itemIconFrame } from './icons';
import type { ItemRecord } from '@/domain/records';
import { isShortRun } from '@/domain/race';
import { SettingsScreen } from './settings';
import { AtlasSprite } from './atlasSprite';
import './uiShared.css';
import { CloseX } from './closeX';
import { ReloadButton } from './reloadButton';
import { UpdateChip } from './updateChip';
import { partyOpenStore } from '@/app/swUpdate';
import { CheatConsole } from './cheats';
import { DebugChip } from './debug';
import { StationScreen } from './station';
import { IdLogin, IdReveal } from './accountId';
import { idFlowOn } from '@/app/accountId';
import { TUTORIALS } from '@/app/tutorials';
import { CoachOverlay, CoachTools } from './coach';
import { SpeakButton, useAutoRead } from './readAloud';
import { ART_IDS, TutorialArt } from './tutorialArt';
import { onTouchDetected, touchActive, windowAdvice } from '@/app/touch';
import { useKeyboardNav, usePhoneLand, useStore } from './hooks';
import { bossQuestFor, missingPrereqs, openStory, storyDone } from '@/domain/story/story';
import { regionLevelHint } from '@/domain/story/progress';
import { mapBadge, playingRegion } from './mapBadge';
import { bossRunId, veryHardLocked } from '@/domain/story/bossDifficulty';
import { PACK_REVEAL_VARIANT, revealSteps } from '@/domain/character/packReveal';

const CLASS_INFO: Record<ClassId, { blurb: string; ready: boolean }> = {
  guardian: { blurb: 'Cận chiến, khiên chắc, đẩy lùi quái.', ready: true },
  ranger: { blurb: 'Bắn xa, cơ động, đặt bẫy.', ready: true },
  mage: { blurb: 'Phép diện rộng, nhiều mana.', ready: true },
};

import { Splash } from './splash';
import { Victory } from './victory';
import { RaceHub, RaceLayer } from './race';
import { BossPick } from './bossPick';
import { EndingOverlay } from './ending';
import { ParentCorner } from './parentCorner';
import { RestNudge } from './restNudge';
import { QuestBoard } from './questBoard';
import { PartyPing } from './partyPing';
import { FireflyTotal } from './fireflyCard';
import { InstallButton, IosInstallSheet } from './shell';
import { enterAppMode, maybeShowIosHint } from './appShell';
import { APP_VERSION } from '@/app/version';

export function Root({ app }: { app: App }) {
  const screen = useStore(app.store, (s) => s.screen);
  const splash = useStore(app.store, (s) => s.splash);
  useEffect(() => {
    // iOS trình duyệt: hướng dẫn "Thêm vào Màn hình chính" một lần, ở màn tiêu đề (không chen vào splash/màn chơi).
    if (screen === 'title' && !splash) maybeShowIosHint();
  }, [screen, splash]);
  return (
    <>
      {screen === 'loading' && <div class="overlay center"><div class="loading">Đang tải…</div></div>}
      {screen === 'title' && <Title app={app} />}
      {screen === 'paused' && <Pause app={app} />}
      {screen === 'victory' && <Victory app={app} />}
      {screen === 'base' && <BaseScreen app={app} inMaze={false} />}
      {screen === 'bag' && <BaseScreen app={app} inMaze={true} />}
      {screen === 'settings' && <SettingsScreen app={app} />}
      {screen === 'journeys' && <JourneysOverlay app={app} />}
      {screen === 'help' && <HelpScreen app={app} />}
      {screen === 'station' && <StationScreen app={app} />}
      <RaceLayer app={app} />
      <RestNudge app={app} />
      <QuestBoard />
      <PartyPing app={app} />
      <BossPick app={app} />
      <ParentCorner app={app} />
      <TextScale app={app} />
      <RotateHint app={app} />
      <TutorialCard app={app} />
      <CoachOverlay app={app} />
      <StoryDialog app={app} />
      <CheatConsole app={app} />
      {import.meta.env.DEV && <DebugChip app={app} />}
      <Toasts app={app} />
      <SetWarning app={app} />
      <PackRevealOverlay app={app} />
      <EndingOverlay app={app} />
      <SaveBanner app={app} />
      <UpdateChip app={app} />
      <IosInstallSheet />
      {splash && <Splash app={app} />}
    </>
  );
}

/** Có chỗ ngồi LAN đã lưu (còn hạn ~2,5 phút) → nút "↩ Về đội". Chỉ đọc khóa thô để không kéo mã mạng vào gói chính. */
function hasSavedSeat(): boolean {
  try {
    const raw = localStorage.getItem('mca.lan.seat.v1');
    const at = raw ? Number((JSON.parse(raw) as { at?: number }).at) : 0;
    return at > 0 && Date.now() - at < 150_000;
  } catch {
    return false;
  }
}

/** Sảnh chơi cùng — tải khi mở lần đầu (mã mạng + giao diện nằm ở gói riêng). */
function LobbyHost({ app, onClose, region, onBackToMaze }: { app: App; onClose: () => void; region?: string; onBackToMaze?: () => void }) {
  const [mod, setMod] = useState<typeof import('./lobby') | null>(null);
  useEffect(() => {
    partyOpenStore.set({ open: true }); // đang ở sảnh: ẩn nút 🔄 (tải lại sẽ rớt phòng)
    return () => partyOpenStore.set({ open: false });
  }, []);
  useEffect(() => {
    let live = true;
    void import('./lobby').then((m) => live && setMod(m));
    return () => {
      live = false;
    };
  }, []);
  return mod ? <mod.Lobby app={app} onClose={onClose} initialRegion={region} onBackToMaze={onBackToMaze} /> : <div class="overlay center"><div class="loading">…</div></div>;
}

function Title({ app }: { app: App }) {
  const characters = useStore(app.store, (s) => s.characters);
  const [creating, setCreating] = useState(false);
  const [lobby, setLobby] = useState(() => new URLSearchParams(location.search).has('lobby'));
  const [fresh, setFresh] = useState<CharacterRecord | null>(null); // vừa đăng ký: hiện User ID cho bé nhớ (ACC-02)
  if (fresh) return <IdReveal app={app} character={fresh} onContinue={() => (setFresh(null), void app.play(fresh.id))} />;
  if (lobby && characters.length) return <LobbyHost app={app} onClose={() => setLobby(false)} />;
  if (creating || characters.length === 0) return <CreateCharacter app={app} onCreated={setFresh} onBack={characters.length ? () => setCreating(false) : undefined} />;
  return <CharacterList app={app} characters={characters} onNew={() => setCreating(true)} onLobby={() => setLobby(true)} />;
}

function CharacterList({ app, characters, onNew, onLobby }: { app: App; characters: CharacterRecord[]; onNew: () => void; onLobby: () => void }) {
  const [reveal, setReveal] = useState<CharacterRecord | null>(null); // lần đầu có ID: hiện cho bé nhớ (ACC-02)
  const [byId, setById] = useState(false);
  const enter = (c: CharacterRecord) => (enterAppMode(), void app.enterVillage(c.id));
  if (reveal) return <IdReveal app={app} character={reveal} onContinue={() => (setReveal(null), enter(reveal))} />;
  if (byId) return <IdLogin app={app} onBack={() => setById(false)} onOk={(id) => { const c = characters.find((x) => x.id === id); setById(false); if (c) enter(c); }} />;
  const pick = (c: CharacterRecord) => {
    if (!idFlowOn()) return enter(c);
    enterAppMode();
    void app.accounts.ensure(c.id, c.name).then(() => app.accounts.wasShown(c.id)).then((seen) => (seen ? enter(c) : setReveal(c)));
  };
  return <CharacterPicker app={app} characters={characters} onNew={onNew} onLobby={onLobby} onPick={pick} onId={idFlowOn() ? () => setById(true) : undefined} />;
}

function JourneysOverlay({ app }: { app: App }) {
  useStore(app.store, (s) => s.rev);
  const c = app.character;
  const back = useCallback(() => app.backToVillageOr('title'), [app]);
  if (!c) return null;
  return <Journeys app={app} character={c} onBack={back} />;
}

/** US-UI-07: thẻ luật có tranh (cùng tranh với thẻ hướng dẫn) — mở lại thẻ lớn để xem/nghe. */
const HELP_PICS = ART_IDS.filter((id) => !!TUTORIALS[id]);

function HelpGallery({ app }: { app: App }) {
  const open = useStore(app.store, (s) => s.tutorial);
  const last = useRef<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  // Đóng thẻ lớn → trả focus về đúng thẻ vừa mở (bàn phím đi tiếp được, Esc vẫn về).
  useEffect(() => {
    if (open || !last.current) return;
    root.current?.querySelector<HTMLElement>(`[data-pic="${last.current}"]`)?.focus();
  }, [open]);
  return (
    <div class="help-gallery rm" ref={root} data-testid="help-gallery">
      {HELP_PICS.map((id) => (
        <button
          key={id}
          type="button"
          class="help-pic"
          data-nav
          data-pic={id}
          data-testid="help-pic"
          aria-label={TUTORIALS[id]!.title}
          onClick={() => {
            last.current = id;
            app.replayTutorial(id);
          }}
        >
          <span class="help-pic-art" aria-hidden="true">
            <TutorialArt id={id} touch={false} />
          </span>
          <span class="help-pic-title">{TUTORIALS[id]!.title}</span>
        </button>
      ))}
    </div>
  );
}

function HelpTabs({ pics, setPics }: { pics: boolean; setPics: (v: boolean) => void }) {
  return (
    <div class="row help-tabs" role="tablist">
      <button type="button" role="tab" class={`chip ${pics ? '' : 'selected'}`} aria-selected={!pics} data-nav data-testid="help-tab-rules" onClick={() => setPics(false)}>
        📜 Luật
      </button>
      <button type="button" role="tab" class={`chip ${pics ? 'selected' : ''}`} aria-selected={pics} data-nav data-testid="help-tab-pics" onClick={() => setPics(true)}>
        🖼️ Tranh
      </button>
    </div>
  );
}

function HelpScreen({ app }: { app: App }) {
  const back = useCallback(() => app.backToVillageOr('title'), [app]);
  const ref = useKeyboardNav(back);
  const phone = usePhoneLand();
  const [pics, setPics] = useState(false);
  if (phone)
    return (
      <div class="overlay center dim" ref={ref}>
        <div class="panel wide help-phone">
          <div class="help-bar">
            <h2>❓ Cẩm nang</h2>
            <HelpTabs pics={pics} setPics={setPics} />
            <button class="btn close-x inbar" data-nav data-autofocus data-testid="help-done" aria-label="Đóng" onClick={back}>
              ✖
            </button>
          </div>
          {pics ? <HelpGallery app={app} /> : <div class="help-tiles">
            <section>
              <h3>🕹 Điều khiển</h3>
              <p>Cần ảo bên trái để đi. Nút to để đánh. Nút nhỏ: kỹ năng, nói chuyện, bình máu, gợi ý.</p>
            </section>
            <section>
              <h3>⚔️ Chiến đấu</h3>
              <p>
                Vùng <b style={{ color: '#FF7A1A' }}>cam</b> trên đất là đòn sắp tới — bước ra khỏi vùng cam! Kỹ năng tốn mana 🔷.
              </p>
            </section>
            <section>
              <h3>🧭 Khám phá</h3>
              <p>🗝 mở cửa khóa. Trạm sạc (vòng xanh) hồi máu và lưu. Bị hạ thì về trạm gần nhất, đồ vẫn còn. Ban đêm: đứng gần đèn.</p>
            </section>
            <section>
              <h3>🎒 Đồ đạc</h3>
              <p>Đồ rơi tự vào balo. Cửa hàng đổi hàng mỗi lần mở — ghim 📌 món muốn mua. Lạc đường? Bấm nút gợi ý 💡.</p>
            </section>
          </div>}
        </div>
      </div>
    );
  return (
    <div class="overlay center dim" ref={ref}>
      <div class="panel wide">
        <div class="eyebrow">Kỹ sư Lan · Hướng dẫn</div>
        <h2>Cẩm nang Đội Thám Hiểm</h2>
        <HelpTabs pics={pics} setPics={setPics} />
        {pics ? <HelpGallery app={app} /> : <div class="settings-grid">
          <section>
            <h3>Điều khiển</h3>
            <Help />
            <h3>Chiến đấu</h3>
            <p class="muted">Vùng <b style={{ color: '#FF7A1A' }}>màu cam</b> trên đất là đòn sắp tới — chỉ cần bước ra khỏi vùng cam. Cầm khiên thì đòn trước mặt nhẹ hơn. Kỹ năng K tốn mana (thanh xanh) và cần hồi chiêu.</p>
          </section>
          <section>
            <h3>Khám phá</h3>
            <p class="muted">Chìa khóa hình lá mở cửa khóa. Trạm sạc (vòng xanh) hồi máu và lưu. Bị hạ thì được đưa về trạm gần nhất — đồ và vàng vẫn còn. Ban đêm tầm nhìn hẹp hơn, đứng gần đèn để thấy rõ.</p>
            <h3>Đồ đạc</h3>
            <p class="muted">Đồ rơi tự vào balo (Tab). Đồ hiếm luôn được giữ. Cửa hàng đổi hàng mỗi lần mở — ghim món muốn tích góp. Bấm G khi lạc để xem gợi ý.</p>
          </section>
        </div>}
        <button class="btn primary" data-nav data-testid="help-done" onClick={back}>
          Đã hiểu
        </button>
      </div>
    </div>
  );
}

function Journeys({ app, character, onBack }: { app: App; character: CharacterRecord; onBack: () => void }) {
  const ref = useKeyboardNav(onBack);
  const phone = usePhoneLand();
  const [jtab, setJtab] = useState<'go' | 'story'>('go');
  const [active, setActive] = useState(false);
  const [partyLobby, setPartyLobby] = useState(() => app.store.get().partyAutoOpen);
  const [fromMaze] = useState(() => app.store.get().partyAutoOpen);
  // BUG-041-10 / AC-PARTY-22-7: chip Chơi cùng xám khi chưa có phòng; chấm xanh khi App đang giữ phòng có bạn chờ (đọc lại mỗi 2 s).
  const [, tickParty] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tickParty((n) => n + 1), 2000);
    return () => clearInterval(t);
  }, []);
  const partyRoom = app['lobbySess']?.room;
  const partyLive = !!partyRoom && partyRoom.phase === 'lobby' && partyRoom.members.length > 1;
  useEffect(() => {
    if (app.store.get().partyAutoOpen) app.store.set({ partyAutoOpen: false }); // chỉ mở sảnh một lần (từ nút Chơi cùng ở bảng Tạm dừng)
  }, []);
  const [raceHub, setRaceHub] = useState(false);
  const diff = useStore(app.store, (s) => s.questDifficulty);
  const picked = useStore(app.store, (s) => s.journeyRegion);
  const regions = app.content.regions.filter((r) => r.levelRange && character.unlockedRegions.includes(r.id));
  const region = regions.find((r) => r.id === picked) ?? regions[regions.length - 1] ?? app.content.regionById.get('forest')!;
  const nextRegion = app.content.regions.find((r) => r.index === region.index + 1);
  const bossLevel = Math.max(1, (region.levelRange?.[1] ?? 10) - 2);
  // US-M4X-05: cấp vùng chỉ là gợi ý — không khóa nút vào mê cung.
  const hint = regionLevelHint(region, character.level);
  // Trận boss là mốc cốt truyện: phải xong các nhiệm vụ dẫn tới hang (nhân vật đã thanh tẩy rồi thì luôn vào lại được).
  const bossQuest = bossQuestFor(app.content, region.id);
  const bossBlock = bossQuest && !character.flags[`boss:${region.bossId}`] ? missingPrereqs(app.content, character, bossQuest)[0] : undefined;
  const vhLocked = diff === 'very_hard' && veryHardLocked(app.content, character.flags, region.id);
  useEffect(() => {
    void app.service.openCharacter(character.id).then(() => setActive(!!app.activeMaze(character.id)));
  }, [app, character.id]);
  // R19-1 (top 10 #7): thẻ màn có ảnh vùng + huy hiệu loại; chữ 1 dòng, nút chỉ ▶. aria-label giữ nghĩa đầy đủ (chữ hiển thị đã rút gọn).
  const thumb = (icon: string, locked = false) => (
    <span class="jcard-thumb" aria-hidden="true" style={{ backgroundImage: `url(${import.meta.env.BASE_URL}ui/regions/${region.id}.webp)` }}>
      {locked && <i class="jcard-lock"><Icon atlas="icons_ui" frame="lock" size={20} /></i>}
      <i class="jcard-type">{icon}</i>
    </span>
  );
  const jstyle = { '--region': region.gateColor } as Record<string, string>;
  const resumeCard = active && (
      <button class="card-btn jcard" style={jstyle} data-nav data-autofocus data-testid="journey-resume" aria-label="Tiếp tục mê cung đang dở" title="Vào lại ở điểm an toàn gần nhất · cửa, rương, quái đã hạ được giữ nguyên" onClick={() => void app.resumeMaze(character.id)}>
        {thumb('⏯')}
        <span class="grow">
          <b>Tiếp tục</b>
          <small><Icon atlas="icons_ui" frame="save" size={18} /> Chỗ an toàn</small>
        </span>
        <span class="go" aria-hidden="true">▶</span>
      </button>
    );
  if (partyLobby) return <LobbyHost app={app} region={region.id} onClose={() => setPartyLobby(false)} onBackToMaze={fromMaze && active ? () => void app.resumeMaze(character.id) : undefined} />;
  if (raceHub) return <RaceHub app={app} regionId={region.id} onClose={() => setRaceHub(false)} />;
  return (
    <div class="overlay center" ref={ref}>
      <div class={`panel journeys${phone ? ' journeys-phone' : ''}`}>
        {!phone && <CloseX onClose={onBack} label="Quay lại" testid="journeys-close" />}
        {phone ? (
          <div class="journeys-bar">
            <h2 class="journeys-title" aria-label={`Hành trình của ${character.name}`} title={character.name}>🧭</h2>
            <div class="journeys-tabs" role="tablist">
              <button role="tab" aria-selected={jtab === 'go'} class={`chip ${jtab === 'go' ? 'selected' : ''}`} data-nav data-testid="journeys-tab-go" onClick={() => setJtab('go')}>
                <Icon atlas="icons_ui" frame="map" size={22} /> Mê cung
              </button>
              <button role="tab" aria-selected={jtab === 'story'} class={`chip ${jtab === 'story' ? 'selected' : ''}`} data-nav data-testid="journeys-tab-story" onClick={() => setJtab('story')}>
                <Icon atlas="icons_ui" frame="story" size={22} /> Cốt truyện
              </button>
            </div>
            <button class="btn" data-nav data-testid="open-base" aria-label="Căn cứ, Balo, Cửa hàng, Xưởng" onClick={() => void app.openBase(character.id)}>
              <Icon atlas="icons_ui" frame="base" size={22} /> Căn cứ
            </button>
            <button class="btn close-x inbar" data-nav data-testid="journeys-close" aria-label="Quay lại" onClick={onBack}>
              <span aria-hidden="true">✖</span>
            </button>
          </div>
        ) : (
          <>
            <div class="eyebrow">{character.name} · Cấp {character.level}</div>
            <h2>Chọn hành trình</h2>
          </>
        )}
        {!phone && resumeCard}
        <div class="row">
          <small class="muted">{phone ? '🎯' : 'Độ khó nhiệm vụ phụ:'}</small>
          {app.content.quests.difficulties.map((d) => {
            const mul = d.rewardMul > 1 ? ` · thưởng ×${String(d.rewardMul).replace('.', ',')}` : '';
            const skulls = d.id === 'hard' ? '💀💀' : d.id === 'very_hard' ? '💀💀💀' : '💀';
            return (
              <button key={d.id} class={`chip diff-chip ${diff === d.id ? 'selected' : ''}`} data-nav data-testid={`journey-diff-${d.id === 'medium' ? 'normal' : d.id}`} aria-pressed={diff === d.id} aria-label={`${d.name}${mul}`} title={`${d.name}${mul}`} onClick={() => app.store.set({ questDifficulty: d.id })}>
                <span class="sk" aria-hidden="true">{skulls}</span>
              </button>
            );
          })}
          <span class="grow" />
          <button class="chip race-chip" data-nav data-testid="journey-race" aria-label={`Đường đua và Nhanh · ${region.name}`} title="🏁 Đường đua · ⏱ Nhanh 3 phút" onClick={() => setRaceHub(true)}>
            🏁{phone ? '' : ' Đua'}
          </button>
          <button class={`chip party-chip ${partyLive ? 'live' : 'idle'}`} data-nav data-testid="journey-party" data-live={partyLive ? '1' : '0'} aria-label={`Chơi cùng bạn · ${region.name}${partyLive ? ' · có bạn đang chờ' : ''}`} title="Chơi cùng bạn" onClick={() => setPartyLobby(true)}>
            <CoopIcon size={28} />{phone ? '' : ' Chơi cùng bạn'}
            {partyLive && <i class="party-dot" aria-hidden="true" />}
          </button>
        </div>
        {regions.length > 1 && (
          <div class="row" role="tablist">
            {regions.map((r) => (
              <button
                key={r.id}
                class={`chip ${region.id === r.id ? 'selected' : ''}`}
                style={{ borderColor: r.gateColor }}
                data-nav
                data-testid={`journey-region-${r.id}`}
                onClick={() => app.store.set({ journeyRegion: r.id })}
              >
                {r.name} <small>⭐ {r.levelRange![0]}–{r.levelRange![1]}</small>
              </button>
            ))}
          </div>
        )}
        <div class="journey-story" hidden={phone && jtab !== 'story'}>
          <StoryPanel app={app} character={character} regionId={region.id} />
        </div>
        <div class="journey-go" hidden={phone && jtab !== 'go'}>
        {phone && resumeCard}
        <button class="card-btn jcard" style={jstyle} data-nav data-testid="journey-maze" aria-label={`Mê cung mới · ${region.name}${hint ? ` · gợi ý cấp ${hint.range}${hint.below ? ' · hơi khó, vẫn vào được' : ''}` : ''}`} title={`${region.name} · Bố cục ngẫu nhiên · 1–2 nhiệm vụ phụ${region.blurb ? ` · ${region.blurb}` : ''}`} onClick={() => void app.play(character.id, app.newMazeId(region.id))}>
          {thumb('🌀')}
          <span class="grow">
            <b>Mê cung mới</b>
            <small>
              {hint && (
                <span class={`level-hint${hint.below ? ' below' : ''}`} data-testid="journey-level-hint">
                  ⭐ {hint.range}
                  {hint.below ? ' · hơi khó' : ''}
                </span>
              )}
            </small>
          </span>
          <span class="go" aria-hidden="true">▶</span>
        </button>
        {region.id === 'forest' && (
          <button class="card-btn jcard" style={jstyle} data-nav data-testid="journey-tutorial" aria-label="Lối Vào · màn làm quen" title="Màn làm sẵn — hợp để làm quen" onClick={() => void app.play(character.id, 'forest_01')}>
            {thumb('🚪')}
            <span class="grow">
              <b>Lối Vào</b>
              <small>🎓 Làm quen</small>
            </span>
            <span class="go" aria-hidden="true">▶</span>
          </button>
        )}
        {region.bossId && (() => {
          const bossDone = !!character.flags[`boss:${region.bossId}`];
          const longState = bossBlock
            ? `Hoàn thành "${bossBlock.title}" trước để tới hang`
            : character.level >= bossLevel
            ? bossDone
              ? 'Đã thanh tẩy — đánh lại để săn đồ boss'
              : nextRegion
                ? `Thanh tẩy ${region.bossName} để mở ${nextRegion.name}`
                : `Thanh tẩy ${region.bossName} để thắp sáng Đèn Trụ cuối cùng`
            : `Khuyên cấp ${bossLevel} trở lên (bạn đang cấp ${character.level})`;
          const shortState = bossBlock ? `🔒 ${bossBlock.title}` : character.level >= bossLevel ? (bossDone ? '✓ Săn đồ' : nextRegion ? `Mở ${nextRegion.name}` : '💡 Đèn Trụ cuối') : `⭐ ${bossLevel}+`;
          return (
            <button class={`card-btn jcard${vhLocked ? ' vh-locked' : ''}${bossBlock ? ' jlocked' : ''}`} style={jstyle} data-nav data-testid="journey-boss" disabled={!!bossBlock} aria-label={`Boss ${region.bossName} · ${longState}`} title={`${region.lairName} · ${longState}`} onClick={() => void app.play(character.id, bossRunId(app.content, character.flags, region.id, diff))}>
              {thumb('👑', !!bossBlock)}
              <span class="grow">
                <b>
                  {region.bossName}
                  {bossDone ? ' ✓' : ''}
                </b>
                <small>{shortState}</small>
                {vhLocked && (
                  <small class="vh-lock" data-testid="journey-boss-vh-locked" title="Rất khó mở sau khi thanh tẩy Rồng — trận này chơi bản Khó">
                    🔒 💀💀💀
                  </small>
                )}
              </span>
              <span class="go" aria-hidden="true">▶</span>
            </button>
          );
        })()}
        </div>
        {!phone && (
          <>
            <button class="btn" data-nav data-testid="open-base" onClick={() => void app.openBase(character.id)}>
              Căn cứ · Balo · Cửa hàng · Xưởng
            </button>
            <button class="btn ghost" data-nav onClick={onBack}>
              Quay lại
            </button>
          </>
        )}
      </div>
    </div>
  );
}


/** Nhiệm vụ cốt truyện của vùng: chính ★ (một nhiệm vụ kế tiếp) + phụ (đủ tiền đề). Thưởng cố định, nhận một lần. */
/** Thư viện cảnh (quà EP01, bible 12.2): xem lại thoại của các nhiệm vụ đã xong. */
function SceneLibrary({ app, character }: { app: App; character: CharacterRecord }) {
  if (!character.flags['library:scenes']) return null;
  const done = app.content.story.quests.filter((q) => app.content.story.dialogues[q.id] && storyDone(app.content, character, q));
  return (
    <details class="scene-library" data-testid="scene-library">
      <summary>Thư viện cảnh · {done.length} cảnh</summary>
      {done.map((q) => (
        <button key={q.id} class="chip" data-nav onClick={() => app.replayScene(q.id)}>
          {q.episode} · {q.title}
        </button>
      ))}
    </details>
  );
}

function StoryPanel({ app, character, regionId }: { app: App; character: CharacterRecord; regionId: string }) {
  const open = openStory(app.content, character, regionId);
  const main = open.filter((o) => o.quest.kind === 'main').slice(0, 1);
  const side = open.filter((o) => o.quest.kind === 'side');
  const list = [...main, ...side];
  const mainDone = app.content.story.quests.filter((q) => q.kind === 'main' && storyDone(app.content, character, q)).length;
  const compass = app.content.regions.filter((r) => r.bossId && character.flags[`boss:${r.bossId}`]).length; // mỗi boss thanh tẩy = một Đèn Trụ = một ô la bàn
  const doneCount = app.content.story.quests.filter((q) => q.region === regionId && storyDone(app.content, character, q)).length;
  const total = app.content.story.quests.filter((q) => q.region === regionId).length;
  if (list.length === 0)
    return (
      <>
        <small class="muted" data-testid="story-empty">
          Nhiệm vụ cốt truyện vùng này: {doneCount}/{total} xong.
        </small>
        <SceneLibrary app={app} character={character} />
      </>
    );
  return (
    <div class="story-panel" data-testid="story-panel">
      <SceneLibrary app={app} character={character} />
      <div class="eyebrow">
        Nhiệm vụ cốt truyện · vùng {doneCount}/{total} · chiến dịch chính {mainDone}/40
        {(character.flags['item:compass'] || compass > 0) && (
          <span data-testid="compass" title="La Bàn Năm Nhịp: mỗi Đèn Trụ khôi phục thắp sáng một ô">
            {' '}
            · La bàn {'●'.repeat(compass)}
            {'○'.repeat(5 - compass)}
          </span>
        )}
      </div>
      {list.map(({ quest: q, status }) => (
        <button
          key={q.id}
          class="card-btn"
          data-nav
          data-testid={`story-start-${q.id}`}
          disabled={status !== 'available'}
          onClick={() => app.startStory(character.id, q.id)}
        >
          <span class="grow">
            <b>
              {q.kind === 'main' ? '★ ' : '◆ '}
              {q.title}
            </b>
            <small>
              {status === 'need_level' ? `Cần cấp ${q.minLevel} (bạn cấp ${character.level}) · ` : ''}
              {q.guide ?? q.steps.slice(0, 2).join(' · ')} · +{q.exp.toLocaleString('vi-VN')} EXP · +{q.gold.toLocaleString('vi-VN')} vàng
            </small>
          </span>
          <span class="go">{status === 'available' ? 'Nhận ▶' : <Icon atlas="icons_ui" frame="lock" size={20} />}</span>
        </button>
      ))}
    </div>
  );
}


const fmtPlay = (ms: number) => {
  const m = Math.floor(ms / 60_000);
  if (m < 1) return 'mới bắt đầu';
  const h = Math.floor(m / 60);
  return h ? `${h} giờ ${m % 60} phút` : `${m} phút`;
};

const fmtAgo = (at: number) => {
  const d = new Date(at);
  const now = new Date();
  const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  const days = Math.floor((new Date(now.toDateString()).getTime() - new Date(d.toDateString()).getTime()) / 86_400_000);
  if (days <= 0) return `hôm nay ${hm}`;
  if (days === 1) return `hôm qua ${hm}`;
  if (days < 7) return `${days} ngày trước`;
  return d.toLocaleDateString('vi-VN');
};

/** Màn chọn người chơi: mỗi người một thẻ (tên, nghề, cấp, tiến độ, trang bị, giờ chơi, điểm lưu). Không mật khẩu. */
function CharacterPicker({
  app,
  characters,
  onNew,
  onLobby,
  onPick,
  onId,
}: {
  app: App;
  characters: CharacterRecord[];
  onNew: () => void;
  onLobby: () => void;
  onPick: (c: CharacterRecord) => void;
  onId?: () => void;
}) {
  const ref = useKeyboardNav();
  const accounts = useStore(app.store, (s) => s.accounts);
  const [removing, setRemoving] = useState<CharacterRecord | null>(null);
  const phone = usePhoneLand();
  if (removing) return <DeleteAccount app={app} character={removing} onDone={() => setRemoving(null)} />;
  return (
    <div class="overlay center" ref={ref}>
      <div class={`panel wide accounts-panel${phone ? ' accounts-phone' : ''}`}>
        <div class="eyebrow">Đội Thám Hiểm Ánh Sáng</div>
        <h1>Mê Cung Ánh Sáng</h1>
        <h3 class="accounts-title">Ai đang chơi? · {characters.length} người chơi</h3>
        <div class="accounts">
          {characters.map((c) => {
            const a = accounts[c.id];
            const cls = app.content.classes.get(c.classId);
            return (
              <div key={c.id} class="account" style={{ '--class-color': cls?.color ?? '#2de2ff' }}>
                <button class="card-btn account-main" data-nav data-testid="continue" onClick={() => onPick(c)}>
                  <span class={`portrait ${c.classId}`} data-testid="account-portrait">
                    <Icon atlas="icons_portraits" frame={`${c.classId}_${c.gender}`} size={60} title={`${cls?.name ?? ''} ${c.gender === 'female' ? 'nữ' : 'nam'}`} />
                    <span class="portrait-level">{c.level}</span>
                  </span>
                  <span class="grow">
                    <b class="account-name">{c.name}</b>
                    {titleOf(c) && <span class="account-title"> « {titleOf(c)} »</span>}
                    <small>
                      {cls?.name} {c.gender === 'female' ? 'nữ' : 'nam'} · Cấp {c.level} · {c.gold.toLocaleString('vi-VN')} vàng
                    </small>
                    {a && (
                      <span class="exp-bar" title={`EXP ${Math.round(a.expPct * 100)}% tới cấp sau`}>
                        <span style={{ width: `${Math.round(a.expPct * 100)}%` }} />
                      </span>
                    )}
                  </span>
                  {(c.fireflies ?? 0) > 0 && <FireflyTotal n={c.fireflies ?? 0} testid="account-fireflies" />}
                  <span class="go">Chơi tiếp ▶</span>
                </button>
                {a && (
                  <div class="account-info" data-testid="account-info">
                    <span title="Nhiệm vụ chính đã xong">★ Chính {a.mainDone}/{a.mainTotal}</span>
                    <span title="Nhiệm vụ phụ cốt truyện đã xong">◆ Phụ {a.sideDone}</span>
                    <span title="Boss đã thanh tẩy (Đèn Trụ)">
                      Đèn Trụ {'●'.repeat(a.bosses)}
                      {'○'.repeat(Math.max(0, a.bossTotal - a.bosses))}
                    </span>
                    <span class="ai-x" title="Vùng xa nhất đã mở">⛰ {a.frontier}</span>
                    <span class="ai-x" title="Trang bị đang mặc">
                      🛡 {a.equipped}/{a.slots} ô
                      {a.bestRarity && (
                        <>
                          {' · '}
                          <b style={{ color: a.bestRarity.color }}>{a.bestRarity.name}</b>
                        </>
                      )}
                    </span>
                    {c.petId && <span class="ai-x">🐾 {app.content.petById.get(c.petId)?.name ?? c.petId}</span>}
                    <span title="Tổng thời gian chơi">⏱ {fmtPlay(a.playMs)}</span>
                    <span class="ai-x" title="Lần chơi gần nhất">🕘 {fmtAgo(a.lastPlayedAt)}</span>
                    <span class="save-point" data-testid="save-point" title="Điểm lưu: chơi tiếp sẽ bắt đầu từ đây">
                      <Icon atlas="icons_ui" frame="save" size={18} /> {a.savePoint.kind === 'maze' ? `Mê cung dở: ${a.savePoint.place}${phone ? '' : ' (vào lại ở trạm sạc gần nhất)'}` : `Ở ${a.savePoint.place}`}
                    </span>
                    {c.flags['cheated'] && <span class="muted">· đã dùng cheat</span>}
                  </div>
                )}
                <button class="btn ghost small account-del" data-nav data-testid="account-delete" title={`Xóa người chơi ${c.name}`} onClick={() => setRemoving(c)}>
                  Xóa
                </button>
              </div>
            );
          })}
        </div>
        <button class="btn primary" data-nav data-testid="new-player" onClick={onNew}>
          + Người chơi mới
        </button>
        <div class="row accounts-foot">
          <button class={`btn ${hasSavedSeat() ? 'primary' : 'ghost'}`} data-nav data-testid="open-lobby" aria-label="Chơi cùng bạn" onClick={onLobby}>
            {hasSavedSeat() ? <>↩ <CoopIcon size={28} /> Về đội</> : <><CoopIcon size={28} /> Chơi cùng</>}
          </button>
          {onId && (
            <button class="btn ghost" data-nav data-testid="login-by-id" aria-label="Vào bằng ID" onClick={onId}>
              🆔
            </button>
          )}
          <button class="btn ghost grow" data-nav onClick={() => app.openSettings()}>
            <Icon atlas="icons_ui" frame="settings" size={24} /> Cài đặt
          </button>
          <InstallButton />
        </div>
        <p class="small muted">
          Mỗi người chơi có tiến độ riêng: nhiệm vụ, cấp, trang bị, vàng, mê cung đang dở và hướng dẫn đã xem. Mọi thứ tự lưu trên máy này.{' '}
          <span class="app-version">Phiên bản {APP_VERSION}</span>
        </p>
      </div>
    </div>
  );
}

/** Xác nhận xóa người chơi: gõ lại đúng tên (tránh bé bấm nhầm). Có sao lưu tự động trước khi xóa. */
function DeleteAccount({ app, character, onDone }: { app: App; character: CharacterRecord; onDone: () => void }) {
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const ref = useKeyboardNav(onDone);
  const ok = nameKey(typed) === nameKey(character.name);
  return (
    <div class="overlay center" ref={ref}>
      <div class="panel">
        <div class="eyebrow">Xóa người chơi</div>
        <h2>Xóa "{character.name}"?</h2>
        <p class="muted">Toàn bộ tiến độ của {character.name} (cấp {character.level}, nhiệm vụ, trang bị, vàng) sẽ bị xóa khỏi máy này. Gõ lại tên để xác nhận.</p>
        <input
          class="name"
          data-nav
          data-autofocus
          data-testid="delete-confirm-name"
          value={typed}
          placeholder={character.name}
          onInput={(e) => setTyped((e.target as HTMLInputElement).value)}
          onKeyDown={(e) => e.stopPropagation()}
        />
        <div class="row end">
          <button class="btn ghost" data-nav onClick={onDone}>
            Không xóa
          </button>
          <button
            class="btn danger"
            data-nav
            data-testid="delete-confirm"
            disabled={!ok || busy}
            onClick={async () => {
              setBusy(true);
              await app.deleteAccount(character.id);
              onDone();
            }}
          >
            Xóa vĩnh viễn
          </button>
        </div>
      </div>
    </div>
  );
}

/** Tên/giới tính gợi ý theo bộ ba anh em trong kịch bản (Story/05_Quy_tac…): Sữa — Hộ vệ nam, Bơ — Xạ thủ nam, Kem — Pháp sư nữ.
 *  Chỉ là gợi ý — người chơi tự nhập tên của mình. */
const HERO_PRESET: Record<string, { name: string; gender: Gender }> = {
  guardian: { name: 'Sữa', gender: 'male' },
  ranger: { name: 'Bơ', gender: 'male' },
  mage: { name: 'Kem', gender: 'female' },
};

/** Đăng ký người chơi mới: chỉ cần tên (không mật khẩu), kiểm trùng ngay khi gõ. Nghề & giới tính có mặc định. */
function CreateCharacter({ app, onBack, onCreated }: { app: App; onBack?: () => void; onCreated?: (c: CharacterRecord) => void }) {
  const [classId, setClassId] = useState<ClassId>('guardian');
  const [gender, setGender] = useState<Gender>('male');
  const [name, setName] = useState('');
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const back = useCallback(() => onBack?.(), [onBack]);
  const ref = useKeyboardNav(onBack ? back : undefined);
  const [byId, setById] = useState(false);
  const problem = app.nameProblem(name);
  const create = async () => {
    enterAppMode(); // ngay trong sự kiện chạm/phím: toàn màn hình + khóa ngang (trình duyệt trên máy cảm ứng)
    setBusy(true);
    try {
      const c = await app.createCharacter({ name, classId, gender });
      if (idFlowOn()) return onCreated?.(c); // Title hiện ID (CreateCharacter bị gỡ khi danh sách có người đầu tiên)
      await app.play(c.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };
  const start = async () => {
    setTouched(true);
    if (busy || problem) return;
    await create();
  };
  if (byId) return <IdLogin app={app} onBack={() => setById(false)} onOk={(id) => { const c = app.store.get().characters.find((x) => x.id === id); setById(false); if (c) (enterAppMode(), void app.enterVillage(c.id)); }} />;
  const msg = error || (name.trim() ? problem : touched ? problem : null);
  return (
    <div class="overlay center" ref={ref}>
      <div class="panel wide register-panel">
        <div class="eyebrow">Người chơi mới</div>
        <h2>Bạn là ai trong Đội Thám Hiểm?</h2>
        <label class="register">
          <span>Tên người chơi</span>
          <input
            class="name"
            data-nav
            data-autofocus
            data-testid="register-name"
            maxLength={24}
            placeholder={`Ví dụ: ${HERO_PRESET[classId]?.name ?? 'Sữa'}`}
            value={name}
            onInput={(e) => {
              setName((e.target as HTMLInputElement).value);
              setError('');
            }}
            onKeyDown={(e) => e.key === 'Enter' && void start()}
          />
          <small class={msg ? 'warn' : name.trim() ? 'ok' : 'muted'} data-testid="register-msg">
            {msg ?? (name.trim() ? '✓ Tên dùng được' : '')}
          </small>
        </label>
        <div class="classes">
          {[...app.content.classes.values()].map((c) => {
            const info = CLASS_INFO[c.id];
            return (
              <button
                key={c.id}
                class={`class-card ${classId === c.id ? 'selected' : ''}`}
                style={{ '--class-color': c.color }}
                data-nav
                aria-label={`${c.name}: ${info.blurb}`}
                title={info.blurb}
                disabled={!info.ready}
                onClick={() => {
                  setClassId(c.id);
                  const p = HERO_PRESET[c.id];
                  if (p) setGender(p.gender);
                }}
              >
                <AtlasSprite group={`${c.id}_${(HERO_PRESET[c.id]?.gender ?? gender) === 'female' ? 'f' : 'm'}`} names={['idle_down']} size={56} loop={false} />
                <span class="class-name">{c.name}</span>
                {!info.ready && <span class="soon">Sắp có</span>}
              </button>
            );
          })}
        </div>
        <div class="register-foot">
        <div class="row">
          {(['male', 'female'] as const).map((g) => (
            <button key={g} class={`chip ${gender === g ? 'selected' : ''}`} data-nav onClick={() => setGender(g)}>
              {g === 'male' ? 'Nam' : 'Nữ'}
            </button>
          ))}
        </div>
        <div class="row end actions-sticky">
          <InstallButton />
          {idFlowOn() && (
            <button class="btn ghost" data-nav data-testid="login-by-id" aria-label="Vào bằng ID" onClick={() => setById(true)}>
              🆔
            </button>
          )}
          {onBack && (
            <button class="btn ghost" data-nav onClick={onBack}>
              Quay lại
            </button>
          )}
          <button class="btn primary" data-nav data-testid="start" disabled={busy || !!problem} onClick={() => void start()}>
            Bắt đầu phiêu lưu ▶
          </button>
        </div>
        </div>
        <Help />
      </div>
    </div>
  );
}

function Help() {
  return (
    <div class="help">
      <span><kbd>W A S D</kbd> / <kbd>←↑↓→</kbd> di chuyển</span>
      <span><kbd>J</kbd> đánh</span>
      <span><kbd>K</kbd> kỹ năng</span>
      <span><kbd>E</kbd> tương tác</span>
      <span><kbd>H</kbd> bình máu</span>
      <span><kbd>G</kbd> gợi ý</span>
      <span><kbd>Tab</kbd> balo</span>
      <span><kbd>Esc</kbd> tạm dừng</span>
    </div>
  );
}

function Pause({ app }: { app: App }) {
  const resume = useCallback(() => app.resume(), [app]);
  const parentOpen = useStore(app.store, (s) => s.parentOpen);
  const rest = useStore(app.store, (s) => s.restNudge);
  const levelId = useStore(app.store, (s) => s.levelId) ?? '';
  const ref = useKeyboardNav(parentOpen ? undefined : resume);
  // Chơi cùng mọi lúc (DES-BAG-01 §3.2): ẩn khi đã ở ván chơi chung / đua / chạy nhanh; mờ khi đánh boss (boss không lưu giữa trận).
  const canParty = !app.party && !isShortRun(levelId);
  const inBoss = levelId.startsWith('boss:');
  const curRegion = playingRegion(app.content, levelId);
  return (
    <div class="overlay center dim" ref={ref}>
      <div class="panel pause-panel">
        <CloseX onClose={resume} label="Chơi tiếp" />
        <div class="eyebrow">Tạm dừng · {app.character?.name}{curRegion ? <span data-testid="pause-map"> · {mapBadge(curRegion)}</span> : null}</div>
        <h2>Nghỉ một chút nhé!</h2>
        <p class="muted">Đồng hồ trong mê cung đã dừng. Vàng và đồ bạn nhận đều đã được lưu.</p>
        <div class={`pause-main${canParty ? ' two' : ''}`}>
        <button class="btn primary" data-nav data-testid="resume" onClick={resume}>
          Chơi tiếp
        </button>
        {canParty && (
          <button class="btn coop-btn" data-nav data-testid="pause-party" aria-label="Chơi cùng bạn" disabled={inBoss} onClick={() => void app.openPartyFromMaze()}>
            <CoopIcon size={40} /> <span>Chơi cùng</span>
          </button>
        )}
        </div>
        <div class="btn-grid">
        <button class="btn ghost" data-nav onClick={() => app.openSettings()}>
          <Icon atlas="icons_ui" frame="settings" size={24} /> Cài đặt
        </button>
        <button class="btn ghost" data-nav data-testid="switch-player" onClick={() => void app.switchPlayer()}>
          Đổi người chơi (đã lưu tiến độ)
        </button>
        <InstallButton />
        </div>
        <div class="pause-extra">
          <ReloadButton app={app} testId="reload-pause" />
          {levelId !== 'village' && (
            <button class={`btn ${rest ? 'primary pause-rest' : 'ghost'}`} data-nav data-testid={rest ? 'pause-rest-village' : 'pause-home'} aria-label="Về căn cứ" onClick={() => void app.restGoVillage()}>
              {rest ? '😴 🏡' : '🏠'}
            </button>
          )}
          <button class="btn ghost pause-lock" data-nav data-testid="parent-lock" aria-label="Góc phụ huynh" onClick={() => app.openParent()}>
            <Icon atlas="icons_ui" frame="lock" size={24} />
          </button>
        </div>
        <CoachTools app={app} />
        <Help />
        <small class="muted app-version" data-testid="pause-version">Phiên bản {APP_VERSION}</small>
      </div>
    </div>
  );
}

function TutorialCard({ app }: { app: App }) {
  const id = useStore(app.store, (s) => s.tutorial);
  if (!id || !TUTORIALS[id]) return null;
  // key: mỗi thẻ mount lại → tự focus nút "Đã hiểu" (bàn phím dùng được ngay).
  return <TutorialCardBody key={id} app={app} id={id} />;
}

function TutorialCardBody({ app, id }: { app: App; id: string }) {
  const close = useCallback(() => app.dismissTutorial(), [app]);
  const ref = useKeyboardNav(close);
  const [reading, setReading] = useState(false);
  const setting = useStore(app.store, (st) => st.settings.touchControls);
  const touch = touchActive(setting);
  const rm = useStore(app.store, (st) => st.settings.reduceMotion);
  const base = TUTORIALS[id]!;
  // Máy cảm ứng: đổi lời hướng dẫn phím thành thao tác chạm.
  const t = touch && id === 'move' ? { ...base, body: 'Đặt ngón tay ở nửa trái màn hình rồi kéo để đi. Chạm nút J để đánh; nút E để mở rương, cửa và nói chuyện.', keys: undefined } : base;
  const short = !touch && id === 'move' ? 'Bấm W A S D để đi, J để đánh.' : t.short;
  const spoken = `${t.title}. ${short}`;
  useAutoRead(app, spoken);
  const art = <TutorialArt id={id} touch={touch} />;
  const hasArt = ART_IDS.includes(id);
  return (
    <div class="overlay center tutorial-veil" ref={ref}>
      <div class={`panel tutorial pic${rm ? ' rm' : ''}${hasArt ? '' : ' nopic'}${reading ? ' reading' : ''}`} role="dialog" aria-label={t.title} data-testid="tutorial-card">
        <CloseX onClose={close} testid="tutorial-close" />
        {hasArt && !reading && <div class="tut-art" data-testid="tutorial-art">{art}</div>}
        <div class="tut-side">
          <h2>{t.title}</h2>
          <p class="tut-short">{reading || !hasArt ? t.body : short}</p>
          {!touch && t.keys && !reading && (
            <div class="row">
              {t.keys.map((k) => (
                <kbd key={k}>{k}</kbd>
              ))}
            </div>
          )}
          <div class="tut-actions">
            <SpeakButton text={reading ? `${t.title}. ${t.body}` : spoken} testid="tutorial-speak" />
            {hasArt && (
              <button type="button" class="tut-read" data-nav data-testid="tutorial-read" aria-pressed={reading} onClick={() => setReading((v) => !v)}>
                <span aria-hidden="true">{reading ? '🖼️' : '📖'}</span> {reading ? 'Xem hình' : 'Đọc'}
              </button>
            )}
            <button class="btn primary tut-ok" data-nav data-autofocus data-testid="tutorial-ok" onClick={close}>
              <span class="tut-tick" aria-hidden="true">✅</span> Đã hiểu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


/** Hội thoại cốt truyện: NPC nói từng câu; Enter/Space/nhấn nút để sang câu kế. */
function StoryDialog({ app }: { app: App }) {
  const d = useStore(app.store, (s) => s.dialogue);
  if (!d) return null;
  return <StoryDialogBody key={d.title + d.lines.length} app={app} d={d} />;
}

function StoryDialogBody({ app, d }: { app: App; d: NonNullable<ReturnType<typeof app.store.get>['dialogue']> }) {
  const [i, setI] = useState(0);
  const last = i >= d.lines.length - 1;
  const next = useCallback(() => (last ? app.closeDialogue() : setI((n) => n + 1)), [app, last]);
  const ref = useKeyboardNav(d.choices?.length ? undefined : () => app.closeDialogue());
  const line = d.lines[i]!;
  const speaker = app.content.speakerRename.get(line.who) ?? line.who;
  useAutoRead(app, `${speaker}. ${line.text}`); // đọc to nguyên văn: tên người nói + câu thoại
  return (
    <div class="overlay center tutorial-veil" ref={ref}>
      <div
        class="panel tutorial story-dialog"
        role="dialog"
        aria-label={d.title}
        data-testid="story-dialog"
        onClick={(e) => {
          // Chạm vào khung hội thoại (không phải nút) = sang câu kế; có lựa chọn thì chỉ chọn bằng nút.
          if (!(e.target as HTMLElement).closest('button') && !(last && d.choices?.length)) next();
        }}
      >
        <CloseX onClose={() => app.closeDialogue()} label="Để sau" />
        <div class="eyebrow">{d.title}</div>
        <h2 class="dlg-who">
          {speaker}
          <SpeakButton text={`${speaker}. ${line.text}`} testid="dialogue-speak" />
        </h2>
        <p>{line.text}</p>
        <small class="muted">
          {i + 1}/{d.lines.length}
        </small>
        {last && d.choices?.length ? (
          <div class="choices">
            {d.choices.map((c, k) => (
              <button
                key={c.value}
                class={`btn primary${c.icon || c.glyph ? ' choice-card' : ''}`}
                data-nav
                data-autofocus={k === 0 ? true : undefined}
                data-testid={`story-choice-${c.value}`}
                aria-label={c.label}
                onClick={() => app.chooseDialogue(c.value)}
              >
                {c.icon || c.glyph ? (
                  <>
                    <span class="choice-art" aria-hidden="true">
                      {c.icon ? <Icon atlas="icons_items" frame={c.icon} size={44} /> : <span class="choice-glyph">{c.glyph}</span>}
                      {c.badge && <b class="choice-badge">{c.badge}</b>}
                    </span>
                    <small class="choice-label">{c.label}</small>
                  </>
                ) : (
                  c.label
                )}
              </button>
            ))}
          </div>
        ) : (
          <button class="btn primary" data-nav data-autofocus data-testid="story-next" onClick={next}>
            {last ? (d.doneLabel ?? 'Xong') : 'Tiếp ▶'}
          </button>
        )}
      </div>
    </div>
  );
}

/** Máy cảm ứng đang để dọc → nhắc xoay ngang (game chỉ chơi ngang). */
function RotateHint({ app }: { app: App }) {
  const setting = useStore(app.store, (s) => s.settings.touchControls);
  const [, force] = useState(0);
  useEffect(() => {
    const mq = window.matchMedia('(orientation: portrait)');
    const f = () => force((n) => n + 1);
    mq.addEventListener('change', f);
    window.addEventListener('resize', f);
    const off = onTouchDetected(f);
    return () => {
      mq.removeEventListener('change', f);
      window.removeEventListener('resize', f);
      off();
    };
  }, []);
  const advice = touchActive(setting) ? windowAdvice() : null;
  if (!advice) return null;
  if (advice === 'narrow')
    return (
      <div class="rotate-hint narrow" role="alert" data-testid="narrow-hint">
        <div class="win">
          <i />
        </div>
        <b>Mở rộng cửa sổ nhé!</b>
        <span class="muted">Cửa sổ đang hẹp quá. Kéo thanh giữa hai ứng dụng để game rộng hơn, hoặc mở game toàn màn hình.</span>
      </div>
    );
  return (
    <div class="rotate-hint" role="alert" data-testid="rotate-hint">
      <div class="phone" />
      <b>Xoay ngang màn hình nhé!</b>
      <span class="muted">Mê Cung Ánh Sáng chơi đẹp nhất khi máy nằm ngang.</span>
    </div>
  );
}

/** Cỡ chữ giao diện theo cài đặt (biến CSS --scale). */
function TextScale({ app }: { app: App }) {
  const scale = useStore(app.store, (s) => s.settings.textScale);
  useEffect(() => document.documentElement.style.setProperty('--scale', String(scale)), [scale]);
  return null;
}

function Toasts({ app }: { app: App }) {
  const toasts = useStore(app.store, (s) => s.toasts);
  return (
    <div class="toasts" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} class={`toast ${t.tone}${t.item ? ' with-item' : ''}`} data-testid={t.item ? 'toast-autoequip' : undefined}>
          {t.text}
          {t.item && <Icon atlas="icons_items" frame={itemIconFrame(app.content, t.item as Pick<ItemRecord, 'templateId' | 'slot'>)} size={28} />}
        </div>
      ))}
    </div>
  );
}

/** Icon giáp vỡ (khiên có vết nứt) — không chỉ dựa vào màu đỏ (US-M4X-27). */
function BrokenArmorIcon() {
  return (
    <svg class="set-warn-icon" viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
      <path d="M16 3 L27 7 V15 C27 22 22 27 16 29 C10 27 5 22 5 15 V7 Z" fill="#3a0d06" stroke="#FFD23F" stroke-width="2.5" stroke-linejoin="round" />
      <path d="M17 5 L13 13 L18 16 L12 26" fill="none" stroke="#FF4D2E" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}

/** US-M4X-27 · PD-427: dải đỏ 1,5 s khi số món bộ rơi qua mốc 6→5 / 4→3 / 2→1; không chặn chạm (pointer-events: none). */
function SetWarning({ app }: { app: App }) {
  const warn = useStore(app.store, (s) => s.setWarn);
  const rm = useStore(app.store, (s) => s.settings.reduceMotion);
  if (!warn) return null;
  return (
    <div key={warn.id} class={`set-warn${rm ? ' still' : ''}`} role="status" aria-live="assertive" data-testid="set-warn">
      {warn.drops.map((d) => (
        <div key={d.setId} class="set-warn-row" data-testid={`set-warn-${d.setId}`}>
          <BrokenArmorIcon />
          <b>
            {d.from}→{d.to}
          </b>
          <span>{d.name}</span>
        </div>
      ))}
    </div>
  );
}

/** US-M4X-32 · PD-428 (TẠM A): Lõi Lục Giác sáng → 6 mặt ráp lại → nở thành icon kỹ năng. Kịch bản lấy từ revealSteps (đổi phương án không sửa ở đây). */
function PackRevealOverlay({ app }: { app: App }) {
  const r = useStore(app.store, (s) => s.packReveal);
  const rm = useStore(app.store, (s) => s.settings.reduceMotion);
  if (!r) return null;
  const steps = revealSteps(PACK_REVEAL_VARIANT, !!rm);
  const anim = (at: number, ms: number) => (ms ? { animationDelay: `${at}ms`, animationDuration: `${ms}ms` } : { animation: 'none' });
  const hex = (rad: number) => Array.from({ length: 6 }, (_, i) => [50 + rad * Math.cos(((i * 60 - 90) * Math.PI) / 180), 50 + rad * Math.sin(((i * 60 - 90) * Math.PI) / 180)] as const);
  const p = hex(46);
  return (
    <div key={r.id} class={`pack-reveal${rm ? ' still' : ''}`} style={{ '--pr-color': r.color }} data-testid="pack-reveal" data-skill={r.skillId} role="status" onClick={() => app.closePackReveal(r.id)}>
      <div class="pr-stage">
        <svg class="pr-hex" viewBox="0 0 100 100" aria-hidden="true">
          {steps.map((st, k) => {
            if (st.part === 'core') return <circle key={k} class="pr-core" cx="50" cy="50" r="18" style={anim(st.at, st.ms)} />;
            if (st.part === 'ring') return <circle key={k} class="pr-ring" cx="50" cy="50" r="44" style={anim(st.at, st.ms)} />;
            if (st.part === 'face') {
              const a = p[st.index!]!;
              const b = p[(st.index! + 1) % 6]!;
              return <polygon key={k} class="pr-face" points={`50,50 ${a[0]},${a[1]} ${b[0]},${b[1]}`} style={{ ...anim(st.at, st.ms), '--pr-dx': `${(a[0] + b[0] - 100) / 2}px`, '--pr-dy': `${(a[1] + b[1] - 100) / 2}px` }} />;
            }
            return null;
          })}
          <polygon class="pr-frame" points={p.map(([x, y]) => `${x},${y}`).join(' ')} />
        </svg>
        {steps
          .filter((st) => st.part === 'icon')
          .map((st, k) => (
            <div key={k} class="pr-icon" style={anim(st.at, st.ms)} data-testid="pack-reveal-icon">
              <Icon atlas="icons_skills" frame={r.skillId} size={72} />
            </div>
          ))}
      </div>
      <button class="pr-skip" aria-label="Bỏ qua" data-testid="pack-reveal-skip" onClick={(e) => (e.stopPropagation(), app.closePackReveal(r.id))}>
        ⏭
      </button>
    </div>
  );
}

function SaveBanner({ app }: { app: App }) {
  const mode = useStore(app.store, (s) => s.saveMode);
  const error = useStore(app.store, (s) => s.error);
  if (mode === 'idb' && !error) return null;
  return <div class="banner">{error ?? 'Trình duyệt đang chặn bộ nhớ — chơi được nhưng tiến trình sẽ không được lưu.'}</div>;
}
