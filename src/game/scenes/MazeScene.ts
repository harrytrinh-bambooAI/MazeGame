// Scene chơi một màn: chạy mô phỏng bước cố định, đồng bộ hình ảnh, chuyển sự kiện sang App (thưởng, lưu).
import { teamRoles } from '@/party/roleBadge';
import { holdOf } from '@/sim/mechanisms/hold';
import Phaser from 'phaser';
import type { App, AppEvents } from '@/app/App';
import type { NudgeData, NudgeSnap } from '@/app/voiceNudge';
import voiceNudgeData from '@/content/data/voiceNudge.json';
import { raceKindOf, holdModeOf, isHoldLevel, isQuizLevel } from '@/domain/race';
import { resetQuiz } from '@/sim/quizMap';
import { Tile } from '@/sim/grid';
import { uuidFrom } from '@/core/ids';
import { Rng } from '@/core/rng';
import { petStage } from '@/domain/album';
import { lockedSkillHint, skillsFor } from '@/domain/character/skills';
import { talentEffectsOf, talentLaneOf } from '@/domain/character/talents';
import { engineOptionsFor } from '@/sim/engines/lanes';
import type { ClassId } from '@/content';
import { EngineFxView, engineStyleOf } from '../view/engineFxView';
import { gaugeModel, type GaugeModel } from '../view/engineGauge';
import { CLASS_KIT_LIVE, kitCombat, kitSkillsFor, kitWeaponOf } from '@/domain/character/classKit';
import { questKeyText, regionKeyName } from '@/domain/regionKeys';
import { characterGear, characterStats, equipmentBonuses, SET_TIER_LIVE } from '@/domain/items/equipment';
import { setAura } from '../view/setAura';
import type { Hero } from '@/sim/hero';
import { spawnShadows } from '../view/shadowClones';
import { assassinBaseClip, dashDir, isBeastCast, weaponHitClip } from '../view/skillProg';
import { towerSegments } from '@/domain/story/progress';
import type { HeroWeapon } from '@/sim/hero';
import type { Pet } from '@/sim/pet';
import type { PartyContext } from '@/party/context';
import { PARTY_EASE } from '@/party/cap';
import { buildPartyWorld, partyCoop, partyHe, partyWorldCap, type ClientLink, type HostLink } from '@/party/link';
import { buildSummary, enginesForParty, seatFromBase, seatFromSummary, hxForParty } from '@/party/summary';
import { REVIVE_RANGE } from '@/sim/party';
import type { WorldTrace } from '@/sim/trace';
import { NO_INPUT, type HeroInput } from '@/sim/types';
import type { CharacterRecord } from '@/domain/records';
import type { LevelDef } from '@/sim/level';
import { TILE } from '@/sim/grid';
import { levelRegion, resolveLevel } from '@/sim/resolveLevel';
import { withClassPad } from '@/app/classPad';
import { HERO_GATE } from '@/domain/commands/heroCommands';
import { genArgsFor, takePrefetched } from '../mazeGen/asyncLevel';
import type { SimEvent } from '@/sim/types';
import { STEP_MS, World, center, type WorldSnapshot } from '@/sim/world';
import { WorldLogger } from '@/sim/worldLogger';
import { attachAtlases, createAnimations, queueBundle, queueHeroAtlases, queueSceneHeroes, type AtlasFile } from '../assets/AssetLoader';
import { ART_SLOW_MS, HeroArt } from '../view/heroArt';
import { baseAtlas, isLateHero, pairReady, waitPair } from '@/assets/pairs';
import { charAtlas, guardianLike, profileAtlas } from '@/domain/character/look';
import { activeSkin, markSkinFailed } from '@/domain/mapSkin';
import { tileGroupFor } from '../view/tileGroupFor';
import { pickMazeMusic } from '../audio/musicSelect';
import { createMechViews, type MechView } from '../view/mech';
import { UPPER_HERO } from '../view/mech/layers';
import type { AudioDirector } from '../audio/AudioDirector';
import { Sfx } from '../audio/Sfx';
import { eventSfx } from '../audio/sfxCues';
import { DEPTH, RES, ZOOM, layout } from '../config';
import { PerfMonitor } from '../dev/PerfMonitor';
import { InputMap } from '../input/InputMap';
import { BossView, EnemyView, HeroView, PetView } from '../view/ActorView';
import { stackBuffRows } from '../view/alchView';
import { drawBossProps, PropSprites } from '../view/BossProps';
import { QuestPropsView } from '../view/QuestProps';
import { GearView } from '../view/GearView';
import { CastleView } from '../view/CastleView';
import { haptic } from '@/app/haptics';
import { potionCooldowns } from '@/domain/potionCd';
import { getSlots, isPotion, type PotionKind, type SlotIndex, type SlotItem } from '@/app/potionPick';
import { FogView } from '../view/FogView';
import { FxView } from '../view/FxView';
import { LevelGlow } from '../view/levelGlow';
import { BossCardGate } from '../view/bossCard';
import { CAM_Y, isTap, leftPlaza, nearPlaza, onPlaza, pathGate, villageCamY, type Box } from '../view/villageArt';
import { CombatFeel } from '../view/CombatFeel';
import { trialAllowed, trialSkillFor } from '../skillTrial';
import { addDummies, DUMMY_ID, pinDummies, PRACTICE_ID } from '@/sim/practice';
import { DummyView } from '../view/dummyView';
import { coopNudgeTarget } from '../view/coopProps';
import { LevelView } from '../view/LevelView';
import { MineView } from '../view/MineView';
import { RepairCartView } from '../view/RepairCartView';
import { SwampView } from '../view/SwampView';
import { FAKE_CLUE } from '../view/swampMechs';
import { elementMark } from '../view/elementMarks';
import { exitGuide, exitGuideText, resumeGateRegion } from '../view/exitGuide';
import { frameSource } from '../assets/AssetLoader';
import { shouldAutoRead, speech } from '@/app/speech';
import { sayHold } from '@/app/holdVoice';
import { PartyMarks } from '../view/partyMarks';
import { lookSeat } from '../view/seatLook';
import { markReactions } from '@/app/reactionSeen';
import { sayFirst } from '@/app/elementVoice';
import { bigParty, leftSeat, SEAT_COLORS } from '../view/seats';
import type { HudScene } from './HudScene';
import { BeastView } from '../view/beastView';
import { ghostAtlas, MAX_GHOSTS, RaceView } from '../view/RaceView';
import { PILLAR_BELL, purifyBursts, purifyToast } from '../view/bossPurify';
import { clearCartLane, ghostRivals, raceRecords } from '@/app/raceStore';
import { friendPick, infoCard, type InfoCardTarget } from '@/app/infoCardApi';

/** K-393 (PD-559): vật bổ trợ rơi khi hạ quái, thay Pin kỹ năng — chơi thật một mình + tổ đội (host quyết định, khách nhận qua ảnh). */
const BUFF_DROPS_LIVE = true;

export interface MazeSceneData {
  /** Chỗ đứng ở Làng (ra khỏi Phòng Thử). */
  at?: { x: number; y: number };
  app: App;
  charId: string;
  levelId: string;
  /** Tiếp tục lượt chơi dở: giữ runId (khóa thưởng không đổi → không nhận trùng) + ảnh chụp trạng thái. */
  resume?: { runId: string; state: unknown };
}

const AUTOSAVE_MS = 30_000;
/** Hình của bạn tải hỏng (K-867 L1): hỏi lại tối đa 2 lần, cách nhau 3 s. */
const ART_RETRIES = 2;
const ART_RETRY_MS = 3000;

/** Lý do nút Giúp không được (host trả `helpNo`) → biểu tượng ngắn. */
const HELP_NO: Record<string, string> = { giver_down: '💤', cooldown: '⏳', no_target: '🔍', out_of_range: '🔍', full_hp: '✅', bad_target: '🔍' };

const MAX_STEPS_PER_FRAME = 6;
const MAX_STEPS_FAST = 40;

export class MazeScene extends Phaser.Scene {
  app!: App;
  world!: World;
  input2!: InputMap;
  readonly perf = new PerfMonitor();
  private data_!: MazeSceneData;
  /** Đọc được từ hook test (`mapDump().decor`). */
  levelView!: LevelView;
  /** Mỏ Pha Lê: ray tuyến chính, đèn hầm, máy khoan (S2-d); hook test đọc `mapDump().mine`. */
  mineView: MineView | null = null;
  repairCartView: RepairCartView | null = null;
  /** Đầm Lầy Sương: ván hẹp 1 ô, đèn tín hiệu cam (S3-d); hook test đọc `mapDump().swamp`. */
  swampView: SwampView | null = null;
  private mechViews: MechView[] = [];
  /** Lâu Đài Nhật Nguyệt: cờ vàng kim, đèn trăng, chấm mắt quái ẩn ban đêm (S5-d); hook test đọc `mapDump().castle`. */
  castleView: CastleView | null = null;
  private heroView!: HeroView;
  /** Thành Cổ Bánh Răng: vạch dẫn theo khu, đèn xưởng, đèn đỏ cảnh báo, chớp bản đồ nhỏ (S4-d); hook test đọc `mapDump().gear`. */
  gearView: GearView | null = null;
  /** US-M4X-02: mũi tên chỉ lối thoát khi cổng vùng kế đang chờ mở (bật sau khi hạ boss). */
  private exitArrow: Phaser.GameObjects.Image | Phaser.GameObjects.Triangle | null = null;
  /** Chơi chung (LAN): mọi anh hùng theo chỗ; chơi một mình = [heroView]. */
  private heroViews: HeroView[] = [];
  /** Bé mà mỗi hình được dựng cho (anh hùng + tên, nghề, giới): chỗ đổi sang bé mới (G2) thì dựng lại hình. */
  private viewOf = new WeakMap<HeroView, { h: World['heroes'][number]; who: string }>();
  private mkHeroView: ((h: World['heroes'][number]) => HeroView) | null = null;
  /** HP-3: hình cặp bé + nghề — tải xong thì thay, cặp không dùng nữa thì trả. */
  private art: HeroArt | null = null;
  /** Tên hình mong muốn của một chỗ / hình của mình (chắc chắn có hình gốc đã nạp). */
  private wantArt: (seat: number) => string = () => '';
  private myArt = '';
  /** Ván chơi chung đang chạy (null = một mình). */
  party: PartyContext | null = null;
  private beasts!: BeastView;
  private marks: PartyMarks | null = null;
  /** Emote đang vẽ trên đầu từng chỗ (test). */
  get partyEmotes(): readonly (string | null)[] {
    return this.marks?.shown ?? [];
  }
  get partyPingLevels(): readonly string[] {
    return this.marks?.pingLevels ?? [];
  }
  get partyEmoteSeen(): readonly (readonly [string, number][])[] {
    return this.marks?.seen ?? [];
  }
  /** Màn ngắn Đợt 2 (Nhanh / đường đua / hành lang bẫy): đồng hồ + bóng ma. */
  private race: RaceView | null = null;
  private localPet: Pet | null = null;
  private otherPetViews = new Map<number, PetView>();
  private helpPending = 0;
  private partyEnded = false;
  private enemyViews = new Map<number, EnemyView>();
  private dummyViews = new Map<number, DummyView>();
  private fx!: FxView;
  /** Đợt 1A: cảm giác chiến đấu (chỉ hình/âm) + Pin kỹ năng. */
  feel!: CombatFeel;
  private fog!: FogView;
  private bossView: BossView | null = null;
  private bossProps: Phaser.GameObjects.Graphics | null = null;
  private bossPropSprites: PropSprites | null = null;
  private questProps: QuestPropsView | null = null;
  private petView: PetView | null = null;
  private petCheckAt = 0;
  private slowGfx!: Phaser.GameObjects.Graphics;
  private slowDrawn = 0;
  private stunTipShown = false;
  private lastSaveAt = 0;
  private sfx!: Sfx;
  private acc = 0;
  private paused = false;
  private levelGlow: LevelGlow | undefined;
  /** #58: thẻ boss một lần trong ván (giữ ở cảnh, HUD dựng lại không phát lại). */
  private bossCard = new BossCardGate();
  /** #60: cổng của mục tiêu bé này (null = không trỏ cổng mở nào); tính lại mỗi 0,2 s. */
  villageGate: string | null | undefined;
  private villageMs = 0;
  /** Đứng sát bệ giữa làng và không có gì khác để Dùng (HudScene đọc). */
  plazaNear = false;
  private camY: number = CAM_Y;
  private camHome = false;
  /** «Giữ Cổng»: ván đã thắng và đã xử lý (thưởng nhận một lần). */
  private holdWon = false;
  private quizWon = false;
  /** Đang xem bản đồ lớn (HUD) — dừng mô phỏng như tạm dừng nhưng không mở bảng Dừng. */
  private mapPaused = false;
  /** HUD gắn khi bản đồ lớn mở: Esc gọi để đóng. */
  mapCloser: (() => void) | null = null;
  private finished = false;
  /** B-317: số đòn cỗ máy (enemyHit eng:true) của chính bé này trong ván → ⭐ qua lệnh talent.mastery khi rời ván. */
  private engHits = 0;
  /** US-091-13/15: vẽ cỗ máy (trần 60 hạt, số gộp ×N). */
  engineFx!: EngineFxView;
  /** Đồng hồ cỗ máy: quái bé đánh trúng gần nhất; số nhảy của chuỗi LAN mới nhất; đã thấy sự kiện `eng` (máy khách). */
  private gaugeHit = { uid: -1, pending: 0, shown: 0, engSeen: false };
  /** Mô hình đồng hồ cỗ máy của bé này (HUD vẽ); cờ tắt / không Lối / cỗ máy tắt → null. */
  gauge(): GaugeModel | null {
    const ch = this.app.character;
    if (!ch) return null;
    const g = this.gaugeHit;
    // Máy vừa nhường vai chủ còn giữ `engines` cũ: máy khách chỉ tin số chủ gửi (K-440 C-1).
    const casts = ((!this.party || this.party.isHost ? this.world.engines?.layers : undefined) ?? this.world.castCounts)[this.mySeat] ?? 0;
    return gaugeModel(this.app.content, { classId: ch.classId, flags: ch.flags, seat: this.mySeat, stacks: this.world.engines?.stacks ?? null, lastHitUid: g.uid, jumps: g.shown, casts, engineOn: !!this.world.engines || g.engSeen || casts > 0 });
  }
  private runId = '';
  private unsubs: (() => void)[] = [];
  /** Nhật ký phiên (null khi tắt) — chỉ đọc world, không ảnh hưởng mô phỏng. */
  private wlog: WorldLogger | null = null;
  private logSummed = false;
  private logSession: string | null = null;
  /** Tên + vùng của màn (mở nhật ký muộn khi máy này lên host giữa ván). */
  private logName = { name: '', region: '' };
  private lastPerfLogAt = 0;
  /** Bật bởi hook test: anh hùng không mất máu, không ngã (World.godMode). */
  god = false;
  /** Trace kiểm thử đang ghi (hook `__mca.trace`, chỉ dev/test; null = tắt). Chỉ đọc world. */
  trace: WorldTrace | null = null;
  get isVillage() {
    return this.data_.levelId === 'village';
  }
  /** Phòng Thử: không lưu lượt dở, không bình, không mất máu, bù nhìn đứng yên. */
  get isPractice() {
    return this.data_?.levelId === PRACTICE_ID;
  }
  private get hostLink(): HostLink | null {
    return this.party?.host ?? null;
  }
  private get clientLink(): ClientLink | null {
    return this.party?.client ?? null;
  }
  /** Chỗ của máy này trong sim (một mình = 0). */
  get mySeat() {
    return this.world.viewSeat;
  }
  /** Trạng thái mạng cho giao diện: ok · stalled (📡) · wait (⏸👑 chờ chủ phòng) · closed. Một mình = ok. */
  netState(): 'ok' | 'stalled' | 'wait' | 'closed' {
    return this.party?.link.state() ?? 'ok';
  }

  /** Sau khi nạp: có hình mới thì trả hình cũ (ở Phòng Thử vẫn giữ hình thật); hình mới chưa về hay tải hỏng thì vẽ tiếp hình cũ. */
  private settleArt(petId: string | null | undefined) {
    // Hình mới chưa vào bộ nhớ: không trả gì, `HeroArt` vẽ tiếp hình cũ và thay khi tải xong.
    if (!this.drawable(this.myArt)) return;
    queueHeroAtlases(this, [this.myArt, ...(this.isPractice && this.realArt ? [this.realArt] : [])], petId, false, () => {});
  }

  /** Bệ Đổi Nghề: hình bé đang xem trước, và việc nạp / trả đang xếp hàng. */
  private wantHero: string | null = null;
  private heroLoading: Promise<void> = Promise.resolve();

  /** AC 3-3: nạp sẵn hình bé đang xem ở Bệ; đổi ý hay đóng màn (`null`) thì trả. Bộ nhớ chỉ giữ thêm nhiều nhất MỘT bé. Chỉ ở Làng một mình. */
  prefetchHero(want: string | null): Promise<void> {
    this.wantHero = want;
    return (this.heroLoading = this.heroLoading.then(async () => {
      if (want !== this.wantHero || !this.sys.isActive() || !this.isVillage || this.party) return;
      const me = this.app.service.view(this.data_.charId)?.character;
      if (!me) return;
      // Hình đang vẽ (kể cả hình lùi khi cặp chưa gắn) không được trả.
      const drawn = this.children.list.flatMap((o) => (o as Phaser.GameObjects.Sprite).texture?.key.replace(/-\d+$/, '') ?? []);
      const keepArt = [this.myArt, this.realArt || this.myArt, ...drawn.filter((k) => /^[a-z]+_[mf](_(bo|sua|kem))?$/.test(k)), ...(want ? [want] : [])];
      // Cặp bé + nghề: tải xong (tối đa 3 s) thì nạp đúng cặp, chưa thì nạp hình nghề.
      if (want && !pairReady(want)) await waitPair(want, 3000);
      if (want !== this.wantHero || !this.sys.isActive()) return;
      const files: AtlasFile[] = [];
      queueHeroAtlases(this, keepArt, me.petId, false, (f) => files.push(f));
      // Lỗi tải: bỏ qua, cảnh kế tự nạp như cũ.
      await attachAtlases(this, files, () => want === this.wantHero && this.sys.isActive()).catch((e) => console.warn('Không nạp sẵn được hình', e));
    }));
  }

  /** Hình thật của bé ở lần dựng gần nhất ngoài Phòng Thử: vào thử nghề khác vẫn giữ, để lúc ra khỏi phải tải lại. */
  private realArt = '';
  /** Hình đang giữ tạm qua lúc dựng lại cảnh (vào / ra phòng, đổi nghề): nạp xong hình mới rồi mới trả. */
  private heldArt: string[] = [];

  /** Hook test: tua nhanh mô phỏng (1 = thời gian thật). */
  timeScale = 1;

  constructor() {
    super('Maze');
  }

