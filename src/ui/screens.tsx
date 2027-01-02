import { portraitOf, heroAtlas, portraitFrame, type Kid } from '@/domain/character/look';
import { ElementWheel } from './elementWheel';
import { seenReactions } from '@/app/reactionSeen';
import { speech } from '@/app/speech';
import { LockNoteHost } from './lockNote';
import { HelpTabs, type HelpTab } from './helpTabs';
import { PRACTICE_ID } from '@/domain/character/practice';
import { HERO_GATE } from '@/domain/commands/heroCommands';
import { CreateTwoStep, KID_PRESET } from './createTwoStep';
import { PracticeBar, PracticePick } from './practicePick';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import type { ClassId } from '@/content';
import type { CharacterRecord, Gender } from '@/domain/records';
import { nameKey } from '@/domain/character/character';
import { titleOf } from '@/domain/character/collection';
import { BaseScreen } from './base';
import { ClassPad } from './classPad';
import { CoopIcon, Icon, itemIconFrame } from './icons';
import type { ItemRecord } from '@/domain/records';
import { isShortRun } from '@/domain/race';
import { charPanel } from '@/app/charPanelApi';
import { CLASS_KIT_LIVE, kitFormIds, kitWeaponOf } from '@/domain/character/classKit';
import { SettingsScreen } from './settings';
import './uiShared.css';
import './registerLobby.css';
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
import { TRY_AGAIN_TEXT } from '@/core/kidText';
import { CoachOverlay, CoachTools } from './coach';
import { SpeakButton, useAutoRead } from './readAloud';
import { ART_IDS, TutorialArt } from './tutorialArt';
import { onTouchDetected, touchActive, windowAdvice } from '@/app/touch';
import { hintText } from '@/domain/input/controlHint';
import { useControlMode, useSay, useKeyboardNav, usePhoneLand, useStore } from './hooks';
import { Journeys } from './journeys';
import { AtlasSprite } from './atlasSprite';
import { PACK_REVEAL_VARIANT, revealSteps } from '@/domain/character/packReveal';

// K-600: nameColor = màu CHỮ tên nghề (cùng tông, sáng hơn) để đạt tương phản ≥ 4,5 trên nền thẻ/sảnh; màu nhận diện (classes.json color) giữ nguyên.
const CLASS_INFO: Record<ClassId, { blurb: string; ready: boolean; nameColor?: string }> = {
  guardian: { blurb: 'Cận chiến, khiên chắc, đẩy lùi quái.', ready: true, nameColor: '#5485FF' },
  ranger: { blurb: 'Bắn xa, cơ động, đặt bẫy.', ready: true, nameColor: '#349E63' },
  mage: { blurb: 'Phép diện rộng, nhiều mana.', ready: true, nameColor: '#9777EF' },
  assassin: { blurb: 'Lướt nhanh, ẩn trong bóng đêm.', ready: true },
  alchemist: { blurb: 'Ném bình thuốc, độc quái, hỗ trợ bạn.', nameColor: '#FF4F9A', ready: true },
  beastmaster: { blurb: 'Bạn của thú, gọi thú giúp sức.', ready: true },
};
/** Nghề chưa có `/ui/lobby/<nghề>_*.svg`: hình sảnh vẽ từ atlas nhân vật. */
const ATLAS_HERO: ReadonlySet<string> = new Set<ClassId>(['assassin', 'alchemist', 'beastmaster']);

import { Splash } from './splash';
import { Victory } from './victory';
import { HoldResult } from './holdResult';
import { QuizResult } from './quizResult';
import { RaceHub, RaceLayer } from './race';
import { BossPick } from './bossPick';
import { EndingOverlay } from './ending';
import { ParentCorner } from './parentCorner';
import { RestNudge } from './restNudge';
import { QuestBoard } from './questBoard';
import { MapFullHost, MapScreen } from './mapFull';
import { mapTier } from '@/domain/mapLayout';
import { TierUnlocked } from './tierUnlocked';
import './talentTab.css';
import { CharPanel } from './charPanel';
import { PartyPing } from './partyPing';
import { InfoCardHost } from './infoCard';
import { FriendListHost } from './friendList';
import { PartyInvite, WaitVillage } from './partyInvite';
import { TradeHost } from './trade';
import { FireflyTotal } from './fireflyCard';
import { InstallButton, IosInstallSheet } from './shell';
import { enterAppMode, maybeShowIosHint } from './appShell';
import { APP_VERSION } from '@/app/version';

