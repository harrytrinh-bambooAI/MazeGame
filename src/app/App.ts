// Tầng ứng dụng: giữ GameService, nhân vật đang chơi, màn hình hiện tại, và điều phối giữa game ↔ UI.
// Game (Phaser) và UI (Preact) không gọi nhau trực tiếp — chỉ qua App (store + bus).
import { canOpenRun } from '@/party/savedRun';
import { roleBadges, type RoleBadge } from '@/party/roleBadge';
import { lookOf } from '@/domain/character/look';
import { charPanel } from './charPanelApi';
import { questBoard } from './questBoardApi';
import { mapFull } from './mapFullApi';
import { infoCard, friendPick } from './infoCardApi';
import { CHEAT_HELP, parseCheat } from './cheats';
import type { Content, QuestDifficulty, StoryLine, StoryQuest } from '@/content';
import { Rng } from '@/core/rng';
import { EventBus } from '@/core/eventBus';
import { newRequestId } from '@/core/ids';
import { nameProblem, type NewCharacterInput } from '@/domain/character/character';
import { LocalPinVault, type PinVault } from './accountPin';
import { LocalAccountStore, idFlowOn, type AccountStore } from './accountId';
import { HttpAccountApi, SyncedAccountStore, resolveAccountBase, serviceBridge } from './accountServer';
import { updateActions } from './swUpdate';
import { accountSummary, type AccountSummary } from '@/domain/character/account';
import { CLASS_KIT_LIVE } from '@/domain/character/classKit';
import type { RewardResult, RewardSource } from '@/domain/commands/rewardCommands';
import type { CharacterRecord } from '@/domain/records';
import { equipmentBonuses, SET_TIER_LIVE } from '@/domain/items/equipment';
import { pickAutoEquips } from '@/domain/autoequip/autoequip';
import { itemName } from '@/domain/items/items';
import { setDrops, SET_WARN_MS, type SetDrop } from '@/domain/items/setWarning';
import { PACK_REVEAL_HOLD_MS, PACK_REVEAL_MS, packRevealFor, type PackReveal } from '@/domain/character/packReveal';
import { activeChain, chainById, chainFlag, type ChainRef } from '@/domain/quest/chain';
import { partyRunKey, type LateResult, type MatchFacts, type SimEvent } from '@/party/rewardLog';
import { decodeQuests, encodeQuests, pickQuests } from '@/domain/quest/specs';
import { holdModeOf, isHoldLevel, isQuizLevel, isShortRun } from '@/domain/race';
import { dropGatesOnStart, gatesToConfirm, type RunKind } from '@/domain/regionGate';
import { storyMarkFlag } from '@/domain/commands/storyCommands';
import { bossQuestFor, isBossOnly, missingPrereqs, nextMain, storyFlag, storyStatus } from '@/domain/story/story';
import { bossDiffFor } from '@/domain/story/bossDifficulty';
import { canReplayEnding, endingWritesFlag, shouldPlayEnding, type EndingMode } from '@/domain/story/ending';
import type { GameService } from '@/services/GameService';
import type { ClassId } from '@/content';
import type { Kid } from '@/domain/character/look';
import type { Gender } from '@/domain/records';
import { classFlag, HERO_GATE, type ChangeHeroResult } from '@/domain/commands/heroCommands';
import { PRACTICE_ID, practiceView } from '@/domain/character/practice';
import { heldItemIds } from '@/domain/trade/trade';
import { buildSummary } from '@/party/summary';
import { PARTY_CAP, partyCapFromQuery } from '@/party/cap';
import { appSwitches, openQuests, trialModes } from '@/party/modes';
import { changeLock, type ChangeLock } from './changeLock';
import { CLASS_PAD } from './classPad';
import { loadSettings, REDUCE_MOTION_QUERY, saveSettings, systemReducedMotion, type Settings } from './settings';
import { createStore, type Store } from './store';
import { deviceInfo, createLogRuntime, LOG_APP_ID, type LogRuntime } from './sessionLogger';
import { errorLog } from './errors';
import { SAVE_ERROR_TEXT } from '@/core/kidText';
import { APP_VERSION } from './version';
import { Telemetry } from './telemetry';
import { TUTORIALS } from './tutorials';
import { CHEST_WHO, chestPickText, epilogueMeetText, fallbackIntro, fallbackOutro, GUIDE_WHO, HINT_DONE, hintAvailable, hintEpilogue, hintNeedLevel, hintNeedPrereq, NEXT_CRAFT, NEXT_PET } from './storySpeech';
import { Coach } from './coach';
import { speech, shouldAutoRead } from './speech';
import { VoiceNudge, type NudgeData, type NudgeSnap } from './voiceNudge';
import voiceNudgeData from '../content/data/voiceNudge.json';
import { fireflyCount, fireflyGoals, NO_FACTS, type FireflyResult, type RunFacts } from './fireflies';
import { addPlay, BreakReminder } from './parentTime';
import { bossPickKey, bossPickOptions, pendingBossPicks, type BossPickOption } from '@/domain/loot/bossPick';
import type { PartyContext } from '@/party/context';
type LanSession = PartyContext['session']; // App không import tầng net: lấy kiểu phiên từ ngữ cảnh ván

/** Giữ phòng sau ván chung chờ sảnh nhận lại (ms). */
const LOBBY_KEEP_MS = 10 * 60_000;
import type { TeamCardData } from '@/party/teamCard';
import { watchPageLifecycle } from '@/party/lifecycle';

/** `captain` = đội trưởng (chỉ bé đó bấm 🔁 được). `pending` = đang ghi thưởng. */
export interface HoldEnd {
  won: boolean;
  captain: boolean;
  pending?: boolean;
  gold?: number;
  first?: boolean;
}

export type Screen = 'loading' | 'title' | 'playing' | 'paused' | 'victory' | 'base' | 'bag' | 'settings' | 'journeys' | 'help' | 'station' | 'classpad' | 'practicepick';
export type BaseTab = 'bag' | 'shop' | 'craft' | 'pet' | 'mapskin' | 'collection';

export interface Toast {
  id: number;
  text: string;
  tone: 'info' | 'reward' | 'warn' | 'level';
  /** Số món đã gom trong toast Tự mặc đồ (B-287). */
  worn?: number;
  /** Món hiện icon cạnh chữ (toast Tự mặc đồ). */
  item?: { templateId: string; slot: string };
}

export interface RunSummary {
  levelName: string;
  timeMs: number;
  exp: number;
  gold: number;
  defeated: number;
  chests: number;
  rescues: number;
  /** Thẻ Ba Đom Đóm của chuyến (Đợt 1B). */
  fireflies?: FireflyResult;
  /** Chuyến là trận boss đã thanh tẩy → thẻ kỷ niệm 📸. */
  bossId?: string;
  regionId?: string;
  /** Chơi chung: Thẻ Đội của ván (US-PARTY-19). */
  team?: TeamCardData;
  /** US-103H: huy hiệu vai của ván nhiệm vụ đội (chỉ để vẽ màn thắng, không lưu). */
  roles?: RoleBadge[];
}

/** Bảng "chọn 1 trong 3" thưởng boss đang mở. */
export interface BossPickState {
  key: string;
  regionId: string;
  bossId: string;
  options: BossPickOption[];
  /** K-251: bảo đảm Huyền thoại sau lần hạ này (cờ lootLive). */
  pity?: { count: number; need: number; guaranteed: boolean };
  /** Đã chốt: giao diện tô xám các món còn lại một lúc rồi đóng. */
  chosen?: string;
}

export interface AppState {
  screen: Screen;
  /** 'memory' = trình duyệt chặn IndexedDB → chơi được nhưng không lưu. */
  saveMode: 'idb' | 'memory';
  characters: CharacterRecord[];
  charId: string | null;
  levelId: string | null;
  toasts: Toast[];
  /** Đang chơi mà không được lưu xuống máy (K-838): hiện nút 🔄 đứng suốt. */
  unsaved: boolean;
  summary: RunSummary | null;
  error: string | null;
  /** Tăng sau mỗi lệnh thành công — UI đọc lại view của nhân vật. */
  rev: number;
  baseTab: BaseTab;
  /** Độ khó nhiệm vụ phụ người chơi chọn (Input 11.1: Trung bình / Khó / Rất khó). */
  questDifficulty: QuestDifficulty;
  /** Vùng đang chọn ở màn Hành trình (null = vùng mới nhất đã mở). */
  journeyRegion: string | null;
  /** Mở thẳng sảnh Chơi cùng khi vào màn Hành trình (đặt bởi openPartyFromMaze, Journeys đọc rồi xoá). */
  partyAutoOpen: boolean;
  /** Tổ 6 (K-251229-368): bé chờ ⏳ đang ở làng riêng trên máy mình, vẫn giữ phòng (`waitInVillage`). */
  partyWait: boolean;
  settings: Settings;
  /** Màn hình trước khi mở Cài đặt (để quay lại). */
  settingsReturn: Screen;
  /** Đang ở làng (menu đóng lại thì về làng, không về màn tiêu đề). */
  inVillage: boolean;
  /** Thẻ hướng dẫn đang hiện (id trong TUTORIALS). */
  tutorial: string | null;
  /** Bảng cheat đang mở (chế độ kiểm thử). */
  cheatOpen: boolean;
  /** Hội thoại cốt truyện đang hiện (NPC nói từng câu). */
  dialogue: StoryDialogue | null;
  /** Tóm tắt từng người chơi (màn chọn người chơi) theo id nhân vật. */
  accounts: Record<string, AccountSummary>;
  /** Trạm nhiệm vụ vùng đang mở (mã NPC). */
  station: string | null;
  /** Màn mở đầu (splash) đang hiện — chỉ một lần mỗi lần mở app (main.ts bật). */
  splash: boolean;
  /** Góc phụ huynh đang mở (trên màn Tạm dừng). */
  parentOpen: boolean;
  /** Thưởng boss chọn 1 trong 3. */
  bossPick: BossPickState | null;
  /** «Giữ Cổng»: bảng kết quả đang che ván (null = đang chơi). */
  holdEnd: HoldEnd | null;
  /** Bảng thắng Đố Vui; `captain` = máy này bấm 🔁 được. */
  quizEnd: { captain: boolean } | null;
  /** Tới giờ nhắc nghỉ: hiện hoạt hình thú cưng ngáp; mời về làng ở điểm an toàn. */
  restNudge: boolean;
  /** Vừa vào điểm an toàn (≈20 giây) — lúc đó lời mời "Về làng" bấm được. */
  restSafe: boolean;
  /** US-M4X-27 · PD-427: dải đỏ khi số món bộ rơi qua mốc (hiện 1,5 s, không chặn thao tác). */
  setWarn: { id: number; drops: SetDrop[] } | null;
  /** US-M4X-32 · PD-428 (TẠM A): clip mở gói kỹ năng 0,8 s + icon Lõi Lục Giác; bỏ qua được. */
  packReveal: ({ id: number } & PackReveal) | null;
  /** US-M4X-33 · PD-455: cảnh kết thúc tuyến chính đang phát ('auto' = lần đầu sau Rồng → ghi `mainStoryDone`; 'replay' = Xem lại ở album). */
  ending: { id: number; mode: EndingMode } | null;
}

export interface StoryDialogue {
  title: string;
  lines: StoryLine[];
  /** Nhãn nút ở câu cuối (mặc định "Xong"). */
  doneLabel?: string;
  /** Câu cuối là lựa chọn (rương "chọn 1"): mỗi nút một giá trị, chọn xong mới đóng. */
  choices?: DialogueChoice[];
}

/** Một nút lựa chọn: icon trước (frame trong atlas `icons_items`, hoặc ký hiệu), nhãn ngắn bên dưới. */
export interface DialogueChoice {
  label: string;
  value: string;
  icon?: string;
  /** Ký hiệu thay icon (vd. "＋" = món ở ô đang trống). */
  glyph?: string;
  /** Góc thẻ: "×3", "⭐" (đồ bộ), "I"/"II" (sách biến thể). */
  badge?: string;
}

export interface AppEvents extends Record<string, unknown> {
  /** Game bắt đầu chạy màn. */
  startLevel: { charId: string; /** Chỗ đứng khi dựng lại Làng (ra khỏi Phòng Thử). */ at?: { x: number; y: number }; levelId: string; resume?: { runId: string; state: unknown } };
  pause: undefined;
  /** Sắp mở phiên nhật ký mới: màn đang chạy tổng kết vào phiên cũ trước. */
  levelLeave: undefined;
  /** Yêu cầu game lưu mê cung đang chơi ngay (tạm dừng, rời tab, về màn chính). */
  saveNow: undefined;
  resume: undefined;
  quitToTitle: undefined;
  /** Nhân vật đổi (vàng, cấp…) — HUD đọc lại. */
  characterChanged: CharacterRecord;
  levelUp: { level: number };
  /** #63: thưởng vừa nhận trong ván — HUD cho đồ bay. `at` = chỗ rơi (toạ độ sân); không có = từ nhân vật. */
  loot: { at?: { x: number; y: number }; gold: number; items: { icon: string; color: string; autoSold: boolean }[] };
  /** Cheat trong mê cung (chế độ kiểm thử): bất tử, hạ hết quái, thắng màn… — MazeScene xử lý. */
  cheat: { op: string; arg?: number | string };
  /** Tiếng báo cho giao diện DOM (AudioDirector phát lại bằng bộ âm hiệu ứng có sẵn). */
  uiSfx: { name: 'key' | 'chest' | 'win' | 'levelUp' | 'heal' | 'coin' };
  /** US-VIS-05: bé vừa dùng vật phẩm có hiệu ứng trong mê cung (đèn lồng…) — MazeScene áp vào sim. */
  consumableUsed: { consumableId: string; effect: { type: string; amount: number; durationMs?: number } };
}

let toastSeq = 1;
type Spot = { x: number; y: number };
const ACTIVE_MAZE = 'active';

/** Đổi nghề / bé (EPIC 100): BẬT từ 1.0.0 (PD-756). Tắt = không có đường nào đổi được, tin phòng y như trước. */
export const HERO_PICK_LIVE: boolean = true;
/** TECH-103-HE: công tắc bật hệ khắc chế (#15), còn TẮT tới khi đo đạt (thẻ E7). `?he` bật thử, `?he=0` tắt; chỉ xét lúc mở ván. */
export const HE_LIVE: boolean = false;
export const heFlag = (search: string): boolean => (new URLSearchParams(search).get('he') ?? (HE_LIVE ? '1' : '0')) !== '0';
/** TECH-103-HE: công tắc phản ứng hệ (#17), còn TẮT tới khi đo đạt (thẻ P7). `?hx` bật thử (cần cả `?he`), `?hx=0` tắt. */
export const HX_LIVE: boolean = false;
export const hxFlag = (search: string): boolean => (new URLSearchParams(search).get('hx') ?? (HX_LIVE ? '1' : '0')) !== '0';