  init(data: MazeSceneData) {
    this.data_ = data;
    this.app = data.app;
    this.acc = 0;
    this.paused = false;
    this.mapPaused = false;
    this.levelGlow = undefined;
    this.bossCard = new BossCardGate();
    this.villageGate = undefined;
    this.villageMs = 200;
    this.plazaNear = false;
    this.finished = false;
    this.holdWon = false;
    this.quizWon = false;
    data.app.store.set({ holdEnd: null, quizEnd: null });
    this.engHits = 0;
    this.gaugeHit = { uid: -1, pending: 0, shown: 0, engSeen: false };
    this.exitArrow = null; // cảnh dùng lại giữa các lượt → bỏ mũi tên đã huỷ của lượt trước
    this.enemyViews.clear();
    this.dummyViews.clear();
    this.feel = null as unknown as CombatFeel; // dựng lại trong create (không mang Pin kỹ năng của lượt trước)
    this.party = data.app.party;
    this.partyEnded = false;
    // Chơi chung: runId = hạt giống chung của ván → khóa thưởng ổn định khi nối lại (không nhận trùng).
    const testSeed = data.app.nextRunSeed;
    data.app.nextRunSeed = null;
    this.runId = this.party?.info.start.seed ?? data.resume?.runId ?? testSeed ?? uuidFrom(new Rng(`${data.charId}:${data.levelId}:${Date.now()}`));
    this.lastSaveAt = 0;
    this.wlog = null;
    this.askedArt.clear();
    this.artFails.clear();
    this.trace = null; // scene dùng lại giữa các màn (`__mca.load`): trace cũ không ghi sang World mới
    this.logSummed = false;
    this.lastPerfLogAt = 0;
  }

  preload() {
    // B-278: chỉ nạp anh hùng của nghề đang chơi (chơi chung: đủ 6 vì bạn có thể vào giữa ván); vùng cũ được trả lại trong queueBundle.
    const me = this.app.service.view(this.data_.charId)?.character;
    const want = !me ? 'all' : [charAtlas(me)];
    // K-401: chơi chung chỉ nạp nghề / giới / pet của người thật trong tổ (người vào giữa ván: nạp thêm lúc họ vào, xem syncViews).
    if (this.party && want !== 'all')
      for (const p of this.party.info.profiles) {
        if (!p) continue;
        const art = profileAtlas(p);
        const base = baseAtlas(art);
        // K-260101-168: hình nghề thêm sau của BẠN chưa tải thì không chờ ở màn nạp; loadMateArt nạp bù giữa ván.
        const later = isLateHero(base) && !pairReady(art) && !pairReady(base) && !this.hasArt(base);
        if (!later && !want.includes(art)) want.push(art);
      }
    const pets = this.party ? [me?.petId, ...this.party.info.start.seats.map((b) => b.pet)] : me?.petId;
    // B-289: đua 🏁 có bóng ma của nhân vật khác nghề/giới cùng máy → nạp thêm atlas của chúng (cùng danh sách RaceView vẽ: ghostRivals).
    if (want !== 'all' && me)
      for (const r of ghostRivals(raceRecords(this.data_.levelId), me.id, new Set(this.app.store.get().characters.map((c) => c.id)), MAX_GHOSTS))
        want.push(ghostAtlas(r, this.app.store.get().characters));
    // Bé không bao giờ thấy khối thay thế: ở Làng và Phòng Thử, hình cũ chỉ được trả SAU khi hình mới đã vào bộ nhớ.
    this.heldArt = HERO_GATE.live && !this.party && (this.isVillage || this.isPractice) ? [...new Set([this.myArt, this.realArt, ...this.heldArt])].filter((k) => k && this.drawable(k)) : [];
    queueSceneHeroes(this, want === 'all' ? want : [...want, ...this.heldArt], pets);
    const region = levelRegion(this.app.content, this.data_.levelId);
    const skin = tileGroupFor(this.app.content, region, me?.flags ?? {}); // US-090: chỉ nạp atlas bộ map đang dùng của vùng này
    queueBundle(this, region, skin === `tiles_${region}` ? undefined : skin, !/^(gen|quick|race):/.test(this.data_.levelId)); // K-396: mê cung sinh / nhanh / đua không có boss → khỏi nạp atlas boss
  }