export function Root({ app }: { app: App }) {
  const screen = useStore(app.store, (s) => s.screen);
  const splash = useStore(app.store, (s) => s.splash);
  // K-260101-433: chơi chung không tạm dừng ván, thoại / thẻ hướng dẫn có thể còn mở lúc thắng: đọc xong mới hiện bảng thắng (như chơi một mình).
  const talking = useStore(app.store, (s) => !!(s.dialogue || s.tutorial || s.parentOpen)); // K-260101-441: góc phụ huynh cũng vậy
  useEffect(() => {
    // iOS trình duyệt: hướng dẫn "Thêm vào Màn hình chính" một lần, ở màn tiêu đề (không chen vào splash/màn chơi).
    if (screen === 'title' && !splash) maybeShowIosHint();
  }, [screen, splash]);
  return (
    <>
      {screen === 'loading' && <div class="overlay center"><div class="loading">Đang tải…</div></div>}
      {screen === 'title' && <Title app={app} />}
      {screen === 'paused' && <Pause app={app} />}
      {screen === 'victory' && !talking && <Victory app={app} />}
      {screen === 'base' && <BaseScreen app={app} inMaze={false} />}
      {screen === 'bag' && <BaseScreen app={app} inMaze={true} />}
      {screen === 'settings' && <SettingsScreen app={app} />}
      {screen === 'journeys' && <JourneysOverlay app={app} />}
      {screen === 'help' && <HelpScreen app={app} />}
      {screen === 'station' && <StationScreen app={app} />}
      {screen === 'classpad' && <ClassPad app={app} />}
      <RaceLayer app={app} />
      <LockNoteHost app={app} />
      <RestNudge app={app} />
      <QuestBoard />
      {screen === 'playing' && <MapFullHost app={app} />}
      {screen === 'playing' && <HoldResult app={app} />}
      {screen === 'playing' && <QuizResult app={app} />}
      <PracticeBar app={app} />
      {screen === 'practicepick' && <PracticePick app={app} />}
      <TierUnlocked app={app} />
      <CharPanel app={app} />
      <PartyPing app={app} />
      <InfoCardHost app={app} />
      <FriendListHost app={app} />
      <PartyInvite app={app} />
      <WaitVillage app={app} />
      <TradeHost app={app} />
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
  const enter = (c: CharacterRecord) => {
    enterAppMode();
    // Vẫn ở màn chọn bé và máy đã bị lấy chỗ (biết trong lúc mở) → màn nhập ID (AC-103ID-2-2).
    void app.enterVillage(c.id).then(async () => {
      if (app.store.get().screen === 'title' && (await app.accounts.needsLogin?.(c.id))) setById(true);
    });
  };
  if (reveal) return <IdReveal app={app} character={reveal} onContinue={() => (setReveal(null), enter(reveal))} />;
  if (byId) return <IdLogin app={app} onBack={() => setById(false)} onOk={(id) => { const c = characters.find((x) => x.id === id); setById(false); if (c) enter(c); }} />;
  const pick = (c: CharacterRecord) => {
    if (!idFlowOn()) return enter(c);
    enterAppMode();
    void (app.accounts.needsLogin?.(c.id) ?? Promise.resolve(false)).then((kicked) => {
      if (kicked) return setById(true); // bị máy khác đăng nhập thay: nhập lại ID
      void app.accounts.ensure(c.id, c.name).then(() => app.accounts.wasShown(c.id)).then((seen) => (seen ? enter(c) : setReveal(c)));
    });
  };
  return <CharacterPicker app={app} characters={characters} onNew={onNew} onLobby={onLobby} onPick={pick} onId={idFlowOn() ? () => setById(true) : undefined} />;
}

function JourneysOverlay({ app }: { app: App }) {
  useStore(app.store, (s) => s.rev);
  const c = app.character;
  const back = useCallback(() => app.backToVillageOr('title'), [app]);
  if (!c) return null;
  return <JourneysHost app={app} character={c} onBack={back} />;
}

/** US-UI-07: thẻ luật có tranh (cùng tranh với thẻ hướng dẫn) — mở lại thẻ lớn để xem/nghe. */
// PD-790: cờ classKit không còn sách biến thể nên thư viện thẻ luật không giới thiệu nó.
const HELP_PICS = ART_IDS.filter((id) => !!TUTORIALS[id] && !(CLASS_KIT_LIVE && id === 'variantBook'));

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

function HelpWheel({ app }: { app: App }) {
  const charId = useStore(app.store, (s) => s.charId);
  return <ElementWheel content={app.content} seen={charId ? seenReactions(charId) : []} hx={app.hx} say={(line) => speech.speak(line)} />;
}

function HelpScreen({ app }: { app: App }) {
  const say = useSay(app.store.get().settings.touchControls);
  const back = useCallback(() => app.backToVillageOr('title'), [app]);
  const ref = useKeyboardNav(back);
  const phone = usePhoneLand();
  const [tab, setTab] = useState<HelpTab>('rules');
  if (phone)
    return (
      <div class="overlay center dim" ref={ref}>
        <div class="panel wide help-phone">
          <div class="help-bar">
            <h2>❓ Cẩm nang</h2>
            <HelpTabs tab={tab} setTab={setTab} he={app.he} />
            <button class="btn close-x inbar" data-nav data-autofocus data-testid="help-done" aria-label="Đóng" onClick={back}>
              ✖
            </button>
          </div>
          {tab === 'wheel' ? <HelpWheel app={app} /> : tab === 'pics' ? <HelpGallery app={app} /> : <div class="help-tiles">
            <section>
              <h3>🕹 Điều khiển</h3>
              <p>Cần ảo bên trái để đi. Nút to để đánh. Nút nhỏ: kỹ năng, nói chuyện, bình máu, gợi ý.</p>
            </section>
            <section>
              <h3>⚔️ Chiến đấu</h3>
              <p>
                Vùng <b style={{ color: '#FF7A1A' }}>cam</b> trên đất là đòn sắp tới — bước ra khỏi vùng cam! Vòng <b style={{ color: '#FF4D4D' }}>đỏ</b> ‼️ rất nguy hiểm: 💨 phải né ngay! Kỹ năng tốn mana 🔷.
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
        <HelpTabs tab={tab} setTab={setTab} he={app.he} />
        {tab === 'wheel' ? <HelpWheel app={app} /> : tab === 'pics' ? <HelpGallery app={app} /> : <div class="settings-grid">
          <section>
            <h3>Điều khiển</h3>
            <Help />
            <h3>Chiến đấu</h3>
            <p class="muted">Vùng <b style={{ color: '#FF7A1A' }}>màu cam</b> trên đất là đòn sắp tới — chỉ cần bước ra khỏi vùng cam. Vòng <b style={{ color: '#FF4D4D' }}>đỏ</b> ‼️ là đòn chí tử — 💨 phải né, không né là bị hạ; quái có quầng sáng thì đánh chưa mất máu. Cầm khiên thì đòn trước mặt nhẹ hơn. Kỹ năng K tốn mana (thanh xanh) và cần hồi chiêu.</p>
          </section>
          <section>
            <h3>Khám phá</h3>
            <p class="muted">Chìa khóa hình lá mở cửa khóa. Trạm sạc (vòng xanh) hồi máu và lưu. Bị hạ thì được đưa về trạm gần nhất — đồ và vàng vẫn còn. Ban đêm tầm nhìn hẹp hơn, đứng gần đèn để thấy rõ.</p>
            <h3>Đồ đạc</h3>
            <p class="muted">{say('Đồ rơi tự vào balo (Tab). Đồ hiếm luôn được giữ. Cửa hàng đổi hàng mỗi lần mở — ghim món muốn tích góp. Bấm G khi lạc để xem gợi ý.')}</p>
          </section>
        </div>}
        <button class="btn primary" data-nav data-testid="help-done" onClick={back}>
          Đã hiểu
        </button>
      </div>
    </div>
  );
}

function JourneysHost({ app, character, onBack }: { app: App; character: CharacterRecord; onBack: () => void }) {
  const [partyLobby, setPartyLobby] = useState(() => app.store.get().partyAutoOpen);
  const [fromMaze] = useState(() => app.store.get().partyAutoOpen);
  const [active, setActive] = useState(false);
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
  useEffect(() => {
    void app.service.openCharacter(character.id).then(() => setActive(!!app.activeMaze(character.id)));
  }, [app, character.id]);
  const [raceHub, setRaceHub] = useState(false);
  const picked = useStore(app.store, (s) => s.journeyRegion);
  const regions = app.content.regions.filter((r) => r.levelRange && character.unlockedRegions.includes(r.id));
  const region = regions.find((r) => r.id === picked) ?? regions[regions.length - 1] ?? app.content.regionById.get('forest')!;
  if (partyLobby) return <LobbyHost app={app} region={region.id} onClose={() => setPartyLobby(false)} onBackToMaze={fromMaze && active ? () => void app.resumeMaze(character.id) : undefined} />;
  if (raceHub) return <RaceHub app={app} regionId={region.id} onClose={() => setRaceHub(false)} />;
  return <Journeys app={app} character={character} onBack={onBack} onRace={() => setRaceHub(true)} onParty={() => setPartyLobby(true)} partyLive={partyLive} />;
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
  // DR-01: đúng một thẻ nổi bật = lần chơi gần nhất (bằng nhau / không có: thẻ đầu danh sách).
  let heroId = characters[0]?.id;
  let heroAt = accounts[heroId ?? '']?.lastPlayedAt ?? 0;
  for (const c of characters) {
    const at = accounts[c.id]?.lastPlayedAt ?? 0;
    if (at > heroAt) (heroId = c.id), (heroAt = at);
  }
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
              <div key={c.id} class={`account${c.id === heroId ? ' hero' : ''}`} style={{ '--class-color': cls?.color ?? '#2de2ff' }}>
                <button class="card-btn account-main" data-nav data-testid="continue" aria-label={`Chơi tiếp: ${c.name}`} onClick={() => onPick(c)}>
                  <span class={`portrait ${c.classId}`} data-testid="account-portrait">
                    <Icon atlas="icons_portraits" frame={portraitOf(c)} size={60} title={`${cls?.name ?? ''} ${c.gender === 'female' ? 'nữ' : 'nam'}`} />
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
                  <span class="go">{c.id === heroId ? '▶ Chơi' : '▶'}</span>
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
                <div class="account-acts">
                  <button class="btn ghost small account-del" data-nav data-testid="account-delete" aria-label={`Gỡ ${c.name} khỏi máy này`} title={`Gỡ ${c.name} khỏi máy này (bản trên máy chủ còn nguyên)`} onClick={() => setRemoving(c)}>
                    ✖
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <div class="row accounts-foot">
          <button class="btn ghost" data-nav data-testid="new-player" onClick={onNew}>
            + Người chơi mới
          </button>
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

/** Gỡ người chơi khỏi MÁY NÀY (K-389): xoá bản cục bộ + khoá phiên ở máy này; bản trên máy chủ còn nguyên, nhập ID là lấy lại. Gõ lại đúng tên (tránh bé bấm nhầm); có sao lưu tự động. */
function DeleteAccount({ app, character, onDone }: { app: App; character: CharacterRecord; onDone: () => void }) {
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const ref = useKeyboardNav(onDone);
  const ok = nameKey(typed) === nameKey(character.name);
  return (
    <div class="overlay center del-acc" ref={ref}>
      <div class="panel">
        <div class="eyebrow">✖ Gỡ khỏi máy này</div>
        <h2>Gỡ "{character.name}" khỏi máy này?</h2>
        <p class="muted">Bản lưu của {character.name} trên máy này sẽ bị xóa. Bản trên máy chủ vẫn còn: nhập ID là lấy lại được. Gõ lại tên để xác nhận.</p>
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
            Giữ lại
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
            ✖ Gỡ khỏi máy này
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
  const [genderAuto, setGenderAuto] = useState(true); // K-260101-264: bé đã bấm Nam / Nữ thì đổi bé, đổi nghề không được đổi ngược lại
  const pickGender = (g: Gender) => {
    setGender(g);
    setGenderAuto(false);
  };
  const [kid, setKid] = useState<Kid>('sua'); // DN-9: chỉ dùng khi cờ HERO_PICK_LIVE bật
  // DR-02 / PD-561: tên điền sẵn theo nghề (tên còn trống đầu tiên), bé chưa gõ thì đổi nghề đổi tên theo; 🎲 chỉ lấy trong Sữa / Bơ / Kem.
  const presetNames = Object.values(HERO_PRESET).map((p) => p.name);
  const freeName = (first: string | undefined) => [first ?? '', ...presetNames].find((n) => n && !app.nameProblem(n)) ?? first ?? ''; // hết tên trống: giữ tên nghề, nameProblem báo lý do (AC-E1-1-9)
  const [name, setName] = useState(() => freeName(HERO_PRESET['guardian']?.name));
  const [nameAuto, setNameAuto] = useState(true);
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
      const c = await app.createCharacter({ name, classId, gender, ...(HERO_GATE.live && { kid }) });
      if (idFlowOn()) return onCreated?.(c); // Title hiện ID (CreateCharacter bị gỡ khi danh sách có người đầu tiên)
      await app.play(c.id);
    } catch (e) {
      console.error(e);
      setError(app.nameProblem(name) ?? TRY_AGAIN_TEXT);
      setBusy(false);
    }
  };
  /** 🎲: tên kế tiếp còn trống trong danh sách (theo thứ tự, để lặp lại được). */
  const dice = () => {
    const at = presetNames.indexOf(name);
    const next = presetNames.map((_, i) => presetNames[(at + 1 + i) % presetNames.length]!).find((n) => n !== name && !app.nameProblem(n));
    if (!next) return;
    setName(next);
    setNameAuto(false);
    setError('');
  };
  const start = async () => {
    setTouched(true);
    if (busy || problem) return;
    await create();
  };
  if (byId) return <IdLogin app={app} onBack={() => setById(false)} onOk={(id) => { const c = app.store.get().characters.find((x) => x.id === id); setById(false); if (c) (enterAppMode(), void app.enterVillage(c.id)); }} />;
  const msg = error || (name.trim() ? problem : touched ? problem : null);
  const sx = gender === 'female' ? 'f' : 'm';
  const cls = app.content.classes.get(classId);
  const classes = [...app.content.classes.values()].filter((c) => (c.id !== 'assassin' || app.cls2) && (c.id !== 'alchemist' || app.cls3) && (c.id !== 'beastmaster' || app.cls4));
  const onName = (v: string) => {
    setName(v);
    setNameAuto(false);
    setError('');
  };
  const corner = (
    <>
      <InstallButton />
      {idFlowOn() && (
        <button class="btn ghost" data-nav data-testid="login-by-id" aria-label="Vào bằng ID" onClick={() => setById(true)}>
          🆔
        </button>
      )}
    </>
  );
  if (HERO_GATE.live) {
    /** AC-100-1-3, 1-4: chưa bấm Nam / Nữ thì giới đặt sẵn theo bé, tên chưa gõ đi theo bé; chạm lại bé đang chọn giữ giới bé đã đổi. */
    const pickKid = (k: Kid) => {
      if (k === kid) return;
      setKid(k);
      if (genderAuto) setGender(KID_PRESET[k].gender);
      if (nameAuto) setName(freeName(KID_PRESET[k].name));
    };
    return (
      <CreateTwoStep
        classes={classes}
        kid={kid}
        onKid={pickKid}
        gender={gender}
        onGender={pickGender}
        classId={classId}
        onClass={setClassId}
        name={name}
        onName={onName}
        msg={msg}
        error={error}
        blocked={!!problem}
        busy={busy}
        canDice={presetNames.filter((n) => !app.nameProblem(n)).length >= 2}
        onDice={dice}
        onStart={() => void start()}
        onBack={onBack && back}
        corner={corner}
      />
    );
  }
  return (
    <div class="overlay center lobby-reg" ref={ref} style={{ '--cls': cls?.color ?? '#2F6BFF' }}>
      <div class="panel wide lobby-panel" role="dialog" aria-label="Người chơi mới. Bạn là ai trong Đội Thám Hiểm?">
        <h2 class="sr-only">Bạn là ai trong Đội Thám Hiểm?</h2>
        <div class="lobby-hero">
          {ATLAS_HERO.has(classId) ? (
            <AtlasSprite key={classId} group={heroAtlas(classId, sx)} names={['idle_down']} size={Math.min(300, Math.round(window.innerHeight * 0.58))} testid={`lobby-hero-${classId}`} />
          ) : (
            <img class="lobby-hero-img" src={`/ui/lobby/${heroAtlas(classId, sx)}.svg`} alt={`Anh hùng ${cls?.name ?? ''}`} onError={(e) => ((e.currentTarget as HTMLImageElement).style.visibility = 'hidden')} />
          )}
          <div class="row lobby-gender">
            {(['male', 'female'] as const).map((g) => (
              <button key={g} class={`chip ${gender === g ? 'selected' : ''}`} data-nav onClick={() => pickGender(g)}>
                {g === 'male' ? '👦 Nam' : '👧 Nữ'}
              </button>
            ))}
          </div>
        </div>
        <div class="lobby-side">
          <h1 class="lobby-logo">
            <img src="/ui/logo-emblem.svg" alt="" aria-hidden="true" width={58} height={58} onError={(e) => ((e.currentTarget as HTMLImageElement).style.visibility = 'hidden')} />
            <span>Mê Cung<br />Ánh Sáng</span>
          </h1>
          <label class="register">
            <div class="name-wrap">
              <input
                class="name"
                data-nav
                data-autofocus
                data-testid="register-name"
                aria-label="Tên người chơi"
                maxLength={24}
                placeholder={`Ví dụ: ${HERO_PRESET[classId]?.name ?? 'Sữa'}`}
                value={name}
                onFocus={(e) => (e.target as HTMLInputElement).select()}
                onInput={(e) => onName((e.target as HTMLInputElement).value)}
                onKeyDown={(e) => e.key === 'Enter' && void start()}
              />
              <button
                type="button"
                class="name-dice"
                data-nav
                data-testid="name-dice"
                aria-label="Đổi tên ngẫu nhiên"
                disabled={busy || presetNames.filter((n) => !app.nameProblem(n)).length < 2}
                onClick={dice}
              >
                🎲
              </button>
            </div>
            <small class={msg ? 'warn' : name.trim() ? 'ok' : 'muted'} data-testid="register-msg">
              {msg ?? (name.trim() ? '✓ Tên dùng được' : '')}
            </small>
          </label>
          {/* K-251231-966: từ 5 thẻ trở lên (?cls2&cls3 không cls4) cũng chia đều một hàng. */}
          <div class={`classes${app.cls4 || classes.length > 4 ? ' has-cls4' : ''}`}>
            {classes.map((c) => {
              const info = CLASS_INFO[c.id];
              const hg = ((genderAuto && HERO_PRESET[c.id]?.gender) || gender) === 'female' ? 'f' : 'm';
              return (
                <button
                  key={c.id}
                  class={`class-card ${classId === c.id ? 'selected' : ''}`}
                  style={{ '--class-color': c.color, '--class-name-color': info.nameColor ?? c.color }}
                  data-nav
                  aria-label={`${c.name}: ${info.blurb}`}
                  title={info.blurb}
                  disabled={!info.ready}
                  onClick={() => {
                    setClassId(c.id);
                    const p = HERO_PRESET[c.id];
                    if (p && genderAuto) setGender(p.gender);
                    if (nameAuto) setName(freeName(p?.name));
                  }}
                >
                  {/* K-596 / GT-8: nghề không có svg sảnh lấy đầu từ atlas Dom (<nghề>_m/f idle_down), không dùng hình nghề khác */}
                  {ATLAS_HERO.has(c.id) ? (
                    <span class="head-pic head-atlas" data-testid={`head-${c.id}`}>
                      <AtlasSprite group={heroAtlas(c.id, hg)} names={['idle_down']} size={180} />
                    </span>
                  ) : (
                    <span class="head-pic" style={{ backgroundImage: `url(/ui/lobby/${heroAtlas(c.id, hg)}_head.svg)` }} />
                  )}
                  {c.id === 'assassin' && <span class="class-ico" aria-hidden="true">🌙🗡</span>}
                  {c.id === 'alchemist' && <span class="class-ico" aria-hidden="true"><Icon atlas="icons_portraits" frame={portraitFrame('alchemist', hg)} size={22} /></span>}
                  {c.id === 'beastmaster' && <span class="class-ico" aria-hidden="true"><Icon atlas="icons_skills" frame="class_beastmaster" size={22} /></span>}
                  <span class="class-name">{c.name}</span>
                  {c.id === 'assassin' && <span class="class-sub">Ninja Bóng Đêm</span>}
                  {c.id === 'alchemist' && <span class="class-sub">Thầy Thuốc Bong Bóng</span>}
                  {c.id === 'beastmaster' && <span class="class-sub">Bạn Của Thú</span>}
                  {!info.ready && <span class="soon">Sắp có</span>}
                </button>
              );
            })}
          </div>
          <button class="splash-start lobby-play" data-nav data-testid="start" disabled={busy || !!problem} onClick={() => void start()}>
            ▶ Chơi
          </button>
        </div>
        <div class="lobby-corner">
          {corner}
          {onBack && (
            <button class="btn ghost" data-nav onClick={onBack} aria-label="Quay lại">
              ←
            </button>
          )}
        </div>
        <Help />
      </div>
    </div>
  );
}

function Help() {
  if (useControlMode(undefined) !== 'keyboard') return null; // chạm / tay cầm: không kê phím bàn phím (K-260101-422)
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
  const rest = useStore(app.store, (s) => s.restNudge);
  const levelId = useStore(app.store, (s) => s.levelId) ?? '';
  // Chơi cùng mọi lúc (DES-BAG-01 §3.2): ẩn khi đã ở ván chơi chung / đua / chạy nhanh; mờ khi đánh boss (boss không lưu giữa trận).
  const canParty = !app.party && !isShortRun(levelId) && levelId !== PRACTICE_ID;
  const inBoss = levelId.startsWith('boss:');
  const storyRun = /\|s=/.test(levelId); // HOTFIX 0.7.7: "Chơi tiếp" chỉ cho màn cốt truyện; mê cung tự do ghi "Tiếp tục"
  const ch = app.character ? app.service.view(app.character.id) : undefined;
  const hasForm = !!ch && kitFormIds(app.content, ch.character.classId, ch.character.level, ch.character.flags, kitWeaponOf(app.content, ch.character, ch.items)).length > 0;
  const inVillage = levelId === 'village';
  const swapForm = () => {
    app.resume();
    app.bus.emit('pause', undefined);
    charPanel.open(() => {
      if (app.store.get().screen === 'playing') app.bus.emit('resume', undefined);
      app.emitCharacter();
    }, true);
  };
  const tier = mapTier(window.innerWidth, window.innerHeight).id;
  const ic = { sm: 32, mid: 24, pad: 30, pc: 38 }[tier];
  const resumeText = storyRun ? 'Chơi tiếp' : 'Tiếp tục';
  // US-098 AC-098M-9A (H-55): Dừng mở thẳng màn bản đồ, mọi nút của bảng cũ nằm một hàng trên cùng.
  const bar = (
    <div class="mf-bar" role="group" aria-label="Tạm dừng" data-testid="pause-bar" style={{ '--ic': `${ic}px`, '--icz': ic / 24 }}>
      <button class="mf-b mf-resume" data-nav data-autofocus data-testid="resume" onClick={resume}>
        <span aria-hidden="true">▶</span> {resumeText}
      </button>
      {canParty && (
        <button class="mf-b mf-coop" data-nav data-testid="pause-party" aria-label="Chơi cùng bạn" disabled={inBoss} onClick={() => void app.openPartyFromMaze()}>
          <CoopIcon size={ic} />
          <span class="lb">Chơi cùng</span>
        </button>
      )}
      {app.quizReset?.can() && (
        <button class="mf-b" data-nav data-testid="quiz-reset" aria-label="Chơi lại" onClick={() => (app.quizReset?.run(), resume())}>
          <span class="em" aria-hidden="true">🔁</span>
          <span class="lb">Chơi lại</span>
        </button>
      )}
      <button class="mf-b" data-nav aria-label="Cài đặt" onClick={() => app.openSettings()}>
        <Icon atlas="icons_ui" frame="settings" size={ic} />
        <span class="lb">Cài đặt</span>
      </button>
      <button class="mf-b" data-nav data-testid="switch-player" aria-label="Đổi người chơi" onClick={() => void app.switchPlayer()}>
        <Icon atlas="icons_ui" frame="switch_player" size={ic} />
        <span class="lb">Đổi người</span>
      </button>
      <CoachTools app={app} ic={ic} />
      <ReloadButton app={app} testId="reload-pause" class="mf-b" />
      {levelId !== 'village' && (
        <button class={`mf-b${rest ? ' pause-rest' : ''}`} data-nav data-testid={rest ? 'pause-rest-village' : 'pause-home'} aria-label="Về căn cứ" onClick={() => void app.restGoVillage()}>
          {rest ? <span class="em" aria-hidden="true">😴 🏡</span> : <Icon atlas="icons_ui" frame="base" size={ic} />}
          <span class="lb">Về làng</span>
        </button>
      )}
      {hasForm && (
        <button class="mf-b pause-swap" data-nav data-testid="pause-swap" aria-label={inVillage ? 'Đổi dạng chiêu' : 'Về làng để đổi dạng chiêu'} disabled={!inVillage} onClick={swapForm}>
          <span class="em" aria-hidden="true">📖</span>
          <span class="lb">Đổi chiêu</span>
          {!inVillage && <small class="lb" data-testid="pause-swap-note">về làng để đổi</small>}
        </button>
      )}
      <InstallButton />
      <button class="mf-b pause-lock" data-nav data-testid="parent-lock" aria-label="Góc phụ huynh" onClick={() => app.openParent()}>
        <Icon atlas="icons_ui" frame="lock" size={ic} />
        <span class="lb">Bố mẹ</span>
      </button>
    </div>
  );
  return <MapScreen app={app} onClose={resume} autoClose={false} bar={bar} />;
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
  const mode = useControlMode(setting);
  const rm = useStore(app.store, (st) => st.settings.reduceMotion);
  const base = TUTORIALS[id]!;
  // Máy cảm ứng: đổi lời hướng dẫn phím thành thao tác chạm.
  const t0 = touch && id === 'move' ? { ...base, body: 'Đặt ngón tay ở nửa trái màn hình rồi kéo để đi. Chạm nút J để đánh; nút E để mở rương, cửa và nói chuyện.', keys: undefined } : base;
  // IN-49: nhãn nút theo chế độ đang dùng (tay cầm → ✕○□△ R1…).
  const t = mode !== 'keyboard' ? { ...t0, title: hintText(t0.title, mode), short: hintText(t0.short, mode), body: hintText(t0.body, mode), keys: t0.keys?.map((k) => hintText(k, mode)) } : t0;
  const short = !touch && id === 'move' ? hintText('Bấm W A S D để đi, J để đánh.', mode) : t.short;
  // Giọng tra tệp theo chữ GỐC: chữ hiện thì đổi theo cách chơi, chữ đọc giữ nguyên.
  const spoken = `${base.title}. ${!touch && id === 'move' ? 'Bấm W A S D để đi, J để đánh.' : base.short}`;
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
            <SpeakButton text={reading ? `${base.title}. ${base.body}` : spoken} testid="tutorial-speak" />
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
  const say = useSay(useStore(app.store, (s) => s.settings.touchControls));
  const box = useRef<HTMLDivElement>(null);
  // PD-1049: trong ván giữ, câu dài phải xuống dòng thì chỉ hiện một thông báo.
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    el.classList.remove('one');
    const limit = 40 * app.store.get().settings.textScale; // một dòng cao 32, hai dòng 50
    if (document.body.classList.contains('hold-game') && [...el.children].some((c) => (c as HTMLElement).offsetHeight > limit)) el.classList.add('one');
  }, [toasts]);
  return (
    <div class="toasts" aria-live="polite" ref={box}>
      {toasts.map((t) => (
        <div key={t.id} class={`toast ${t.tone}${t.item ? ' with-item' : ''}`} data-testid={t.item || t.worn ? 'toast-autoequip' : undefined}>
          {say(t.text)}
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