export class App {
  readonly store: Store<AppState>;
  /** Hồ sơ bé: PIN 4 số (băm có muối) theo id người chơi, lưu trên máy (ACC-01 bước 1; bước 2 máy chủ cắm lớp khác cùng giao diện). */
  /** User ID đăng nhập (ACC-02/03): bản cục bộ; bản máy chủ (K-60) cắm cùng giao diện `AccountStore`. */
  readonly accounts: AccountStore = this.makeAccounts();
  private makeAccounts(): AccountStore {
    const local = new LocalAccountStore({ get: (k) => localStorage.getItem(k), set: (k, v) => localStorage.setItem(k, v) });
    const base = idFlowOn() ? resolveAccountBase({ account: import.meta.env.VITE_ACCOUNT_BASE, relay: import.meta.env.VITE_RELAY_URL }, location) : null; // không có relay (hoặc e2e cũ): chỉ bản cục bộ
    if (!base) return local;
    return new SyncedAccountStore(local, new HttpAccountApi(base), {
      ...serviceBridge(() => this.service),
      refresh: () => this.refreshCharacters(),
    }, { get: (k) => localStorage.getItem(k), set: (k, v) => localStorage.setItem(k, v) }, (charId) => this.onKicked(charId), () => this.onNewer());
  }
  private newerAt = 0;
  /** Bản lưu (trên máy chủ hoặc trên máy) của bản game mới hơn (PD-761, 774, 775): icon 🔄 và hỏi bản mới bằng đường cập nhật sẵn có; gộp các lần gọi dồn. */
  private onNewer() {
    if (Date.now() - this.newerAt < 10_000) return;
    this.newerAt = Date.now();
    this.toast('🔄', 'warn');
    void updateActions.check();
  }
  /** Máy khác vừa đăng nhập cùng ID (một phiên mỗi ID): báo bằng icon; đang ở menu làng của nhân vật đó thì về màn chọn người chơi, nhập lại ID mới vào được. */
  private onKicked(charId: string) {
    this.toast('🔒 📱', 'warn');
    const st = this.store.get();
    // Đang ở căn cứ hoặc Làng (không phải ván đội) thì về màn đầu (AC-103ID-2-5). Ở màn đầu / sảnh: báo danh sách đổi để sảnh bỏ bé này.
    if (st.charId === charId && (st.screen === 'base' || (st.inVillage && st.screen === 'playing' && !this.party))) void this.quitToTitle();
    else if (st.screen === 'title') this.store.set({ characters: [...st.characters] });
  }
  /** PIN 4 số: viết sẵn, CHƯA nối vào luồng (bước sau, phụ huynh bật tuỳ chọn — ACC-03). */
  readonly pins: PinVault = new LocalPinVault({ get: (k) => localStorage.getItem(k), set: (k, v) => localStorage.setItem(k, v) });
  readonly bus = new EventBus<AppEvents>();
  readonly telemetry = new Telemetry();
  /** "Bé học chơi": hướng dẫn bằng hình từng bước (src/app/coach.ts, giao diện src/ui/coach.tsx). */
  readonly coach = new Coach({
    charId: () => this.store.get().charId,
    doneIds: () => this.store.get().settings.coachDone ?? [],
    saveDone: (ids, charId) => {
      const st = this.store.get();
      const by = st.settings.tutorialSeenBy;
      const mine = by[charId ?? ''] ?? [];
      // Xong coach = đã biết cách đi/đánh → không hiện thêm thẻ chữ "Lên đường!".
      this.updateSettings({ coachDone: ids, ...(charId && !mine.includes('move') ? { tutorialSeenBy: { ...by, [charId]: [...mine, 'move'] } } : {}) });
    },
    log: (event, data) => this.logs.log.event(event, data),
  });
  /** Nhật ký phiên chơi (NDJSON) — Docs/engineering/LOGGING.md. Dev: luôn bật; PROD: theo Cài đặt. */
  readonly logs: LogRuntime = createLogRuntime({ dev: !!import.meta.env.DEV, remote: !!import.meta.env.DEV && import.meta.env.MODE !== 'test' });
  private run: RunSummary | null = null;
  /** US-M4X-02: cổng vùng chờ do boss của chính lượt đang chơi (ván chung / màn ngắn chỉ mở những cổng này). */
  private runGates: string[] = [];
  /** TECH-103: quà trùm gửi bù có thể tới ngay trước tin thắng → `completeLevel` của ván đội chờ lệnh này rồi mới đọc cổng. */
  private bossClaim: Promise<unknown> = Promise.resolve();
  /** US-090-9/10: ván (id màn) có bước chuỗi Lời Nhắn do newMazeId chọn → bước; `chainDone` = bước đã làm xong trong ván, ghi cờ + thưởng khi thắng. */
  private chainRuns = new Map<string, ChainRef>();
  private chainDone = new Set<string>();
  private runStart = 0;
  /** Ván chơi chung (LAN) đang diễn ra; null = chơi một mình. MazeScene đọc để chọn chế độ host/client. */
  party: PartyContext | null = null;
  /** Gỡ nghe vòng đời trang (ẩn/đóng băng) của ván chơi chung. */
  private partyLife: (() => void) | null = null;
  /** Ván chung vừa xong, phòng còn: phiên giữ lại cho sảnh (bé về sảnh cùng bản đồ, vào ván kế). Hết `LOBBY_KEEP_MS` không ai nhận thì rời phòng. */
  private lobbySess: LanSession | null = null;
  /** K-260101-01 (A2): phiên mà sảnh đang mở dùng (`lobbySess` đã bị lấy ra), để khoá đổi nghề vẫn thấy phòng đang đếm / đã vào ván. Sảnh đóng thì xoá. */
  openLobby: LanSession | null = null;
  /** Cửa sổ đổi đồ ở sảnh đang mở (TECH-100 mục 4): chưa tới bước `prep` cũng khoá. */
  tradeOpen = false;
  /** DN-12: nút «Thử» ở Bệ. Đi đường riêng của Phòng Thử, không gọi `play()`. */
  tryClass = (classId: ClassId) => void this.enterPractice({ classId });
  /** Ra khỏi Phòng Thử thì mở lại đúng chỗ đã bấm «Thử»: lựa chọn đang xem ở Bệ, câu trả lời ở Gợi ý Lối. Màn đó đọc rồi xoá. */
  padReturn: { classId: ClassId; kid: Kid; gender: Gender } | null = null;
  hintReturn: string[] | null = null;
  /** Cảnh Làng nạp sẵn hình bé đang xem ở Bệ (AC 3-3); `changeHero` chờ nó xong rồi mới dựng lại cảnh. */
  heroPrefetch: ((atlas: string | null) => Promise<void>) | null = null;
  private heroArtReady: Promise<void> = Promise.resolve();
  prefetchHero(atlas: string | null) {
    if (this.store.get().inVillage && this.heroPrefetch) this.heroArtReady = this.heroPrefetch(atlas);
  }
  /** DN-10: lần dựng Làng kế tiếp đặt bé cạnh Bệ (dùng một lần). */
  standAtPad = false;
  /** Lượt quét «Tự mặc đồ» đã hẹn / đang chạy. Đổi nghề phải huỷ và chờ hết, kẻo mặc nhầm đồ sang nghề mới. */
  private sweepTimers = new Set<ReturnType<typeof setTimeout>>();
  private sweepRun: Promise<unknown> | null = null;
  private changing = false;
  /** Xong khi lượt đổi nghề đang chạy đã dựng lại Làng (`joinKept` chờ). */
  private changingDone: Promise<void> = Promise.resolve();
  /** Cờ `party6` (0.9.2b, PD-538/540): tổ 6 bé ở làng / sảnh (ván vẫn ≤ 3). Mặc định TẮT = y như 0.9.1; bật thử bằng `?party6`. */
  /** TECH-101: trần phòng (`PARTY_CAP`, thử bằng `?party=5`). `?party6` giữ luật cũ (chỉ làng tới 6) tới khi sim nhận ghế 4–6 trong mê cung (T4). */
  readonly partyCap = typeof location !== 'undefined' ? partyCapFromQuery(location.search) : PARTY_CAP;
  readonly party6: boolean;
  /** Cờ `coop` (0.9.3, E2-9/E2-10): nhiệm vụ đội — máy báo cờ `coop` cho phòng + chủ phòng thấy thẻ «Hai Đèn». Mặc định TẮT; bật thử bằng `?coop`. */
  /** Cờ `cls2` (0.9.6, S96-07): nghề Sát Thủ (thẻ chọn nghề + cờ `hello.f`). Mở mặc định (`CLASS_OPEN`); `?cls2=0` ép tắt. */
  readonly cls2 = classFlag('cls2', typeof location !== 'undefined' ? location.search : '');
  /** Cờ `cls3` (0.9.7, S97-12): nghề Dược Sĩ (thẻ chọn nghề + cờ `hello.f`). Mở mặc định (`CLASS_OPEN`); `?cls3=0` ép tắt. */
  readonly cls3 = classFlag('cls3', typeof location !== 'undefined' ? location.search : '');
  /** Cờ `cls4` (0.9.9, GT-1): nghề Người Gọi Thú. Mở mặc định (`CLASS_OPEN`); `?cls4=0` ép tắt. */
  readonly cls4 = classFlag('cls4', typeof location !== 'undefined' ? location.search : '');
  /** K-310: nhiệm vụ đội đã mở trên máy này (công tắc riêng từng nhiệm vụ; `?coop` mở hết, `?coop=0` tắt). */
  readonly coopOpen: ReadonlySet<string>;
  /** Có ít nhất một nhiệm vụ đội mở → máy báo cờ `coop`, thẻ trò đội sáng. */
  readonly coop: boolean;
  /** Cờ `he` (TECH-103-HE E2): ván của máy này mở có hệ; máy báo `he` cho phòng. */
  readonly he = heFlag(typeof location !== 'undefined' ? location.search : '');
  /** Cờ `hx` (TECH-103-HE P3): ván của máy này mở có phản ứng hệ (cùng `he`); máy báo `hx` cho phòng. */
  readonly hx = hxFlag(typeof location !== 'undefined' ? location.search : '');
  /** Cờ `gate` (US-102 🏰 Giữ Cổng): chưa ra mắt, sảnh không có dấu vết; bật thử bằng `?gate`. */
  readonly gate: boolean;
  /** Cờ `lamp` (US-102 💡 Giữ Đèn), tách riêng với `gate`: chưa ra mắt; bật thử bằng `?lamp`. */
  readonly lamp: boolean;
  /** #55c (PD-1122): 🐾 pet đi nhặt vật bổ trợ, chưa ra mắt; bật thử bằng `?petpick`. Ván chung theo máy chủ phòng. */
  readonly petPick: boolean;
  /** Cờ `quiz` (#66 🧩 Đố Vui, PD-1119): chưa ra mắt; bật thử bằng `?quiz`. */
  readonly quiz: boolean;
  private lobbyKeepTimer: ReturnType<typeof setTimeout> | null = null;
  /** Chỉ hook test (`__mca.load`): hạt giống cho màn kế tiếp (dùng một lần) — cùng hạt giống + cùng input → cùng ván. */
  nextRunSeed: string | null = null;

  constructor(
    readonly service: GameService,
    readonly content: Content,
    saveMode: AppState['saveMode'],
    readonly devMode: boolean,
  ) {
    const sw = appSwitches(typeof location !== 'undefined' ? location.search : '', content.modes);
    this.gate = sw.gate;
    this.lamp = sw.lamp;
    this.quiz = sw.quiz;
    this.petPick = sw.petPick;
    this.party6 = this.partyCap > 3 || sw.party6;
    this.coopOpen = openQuests(content.coopQuests, typeof location !== 'undefined' ? location.search : '');
    this.coop = this.coopOpen.size > 0;
    // Cổng của lệnh `character.change` theo cờ của app: công tắc chung + nghề chưa mở (cls2/3/4).
    const trial = [...(this.gate ? ['gate'] : []), ...(this.lamp ? ['lamp'] : []), ...(this.quiz ? ['quiz'] : [])];
    if (trial.length) this.content = { ...content, modes: trialModes(content.modes, trial) };
    HERO_GATE.live = HERO_PICK_LIVE;
    for (const [id, on] of [['assassin', this.cls2], ['alchemist', this.cls3], ['beastmaster', this.cls4]] as const) HERO_GATE.locked[on ? 'delete' : 'add'](id);
    this.store = createStore<AppState>({
      screen: 'loading',
      saveMode,
      characters: [],
      charId: null,
      levelId: null,
      toasts: [],
      unsaved: false,
      setWarn: null,
      packReveal: null,
      summary: null,
      error: null,
      rev: 0,
      baseTab: 'bag',
      questDifficulty: 'medium',
      journeyRegion: null,
      partyAutoOpen: false,
      partyWait: false,
      settings: loadSettings(),
      settingsReturn: 'title',
      inVillage: false,
      tutorial: null,
      cheatOpen: false,
      dialogue: null,
      accounts: {},
      station: null,
      splash: false,
      parentOpen: false,
      bossPick: null,
      holdEnd: null,
      quizEnd: null,
      restNudge: false,
      restSafe: false,
      ending: null,
    });
    this.logs.apply(this.store.get().settings.diagLog);
    this.instrumentLog();
    this.hookAutoEquip();
    // Coach chỉ sống trong một lần chơi: rời màn chơi (về làng, tiêu đề, tổng kết, màn mới) thì tắt và ghi nhớ.
    let lastScreen = this.store.get().screen;
    this.store.subscribe((s) => {
      if (s.screen !== lastScreen) {
        lastScreen = s.screen;
        speech.stop(); // đổi màn / tạm dừng / mở balo: dừng giọng đọc
      }
      if (this.coach.active && !['playing', 'paused', 'bag', 'settings'].includes(s.screen)) this.coach.stop();
    });
    this.bus.on('startLevel', () => this.coach.stop());
    // EQ-AUTO-04: vào nhân vật / bật công tắc / ra khỏi ván → quét balo tự mặc.
    let swChar = this.store.get().charId;
    let swOn = this.store.get().settings.autoEquip;
    let swScreen = this.store.get().screen;
    this.store.subscribe((s) => {
      const left = swScreen === 'playing' && s.screen !== 'playing' && s.screen !== 'paused' && s.screen !== 'bag' && s.screen !== 'classpad'; // mở Bệ xem không được đụng bản lưu
      const changed = s.charId !== swChar && !!s.charId;
      const turnedOn = s.settings.autoEquip && !swOn;
      swChar = s.charId;
      swOn = s.settings.autoEquip;
      swScreen = s.screen;
      if (left || changed || turnedOn) this.sweepSoon(400);
    });
    if (swChar) this.sweepSoon(1500); // mở game với nhân vật đã lưu
    service.onEvent((e) => {
      if (e.type === 'domain') {
        const { type, ...rest } = e.event;
        this.logs.log.event('dom', { ev: type, ...trimData(rest) });
      }
      if (e.type === 'save.restored') this.toast('Dữ liệu lỗi đã được khôi phục từ bản sao lưu.', 'warn');
      if (e.type === 'save.error') {
        console.error('Lỗi bản lưu', e.message);
        errorLog.add(e.message);
        this.store.set({ error: SAVE_ERROR_TEXT });
      }
      if (e.type === 'save.newer') (this.store.set({ unsaved: true }), this.onNewer());
      if (e.type === 'domain' && e.event.type === 'character.levelUp') {
        const to = Number(e.event['to']);
        this.wornToast(`Lên cấp ${to}!`, 'level');
        this.bus.emit('levelUp', { level: to });
        this.sweepSoon(300); // EQ-AUTO-04: lên cấp → món đủ cấp trong balo tự mặc
        if (to >= 10) setTimeout(() => this.tutorial('pet'), 1500);
      }
      if (e.type === 'domain' && e.event.type === 'character.unlock' && String(e.event['unlock']).startsWith('pack_')) {
        const key = { pack_1: 'K (Gói I — thay kỹ năng nhập môn)', pack_2: 'L (Gói II)', pack_3: 'Space (Gói III)' }[String(e.event['unlock'])] ?? '';
        this.toast(`Mở khóa kỹ năng phím ${key}!`, 'level');
        this.revealPack(String(e.event['unlock']));
        setTimeout(() => this.character && this.bus.emit('characterChanged', this.character), 0); // nghi thức xong mà không lên cấp → cập nhật phím ngay
      }
      if (e.type === 'domain' && e.event.type === 'skill.upgraded' && Number(e.event['tier']) === 3) setTimeout(() => this.tutorial('runeSlot'), 400);
      if (e.type === 'domain' && e.event.type === 'character.unlock' && e.event['unlock'] === 'skill_k_intro') {
        this.toast('Mở khóa kỹ năng K!', 'level');
        setTimeout(() => this.tutorial('skillK'), 1200);
      }
    });
  }

  /**
   * 🧥 Tự mặc đồ (EQ-AUTO-01): sau mỗi lệnh thành công của bé đang chơi, món OWNED mới xuất hiện (nhặt rơi, mua, thưởng, đổi đồ)
   * mà hợp + tốt hơn hẳn thì mặc ngay (lệnh item.equip thường), món cũ về balo. Chỉ nhân vật của máy này; tắt ở Cài đặt.
   */
  /** EQ-AUTO-02: coach đang bật mà chưa xong bước 'equip' → bé phải tự học mặc đồ trước; ⏭ bỏ qua/xong equip thì chạy lại. */
  autoEquipPaused(): boolean {
    const st = this.coach.store.get();
    return (st.active && !st.done.includes('equip')) || (this.inGroup && this.store.get().screen === 'playing'); // tổ ≥ 2 bé: không tự đổi đồ giữa ván (K-545)
  }

  /** 🧥 Nút "Mặc đồ tốt nhất" trong Balo (EQ-AUTO-03): mặc mọi món OWNED trong balo theo đúng luật EQ-AUTO-01. Trả số món đã mặc. */
  async equipBest(): Promise<number> {
    const n = await this.equipSweep();
    if (!n) this.toast('🧥 ✔', 'info');
    this.bump();
    return n;
  }

  /** Đang ở màn ván có HUD đồ bay (#63). Bản thử 3D (`noVision`) không có HUD này nên giữ toast. */
  private get lootHud(): boolean {
    return this.store.get().screen === 'playing' && !this.noVision;
  }

  /** AC-103G-63-2/3: toast nhặt đồ, tự mặc, lên cấp chỉ hiện ngoài ván (trong ván đã có hình bay / hiệu ứng). */
  private wornToast(text: string, tone: Toast['tone'], item?: Toast['item']) {
    if (!this.lootHud) this.toast(text, tone, item);
  }

  private sweepSoon(ms: number) {
    const t = setTimeout(() => {
      this.sweepTimers.delete(t);
      this.autoSweep();
    }, ms);
    this.sweepTimers.add(t);
  }

  /**
   * EQ-AUTO-04: công tắc Tự mặc đồ bật → quét balo, mặc món tốt hơn (im lặng, chỉ toast từng món đã mặc) khi: lên cấp, vào nhân vật / mở game,
   * bật công tắc, nhận đồ từ đổi đồ (hook dispatch), ra khỏi ván. Chưa xong bước Mặc của coach (EQ-AUTO-02) thì chưa mặc.
   */
  autoSweep() {
    if (this.sweepRun || this.changing || !this.store.get().charId || !this.store.get().settings.autoEquip || this.autoEquipPaused()) return;
    this.sweepRun = this.equipSweep()
      .then((n) => n && this.bump())
      .catch(() => {})
      .finally(() => (this.sweepRun = null));
  }