  create() {
    createAnimations(this);
    const { app } = this;
    const content = app.content;
    const char = app.service.view(this.data_.charId)!.character;
    const party = this.party;
    // Chơi chung: mọi máy dựng CÙNG một màn từ id + cấp + số người của host (mê cung sinh theo hạt giống, xác định).
    // US-MAZE-07: màn sinh theo seed đã dựng sẵn trong Web Worker (BootScene) → lấy ra; không có thì dựng như cũ.
    const genArgs = genArgsFor(app, this.data_.charId, this.data_.levelId);
    const resolved =
      (genArgs && takePrefetched(genArgs)) ??
      (party ? resolveLevel(content, this.data_.levelId, party.info.start.lv, this.isVillage ? undefined : char, genArgs!.partyN) : resolveLevel(content, this.data_.levelId, char.level, char));
    // DN-10: Bệ Đổi Nghề chỉ có khi cờ bật.
    const level = this.isVillage && HERO_GATE.live ? { ...resolved.level, ...withClassPad(resolved.level, app.standAtPad, !!app.changeLock()) } : resolved.level;
    app.standAtPad = false;
    app.setRunName(resolved.name);
    this.world = this.makeWorld(level, char);
    if (this.isPractice) addDummies(this.world);
    // Ra khỏi Phòng Thử: đứng lại đúng chỗ cũ ở Làng.
    if (this.data_.at) for (const p of [this.world.hero.pos, this.world.hero.prev]) Object.assign(p, this.data_.at);

    this.applyWeapon();
    if (this.data_.resume?.state) {
      try {
        this.world.restore(this.data_.resume.state as WorldSnapshot);
        app.toast('Tiếp tục hành trình từ điểm an toàn gần nhất.', 'info');
      } catch (e) {
        console.warn('Không khôi phục được lượt chơi dở', e);
      }
    }
    // Nit Ben B9b: tiếp lượt dở đã hạ boss (cờ cổng chờ còn) → bật lại mũi tên chỉ lối thoát.
    const gate = resumeGateRegion(char.flags, { resume: !!this.data_.resume?.state, party: !!party });
    if (gate) this.showExitGuide(gate);
    this.logName = { name: resolved.name, region: level.regionId };
    if (!this.clientLink) this.startLog(resolved.name, level.regionId);
    const baseGroup = `tiles_${level.regionId}`;
    let tileGroup = tileGroupFor(content, level.regionId, char.flags);
    if (tileGroup !== baseGroup && !frameSource(this, tileGroup, 'floor_0')) {
      markSkinFailed(level.regionId, activeSkin(content, level.regionId, char.flags)!.id); // atlas bộ lỗi tải → Gốc, thẻ ở Căn cứ có ⚠
      tileGroup = baseGroup;
    }
    this.levelView = new LevelView(this, this.world, tileGroup, () => !!app.store.get().settings.reduceMotion, baseGroup);
    this.levelView.setCartName(char.cartName);
    this.mechViews = createMechViews(this, this.world);
    this.mineView = level.regionId === 'crystal_mine' ? new MineView(this, this.world, () => !!app.store.get().settings.reduceMotion) : null;
    this.repairCartView = app.content.regionById.get(level.regionId ?? '')?.repairCart ? new RepairCartView(this, this.world, () => !!app.store.get().settings.reduceMotion) : null;
    this.swampView = level.regionId === 'mist_swamp' ? new SwampView(this, this.world, () => !!app.store.get().settings.reduceMotion) : null;
    this.gearView = level.regionId === 'gear_citadel' ? new GearView(this, this.world, () => !!app.store.get().settings.reduceMotion) : null;
    this.castleView = level.regionId === 'sun_moon_castle' ? new CastleView(this, this.world, this.mechViews) : null;
    if (this.isVillage) this.levelView.drawTower(towerSegments(content, char.flags));
    this.wantHero = null;
    app.heroPrefetch = (want) => this.prefetchHero(want);
    this.myArt = charAtlas(char);
    if (this.heldArt.length) this.settleArt(char.petId);
    if (!this.isPractice) this.realArt = this.myArt;
    this.wantArt = (seat) => {
      const prof = party?.info.profiles[seat];
      return seat === this.mySeat || !prof ? this.myArt : profileAtlas(prof);
    };
    const art = (this.art = new HeroArt(this, (gone) => this.undress(gone), () => this.artBackOnline()));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => art.dispose());
    art.hold(this.heldArt.filter((k) => k !== this.myArt));
    if (!party) art.fetchLate(this.myArt); // chơi chung: loadMateArt nạp bù cả hình của mình
    this.mkHeroView = (h) => {
      const v = new HeroView(this, art.pick(this.wantArt(h.seat), this.myArt, h.seat !== this.mySeat), h);
      v.shieldTint = (fx) => {
        const hex = !this.app.content.talents.live ? undefined : this.app.content.engines.elementStyles[/^kit_[a-z]+_([a-z]+)_\d+$/.exec(fx)?.[1] ?? '']?.colors[0];
        return hex ? parseInt(hex.slice(1), 16) : null;
      };
      v.setAura(null, () => !!app.store.get().settings.reduceMotion); // S97-16: hiệu ứng buff của mọi bé tôn trọng giảm chuyển động
      this.viewOf.set(v, { h, who: this.whoAt(h.seat) });
      return v;
    };
    this.shadows = []; // cảnh dựng lại: sprite cũ đã bị huỷ cùng cảnh
    this.heroViews = this.world.heroes.map(this.mkHeroView);
    this.heroView = this.heroViews[this.mySeat]!;
    // Chạm bạn → thẻ thông tin (US-SOC-2): chạm nhanh (≤ 300 ms, ≤ 10 px) lên canvas hoặc vùng cần ảo. Kéo cần ảo không mở thẻ.
    this.tapOff?.();
    this.tapOff = party ? this.watchMateTaps() : null;
    if (this.isVillage) this.watchPlazaTaps();
    this.syncAura();
    if (party)
      this.marks = new PartyMarks(this, this.world, party.info.profiles, this.mySeat, () => !!app.store.get().settings.reduceMotion, (seat) => {
        const now = performance.now();
        const e = party.emotes.at(seat, now);
        return e ? { ...e, now } : null;
      }, (seat) => party.pingOf(seat), () => party.info.party, () => {
        const hud = this.scene.get('Hud') as HudScene | undefined;
        return hud?.scene.isActive() ? { zone: hud.tagZone(), ...hud.bossCover() } : { zone: null, tip: false, top: 0 };
      }, (seat) => lookSeat(party.lookParty, seat));
    for (const e of this.world.enemies)
      if (e.def.id === DUMMY_ID) this.dummyViews.set(e.uid, new DummyView(this, e.pos));
      else this.enemyViews.set(e.uid, new EnemyView(this, e));
    const shooter = this.world.enemies.find((e) => e.def.attack.projectileSpeed)?.def.atlas ?? null;
    this.fx = new FxView(this, shooter, () => !!app.store.get().settings.reduceMotion);
    this.fx.setSkillFx(app.content.skillFx); // chiêu mạnh dần theo mốc (FX-PROGRESSION-094)
    this.beasts = new BeastView(this, { reduceMotion: () => !!app.store.get().settings.reduceMotion, heroSprite: (seat) => this.heroViews[seat]?.sprite, mirror: () => !!this.party && !this.party.isHost });
    this.engineFx = new EngineFxView(this, this.fx, () => !!app.store.get().settings.reduceMotion);
    this.fog = new FogView(this, this.world);
    this.bossView = null;
    this.bossProps = null;
    this.bossPropSprites = null;
    this.questProps = new QuestPropsView(this, this.world, () => !!app.store.get().settings.reduceMotion, () => this.sfx.key());
    this.slowDrawn = 0;
    this.stunTipShown = false;
    this.beastStuns.clear();
    if (this.world.boss) this.bossView = new BossView(this, this.world.boss, () => !!app.store.get().settings.reduceMotion);
    const petSkin = char.petSkin ? content.pets.skins.find((x) => x.id === char.petSkin) : undefined;
    this.localPet = this.world.pets.find((p) => p.ownerSeat === this.mySeat) ?? null;
    this.petView = this.localPet ? new PetView(this, this.localPet, petSkin, petStage(content, char, char.petId)) : null;
    this.race = RaceView.create(this, this.world, this.data_.levelId, app, char, !!party);
    // Pet của các bạn (không có ngoại hình/chặng riêng của máy này).
    this.otherPetViews.clear();
    for (const p of this.world.pets) if (p !== this.localPet) this.otherPetViews.set(p.ownerSeat, new PetView(this, p));
    this.slowGfx = this.add.graphics().setDepth(DEPTH.floorObjects + 2);
    this.sfx = new Sfx(this);
    const onSwap = (mode: 'day' | 'night') => {
      this.sfx.shellSwap(mode === 'night');
      this.events.emit('shellSwapCue', mode);
    };
    this.events.on('shellSwap', onSwap);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off('shellSwap', onSwap));

    const cam = this.cameras.main;
    cam.setZoom(ZOOM);
    // Lề ngoài bản đồ để anh hùng ở góc không bị khung HUD che (HUD gọn trên điện thoại chiếm nhiều màn hơn → lề rộng hơn).
    const mx = TILE * 3 * layout.hudK;
    const my = TILE * 2.5 * layout.hudK;
    cam.setBounds(-mx, -my, level.grid.w * TILE + mx * 2, level.grid.h * TILE + my * 2);
    this.startCam();
    cam.startFollow(this.heroView.sprite, false, 0.14, 0.14, 0, this.camY);
    this.race?.applyCamera(cam); // sau startFollow (startFollow đặt lại độ lệch)
    cam.setDeadzone(48, 32);
    cam.setBackgroundColor(0x080a12);
    this.feel = new CombatFeel(
      {
        scene: this,
        world: () => this.world,
        fx: () => this.fx,
        sfx: () => this.sfx,
        reduceMotion: () => !!app.store.get().settings.reduceMotion,
        enemyView: (uid) => this.enemyViews.get(uid),
        bossView: () => this.bossView,
        heroView: () => this.heroView,
        mySeat: () => this.mySeat,
        clsOf: (seat) => (seat === this.mySeat ? app.character?.classId : this.party?.info.profiles[seat]?.cls),
        toast: (t) => app.toast(t, 'reward'),
        heroSprite: (seat) => this.heroViews[seat]?.sprite,
        hint: (kind) => void sayFirst(app, kind),
        seatColor: (seat) => SEAT_COLORS[this.party ? lookSeat(this.party.lookParty, seat) : seat]!,
      },
      content.juice,
      content.combat.hero.radius,
    );
    this.feel.setupTrial({
      allowed: !BUFF_DROPS_LIVE && !this.isPractice && trialAllowed({ village: this.isVillage, party: !!party, level: char.level }, content.juice.skillTrial) && !this.data_.resume,
      pick: trialSkillFor(content, char.classId, char.level, char.flags),
      seed: this.runId,
      force: new URLSearchParams(location.search).has('trial'),
    });

    const settings = app.store.get().settings;
    this.input2 = new InputMap(this, settings.bindings);
    this.input2.holdToAttack = settings.holdToAttack;
    // US-MAZE-05: Esc khi bản đồ lớn đang mở → đóng bản đồ (không mở bảng dừng).
    // K-939: một bảng đang giữ ván dừng (`paused`) thì phím của ván không mở thêm màn khác đè dưới nó; bảng tự đóng bằng Esc của nó.
    this.input2.onPause = () => (this.mapPaused && this.mapCloser ? this.mapCloser() : this.paused || this.holdOver ? undefined : app.pause());
    if (isQuizLevel(this.data_.levelId)) this.startQuiz();
    if (isHoldLevel(this.data_.levelId)) {
      const retry = () => this.holdRetry();
      app.holdRetry = retry;
      app.holdMarks = () => ({ snap: holdOf(this.world), waves: this.world.content.hold.groupsPerWave.length });
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => void (app.holdRetry === retry && (app.holdRetry = null)));
    }
    this.input2.onBag = () => (this.paused ? undefined : app.openBag());
    this.input2.onItem = (i) => this.useSlot(i);
    this.unsubs.push(
      app.bus.on('pause', () => {
        app.logs.log.event('ui.pause', { on: 1 }, this.world.time);
        this.paused = true;
        this.feel?.release();
        this.input2.clear();
        clearCartLane();
      }),
      app.bus.on('resume', () => {
        app.logs.log.event('ui.pause', { on: 0 }, this.world.time);
        this.paused = false;
        this.acc = 0;
        clearCartLane();
      }),
      app.bus.on('levelUp', () => {
        this.onLevelUp();
        this.levelLight();
      }),
      app.bus.on('characterChanged', () => this.refreshStats()),
      app.bus.on('saveNow', () => this.saveProgress()),
      app.bus.on('cheat', (c) => {
        app.logs.log.event('cheat', { op: c.op, arg: c.arg }, this.world.time);
        this.cheat(c.op, c.arg);
      }),
      app.bus.on('consumableUsed', (u) => this.applyConsumable(u)),
      app.bus.on('quitToTitle', () => this.endLog('quit')),
      app.bus.on('levelLeave', () => this.endLog('leave')),
    );
    const builtCls = char.classId;
    // Số đếm ⭐ Thuần Thục còn nợ: gửi đúng một lần. Vào Phòng Thử thì App gọi TRƯỚC khi bật chế độ thử (cảnh này đóng sau đó).
    const payMastery = async () => {
      const ch = app.character;
      // K-260101-01 (A1): đổi nghề thì cảnh cũ đóng SAU khi nghề đã đổi → số đếm của nghề cũ, bỏ.
      const hits = this.engHits;
      const laneId = !this.isPractice && hits > 0 && ch?.classId === builtCls ? talentLaneOf(app.content, ch.classId, ch.flags) : undefined;
      this.engHits = 0;
      if (laneId) await app.cmd('talent.mastery', { counts: { [laneId]: hits } });
    };
    const run = { open: () => !this.finished && !this.isVillage && !this.isPractice, settle: payMastery };
    app.sceneRun = run;
    if (app.takeStartHold()) this.paused = true;
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.endLog('leave');
      void payMastery();
      if (app.sceneRun === run) app.sceneRun = null;
      for (const u of this.unsubs) u();
      this.unsubs = [];
    });

    app.nudgeProbe = () => this.nudgeSnap();
    const spot = () => (this.isVillage ? { x: this.world.hero.pos.x, y: this.world.hero.pos.y } : null);
    app.heroSpot = spot;
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (app.heroSpot === spot) app.heroSpot = null;
    });
    app.useProbe = (type) => this.probeUse(type);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (app.nudgeProbe) app.nudgeProbe = null;
      app.useProbe = null;
    });
    this.scene.launch('Hud', { app, maze: this });
    if (!this.isVillage) this.time.delayedCall(600, () => app.tutorial('move'));
    if (party) this.startParty(party);
    this.perf.reset();
  }

  /** Nút chiêu (HUD): quái `uid` đang chờ hệ nào để ghép phản ứng. */
  reactWaiting(uid: number): string | null {
    return this.feel.waiting(uid);
  }

  /** Dựng World: một mình như xưa; host = World chuẩn từ tóm tắt đầy đủ của mọi bạn; client = World phản chiếu (không bao giờ `step`). */
  private makeWorld(level: LevelDef, char: CharacterRecord): World {
    const { app } = this;
    const content = app.content;
    const party = this.party;
    if (!party) {
      const engines = engineOptionsFor(content, [{ classId: char.classId, flags: char.flags }]);
      return new World(level, content, {
        seed: this.runId,
        ...(engines ? { engines } : {}),
        ...(app.he ? { elements: true } : {}),
        ...(app.hx ? { reactions: true } : {}),
        heroStats: characterStats(content, { ...char, classKit: CLASS_KIT_LIVE, setTier: SET_TIER_LIVE }, app.service.view(this.data_.charId)!.items),
        petId: char.petId,
        // Nghề + chiêu mốc mới (cờ classKit); ván chơi chung bật cùng cờ ở nhánh party (kit từng chỗ đi theo SeatSummary.kit).
        classKit: CLASS_KIT_LIVE,
        castRefund: true, // B-K-251227-200-1: chiêu bị đòn ngắt thì hoàn mana + hồi chiêu
        creepLive: true, // CREEP-X3 (IN-50) + BAL-08: chơi thật một mình; chơi chung bật cùng cờ ở nhánh party
        buffDrops: BUFF_DROPS_LIVE, // K-393: hạ quái rơi vật bổ trợ (thay Pin kỹ năng)
        ...(this.app.petPick ? { petPickup: true } : {}), // #55c
        heroKit: CLASS_KIT_LIVE ? kitCombat(content, char.classId, char.level, talentEffectsOf(content, char.classId, char.flags, kitWeaponOf(content, char, app.service.view(this.data_.charId)?.items ?? new Map()))) : null,
        coopQuests: true, // E2-10 R1: một mình cũng bật cờ để bước đội tự hạ dạng một người (không có bước đội thì trùng bit, AC-E2-9-2)
      });
    }
    const start = party.info.start;
    const seats = start.seats.map((b, i) => (party.isHost && party.sums[i] ? seatFromSummary(party.sums[i]!) : seatFromBase(b)));
    // foeRespawn: ván chơi chung (PARTY-MAP-01, US-PARTY-24); chơi một mình / golden không truyền cờ → giữ nguyên.
    const engines = party.isHost ? enginesForParty(content, party.sums, party.info.party, party.session.room) : null; // US-091-15: host tính cỗ máy cho mọi ghế; máy cũ trong phòng / TALENT_LIVE tắt → null
    const w = buildPartyWorld(level, content, { seed: start.seed, party: seats, ...(engines ? { engines } : {}), ...(party.isHost && partyHe(party.info, party.session.room, party.session.he) ? { elements: true } : {}), ...(party.isHost && hxForParty(party.info, party.session.room, party.session.hx) ? { reactions: true } : {}), foeRespawn: true, classKit: CLASS_KIT_LIVE, creepLive: true, castRefund: true, buffDrops: BUFF_DROPS_LIVE, ...(this.app.petPick ? { petPickup: true } : {}), ...(party.session.party6 ? { party6: true } : {}), partyCap: partyWorldCap(party.session.room), ...(PARTY_EASE ? { partyEase: true } : {}), ...(partyCoop(party.info, party.session.room, party.session.coop) ? { coopQuests: true } : {}) }, party.info.baseN, (world) => (party.host ? party.host.attach(world) : party.client!.attach(world))); // BAL-08: chơi chung cũng quái live (máu theo số người đã chia sẵn trong partyScale)
    this.unsubs.push(
      party.onEnd((why) => this.onPartyEnd(why)),
      party.onRole((role, ok) => this.onPartyRole(role, ok)),
      party.onStory((id) => void this.app.storyComplete(id)), // TECH-103 N3: thưởng mà sự kiện mạng không mang tới
      party.onReward((e) => this.onSimEvent(e)), // TECH-103: thưởng gửi bù khi nối lại đúng lúc ván đóng
    );
    return w;
  }

  /** Chuyển quyền chủ phòng giữa ván: máy này vừa thành host (World phản chiếu → World chuẩn) hoặc host cũ vừa về làm client. */
  private onPartyRole(role: 'host' | 'client', ok: boolean) {
    if (!ok || this.finished) return;
    this.acc = 0; // không "đuổi" thời gian đã trôi khi chờ
    this.app.logs.log.event('party.role', { role, seat: this.mySeat }, this.world.time);
    // Nhật ký theo chỗ chỉ đúng cho đoạn máy này chạy sim chuẩn: ghi mốc để phân tích biết phần nào thiếu.
    if (role === 'host') {
      if (!this.wlog) this.startLog(this.logName.name, this.logName.region);
      this.wlog?.markHost(this.world.tick);
    } else this.wlog?.markClient(this.world.tick);
    this.app.toast(role === 'host' ? '👑 Bạn dẫn đội!' : '🤝 Về đội rồi!', 'info');
  }

  /** Ván chơi chung kết thúc từ bên ngoài (host bấm xong/thoát, phòng đóng): về làng. */
  private onPartyEnd(why: 'win' | 'quit' | 'closed' | 'next') {
    if (this.partyEnded || this.finished) return;
    this.partyEnded = true;
    if (why === 'next') {
      this.finished = true;
      void this.app.nextParty(this.data_.charId);
      return;
    }
    if (why === 'win' && isQuizLevel(this.data_.levelId)) {
      this.finishQuiz();
      return;
    }
    if (why === 'win' && isHoldLevel(this.data_.levelId)) {
      this.finishHold();
      return;
    }
    if (why === 'win') {
      this.finished = true;
      this.sfx.win();
      void this.app.completeLevel(this.runFacts());
      return;
    }
    this.finished = true;
    const rest = () => this.app.toast(this.party?.solo ? '😴 Ván nghỉ rồi' : '😴 Đội nghỉ rồi', 'info');
    // K-260101-470 (PD-1217): ván làng chung «quit» = đội trưởng chọn «Cùng bạn» → về sảnh của phòng. Phòng không còn thì báo như cũ.
    if (why === 'quit' && this.data_.levelId === 'village') return void this.app.villageToLobby(this.data_.charId).then((ok) => void (ok || rest()));
    rest();
    void this.app.enterVillage(this.data_.charId);
  }

  /** #66 Đố Vui: đọc câu của chế độ một lần (AC-103Q-2-11); gắn lệnh «Chơi lại» cho menu tạm dừng (chỉ chủ ván lúc bấm). */
  private startQuiz() {
    const app = this.app;
    const st = app.store.get().settings;
    const line = app.content.modes.find((m) => m.id === 'quiz')?.line;
    if (line && shouldAutoRead({ readAloud: !!st.readAloud, status: speech.status, unlocked: speech.unlocked })) speech.speak(line);
    const reset = {
      can: () => this.holdCaptain && !this.finished,
      run: () => void (reset.can() && resetQuiz(this.world)),
    };
    app.quizReset = reset;
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => void (app.quizReset === reset && (app.quizReset = null)));
  }

  /** Thắng Đố Vui: chủ phòng kết ván cho cả đội; bảng riêng, không thưởng. */
  private finishQuiz() {
    if (this.quizWon) return;
    this.quizWon = true;
    this.finished = true;
    this.partyEnded = true;
    this.endLog('complete');
    this.sfx.win();
    const captain = this.holdCaptain;
    this.hostLink?.end('win');
    this.app.quizWin(captain);
  }

  /** Thẻ hướng dẫn bằng hình khi đội bắt đầu (lần đầu của từng bé): 🤝 Giúp, rồi giữ E để đỡ bạn dậy. */
  private startParty(_party: PartyContext) {
    const app = this.app;
    let step = 0;
    const next = () => {
      if (this.partyEnded || this.finished) return;
      const st = app.store.get();
      if (st.tutorial || st.screen !== 'playing') return void this.time.delayedCall(900, next);
      const id = step === 0 ? 'partyHelp' : 'partyRevive';
      step++;
      app.tutorial(id);
      if (step < 2) this.time.delayedCall(1200, next);
    };
    this.time.delayedCall(2200, next);
  }

  /** Mở nhật ký cho màn này: mô tả màn + người quan sát mô phỏng (xem sim/worldLogger.ts). */
  private startLog(name: string, regionId: string) {
    const log = this.app.logs.log;
    if (!log.active) return;
    const w = this.world;
    log.setSimTime(w.time);
    log.event('lvl.enter', {
      level: this.data_.levelId,
      name,
      region: regionId,
      seed: this.runId,
      resume: this.data_.resume ? 1 : 0,
      res: RES,
      zoom: ZOOM,
      timeScale: this.timeScale,
      view: { w: this.scale.width, h: this.scale.height },
    });
    this.logSession = log.session;
    this.wlog = new WorldLogger(w, log, { profile: log.profile });
    this.wlog.describe();
  }

  private endLog(result: string) {
    if (!this.wlog || this.logSummed) return;
    this.logSummed = true;
    if (this.app.logs.log.session !== this.logSession) return; // phiên đã đổi: không ghi nhầm vào phiên mới
    this.wlog.summary(result, { level: this.data_.levelId });
    if (result !== 'complete') this.app.logs.log.event('lvl.exit', { result, level: this.data_.levelId }, this.world.time);
    this.app.logs.log.flush();
  }

  /** Mục tiêu hiện tại cho bộ nhắc giọng (VOICE-NUDGE-01); null = không nhắc (đang đánh boss, màn đua). */
  private nudgeMinAlive = Infinity;
  private nudgeLevel = '';
  nudgeSnap(): NudgeSnap | null {
    const w = this.world;
    const rk = w ? raceKindOf(w.level.id) : null;
    if (!w || this.isPractice || (rk && rk !== 'quick') || isHoldLevel(w.level.id) || isQuizLevel(w.level.id)) return null; // «Giữ Cổng» không có lối thoát để nhắc
    if (w.level.id !== this.nudgeLevel) (this.nudgeLevel = w.level.id), (this.nudgeMinAlive = Infinity);
    this.nudgeMinAlive = Math.min(this.nudgeMinAlive, w.aliveEnemies);
    const lv = w.level.id;
    const locked = w.doors.filter((d) => w.grid.get(d.tx, d.ty) === Tile.Door).length;
    const open = w.quests.filter((q) => q.step !== 'Hoàn thành!' && !q.after?.some((id) => w.quests.find((x) => x.id === id)?.step !== 'Hoàn thành!'));
    const qsig = w.quests.map((q) => `${q.progress}${q.step === 'Hoàn thành!' ? 'd' : ''}`).join(',');
    let kind: string;
    let goalKey = lv;
    if (lv === 'village') {
      if (this.villageGate === undefined) return null; // chưa tính lối
      kind = this.villageGate ? 'village' : 'village_plaza'; // AC-103L-4-5/4-6
    }
    else if (w.boss?.alive) return null;
    else if (locked > 0) kind = w.partyKeys > 0 ? 'door' : 'key';
    else if (open[0]) {
      kind = (voiceNudgeData as NudgeData).questKind[open[0].templateId] ?? 'quest';
      goalKey += `|${open[0].id}`;
    } else kind = 'exit';
    return { kind, goalKey: `${goalKey}|${kind}`, sig: `${locked}|${w.partyKeys}|${qsig}|${this.nudgeMinAlive}` };
  }

  /** Hang boss (`boss:<vùng>…`): thanh máu + thẻ boss có ngay từ đầu. */
  get isBossHang(): boolean {
    return this.data_.levelId.startsWith('boss:');
  }

  takeBossCard(): boolean {
    return this.bossCard.take();
  }

  /** AC-103G-60-1/3/6: lối sáng theo mục tiêu của bé trên máy này (không gửi mạng) + nhãn NPC né HUD. */
  private updateVillage(dt: number) {
    const v = this.levelView?.village;
    if (!v) return;
    const reduce = !!this.app.store.get().settings.reduceMotion;
    if ((this.villageMs += dt) >= 200) {
      this.villageMs = 0;
      this.villageGate = pathGate(this.app.storyHint().region, this.app.character?.unlockedRegions ?? []);
      v.setGate(this.villageGate, this.app.character?.unlockedRegions ?? []);
      this.levelView.setGates(this.app.character?.unlockedRegions ?? []);
      this.placeVillageLabels(v);
    }
    // AC-103L-2-3: đứng sát bệ thì nút Dùng sáng; NPC / cổng trong tầm được trước.
    const h = this.world.hero;
    this.plazaNear = h.state !== 'down' && nearPlaza(h.pos.x, h.pos.y) && !this.world.nearbyInteractable();
    v.setNear(this.plazaNear, reduce);
    this.followVillage(dt, reduce);
    v.update(dt, reduce);
  }

  /** Độ lệch khung nhìn lúc dựng cảnh (K-373 S1); gọi trước `startFollow`. */
  private startCam() {
    const p = this.world.hero.pos;
    // K-414: dựng ở chỗ đã đi xa bệ thì khung về thường luôn, không lệch rồi trượt về (bé nằm ngoài khung một thoáng).
    this.camHome = this.isVillage && leftPlaza(p.x, p.y);
    this.camY = this.isVillage && !this.camHome ? villageCamY(p.y) : CAM_Y;
  }

  /** K-373 S1: bé đi xa bệ thì khung nhìn trả độ lệch về thường (êm; giảm chuyển động thì đổi thẳng). */
  private followVillage(dt: number, reduce: boolean) {
    const p = this.world.hero.pos;
    if (!this.camHome && leftPlaza(p.x, p.y)) this.camHome = true;
    if (!this.camHome || this.camY === CAM_Y) return;
    const next = reduce ? CAM_Y : this.camY + (CAM_Y - this.camY) * Math.min(1, dt / 150);
    this.camY = Math.abs(next - CAM_Y) < 0.5 ? CAM_Y : next;
    this.cameras.main.followOffset.y = this.camY;
  }

  /** Mở màn chọn cổng (màn Hành trình đang có); chỉ máy mình, không gửi gì. */
  private openPlaza() {
    this.levelView.village?.press();
    this.app.openJourneys(this.villageGate ?? undefined);
  }

  /** AC-103L-2-2/2-5: chạm nhanh vào bệ từ đâu cũng mở; kéo cần ảo bắt đầu trên bệ thì bé đi. Theo dõi từng ngón. */
  private watchPlazaTaps() {
    const downs = new Map<number, { x: number; y: number; t: number }>();
    const down = (e: PointerEvent) => {
      if (!e.button && (e.target === this.game.canvas || (e.target instanceof Element && e.target.classList.contains('tj-zone')))) downs.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp });
    };
    const up = (e: PointerEvent) => {
      const q = downs.get(e.pointerId);
      downs.delete(e.pointerId);
      if (!q || e === this.mateTap || this.finished || this.app.store.get().screen !== 'playing') return;
      if (!isTap(e.timeStamp - q.t, Math.hypot(e.clientX - q.x, e.clientY - q.y))) return;
      const hud = this.scene.get('Hud') as HudScene | undefined;
      const covered = hud?.scene.isActive() && hud.panelRects().some(({ r }) => e.clientX >= r.x && e.clientX <= r.x + r.w && e.clientY >= r.y && e.clientY <= r.y + r.h);
      const p = this.pageToWorld(e.clientX, e.clientY);
      if (!covered && onPlaza(p.x, p.y)) this.openPlaza();
    };
    addEventListener('pointerdown', down, true);
    addEventListener('pointerup', up, true);
    const cancel = (e: PointerEvent) => void downs.delete(e.pointerId);
    addEventListener('pointercancel', cancel, true);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      removeEventListener('pointerdown', down, true);
      removeEventListener('pointerup', up, true);
      removeEventListener('pointercancel', cancel, true);
    });
  }

  private pageToWorld(cx: number, cy: number) {
    const cam = this.cameras.main;
    const r = this.game.canvas.getBoundingClientRect();
    const k = cam.width / r.width / cam.zoom; // px trang → px thế giới
    return { x: cam.worldView.x + (cx - r.left) * k, y: cam.worldView.y + (cy - r.top) * k };
  }

  private placeVillageLabels(v: NonNullable<LevelView['village']>) {
    const cam = this.cameras.main;
    const c = this.game.canvas.getBoundingClientRect();
    const hud = this.scene.get('Hud') as HudScene | undefined;
    const blocks: Box[] = hud?.scene.isActive() ? hud.blockRects() : [];
    const scale = c.width / cam.worldView.width;
    v.placeLabels(blocks, (x, y) => ({ x: c.left + (x - cam.worldView.x) * scale, y: c.top + (y - cam.worldView.y) * scale }), scale, this.world.hero.pos);
  }

  /** Ván đang đứng (tạm dừng / Balo / bản đồ lớn) — chơi chung thì không đứng được cho cả đội. */
  get frozen(): boolean {
    return (this.paused || this.mapPaused) && (!this.party || (isHoldLevel(this.data_.levelId) && this.holdAlone() && this.party.isHost));
  }

  override update(_time: number, delta: number) {
    // Giờ tường thật giữa 2 khung (delta của Phaser bị làm mượt/chặn trần khi máy giật nên không dùng).
    const nowMs = performance.now();
    const real = nowMs - this.lastNowMs;
    this.lastNowMs = nowMs;
    this.perf.record(delta);
    if (this.wlog && !this.paused) this.logFrame(delta);
    const host = this.hostLink;
    const client = this.clientLink;
    if (this.finished) return;
    this.engineFx.update(this.world.time);
    // Chơi một mình: tạm dừng/bản đồ lớn dừng sim như xưa. Chơi chung: sim host KHÔNG dừng được cho cả đội (chỉ bé đó đứng yên).
    // «Giữ Cổng» một ghế (kể cả trong phòng, hoặc bạn đã rời hẳn) dừng được như chơi một mình (AC-102-8-1).
    if (this.frozen) return;
    if (!client || client.ready) this.bossCard?.look(this.isBossHang, this.world.boss);
    this.updateVillage(delta);
    this.playMs += real;
    const t0 = performance.now();
    let alpha: number;
    if (client) {
      // Client: không chạy luật chơi — vẽ World phản chiếu từ ảnh nội suy của host, phát âm thanh/hiệu ứng từ sự kiện của host.
      alpha = 1;
      this.clientFrame(delta, client);
    } else {
      if (host?.paused) return; // host mất relay: cả đội tạm dừng (chờ nối lại)
      this.acc += Math.min(delta, 100) * this.timeScale;
      const maxSteps = this.timeScale > 1 ? MAX_STEPS_FAST : MAX_STEPS_PER_FRAME;
      let steps = 0;
      while (this.acc >= STEP_MS && steps < maxSteps) {
        if (this.god) this.world.hero.hp = this.world.hero.maxHp;
        this.world.godMode = this.god || this.isPractice;
        this.events.emit('prestep');
        const raw = this.party ? this.partyInput(this.input2.consume()) : this.input2.consume();
        const input = this.race ? this.race.input(raw) : raw;
        if (input.interact) this.holdKey(input);
        if (input.interact) this.app.coach.signal('interact');
        if (input.interact) this.nudgeWrongRole();
        // Phòng Thử không có gì để «Dùng»: phím / nút Dùng mở «Chọn chiêu» (bàn phím, tay cầm).
        if (input.interact && this.isPractice) this.app.openPracticePick();
        if (input.interact && this.plazaNear) this.openPlaza();
        const ts = this.wlog ? performance.now() : 0;
        this.world.step(host ? host.inputs(input) : input);
        this.race?.afterStep();
        host?.afterStep();
        if (this.isPractice) pinDummies(this.world);
        const stepMs = this.wlog ? performance.now() - ts : 0;
        const evs = this.world.drainEvents();
        // Nhật ký: chỉ đọc (trước khi view/app xử lý sự kiện), không đổi sim.
        if (this.wlog) this.wlog.afterStep(evs, input, stepMs);
        // Trace gắn với World lúc bật: World đã đổi (đổi chủ phòng LAN, dựng lại) → tắt, không ghi trộn.
        if (this.trace && this.trace.w !== this.world) this.trace = null;
        this.trace?.afterStep(evs);
        for (const ev of evs) {
          this.onSimEvent(ev);
          for (const v of this.mechViews) v.onEvent?.(ev);
          this.gearView?.onEvent(ev);
          this.repairCartView?.onEvent(ev);
      this.repairCartView?.onEvent(ev);
        }
        this.feel.afterStep();
        this.acc -= STEP_MS;
        steps++;
      }
      if (steps === maxSteps) this.acc = 0;
      if (this.world.time - this.lastSaveAt >= AUTOSAVE_MS) this.saveProgress();
      alpha = this.acc / STEP_MS;
    }
    if (isHoldLevel(this.data_.levelId)) this.watchHold();
    this.reportCoach();
    this.updateMusic(); // máy quá chậm: bỏ nợ thời gian thay vì "tua nhanh"
    this.syncViews(alpha, t0);
  }

  /** Đội trưởng = máy chủ phòng (chơi một mình thì là bé). */
  get holdCaptain() {
    return !this.party || this.party.isHost;
  }

  /** Khách chưa nhận ảnh đầu thì chưa biết cổng còn bao nhiêu. */
  get holdReady() {
    return this.clientLink?.ready ?? true;
  }

  /** Màn kết quả đang che ván. */
  get holdOver() {
    return isHoldLevel(this.data_.levelId) && !!this.app.store.get().holdEnd;
  }

  /** Ván chỉ còn một ghế (một mình, hoặc mọi bạn đã rời hẳn). */
  holdAlone() {
    return this.world.heroes.every((h) => h === this.world.hero || h.removed);
  }

  /** ▶: chỉ đội trưởng, chỉ lúc chuẩn bị (luật tự chặn). */
  holdGo() {
    if (this.paused || this.mapPaused) return;
    if (this.holdCaptain) holdOf(this.world).go(this.world);
    else if (holdOf(this.world).ph === 'prep') sayHold(this.app.store.get().settings, 'V8', holdModeOf(this.data_.levelId));
  }

  /** 🔁 ở màn thua. */
  private holdRetry() {
    if (this.holdCaptain) holdOf(this.world).retry(this.world);
  }

  /** E / R1 lúc chuẩn bị = ▶ (cạnh bạn ngã thì là đỡ bạn; nút «Dùng» cảm ứng không bắt đầu đợt). */
  private holdKey(i: HeroInput) {
    if (!isHoldLevel(this.data_.levelId) || this.input2.interactByTouch || i.revive) return;
    this.holdGo();
  }

  /** Thắng / thua → bảng kết quả trên ván. Thua: chờ 🔁 (khách thấy giai đoạn đổi thì bảng tự đóng). */
  private watchHold() {
    const ph = holdOf(this.world).ph;
    const end = this.app.store.get().holdEnd;
    if (ph === 'won') {
      // Đội: chủ phòng kết ván để phòng về sảnh (🔁 sau khi thắng là ván mới); khách chờ tin đó.
      if (!this.party) this.finishHold();
      else if (this.hostLink) {
        this.partyEnded = true;
        this.hostLink.end('win');
        this.finishHold();
      }
    } else if (ph === 'lost') {
      const captain = this.holdCaptain;
      if (!end || end.captain !== captain) this.app.store.set({ holdEnd: { won: false, captain } });
    } else if (end && !end.won) this.app.store.set({ holdEnd: null });
  }

  /** Kết ván thắng đi đường riêng: không màn thắng mê cung, không EXP, không đom đóm (AC-102-6). */
  private finishHold() {
    if (this.holdWon) return;
    this.holdWon = true;
    this.finished = true;
    this.endLog('complete');
    const captain = this.holdCaptain;
    void this.app.holdWin(`run:hold-${this.runId}-${holdOf(this.world).round}:win`, captain);
  }

  /** Input của máy này khi chơi chung: đứng yên khi đang tạm dừng; giữ E cạnh bạn ngã = cứu (không kèm tương tác). */
  private partyInput(i: HeroInput): HeroInput {
    if (this.paused || this.mapPaused) return NO_INPUT;
    const w = this.world;
    const me = w.hero;
    if (me.state === 'down' || me.removed || !this.input2.interactHeld()) return i;
    const near = w.heroes.some((o) => o !== me && o.state === 'down' && !o.removed && Math.hypot(o.pos.x - me.pos.x, o.pos.y - me.pos.y) <= REVIVE_RANGE * 1.1);
    return near ? { ...i, revive: true, interact: false } : i;
  }

  /** Client: một khung hình — nhận ảnh nội suy + sự kiện, gửi input ~30 Hz. */
  private clientFrame(delta: number, link: ClientLink) {
    const evs = link.frame(delta);
    for (const ev of evs) {
      this.onSimEvent(ev);
      for (const v of this.mechViews) v.onEvent?.(ev);
      this.gearView?.onEvent(ev);
    }
    if (evs.length) this.feel.afterStep();
    if (link.ready) this.levelView.syncFromWorld();
    this.events.emit('prestep');
    const input = this.partyInput(this.input2.consume());
    if (input.interact) this.holdKey(input); // khách bấm E / R1 lúc chuẩn bị: chỉ nghe V8
    if (input.interact) this.app.coach.signal('interact');
    if (input.interact) this.nudgeWrongRole();
    if (input.interact && this.plazaNear) this.openPlaza();
    link.push(input, !!input.revive);
  }

  /** N8: bấm vào vật vai của bạn thì vật rung ở máy này (không gửi gì). */
  private nudgeWrongRole() {
    const id = coopNudgeTarget(this.world, this.mySeat);
    if (id) this.levelView.nudge(id);
  }

  private tapOff: (() => void) | null = null;
  /** K-414: cú chạm đã mở thẻ bạn thì bệ giữa Làng bỏ qua (chỉ mở một thứ). */
  private mateTap: Event | null = null;

  /** Nghe chạm nhanh lên canvas / vùng cần ảo (lớp DOM che nửa trái màn). Trả hàm hủy; scene tắt thì tự hủy. */
  private watchMateTaps(): () => void {
    let d: { id: number; x: number; y: number; t: number } | null = null;
    const ok = (e: PointerEvent) => !e.button && (e.target === this.game.canvas || (e.target instanceof Element && e.target.classList.contains('tj-zone')));
    const down = (e: PointerEvent) => {
      d = ok(e) ? { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp } : null;
    };
    const up = (e: PointerEvent) => {
      const q = d;
      if (!q || e.pointerId !== q.id) return;
      d = null;
      if (Math.hypot(e.clientX - q.x, e.clientY - q.y) <= 10 && e.timeStamp - q.t <= 300 && this.tapMate(e.clientX, e.clientY)) this.mateTap = e;
    };
    addEventListener('pointerdown', down, true);
    addEventListener('pointerup', up, true);
    const off = () => {
      removeEventListener('pointerdown', down, true);
      removeEventListener('pointerup', up, true);
    };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, off);
    return off;
  }

  /** Chạm (toạ độ trang) trúng hình một bạn (không phải mình, không rớt mạng; vùng ≥ 44 px) → mở thẻ thông tin của bạn đó. */
  private tapMate(cx: number, cy: number): boolean {
    const party = this.party;
    if (!party || this.finished) return false;
    const cam = this.cameras.main;
    const r = this.game.canvas.getBoundingClientRect();
    const k = cam.width / r.width / cam.zoom; // px trang → px thế giới
    const wx = cam.worldView.x + (cx - r.left) * k;
    const wy = cam.worldView.y + (cy - r.top) * k;
    const pad = 22 * k;
    // Nhiều bạn chồng nhau: chọn người có tâm GẦN điểm chạm nhất (BUG-SOC8-03).
    let best: { h: World['heroes'][number]; lan: number; d: number } | null = null;
    const hits: { h: World['heroes'][number]; lan: number; d: number }[] = [];
    for (const h of this.world.heroes) {
      const v = this.heroViews[h.seat];
      const lan = party.info.party[h.seat];
      if (!v || lan === undefined || h.seat === this.mySeat || h.removed) continue;
      const b = v.sprite.getBounds();
      if (wx < b.left - pad || wx > b.right + pad || wy < b.top - pad || wy > b.bottom + pad) continue;
      const d = Math.hypot(wx - b.centerX, wy - b.centerY);
      hits.push({ h, lan, d });
      if (!best || d < best.d) best = { h, lan, d };
    }
    if (!best) return false;
    const target = (x: { h: World['heroes'][number]; lan: number }): InfoCardTarget => {
      const prof = party.info.profiles[x.h.seat];
      return { lan: x.lan, cls: prof?.cls ?? 'guardian', g: prof?.g === 'f' ? 'f' : 'm', lk: prof?.lk };
    };
    // Tổ 6 (cờ party6): ≥ 2 bạn chồng nhau → danh sách bạn (AC-092-14-3). Cờ tắt: như 0.9.1 (bạn gần nhất).
    if (party.session.party6 && hits.length >= 2) friendPick.open(hits.sort((a, b) => a.d - b.d).map(target));
    else infoCard.open(target(best));
    return true;
  }

  /** PD-1045: có mạng lại thì `loadMateArt` của khung sau hỏi lại ngay hình còn thiếu, đếm lỗi làm lại từ đầu. */
  private artBackOnline() {
    for (const k of this.askedArt) if (!this.hasArt(k)) this.askedArt.delete(k);
    this.artFails.clear();
  }

  /** K-401 / K-831: hình nghề của bạn chưa nạp (vào giữa ván, đang chờ chỗ) → nạp bù rồi dựng lại bạn đúng nghề. Tải hỏng thì hỏi lại 2 lần cách 3 s, rồi 30 s một lần. Gồm hình pet của bạn; không trả hình nào giữa ván. */
  private loadMateArt() {
    const { info, session } = this.party!;
    const want: string[] = [];
    const pets = this.world.pets.map((p) => p.kind);
    // HP-4: bạn đã có hình cặp trong bộ nhớ thì khỏi nạp hình gốc.
    const hero = (p: (typeof info.profiles)[number] | undefined) => p && (p.lk && this.hasArt(profileAtlas(p)) ? profileAtlas(p) : baseAtlas(profileAtlas(p)));
    for (const k of [...[...info.profiles, ...session.room.members.map((m) => m.hero)].map(hero), ...pets.map((p) => `pet_${p}`)]) {
      if (!k || this.askedArt.has(k) || this.hasArt(k)) continue;
      this.askedArt.add(k);
      want.push(k);
      // Hình lùi của bạn nghề thêm sau là Hộ Vệ cùng giới (AC-100-9-4).
      const spare = guardianLike(k);
      if (!isLateHero(k) || this.askedArt.has(spare) || this.hasArt(spare)) continue;
      this.askedArt.add(spare);
      want.push(spare);
    }
    if (!want.length) return;
    queueHeroAtlases(this, want, pets, true);
    this.load.once('complete', () => {
      for (const k of want) {
        if (this.hasArt(k)) continue;
        const n = (this.artFails.get(k) ?? 0) + 1;
        this.artFails.set(k, n);
        this.time.delayedCall(n <= ART_RETRIES ? ART_RETRY_MS : ART_SLOW_MS, () => this.askedArt.delete(k));
      }
      createAnimations(this);
      this.world.heroes.forEach((h, i) => {
        const p = info.profiles[i];
        if (i === this.mySeat || !this.heroViews[i] || !p) return;
        const base = baseAtlas(profileAtlas(p));
        if (!want.includes(base) || !this.hasArt(base)) return;
        const drawn = this.heroViews[i]!.art;
        if (drawn && drawn === this.wantArt?.(i)) return; // đang là hình cặp của bạn: giữ nguyên
        this.heroViews[i]!.destroy();
        this.heroViews[i] = this.mkHeroView!(h);
        this.camSeat = -1; // buộc camera bám lại hình mới
      });
    });
    if (!this.load.isLoading()) this.load.start();
  }

  /** HP-3: mỗi khung — xin / gắn cặp cho bé đang có mặt, thay hình tại chỗ khi đã có, rồi trả hình thừa. */
  private dressHeroes() {
    const art = this.art;
    if (!art) return;
    art.sync(this.world.heroes.filter((h) => !h.removed || h.seat === this.mySeat).map((h) => this.wantArt(h.seat)));
    this.world.heroes.forEach((h, i) => {
      const v = this.heroViews[i];
      if (!v || v.reskin(art.pick(this.wantArt(h.seat), this.myArt, h.seat !== this.mySeat))) return;
      v.destroy();
      this.heroViews[i] = this.mkHeroView!(h);
      this.camSeat = -1; // buộc camera bám lại hình mới
    });
  }

  /** Sắp trả các cặp này: hình nào còn vẽ chúng (bé đã rời) đổi sang hình gốc trước. */
  private undress(gone: readonly string[]) {
    for (const v of this.heroViews) {
      const k = v?.art;
      if (k && gone.includes(k)) v.reskin(this.art!.pick(baseAtlas(k), this.myArt, true));
    }
  }

  private hasArt(k: string) {
    return this.textures.exists(k) || this.textures.exists(`${k}-0`);
  }

  /** Vẽ được bé với hình này (kể cả hình gốc lùi khi cặp chưa tải xong). */
  private drawable(k: string) {
    return this.hasArt(k) || this.hasArt(baseAtlas(k));
  }

  /** Pet của các bạn, cả bạn vào giữa ván (dựng khi hình đã nạp — xem loadMateArt). */
  private syncOtherPets(alpha: number, now: number) {
    for (const p of this.world.pets) {
      if (p === this.localPet) continue;
      let v = this.otherPetViews.get(p.ownerSeat);
      if (!v) {
        if (!this.hasArt(`pet_${p.kind}`)) continue;
        this.otherPetViews.set(p.ownerSeat, (v = new PetView(this, p)));
      }
      v.update(p, alpha, now);
    }
  }

  private whoAt(i: number) {
    const p = this.party?.info.profiles[i];
    return p ? JSON.stringify([p.cls, p.g, p.n ?? '']) : ''; // khoá so bé cũ / mới, không phải tên hình
  }

  /** G2: bỏ hình của bé cũ ở chỗ `i` (anh hùng, pet, tên); khung hình này dựng lại cho bé mới. */
  private dropSeatViews(i: number) {
    this.heroViews[i]!.destroy();
    delete this.heroViews[i];
    this.otherPetViews.get(i)?.destroy();
    this.otherPetViews.delete(i);
    this.marks?.relabel(i);
    this.camSeat = -1; // buộc camera bám lại hình mới
  }

  /** Đồng bộ hình ảnh với World (chuẩn hoặc phản chiếu). `alpha` nội suy giữa hai bước sim (client: 1, vì vị trí đã nội suy sẵn). */
  private syncViews(alpha: number, t0: number) {
    const now = this.world.time;
    // Camera: bám mình; mình ngã trong đội thì bám một bạn còn đứng (để còn xem trận và biết chỗ cứu mình).
    if (this.party) this.loadMateArt();
    this.dressHeroes();
    this.world.heroes.forEach((h, i) => {
      // Bạn vào giữa ván (World.addSeat): dựng hình khi chưa có (BUG-SOC8-02); hình nghề chưa nạp thì tạm hình lùi (xem loadMateArt).
      const old = this.heroViews[i];
      const was = old && this.viewOf.get(old);
      if (was && (was.h !== h || was.who !== this.whoAt(i))) this.dropSeatViews(i);
      const v = (this.heroViews[i] ??= this.mkHeroView!(h));
      v.update(h, alpha, now);
      // Đường nhiều lớp: anh hùng trên cầu/cầu thang vẽ trên mặt cầu (view/mech/layers.ts).
      if (this.world.heroLayer(h) > 0) v.sprite.setDepth(v.sprite.depth + UPPER_HERO);
      // Đội 4–6: bé mất mạng (còn giữ ghế) vẫn thấy, mờ 40 % (PARTY-101-4-6 mục 6).
      const ghost = h.removed && h.seat !== this.mySeat && !!this.party && bigParty(this.party.info.party) && !leftSeat(this.party.info.party, h.seat);
      if (ghost) v.sprite.setAlpha(0.4);
      v.show(!h.removed || h.seat === this.mySeat || ghost);
    });
    stackBuffRows(this.heroViews.map((v) => v?.buffRow));
    if (this.party) this.pickCameraTarget(); // sau khi dựng hình: bạn mới vào giữa ván có thể là mục tiêu camera
    this.marks?.update(now);
    for (const e of this.world.enemies) {
      if (this.dummyViews?.has(e.uid)) continue;
      let v = this.enemyViews.get(e.uid);
      if (!v) {
        if (!e.alive) continue; // xác đã dọn view: không dựng lại mỗi khung (rò sprite + tween)
        this.enemyViews.set(e.uid, (v = new EnemyView(this, e)));
      }
      if (v.update(e, alpha, now, this.world.vision.isVisible(e.pos.x, e.pos.y), this.world.shellKinds(e), this.world.drowsyUntil(e), elementMark(this.world, e)) && !e.alive) this.enemyViews.delete(e.uid);
    }
    // B-K-251229-350: 2 quái đứng sát → nhãn tên/Lv chồng thành chữ dính; chỉ giữ nhãn của quái gần anh hùng hơn.
    const hp = this.world.hero.pos;
    const lab = [...this.enemyViews.values()].filter((v) => v.nameText.visible);
    for (let i = 0; i < lab.length; i++)
      for (let j = i + 1; j < lab.length; j++) {
        const a = lab[i], b = lab[j];
        if (!a.nameText.visible || !b.nameText.visible) continue;
        const hit = [a.nameText, a.lvText].some((p) => [b.nameText, b.lvText].some((q) => Phaser.Geom.Intersects.RectangleToRectangle(p.getBounds(), q.getBounds())));
        if (!hit) continue;
        const far = Math.hypot(a.enemy.pos.x - hp.x, a.enemy.pos.y - hp.y) > Math.hypot(b.enemy.pos.x - hp.x, b.enemy.pos.y - hp.y) ? a : b;
        far.nameText.setVisible(false);
        far.lvText.setVisible(false);
      }
    if (this.localPet && this.petView) this.petView.update(this.localPet, alpha, now);
    this.syncOtherPets(alpha, now);
    if (this.petView && t0 - this.petCheckAt >= 400) (this.petCheckAt = t0, this.syncPetStage());
    const boss = this.world.boss;
    if (boss && this.bossView) this.bossView.update(boss, alpha, now, this.world.vision.isVisible(boss.pos.x, boss.pos.y));
    if (boss) drawBossProps((this.bossProps ??= this.add.graphics().setDepth(DEPTH.floorObjects + 3)), boss.allProps(this.world), now, (this.bossPropSprites ??= new PropSprites(this)));
    if (this.world.slowTiles.size !== this.slowDrawn) this.drawSlowZones();
    this.fx.syncProjectiles(this.world.projectiles, alpha);
    this.fx.syncTethers(this.world.enemies);
    this.fx.syncHeroShots(this.world.heroShots, alpha, (seat) => this.world.heroes[seat]?.weapon);
    this.fx.update(now);
    this.levelGlow?.update(this.game.loop.delta, this.heroView.sprite.x, this.heroView.sprite.y);
    this.beasts.sync(this.world, alpha);
    if (this.shadows.length) this.shadows = this.shadows.filter((x) => this.world.time < x.until || (x.s.destroy(), false));
    this.feel.frame();
    this.levelView.sync();
    this.levelView.updateCart(alpha);
    for (const v of this.mechViews) v.update(alpha, now);
    this.mineView?.update(now);
    this.repairCartView?.update(now);
    this.swampView?.update(now);
    this.castleView?.update();
    this.questProps?.update(now);
    this.gearView?.update(now);
    this.updateExitGuide(now);
    if (this.world.tick % 20 === 0) this.contextTutorials();
    this.fog.update();
    this.levelView.questDoneAll(this.world.questDone);
    this.race?.update(alpha);
    this.perf.recordWork(performance.now() - t0);
  }

  /** US-M4X-02: bật mũi tên chỉ lối thoát + đọc to (nếu bật "Đọc to"). Toast chữ do App.bossDefeated phát. */
  private showExitGuide(regionId: string) {
    if (this.exitArrow || this.finished) return;
    const name = this.app.content.regionById.get(regionId)?.name;
    if (!name) return;
    const src = frameSource(this, 'icons_core', 'hint_arrow');
    this.exitArrow = (src ? this.add.image(0, 0, src.key, src.frame).setScale(0.9 / RES) : this.add.triangle(0, 0, 0, 0, 28, 0, 14, 32, 0xff7a1a).setStrokeStyle(3, 0x1a0f05))
      .setDepth(DEPTH.fx)
      .setVisible(false);
    const st = this.app.store.get().settings;
    if (shouldAutoRead({ readAloud: !!st.readAloud, status: speech.status, unlocked: speech.unlocked })) speech.speak(exitGuideText(name).speak);
  }

  private updateExitGuide(now: number) {
    const a = this.exitArrow;
    if (!a) return;
    const hv = this.heroView.sprite;
    const g = exitGuide({ x: hv.x, y: hv.y }, this.world.exits.map(center), now, !!this.app.store.get().settings.reduceMotion);
    a.setVisible(!!g);
    if (g) a.setPosition(g.x, g.y).setRotation(g.rotation).setScale((a instanceof Phaser.GameObjects.Image ? 0.9 / RES : 1) * g.scale);
  }

  private camSeat = -1;
  private askedArt = new Set<string>();
  /** Số lần tải hỏng từng hình (L1): ART_RETRIES lần đầu hỏi nhanh, sau đó hỏi thưa. */
  private artFails = new Map<string, number>();
  /** Chỗ mà camera đang bám (test/giao diện). */
  get cameraSeat() {
    return this.camSeat < 0 ? this.mySeat : this.camSeat;
  }
  /** Mình ngã → camera sang bạn còn đứng gần nhất; mình dậy → về mình. */
  private pickCameraTarget() {
    const w = this.world;
    const me = w.hero;
    let seat = this.mySeat;
    if (me.state === 'down' && !me.removed) {
      const mate = w.nearestUp(me.pos);
      if (mate) seat = mate.seat;
    }
    if (seat === this.camSeat || !this.heroViews[seat]) return;
    this.camSeat = seat;
    this.cameras.main.startFollow(this.heroViews[seat]!.sprite, false, 0.14, 0.14, 0, this.camY);
  }

  /** Pet lớn lên giữa chuyến (vừa thanh tẩy boss/xong nhiệm vụ): đổi chặng hình + hạt sáng + tiếng hót. Chỉ hình. */
  private syncPetStage() {
    const c = this.app.character;
    const pv = this.petView;
    if (!c || !pv || !this.localPet) return;
    const st = petStage(this.app.content, c, c.petId);
    if (st === pv.currentStage) return;
    const up = st > pv.currentStage;
    pv.setStage(st);
    if (up) {
      this.fx.burst(this.localPet.pos.x, this.localPet.pos.y - 20, 0xffd23f, 24);
      this.sfx.chirp(st);
      this.fx.number(this.localPet.pos.x, this.localPet.pos.y - 50, '⭐'.repeat(st), '#FFD23F');
    }
  }

  /** Báo "Bé học chơi" quãng đường đã đi + có kỹ năng chưa (gọi mỗi khung hình; rẻ). */
  private coachPos: { x: number; y: number } | null = null;
  private reportCoach() {
    const h = this.world.hero;
    const c = this.app.coach;
    c.signal('hasSkill', h.skills.K ? 1 : 0);
    const p = this.coachPos;
    this.coachPos = { x: h.pos.x, y: h.pos.y };
    // Dịch chuyển tức thời (hồi sinh, cheat) không tính là "đi".
    if (p && c.active) c.signal('move', Math.min(Math.hypot(h.pos.x - p.x, h.pos.y - p.y), 40));
  }

  private key(spawnId: string) {
    return `run:${this.runId}:${spawnId}`;
  }

  private lastCastId = '';
  /** Lượt trói của Gọi Thú đang chờ nổ (thời lượng → hạn): bé khác tung chiêu chen giữa vẫn ra dây quấn, không ra sao. */
  private beastStuns = new Map<number, number>();
  /** Chỗ tung chiêu gần nhất: hướng hình lướt của Sát Thủ (zoneOn không mang chỗ ngồi). */
  private castFrom: { hero: Hero; x: number; y: number } | null = null;
  /** Bóng Phân Thân đang đứng (PD-801): bỏ khi tới giờ nổ. */
  private shadows: { s: Phaser.GameObjects.Sprite; until: number }[] = [];

  private onSimEvent(ev: SimEvent) {
    const { app, fx, sfx } = this;
    const now = this.world.time;
    // Chơi chung: sự kiện của bạn khác vẫn vẽ/phát tiếng, nhưng thưởng, huấn luyện, rung máy… chỉ của chính mình.
    const seat = 'seat' in ev && typeof ev.seat === 'number' ? ev.seat : undefined;
    const mine = seat === undefined || seat === this.mySeat;
    const actor = this.world.heroes[seat ?? this.mySeat] ?? this.world.hero;
    // TECH-103: quái gửi bù sau khi nối lại đến cả loạt → chỉ trao thưởng, không dồn tiếng / rung.
    const replay = 'replay' in ev && ev.type === 'enemyDefeated';
    // Cỗ máy (US-091-13/15): đòn của mình gộp số ×N + hạt có trần; sự kiện `eng` của bạn vẽ lại từ n/p. Không qua CombatFeel (không rung / khựng).
    if (ev.type === 'enemyHit' && ev.eng) {
      const ch = app.character;
      const st = mine && ch ? engineStyleOf(app.content, ch.classId, ch.flags) : null;
      if (st) this.engineFx.hit(ev, st, now);
    } else if (ev.type === 'eng') {
      const prof = this.party?.info.profiles[ev.s];
      const ch = app.character;
      const st = ev.s === this.mySeat && ch ? engineStyleOf(app.content, ch.classId, ch.flags) : prof ? engineStyleOf(app.content, prof.cls as ClassId) : null;
      if (st && ev.n > 0) this.engineFx.remote(ev, st);
    } else if (!(ev.type === 'bossHit' && ev.eng) && !replay) this.feel.onEvent(ev, mine, actor);
    if (ev.type === 'react' && app.character) markReactions(app.character.id, ev.ext ? [ev.id, 'R6'] : [ev.id]); // ô Cẩm nang hết mờ
    // Tiếng đánh / trúng / nhặt / cảnh báo theo sự kiện (US-AUD-03, hàm thuần `eventSfx`).
    // Vật nhiệm vụ chung đội (PD-475): mọi máy báo HUD vẽ chip "ai nhặt" (HUD tự lọc n=1 / sự kiện không phải nhặt).
    if (ev.type === 'keyTaken' || ev.type === 'questProgress') this.events.emit('teamPickupEv', ev);
    const cue = eventSfx(ev.type, actor.ranged);
    if (cue && !replay && !(ev.type === 'enemyHit' && ev.rx)) sfx.play(cue); // phản ứng hệ có tiếng riêng (P4)
    switch (ev.type) {
      case 'heroAttack': {
        if (mine) app.coach.signal('attack');
        // IN-58: vệt kiếm / búa theo hướng nhìn (clip nhìn sang phải; trái = lật như shotPose); búa nện đất ở khung trúng, kể cả đánh trượt (DQ-WV-01).
        const rot = Math.atan2(ev.facing.y, ev.facing.x);
        const flipY = ev.facing.x < 0;
        const hx = actor.pos.x;
        const hy = actor.pos.y - 16;
        if (actor.weapon === 'vinewhip') {
          // Tay ở điểm (20, 64), tầm trong khung 70 px (ART-099-FX §3).
          const range = app.content.combat.vinewhip.range * (1 + actor.shotRange);
          fx.skillClip('vinewhip_lash', hx, hy, { rot, flipY, pivot: [20, 64], radius: (range * 54) / 70 });
        } else if (actor.weapon === 'sword') fx.skillClip('sword_slash', hx, hy, { rot, flipY, pivot: [40, 66] });
        else if (actor.weapon === 'hammer') {
          fx.skillClip('hammer_swing', hx, hy, { rot, flipY, pivot: [52, 84] });
          const c = app.content.combat.hammer;
          this.time.delayedCall(c.windupMs, () => fx.skillClip('hammer_slam', hx + ev.facing.x * c.range * 0.5, actor.pos.y + ev.facing.y * c.range * 0.5, { pivot: [64, 100] }));
        }
        break;
      }
      case 'heroShot':
        if (mine) app.coach.signal('attack');
        break;
      case 'heroShotGone': {
        // GT-9: thú chớp cắn rồi tan; Trượng Bạn Thú nổ vùng bằng clip riêng.
        const animal = this.beasts.shotGone(ev);
        if (ev.fx === 'beast_pup') break;
        if (animal === 'cub' && fx.skillClip(`${ev.fx}_hit`, ev.x, ev.y - 20, { radius: 54 * 0.7 })) break;
        if (ev.aoe > 0 && fx.shots.get(ev.id)?.getData?.('wp') === 'beaststaff' && fx.skillClip('beaststaff_slam', ev.x, ev.y, { radius: ev.aoe })) break;
        if (fx.shots.get(ev.id)?.anims.currentAnim?.key === 'fx_beastmaster.whistle_wave.side' && fx.skillClip('whistle_hit', ev.x, ev.y - 20)) break;
        // Chiêu có clip "trúng" riêng (<fx>_hit trong fx_skills, IN-41a): nổ vùng phóng theo bán kính nổ; không có → hiệu ứng cũ.
        if (fx.skillClip(`${ev.fx}_hit`, ev.x, ev.aoe > 0 ? ev.y : ev.y - 20, { radius: ev.aoe > 0 ? ev.aoe : undefined })) break;
        fx.prog.layers(ev.fx, ev.x, ev.y - 20); // chiêu kit_* chưa có clip trúng riêng: thêm vòng + lõi + hạt theo mốc tại chỗ trúng (hình trúng cũ vẫn giữ)
        // IN-58/IN-60: vũ khí có clip trúng riêng, tra theo tên clip đang bay (không mặc định).
        const flying = fx.shots.get(ev.id)?.anims.currentAnim?.key;
        if (flying?.startsWith('fx_weapons.')) {
          const wp = { wand_bolt: 'wand_hit', scepter_orb: 'scepter_blast', crossbow_bolt: 'crossbow_hit', cannon_shot: 'cannon_hit', shuriken_star: 'shuriken_hit', flask_lob: 'alc_bubble_pop', bubble_shot: 'alc_bubble_pop' }[flying.split('.')[1]!];
          if (wp && fx.skillClip(wp, ev.x, ev.y - 20, { radius: wp === 'scepter_blast' ? 48 : wp === 'cannon_hit' ? 48 : wp === 'alc_bubble_pop' && ev.aoe > 0 ? ev.aoe : undefined })) break;
        }
        fx.oneShot(ev.aoe > 0 ? 'fire_burst' : ev.fx.startsWith('light') || ev.fx.startsWith('fire') ? 'hit_magic' : 'hit_ranger', ev.x, ev.y, ev.aoe > 0 ? 1.2 : 0.8);
        break;
      }
      case 'beastAct': {
        const { clip } = this.beasts.act(ev.id);
        if (clip) {
          const b = this.world.beasts.find((x) => x.id === ev.id);
          fx.skillClip(clip, ev.x, ev.y, { radius: b?.r, noProg: true });
        }
        break;
      }
      case 'skillCast': {
        const art = app.content.skills.get(ev.skillId)?.art ?? ev.skillId; // chiêu nhập môn mượn hình chiêu mốc (S98-27)
        if (mine) app.coach.signal('skill');
        sfx.levelUp();
        if (mine) haptic(app.store.get().settings, 18);
        fx.skillCast(art, actor.pos.x, actor.pos.y, actor.facing);
        if (ev.behavior === 'potion') fx.potionSpray(actor.skills[ev.key as 'K' | 'L' | 'SPACE']?.params, actor.pos.x, actor.pos.y, actor.facing);
        // Khiên quanh bé / chiêu bắn tại nòng: vòng + lớp sáng + lõi + hạt theo mốc (chiêu bắn có thể dùng đạn tên khác kit_*, nên vẽ lúc tung chứ không chờ đạn).
        if (ev.behavior === 'shield' || ev.behavior === 'shield_slam' || ev.behavior === 'beast_call' || ev.behavior === 'beast_rush') fx.prog.layers(art, actor.pos.x, actor.pos.y - 28);
        else if ((ev.behavior === 'power_shot' && !assassinBaseClip(art)) || ev.behavior === 'bounce_shot') fx.prog.layers(art, actor.pos.x + actor.facing.x * 28, actor.pos.y - 28 + actor.facing.y * 18);
        this.castFrom = { hero: actor, x: actor.pos.x, y: actor.pos.y };
        this.lastCastId = art; // sự kiện dash / tường / bẫy trói không mang id chiêu (golden băm) → lớp hình nhớ chiêu vừa tung
        if (isBeastCast(ev.skillId)) {
          const sk = actor.skills[ev.key as 'K' | 'L' | 'SPACE'];
          const stunMs = Number(sk?.params['stunMs'] ?? 0);
          if (stunMs > 0) this.beastStuns.set(stunMs, now + sk!.castMs + 1500); // 1,5 s dư cho đạn bay và trễ mạng
        }
        break;
      }
      case 'zoneOn':
        // Lao Kim (lô 2): vệt lao dài đúng quãng lao, mũi theo hướng nhìn (clip nhìn sang phải, trái = lật như vệt kiếm).
        if (ev.fx === 'dash' && this.lastCastId.startsWith('kit_guardian_kim_20')) {
          const f = actor.facing;
          const len = 3.2 * TILE;
          if (fx.skillClip(this.lastCastId, ev.x - (f.x * len) / 2, ev.y - (f.y * len) / 2 - 16, { radius: (len / 128) * 54, rot: Math.atan2(f.y, f.x), flipY: f.x < 0 })) break;
        }
        // Lướt của Sát Thủ (K-847 / K-862): hình riêng ở chỗ tới, xoay theo hướng lướt.
        if (ev.fx === 'dash' && fx.skillDash(this.lastCastId, ev.x, ev.y, this.castFrom ? dashDir(this.castFrom, ev, this.castFrom.hero.facing) : actor.facing)) break;
        if (ev.fx === 'telegraph' && fx.hasWindRing(this.lastCastId)) break;
        // Vùng kỹ năng: clip gói kỹ năng nếu có, không thì vòng màu mờ dần (dash/ice/vine/telegraph).
        fx.skillZone(ev, this.zoneFollow(ev));
        break;
      case 'strike': {
        // Vật thú đã có nền của nó: đòn rơi chỉ làm con thú ra đòn, không vẽ chồng thêm một vòng.
        if (ev.fx.startsWith('kit_beastmaster_')) this.beasts.strike(this.world, ev);
        else fx.skillStrike(ev);
        if (ev.fx.startsWith('kit_alchemist_')) fx.skillClip('alc_bubble_pop', ev.x, ev.y, { radius: ev.radius });
        this.shake(120, 0.003);
        sfx.clang();
        break;
      }
      case 'shadowOn': {
        const hv = this.heroViews[ev.seat];
        if (hv) this.shadows.push(...spawnShadows(this, hv.sprite, actor.pos, ev.pts).map((s) => ({ s, until: now + ev.ms })));
        break;
      }
      case 'skillFail':
        if (!mine) break;
        if (ev.reason === 'mana') app.toast('Chưa đủ mana — đợi thanh xanh hồi lại.', 'warn');
        else if (ev.reason === 'no_target') app.toast('🎯 Lại gần quái hơn', 'warn');
        else if (ev.reason === 'locked') {
          const c = app.character;
          const key = ev.key as 'K' | 'L' | 'SPACE';
          app.toast(c ? lockedSkillHint(app.content, key, c.classId, c.level, c.flags) : `Kỹ năng ${key === 'SPACE' ? 'Space' : key} đang khoá.`, 'info');
        }
        break;
      case 'shieldOn':
        sfx.door();
        break;
      // Biến thể kỹ năng (Docs/product/PROPOSAL-SACH.md): clip riêng trong fx_skills (<id>_v), thiếu art → hình vẽ tay.
      case 'barrierOn':
        fx.skillBarrier(ev, ['kit_guardian_kim_30', 'kit_mage_bang_30', 'kit_guardian_kim_30_hammer', 'kit_guardian_tho_30_hammer', 'kit_mage_bang_30_scepter'].includes(this.lastCastId) ? this.lastCastId : undefined);
        sfx.door();
        break;
      case 'barrierBlock':
        fx.burst(ev.x, ev.y, ev.fx === 'ice' ? 0x7fe9ff : 0xffd23f, 8);
        sfx.clang();
        break;
      case 'rootOn':
        fx.rootOn(ev, /^kit_ranger_thucvat_(30|20_gun_v1)/.test(this.lastCastId) ? this.lastCastId : undefined, app.content.classKit.weaponSkills.find((s) => s.id === this.lastCastId)?.params['rootMs'] as number | undefined);
        break;
      case 'rootOff':
        fx.rootOff(ev);
        break;
      case 'skillBounce':
        fx.bounceTrail(ev);
        break;
      case 'enemyStunned': {
        // Trói của Gọi Thú (chiêu, vật thú, Roi Dây) = dây quấn quái; sự kiện không mang ghế nên xét chiêu vừa tung / chỗ đứng / bé cầm roi.
        const e = this.world.enemies.find((x) => x.uid === ev.uid);
        const vine =
          isBeastCast(this.lastCastId) ||
          (this.beastStuns.get(ev.ms) ?? -1) >= now ||
          this.world.beasts.some((b) => Math.hypot(b.x - ev.x, b.y - ev.y) <= b.r + (e?.radius ?? 0)) ||
          this.world.heroes.some((h) => h.weapon === 'vinewhip' && h.state === 'attack');
        if (!(vine && e && this.beasts.root(e, this.world.time + ev.ms))) fx.stunStar(ev.x, ev.y); // K-643: khung icons_skills.mark_stun thay glyph chữ
        break;
      }
      case 'heroHeal':
        fx.number(ev.x, ev.y, `+${ev.amount}`, '#9BFF3C');
        // Roi Hoa: một bông dưới chân mỗi bé được hồi, nằm dưới nhân vật.
        if (this.beasts.bloomHeal(this.world, ev)) fx.skillClip('vinewhip_bloom', ev.x, ev.y + 16, { depth: DEPTH.floorObjects + 2, noProg: true });
        break;
      case 'heroBlock':
        fx.burst(ev.x + actor.facing.x * 24, ev.y - 20, ev.full ? 0xffd23f : 0x2de2ff, 8);
        sfx.clang();
        break;
      case 'gearShield':
        // Khiên định kỳ (bộ Vệ Binh): bật = vòng cyan + số khiên; vỡ = tia sáng nhỏ.
        if (ev.absorbed === 0) {
          fx.burst(ev.x, ev.y - 20, 0x2de2ff, 14);
          fx.number(ev.x, ev.y - 30, `Khiên +${ev.amount}`, '#2DE2FF');
        } else if (!ev.on) fx.burst(ev.x, ev.y - 20, 0x7fe9ff, 8);
        break;
      case 'heroStep':
        sfx.step();
        break;
      case 'enemyHit':
        if (ev.rx) break; // không phải đòn vũ khí: không hình trúng, không đụng thước cỗ máy
        this.dummyViews?.get(ev.uid)?.hit(now, !!app.store.get().settings.reduceMotion);
        if (ev.seat === undefined || ev.seat === this.mySeat) {
          if (ev.eng) this.gaugeHit.shown = ++this.gaugeHit.pending;
          else {
            this.gaugeHit.uid = ev.uid;
            this.gaugeHit.pending = 0;
          }
        }
        // Số nảy, mảnh vỡ, lóe trắng, lùi hình, khựng, rung, chuỗi: CombatFeel (đợt 1A). Tiếng: eventSfx.
        // IN-58 (DQ-WV-02): sự kiện không phân biệt đánh thường / chiêu → hình trúng hiện theo vũ khí đang cầm của bé trúng, cả khi trúng chiêu (Vạc Thuốc: bong bóng "bụp", S97-16).
        {
          const hit = weaponHitClip(actor.weapon);
          if (hit) fx.skillClip(hit, ev.x, ev.y - 20);
        }
        break;
      case 'eng':
        // Máy khách nhận bản gộp (host bỏ enemyHit eng / engRun khỏi snap): đếm ⭐ của chính bé theo số kích hoạt `a`, không theo số đòn.
        if (ev.s === this.mySeat) this.engHits += ev.a ?? 0;
        this.gaugeHit.engSeen = true;
        if (ev.s === this.mySeat) this.gaugeHit.shown = ev.n;
        break;
      case 'engRun':
        if (ev.seat === this.mySeat) this.engHits++; // một kích hoạt cỗ máy của mình (solo / host)
        break;
      case 'blocked':
        if (this.world.boss?.armorOn && ev.uid === -1) fx.number(ev.x, ev.y - 40, '🛡', '#FFD23F', true);
        else fx.number(ev.x, ev.y, 'KENG!', '#FF7A1A');
        fx.burst(ev.x, ev.y, 0xffffff, 6);
        sfx.clang();
        break;
      case 'enemyDefeated':
        if (!replay) sfx.defeat();
        fx.clearTelegraphsAt(ev.x, ev.y); // nổ mảnh lớn: CombatFeel
        // Chơi chung: EXP/rơi đồ chỉ cho các bé được ghi công (còn đứng gần + bé hạ); mỗi máy tự nhận phần của mình (khóa chống nhận trùng giữ nguyên).
        if (!this.credited(ev.credit)) break;
        const eliteDiff = ev.elite ? this.world.level.quests?.find((q) => q.id === this.world.level.spawns.find((x) => x.id === ev.spawnId)?.questId)?.difficulty : undefined; // K-251: mức ⭐ tinh anh theo nhiệm vụ (không có = Dễ)
        void app
          .claim({ kind: 'enemy', key: this.key(ev.spawnId), enemyId: ev.enemyId, level: ev.level, elite: ev.elite, ...(eliteDiff ? { difficulty: eliteDiff } : {}), ...(ev.rewardPct !== undefined ? { rewardPct: ev.rewardPct } : {}), ...(ev.noLoot ? { noLoot: true } : {}) }, undefined, replay ? 'silent' : { x: ev.x, y: ev.y })
          .then((r) => {
            if (!r || r.duplicate) return;
            fx.number(ev.x, ev.y - 24, `+${r.exp} EXP`, '#9BFF3C');
            sfx.coin();
          });
        break;
      case 'telegraph':
        if (ev.uid >= 0) app.tutorial('telegraph');
        else if (!this.world.boss && this.world.level.spawns.some((sp) => sp.kind === 'hazard')) app.tutorial('hazard');
        fx.telegraph(ev.shape, now, ev.durationMs, !!ev.lethal);
        break;
      case 'projectileGone':
        fx.burst(ev.x, ev.y, 0x9bff3c, 5);
        break;
      case 'heroHurt':
        fx.number(ev.x, ev.y, `-${ev.damage}`, '#FF4D4D');
        if (ev.lethal) {
          fx.lethalHurt(ev.x, ev.y);
          if (mine && !app.store.get().settings.reduceMotion) this.cameras.main.flash(250, 255, 40, 40);
        }
        if (mine) this.shake(ev.lethal ? 240 : 120, ev.lethal ? 0.01 : 0.004);
        (this.heroViews[seat ?? this.mySeat] ?? this.heroView).flash(now, 70, !!app.store.get().settings.reduceMotion);
        if (mine) {
          haptic(app.store.get().settings, [30, 30, 40]);
          this.events.emit('heroHurt');
        }
        break;
      case 'heroDown':
        sfx.rescued();
        if (!mine) break;
        app.noteRescue();
        // US-093-4a (AC-E2-5-8, PD-583): thua Thử Luyện Trấn Phái (một mình, earnLive bật) → bỏ lượt dở (tiến độ về 0) rồi về Làng; đồ và vàng giữ nguyên.
        if (!this.party && app.content.talents.earnLive && /\|s=TL-/.test(this.data_.levelId)) {
          this.finished = true;
          app.toast('Thua rồi! Về Làng làm lại nhé 🏘', 'warn');
          void app.endMaze().then(() => app.enterVillage(this.data_.charId));
          break;
        }
        if (!isHoldLevel(this.data_.levelId)) app.toast(this.party ? 'Bạn ngủ rồi 💤 — chờ bạn đỡ dậy!' : 'Đội cứu hộ đang tới đón bạn…', 'warn');
        break;
      case 'heroRespawn':
        if (mine && !isHoldLevel(this.data_.levelId)) app.toast('Bạn được đưa về điểm an toàn. Đồ và vàng vẫn còn nguyên!', 'info');
        break;
      case 'heroRevived':
        sfx.heal();
        fx.burst(ev.x, ev.y - 20, 0x9bff3c, 18);
        if (ev.seat === this.mySeat) app.toast(ev.by >= 0 ? '🙌 Bạn đã đỡ bạn dậy!' : 'Bạn tự dậy rồi!', 'info');
        break;
      case 'seatLost':
        if (ev.seat !== this.mySeat) app.toast('📡 Một bạn mất sóng — bạn ấy đứng chờ.', 'warn');
        break;
      case 'seatBack':
        if (ev.seat !== this.mySeat) app.toast('📡✓ Bạn đã nối lại!', 'info');
        break;
      case 'partyWipe':
        app.toast('Cả đội ngủ rồi… về điểm an toàn nhé!', 'warn');
        break;
      case 'helpOk':
        // Máy NGƯỜI CHO trừ bình sau khi host xác nhận (sim không có túi đồ); người nhận thấy tim bay.
        if (ev.to === this.mySeat) app.toast('🧪 Bạn cho bạn uống bình!', 'info');
        if (ev.from === this.mySeat) {
          this.helpPending = 0;
          void app.cmd('inventory.useConsumable', { consumableId: 'hp_potion' }).then((r) => r && app.toast(`🤝 Đã giúp bạn · còn ${(r as { left: number }).left} bình.`, 'info'));
        }
        sfx.heal();
        fx.burst(this.world.heroes[ev.to]?.pos.x ?? 0, (this.world.heroes[ev.to]?.pos.y ?? 0) - 40, 0xff7ab8, 14);
        break;
      case 'helpNo':
        if (ev.from === this.mySeat) {
          this.helpPending = 0;
          app.toast(HELP_NO[ev.reason] ?? '🤝 ✖', 'info');
        }
        break;
      case 'chestOpened':
        this.levelView.openChest(ev.spawnId);
        if (ev.treasure) {
          // Rương kho báu: thưởng nằm trong thưởng nhiệm vụ (questComplete) — không cấp thưởng rương thường.
          fx.burst(ev.x, ev.y, 0xffd23f, 30);
          break;
        }
        fx.burst(ev.x, ev.y, 0xffd23f, 18);
        void app
          .claim({ kind: 'chest', key: this.key(ev.spawnId), regionId: this.world.level.regionId, level: this.world.level.level }, undefined, { x: ev.x, y: ev.y })
          .then((r) => {
            if (!r || r.duplicate) return;
            this.time.delayedCall(200, () => fx.number(ev.x, ev.y, `+${r.exp} EXP`, '#9BFF3C'));
          });
        break;
      case 'keyTaken':
        this.levelView.takeKey(ev.spawnId);
        if (mine) app.toast(`Nhặt được ${regionKeyName(this.world.level.regionId)}!`, 'reward');
        break;
      case 'doorOpened':
        this.levelView.openDoor(ev.spawnId);
        sfx.door();
        break;
      case 'doorLocked':
        sfx.locked();
        if (mine) app.toast(`Cửa khóa — cần ${regionKeyName(this.world.level.regionId)}.`, 'warn');
        break;
      case 'exitReached':
        // Chơi chung: chỉ qua màn khi cả đội (mọi bé còn đứng) ở cổng; host quyết, client nghe sự kiện của host.
        if (this.hostLink && !this.hostLink.exitOk()) {
          app.toast('👥 Chờ cả đội ra cổng nhé!', 'info');
          break;
        }
        if (isQuizLevel(this.data_.levelId)) {
          this.finishQuiz();
          break;
        }
        this.finished = true;
        this.partyEnded = true;
        this.endLog('complete');
        sfx.win();
        if (this.race?.onExit()) break; // đường đua: bảng kết quả riêng (src/ui/race.tsx), không qua màn thắng
        this.hostLink?.end('win');
        void app.completeLevel(this.runFacts());
        break;
      case 'safeEntered':
        if (ev.healed) sfx.heal();
        if (!mine) break;
        void app.atSafePoint(ev.healed);
        this.saveProgress();
        if (ev.healed) this.levelView.markSafeUsed(ev.spawnId, this.isVillage);
        if (this.world.time > 100) app.toast(ev.healed ? 'Điểm an toàn: hồi phục & đã lưu (dấu chuyển đỏ, chỉ hồi 1 lần).' : 'Điểm an toàn: đã lưu tiến độ.', 'info');
        break;
      case 'questProgress':
        if (!mine) break;
        if (ev.step.startsWith('Sai thứ tự')) {
          sfx.locked();
          app.toast(ev.step, 'warn');
        } else {
          const pq = this.world.quests.find((q) => q.id === ev.questId);
          app.toast(`${pq ? questKeyText(pq.name, pq.group?.templateId, this.world.level.regionId) : ''}: ${ev.progress}/${ev.target}`, 'info');
        }
        break;
      case 'questComplete':
        sfx.win();
        this.levelView.questDoneAll(this.world.questDone);
        if (isQuizLevel(this.data_.levelId)) break; // không thưởng (PD-1117)
        // Bước của nhiệm vụ cốt truyện: thưởng nhận một lần khi xong cả nhiệm vụ (storyComplete).
        if (ev.storyId || ev.stepOf) {
          const sq = this.world.quests.find((q) => q.id === ev.questId);
          app.toast(`✓ ${sq ? questKeyText(sq.goal, sq.group?.templateId, this.world.level.regionId) : ev.name}`, 'info');
          break;
        }
        if (!this.credited(ev.credit)) {
          this.levelView.questDoneAll(this.world.questDone);
          break;
        }
        void app.questComplete({
          key: this.key(`quest:${ev.questId}`),
          templateId: ev.templateId,
          difficulty: ev.difficulty,
          regionId: this.world.level.regionId,
          level: this.world.level.level,
          name: ev.name,
        });
        this.levelView.questDoneAll(this.world.questDone);
        break;
      case 'storyComplete':
        void app.storyComplete(ev.storyId);
        break;
      case 'questLocked':
        sfx.locked();
        if (!mine) break;
        app.toast(`Chưa làm được — hãy xong trước: ${ev.needs}`, 'warn');
        break;
      case 'cartStop':
        sfx.key();
        fx.burst(ev.x, ev.y, 0x9bff3c, 14);
        break;
      case 'questRevealed':
        this.levelView.revealChest(ev.spawnId);
        sfx.key();
        app.toast('Đủ mảnh bản đồ! Rương kho báu đã hiện ra — xem dấu trên bản đồ nhỏ.', 'reward');
        break;
      case 'cageGuarded':
        app.toast(`Còn ${ev.guards} quái canh quanh lồng — hạ hết rồi mở lồng.`, 'warn');
        sfx.locked();
        break;
      case 'lightLit':
        fx.burst(ev.x, ev.y - 30, 0x9bff3c, 20);
        sfx.heal();
        break;
      case 'petAlert': {
        // "!" trên đầu pet + vệt chỉ hướng bí mật (chỉ báo, không tự mở).
        const t = this.add
          .text(ev.x, ev.y - 50, '!', { fontFamily: 'Baloo 2, sans-serif', fontSize: '34px', fontStyle: '800', color: '#FFD23F', stroke: '#14122B', strokeThickness: 6 })
          .setOrigin(0.5)
          .setResolution(RES)
          .setDepth(DEPTH.fx);
        this.tweens.add({ targets: t, y: t.y - 20, alpha: 0, delay: 700, duration: 400, onComplete: () => t.destroy() });
        const ang = Math.atan2(ev.targetY - ev.y, ev.targetX - ev.x);
        fx.burst(ev.x + Math.cos(ang) * 40, ev.y + Math.sin(ang) * 40, 0xffd23f, 6);
        if (this.petView && this.petView.currentStage > 0) sfx.chirp(this.petView.currentStage);
        else sfx.key();
        break;
      }
      case 'petBeam': {
        const g = this.add.graphics().setDepth(DEPTH.fx);
        g.lineStyle(4, 0x9bff3c, 0.9).lineBetween(ev.fromX, ev.fromY - 20, ev.toX, ev.toY - 20);
        this.tweens.add({ targets: g, alpha: 0, duration: 250, onComplete: () => g.destroy() });
        break;
      }
      case 'petTeleport':
        fx.burst(ev.x, ev.y, 0x2de2ff, 10);
        break;
      case 'npcTalk':
        if (!mine) break; // làng chung: chỉ máy của bé đang đứng ở NPC mở hội thoại/cửa hàng
        sfx.key();
        void app.npcTalk(ev.npcId);
        break;
      case 'gateUse': {
        if (!mine) break;
        const c = app.character;
        if (ev.regionId === 'forest' || c?.unlockedRegions.includes(ev.regionId)) app.openJourneys(ev.regionId);
        else {
          sfx.locked();
          const name = app.content.regionById.get(ev.regionId)?.name ?? '';
          app.toast(`Cổng ${name} còn khóa — thanh tẩy boss vùng trước để mở.`, 'warn');
        }
        break;
      }
      case 'exitLocked':
        sfx.locked();
        if (!mine) break;
        if (isQuizLevel(this.data_.levelId)) {
          app.toast('🪞 💡 ➜ 🚪', 'warn');
          break;
        }
        app.toast(`Cổng còn bị Bóng Tối khóa — hãy thanh tẩy ${this.world.boss?.displayName ?? 'boss'} trước!`, 'warn');
        break;
      case 'bossFx':
        if (ev.fx === 'beam' && ev.dir) {
          const g = this.add.graphics().setDepth(DEPTH.fx);
          const len = ev.radius ?? 18 * 64;
          g.lineStyle(26, 0xffffff, 0.9).lineBetween(ev.x, ev.y, ev.x + ev.dir.x * len, ev.y + ev.dir.y * len);
          fx.burst(ev.x + ev.dir.x * len, ev.y + ev.dir.y * len, 0x2de2ff, 10);
          this.tweens.add({ targets: g, alpha: 0, duration: 300, onComplete: () => g.destroy() });
          this.shake(150, 0.004);
        } else if (ev.fx === 'breath' && ev.dir) {
          // S5-b CASTLE-16: Hơi Thở Nhật Quang — nón cam cháy giữ 0,8 s (BUG-L7-01).
          const g = this.add.graphics().setDepth(DEPTH.fx);
          const r = ev.radius ?? 5 * 64;
          const a = Math.atan2(ev.dir.y, ev.dir.x);
          const half = (25 * Math.PI) / 180;
          g.fillStyle(0xff9a3c, 0.55).slice(ev.x, ev.y, r, a - half, a + half, false).fillPath();
          g.fillStyle(0xfff4c2, 0.5).slice(ev.x, ev.y, r * 0.6, a - half * 0.6, a + half * 0.6, false).fillPath();
          this.tweens.add({ targets: g, alpha: 0, duration: 800, ease: 'Quad.easeIn', onComplete: () => g.destroy() });
          this.shake(150, 0.004);
        } else if (ev.fx === 'pillar_lit') {
          // S5-b CASTLE-19: Đèn Trụ cuối thắp lại, chuông ngân 5 tiếng.
          fx.burst(ev.x, ev.y, 0xfff4c2, 28);
          fx.burst(ev.x, ev.y, 0x2de2ff, 12);
          sfx.bell(PILLAR_BELL);
        } else if (ev.fx === 'cart_go') sfx.door();
        else if (ev.fx === 'cart_hit') {
          fx.burst(ev.x, ev.y, 0xffd23f, 24);
          this.shake(350, 0.01);
          sfx.clang();
          app.toast('Xe mỏ đâm trúng — cua lật ngửa, lõi tím lộ ra!', 'reward');
        } else if (ev.fx === 'pillar_break') {
          fx.burst(ev.x, ev.y, 0x2de2ff, 18);
          this.shake(200, 0.006);
          sfx.clang();
        } else if (ev.fx === 'pillar_up') {
          fx.burst(ev.x, ev.y, 0x9bff3c, 14);
          sfx.key();
        } else if (ev.fx === 'burrow') fx.burst(ev.x, ev.y, 0x8c97ad, 12);
        else if (ev.fx === 'lamp_on') {
          fx.burst(ev.x, ev.y, 0xfff4c2, 16);
          sfx.key();
        } else if (ev.fx === 'fog_clear') {
          app.toast('Đủ 3 đèn — sương tan, cánh nấm bị kẹt! Đánh ngay!', 'reward');
          sfx.win();
        } else if (ev.fx === 'bridge_down') {
          this.shake(500, 0.008);
          app.toast('Nấm lùi về đảo, cầu sập! Đứng trên ô xanh để nối cầu.', 'warn');
        } else if (ev.fx === 'lever_off') {
          fx.burst(ev.x, ev.y, 0x9bff3c, 10);
          sfx.door();
        } else if (ev.fx === 'fog_lamp') {
          fx.burst(ev.x, ev.y, 0xbfe3da, 20);
          sfx.key();
        } else if (ev.fx === 'receptor_open') {
          fx.burst(ev.x, ev.y, 0xffd23f, 18);
          sfx.door();
          app.toast('Bộ thu nhận tia — cửa nắng mở!', 'reward');
        } else if (ev.fx === 'part_taken') {
          fx.burst(ev.x, ev.y, 0x2de2ff, 12);
          sfx.key();
          app.toast('Nhặt được bộ phận cầu — mang tới chỗ cầu gãy và nhấn E.', 'info');
        } else if (ev.fx === 'spawner_spawn') {
          fx.burst(ev.x, ev.y, 0xb266ff, 12);
        } else if (ev.fx === 'mirror_turn') {
          fx.burst(ev.x, ev.y, 0x2de2ff, 12);
          sfx.key();
        } else if (ev.fx === 'mirror_reset') {
          fx.mirrorReset(ev.x, ev.y);
          sfx.door();
        } else if (ev.fx === 'mirror_reflect' && ev.dir) {
          const g = this.add.graphics().setDepth(DEPTH.fx);
          g.lineStyle(20, 0x2de2ff, 0.9).lineBetween(ev.x, ev.y, ev.x + ev.dir.x * (ev.radius ?? 300), ev.y + ev.dir.y * (ev.radius ?? 300));
          this.tweens.add({ targets: g, alpha: 0, duration: 400, onComplete: () => g.destroy() });
          app.toast('Tia phản ngược trúng lõi — Rồng rơi xuống sàn!', 'reward');
        } else if (ev.fx === 'wall_shift') {
          this.shake(180, 0.004);
          sfx.door();
        } else if (ev.fx === 'shield_block') {
          fx.burst(ev.x, ev.y, 0xb87333, 10);
          sfx.clang();
        } else if (ev.fx === 'mirror_guard' || ev.fx === 'mirror_fix' || ev.fx === 'dummy_pass') {
          fx.burst(ev.x, ev.y, 0x9bff3c, 14);
          sfx.key();
        } else if (ev.fx === 'mirror_crack' || ev.fx === 'mirror_break') {
          fx.burst(ev.x, ev.y, 0x2de2ff, 12);
          sfx.clang();
        } else if (ev.fx === 'spore_rain') {
          this.shake(200, 0.004);
          sfx.clang();
        } else if (ev.fx === 'gate_open' || ev.fx === 'spore_warn' || ev.fx === 'mirror_threat') sfx.door();
        else if (ev.fx === 'bridge_next') {
          fx.burst(ev.x, ev.y, 0x9bff3c, 20); // S3-b SWAMP-18: cầu tiếp theo tự nối ra lối thoát
          sfx.door();
        } else if (ev.fx === 'bridge_fix') {
          fx.burst(ev.x, ev.y, 0x9bff3c, 16);
          sfx.door();
        } else if (ev.fx === 'rot_turn') sfx.door();
        else if (ev.fx === 'rot_open') {
          fx.burst(ev.x, ev.y, 0x9bff3c, 14);
          sfx.key();
        } else if (ev.fx === 'cart_horn' || ev.fx === 'rail_switch' || ev.fx === 'cart_reset') sfx.door();
        else if (ev.fx === 'rubble_break') {
          fx.burst(ev.x, ev.y, 0x2de2ff, 18);
          this.shake(160, 0.004);
          sfx.clang();
        }
        break;
      case 'bossAwake':
        app.toast(`${ev.name} thức giấc! Đi ra khỏi vùng cam để né đòn.`, 'warn');
        this.shake(400, 0.006);
        this.bossCard?.awake();
        this.events.emit('bossAwake');
        break;
      case 'bossHit': {
        // Đòn cỗ máy lên boss (Giáp, chỉ phát khi t4Live): hình như đòn lên quái, số gộp ×N, không rung (K-251231-752).
        const st = ev.eng && mine && app.character ? engineStyleOf(app.content, app.character.classId, app.character.flags) : null;
        if (st) {
          this.engineFx.hit({ ...ev, uid: -1 }, st, now);
          this.bossView?.flash(now, undefined, !!app.store.get().settings.reduceMotion);
          break;
        }
        if (ev.crit) fx.number(ev.x, ev.y - 40, `${ev.damage}!`, '#FF4D6D', true, 1.5); // chí mạng: to hơn + đỏ hồng
        else fx.number(ev.x, ev.y - 40, ev.exposed ? `${ev.damage}!` : String(ev.damage), ev.exposed ? '#FFD23F' : '#FFFFFF', ev.exposed);
        fx.burst(ev.x, ev.y - 20, ev.exposed ? 0xc08bff : 0x2de2ff, ev.exposed ? 14 : 8);
        this.bossView?.flash(now, undefined, !!app.store.get().settings.reduceMotion);
        sfx.hit();
        break;
      }
      case 'bossArmor':
        this.bossView?.setArmor(ev.state);
        break;
      case 'bossRegen':
      case 'bossHeal':
        fx.number(ev.x, ev.y - 50, `+${ev.amount}`, '#5CFF8A', true);
        break;
      case 'bossPhase':
        app.toast(
          this.world.boss?.id === 'moss_bear'
            ? 'Gấu Rêu biến hình! Coi chừng Pháo Bào Tử và rêu tối làm chậm.'
            : `${this.world.boss?.displayName ?? 'Boss'} biến hình! Giai đoạn ${ev.phase}.`,
          'warn',
        );
        this.shake(600, 0.006);
        break;
      case 'bossStunned':
        fx.burst(ev.x, ev.y, 0xffd23f, 20);
        this.shake(250, 0.008);
        sfx.clang();
        if (!this.stunTipShown) {
          this.stunTipShown = true;
          app.toast('Gấu đâm vào cột và bị choáng — lõi lộ ra, đánh ngay!', 'reward');
        }
        break;
      case 'bossSlam': // rung: CombatFeel (juice.shake.bossSlam)
        fx.burst(ev.x, ev.y, 0x9bff3c, 14);
        break;
      case 'bossSpore':
        fx.burst(ev.x, ev.y, 0x9bff3c, 10);
        break;
      case 'bossDefeated':
        sfx.levelUp(); // boss vỡ mảnh sáng + chậm + tạo dáng: CombatFeel
        app.toast(purifyToast(ev.bossId, this.world.boss?.displayName ?? 'Boss'), 'level'); // S2-b MINE-18: lời báo theo từng boss
        for (const b of purifyBursts(ev.bossId)) this.fx.burst(ev.x, ev.y, b.color, b.count); // S3-b SWAMP-18: sương tím → đốm sáng
        if (!this.credited(ev.credit)) break;
        void app.bossDefeated({ bossId: ev.bossId, key: this.key(ev.spawnId), regionId: this.world.level.regionId, level: ev.level, ...(ev.difficulty ? { difficulty: ev.difficulty } : {}) }, undefined, undefined, { x: ev.x, y: ev.y }).then((r) => {
          if (!r || fx.dead) return; // đã qua màn: không chỉ cổng của màn cũ lên màn mới
          if (r.pendingRegion) this.showExitGuide(r.pendingRegion);
          fx.number(ev.x, ev.y - 60, `+${r.exp} EXP`, '#9BFF3C', true);
        });
        break;
      case 'hint':
        if (ev.text === 'waitExit') {
          if (this.party) app.toast('👥 Chờ cả đội ra cổng nhé!', 'info');
          break;
        }
        if (ev.text === 'nightfall') app.tutorial('night');
        if (ev.text === 'nightfall') app.toast('Màn đêm buông xuống — tầm nhìn thu hẹp. Đi gần trạm an toàn để thấy rõ hơn.', 'warn');
        else if (ev.text === 'daybreak') app.toast('Trời sáng dần — tầm nhìn rộng ra.', 'info');
        else if (ev.text === 'bridge_part') {
          sfx.locked();
          app.toast('Cầu gãy — cần bộ phận cầu phát sáng (nằm ở nhánh khác).', 'warn');
        } else if (ev.text === 'fake_clue') {
          // US-M4SWAMP-21: E vào dấu giả — icon trước, chữ ngắn; đọc to nếu bật "Đọc to".
          sfx.locked();
          app.toast(FAKE_CLUE.text, 'warn');
          const st = app.store.get().settings;
          if (shouldAutoRead({ readAloud: !!st.readAloud, status: speech.status, unlocked: speech.unlocked })) speech.speak(FAKE_CLUE.speak);
        } else if (ev.text === 'cart_stuck') app.toast('Xe vào nhánh cụt — đổi bộ ghi rồi bấm nút lime để xe về đầu ray.', 'info');
        break;
      case 'enemyAttack':
        break;
      case 'armorBreak': {
        // Giáp Cỗ Máy vỡ (S97-19): clip `shockwave` sẵn có tại mục tiêu (uid −1 = boss).
        const t = ev.uid === -1 ? this.world.boss : this.world.enemies.find((e) => e.uid === ev.uid);
        if (t) fx.enemyFx({ fx: 'shockwave', x: t.pos.x, y: t.pos.y, radius: t.radius * 2 });
        break;
      }
      case 'enemyFx':
        // Khiên lăng kính (Golem Khiên): tia tím nhỏ nơi đạn bật lệch. Mai gương (Rùa Long): mai lóe vàng + chữ "DỘI!".
        if (ev.fx === 'glance') fx.enemyFx({ ...ev, fx: 'ward_on' });
        else if (ev.fx === 'mirror') {
          fx.enemyFx({ ...ev, fx: 'ward_break' });
          fx.burst(ev.x, ev.y - 20, 0xffd23f, 12);
          fx.number(ev.x, ev.y - 34, 'DỘI!', '#FFD23F');
          sfx.clang();
        } else {
          fx.enemyFx(ev);
          if (ev.fx === 'claw_crouch') this.enemyViews.get(ev.uid)?.crouch(this.world.time, ev.ms ?? 1000, !!app.store.get().settings.reduceMotion);
        }
        if (ev.fx === 'shockwave' || ev.fx === 'land' || ev.fx === 'emerge') this.shake(90, 0.003);
        break;
    }
  }

  /** Chơi một mình: luôn nhận. Chơi chung: nhận khi chỗ của mình nằm trong danh sách ghi công của sự kiện (vắng danh sách = chỉ bé gây ra). */
  private credited(credit: readonly number[] | undefined): boolean {
    if (!this.party) return true;
    return credit ? credit.includes(this.mySeat) : true;
  }

  /** Số liệu cho Thẻ Ba Đom Đóm (đọc từ world, không đổi sim): rương mở/tổng, hợp đồng xong/tổng. */
  private runFacts() {
    const w = this.world;
    return {
      chestsTotal: w.chests.length,
      chestsOpened: w.chests.filter((c) => c.opened).length,
      questsTotal: w.quests.length,
      questsDone: w.quests.filter((q) => q.done).length,
      roles: teamRoles(w),
    };
  }

  /** Thẻ hướng dẫn lần đầu gặp cơ chế (tới gần vật tương tác / đứng trên băng chuyền). */
  private contextTutorials() {
    const near = this.world.nearbyInteractable();
    const map: Record<string, string> = {
      bgap: 'bridge', bgap_fix: 'bridge', lmirror: 'lightchain', lmreset: 'lightchain', mlamp: 'fogLamp', rotor: 'rotor', node: 'sequence', spawner: 'spawner', anchor: 'anchor', hlever: 'pistonLever', rlever: 'rotroom', rreset: 'rotroom', mcart: 'minecart', mswitch: 'minecart', mreset: 'minecart',
    };
    if (near && map[near.kind]) this.app.tutorial(map[near.kind]!);
    const h = this.world.hero;
    const tx = Math.floor(h.pos.x / 64);
    const ty = Math.floor(h.pos.y / 64);
    if (this.world.level.spawns.some((s) => s.kind === 'conveyor' && s.tx === tx && s.ty === ty)) this.app.tutorial('conveyor');
    if (this.world.level.spawns.some((s) => s.kind === 'lstair' && Math.abs(s.tx - tx) + Math.abs(s.ty - ty) <= 1)) this.app.tutorial('layers');
  }

  /** Rung màn hình — tắt khi bật "Giảm chuyển động". */
  private shake(ms: number, intensity: number) {
    if (!this.app.store.get().settings.reduceMotion) this.cameras.main.shake(ms, intensity);
  }

  /** Nhạc theo tình huống: boss khi boss thức; đêm chậm hơn (crossfade 8 s). */
  private updateMusic() {
    const audio = this.registry.get('audio') as AudioDirector | undefined;
    if (!audio) return;
    const w = this.world;
    const b = w.boss;
    const pick = pickMazeMusic({
      village: this.isVillage,
      regionId: w.level.regionId,
      night: w.clock.phase === 'night' || w.clock.phase === 'dusk',
      // Nhạc boss khi boss thức và bé ở gần (trong phòng); ra xa → nhạc vùng (US-M4X-12). Đêm của trận: rồng GĐ2 giới hạn tầm nhìn.
      boss: b?.alive ? { awake: b.state !== 'dormant', distTiles: Math.hypot(b.pos.x - w.hero.pos.x, b.pos.y - w.hero.pos.y) / TILE, phase: b.phase, night: b.visionCap(w) != null } : null,
      current: audio.mazeTrack,
    });
    audio.setMazeMood(pick.mood);
    audio.setMazeTrack(pick.track, pick.fadeMs);
  }

  /** Nhật ký hiệu năng: 5 s một dòng + dòng riêng cho khung > 100 ms. */
  private logFrame(delta: number) {
    const log = this.app.logs.log;
    log.setSimTime(this.world.time);
    if (delta > 100) log.event('perf.spike', { frameMs: Math.round(delta), enemies: this.world.enemies.length });
    const wall = performance.now();
    if (wall - this.lastPerfLogAt >= 5000) {
      if (this.lastPerfLogAt) {
        const p = this.perf.stats();
        log.event('perf', { fps: Math.round(p.fps), p95: Math.round(p.p95), p99: Math.round(p.p99), max: Math.round(p.max), workP95: Math.round(p.workP95 * 10) / 10, long: p.longFrames, enemies: this.world.enemies.length, proj: this.world.projectiles.length });
      }
      this.lastPerfLogAt = wall;
    }
  }

  /** Lưu lượt chơi dở (nền, không chặn khung hình). Ô này là của chơi một mình: ván chung (chủ phòng, khách, chủ mới) không ghi. */
  saveProgress() {
    if (!this.world || this.finished || this.isVillage || this.isPractice || this.party) return;
    this.lastSaveAt = this.world.time;
    void this.app.saveMaze(this.data_.levelId, this.runId, this.world.snapshot());
  }

  /** Rêu tối GĐ2: mảng tím #8A2BE2 mờ (bảng boss). */
  private drawSlowZones() {
    const g = this.slowGfx.clear();
    const { w } = this.world.grid;
    g.fillStyle(0x8a2be2, 0.45);
    for (const i of this.world.slowTiles) g.fillRect((i % w) * TILE, Math.floor(i / w) * TILE, TILE, TILE);
    this.slowDrawn = this.world.slowTiles.size;
    this.tweens.add({ targets: g, alpha: { from: 0, to: 1 }, duration: 600 });
  }

  /** H: dùng bình hồi phục (Input 3.1). Không phí bình khi đầy máu. */
  /**
   * Nút Giúp (🤝 / phím F, chỉ khi chơi cùng): cho bạn gần nhất thiếu máu uống bình CỦA MÌNH. Host kiểm; máy này chỉ trừ bình sau khi host trả `helpOk`.
   * Trả lý do (biểu tượng) nếu chưa làm được, null nếu đã gửi.
   */
  useHelp(): string | null {
    if (!this.party || this.paused) return null;
    const w = this.world;
    const me = w.hero;
    if (me.state === 'down' || me.removed) return '💤';
    if (this.helpPending && this.time.now - this.helpPending < 1500) return '⏳';
    if (this.potionCount() <= 0) return this.toastHelp('🧪0');
    const r = w.helpTargetFor(me);
    if ('reason' in r) return this.toastHelp(HELP_NO[r.reason] ?? '🔍');
    if (w.time < me.helpCdUntil) return this.toastHelp('⏳');
    this.helpPending = Math.max(1, this.time.now);
    const target = r.to.seat;
    if (this.hostLink) this.hostLink.helpLocal(target);
    else this.clientLink?.help(target);
    return null;
  }

  private toastHelp(icon: string) {
    this.app.toast(`🤝 ${icon}`, 'info');
    return icon;
  }

  /** Số bình máu còn trong túi của mình (nút Giúp luôn dùng bình máu). */
  potionCount(): number {
    const id = this.app.store.get().charId;
    return id ? (this.app.service.view(id)?.stacks.get('use:hp_potion')?.qty ?? 0) : 0;
  }

  /** Bản đồ lớn mở/đóng (HUD, D3): dừng mô phỏng, bỏ phím đang giữ. */
  setMapPause(on: boolean) {
    if (on === this.mapPaused) return;
    this.mapPaused = on;
    this.input2.clear();
    if (!on) this.acc = 0;
    this.app.logs.log.event('ui.map', { on: on ? 1 : 0 }, this.world.time);
  }

  /** HOTFIX-0421: đang trừ bình (lệnh chạy bất đồng bộ) thì không nhận lệnh uống thứ hai — chạm dồn không mất 2 bình. */
  /** Loại bình đang trừ dở: khoá riêng từng loại (K-418), lệnh trừ xếp hàng ở processor nên không đè số của nhau. */
  private potionBusy?: Set<PotionKind>;
  /** K-260101-363: dùng món đang gắn ở ô; luật từng món giữ như trước. */
  useSlot(i: SlotIndex) {
    const item = getSlots(this.app.store.get().charId)[i];
    void (isPotion(item) ? this.drinkPotion(item) : this.useItem(item));
  }

  /** Đèn lồng / giày gió / khiên từ nút HUD. */
  private async useItem(id: SlotItem) {
    const w = this.world;
    const h = w.hero;
    if (this.isPractice || this.paused || h.state === 'down') return;
    // US-VIS-05: đèn đang sáng thì không tốn thêm đèn.
    if (id === 'lantern' && w.lanternActive(h)) return;
    const charId = this.app.store.get().charId;
    // Hết món: bỏ qua TRƯỚC khi hỏi hiệu ứng (khách hỏi là chủ phòng áp ngay).
    if (!charId || !this.app.service.view(charId)?.stacks.get(`use:${id}`)?.qty) return;
    if (!this.app.canUseInMaze(id)) return;
    if (this.clientLink && !this.clientLink.hostReachable()) {
      this.app.toast('📡 Chờ chủ phòng. Món còn nguyên.', 'info');
      return;
    }
    await this.app.useInMaze(id);
  }

  private async drinkPotion(kind: PotionKind = 'hp_potion') {
    const h = this.world.hero;
    const busy = (this.potionBusy ??= new Set());
    if (this.isPractice || this.paused || h.state === 'down' || busy.has(kind)) return;
    busy.add(kind);
    try {
      await this.drinkPotionNow(kind);
    } finally {
      busy.delete(kind);
    }
  }

  /** Lượt chờ bình: máu và năng lượng mỗi loại một lượt (liveRules.potionCdMs). */
  private potionCd = potionCooldowns(() => this.app.content.combat.liveRules.potionCdMs);
  /** Giờ thật đã trôi trong ván (không tính lúc tạm dừng/menu): máy giật thì world.time chậm hơn, hồi chiêu vẫn không quá potionCdMs giờ thật. */
  private playMs = 0;
  private lastNowMs = performance.now();

  /** Phần hồi chiêu còn lại 0..1 của một loại bình (cho vòng hồi trên nút). */
  potionCdFrac(kind: PotionKind = 'hp_potion'): number {
    return this.potionCd.frac(kind, this.world.time, this.playMs);
  }

  private async drinkPotionNow(kind: PotionKind) {
    const h = this.world.hero;
    const mana = kind === 'mana_potion';
    if (mana ? h.mana >= h.maxMana : h.hp >= h.maxHp) {
      this.app.toast(mana ? 'Năng lượng đang đầy.' : 'Máu đang đầy.', 'info');
      return;
    }
    if (this.potionCdFrac(kind) > 0) {
      this.app.toast(`${mana ? 'Bình năng lượng' : 'Bình máu'} hồi chiêu ${Math.ceil((this.potionCdFrac(kind) * this.app.content.combat.liveRules.potionCdMs) / 1000)} giây.`, 'info');
      return;
    }
    // K-260101-156: khách không trừ bình khi chủ phòng đang mất sóng / đang đổi chủ.
    if (this.clientLink && !this.clientLink.hostReachable()) {
      this.app.toast('📡 Chờ chủ phòng. Bình còn nguyên.', 'info');
      return;
    }
    const r = await this.app.cmd<{ effect: { type: string; amount: number }; left: number }>('inventory.useConsumable', { consumableId: kind });
    if (!r) return;
    if (this.clientLink) {
      // Client chơi chung: máu là của host — báo host hồi (máy này đã trừ bình); số hồi/tim bay tới bằng sự kiện heroHeal.
      this.clientLink.potion(mana);
      this.potionCd.start(kind, this.world.time, this.playMs); // K-260101-367: khách cũng chờ như chủ phòng / một mình
      this.sfx.heal();
      this.app.toast(`${mana ? 'Bình năng lượng' : 'Bình hồi phục'}: còn ${r.left}.`, 'info');
      return;
    }
    this.potionCd.start(kind, this.world.time, this.playMs);
    if (mana) {
      const gain = Math.round(h.maxMana * r.effect.amount);
      h.mana = Math.min(h.maxMana, h.mana + gain);
      this.fx.number(h.pos.x, h.pos.y, `+${gain}`, '#4FC3FF', true);
      this.fx.burst(h.pos.x, h.pos.y, 0x4fc3ff, 12);
      this.sfx.heal();
      this.app.logs.log.event('potion', { mana: gain, mp: h.mana, left: r.left }, this.world.time);
      this.app.toast(`Bình năng lượng: còn ${r.left}.`, 'info');
      return;
    }
    const heal = Math.round(h.maxHp * r.effect.amount);
    h.hp = Math.min(h.maxHp, h.hp + heal);
    this.fx.number(h.pos.x, h.pos.y, `+${heal}`, '#3FE07F', true);
    this.fx.burst(h.pos.x, h.pos.y, 0x3fe07f, 12);
    this.sfx.heal();
    this.app.logs.log.event('potion', { heal, hp: h.hp, left: r.left }, this.world.time);
    this.app.toast(`Bình hồi phục: còn ${r.left}.`, 'info');
  }

  /** Món dùng trong mê cung có tác dụng không (hỏi TRƯỚC khi trừ món). */
  private probeUse(type: 'speed' | 'shield' | 'vision'): boolean | Promise<boolean | null> {
    // AC-VP-6-4: ở Làng không dùng; AC-VP-6-1: còn tác dụng thì không dùng thêm (không làm mới).
    // AC-VP-4-8 (PD-1200): Phòng Đố Vui không quái, không món nào dùng như ở Làng. AC-VP-4-7: màn tính giờ có bóng ma không dùng giày gió.
    const level = this.data_.levelId;
    if (this.isVillage || isQuizLevel(level) || (type === 'speed' && raceKindOf(level)) || this.itemActive(type)) return false;
    if (type === 'vision') return true;
    // K-746: khách chỉ dùng được khi chủ phòng đã gửi `wb` (hiểu Giày Gió).
    const client = this.clientLink;
    if (client && !this.world.hero.boots) return false;
    const ok = type === 'shield' ? this.world.useShield(this.world.hero, true) : this.world.useBoots(this.world.hero, this.app.character?.classId ?? '', true);
    // K-774: khách xin host áp trước, ảnh của host xác nhận rồi mới trừ món.
    if (ok && client) return type === 'shield' ? client.useShield() : client.useBoots();
    return ok;
  }

  /** Món bổ trợ trong túi của bé còn tác dụng không. Khiên: còn hạn VÀ còn chắn (khiên bộ đồ mọc lại sau khi vỡ không tính). */
  private itemActive(type: 'speed' | 'shield' | 'vision'): boolean {
    const w = this.world;
    const h = w.hero;
    if (type === 'vision') return w.lanternActive(h);
    // Khách: hạn khiên món chỉ chủ phòng giữ → đọc ảnh mới nhất.
    if (this.clientLink) return this.clientLink.itemLive(type === 'speed' ? 2 : 3);
    if (type === 'speed') return !!h.boots && w.time < h.boots.until;
    return h.gearShield > 0 && w.time < h.itemShieldUntil && h.gearShieldUntil >= h.itemShieldUntil;
  }

  /** US-VIS-05: áp hiệu ứng vật phẩm dùng trong mê cung (balo đã trừ món). Đèn lồng: +ô tầm nhìn theo consumables.json. */
  private applyConsumable(u: AppEvents['consumableUsed']) {
    const w = this.world;
    if (!w) return;
    if (u.effect.type === 'speed') {
      // K-746: chơi chung host đã áp cho bé khách lúc hỏi (`probeUse`); một mình / chủ phòng áp thẳng.
      if (!this.clientLink && !w.useBoots(w.hero, this.app.character?.classId ?? '')) return;
      this.fx.burst(w.hero.pos.x, w.hero.pos.y, 0x8fe3ff, 14);
      this.app.toast(`👟 Giày gió: chạy nhanh hơn ${Math.round((u.effect.durationMs ?? 0) / 1000)} giây.`, 'info');
    } else if (u.effect.type === 'shield') {
      // K-753: như Giày Gió.
      if (!this.clientLink && !w.useShield(w.hero)) return;
      this.fx.burst(w.hero.pos.x, w.hero.pos.y - 20, 0x2de2ff, 14);
      this.app.toast(`🛡️ Khiên bong bóng: đỡ đòn ${Math.round((u.effect.durationMs ?? 0) / 1000)} giây.`, 'info');
    } else if (u.effect.type === 'vision') {
      // Dữ liệu có durationMs (60 s); thiếu thì mặc định 60 s thời gian chơi (dừng khi mở balo/tạm dừng).
      w.useLantern(w.hero, u.effect.amount, u.effect.durationMs ?? 60_000);
      this.fx.burst(w.hero.pos.x, w.hero.pos.y, 0xffb347, 14);
      this.app.logs.log.event('lantern', { amount: u.effect.amount, until: Math.round(w.hero.visionBonusUntil) }, w.time);
      this.app.toast(`🏮 Đèn lồng: nhìn xa hơn ${u.effect.amount} ô.`, 'info');
    }
  }

  /** Kiểu đánh theo vũ khí đang cầm (búa 2 tay → bộ clip & nhịp búa). */
  private applyWeapon() {
    const char = this.app.character;
    const view = char ? this.app.service.view(char.id) : undefined;
    const weaponId = char?.equipment.weapon;
    const item = weaponId ? view?.items.get(weaponId) : undefined;
    const type = item ? this.app.content.itemTemplates.get(item.templateId)?.weaponType : undefined;
    const map: Record<string, HeroWeapon> = { sword: 'sword', hammer: 'hammer', bow: 'bow', crossbow: 'crossbow', gun: 'gun', wand: 'wand', scepter: 'scepter', beam_cannon: 'beam_cannon', dagger: 'dagger', shuriken: 'shuriken', claw: 'claw', flask: 'flask', cauldron: 'cauldron', bubbler: 'bubbler', whistle: 'whistle', beaststaff: 'beaststaff', vinewhip: 'vinewhip' };
    const fallback: Record<string, HeroWeapon> = { guardian: 'sword', ranger: 'bow', mage: 'wand', assassin: 'dagger', alchemist: 'flask', beastmaster: 'whistle' };
    const h = this.world.hero;
    h.weapon = (type && map[type]) || fallback[char?.classId ?? 'guardian']!;
    h.hasShield = !!char?.equipment.shield && !!view?.items.get(char.equipment.shield);
    if (char) h.skills = this.heroSkills(char);
    this.feel?.applyTrial(h); // Pin kỹ năng đang dùng thử: giữ qua lần dựng lại bộ kỹ năng
    // Chỉ số phụ (cdr, mana kỹ năng, hồi mana, sát thương đạn) + hiệu ứng 6 món bộ nghề → sim.
    if (char && view) h.applyGear(characterGear(this.app.content, char, view.items, SET_TIER_LIVE));
    // K-542 M-A: đổi vũ khí giữa màn → áp lại nút VŨ KHÍ phần kitCombat (đòn thường / chí mạng), như onLevelUp.
    if (char && this.classKitOn()) {
      const k = kitCombat(this.app.content, char.classId, char.level, talentEffectsOf(this.app.content, char.classId, char.flags, kitWeaponOf(this.app.content, char, view?.items ?? new Map())));
      if (k) h.applyKit(k);
    }
    this.syncAura();
  }

  /** US-M4X-27-2: VFX bộ chồng lớp trên bé của máy này (chỉ hình, sim không đổi). */
  private syncAura() {
    const char = this.app.character;
    const view = char ? this.app.service.view(char.id) : undefined;
    if (!this.heroView || !char || !view) return;
    this.heroView.setAura(setAura(equipmentBonuses(this.app.content, char, view.items, SET_TIER_LIVE).sets), () => !!this.app.store.get().settings.reduceMotion);
  }

  /** Đổi trang bị → cập nhật chỉ số anh hùng (giữ tỉ lệ máu). */
  /** Cheat trong mê cung (chế độ kiểm thử, xem src/app/cheats.ts). */
  private cheat(op: string, arg?: number | string) {
    const w = this.world;
    if (!w) return;
    const h = w.hero;
    switch (op) {
      case 'console':
        this.game.input.keyboard!.enabled = !Number(arg);
        this.input2.clear();
        break;
      case 'god':
        this.god = arg === undefined ? !this.god : Boolean(Number(arg));
        this.app.toast(this.god ? 'Bất tử: BẬT' : 'Bất tử: TẮT', 'info');
        break;
      case 'heal':
        h.hp = h.maxHp;
        h.mana = h.maxMana;
        break;
      case 'kill': {
        let n = 0;
        for (const e of w.enemies) if (e.alive) (w.hitEnemy(e, 1e9, e.pos, 0, 0), n++);
        if (arg === 'boss' && w.boss?.alive) w.boss.takeHit(w, 1e12);
        this.app.toast(`Hạ ${n} quái`, 'info');
        break;
      }
      case 'boss':
        if (w.boss?.alive) {
          w.boss.hp = Math.max(1, Math.round(w.boss.maxHp * (Number(arg ?? 0) / 100)));
          w.boss.takeHit(w, 1e12);
        }
        break;
      case 'keys':
        h.keys += Math.max(1, Number(arg ?? 1));
        break;
      case 'reveal':
        w.vision.lightAll();
        break;
      case 'exit': {
        const ex = w.exits[0];
        if (ex) h.pos = { x: ex.tx * 64 + 32, y: (ex.ty + 1) * 64 + 32 };
        break;
      }
      case 'win': {
        if (w.boss?.alive) w.boss.takeHit(w, 1e12);
        const ex = w.exits[0];
        if (ex) w.emit({ type: 'exitReached', spawnId: ex.id });
        break;
      }
      case 'day':
      case 'night':
        w.time = op === 'day' ? 0 : 5 * 60_000 + 60_000;
        break;
      case 'speed':
        this.timeScale = Math.min(4, Math.max(0.25, Number(arg ?? 1)));
        break;
      case 'spawn': {
        const [id, n] = String(arg ?? '').split(' ');
        if (!this.app.content.enemies.has(id ?? '')) return this.app.toast(`Không có quái "${id}"`, 'warn');
        const tx = Math.floor(h.pos.x / 64);
        const ty = Math.floor(h.pos.y / 64);
        let made = 0;
        for (let r = 2; r < 6 && made < Number(n ?? 1); r++)
          for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r]] as const)
            if (made < Number(n ?? 1) && !w.grid.isSolid(tx + dx, ty + dy)) (w.spawnEnemy(id!, tx + dx, ty + dy), made++);
        break;
      }
    }
  }

  /** REVIEW P10: Vạc Lớn dạng b đi theo bé trong sim nhưng `zoneOn` chỉ phát một lần → hình bám bé đứng gần điểm đặt nhất. */
  private zoneFollow(ev: { x: number; y: number; fx: string }): (() => { x: number; y: number }) | undefined {
    const kit = this.app.content.classKit;
    if (!ev.fx.startsWith('kit_alchemist_') || ![...kit.skills, ...kit.weaponSkills].some((s) => s.params['fx'] === ev.fx && Number(s.params['follow'] ?? 0) > 0)) return undefined;
    const d = (p: { x: number; y: number }) => Math.hypot(p.x - ev.x, p.y - ev.y);
    const hero = [...this.world.heroes].sort((a, b) => d(a.pos) - d(b.pos))[0]!;
    return () => hero.pos;
  }

  /** Cờ nghề mới đang bật trong World này (một mình và chơi chung đều bật theo CLASS_KIT_LIVE). */
  private classKitOn(): boolean {
    return this.world.classKit;
  }

  /** Chiêu gắn phím: cờ classKit → 3 ô tự chọn từ kho chiêu; tắt → gói I/II/III như cũ. */
  private heroSkills(char: CharacterRecord) {
    const { content } = this.app;
    // Phòng Thử: kho chiêu mở như cấp cao nhất; chỉ số vẫn theo cấp của bé (TECH-100 7).
    const level = this.isPractice ? content.progression.maxLevel : char.level;
    return this.classKitOn() ? kitSkillsFor(content, char.classId, level, char.flags, kitWeaponOf(content, char, this.app.service.view(char.id)?.items ?? new Map())) : skillsFor(content, char.classId, level, char.flags);
  }

  private refreshStats() {
    const char = this.app.character;
    if (!char || !this.world) return;
    this.applyWeapon();
    const s = characterStats(this.app.content, { ...char, classKit: this.classKitOn(), setTier: SET_TIER_LIVE }, this.app.service.view(char.id)!.items);
    const h = this.world.hero;
    const hpRatio = h.hp / h.maxHp;
    Object.assign(h, { maxHp: s.hp, maxMana: s.mana, atk: s.atk, def: s.def, speed: s.speed });
    h.hp = Math.max(1, Math.round(s.hp * hpRatio));
    h.mana = Math.min(h.mana, s.mana);
    this.shareSeat();
  }

  /** K-745: chơi chung, đổi chỉ số / vũ khí giữa ván → gửi lại tóm tắt ghế (tin `hello` sẵn có). K-756: cả chủ phòng gửi, để chủ mới dựng đúng ghế đó. */
  private shareSeat() {
    const s = this.party?.session;
    const char = this.app.character;
    const hero = s?.room.members.find((m) => m.seat === s.room.me)?.hero;
    if (!s || !char || !hero) return;
    const sum = buildSummary(this.app.content, char, this.app.service.view(char.id)!.items);
    if (this.party?.client) this.world.hero.speed = sum.stats['speed']!; // bước đoán đi đúng bằng tốc host sẽ dùng
    s.setHero({ ...hero, lv: char.level }, sum);
  }

  /** AC-103G-63-3: vòng sáng + cột sáng trên nhân vật của bé này. */
  private levelLight() {
    const cam = this.cameras.main;
    const css = this.game.canvas.getBoundingClientRect().width || cam.width;
    (this.levelGlow ??= new LevelGlow(this)).start(cam.worldView.width / css, !!this.app.store.get().settings.reduceMotion);
  }

  private onLevelUp() {
    const char = this.app.character;
    if (!char) return;
    const s = characterStats(this.app.content, { ...char, classKit: this.classKitOn(), setTier: SET_TIER_LIVE }, this.app.service.view(char.id)!.items);
    const h = this.world.hero;
    Object.assign(h, { maxHp: s.hp, hp: s.hp, maxMana: s.mana, mana: s.mana, atk: s.atk, def: s.def, speed: s.speed });
    h.skills = this.heroSkills(char);
    if (this.classKitOn()) {
      const k = kitCombat(this.app.content, char.classId, char.level, talentEffectsOf(this.app.content, char.classId, char.flags, kitWeaponOf(this.app.content, char, this.app.service.view(char.id)?.items ?? new Map())));
      if (k) h.applyKit(k); // chí mạng tăng theo cấp
    }
    if (!this.app.store?.get().settings.reduceMotion) this.fx.burst(h.pos.x, h.pos.y, 0xffd23f, 24);
    this.sfx.levelUp();
    this.shareSeat();
  }
}