  /** Quét balo: mặc mọi món OWNED chưa mặc mà hợp + tốt hơn hẳn (`item.equip` thường). Trả số món đã mặc. */
  private async equipSweep(): Promise<number> {
    const charId = this.store.get().charId;
    if (!charId) return 0;
    const svc = this.service;
    const v0 = svc.view(charId);
    if (!v0) return 0;
    const worn = new Set(Object.values(v0.character.equipment));
    const cand = [...v0.items.values()].filter((i) => i.state === 'OWNED' && !worn.has(i.id)).sort((a, b) => a.acquiredAt - b.acquiredAt).map((i) => i.id);
    let n = 0;
    for (const id of pickAutoEquips(this.content, v0.character, v0.items, cand, true, CLASS_KIT_LIVE, SET_TIER_LIVE)) {
      const r = await svc.dispatch({ type: 'item.equip', charId, requestId: newRequestId(), itemId: id });
      const it = svc.view(charId)?.items.get(id);
      if (r.ok && it) {
        n++;
        this.wornToast(`🧥 ${itemName(this.content, it)} · Cấp ${it.level}`, 'reward', { templateId: it.templateId, slot: it.slot });
      }
    }
    return n;
  }

  private hookAutoEquip() {
    const svc = this.service;
    const inner = svc.dispatch.bind(svc) as GameService['dispatch'];
    const owned = (charId: string) => {
      const v = svc.view(charId);
      return v ? new Set([...v.items.values()].filter((i) => i.state === 'OWNED').map((i) => i.id)) : null;
    };
    svc.dispatch = (async (cmd: Parameters<GameService['dispatch']>[0]) => {
      const skip = !this.store.get().settings.autoEquip || this.autoEquipPaused() || /^(item\.|sales\.|autosell\.|dev\.|cheat\.|character\.change)/.test(cmd.type) || cmd.charId !== this.store.get().charId;
      const before = skip ? null : owned(cmd.charId);
      const out = await inner(cmd);
      if (!out.ok || !before) return out;
      const v = svc.view(cmd.charId);
      if (!v) return out;
      const fresh = [...v.items.values()].filter((i) => i.state === 'OWNED' && !before.has(i.id)).sort((a, b) => a.acquiredAt - b.acquiredAt).map((i) => i.id);
      if (!fresh.length) return out;
      for (const id of pickAutoEquips(this.content, v.character, v.items, fresh, true, CLASS_KIT_LIVE, SET_TIER_LIVE)) {
        const r = await inner({ type: 'item.equip', charId: cmd.charId, requestId: newRequestId(), itemId: id });
        const it = svc.view(cmd.charId)?.items.get(id);
        if (r.ok && it) {
          this.wornToast(`🧥 ${itemName(this.content, it)} · Cấp ${it.level}`, 'reward', { templateId: it.templateId, slot: it.slot });
          this.bump();
        }
      }
      return out;
    }) as GameService['dispatch'];
  }

  /** Gắn nhật ký vào: lệnh domain (dispatch), đổi màn hình, lỗi. Không đổi kết quả lệnh. */
  private instrumentLog() {
    const log = this.logs.log;
    const svc = this.service;
    const orig = svc.dispatch.bind(svc) as GameService['dispatch'];
    svc.dispatch = (async (cmd: Parameters<GameService['dispatch']>[0]) => {
      if (!log.active) return orig(cmd);
      const t0 = performance.now();
      const { type, charId: _c, requestId: _r, ...params } = cmd;
      try {
        const out = await orig(cmd);
        log.event('cmd', {
          cmd: type,
          params: trimData(params),
          ok: out.ok ? 1 : 0,
          ms: Math.round(performance.now() - t0),
          ...(out.ok ? { events: out.events.map((x) => x.type), ...(out.replayed ? { replayed: 1 } : {}), result: trimData({ v: out.value }).v } : { err: out.error.code, msg: out.error.message }),
        });
        return out;
      } catch (e) {
        log.event('cmd', { cmd: type, params: trimData(params), ok: 0, err: 'THROW', msg: e instanceof Error ? e.message : String(e) });
        throw e;
      }
    }) as GameService['dispatch'];
    let prev = this.store.get().screen;
    this.store.subscribe((st) => {
      if (st.screen !== prev) {
        log.event('ui.screen', { from: prev, to: st.screen });
        prev = st.screen;
      }
    });
    errorLog.onAdd = (en) => log.event('err', { kind: en.kind, msg: en.msg, stack: en.stack.slice(0, 600), screen: en.screen });
  }

  /** Mở phiên nhật ký mới cho (nhân vật, màn). `levelId` vắng = chỉ mở nếu chưa có phiên của nhân vật này (vd. cửa hàng ở Căn cứ). */
  beginLog(charId: string, levelId?: string) {
    const log = this.logs.log;
    if (!log.enabled) return;
    if (!levelId && log.session && this.logChar === charId) return;
    if (levelId) this.bus.emit('levelLeave', undefined);
    const c = this.service.view(charId)?.character;
    this.logChar = charId;
    log.begin({
      app: LOG_APP_ID,
      ver: APP_VERSION,
      mode: import.meta.env.MODE === 'test' ? 'test' : import.meta.env.DEV ? 'dev' : 'prod',
      profile: log.profile,
      char: { id: charId, name: c?.name, classId: c?.classId, level: c?.level },
      level: { id: levelId ?? 'base', regionId: levelId ? this.content.levels.get(levelId)?.regionId : undefined },
      device: deviceInfo(),
      settings: { ...trimData({ ...this.store.get().settings, bindings: undefined, tutorialSeen: undefined, tutorialSeenBy: undefined }) },
    });
  }

  private logChar = '';

  get character(): CharacterRecord | undefined {
    const id = this.store.get().charId;
    return id ? this.service.view(id)?.character : undefined;
  }

  async boot() {
    this.startBreakTimer();
    // K-260101-111: đổi «giảm chuyển động» trong cài đặt máy lúc đang mở app → theo ngay, nếu công tắc trong game chưa ai chọn.
    globalThis.matchMedia?.(REDUCE_MOTION_QUERY).addEventListener?.('change', () => {
      const settings = this.store.get().settings;
      if (!settings.reduceMotionChosen) this.store.set({ settings: { ...settings, reduceMotion: systemReducedMotion() } });
    });
    globalThis.document?.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') void this.flushPlaytime();
      else void this.syncAccounts(); // quay lại tab: lấy bản mới hơn từ máy chủ (không đụng khi đang trong ván)
    });
    globalThis.addEventListener?.('online', () => void this.refreshCharacters().then(() => this.syncAccounts())); // có mạng lại: nhận ID còn thiếu + đồng bộ
    await this.service.init();
    await this.refreshCharacters();
    this.store.set({ screen: 'title' });
    void this.syncAccounts(); // mở app: GET theo ID
    setInterval(() => void this.syncAccounts(), 60_000); // máy đứng yên ở sảnh/menu vẫn biết mình bị đá (canApplySync chặn khi đang trong ván)
  }

  /** Chỉ ghi đè nhân vật từ máy chủ ở sảnh / Làng, không giữa ván. */
  private canApplySync = () => ['title', 'base'].includes(this.store.get().screen);
  private syncing = false;
  /** Đồng bộ mọi nhân vật theo ID (mới hơn thắng hai chiều); offline thì bỏ qua. */
  async syncAccounts() {
    if (this.practiceBack || this.syncing || !(this.accounts instanceof SyncedAccountStore)) return;
    this.syncing = true;
    try {
      let pulled = false;
      for (const c of this.store.get().characters) if ((await this.accounts.sync(c.id, this.canApplySync)) === 'pulled') pulled = true;
      const cur = this.store.get().charId;
      if (pulled && cur && this.store.get().screen === 'base') {
        await this.service.openCharacter(cur);
        this.bump();
      }
    } finally {
      this.syncing = false;
    }
  }
  /** Chọn người chơi ở sảnh: kéo bản mới hơn của đúng ID đó về trước khi mở (tối đa 3 giây, offline bỏ qua). */
  private async pullFor(charId: string): Promise<boolean> {
    if (this.service.newerData) return (this.onNewer(), true); // chọn nhân vật: nhắc 🔄 lại
    if (!(this.accounts instanceof SyncedAccountStore)) return true;
    // F-6: đã biết bị lấy chỗ (từ giữa ván) thì mọi cửa vào mới (Làng, mê cung, căn cứ, chơi tiếp) đều về màn đầu; ván đang dở giữ nguyên.
    if (await this.accounts.away(charId)) {
      if (this.store.get().screen !== 'title') await this.quitToTitle();
      return false;
    }
    if (this.store.get().screen !== 'title') return true;
    // false = máy khác đã lấy chỗ: không vào bằng bản trên máy, màn chọn bé đưa về nhập ID (AC-103ID-2-2).
    return (await Promise.race([this.accounts.sync(charId, this.canApplySync), new Promise((ok) => setTimeout(ok, 3000))])) !== 'kicked';
  }

  async refreshCharacters() {
    const characters = (await this.service.listCharacters()).sort((a, b) => b.updatedAt - a.updatedAt);
    this.store.set({ characters });
    for (const c of characters) await this.accounts.ensure(c.id, c.name).catch(() => {}); // save cũ tự được cấp ID, không đụng dữ liệu
    if (this.accounts instanceof SyncedAccountStore) for (const c of characters) void this.accounts.push(c.id); // đồng bộ lên máy chủ (bỏ qua khi offline)
    // Tóm tắt từng người chơi (mở dữ liệu từng nhân vật: trang bị, mê cung dở). Lỗi một người không chặn danh sách.
    const accounts: Record<string, AccountSummary> = {};
    for (const c of characters) {
      try {
        accounts[c.id] = accountSummary(this.content, await this.service.openCharacter(c.id));
      } catch {
        // bỏ qua — thẻ vẫn hiện thông tin cơ bản
      }
    }
    this.store.set({ accounts });
  }

  /** Lỗi tên khi đăng ký (trống / trùng người chơi đã có), null = dùng được. */
  nameProblem(name: string): string | null {
    return nameProblem(name, this.store.get().characters);
  }

  async createCharacter(input: NewCharacterInput) {
    const problem = this.nameProblem(input.name);
    if (problem) throw new Error(problem);
    const c = await this.service.createCharacter(input, { starterKit: true });
    await this.refreshCharacters(); // cấp ID luôn ở đây
    return c;
  }

  /** Xóa người chơi và toàn bộ tiến độ (sao lưu trước khi xóa để còn đường lui). */
  async deleteAccount(charId: string) {
    await this.service.backupNow().catch(() => {}); // cũng là lần kiểm: tab khác vừa nâng dữ liệu thì kho đóng băng ở đây
    // Dữ liệu trên máy mới hơn app: xoá không lưu được, mà ID / PIN thì mất thật → không làm.
    if (this.service.newerData) return this.onNewer();
    await this.service.deleteCharacter(charId);
    await this.pins.clear(charId);
    await this.accounts.clear(charId);
    const by = { ...this.store.get().settings.tutorialSeenBy };
    delete by[charId];
    this.updateSettings({ tutorialSeenBy: by });
    await this.refreshCharacters();
  }

  /** Cộng thời gian chơi chưa ghi vào nhân vật đang chơi. */
  private pendingPlayMs = 0;
  async flushPlaytime() {
    if (this.practiceBack) return; // đang thử: giữ trong bộ nhớ, ghi sau khi ra
    const charId = this.store.get().charId;
    const ms = Math.min(3_600_000, Math.round(this.pendingPlayMs));
    this.pendingPlayMs = 0;
    if (!charId || ms < 1000) return;
    await this.service.dispatch({ type: 'character.playtime', charId, requestId: newRequestId(), ms }).catch(() => {});
  }

  /** Mê cung đang chơi dở của nhân vật (1 lượt / nhân vật). */
  activeMaze(charId: string) {
    return this.service.view(charId)?.mazes.get(ACTIVE_MAZE);
  }

  async saveMaze(levelId: string, runId: string, state: unknown) {
    const charId = this.store.get().charId;
    // Phòng Thử không có lượt dở: bản 3D ghi lúc đóng, sau khi chế độ thử đã tắt → chặn ngay đây (che cả 2D lẫn 3D).
    if (!charId || levelId === PRACTICE_ID || isShortRun(levelId)) return; // màn ngắn Đợt 2 không lưu lượt dở
    // Bước chuỗi của ván (và đã làm xong chưa) đi theo lượt dở: tải lại rồi chơi tiếp vẫn nhận thưởng chuỗi.
    const chain = this.chainRuns.get(levelId);
    const saved = chain && state && typeof state === 'object' ? { ...state, chain: { ...chain, done: this.chainDone.has(levelId) } } : state;
    await this.service.dispatch({ type: 'maze.save', charId, requestId: newRequestId(), mazeKey: ACTIVE_MAZE, levelId, seed: levelId, runId, state: saved });
  }

  async endMaze() {
    const charId = this.store.get().charId;
    if (charId) await this.service.dispatch({ type: 'maze.end', charId, requestId: newRequestId(), mazeKey: ACTIVE_MAZE });
  }

  async resumeMaze(charId: string) {
    if (!(await this.pullFor(charId))) return;
    await this.service.openCharacter(charId);
    const m = this.activeMaze(charId);
    // K-260101-331: lượt dở loại máy này không dựng được (lùi bản, lưu từ máy mới hơn) → bỏ lượt đó (`play` mới tự xoá), không ném lỗi trong ván.
    if (!m || !canOpenRun(this.content, m.levelId)) return this.play(charId);
    return this.play(charId, m.levelId, { runId: m.runId, state: m.state });
  }

  /** Số lần đã vào ván chung: lượt `play` đang chờ mà bé đã được đưa vào ván thì thôi (AC-101-6-10). */
  private partySeq = 0;

  /** Đang mở một ván thật (còn chờ đọc / ghi): không cho chen vào Phòng Thử. */
  private starting = 0;
  private async whileStarting(open: () => Promise<void>) {
    this.starting++;
    try {
      await open();
    } finally {
      this.starting--;
    }
  }

  play(charId: string, levelId = 'forest_01', resume?: { runId: string; state: unknown }, at?: Spot) {
    return this.whileStarting(() => this.openLevel(charId, levelId, resume, at));
  }

  private async openLevel(charId: string, levelId: string, resume?: { runId: string; state: unknown }, at?: Spot) {
    const seq = this.partySeq;
    this.leavePractice();
    this.endParty(levelId === 'village'); // ván chung thoát về làng: giữ phòng cho sảnh
    if (!(await this.pullFor(charId))) return;
    await this.service.openCharacter(charId);
    if (seq !== this.partySeq) return;
    this.store.set({ inVillage: false });
    if (resume) {
      const sc = (resume.state as { chain?: { id?: unknown; step?: unknown; done?: unknown } } | null)?.chain;
      if (sc && typeof sc.id === 'string' && typeof sc.step === 'number') {
        this.chainRuns.set(levelId, { id: sc.id, step: sc.step });
        if (sc.done === true) this.chainDone.add(levelId);
      }
    }
    const savedRun = !!this.activeMaze(charId);
    // Bắt đầu màn mới thì bỏ lượt dở cũ (người chơi đã chọn hành trình khác). Vào làng thì giữ lượt dở.
    if (!resume && levelId !== 'village' && !isShortRun(levelId) && savedRun) {
      await this.service.dispatch({ type: 'maze.end', charId, requestId: newRequestId(), mazeKey: ACTIVE_MAZE });
    }
    // US-M4X-02: cờ cổng chờ gắn với lượt dở — chỉ bỏ khi lượt dở cũng bị bỏ (hoặc không có); màn ngắn giữ lượt dở → giữ cờ.
    if (levelId !== 'village') {
      this.runGates = [];
      if (dropGatesOnStart(isShortRun(levelId) ? 'short' : 'solo', { resume: !!resume, savedRun })) await this.leaveRegion(charId, false);
    }
    const level = this.content.levels.get(levelId);
    this.run = { levelName: level?.name ?? 'Mê cung', timeMs: 0, exp: 0, gold: 0, defeated: 0, chests: 0, rescues: 0 };
    this.runStart = performance.now();
    this.beginLog(charId, levelId);
    this.store.set({ screen: 'playing', charId, levelId, summary: null });
    this.telemetry.startRun(levelId);
    this.leavePractice(); // lưới chống kẹt: ván thật bắt đầu thì chế độ thử chắc chắn đã tắt
    this.bus.emit('startLevel', { charId, levelId, resume, ...(at ? { at } : {}) });
  }

  /** Vào ván chơi chung (từ sảnh LAN): cùng màn + hạt giống do host chọn; không đụng lượt chơi dở một mình của bé. */
  playParty(ctx: PartyContext, charId: string) {
    return this.whileStarting(() => this.openParty(ctx, charId));
  }

  private async openParty(ctx: PartyContext, charId: string) {
    this.leavePractice();
    this.endParty();
    this.partySeq++;
    this.party = ctx;
    ctx.session.play(charId); // K-260101-307: thưởng của ván thuộc nhân vật vào màn
    const d = globalThis.document;
    if (d && typeof window !== 'undefined') this.partyLife = watchPageLifecycle(ctx.session, d, window, () => d.hidden);
    await this.service.openCharacter(charId);
    {
      // Chuỗi Lời Nhắn trong ván chung: mỗi máy tự xét chuỗi của chính bé (host đưa bước chuỗi của host vào id màn).
      const lv = ctx.info.start.level;
      const region = /^gen:([a-z_]+):/.exec(lv)?.[1];
      this.chainDone.delete(lv);
      const me = this.service.view(charId)?.character; // store.charId chưa gán ở bước này
      this.trackChain(lv, region && me ? activeChain(this.content, me, region) : null);
    }
    this.store.set({ inVillage: ctx.info.start.level === 'village' }); // làng chung: menu/balo đóng lại về làng
    // US-M4X-02: ván chung không đụng lượt dở một mình → chỉ bỏ cờ chờ khi không có lượt dở.
    this.runGates = [];
    if (dropGatesOnStart('party', { resume: false, savedRun: !!this.activeMaze(charId) })) await this.leaveRegion(charId, false);
    const levelId = ctx.info.start.level;
    const level = this.content.levels.get(levelId);
    this.run = { levelName: level?.name ?? 'Mê cung', timeMs: 0, exp: 0, gold: 0, defeated: 0, chests: 0, rescues: 0 };
    this.runStart = performance.now();
    this.beginLog(charId, levelId);
    this.store.set({ screen: 'playing', charId, levelId, summary: null });
    this.telemetry.startRun(levelId);
    this.leavePractice();
    this.bus.emit('startLevel', { charId, levelId });
  }

  /** K-199 L-2: phòng đã sang ván mới mà máy này còn ở ván cũ → giữ phiên, vào ván mới. */
  async nextParty(charId: string) {
    const s = this.party?.session;
    if (!s) return;
    const { createPartyContext } = await import('@/party/context');
    if (this.party?.session !== s) return;
    this.endParty(true); // ván cũ đã đóng, phiên ở lại phòng
    this.releaseKeptLobby();
    const ctx = createPartyContext(s);
    if (ctx) await this.playParty(ctx, charId);
    else {
      this.lobbySess = s;
      this.followKept(s);
      await this.enterVillage(charId);
    }
  }

  /** Rời ván chơi chung (hết màn, về làng, thoát): ngắt kết nối LAN. */
  endParty(keepRoom = false) {
    const p = this.party;
    this.party = null;
    this.partyLife?.();
    this.partyLife = null;
    if (!p) {
      if (!keepRoom) this.dropLobbySession();
      return;
    }
    this.dropLobbySession();
    p.close(keepRoom);
    if (keepRoom && p.returned) {
      this.lobbySess = p.session;
      this.store.set({ partyAutoOpen: true }); // mở Hành trình → sảnh tự mở lại
      this.lobbyKeepTimer = setTimeout(() => this.dropLobbySession(), LOBBY_KEEP_MS);
      this.followKept(p.session);
    }
  }

  private keptOff: (() => void) | null = null;
  private joining = false;

  /**
   * AC-101-6-10 (PD-954): khách về Làng riêng mà còn giữ phòng vẫn nghe phiên; ván kế có bé trong nhóm thì đưa vào luôn.
   * Màn thắng và sảnh tự lo việc của chúng; bé đã rời phòng / vào màn một mình thì phiên đã bỏ.
   */
  private followKept(s: LanSession) {
    this.keptOff?.();
    const check = () => {
      if (this.lobbySess !== s) return off();
      if (this.canJoinKept(s)) void this.joinKept(s);
    };
    const offRoom = s.subscribe(check);
    const offStore = this.store.subscribe(check);
    const off = () => (offRoom(), offStore());
    this.keptOff = off;
  }

  private canJoinKept(s: LanSession): boolean {
    const { levelId, screen } = this.store.get();
    const r = s.room;
    return levelId === 'village' && screen !== 'title' && screen !== 'loading' && screen !== 'victory' && r.phase === 'started' && !!r.startInfo && r.party.includes(r.me);
  }

  private async joinKept(s: LanSession) {
    if (this.joining) return;
    this.joining = true;
    try {
      const { createPartyContext } = await import('@/party/context');
      await this.changingDone; // đang đổi nghề: xong (cả Làng dựng lại) rồi mới vào
      const charId = this.store.get().charId;
      if (!charId || this.lobbySess !== s || !this.canJoinKept(s)) return;
      this.sendHero(s); // đồ có thể vừa đổi ở Làng
      const ctx = createPartyContext(s);
      if (!ctx) return;
      this.releaseKeptLobby();
      this.closeVillageOverlays();
      await this.playParty(ctx, charId);
    } finally {
      this.joining = false;
    }
  }

  /** Khung không theo `screen`: đóng mà không chạy việc "sau khi đóng" (không nhận thưởng / vào màn thay bé). */
  private closeVillageOverlays() {
    this.dialogueDone = null;
    this.dialogueChoose = null;
    this.store.set({ dialogue: null, parentOpen: false, bossPick: null, tutorial: null, packReveal: null, ending: null });
    questBoard.close();
    charPanel.close();
    mapFull.close();
    infoCard.close();
    friendPick.close();
  }

  /** Hồ sơ + tóm tắt nhân vật đang chọn cho phòng giữ lại (đi trong một tin `hello`). */
  private sendHero(s: LanSession) {
    const charId = this.store.get().charId;
    const view = charId ? this.service.view(charId) : undefined;
    if (!view) return;
    const c = view.character;
    const old = s.room.members.find((m) => m.seat === s.room.me)?.hero ?? s.hero;
    const { n, lk: _lk, ...keep } = old ?? {}; // HP-4: `lk` theo bé sau khi đổi, không giữ của lần trước
    // A4: tên theo bé đang chơi (phòng có thể giữ từ bé trước); đang ẩn tên thì vẫn không gửi.
    s.setHero({ ...keep, ...(n === undefined ? {} : { n: c.name.slice(0, 12) }), cls: c.classId, g: c.gender === 'female' ? 'f' : 'm', lv: Math.max(1, Math.min(999, c.level)), ...lookOf(c) }, buildSummary(this.content, c, view.items));
  }

  /** Phiên phòng của bé đang chờ ⏳ ở làng riêng (cờ `party6`, AC-092-11-6); `partyWait` = true khi có. */
  get waitSession(): LanSession | null {
    return this.waitSess;
  }
  private waitSess: LanSession | null = null;
  private waitOff: (() => void) | null = null;

  /**
   * Tổ 6 (K-251229-368, AC-092-11-6): bé chờ ⏳ không vào ván mà về LÀNG RIÊNG trên máy mình (World cục bộ như chơi một mình), vẫn giữ phiên phòng.
   * Tới lượt (host gửi `start` / `seat` có bé) thì vào ván như cũ; phòng đóng hoặc bé rời làng thì bỏ phiên.
   */
  async waitInVillage(s: LanSession, charId: string) {
    this.endWait(false);
    this.waitSess = s;
    this.store.set({ partyWait: true });
    await this.play(charId, 'village');
    const check = () => {
      if (this.waitSess !== s) return;
      const r = s.room;
      if (r.phase === 'started' && r.startInfo) {
        void import('@/party/context').then(({ createPartyContext }) => {
          if (this.waitSess !== s) return;
          const ctx = createPartyContext(s);
          if (!ctx) return;
          this.endWait(false);
          void this.playParty(ctx, charId);
        });
      } else if (r.phase !== 'lobby') this.endWait(true);
    };
    const offRoom = s.subscribe(check);
    const offStore = this.store.subscribe((st) => {
      if (st.screen === 'title' || st.levelId !== 'village') this.endWait(true); // tạm dừng / balo / trạm giữa làng vẫn giữ phòng
    });
    this.waitOff = () => (offRoom(), offStore());
  }

  /** Thôi chờ: bỏ lắng nghe; `leave` = rời phòng luôn (bé ra khỏi làng / phòng đóng). */
  private endWait(leave: boolean) {
    const s = this.waitSess;
    this.waitOff?.();
    this.waitOff = null;
    this.waitSess = null;
    if (!s) return;
    this.store.set({ partyWait: false });
    if (leave) s.leave();
  }

  /** Sảnh nhận phiên đang giữ (một lần; sai loại đường nối thì bỏ). */
  takeLobbySession(kind: string): LanSession | null {
    const s = this.lobbySess;
    if (!s) return null;
    if (this.lobbyKeepTimer) clearTimeout(this.lobbyKeepTimer);
    this.lobbyKeepTimer = null;
    this.lobbySess = null;
    if (s.kind !== kind || s.room.phase !== 'lobby') {
      s.leave();
      return null;
    }
    this.openLobby = s;
    return s;
  }

  /** PARTY-NEXT-01: phiên sảnh đang giữ sau ván chung (không lấy ra) — màn thắng dùng để "Chơi tiếp" cả đội. */
  get keptLobby(): LanSession | null {
    return this.lobbySess;
  }
  /** PARTY-NEXT-01: giao phiên đang giữ cho ván kế (không ngắt kết nối): `playParty` sau đó nhận phiên này. */
  releaseKeptLobby(): LanSession | null {
    const s = this.lobbySess;
    if (this.lobbyKeepTimer) clearTimeout(this.lobbyKeepTimer);
    this.lobbyKeepTimer = null;
    this.lobbySess = null;
    this.store.set({ partyAutoOpen: false });
    return s;
  }

  private dropLobbySession() {
    if (this.lobbyKeepTimer) clearTimeout(this.lobbyKeepTimer);
    this.lobbyKeepTimer = null;
    if (!this.lobbySess) return;
    this.lobbySess.leave();
    this.lobbySess = null;
    this.store.set({ partyAutoOpen: false });
  }

  /** Phòng Thử (US-100-6): chỗ quay về. Khác null = đang thử; chế độ thử của dịch vụ chặn mọi đường ghi. */
  private practiceBack: { screen: Screen; levelId: string | null; inVillage: boolean; at?: Spot } | null = null;
  private enteringPractice = false;
  /** Cảnh đang chơi trả lời chỗ bé đứng, để ra khỏi phòng thử thì về đúng chỗ. */
  heroSpot: (() => Spot | null) | null = null;
  /** Cảnh đang dựng trả lời: ván còn dở không, và ghi xong những gì nó còn nợ (⭐ gửi lúc đóng cảnh). */
  sceneRun: { open: () => boolean; settle: () => Promise<unknown> } | null = null;
  get inPractice() {
    return !!this.practiceBack;
  }
  get practiceFromVillage() {
    return this.practiceBack?.levelId === 'village';
  }

  /**
   * Vào Phòng Thử (hoặc đổi nghề đang thử khi đã ở trong). Không có nút nào gọi cho tới DN-10 / DN-12; cờ `HERO_GATE.live` tắt = không vào.
   * Không đi đường `play()`: đường đó bỏ lượt mê cung dở. Trả false = không đổi gì.
   */
  async enterPractice(choice: { classId?: ClassId; lane?: string; slots?: readonly (string | null)[] } = {}): Promise<boolean> {
    const { charId, screen, inVillage } = this.store.get();
    if (!HERO_GATE.live || !charId || this.enteringPractice || this.starting || this.service.changingHero) return false;
    // Giữa một ván thì không, kể cả đang mở balo / cài đặt / Căn cứ phía trên ván: xét ván còn dở, không chỉ tên màn.
    const inRun = !this.practiceBack && (((screen === 'playing' || screen === 'paused') && !inVillage) || !!this.sceneRun?.open());
    if (inRun) {
      this.toast('🔒', 'warn');
      return false;
    }
    // PD-950: đang ở cùng bạn (tổ, làng chung, chờ ⏳, giữ chỗ trong sảnh) thì khoá: vào phòng thử là rời bạn.
    if (this.tryLock()) {
      this.toast('🔒', 'warn');
      return false;
    }
    const real = this.practiceBack ? undefined : this.character;
    this.enteringPractice = true;
    try {
      const own = real?.classId ?? this.service.view(charId)?.character.classId;
      const classId = choice.classId ?? own;
      if (!classId || this.party || this.waitSess || this.store.get().charId !== charId) return false;
      // Nghề chưa mở không thử được (AC-100-9-2). `own` khi đang thử là nghề thử trước đó, đã qua cửa này.
      if (classId !== own && HERO_GATE.locked.has(classId)) return false;
      // Cảnh cũ đóng sau khi chế độ thử đã bật (cửa chặn nuốt mọi lệnh) → ghi xong phần nó nợ trước.
      if (!this.practiceBack) await this.sceneRun?.settle();
      if (this.starting || this.service.changingHero || this.party || this.waitSess || this.store.get().charId !== charId) return false;
      const back = this.practiceBack ?? this.whereNow();
      this.service.startTrial(charId, (view) => practiceView(this.content, view, classId, choice.lane, choice.slots));
      this.practiceBack = back;
    } finally {
      this.enteringPractice = false;
    }
    this.store.set({ screen: 'playing', levelId: PRACTICE_ID, inVillage: false, summary: null });
    this.bus.emit('startLevel', { charId, levelId: PRACTICE_ID });
    return true;
  }

  private holdStart = false;
  /** Cảnh vừa dựng hỏi một lần: có phải đứng yên vì còn bảng phía trên không (bảng đã đóng thì thôi). */
  takeStartHold() {
    const hold = this.holdStart && this.store.get().screen !== 'playing';
    this.holdStart = false;
    return hold;
  }

  private whereNow() {
    const { screen, levelId, inVillage } = this.store.get();
    return { screen, levelId, inVillage, ...(inVillage ? { at: this.heroSpot?.() ?? undefined } : {}) };
  }

  /** Ra khỏi Phòng Thử: nhân vật thật y nguyên, về đúng chỗ cũ. */
  async exitPractice() {
    const back = this.practiceBack;
    const { charId } = this.store.get();
    if (!back || !charId) return;
    this.leavePractice();
    // Cảnh Làng dựng sau lệnh dừng bên dưới và tự bỏ dừng → dặn nó đứng yên nếu về một bảng.
    this.holdStart = back.levelId === 'village' && back.screen !== 'playing';
    if (back.levelId === 'village') await this.play(charId, 'village', undefined, back.at);
    else this.bus.emit('quitToTitle', undefined); // không có cảnh nào phía sau màn cũ: chỉ dọn cảnh phòng thử
    if (back.levelId === 'village' && this.store.get().screen === 'title') return; // không dựng lại được (bé bị lấy chỗ)
    this.store.set({ screen: back.screen, levelId: back.levelId, inVillage: back.inVillage });
    if (back.levelId === 'village' && back.screen !== 'playing') this.bus.emit('pause', undefined);
  }

  /** Mọi đường rời màn đều qua đây: tắt chế độ thử trước khi đọc / ghi gì của nhân vật thật. */
  private leavePractice() {
    if (!this.practiceBack) return;
    this.practiceBack = null;
    this.service.endTrial();
  }

  /** PD-950: «Thử» khoá khi bé đang ở cùng bạn, kể cả ở sảnh phòng chưa bắt đầu. */
  tryLock(): boolean {
    return !!(this.party || this.waitSess || (this.lobbySess ?? this.openLobby)?.room);
  }

  /** Vì sao nút Đổi nghề đang khoá (null = đổi được). Giao diện (DN-10) và `changeHero` dùng chung. */
  changeLock(): ChangeLock | null {
    const charId = this.store.get().charId;
    const c = this.character;
    return changeLock({
      inParty: !!this.party,
      waiting: !!this.waitSess,
      room: (this.lobbySess ?? this.openLobby)?.room,
      activeRun: !!charId && !!this.activeMaze(charId),
      holding: this.tradeOpen || (!!c && heldItemIds(c).size > 0),
    });
  }

  /**
   * DN-6 (TECH-100 4): đổi nghề / bé / giới. Thứ tự: lệnh → hồ sơ phòng → đẩy lên máy chủ → dựng lại Làng.
   * Lệnh không biết bé đang ở trong phòng, nên phải chặn ở đây (PD-787). Trả false = không đổi gì.
   */
  async changeHero(choice: { classId?: ClassId; kid?: Kid; gender?: Gender }): Promise<boolean> {
    const { charId } = this.store.get();
    if (!HERO_GATE.live || !charId || this.changing) return false;
    this.changing = true;
    let done!: () => void;
    this.changingDone = new Promise((r) => (done = r));
    try {
      for (const t of this.sweepTimers) clearTimeout(t);
      this.sweepTimers.clear();
      await this.sweepRun; // đang quét dở thì cho xong bằng nghề cũ rồi mới cất bộ
      // Màn đọc SAU khi chờ: trong lúc chờ bé có thể đã rời Làng.
      const now = this.store.get();
      if (now.charId !== charId) return false;
      return await this.applyHero(charId, now.levelId ?? '', choice);
    } finally {
      this.changing = false;
      done();
    }
  }

  private async applyHero(charId: string, levelId: string, choice: { classId?: ClassId; kid?: Kid; gender?: Gender }): Promise<boolean> {
    if (this.changeLock()) {
      this.toast('🔒', 'warn');
      return false;
    }
    const r = await this.cmd<ChangeHeroResult>('character.change', { classId: choice.classId, kid: choice.kid, gender: choice.gender, levelId });
    if (!r) return false;
    if (!r.changed) return true;
    const view = this.service.view(charId)!;
    const c = view.character;
    this.store.set((s) => ({ characters: s.characters.map((x) => (x.id === charId ? c : x)), accounts: { ...s.accounts, [charId]: accountSummary(this.content, view) } }));
    // Phòng giữ lại: hồ sơ và tóm tắt của cùng nghề đi trong một tin `hello`.
    const held = this.lobbySess ?? this.openLobby; // sảnh đang mở thì phiên nằm ở `openLobby`
    if (held?.room) this.sendHero(held);
    if (this.accounts instanceof SyncedAccountStore) void this.accounts.push(charId);
    // Dựng lại cảnh thay vì vá hình tại chỗ (TECH-100 4).
    // Hình đang nạp dở thì chờ nốt (dựng lại giữa chừng là tải lại từ đầu); trần 5 s để lỗi mạng không treo màn.
    await Promise.race([this.heroArtReady, new Promise((done) => setTimeout(done, 5000))]);
    // A3: trong lúc ghi lệnh bé có thể đã vào ván chung / đang chờ ⏳; `play` lúc này sẽ đóng ván đó.
    if (this.store.get().inVillage && this.store.get().charId === charId && !this.party && !this.waitSess) {
      this.standAtPad = this.store.get().screen === 'classpad';
      await this.play(charId, 'village');
      if (this.store.get().screen !== 'title') this.store.set({ inVillage: true });
    }
    return true;
  }

  /** Gửi lệnh của nhân vật đang chọn; lỗi → thông báo tiếng Việt. Trả kết quả hoặc null. */
  async cmd<R = unknown>(type: string, params: Record<string, unknown> = {}): Promise<R | null> {
    const charId = this.store.get().charId;
    if (!charId) return null;
    const gear = type === 'item.equip' || type === 'item.unequip';
    const setsNow = () => {
      const v = this.service.view(charId);
      return v ? equipmentBonuses(this.content, v.character, v.items, SET_TIER_LIVE).sets : [];
    };
    const before = gear ? setsNow() : [];
    const out = await this.service.dispatch<R>({ type, charId, requestId: newRequestId(), ...params });
    if (!out.ok) {
      if (out.error.code !== 'TRIAL') this.toast(out.error.message, 'warn');
      return null;
    }
    if (type === 'item.equip') this.coach.signal('equip');
    if (gear) this.warnSetDrop(setDrops(before, setsNow()));
    this.bump();
    return out.value;
  }

  /** Bật chế độ kiểm thử bằng mã (meta.cheatUnlockCode, mặc định "MECUNG"). */
  enableCheats(code: string): boolean {
    const ok = code.trim().toUpperCase() === this.content.cheatUnlockCode.toUpperCase();
    if (ok) this.updateSettings({ cheats: true });
    return ok;
  }

  toggleCheatConsole(open = !this.store.get().cheatOpen) {
    if (!this.store.get().settings.cheats) return;
    if (open && this.store.get().screen === 'playing') this.bus.emit('pause', undefined);
    if (!open && this.store.get().screen === 'playing') this.bus.emit('resume', undefined);
    this.store.set({ cheatOpen: open });
    // Nhả bàn phím của Phaser khi đang gõ lệnh (Phaser chặn W/A/S/D/E… để điều khiển).
    this.bus.emit('cheat', { op: 'console', arg: open ? 1 : 0 });
  }

  /** Chạy một dòng cheat; trả các dòng kết quả để hiện trong bảng. */
  async runCheat(line: string): Promise<string[]> {
    if (!this.store.get().settings.cheats) return ['Chưa bật chế độ kiểm thử (Cài đặt → nhập mã).'];
    const c = this.character;
    const actions = parseCheat(this.content, line, c?.classId ?? 'guardian', c?.level ?? 1);
    const out: string[] = [];
    for (const a of actions) {
      if (a.kind === 'help') out.push(...CHEAT_HELP.map((h) => `${h.cmd} — ${h.desc}`));
      else if (a.kind === 'error') out.push(`⚠ ${a.message}`);
      else if (a.kind === 'maze') {
        if (this.store.get().screen !== 'playing' && this.store.get().screen !== 'paused') out.push('⚠ Lệnh này chỉ dùng khi đang trong mê cung.');
        else {
          this.bus.emit('cheat', { op: a.op, arg: a.arg });
          out.push(`✓ ${a.op}${a.arg !== undefined ? ' ' + a.arg : ''}`);
        }
      } else {
        const r = await this.cmd<{ done: string[] }>('cheat.apply', { ops: a.ops });
        if (r) out.push(...r.done.map((d) => `✓ ${d}`));
        else out.push('⚠ Không thực hiện được (xem thông báo).');
      }
    }
    return out;
  }

  bump() {
    this.store.set((s) => ({ rev: s.rev + 1 }));
    this.emitCharacter();
  }

  /** Căn cứ (giữa các hành trình): balo, cửa hàng, xưởng. Làng thật ở E12. */
  async openBase(charId: string, tab: BaseTab = 'bag') {
    if (!(await this.pullFor(charId))) return;
    await this.service.openCharacter(charId);
    this.beginLog(charId);
    this.logs.log.event('ui.base', { tab });
    if (tab === 'shop') {
      this.telemetry.bump('shopOpens');
      setTimeout(() => this.tutorial('shop'), 300);
    }
    if (tab === 'craft') setTimeout(() => this.tutorial('workshop'), 300);
    if (this.store.get().inVillage) this.bus.emit('pause', undefined);
    this.store.set({ screen: 'base', charId, baseTab: tab });
  }

  closeBase() {
    this.backToVillageOr('title');
  }

  /** Đóng menu: đang ở làng thì quay lại làng (chạy tiếp), không thì về `fallback`. */
  backToVillageOr(fallback: Screen) {
    if (this.store.get().inVillage) {
      this.store.set({ screen: 'playing' });
      this.emitCharacter();
      this.bus.emit('resume', undefined);
    } else this.store.set({ screen: fallback });
  }

  /** Vào làng (hub giữa các hành trình). */
  async enterVillage(charId: string) {
    this.restDismiss();
    await this.play(charId, 'village');
    if (this.party) return; // đã được đưa vào ván chung trong lúc Làng đang dựng
    if (this.store.get().screen === 'title') return; // không vào được (bé bị máy khác lấy chỗ, AC-103ID-2-2)
    this.store.set({ inVillage: true });
    this.offerPendingBossPick(1500);
  }

  openJourneys(regionId?: string) {
    this.bus.emit('pause', undefined);
    this.store.set({ screen: 'journeys', ...(regionId ? { journeyRegion: regionId } : {}) });
  }

  /** Chơi cùng từ bảng Tạm dừng (DES-BAG-01 §3.3): lưu mê cung đang chơi (không hỏi xác nhận) rồi mở thẳng sảnh với vùng của mê cung. Thoát sảnh → Hành trình có thẻ "Tiếp tục mê cung đang dở". Trận boss không lưu giữa trận → không cho. */
  async openPartyFromMaze() {
    const st = this.store.get();
    const levelId = st.levelId ?? '';
    if (st.screen !== 'paused' || !st.charId || this.party || levelId.startsWith('boss:') || isShortRun(levelId)) return;
    this.bus.emit('saveNow', undefined);
    await this.flushPlaytime();
    const regionId = this.content.levels.get(levelId)?.regionId ?? (levelId.startsWith('gen:') ? levelId.split(':')[1] : undefined);
    this.store.set({ partyAutoOpen: true, ...(regionId ? { journeyRegion: regionId } : {}), screen: 'journeys' });
  }

  openHelp() {
    if (this.store.get().screen === 'playing') this.bus.emit('pause', undefined);
    this.store.set({ screen: 'help' });
  }

  /** EP01 (bible 12.2): gặp những người đã cứu ở làng rồi đặt la bàn lên bàn bản đồ của Bác Lâm (mã NPC làng; tên đọc từ npcs.json). */
  private static readonly EPILOGUE_NPCS = ['bao', 'thiet', 'da'] as const;

  /** Tên NPC theo mã làng (npcs.json — đổi trong file cấu hình). */
  npcLabel(id: string): string {
    return this.content.npcs.get(id)?.name ?? id;
  }

  /** EP01 đang nhận được (đã qua Cổng Bình Minh, chưa làm). */
  epilogue(): StoryQuest | null {
    const c = this.character;
    const q = [...this.content.storyById.values()].find((x) => x.kind === 'epilogue');
    return c && q && storyStatus(this.content, c, q) === 'available' ? q : null;
  }

  epilogueMet(q: StoryQuest): string[] {
    const c = this.character;
    return App.EPILOGUE_NPCS.filter((n) => c?.flags[storyMarkFlag(q.id, n)]);
  }

  private async epilogueMeet(npcId: string) {
    const ep = this.epilogue();
    const c = this.character;
    if (!ep || !c || !(App.EPILOGUE_NPCS as readonly string[]).includes(npcId) || c.flags[storyMarkFlag(ep.id, npcId)]) return;
    const out = await this.service.dispatch({ type: 'story.mark', charId: c.id, requestId: newRequestId(), storyId: ep.id, mark: npcId });
    if (!out.ok) return;
    this.emitCharacter();
    const n = this.epilogueMet(ep).length;
    const all = App.EPILOGUE_NPCS.length;
    this.toast(`✓ ${ep.title}: đã gặp ${this.npcLabel(npcId)} (${n}/${all})${n >= all ? ` — tới bàn bản đồ của ${this.npcLabel('hai')}.` : ''}`, 'reward');
  }

  /** Bác Lâm trong EP01: đủ người đã gặp → đặt la bàn lên bàn bản đồ (hoàn thành). */
  private epilogueAtMap(ep: StoryQuest) {
    const met = this.epilogueMet(ep);
    const all = App.EPILOGUE_NPCS;
    if (met.length >= all.length) {
      void this.storyComplete(ep.id);
      return;
    }
    const lines = [
      ...this.storyLines(ep, 'intro'),
      ...all.map((n) => ({ who: ep.title, text: epilogueMeetText(met.includes(n), this.npcLabel(n)) })),
    ];
    this.openDialogue({ title: ep.title, lines, doneLabel: 'Đi gặp mọi người' });
  }

  /** NPC làng → dịch vụ theo `service` trong npcs.json. */
  async npcTalk(npcId: string) {
    const c = this.character;
    if (!c) return;
    if (npcId === CLASS_PAD) return this.openClassPad();
    await this.epilogueMeet(npcId);
    const npc = this.content.npcs.get(npcId);
    switch (npc?.service) {
      case 'shop':
        return this.openBase(c.id, 'shop');
      case 'craft':
        if (!c.flags['workshop_unlocked']) {
          this.toast(
            c.flags['npc:moc_rescued']
              ? `${npc.name}: "Lò rèn tắt lửa rồi… Giúp Gấu Rêu thoát khỏi vòng khóa ở cuối Rừng Đom Đóm, lò sẽ sáng lại!"`
              : `${npc.name}: "Lò rèn tắt lửa rồi… bác còn đang kẹt ở đâu đó trong rừng?" (xong nhiệm vụ chính để gặp bác)`,
            'info',
          );
          return;
        }
        return this.openBase(c.id, 'craft');
      case 'bag':
        return this.openBase(c.id, 'bag');
      case 'pet':
        return this.openBase(c.id, 'pet');
      case 'help':
        return this.openHelp();
      case 'board': {
        const ep = this.epilogue();
        if (ep) return this.epilogueAtMap(ep);
        const hint = this.storyHint();
        this.openDialogue({ title: `${npc.name} · Bảng nhiệm vụ`, lines: [{ who: npc.name, text: hint.text }, { who: npc.name, text: this.nextStoryStep() }], doneLabel: 'Xem nhiệm vụ' }, () =>
          this.openJourneys(hint.region ?? undefined),
        );
        return;
      }
      case 'region':
        return this.openStation(npcId);
    }
  }

  /** Trạm nhiệm vụ vùng (B12): nhiệm vụ cốt truyện NPC này giao + hợp đồng vùng chọn loại/độ khó. */
  /** Đang ở tổ từ 2 bé: các lối vào chế độ một mình (Thử Luyện, trạm vùng) bị khoá, không tách bé khỏi tổ (PD-620). */
  get inGroup(): boolean {
    return !!this.party && this.party.info.party.length >= 2;
  }

  /** DN-10: Bệ mở được cả khi nút Đổi đang khoá (xem trước và «Thử» vẫn dùng). */
  openClassPad() {
    if (!HERO_GATE.live || !this.character) return;
    if (this.store.get().screen === 'playing') this.bus.emit('pause', undefined);
    this.store.set({ screen: 'classpad' });
  }

  closeClassPad() {
    this.backToVillageOr('title');
  }

  /** DN-12 (D2): màn chọn chiêu, chỉ mở trong Phòng Thử. */
  openPracticePick() {
    if (!this.inPractice || this.store.get().screen !== 'playing') return;
    this.bus.emit('pause', undefined);
    this.store.set({ screen: 'practicepick' });
  }

  closePracticePick() {
    this.store.set({ screen: 'playing' });
    this.bus.emit('resume', undefined);
  }

  openStation(npcId: string) {
    if (!this.content.npcs.get(npcId)) return;
    if (this.inGroup) return this.toast('🔒', 'warn');
    if (this.store.get().screen === 'playing') this.bus.emit('pause', undefined);
    this.store.set({ screen: 'station', station: npcId });
    setTimeout(() => this.tutorial('station'), 300);
  }

  closeStation() {
    this.store.set({ station: null });
    this.backToVillageOr('title');
  }

  /** Bước tiếp theo của tuyến chính (nhiệm vụ mốc luôn hiện, không chờ ngẫu nhiên — Input 11.4). */
  nextStoryStep(): string {
    const c = this.character;
    if (!c) return '';
    if (c.level >= 10 && !c.petId) return NEXT_PET;
    if (c.flags['craft_tutorial:available'] && !c.flags['craft_tutorial:done']) return NEXT_CRAFT;
    return this.storyHint().text;
  }

  /** Mở balo khi đang chơi (Tab) — tạm dừng mô phỏng, đồng hồ ngày đêm dừng. */
  openBag() {
    if (this.practiceBack) return;
    if (this.store.get().screen !== 'playing') return;
    if (this.inGroup) return this.toast('🔒', 'warn'); // chơi nhóm: đồ/kit/vũ khí/Trấn Phái khoá tới hết ván (K-545)
    this.bus.emit('saveNow', undefined);
    this.bus.emit('pause', undefined);
    if (this.coach.active) this.coach.signal('hasEquip', this.hasEquipToWear() ? 1 : 0);
    this.coach.signal('bag');
    this.store.set({ screen: 'bag', baseTab: 'bag' });
  }

  /** Balo có món mặc được (đủ cấp, chưa mặc) — để "Bé học chơi" dạy bước mặc đồ. */
  private hasEquipToWear(): boolean {
    const charId = this.store.get().charId;
    const view = charId ? this.service.view(charId) : undefined;
    if (!view) return false;
    const worn = new Set(Object.values(view.character.equipment));
    for (const it of view.items.values()) if (it.state === 'OWNED' && !worn.has(it.id) && it.level <= view.character.level && it.slot !== 'pet') return true;
    return false;
  }

  /** Vật phẩm dùng được ngay trong balo khi đang ở mê cung (hiệu ứng mê cung: đèn lồng). Bình máu dùng nút 🧪 riêng. */
  canUseInMaze(consumableId: string): boolean {
    const type = (this.content.consumables.get(consumableId)?.effect as { type?: string } | undefined)?.type;
    return (type === 'vision' && !this.noVision) || type === 'speed' || type === 'shield';
  }

  /** PD-711: bản 3D không vẽ tác dụng đèn lồng (installRender3d bật cờ) → không hiện «Dùng», không trừ món. */
  noVision?: boolean;

  /** K-796: món đang dùng dở (chờ chủ phòng / chờ lệnh trừ) — bấm lại cùng món thì bỏ qua, không mất 2 món. */
  private busyItems?: Set<string>;

  /** US-VIS-05: dùng vật phẩm có hiệu ứng mê cung từ balo — trừ 1 món rồi báo MazeScene áp hiệu ứng. */
  async useInMaze(consumableId: string): Promise<boolean> {
    const busy = (this.busyItems ??= new Set());
    if (busy.has(consumableId)) return false;
    busy.add(consumableId);
    try {
      const type = (this.content.consumables.get(consumableId)?.effect as { type?: string } | undefined)?.type;
      if (type === 'vision' && this.noVision) return false;
      if (type === 'speed' || type === 'shield' || type === 'vision') {
        // Màn chơi trả lời: còn tác dụng / ở Làng / không áp được thì không trừ (PD-1196, PD-1197). Đèn: không có màn nghe thì như cũ.
        const ok = type === 'vision' ? (this.useProbe ? await this.useProbe(type) : true) : await this.useProbe?.(type);
        if (!ok) {
          // K-796: null = đang chờ chủ phòng (hoặc đã rời ván) → im lặng.
          if (ok !== null) this.toast({ speed: '👟 Chưa nhanh thêm được, để dành nhé.', shield: '🛡️ Chưa cần thêm khiên, để dành nhé.', vision: '🏮 Chưa cần thêm đèn, để dành nhé.' }[type], 'info');
          return false;
        }
      }
      const r = await this.cmd<{ effect: AppEvents['consumableUsed']['effect']; left: number }>('inventory.useConsumable', { consumableId });
      if (!r) return false;
      this.bus.emit('consumableUsed', { consumableId, effect: r.effect });
      return true;
    } finally {
      busy.delete(consumableId);
    }
  }

  closeBag() {
    if (this.store.get().screen !== 'bag') return;
    this.store.set({ screen: 'playing' });
    this.emitCharacter();
    this.bus.emit('resume', undefined);
  }

  private playMs = 0;
  private breakTimer: ReturnType<typeof setInterval> | null = null;

  /** Nhắc nghỉ sau N phút chơi liên tục (máy trạng thái ở parentTime.ts) + nhật ký phút chơi theo ngày cho góc phụ huynh. */
  readonly breaks = new BreakReminder();
  private logFlushAt = 0;
  private startBreakTimer() {
    if (this.breakTimer) return;
    this.breakTimer = setInterval(() => this.breakTick(10_000), 10_000);
    setInterval(() => this.nudgeTick(5_000), 5_000);
  }

  /** Nhắc nhiệm vụ bằng giọng (VOICE-NUDGE-01, chỉ máy mình): bộ đếm thuần ở voiceNudge.ts; màn chơi gắn `nudgeProbe` cho mục tiêu hiện tại. */
  readonly nudge = new VoiceNudge(voiceNudgeData as NudgeData);
  nudgeProbe: (() => NudgeSnap | null) | null = null;
  /** K-746/753: màn chơi trả lời "món này (loại hiệu ứng) dùng lúc này có tác dụng không" (hỏi TRƯỚC khi trừ món). null = không màn nào áp được. */
  useProbe: ((type: 'speed' | 'shield' | 'vision') => boolean | Promise<boolean | null>) | null = null;
  /** Một nhịp của bộ nhắc (tách ra để test giả lập thời gian). */
  nudgeTick(dt: number) {
    const st = this.store.get();
    const s = st.settings;
    const quiet = st.screen !== 'playing' || !!(st.dialogue || st.tutorial || st.bossPick || st.ending || st.restNudge || st.parentOpen || this.coach.active);
    const canSpeak = shouldAutoRead({ readAloud: true, status: speech.status, unlocked: speech.unlocked }) && !s.muted && (s.voiceVolume ?? 1) > 0 && !speech.speaking;
    const text = this.nudge.tick(dt, { on: s.voiceNudge !== false && !quiet && canSpeak, snap: st.screen === 'playing' ? (this.nudgeProbe?.() ?? null) : null });
    if (text) {
      this.logs.log.event('ui.voiceNudge', { text });
      speech.speak(text);
    }
  }

  /** Một nhịp của đồng hồ chơi (tách ra để test e2e/đơn vị giả lập thời gian). */
  breakTick(dt: number, now = Date.now()) {
    const { screen, settings, inVillage } = this.store.get();
    const playing = screen === 'playing';
    if (playing) {
      this.playMs += dt;
      if ((this.pendingPlayMs += dt) >= 120_000) void this.flushPlaytime();
      // Nhật ký theo ngày: ghi vào bộ nhớ mỗi nhịp, lưu máy mỗi ~minute.
      const playLog = addPlay(settings.playLog, now, dt);
      this.store.set({ settings: { ...settings, playLog } });
      if (now - this.logFlushAt > 60_000) {
        this.logFlushAt = now;
        saveSettings(this.store.get().settings);
      }
    }
    if (this.breaks.tick(dt, { playing, inVillage, limitMin: settings.breakReminderMin })) {
      this.logs.log.event('ui.restNudge', { min: settings.breakReminderMin });
      this.store.set({ restNudge: true });
    }
    if (this.store.get().restNudge && settings.breakReminderMin <= 0) this.restDismiss();
  }

  /** Bé bấm 🏡 ở lời nhắc nghỉ. */
  async restGoVillage() {
    const charId = this.store.get().charId;
    this.restDismiss();
    if (!charId) return;
    if (this.practiceBack) return this.exitPractice();
    this.bus.emit('saveNow', undefined);
    await this.enterVillage(charId);
  }

  /** Tắt lời nhắc nghỉ (về làng hoặc chơi tiếp) — đếm lại từ đầu. */
  restDismiss() {
    this.breaks.ack();
    this.store.set({ restNudge: false, restSafe: false });
  }

  private restSafeTimer: ReturnType<typeof setTimeout> | null = null;
  private markRestSafe() {
    if (!this.store.get().restNudge) return;
    this.store.set({ restSafe: true });
    if (this.restSafeTimer) clearTimeout(this.restSafeTimer);
    this.restSafeTimer = setTimeout(() => this.store.set({ restSafe: false }), 20_000);
  }

  // ------------------------------------------------------------------ góc phụ huynh, chọn thưởng boss

  openParent() {
    if (this.store.get().screen === 'paused') this.store.set({ parentOpen: true });
  }

  closeParent() {
    this.store.set({ parentOpen: false });
  }

  /** Mở bảng chọn 1 trong 3 sau khi thanh tẩy boss (chơi tạm dừng tới khi chọn xong). */
  openBossPick(src: { key: string; regionId: string; bossId: string; pity?: { count: number; need: number; guaranteed: boolean } }) {
    const st = this.store.get();
    if (st.bossPick) return;
    // Đã chọn rồi (vd. lượt mời lại vừa chốt trước khi hẹn giờ cũ chạy) → không mở lần nữa.
    if (st.charId && this.grantedKeys().has(bossPickKey(st.charId, src.bossId))) return;
    this.logs.log.event('ui.bossPick', { boss: src.bossId });
    if (st.screen === 'playing') this.bus.emit('pause', undefined);
    this.store.set({ bossPick: { ...src, options: bossPickOptions(this.content, src.regionId) } });
  }

  /** Chờ hội thoại kết nhiệm vụ (nếu có) đóng rồi mới hiện bảng chọn — không chồng hai bảng. */
  private openBossPickWhenFree(src: { key: string; regionId: string; bossId: string; pity?: { count: number; need: number; guaranteed: boolean } }, delay: number, tries = 0) {
    setTimeout(() => {
      if ((this.store.get().dialogue || this.store.get().ending) && tries < 60) return this.openBossPickWhenFree(src, 700, tries + 1);
      if (this.practiceBack) return; // đang thử nghề: để lần về Làng mời lại
      this.openBossPick(src);
    }, delay);
  }

  /** Mời lại lượt chọn boss còn treo (bé đóng app trước khi chọn) — ở làng / màn thắng, mỗi lần một bảng. */
  offerPendingBossPick(delay = 1200) {
    const charId = this.store.get().charId;
    if (!charId || this.party) return;
    const p = pendingBossPicks(this.content, this.grantedKeys(), charId)[0];
    if (p) this.openBossPickWhenFree(p, delay);
  }

  async confirmBossPick(pick: string) {
    const bp = this.store.get().bossPick;
    const charId = this.store.get().charId;
    if (!bp || bp.chosen || !charId) return;
    this.store.set({ bossPick: { ...bp, chosen: pick } });
    const out = await this.service.dispatch({ type: 'boss.pick', charId, requestId: newRequestId(), bossKey: bp.key, bossId: bp.bossId, regionId: bp.regionId, pick });
    if (!out.ok) this.toast('Không nhận được quà: ' + out.error.message, 'warn');
    else {
      this.bus.emit('uiSfx', { name: 'chest' });
      this.emitCharacter();
      this.store.set((s) => ({ rev: s.rev + 1 }));
    }
  }

  closeBossPick() {
    if (!this.store.get().bossPick) return;
    this.store.set({ bossPick: null });
    if (this.store.get().screen === 'playing') this.bus.emit('resume', undefined);
  }

  /** Hiện thẻ hướng dẫn lần đầu gặp tình huống. Đang chơi thì tạm dừng tới khi bấm "Đã hiểu". */
  private tutorialQueue: string[] = [];
  tutorial(id: string) {
    if (this.practiceBack) return;
    const st = this.store.get();
    const mine = st.charId ? st.settings.tutorialSeenBy[st.charId] ?? [] : [];
    if (st.settings.tutorialSeen.includes(id) || mine.includes(id) || !TUTORIALS[id]) return;
    // Hàng đợi (T-09 / R04-3): đang có thẻ khác thì xếp hàng, mỗi lần chỉ một thẻ.
    if (st.tutorial) {
      if (st.tutorial !== id && !this.tutorialQueue.includes(id)) this.tutorialQueue.push(id);
      return;
    }
    // Lần đầu vào mê cung: "Bé học chơi" thay thẻ chữ — chạy cùng lúc với game, không tạm dừng.
    if (id === 'move' && this.coach.start()) return;
    if (st.screen === 'playing') this.bus.emit('pause', undefined);
    this.telemetry.bump('tutorialsShown');
    this.logs.log.event('ui.tutorial', { id });
    this.store.set({ tutorial: id });
  }

  /** Nút ❓ ở Tạm dừng: về màn chơi và học lại từ đầu. */
  replayCoach() {
    this.resume();
    if (this.store.get().screen === 'playing') this.coach.start(true);
  }

  /** US-UI-07: mở lại một thẻ hướng dẫn từ Cẩm nang (Kỹ sư Lan) — không kiểm "đã xem", không tạm dừng (Cẩm nang là màn DOM). */
  replayTutorial(id: string) {
    if (!TUTORIALS[id] || this.store.get().tutorial) return;
    this.logs.log.event('ui.tutorialReplay', { id });
    this.store.set({ tutorial: id });
  }

  dismissTutorial() {
    const st = this.store.get();
    if (!st.tutorial) return;
    const add = (ids: string[]) => (ids.includes(st.tutorial!) ? ids : [...ids, st.tutorial!]);
    // Ghi theo người chơi đang chơi (người mới vẫn được hướng dẫn); chưa chọn người chơi → ghi chung.
    if (st.charId) {
      const by = st.settings.tutorialSeenBy;
      this.updateSettings({ tutorialSeenBy: { ...by, [st.charId]: add(by[st.charId] ?? []) } });
    } else this.updateSettings({ tutorialSeen: add(st.settings.tutorialSeen) });
    this.store.set({ tutorial: null });
    if (st.screen === 'playing') this.bus.emit('resume', undefined);
    // Thẻ đang xếp hàng: mở sau một nhịp, chỉ khi vẫn chưa xem và không có thẻ / bảng khác đang mở.
    const next = this.tutorialQueue.shift();
    if (next) setTimeout(() => this.tutorial(next), 1500);
  }


  // ------------------------------------------------------------------ cốt truyện (Story/)

  private dialogueDone: (() => void) | null = null;

  /** Hội thoại NPC. Đang chơi thì tạm dừng tới khi đóng; `onClose` chạy sau câu cuối. */
  openDialogue(d: StoryDialogue, onClose?: () => void, onChoose?: (value: string) => void) {
    if (this.store.get().dialogue) return;
    if (this.store.get().screen === 'playing') this.bus.emit('pause', undefined);
    this.dialogueDone = onClose ?? null;
    this.dialogueChoose = onChoose ?? null;
    this.store.set({ dialogue: d });
  }

  private dialogueChoose: ((value: string) => void) | null = null;

  /** Chọn một lựa chọn ở câu cuối → đóng hội thoại rồi báo lựa chọn. */
  chooseDialogue(value: string) {
    const choose = this.dialogueChoose;
    this.dialogueChoose = null;
    this.closeDialogue();
    choose?.(value);
  }

  /** Thư viện cảnh: phát lại thoại nhận + kết của một nhiệm vụ đã xong. */
  replayScene(id: string) {
    const q = this.content.storyById.get(id);
    const d = q ? this.content.story.dialogues[id] : undefined;
    if (!q || !d) return;
    this.openDialogue({ title: `${q.episode} · ${q.title}`, lines: [...d.intro, ...d.outro] });
  }

  /** PD-790: cờ classKit bật → lựa chọn sách của rương hiện đúng thứ sẽ nhận (trang sách). Giá trị gửi đi vẫn là `book:…`. */
  private shownChestOption(opt: string): string {
    return CLASS_KIT_LIVE && opt.startsWith('book:') ? `pages:${this.content.progression.skillBooks.pagesPerBook}` : opt;
  }

  /** Nhãn lựa chọn rương "chọn 1". */
  chestOptionLabel(opt: string): string {
    const [kind, arg] = this.shownChestOption(opt).split(':') as [string, string | undefined];
    const slot = (id: string) => this.content.slots.find((x) => x.id === id)?.name ?? id;
    if (kind === 'pages') return `${arg} trang sách kỹ năng`;
    if (kind === 'book') return ({ 'book:variant': 'Sách biến thể (gói đang dùng)', 'book:variant_1': 'Sách biến thể gói I', 'book:variant_2': 'Sách biến thể gói II' } as Record<string, string>)[opt] ?? opt;
    if (kind === 'missing') return 'Món ở ô đang trống';
    if (kind === 'set') {
      const c = this.character;
      const set = c ? [...this.content.sets.values()].find((x) => x.classAffinity === c.classId) : undefined;
      return `${slot(arg ?? '')} · bộ ${set?.name ?? ''}`;
    }
    return slot(kind);
  }

  /** Hình cho lựa chọn rương "chọn 1" (nút icon trước, như bảng chọn thưởng boss). */
  chestOptionArt(opt: string): Pick<DialogueChoice, 'icon' | 'glyph' | 'badge'> {
    const [kind, arg] = this.shownChestOption(opt).split(':') as [string, string | undefined];
    const slotIcon = (id: string) => (id === 'weapon' ? ((this.character && this.content.classes.get(this.character.classId)?.starterWeapon) ?? 'sword') : id);
    if (kind === 'pages') return { icon: 'book_page', badge: `×${arg}` };
    if (kind === 'book') return { icon: 'skill_book', ...(arg === 'variant_1' ? { badge: 'I' } : arg === 'variant_2' ? { badge: 'II' } : {}) };
    if (kind === 'missing') return { glyph: '＋' };
    if (kind === 'set') return { icon: slotIcon(arg ?? ''), badge: '⭐' };
    return { icon: slotIcon(kind) };
  }

  closeDialogue() {
    const st = this.store.get();
    if (!st.dialogue) return;
    const done = this.dialogueDone;
    this.dialogueDone = null;
    this.store.set({ dialogue: null });
    if (st.screen === 'playing') this.bus.emit('resume', undefined);
    done?.();
  }

  npcName(id: string): string {
    return this.content.story.npcs[id]?.name ?? id;
  }

  /** Lời thoại của nhiệm vụ (intro/outro); chưa có kịch bản → câu mặc định từ mục tiêu để không bỏ trống. */
  storyLines(q: StoryQuest, part: 'intro' | 'outro'): StoryLine[] {
    const d = this.content.story.dialogues[q.id]?.[part];
    if (d?.length) return d;
    // Chưa có thoại trong kịch bản → hiện mục tiêu / phần thưởng từ dữ liệu nhiệm vụ (không tự viết lời thoại).
    return part === 'intro' ? fallbackIntro(q) : fallbackOutro(q);
  }

  /** id màn của một nhiệm vụ cốt truyện (mê cung mới mỗi lần; trận boss dùng phòng boss). */
  storyLevelId(q: StoryQuest, diff = 'medium'): string {
    const d = bossDiffFor(this.content, this.character?.flags ?? {}, q.region, diff); // Khó của Rồng còn khoá → chạy Vừa
    return q.stages.some((s) => s.type === 'boss') ? `boss:${q.region}|s=${q.id}${d === 'medium' ? '' : `|d=${d}`}` : `gen:${q.region}:${newRequestId().slice(0, 8)}|s=${q.id}`;
  }

  /** Nhận nhiệm vụ cốt truyện: hội thoại mở đầu rồi vào màn. */
  startStory(charId: string, id: string) {
    const q = this.content.storyById.get(id);
    const c = this.character;
    if (!q || !c) return;
    const st = storyStatus(this.content, c, q);
    if (st === 'need_level') return this.toast(`Cần đạt cấp ${q.minLevel} để nhận "${q.title}" (bạn đang cấp ${c.level}).`, 'warn');
    if (st !== 'available' && !('flag' in q && st === 'done')) { // quest đội làm lại được (PD-616)
      const need = missingPrereqs(this.content, c, q)[0];
      return this.toast(need ? `Hãy hoàn thành "${need.title}" trước.` : 'Nhiệm vụ này đã xong.', 'warn');
    }
    // Thoại kịch bản + câu hướng dẫn người chơi của bible (cả hai đều nguyên văn từ Story/).
    const lines = [...this.storyLines(q, 'intro'), ...(q.guide ? [{ who: GUIDE_WHO, text: q.guide }] : [])];
    this.openDialogue({ title: q.title, lines, doneLabel: 'Lên đường' }, () => void this.play(charId, this.storyLevelId(q)));
  }

  /** Mọi bước xong → nhận thưởng cố định (một lần) và hội thoại kết thúc. */
  async storyComplete(id: string, pick?: string, party = !!this.party, charId = this.store.get().charId) {
    const q = this.content.storyById.get(id);
    if (!q) return null;
    const opts = q.grants.chest?.options;
    const who = charId === this.store.get().charId ? this.character : charId ? this.service.view(charId)?.character : undefined;
    if (opts?.length && pick === undefined && !who?.flags[storyFlag(id)]) {
      // Rương "chọn 1" (bible 8.2): hiện rõ các lựa chọn, người chơi chọn một rồi mới nhận.
      const c = q.grants.chest!;
      const rarity = this.content.rarityById.get(c.rarity as never)?.name ?? c.rarity;
      this.openDialogue(
        {
          title: q.title,
          lines: [{ who: CHEST_WHO, text: chestPickText(rarity, c.level, q.rewardText) }],
          choices: opts.map((o) => ({ label: this.chestOptionLabel(o), value: o, ...this.chestOptionArt(o) })),
        },
        undefined,
        (v) => void this.storyComplete(id, v, party, charId),
      );
      return null;
    }
    const r = await this.claim({ kind: 'story', key: storyFlag(id), storyId: id, ...(pick ? { pick } : {}), ...(party ? { party: true } : {}) }, charId);
    if (!r || r.duplicate) return r;
    this.toast(`Hoàn thành "${q.title}"! +${r.exp.toLocaleString('vi-VN')} EXP · +${r.baseGold.toLocaleString('vi-VN')} vàng`, 'reward');
    this.telemetry.count('questsDone');
    this.openDialogue({ title: q.title, lines: this.storyLines(q, 'outro') });
    return r;
  }

  /** Nhiệm vụ chính kế tiếp, dạng một câu cho NPC/bảng nhiệm vụ. */
  storyHint(): { text: string; region: string | null } {
    const c = this.character;
    const nx = c ? nextMain(this.content, c) : null;
    const ep = c && !nx ? this.epilogue() : null;
    if (ep) return { text: hintEpilogue(ep.title, ep.steps), region: null };
    if (!c || !nx) return { text: HINT_DONE, region: null };
    const q = nx.quest;
    const where = this.content.regionById.get(q.region)?.name ?? '';
    if (nx.status === 'need_level') return { text: hintNeedLevel(q.title, where, q.minLevel, c.level), region: q.region };
    if (nx.status === 'need_prereq') return { text: hintNeedPrereq(missingPrereqs(this.content, c, q)[0]?.title ?? '…'), region: q.region };
    return { text: hintAvailable(q.title, where, this.npcName(q.giver)), region: q.region };
  }

  updateSettings(patch: Partial<Settings>) {
    const settings = { ...this.store.get().settings, ...patch, ...('reduceMotion' in patch ? { reduceMotionChosen: true } : {}) };
    saveSettings(settings);
    const changed = Object.keys(patch).filter((k) => !k.startsWith('tutorialSeen') && JSON.stringify((this.store.get().settings as unknown as Record<string, unknown>)[k]) !== JSON.stringify((patch as Record<string, unknown>)[k]));
    if (changed.length) this.logs.log.event('settings', { changed: trimData(Object.fromEntries(changed.map((k) => [k, (patch as Record<string, unknown>)[k]]))) });
    this.store.set({ settings });
    this.logs.apply(settings.diagLog);
  }

  openSettings() {
    const from = this.store.get().screen;
    if (from === 'playing') this.pause();
    this.store.set({ settingsReturn: this.store.get().screen, screen: 'settings' });
  }

  closeSettings() {
    this.store.set({ screen: this.store.get().settingsReturn });
  }

  pause() {
    if (this.store.get().screen !== 'playing') return;
    this.bus.emit('saveNow', undefined);
    this.store.set({ screen: 'paused' });
    this.bus.emit('pause', undefined);
  }

  resume() {
    if (this.store.get().screen !== 'paused') return;
    this.store.set({ screen: 'playing' });
    // Còn bảng nằm trên ván (thẻ hướng dẫn, hội thoại, chọn trùm, bảng nhân vật) thì ván vẫn dừng; bảng đóng mới chạy.
    const st = this.store.get();
    if (!(st.tutorial || st.dialogue || st.bossPick || charPanel.isOpen())) this.bus.emit('resume', undefined);
  }

  /** Đổi người chơi: lưu tiến độ người đang chơi rồi về màn chọn người chơi. */
  async switchPlayer() {
    return this.quitToTitle();
  }

  async quitToTitle() {
    this.leavePractice();
    this.bus.emit('saveNow', undefined);
    await this.flushPlaytime();
    this.bus.emit('quitToTitle', undefined);
    this.endParty();
    this.telemetry.endRun(false);
    this.logs.log.end('quit');
    this.store.set({ inVillage: false });
    await this.service.backupNow().catch(() => {});
    await this.refreshCharacters();
    this.store.set({ screen: 'title', charId: null, levelId: null, summary: null });
  }

  /** Nhận thưởng từ nguồn trong màn — domain tính số, chống nhận trùng theo key. */
  /** Trò giữ (C10): thưởng đã nhận theo khoá ván — nghe tin thắng hai lần vẫn hiện đúng số. */
  private holdPaid = new Map<string, { gold: number; first: boolean }>();
  /** 🔁 ở màn thua: cảnh đang chơi gắn vào (chỉ máy chủ phòng có tác dụng). */
  holdRetry: (() => void) | null = null;

  /**
   * Kết ván thắng của trò giữ (Cổng hoặc Đèn, đọc từ mã màn): đường riêng, KHÔNG gọi `completeLevel` (không đom đóm, không chuỗi Lời Nhắn, không rương, không EXP).
   * Chỉ lệnh thưởng `hold` (vàng cố định + danh hiệu, một lần mỗi khoá). Thua thì không ghi gì.
   */
  async holdWin(key: string, captain: boolean) {
    const run = this.run;
    const mode = holdModeOf(this.store.get().levelId ?? '');
    this.store.set({ holdEnd: { won: true, captain, pending: true } });
    if (this.party) this.endParty(true); // ván đội xong: giữ phòng cho 🔁 (ván mới)
    let paid = this.holdPaid.get(key);
    if (!paid) {
      const r = await this.claim({ kind: 'hold', mode, key });
      if (r && !r.duplicate) {
        paid = { gold: r.gold, first: !!r.holdFirst };
        this.holdPaid.set(key, paid);
        this.emitCharacter();
        if (run) this.telemetry.endRun(true, performance.now() - this.runStart);
      }
    }
    // Đã sang ván khác thì thưởng đã ghi, không đè bảng. Hiện số trước, sao lưu sau.
    if (this.run === run && this.store.get().holdEnd?.won) this.store.set({ holdEnd: { won: true, captain, pending: false, ...paid } });
    await this.service.backupNow().catch(() => {});
  }

  /** «Chơi lại» ở menu tạm dừng của Đố Vui (cảnh đang chơi gắn vào; `can` = máy này đang là chủ ván, đổi được giữa ván). */
  quizReset: { can: () => boolean; run: () => void } | null = null;

  /** Thắng Đố Vui (AC-103Q-2-7): KHÔNG gọi `completeLevel` / `claim` — không EXP, vàng, đồ, đom đóm, danh hiệu, tiến độ. */
  quizWin(captain: boolean) {
    this.store.set({ quizEnd: { captain } });
    if (this.party) this.endParty(true); // giữ phòng cho 🔁 (ván mới)
  }

  /** Ảnh chụp ván cho 4 dấu ở màn thua (cảnh đang chơi gắn vào). */
  holdMarks: () => { snap: { ph: 'prep' | 'wave' | 'boss' | 'won' | 'lost'; wave: number; round: number; hp: number; size: number }; waves: number } | null = () => null;

  /** `at`: chỗ rơi trên sân cho đồ bay (#63); 'silent' = thưởng gửi bù sau khi nối lại, không phát hiệu ứng cũ. */
  async claim(source: RewardSource, charId = this.store.get().charId, at?: { x: number; y: number } | 'silent'): Promise<RewardResult | null> {
    if (!charId) return null;
    const out = await this.service.dispatch<RewardResult>({ type: 'reward.claim', charId, requestId: newRequestId(), source });
    if (!out.ok) {
      if (out.error.code === 'TRIAL') return null;
      this.toast('Không nhận được thưởng: ' + out.error.message, 'warn');
      return null;
    }
    if (!out.value.duplicate && out.value.summary.autoSold) this.telemetry.bump('autoSold', out.value.summary.autoSold);
    if (!out.value.duplicate && source.kind === 'chest') this.telemetry.count('chests');
    if (!out.value.duplicate && source.kind === 'quest') this.telemetry.count('questsDone');
    if (!out.value.duplicate) {
      // Thẻ hướng dẫn sách kỹ năng khi nhận trang / sách biến thể lần đầu.
      const keys = out.value.stacks.map((s) => s.key);
      if (keys.some((k) => k.startsWith('book:variant'))) setTimeout(() => this.tutorial('variantBook'), 900);
      else if (keys.includes('page:skill')) setTimeout(() => this.tutorial('skillPages'), 900);
      // Đồ sưu tập (tem, kỷ vật, ngoại hình pet, trang trí) từ nhiệm vụ cốt truyện → chỉ chỗ xem.
      const flags = source.kind === 'story' ? (this.content.storyById.get(source.storyId)?.grants.flags ?? []) : [];
      if (flags.some((f) => /^(item|deco|pet_skin|title|outfit):/.test(f) && f !== 'item:compass')) setTimeout(() => this.tutorial('collection'), 1600);
    }
    if (!out.value.duplicate && at !== 'silent' && this.lootHud && charId === this.store.get().charId) this.emitLoot(source.kind, out.value, at);
    if (!out.value.duplicate && out.value.items.length > 0) {
      this.wornToast(out.value.summary.text, 'reward');
      // IN-25: hiện cấp từng món giữ lại (tối đa 3 món đầu).
      for (const ri of out.value.items.filter((i) => !i.autoSold).slice(0, 3)) this.wornToast(`${ri.name} · Cấp ${ri.level}`, 'reward', { templateId: ri.templateId, slot: ri.slot });
      this.tutorial('loot');
      const v = this.service.view(charId);
      const commons = v ? [...v.items.values()].filter((i) => i.state === 'OWNED' && i.rarity === 'common').length : 0;
      if (commons >= 8 && !this.character?.autosell.enabled) setTimeout(() => this.tutorial('autosell'), 800);
    }
    // EXP-CAP-01: bị giới hạn EXP → toast nhỏ + icon gợi ý đi đánh boss (chưa có câu giọng sẵn nên chỉ icon).
    if (!out.value.duplicate && out.value.expCapped) this.toast('EXP +1 🔼👑', 'info');
    if (!out.value.duplicate && this.run && charId === this.store.get().charId) {
      this.run.exp += out.value.exp;
      this.run.gold += out.value.gold;
      if (source.kind === 'enemy') this.run.defeated++;
      if (source.kind === 'chest') this.run.chests++;
    }
    this.emitCharacter();
    return out.value;
  }

  /** Vàng thưởng nhiệm vụ không bay (DQ-1): chỉ quái / rương / boss; nguồn khác chỉ có vàng tự bán. */
  private emitLoot(kind: RewardSource['kind'], r: RewardResult, at?: { x: number; y: number }) {
    const gold = kind === 'enemy' || kind === 'chest' || kind === 'boss' ? r.gold : r.autoSellGold;
    const items = r.items.map((i) => {
      const t = this.content.itemTemplates.get(i.templateId);
      return { icon: t?.icon ?? t?.weaponType ?? i.slot, color: this.content.rarityById.get(i.rarity)?.color ?? '', autoSold: i.autoSold };
    });
    if (gold > 0 || items.length) this.bus.emit('loot', { ...(at ? { at } : {}), gold, items });
  }

  /** Thanh tẩy boss: nhận thưởng boss (nguyên liệu bảo đảm…) rồi mốc nhiệm vụ "Ánh Lửa Trong Xưởng" (mở xưởng). */
  async bossDefeated(src: { bossId: string; key: string; regionId: string; level: number; difficulty?: 'hard' | 'very_hard' }, party = !!this.party, charId = this.store.get().charId, at?: { x: number; y: number }): Promise<RewardResult | null> {
    // Thưởng bù ở sảnh có thể thuộc nhân vật không đang mở: không đụng cổng chờ / bảng chọn quà của bạn đang mở.
    const here = () => charId === this.store.get().charId;
    const claim = this.claim({ kind: 'boss', ...src }, charId, at);
    if (here()) this.bossClaim = claim.catch(() => null);
    const r = await claim;
    // US-M4X-02: cổng vùng kế chỉ mở khi bé tới lối thoát và rời mê cung (completeLevel → region.leave).
    if (r?.pendingRegion) {
      if (here()) this.runGates.push(r.pendingRegion);
      const next = this.content.regionById.get(r.pendingRegion);
      if (next) this.toast(`🚪 Ra lối thoát để mở cổng ${next.name}!`, 'reward');
    }
    if (charId && src.bossId === 'moss_bear') {
      const out = await this.service.dispatch<{ alreadyUnlocked: boolean }>({ type: 'quest.workshopUnlock', charId, requestId: newRequestId() });
      if (out.ok && !out.value.alreadyUnlocked) this.toast('Xưởng chế tạo đã mở! Về Căn cứ để rèn đồ từ Mảnh Rêu Sáng.', 'reward');
    }
    // Thanh tẩy boss ở đấu trường thường cũng hoàn thành MQ "trận boss" của vùng (nếu đủ tiền đề).
    const bq = bossQuestFor(this.content, src.regionId);
    const c = here() ? this.character : charId ? this.service.view(charId)?.character : undefined;
    if (bq && c && isBossOnly(bq) && storyStatus(this.content, c, bq) !== 'done' && missingPrereqs(this.content, c, bq).length === 0) await this.storyComplete(bq.id, undefined, party, charId);
    // Lần thanh tẩy mới (không phải nhận trùng): mời bé chọn 1 trong 3 quà — sau hoạt ảnh thắng một nhịp.
    if (r && !r.duplicate && charId && here() && !this.grantedKeys().has(bossPickKey(charId, src.bossId))) this.openBossPickWhenFree({ key: src.key, regionId: src.regionId, bossId: src.bossId, ...(r.pity ? { pity: r.pity } : {}) }, 1400);
    return r;
  }

  /** Vào điểm an toàn: hồi phục + lưu bản sao (Input 9.2). */
  async atSafePoint(healed = true) {
    const charId = this.store.get().charId;
    if (!charId) return;
    this.markRestSafe();
    if (healed) await this.service.dispatch({ type: 'character.rest', charId, requestId: newRequestId() });
    await this.service.backupNow().catch(() => {});
    this.emitCharacter();
  }

  setRunName(name: string) {
    if (this.run) this.run.levelName = name;
  }

  /** Mê cung ngẫu nhiên mới của vùng (seed mới mỗi lần) kèm 1–2 nhiệm vụ phụ theo độ khó đã chọn. */
  /** Mê cung mới của vùng; `templateId` = hợp đồng người chơi chọn ở trạm vùng (không thì bốc ngẫu nhiên 1–2). */
  newMazeId(regionId = 'forest', templateId?: string, partyChar?: CharacterRecord | null) {
    const seed = newRequestId().slice(0, 8);
    const difficulty = this.store.get().questDifficulty;
    if (templateId) return `gen:${regionId}:${seed}${encodeQuests([{ templateId, difficulty }])}`;
    const avoid = Object.keys(this.character?.flags ?? {})
      .filter((f) => f.startsWith('qlast:'))
      .map((f) => f.slice(6));
    const count = 1 + (Number.parseInt(seed.slice(0, 2), 16) % 2);
    const actor = partyChar ?? this.character; // sảnh chơi chung: nhân vật của host (App chưa mở nhân vật)
    const chain = actor ? activeChain(this.content, actor, regionId) : null;
    const specs = pickQuests(this.content, regionId, new Rng(seed), difficulty, count, avoid, chain ?? undefined);
    const id = `gen:${regionId}:${seed}${encodeQuests(specs)}`;
    // Ván chung (sảnh LAN đang dựng id): bước chuỗi vào ván nhưng thưởng do từng máy tự suy ở playParty, không ghi theo máy host.
    if (partyChar === undefined && !this.party) this.trackChain(id, chain);
    return id;
  }

  /** Bước chuỗi Lời Nhắn của ván `levelId` (chỉ đọc) — màn bản đồ to đặt tên nhóm "Thư tới <vùng>" (AC-098M-3-10). */
  chainRun(levelId: string): ChainRef | undefined {
    return this.chainRuns.get(levelId);
  }

  /** Nhớ bước chuỗi của ván (id màn) nếu nhiệm vụ đầu đúng là bước đó (Trung bình). */
  private trackChain(levelId: string, chain: ChainRef | null) {
    const first = decodeQuests(/\|q=([^|]*)/.exec(levelId)?.[1])[0];
    const st = chain && chainById(this.content, chain.id)?.steps[chain.step - 1];
    if (!chain || !st || first?.templateId !== st.variant || first.difficulty !== 'medium') return this.chainRuns.delete(levelId);
    if (this.chainRuns.size > 20) this.chainRuns.clear();
    this.chainRuns.set(levelId, chain);
  }

  /** Hoàn thành nhiệm vụ phụ: thưởng theo mẫu × độ khó (rương nhiệm vụ). */
  async questComplete(src: { key: string; templateId: string; difficulty: string; regionId: string; level: number; name: string }, charId = this.store.get().charId) {
    // Bước chuỗi Lời Nhắn: thưởng trả một lần khi thắng ván (completeLevel), không trả thưởng hợp đồng thường.
    const levelId = this.store.get().levelId ?? '';
    const ref = this.chainRuns.get(levelId);
    if (ref && chainById(this.content, ref.id)?.steps[ref.step - 1]?.variant === src.templateId) {
      this.chainDone.add(levelId);
      return null;
    }
    const r = await this.claim({ kind: 'quest', key: src.key, templateId: src.templateId, difficulty: src.difficulty as QuestDifficulty, regionId: src.regionId, level: src.level }, charId);
    if (r && !r.duplicate) this.toast(`Hoàn thành "${src.name}"! +${r.exp} EXP · +${r.gold} vàng`, 'reward');
    return r;
  }

  private lateRun: Promise<void> = Promise.resolve();
  /**
   * K-260101-291: tải lại trang sau khi ván đội đã đóng — không còn màn chơi, trao phần của bé từ sổ thưởng của ván.
   * Chạy nối đuôi (hai tin gửi bù đến liền nhau); mọi khoá thưởng trùng khoá của màn chơi nên không nhận hai lần.
   */
  partyResult(r: LateResult, charId = this.store.get().charId): Promise<void> {
    return (this.lateRun = this.lateRun.then(() => this.grantLate(r, charId)).catch((e) => console.error('partyResult', e)));
  }

  /** Sảnh gọi mỗi khi phiên đổi: lấy phần còn thiếu của ván đã đóng — chỉ đúng nhân vật đã chơi ván đó. */
  collectLate(s: { owner?: string | undefined; who?: string | undefined; takeMissed(who?: string): string[]; takeResult(who?: string): LateResult | null }): Promise<void> {
    // K-260101-307: sảnh mở từ màn tiêu đề thì `store.charId` còn trống — thưởng về nhân vật đã chơi ván (phiên nhớ), không chọn hộ bé.
    const who = s.owner ?? s.who ?? this.store.get().charId;
    if (!who || !this.store.get().characters.some((c) => c.id === who)) return this.lateRun;
    const ids = s.takeMissed(who);
    const late = s.takeResult(who);
    if (ids.length) {
      this.lateRun = this.lateRun
        .then(async () => {
          await this.service.openCharacter(who);
          for (const id of ids) await this.storyComplete(id, undefined, true, who);
        })
        .catch((e) => console.error('partyStory', e));
    }
    return late ? this.partyResult(late, who) : this.lateRun;
  }

  private async grantLate(r: LateResult, charId: string | null) {
    if (charId) await this.service.openCharacter(charId);
    const me = charId ? this.service.view(charId)?.character : undefined;
    const facts = r.rw.find((x) => x.e['type'] === 'runFacts')?.e as unknown as MatchFacts | undefined;
    const runKey = partyRunKey(r.level, r.seed);
    // Đã có khoá đom đóm của ván = màn chơi máy này đã nhận tin thắng và trao xong (xét lại chuỗi Lời Nhắn sẽ nhảy sang bước kế).
    if (isQuizLevel(r.level) || !charId || !me || !facts || this.service.view(charId)!.grants.has(`ff:${runKey}`)) return; // Đố Vui không thưởng gì (PD-1117)
    const { regionId, level } = facts;
    const region = /^gen:([a-z_]+):/.exec(r.level)?.[1];
    this.trackChain(r.level, region ? activeChain(this.content, me, region) : null);
    const ref = this.chainRuns.get(r.level);
    const variant = ref && chainById(this.content, ref.id)?.steps[ref.step - 1]?.variant;
    const key = (id: string) => `run:${r.seed}:${id}`;
    const gates: string[] = [];
    let chainDone = false;
    for (const { n, e } of r.rw) {
      const ev = e as unknown as SimEvent;
      if (r.seat >= n || ('credit' in ev && ev.credit && !ev.credit.includes(r.seat))) continue;
      if (ev.type === 'enemyDefeated') {
        const difficulty = ev.elite ? (facts.elite[ev.spawnId] as QuestDifficulty | undefined) : undefined;
        await this.claim({ kind: 'enemy', key: key(ev.spawnId), enemyId: ev.enemyId, level: ev.level, elite: ev.elite, ...(difficulty ? { difficulty } : {}), ...(ev.rewardPct !== undefined ? { rewardPct: ev.rewardPct } : {}), ...(ev.noLoot ? { noLoot: true } : {}) }, charId);
      } else if (ev.type === 'chestOpened' && !ev.treasure) await this.claim({ kind: 'chest', key: key(ev.spawnId), regionId, level }, charId);
      else if (ev.type === 'questComplete') {
        if (ev.templateId === variant) chainDone = true; // bước Lời Nhắn trả thưởng lúc thắng, không trả như hợp đồng thường
        else await this.questComplete({ key: key(`quest:${ev.questId}`), templateId: ev.templateId, difficulty: ev.difficulty, regionId, level, name: ev.name }, charId);
      } else if (ev.type === 'bossDefeated') {
        await this.bossDefeated({ bossId: ev.bossId, key: key(ev.spawnId), regionId, level: ev.level, ...(ev.difficulty ? { difficulty: ev.difficulty } : {}) }, true, charId);
        const here = this.content.regionById.get(regionId);
        const next = here && this.content.regions.find((x) => x.index === here.index + 1);
        if (next) gates.push(next.id);
      }
    }
    this.chainRuns.delete(r.level);
    if (r.why !== 'win') return;
    if (isHoldLevel(r.level)) {
      // K-260101-307 V-1: thưởng giữ khoá theo vòng; đã có khoá nào của ván này (màn chơi đã trả) thì thôi.
      const paid = [...this.service.view(charId)!.grants.keys()].some((k) => k.startsWith(`run:hold-${r.seed}-`));
      const got = paid ? null : await this.claim({ kind: 'hold', mode: holdModeOf(r.level), key: `run:hold-${r.seed}-${facts.round ?? 0}:win` }, charId);
      if (got && !got.duplicate) this.toast(`+${got.gold} vàng`, 'reward');
      return;
    }
    if (gates.length) await this.leaveRegion(charId, true, gates);
    if (chainDone && ref) {
      const got = await this.claim({ kind: 'chain', key: chainFlag(ref.id, ref.step), chainId: ref.id, step: ref.step }, charId);
      if (got && !got.duplicate) this.toast(`Lời Nhắn ${ref.id} · bước ${ref.step}/3! +${got.exp} EXP · +${got.gold} vàng`, 'reward');
    }
    const goals = fireflyGoals({ ...facts, downs: facts.down.includes(r.seat) ? 1 : 0 });
    await this.service.dispatch({ type: 'character.fireflies', charId, requestId: newRequestId(), amount: fireflyCount(goals), runKey });
    this.emitCharacter();
  }

  noteRescue() {
    this.telemetry.count('downs');
    if (this.run) this.run.rescues++;
  }

  /** `facts` = số liệu chuyến (rương/hợp đồng/hạ gục) do MazeScene đọc từ world; vắng → chỉ đạt "tới lối ra" + "không ngã". */
  async completeLevel(facts: (Omit<RunFacts, 'downs'> | RunFacts) & { roles?: readonly string[] | null } = NO_FACTS) {
    // K-260101-179: chụp ván TRƯỚC mọi lần chờ ghi — trong lúc chờ bé có thể đã bấm «Về làng», `this.run` / `levelId` lúc đó là của Làng.
    const run = this.run;
    if (!run) return;
    const levelId = this.store.get().levelId ?? '';
    const runStart = this.runStart;
    const kind: RunKind = this.party ? 'party' : isShortRun(levelId) ? 'short' : 'solo';
    const runKey = this.party ? partyRunKey(this.party.info.start.level, this.party.info.start.seed) : `${levelId}:${Math.round(runStart)}`;
    if (this.party) run.team = this.party.teamCard();
    const badges = this.party ? roleBadges(facts.roles, run.team, this.party.mySeat) : [];
    if (badges.length) run.roles = badges;
    if (kind === 'solo') await this.endMaze(); // chơi chung / màn ngắn không có lượt dở để xóa
    this.endParty(true); // ván chung xong: giữ phòng, về sảnh cùng bản đồ
    const leaveId = this.store.get().charId;
    // US-M4X-02: lượt một mình mở mọi cờ chờ của nó; ván chung / màn ngắn chỉ mở cổng do boss của chính ván (giữ cờ của lượt dở).
    if (kind === 'party') await this.bossClaim;
    const gates = gatesToConfirm(kind, this.runGates);
    if (leaveId && (gates === 'all' || gates.length > 0)) await this.leaveRegion(leaveId, true, gates === 'all' ? undefined : gates);
    run.timeMs = performance.now() - runStart;
    this.telemetry.endRun(true, run.timeMs);
    this.logs.log.event('lvl.exit', { result: 'complete', level: levelId, timeMs: Math.round(run.timeMs), exp: run.exp, gold: run.gold, defeated: run.defeated, chests: run.chests, rescues: run.rescues });
    // Thẻ Ba Đom Đóm: "không ai ngã" = không có heroDown trong chuyến (noteRescue đếm vào run.rescues).
    const goals = fireflyGoals({ ...NO_FACTS, ...facts, downs: run.rescues });
    const earned = fireflyCount(goals);
    const charId = this.store.get().charId;
    let total = (this.character?.fireflies ?? 0) + earned;
    if (charId) {
      const out = await this.service.dispatch<{ total: number }>({ type: 'character.fireflies', charId, requestId: newRequestId(), amount: earned, runKey });
      if (out.ok) total = out.value.total;
      this.emitCharacter();
    }
    run.fireflies = { goals, earned, total };
    const chainRef = this.chainRuns.get(levelId);
    if (chainRef && this.chainDone.has(levelId)) {
      const r = await this.claim({ kind: 'chain', key: chainFlag(chainRef.id, chainRef.step), chainId: chainRef.id, step: chainRef.step });
      if (r && !r.duplicate) this.toast(`Lời Nhắn ${chainRef.id} · bước ${chainRef.step}/3! +${r.exp} EXP · +${r.gold} vàng`, 'reward');
      this.chainRuns.delete(levelId);
      this.chainDone.delete(levelId);
    }
    if (levelId.startsWith('boss:')) {
      const region = this.content.regionById.get(levelId.slice(5).split('|')[0]!);
      if (region?.bossId && this.character?.flags[`boss:${region.bossId}`]) {
        run.bossId = region.bossId;
        run.regionId = region.id;
      }
    }
    // K-260101-409: thưởng đã ghi xong; bản sao lưu chạy sau để bé thấy kết quả ngay. Tắt app giữa chừng thì lần mở sau sao lưu bù (`init`).
    void this.service.backupNow().catch(() => {});
    if (this.run !== run) return; // đã sang ván khác (về Làng): thưởng đã ghi, không đè bảng lên
    questBoard.close(); // K-260101-441: chơi chung không dừng ván, bảng nhiệm vụ còn mở thì nằm đè nút màn thắng (một mình không thể vừa mở bảng vừa thắng).
    this.store.set({ screen: 'victory', summary: { ...run } });
    // US-M4X-33: thanh tẩy Rồng + Đèn Trụ cuối → cảnh kết thúc tuyến chính (một lần; bảng thắng nằm dưới, hiện ra khi xong/bỏ qua).
    if (this.character && !this.party && shouldPlayEnding(this.content, this.character.flags, levelId)) this.store.set({ ending: { id: toastSeq++, mode: 'auto' } });
    this.offerPendingBossPick(2000);
  }

  /** US-M4X-02: tới lối thoát + rời (confirm) → cổng vùng chờ mở thành vĩnh viễn; lượt mới không qua lối thoát → bỏ cờ chờ. */
  private async leaveRegion(charId: string, confirm: boolean, only?: string[]) {
    const out = await this.service.dispatch<{ unlocked: string[] }>({ type: 'region.leave', charId, requestId: newRequestId(), confirm, ...(only ? { only } : {}) });
    if (!out.ok) return;
    for (const id of out.value.unlocked) {
      const next = this.content.regionById.get(id);
      if (next) this.toast(`Cổng ${next.name} đã mở! Về làng, đi qua cổng để lên đường.`, 'reward');
    }
    if (out.value.unlocked.length > 0) this.emitCharacter();
  }

  /** Grant đã cấp (rương đã mở) — để vào lại màn thấy rương mở sẵn. */
  grantedKeys(): Set<string> {
    const charId = this.store.get().charId;
    const view = charId ? this.service.view(charId) : undefined;
    return new Set(view ? view.grants.keys() : []);
  }

  emitCharacter() {
    const c = this.character;
    if (c) this.bus.emit('characterChanged', c);
  }

  /** Dải cảnh báo rơi mốc bộ (chỉ khi chính bé tháo/đổi đồ): tự tắt sau SET_WARN_MS, không chặn thao tác. */
  warnSetDrop(drops: SetDrop[]) {
    if (!drops.length) return;
    const id = toastSeq++;
    this.logs.log.event('ui.setWarn', { drops: drops.map((d) => `${d.setId} ${d.from}→${d.to}`) });
    this.store.set({ setWarn: { id, drops } });
    setTimeout(() => this.store.set((s) => (s.setWarn?.id === id ? { setWarn: null } : {})), SET_WARN_MS);
  }

  /** US-M4X-33: Xem lại cảnh kết thúc (album) — chỉ khi đã có `mainStoryDone`; không ghi gì thêm. */
  replayEnding() {
    if (!this.character || !canReplayEnding(this.character.flags)) return;
    this.store.set({ ending: { id: toastSeq++, mode: 'replay' } });
  }

  /** US-M4X-33: cảnh kết thúc xong hoặc bé bấm Bỏ qua → lần đầu ghi cờ bền `mainStoryDone` (mở nội dung sau game). */
  async finishEnding(id?: number) {
    const e = this.store.get().ending;
    if (!e || (id !== undefined && e.id !== id)) return;
    this.store.set({ ending: null });
    const charId = this.store.get().charId;
    if (!endingWritesFlag(e.mode) || !charId) return;
    const out = await this.service.dispatch({ type: 'story.ending', charId, requestId: newRequestId() });
    if (out.ok) this.emitCharacter();
    this.logs.log.event('ui.ending', { ok: out.ok });
  }

  /** US-M4X-32: phát clip mở gói (tự đóng sau clip + giữ icon; bấm/bỏ qua đóng sớm qua closePackReveal). */
  revealPack(unlock: string) {
    const c = this.character;
    const r = c ? packRevealFor(this.content, c.classId, unlock) : null;
    if (!r) return;
    const id = toastSeq++;
    this.logs.log.event('ui.packReveal', { skill: r.skillId, pack: r.pack });
    this.store.set({ packReveal: { id, ...r } });
    setTimeout(() => this.closePackReveal(id), PACK_REVEAL_MS + PACK_REVEAL_HOLD_MS);
  }

  closePackReveal(id?: number) {
    this.store.set((s) => (s.packReveal && (id === undefined || s.packReveal.id === id) ? { packReveal: null } : {}));
  }

  toast(text: string, tone: Toast['tone'] = 'info', item?: Toast['item']) {
    this.logs.log.event('ui.toast', { text, tone });
    // B-287: toast Tự mặc đồ ("🧥 món") đến liên tiếp → gộp thành 1 toast "🧥 Đã mặc N món" (không chồng 3–5 cái); tối đa 3 toast cùng lúc.
    const prev = item ? this.store.get().toasts.find((x) => x.item !== undefined || x.worn !== undefined) : undefined;
    const worn = prev && text.startsWith('🧥 ') ? (prev.worn ?? 1) + 1 : 0;
    const t: Toast = worn ? { id: toastSeq++, text: `🧥 Đã mặc ${worn} món`, tone, worn } : { id: toastSeq++, text, tone, ...(item ? { item } : {}) };
    this.store.set((s) => ({ toasts: [...s.toasts.filter((x) => x.id !== prev?.id).slice(-2), t] }));
    setTimeout(() => this.store.set((s) => ({ toasts: s.toasts.filter((x) => x.id !== t.id) })), 3200);
  }
}

/** Rút gọn dữ liệu đưa vào nhật ký: chuỗi dài bị cắt, mảng/đối tượng lớn chỉ giữ phần đầu (tránh dòng nhật ký phình to). */
export function trimData<T>(v: T, depth = 0): T {
  if (typeof v === 'string') return (v.length > 160 ? `${v.slice(0, 160)}…` : v) as T;
  if (Array.isArray(v)) return (depth > 3 ? `[${v.length}]` : v.slice(0, 12).map((x) => trimData(x, depth + 1))) as T;
  if (v && typeof v === 'object') {
    if (depth > 3) return '{…}' as T;
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v as Record<string, unknown>).slice(0, 24)) if (x !== undefined) out[k] = trimData(x, depth + 1);
    return out as T;
  }
  return v;
}
