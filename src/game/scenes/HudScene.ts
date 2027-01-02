// HUD trong trận (Phaser, camera không cuộn): máu/mana/EXP, cấp, vàng, chìa, mục tiêu, gợi ý tương tác,
// ô kỹ năng, nút cảm ứng, bản đồ nhỏ/lớn và bảng hiệu năng (F3).
// Bố cục theo khung logic động (D2: rộng 1280..1680) và hệ số HUD gọn (D3: ×1,4..1,6 khi màn thấp < 500px):
// HUD vẽ trong "không gian HUD" W×H = (rộng logic / K) × (720 / K), camera zoom ZOOM×K → chữ to lên mà không đổi code vẽ.
// Vùng an toàn (tai thỏ/Dynamic Island/lỗ camera/thanh home, `safeArea()`): đổi sang đơn vị HUD rồi dời mép các khung
// (L/R/T = mép trái/phải/trên, B = phần đáy bị che). Máy tính (vùng an toàn 0) giữ y nguyên 20/20/18/0.
import { GAUGE_H, gaugeHitTop, gaugeTop, STRIP_H, STRIP_TOP, stripHitTop } from '../view/hudStrip';
import { kidOf, type Kid } from '@/domain/character/look';
import { kitFormIds, kitNextLevel, kitWeaponOf } from '@/domain/character/classKit';
import { GEAR_LIGHTS } from '../view/gearLights';
import Phaser from 'phaser';
import { pendingRitual } from '@/domain/character/skills';
import { talentLaneDesc, talentLaneOf, talentPendingRitual, talentQuestsFor, talentTreeOf } from '@/domain/character/talents';
import { atkFrame, attackPopupInfo, kitIconFrame, HOVER_MS, hideSkillPopup, hideSkillPopupGrace, lockedPopupInfo, showSkillPopup, skillPopupInfo, type PopupInfo } from '@/app/skillPopupApi';
import type { App, AppEvents } from '@/app/App';
import { expToNext } from '@/domain/character/progression';
import { Tile } from '@/sim/grid';
import { mapSpecials, paintMapPixels } from '../view/minimapPixels';
import { npcMapIcons } from '../view/npcIcons';
import { mapFull, type MapLive } from '@/app/mapFullApi';
import { buildMapScreen } from '../mapScreen';
import { quickObjective, raceKindOf } from '@/domain/race';
import { pathRegions, playingStage } from '@/domain/story/journeyView';
import { goalIcons, villageObjective, villageObjectiveShort, villageBadge, teamLines, questChips, questSummary, quizIcons } from '../hudGoals';
import { questKeyText, regionKeyName } from '@/domain/regionKeys';
import { questBoard, QUEST_REGION_ICON, type QuestBoardStory } from '@/app/questBoardApi';
import { charPanel } from '@/app/charPanelApi';
import { characterPower, powerOfStats } from '@/domain/character/power';
import { SET_TIER_LIVE } from '@/domain/items/equipment';
import { clusterActive, controlMode, onTouchDetected, padActive } from '@/app/touch';
import { actLabel, hintText } from '@/domain/input/controlHint';
import { onSafeAreaChange, safeArea } from '@/app/safeArea';
import { getSlots, setSlot, SLOT_ITEMS } from '@/app/potionPick';
import { frameSource } from '../assets/AssetLoader';
import { domIcon } from '@/assets/iconFrames';
import { PAIR_PORTRAITS } from '@/assets/pairs';
import { BUFFS, BUFF_IDS, type BuffId } from '@/sim/buffs';
import { ELEMENT_ICON, reactPair } from '../view/elementMarks';
import { sayFirst } from '@/app/elementVoice';
import { BUFF_LABEL, buffTexKey, ensureBuffTextures } from '../view/buffIcons';
import { roleMarkOf } from '../view/roleMark';
import { propIcon } from '../view/propIcon';
import { HoldHud, type HoldHudState } from '../view/holdHud';
import { holdModeOf, isHoldLevel, isQuizLevel } from '@/domain/race';
import { holdOf } from '@/sim/mechanisms/hold';
import { gateStage, waveMarks } from '@/domain/holdGate';
import { HoldVoice, PlateQueue, nextFoes, nextSide } from '../view/holdHudModel';
import { sayHold } from '@/app/holdVoice';
import { holdDoor, holdLayoutOf, holdNumbers } from '@/sim/holdMap';
import { TouchControls, type Rect, type SlotView } from '../input/TouchControls';
import { HUD_SHORTCUTS } from '../input/actions';
import { COLORS, FONT, FONT_TITLE, LAYOUT_EVENT, RES, VIEW_H, ZOOM, layout } from '../config';
import { lookSeat } from '../view/seatLook';
import { CLASS_COLORS, CLASS_GLYPH, portraitFrame, portraitMark } from '../view/partyMarks';
import { bigParty, hud6Tiles, leftSeat, SEAT_COLORS } from '../view/seats';
import { clusterDots } from '../view/minimapDots6';
import { hud6Grid } from '../view/hud6Grid';
import { infoCard } from '@/app/infoCardApi';
import { doorNeedsKey, KEY_ICON, pickupChip, teamBag, type PickupChip } from '../party/teamBag';
import { KEY_SPRITE } from '../view/LevelView';
import type { MazeScene } from './MazeScene';
import { underUi } from '../view/underUi';
import { FLY, LootFly } from '../view/lootFly';
import { LootFlyView } from '../view/lootFlyView';
import { cardSpot } from '../view/bossCard';
import { BossCardView } from '../view/bossCardView';

/** Màn đua cố định (không tính "Nhanh" — đó là mê cung thật, vẫn cần mục tiêu tìm cổng). */
/** Nút DOM trong suốt phủ icon HUD (AC-E1-3-4/-17): nhận chạm, cạnh ≥ 44 CSS px. */
const HUD_HIT_CSS = 'position:fixed;pointer-events:auto;background:transparent;border:0;padding:0;margin:0;-webkit-tap-highlight-color:transparent';
const isRaceTrack = (levelId: string) => {
  const k = raceKindOf(levelId);
  return k === 'race' || k === 'trap' || k === 'cart';
};
/** Mục tiêu ngắn trong màn đua (icon trước). */
/** Mục tiêu riêng của màn đua (hook test `mapDump().objective` dùng chung). */
export function raceObjective(levelId: string): string | null {
  const k = raceKindOf(levelId);
  return k === 'cart' ? '🛤️ Né đá → 🏁' : k === 'trap' ? '⚡ Canh nhịp → 🏁' : k === 'race' ? '🏁 Về đích' : null;
}

interface HudData {
  app: App;
  maze: MazeScene;
}

const PROMPT: Record<string, string> = {
  chest: 'Nhấn E để mở rương',
  door: 'Nhấn E để mở cửa',
  exit: 'Nhấn E để rời mê cung',
  pdisk: 'Nhấn E · đổi pha Nhật/Nguyệt',
  bgap: 'Cầu gãy — tìm bộ phận cầu phát sáng ở nhánh khác',
  bgap_fix: 'Nhấn E · lắp bộ phận, sửa cầu',
  lmirror: 'Nhấn E · xoay gương 90° (dẫn tia tới bộ thu lục giác)',
  lmreset: 'Nhấn E · đặt lại gương về hướng đầu (cửa nắng đóng lại)',
  mlamp: 'Nhấn E · bật đèn xua sương',
  hlever: 'Nhấn E · gạt cần tắt búa piston',
  rlever: 'Nhấn E · gạt cần, phòng xoay quay 90°',
  rreset: 'Nhấn E · đặt lại phòng xoay',
  mcart: 'Nhấn E · đẩy xe mỏ (đứng sát xe = ngồi lên)',
  mswitch: 'Nhấn E · đổi bộ ghi (đèn cam = nhánh xe sẽ đi)',
  mreset: 'Nhấn E · đưa xe mỏ về đầu ray',
  crate: 'Nhấn E · đẩy hộp lên băng chuyền (hộp đè công tắc mở cửa)',
};

/** Nhãn ngắn trên nút E cảm ứng theo loại vật tương tác. */
const E_LABEL: Record<string, string> = { chest: 'Mở', door: 'Mở', exit: 'Ra', npc: 'Nói', hlever: 'Gạt', rlever: 'Gạt', mswitch: 'Gạt', mcart: 'Đẩy', crate: 'Đẩy', lmirror: 'Xoay', lmreset: 'Đặt lại', rotor: 'Xoay', bgap_fix: 'Lắp' };

const HINT_MSG = ['Đã tắt gợi ý.', 'Gợi ý 1: nhắc mục tiêu.', 'Gợi ý 2: đánh dấu nơi cần tới trên bản đồ nhỏ.', 'Gợi ý 3: mũi tên chỉ hướng đi.'];

export class HudScene extends Phaser.Scene {
  private app!: App;
  private maze!: MazeScene;
  private bars!: Phaser.GameObjects.Graphics;
  private hpText!: Phaser.GameObjects.Text;
  private levelText!: Phaser.GameObjects.Text;
  private powerText!: Phaser.GameObjects.Text;
  /** đọc bởi test hình học */ lvChip!: Phaser.GameObjects.Rectangle;
  /** đọc bởi test hình học */ powerChip!: Phaser.GameObjects.Rectangle;
  /** đọc bởi test hình học */ coinIcon!: Phaser.GameObjects.GameObject;
  private expText!: Phaser.GameObjects.Text;
  private modeText: Phaser.GameObjects.Text | null = null;
  private powerKey = '';
  private powerVal = -1;
  private powerTween?: Phaser.Tweens.Tween;
  private goldText!: Phaser.GameObjects.Text;
  private loot!: LootFly;
  private lootView!: LootFlyView;
  private bossCardView: BossCardView | null = null;
  /** Bề rộng tối đa của chữ ô vàng (tới icon chìa). */
  private goldMaxW = 0;
  private keyText!: Phaser.GameObjects.Text;
  /** Vị trí ô chìa (toạ độ HUD) — chip nhặt của đội bay về đây (PD-475). */
  private keyAt = { x: 0, y: 0 };
  private objective!: Phaser.GameObjects.Text;
  /** Hình chìa (atlas, cùng frame ô "× N") thay emoji 🔑 trong dòng mục tiêu chính (ART-SYNC-01). */
  private objKey!: Phaser.GameObjects.Image;
  private objBadge!: Phaser.GameObjects.Image;
  /** Câu mục tiêu đầy đủ (đọc to / aria-label / test), kể cả khi HUD chỉ hiện icon. */
  objFullText = '';
  private ariaGoal = '';
  private objHead!: Phaser.GameObjects.Text;
  /** DR-03 (K-251230-417): hàng 1 của khung mục tiêu = icon chế độ · icon mục tiêu · chip 👾cấp · vòng ngày/đêm; chữ đầy đủ (bật) ở hàng 2 = `objective`. */
  private goalRow!: Phaser.GameObjects.Text;
  private mobLv: Phaser.GameObjects.Text | null = null;
  /** Đơn vị khung mục tiêu: 1 px của mock Dom (khung 224 px) tính theo toạ độ HUD. */
  private os = 1;
  /** Vòng ngày / đêm: chỗ vẽ (toạ độ HUD) do bố cục đặt, nhãn đọc (mm:ss) cho lớp DOM `clock`. */
  private ringAt: { x: number; y: number; r: number } | null = null;
  private clockLabel = '';
  /** Lớp DOM trong suốt: vòng ngày/đêm (img + aria-label), vùng chạm 44 px đồng hồ cỗ máy, hộp giải thích 1 câu. */
  private hudDom: {
    clock: HTMLButtonElement;
    mob: HTMLButtonElement;
    gauge: HTMLButtonElement;
    cards: HTMLButtonElement[];
    tip: HTMLElement;
    root: HTMLElement;
    show(owner: HTMLElement, rect: Rect, text: string, col: string, iconSrc?: string): void;
    hitBtn(testid: string): HTMLButtonElement;
  } | null = null;
  private tipUntil = 0;
  private prompt!: Phaser.GameObjects.Text;
  private perfText!: Phaser.GameObjects.Text;
  private skillK!: Phaser.GameObjects.Container;
  private skillL!: Phaser.GameObjects.Container;
  private skillSp!: Phaser.GameObjects.Container;
  private skillJ!: Phaser.GameObjects.Container;
  private cdGfx!: Phaser.GameObjects.Graphics;
  private hurtVignette!: Phaser.GameObjects.Rectangle;
  private showPerf = false;
  private touchUi: TouchControls | null = null;
  private touchOn = false;
  private clockOn = false;
  /** AC-E1-3-9: số chìa lần trước (nhặt thêm → 🔑 phóng 1,3× trong 300 ms; giảm chuyển động → khung sáng 300 ms) và độ phóng hiện tại 0..1. */
  private prevKeys = -1;
  keyPulse = 0;
  /** Hàng icon vật bổ trợ (K-397): vòng rút dần (Graphics) + hình + lớp DOM trong suốt giữ aria-label / đo kích thước. */
  private buffGfx!: Phaser.GameObjects.Graphics;
  private buffImgs = new Map<BuffId, Phaser.GameObjects.Image>();
  private buffDom: HTMLElement | null = null;
  private roleDom: HTMLElement | null = null;
  private stealthDom: HTMLElement | null = null;
  private anchorCache: { key: string; c: { x: number; y: number } } | null = null;
  /** Gợi ý tìm đường: 0 tắt · 1 nhắc mục tiêu · 2 đánh dấu bản đồ · 3 mũi tên chỉ hướng (Input 18.3). Giữ qua các màn. */
  private hintLevel = 1;
  /** Khung mục tiêu mở hết (null = mặc định theo cỡ màn: màn nhỏ thu 1 dòng). Giữ qua các màn. */
  private objOpen: boolean | null = null;
  private objPanel!: Phaser.GameObjects.Rectangle;
  /** «Giữ Cổng»: khung cổng thay khung nhiệm vụ, kèm ▶ và đĩa báo (mẫu GIU-CONG-HUD-102). */
  private holdHud: HoldHud | null = null;
  private goCache: { key: string; x: number; y: number } | null = null;
  private plates = new PlateQueue();
  private holdVoice = new HoldVoice();
  private holdFaded = false;
  private holdFrameFaded = false;
  private helpCache: { key: string; left: number; right: number } | null = null;
  private hintText!: Phaser.GameObjects.Text;
  private hintGfx!: Phaser.GameObjects.Graphics;
  private mini?: {
    tex: Phaser.Textures.CanvasTexture;
    key: string;
    img: Phaser.GameObjects.Image;
    bg: Phaser.GameObjects.Rectangle;
    data: ImageData;
    scale: number;
    version: number;
    dot: Phaser.GameObjects.Arc;
    /** Thành Cổ (US-M4GEAR-08): lớp chớp vàng đoạn tường vừa đổi chỗ, nằm trên ảnh bản đồ, dưới chấm nhân vật. */
    flash?: Phaser.GameObjects.Graphics;
    /** Số ô đang có màu (= ô đã khám phá). */
    drawn: number;
    /** Icon NPC + icon góc: toạ độ ô, đặt theo img (cùng phép chiếu với chấm mình; img.y đổi sau khi bố cục HUD). */
    marks: { o: Phaser.GameObjects.Image | Phaser.GameObjects.Rectangle; dx: number; dy: number }[];
  };
  /** Bản đồ lớn (chạm bản đồ nhỏ / phím M) — mô phỏng dừng khi mở. */
  /** Màn bản đồ to (lớp DOM `ui/mapFull`) đang mở. */
  private bigMap = false;
  private clockIcon!: Phaser.GameObjects.Graphics;
  private bossBar?: { g: Phaser.GameObjects.Graphics; name: Phaser.GameObjects.Text; tip: Phaser.GameObjects.Text };
  /** US-VIS-05: huy hiệu 🏮 + giây còn lại khi đèn lồng đang sáng (cùng hàng đồng hồ ngày/đêm). */
  private lanternText!: Phaser.GameObjects.Text;
  /** Không gian HUD (đơn vị vẽ) — xem chú thích đầu file. */
  private W = 1280;
  private H = 720;
  private K = 1;
  private compact = false;
  /** Vùng an toàn trong đơn vị HUD (phần lấn vào canvas) và lề các khung tính từ mép canvas. */
  private ins = { t: 0, r: 0, b: 0, l: 0 };
  private L = 20;
  private R = 20;
  private T = 18;
  private B = 0;
  /** Tâm ngang vùng an toàn (HUD). */
  private cx = 640;
  /** Bề rộng khung trạng thái / khung mục tiêu (gọn hơn trên màn nhỏ). */
  private panelW = 360;
  private barW = 244;
  private objW = 380;
  /** Khung canvas trên màn (CSS px) — đổi HUD ↔ CSS cho vùng chạm và kiểm chồng lấn. */
  private canvasRect = { left: 0, top: 0, width: 1280, height: 720 };
  private potionAt = 0;
  /** Tay trái lúc dựng HUD (đổi → dựng lại vì bản đồ nhỏ đổi bên). */
  private builtLefty = false;
  private miniLeft = false;
  /** Chơi chung: thanh bạn đồng đội dưới khung trạng thái + biểu tượng mất sóng. */
  private team?: { g: Phaser.GameObjects.Graphics; glyph: Phaser.GameObjects.Text[]; flag: Phaser.GameObjects.Text[]; seats: number[] };
  /** Đội 4–6: chấm số trên bản đồ nhỏ (dựng lại cùng HUD). */
  private six?: { g: Phaser.GameObjects.Graphics; digit: Phaser.GameObjects.Text[]; zzz: Phaser.GameObjects.Text[] };
  /** HUD 6 bé (US-092-12): chỉ khi cờ `party6` bật VÀ còn ≥ 4 ghế giữ trong ván (AC-101-3-5); 6 ô chân dung 2×3 thay thanh bạn. Cờ tắt = không có gì ở đây (HUD y như 0.9.1). */
  private hud6 = false;
  private t6?: { g: Phaser.GameObjects.Graphics; pic: (Phaser.GameObjects.Image | null)[]; digit: Phaser.GameObjects.Text[]; flag: Phaser.GameObjects.Text[]; at?: { x: number; y: number }; tiles: { id: string; lan: number; cls: string; sex: 'm' | 'f'; r: Rect }[] };
  private netText?: Phaser.GameObjects.Image;
  private lanternImg?: Phaser.GameObjects.Image;
  // Đồng hồ cỗ máy (US-091-13): viên thuốc gắn mép dưới khung chân dung; không chạm được.
  private statusC?: Phaser.GameObjects.Container;
  private gaugeG?: Phaser.GameObjects.Graphics;
  private gaugeT?: Phaser.GameObjects.Text;
  private gaugeS?: Phaser.GameObjects.Text;
  private gaugeImg?: Phaser.GameObjects.Image;
  private gaugeSig = '';
  private gaugeBox: { x: number; y: number; w: number; h: number } | null = null;
  private gaugeLabel = '';
  private partyDots: Phaser.GameObjects.Arc[] = [];
  private partyPics: (Phaser.GameObjects.Image | null)[] = [];
  private teamPics: (Phaser.GameObjects.Image | null)[] = [];
  /** Chiều cao thanh bạn (đơn vị HUD); 0 khi chơi một mình → bố cục y hệt cũ. */
  private stripH = 0;

  constructor() {
    super('Hud');
  }

  init(data: HudData) {
    this.app = data.app;
    this.maze = data.maze;
  }

  private text(x: number, y: number, size: number, color = '#FFFFFF', title = false) {
    return this.add
      .text(x, y, '', {
        fontFamily: title ? FONT_TITLE : FONT,
        fontSize: `${size}px`,
        fontStyle: title ? '800' : '700',
        color,
        stroke: '#14122B',
        strokeThickness: 4,
      })
      .setResolution(RES * this.K);
  }

  private icon(x: number, y: number, frame: string, size = 28, atlas = 'icons_core') {
    const src = frameSource(this, atlas, frame);
    const img = src ? this.add.image(x, y, src.key, src.frame) : this.add.image(x, y, 'ph_dot');
    return img.setDisplaySize(size, size);
  }

  /** Icon chìa ở HUD = đúng hình chìa trên sàn của vùng đang chơi (frame `key` của tiles_<vùng>, không nhuộm màu, như LevelView); vùng không có thì icon chìa lá cũ. */
  private keyIcon(x: number, y: number, size: number) {
    const atlas = `tiles_${this.maze.world.level.regionId}`;
    if (!frameSource(this, atlas, KEY_SPRITE.frame)) return this.icon(x, y, 'key_leaf', size);
    return this.icon(x, y, KEY_SPRITE.frame, size, atlas).setName('hud-key');
  }

  /** HUD → CSS px (vùng chạm, test chồng lấn). */
  private toCss(x: number, y: number, w = 0, h = 0): Rect {
    const c = this.canvasRect;
    const sx = c.width / this.W;
    const sy = c.height / this.H;
    return { x: c.left + x * sx, y: c.top + y * sy, w: w * sx, h: h * sy };
  }

  /** CSS px → HUD. */
  private fromCss(r: Rect): Rect {
    const c = this.canvasRect;
    const sx = this.W / c.width;
    const sy = this.H / c.height;
    return { x: (r.x - c.left) * sx, y: (r.y - c.top) * sy, w: r.w * sx, h: r.h * sy };
  }

  private measureCanvas() {
    const r = this.game.canvas.getBoundingClientRect();
    if (r.width > 0) this.canvasRect = { left: r.left, top: r.top, width: r.width, height: r.height };
  }

  /** Vùng an toàn (CSS px, theo cửa sổ) → phần lấn vào canvas (đơn vị HUD). Canvas có viền đen thì viền "ăn" bớt. */
  private insetsNow() {
    const sa = safeArea();
    const c = this.canvasRect;
    const kx = this.W / c.width;
    const ky = this.H / c.height;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const q = (v: number) => Math.round(Math.max(0, v) * 4) / 4;
    return { t: q((sa.t - c.top) * ky), r: q((sa.r - (vw - c.left - c.width)) * kx), b: q((sa.b - (vh - c.top - c.height)) * ky), l: q((sa.l - c.left) * kx) };
  }

  private applyInsets() {
    const i = (this.ins = this.insetsNow());
    this.L = Math.max(20, i.l + 8);
    this.R = Math.max(20, i.r + 8);
    this.T = Math.max(18, i.t + 6);
    this.B = i.b;
    this.cx = (i.l + this.W - i.r) / 2;
  }

  /**
   * Màn hẹp (vd. Android 640×360 có lỗ camera + thanh điều hướng): khe giữa khung trạng thái và khung mục tiêu phải đủ cho
   * hàng nút trên (3 nút ≥ 52px CSS) → thu khung mục tiêu trước (tối thiểu 240), rồi thanh máu (khung trạng thái ≥ 250).
   */
  private fitPanels() {
    const k = this.W / this.canvasRect.width;
    const need = (3 * 52 + 2 * 8 + 2 * 8 + 6) * k;
    let short = this.panelW + this.objW + need - (this.W - this.L - this.R);
    if (short <= 0) return;
    const dObj = Math.min(short, this.objW - 240);
    this.objW -= dObj;
    short -= dObj;
    const dSt = Math.max(0, Math.min(short, this.panelW - 250));
    this.panelW -= dSt;
    this.barW -= dSt;
  }

  /** Vùng an toàn hiện tại (đơn vị HUD) — test. */
  get safeInsets() {
    return { ...this.ins };
  }

  create() {
    // Bố cục theo khung hiện tại (createGame cập nhật `layout` khi xoay/đổi cỡ → dựng lại scene này).
    this.K = layout.hudK;
    this.compact = this.K > 1.01;
    this.W = layout.w / this.K;
    this.H = VIEW_H / this.K;
    this.panelW = this.compact ? 300 : 360;
    this.barW = this.compact ? 186 : 244;
    this.objW = this.compact ? 310 : 380;
    this.swapCue = null;
    this.slotIcons = new Map();
    this.svgAsked.clear(); // loader của lần dựng trước đã huỷ: xin nạp lại icon .svg
    this.team = undefined;
    this.six = undefined;
    this.netText = undefined;
    this.partyDots = [];
    this.partyPics = [];
    this.teamPics = [];
    this.stripH = this.maze.party ? 34 : 0;
    const sess = this.maze.party?.session;
    this.hud6 = !!sess && sess.party6 && bigParty(this.maze.party!.info.party);
    this.t6 = undefined;
    this.bossBar = undefined;
    this.bossCardView = null; // dựng lại HUD: thẻ đang hiện thì bỏ, không phát lại
    this.bigMap = false;
    this.mini = undefined;
    this.measureCanvas();
    this.applyInsets();
    const { W, H, L, R, T, B, cx } = this;
    const touchNow = clusterActive(this.app.store.get().settings.touchControls);
    this.builtLefty = touchNow && !!this.app.store.get().settings.touchLefty;
    if (touchNow) this.fitPanels();
    this.createTouch();
    this.touchUi?.setParty(!!this.maze.party);

    const cam = this.cameras.main;
    cam.setZoom(ZOOM * this.K).centerOn(W / 2, H / 2);
    const onLayout = () => {
      if (this.sys.isActive()) this.scene.restart({ app: this.app, maze: this.maze });
    };
    // Đổi cỡ canvas / vùng an toàn (xoay 180°, vào-ra toàn màn hình, thanh điều hướng Android) → dời khung nếu lệch.
    const onInsets = () => {
      this.measureCanvas();
      const n = this.insetsNow();
      const o = this.ins;
      if (Math.abs(n.l - o.l) + Math.abs(n.r - o.r) + Math.abs(n.t - o.t) + Math.abs(n.b - o.b) > 1) onLayout();
    };
    const onScale = () => onInsets();
    const offSa = onSafeAreaChange(onInsets);
    this.game.events.on(LAYOUT_EVENT, onLayout);
    this.scale.on(Phaser.Scale.Events.RESIZE, onScale);
    this.buffDom?.remove();
    this.buffDom = null;
    this.roleDom?.remove();
    this.roleDom = null;
    this.stealthDom?.remove();
    this.stealthDom = null;
    this.buffImgs = new Map();
    this.buffGfx = this.add.graphics().setDepth(4);
    ensureBuffTextures(this);
    // Lớp DOM trong suốt (US-093-6 + DR-03 + AC-E1-3-17): mỗi icon HUD là một nút ≥ 44 px có aria-label; chạm → hộp giải thích 1 câu ≤ 60 ký tự, chạm ngoài / sau 4 s → đóng.
    // `clock` (vòng ngày/đêm), `mob-level` (chip 👾), `team-card` (thẻ đội), `machine-gauge` (đồng hồ cỗ máy), `machine-gauge-tip` (hộp giải thích).
    const domRoot = document.createElement('div');
    domRoot.dataset['testid'] = 'hud-dom';
    domRoot.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;pointer-events:none';
    const tipEl = document.createElement('div');
    tipEl.dataset['testid'] = 'machine-gauge-tip';
    tipEl.setAttribute('role', 'status');
    tipEl.hidden = true;
    const closeTip = () => {
      tipEl.hidden = true;
      tipEl.dataset['owner'] = '';
      this.tipUntil = 0;
    };
    const show = (owner: HTMLElement, rect: Rect, text: string, col: string, iconSrc?: string) => {
      if (!tipEl.hidden && tipEl.dataset['owner'] === owner.dataset['testid'] + (owner.dataset['i'] ?? '')) return closeTip();
      const txt = document.createElement('span');
      txt.textContent = text;
      const kids: HTMLElement[] = [];
      if (iconSrc) {
        const icon = document.createElement('img');
        icon.src = iconSrc;
        icon.alt = '';
        icon.style.cssText = 'width:24px;height:24px;flex:none';
        kids.push(icon);
      }
      tipEl.replaceChildren(...kids, txt);
      tipEl.style.cssText = `position:fixed;display:flex;align-items:center;gap:6px;box-sizing:border-box;max-width:260px;padding:6px 8px;background:#14122b;color:#f4f1e8;border:2px solid ${col};border-radius:10px;font:600 12px/1.25 var(--font);pointer-events:none;left:${Math.min(rect.x + rect.w + 8, innerWidth - 270)}px;top:${rect.y + rect.h / 2 - 20}px`;
      tipEl.dataset['owner'] = owner.dataset['testid'] + (owner.dataset['i'] ?? '');
      tipEl.hidden = false;
      this.tipUntil = this.time.now + 4000;
    };
    const hitBtn = (testid: string) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.tabIndex = -1; // không chen vào thứ tự Tab của màn chơi
      b.dataset['testid'] = testid;
      b.hidden = true;
      b.style.cssText = HUD_HIT_CSS;
      domRoot.append(b);
      return b;
    };
    const clockEl = hitBtn('clock');
    const mobEl = hitBtn('mob-level');
    const gaugeBtn = hitBtn('machine-gauge');
    domRoot.append(tipEl);
    // Lớp này đứng ngay TRƯỚC #ui (không z-index): mọi cửa sổ DOM (đổi đồ, thẻ bạn, balo…) luôn nằm trên, nút ẩn không nuốt chạm (K-260101-225).
    const ui = document.getElementById('ui');
    if (ui) ui.before(domRoot);
    else document.body.append(domRoot);
    this.hudDom = { clock: clockEl, mob: mobEl, gauge: gaugeBtn, cards: [], tip: tipEl, root: domRoot, show, hitBtn };
    this.tipUntil = 0;
    clockEl.addEventListener('click', () => this.ringAt && show(clockEl, this.toCss(this.ringAt.x - this.ringAt.r, this.ringAt.y - this.ringAt.r, this.ringAt.r * 2, this.ringAt.r * 2), this.clockLabel, '#8f96d8'));
    mobEl.addEventListener('click', () => this.mobLv && show(mobEl, this.toCss(this.mobLv.x - this.mobLv.width, this.mobLv.y - this.mobLv.height / 2, this.mobLv.width, this.mobLv.height), mobEl.getAttribute('aria-label') ?? '', '#ffd23f'));
    gaugeBtn.addEventListener('click', () => {
      const m = this.maze.gauge();
      const gi = this.gaugeInfo();
      if (!m || !gi) return closeTip();
      const ch = this.app.character;
      const desc = ch ? talentLaneDesc(this.app.content, ch.classId, m.laneId, ch.flags) : '';
      show(gaugeBtn, gi.rect, `${m.name} · ${desc}`, { kim: '#2de2ff', set: '#b266ff', tv: '#9bff3c' }[m.el], `${import.meta.env.BASE_URL}icons/talent/${m.laneId}_loi.svg`);
    });
    const tipAway = (e: PointerEvent) => {
      if (!tipEl.hidden && !(e.target instanceof HTMLElement && e.target.closest('[data-testid="hud-dom"]'))) closeTip();
    };
    addEventListener('pointerdown', tipAway, true);
    // Có bảng DOM che màn chơi (Hành trình, Balo, Cài đặt, Tạm dừng, hội thoại…): lớp nút HUD không được nằm trên nút ◀ / ✖ của bảng (K-251230-463).
    const syncCover = () => {
      const st = this.app.store.get();
      domRoot.style.visibility = st.screen === 'playing' && !st.dialogue && !st.tutorial ? '' : 'hidden';
    };
    syncCover();
    const offCover = this.app.store.subscribe(syncCover);
    const offMap = mapFull.bind(() => this.mapLive());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      offMap();
      offCover();
      removeEventListener('pointerdown', tipAway, true);
      domRoot.remove();
      this.hudDom = null;
      this.buffDom?.remove();
      this.buffDom = null;
      this.roleDom?.remove();
      this.roleDom = null;
      this.stealthDom?.remove();
      this.stealthDom = null;
      offSa();
      this.game.events.off(LAYOUT_EVENT, onLayout);
      this.scale.off(Phaser.Scale.Events.RESIZE, onScale);
      if (this.bigMap) this.maze.setMapPause?.(false);
      charPanel.close(); // bảng nhân vật mở mà HUD dựng lại / rời màn → đóng + tiếp tục ván
    });

    this.hurtVignette = this.add.rectangle(W / 2, H / 2, W, H, COLORS.danger, 0).setStrokeStyle(24, COLORS.danger, 0.0);

    // Khung trái trên: chân dung cấp + thanh.
    // Toạ độ gốc theo lề 20/18 như máy tính; cả khung dời theo vùng an toàn bằng một container.
    const pw = this.panelW;
    const statusBits: Phaser.GameObjects.GameObject[] = [];
    const st = <O extends Phaser.GameObjects.GameObject>(o: O) => (statusBits.push(o), o);
    // IN-32: chạm khung nhân vật → bảng nhân vật (cảm ứng: vùng chạm DOM lo, tránh bấm đôi).
    st(this.add.rectangle(20, 18, pw, 128, 0x14122b, 0.72).setOrigin(0).setStrokeStyle(2, COLORS.cyan, 0.6)).setInteractive({ useHandCursor: true }).on('pointerdown', () => !this.touchOn && this.openCharPanel());
    // 0.7.7: cột trái căn giữa x=66 (chân dung → nhãn Lv gối mép vòng → chip ⚡ riêng); cột phải căn lề x=118, hàng cuối (vàng · lá · chip ⚡) cùng trục y=122.
    st(this.add.circle(66, 60, 32, 0x1c2045).setStrokeStyle(4, 0x2f6bff));
    const me = this.app.character;
    const psrc = me ? this.portraitSrc(me.classId, me.gender, kidOf(me)) : null;
    if (psrc) st(this.add.image(66, 58, psrc.key, psrc.frame).setDisplaySize(54, 54));
    this.lvChip = st(this.add.rectangle(66, 92, 54, 18, 0x14122b, 0.95).setStrokeStyle(2, 0x2f6bff)).setInteractive({ useHandCursor: true }).on('pointerdown', () => !this.touchOn && this.app.openBag());
    this.levelText = st(this.text(66, 92, 13, '#FFFFFF', true).setOrigin(0.5));
    this.powerChip = st(this.add.rectangle(66, 122, 76, 20, 0x14122b, 0.95).setStrokeStyle(2, 0xffd23f, 0.8)).setInteractive({ useHandCursor: true }).on('pointerdown', () => !this.touchOn && this.app.openBag());
    const floor11 = (n: number) => Math.max(n, (11.2 * this.H) / this.canvasRect.height); // D3: chữ ≥ 11 CSS px sau khi tính tỉ lệ canvas
    this.powerText = st(this.text(66, 122, floor11(14), '#FFD23F').setOrigin(0.5));
    this.bars = st(this.add.graphics());
    this.hpText = st(this.text(118, 30, 15));
    this.expText = st(this.text(118 + this.barW / 2, 95, floor11(12), '#FFFFFF').setOrigin(0.5).setStroke('#14122B', 3));
    const keyX = 118 + Math.round(this.barW < 186 ? this.barW - 40 : this.barW * 0.59 + (this.barW <= 186 ? 22 : 0)); // thanh bị thu (màn hẹp): chìa sát mép phải, chừa chỗ cho số vàng
    this.coinIcon = st(this.icon(130, 122, 'coin', 24));
    this.goldText = st(this.text(148, 122, 19, '#FFD23F').setOrigin(0, 0.5));
    st(this.keyIcon(keyX, 122, 24));
    this.goldMaxW = keyX - 16 - 148;
    this.buildLoot();
    this.keyText = st(this.text(keyX + 18, 122, 19, '#9BFF3C').setOrigin(0, 0.5));
    this.keyAt = { x: L - 20 + keyX, y: T - 18 + 122 };
    this.gaugeG = st(this.add.graphics());
    this.gaugeT = st(this.text(0, 0, 15, '#FFFFFF', true).setVisible(false));
    this.gaugeS = st(this.text(0, 0, 12, '#FFD23F').setVisible(false));
    this.gaugeSig = '';
    this.gaugeBox = null;
    this.gaugeImg = undefined;
    this.statusC = this.add.container(L - 20, T - 18, statusBits);
    if (this.maze.party) this.buildTeamStrip();

    // Mục tiêu (phải trên) — DR-03: hàng 1 icon (chế độ · mục tiêu · 👾cấp · vòng ngày/đêm), hàng 2 chữ đầy đủ khi bật; bố cục đặt ở update().
    const ox = W - R - this.objW;
    const os = (this.os = this.objW / 224);
    this.prevKeys = -1;
    this.keyPulse = 0;
    this.objPanel = this.add.rectangle(W - R, T, this.objW, 74, 0x14122b, 0.72).setOrigin(1, 0).setStrokeStyle(2, COLORS.orange, 0.6);
    this.objPanel.setInteractive({ useHandCursor: true }).on('pointerdown', () => !this.touchOn && this.openQuestBoard()); // cảm ứng: vùng chạm DOM lo (tránh bấm đôi)
    this.holdHud?.destroy();
    this.holdHud = null;
    this.plates = new PlateQueue();
    this.holdVoice = new HoldVoice();
    this.holdFaded = false;
    this.holdFrameFaded = false;
    this.helpCache = null;
    if (isHoldLevel(this.maze.world.level.id)) this.buildHoldHud();
    this.objHead = this.text(0, 0, 12 * os, '#C9C6E0').setOrigin(1, 0.5);
    // IN-56: cấp của màn đang chơi (LevelDef.level — chính cấp sim dùng sinh quái); làng không có cấp. DR-03: chip 👾 + số, thay chữ "Quái Lv".
    this.mobLv = this.maze.world.level.id !== 'village' && !isQuizLevel(this.maze.world.level.id) ? this.text(0, 0, 14 * os, '#FFD23F', true).setOrigin(1, 0.5).setText(`👾${this.maze.world.level.level}`) : null;
    this.objective = this.text(ox, T, 20 * os).setWordWrapWidth(this.objW - 16 * os).setLineSpacing(4);
    this.goalRow = this.text(ox, T, 20 * os);
    this.objKey = this.keyIcon(ox, T, 24).setOrigin(0, 0.5).setVisible(false);
    this.objBadge = this.add.image(ox, T, '__DEFAULT').setVisible(false);
    // IN-34: tên màn cốt truyện + "Màn x/y" của vùng; IN-57: 🌀 tự do / 🏁 thử thách. DR-03: chỉ icon (cốt truyện: 📜 x/y), không chữ.
    const stage = playingStage(this.maze.world.content, this.maze.world.level.id);
    const lid = this.maze.world.level.id;
    const rk = raceKindOf(lid);
    const modeLabel = stage ? `📜${stage.no ? ` ${stage.no}/${stage.total}` : ''}` : lid === 'village' ? '' : isQuizLevel(lid) ? '🧩' : rk === 'quick' ? '⚡' : rk ? '🏁' : '🌀';
    this.modeText = null; // HUD dựng lại (đổi cỡ / làng sau ván tự do) → bỏ tham chiếu dấu chế độ cũ
    this.powerVal = -1;
    this.powerTween = undefined;
    this.powerKey = ''; // chữ chiến lực mới trống sau dựng lại → buộc đặt lại số (lỗi chip ⚡ trống)
    if (modeLabel) this.modeText = this.text(ox, T, 20 * os, stage ? '#FFD23F' : '#7FE8FF').setOrigin(0, 0.5).setText(modeLabel).setData('testid', stage ? 'hud-stage' : 'hud-mode');
    this.hintText = this.text(cx, H - B - 160, 17, '#FFD23F').setOrigin(0.5).setWordWrapWidth(Math.min(640, W * 0.5)).setAlign('center');
    this.hintGfx = this.add.graphics();
    const kb = this.input.keyboard!;
    const shortcut = (id: (typeof HUD_SHORTCUTS)[number]['id']) => HUD_SHORTCUTS.find((s) => s.id === id)!.key;
    kb.on(`keydown-${shortcut('hint')}`, () => this.cycleHint());
    kb.on(`keydown-${shortcut('map')}`, () => this.toggleMap());
    kb.on(`keydown-${shortcut('help')}`, () => this.maze.useHelp());

    // Đồng hồ ngày/đêm + bản đồ nhỏ (dưới khung mục tiêu; màn nhỏ: bản đồ sang trái, dưới khung trạng thái).
    this.clockIcon = this.add.graphics();
    this.lanternText = this.text(0, T + 84, 15, '#FFD27F');
    this.lanternImg = this.icon(0, T + 84, 'lantern', 16, 'icons_ui').setVisible(false);
    this.buildMinimap();
    if (this.maze.world.boss) {
      this.bossBar = {
        g: this.add.graphics().setVisible(false),
        name: this.text(cx, T + 12, 18, '#FFFFFF', true).setOrigin(0.5).setVisible(false),
        tip: this.text(cx, T + 68, 16, '#9BFF3C', true).setOrigin(0.5).setVisible(false).setAlign('center'),
      };
    }

    this.prompt = this.text(cx, H - B - 120, 22, '#FFFFFF').setOrigin(0.5).setVisible(false).setAlign('center');

    // Ô kỹ năng: J (đánh thường), K (mở ở cấp 3).
    this.skillJ = this.skillSlot(W - R - 150, H - B - 70, 'J', 'Chém', true);
    this.skillK = this.skillSlot(W - R - 60, H - B - 70, 'K', 'Cấp 3', false);
    this.skillL = this.skillSlot(W - R - 150, H - B - 150, 'L', 'Cấp 40', false);
    this.skillSp = this.skillSlot(W - R - 60, H - B - 150, '␣', 'Cấp 50', false);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => hideSkillPopup());
    this.cdGfx = this.add.graphics();

    this.perfText = this.add
      .text(L - 8, H - B - 12, '', { fontFamily: 'monospace', fontSize: '13px', color: '#9BFF3C', backgroundColor: '#000000AA' })
      .setOrigin(0, 1)
      .setResolution(RES * this.K)
      .setVisible(false);
    kb.on(`keydown-${shortcut('perf')}`, () => {
      this.showPerf = !this.showPerf;
      this.perfText.setVisible(this.showPerf);
    });

    const onTeamPickup = (ev: { type: string; seat?: number; step?: string }) => this.onTeamPickup(pickupChip(ev, this.maze.party?.info.profiles, this.maze.world.heroes.length));
    this.maze.events.on('teamPickupEv', onTeamPickup);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.maze.events.off('teamPickupEv', onTeamPickup));
    this.maze.events.on('heroHurt', this.onHurt, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.maze.events.off('heroHurt', this.onHurt, this));
    const onSwap = (mode: 'day' | 'night') => this.onShellSwap(mode);
    this.maze.events.on('shellSwapCue', onSwap);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.maze.events.off('shellSwapCue', onSwap));
    this.setupTouch();
  }

  /** Thanh bạn đồng đội (dưới khung trạng thái): mỗi bạn một ô — biểu tượng nghề (viền màu chỗ) + thanh máu + 💤/📡. */
  private buildTeamStrip() {
    const seats = this.hud6 ? [] : this.stripSeats();
    this.team = { g: this.add.graphics(), glyph: [], flag: [], seats };
    if (this.hud6) this.buildTeam6();
    for (const _ of seats) {
      this.team.glyph.push(this.add.text(0, 0, '', { fontSize: '17px' }).setOrigin(0.5).setResolution(RES * this.K));
      this.teamPics.push(null);
      this.team.flag.push(this.add.text(0, 0, '', { fontSize: '17px' }).setOrigin(0.5).setResolution(RES * this.K));
    }
    this.netText = this.icon(this.cx, this.H * 0.3, 'net', 44, 'icons_ui').setVisible(false).setDepth(50); // ICON-01 #18
  }

  /** Bạn có ô trong thanh đội 3. Ván từng đông (> 3 anh hùng) đã về ≤ 3 ghế giữ: bỏ bé đã rời hẳn (AC-101-3-5). */
  private stripSeats(): number[] {
    const w = this.maze.world;
    const ls = this.maze.party!.info.party;
    return w.heroes.filter((h) => h !== w.hero && (w.heroes.length <= 3 || !leftSeat(ls, h.seat))).map((h) => h.seat);
  }

  /** HUD 6 bé: 6 ô cố định (ô trống không vẽ); chạm nhanh vào chân dung bạn → thẻ bạn (AC-092-12-5), cùng kiểu chạm của MazeScene. */
  private buildTeam6() {
    const t = (this.t6 = { g: this.add.graphics(), pic: [], digit: [], flag: [], tiles: [] } as NonNullable<HudScene['t6']>);
    for (let i = 0; i < 6; i++) {
      t.pic.push(null);
      t.digit.push(this.add.text(0, 0, '', { fontFamily: FONT_TITLE, fontSize: '15px', fontStyle: '800', color: '#14122B' }).setOrigin(0.5, 0.53).setResolution(RES * this.K).setDepth(5));
      t.flag.push(this.add.text(0, 0, '', { fontSize: '22px' }).setOrigin(0.5).setResolution(RES * this.K));
    }
    let d: { id: number; x: number; y: number; t: number } | null = null;
    const ok = (e: PointerEvent) => !e.button && (e.target === this.game.canvas || (e.target instanceof Element && e.target.classList.contains('tj-zone')));
    const down = (e: PointerEvent) => void (d = ok(e) ? { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp } : null);
    const up = (e: PointerEvent) => {
      const q = d;
      if (!q || e.pointerId !== q.id) return;
      d = null;
      if (Math.hypot(e.clientX - q.x, e.clientY - q.y) > 10 || e.timeStamp - q.t > 300) return;
      const k = t.tiles.find((k) => k.id !== 'team6-me' && ((r) => e.clientX >= r.x && e.clientX <= r.x + r.w && e.clientY >= r.y && e.clientY <= r.y + r.h)(this.toCss(k.r.x, k.r.y, k.r.w, k.r.h)));
      if (k) infoCard.open({ lan: k.lan, cls: k.cls, g: k.sex });
    };
    addEventListener('pointerdown', down, true);
    addEventListener('pointerup', up, true);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      removeEventListener('pointerdown', down, true);
      removeEventListener('pointerup', up, true);
    });
  }

  /** Vẽ HUD 6 bé mỗi khung: ô đầu = mình, rồi các bạn theo số ghế; bé đã rời hẳn không có ô (các ô sau dồn lên, số giữ nguyên); bé chờ chỉ có ⏳, không số (PD-541). */
  private drawTeam6() {
    const t = this.t6!;
    const w = this.maze.world;
    const party = this.maze.party!;
    const room = party.session.room;
    const u = this.W / this.canvasRect.width;
    if (!t.at) {
      // Gốc lưới: bên phải bản đồ nhỏ và vùng cần ảo (màn hẹp); màn rộng: dưới khung trạng thái.
      // Tay trái: cần ảo bên phải → lưới đứng ngay bên trái vòng cần (không đè nút Chém, nút chiêu).
      const m = this.mini?.bg;
      const hint = this.touchOn ? this.touchUi?.buttonRects().find((b) => b.id === 'tj-hint') : undefined;
      const hr = hint ? this.fromCss(hint.r) : null;
      const x = this.builtLefty && hr ? hr.x - (6 + 103) * u : this.miniLeft && m ? Math.max(m.x + m.width, hr ? hr.x + hr.w : 0) + 6 * u : this.L;
      t.at = { x, y: this.T + 128 + 18 + this.stripH }; // cùng hàng với bản đồ nhỏ (bản đồ nhỏ dời xuống theo stripH khi vẽ)
    }
    const cells = hud6Grid(u, t.at.x, t.at.y);
    const list = hud6Tiles(party.info.party, room.me, room.members, (s) => this.seatLookOf(s));
    const calm = !!this.app.store.get().settings.reduceMotion;
    const g = t.g.clear();
    t.tiles = [];
    for (let i = 0; i < 6; i++) {
      const tile = list[i];
      t.digit[i]!.setVisible(false);
      t.flag[i]!.setText('');
      t.pic[i]?.setVisible(false);
      if (!tile) continue;
      const { lan, seat } = tile;
      const c = cells[i]!;
      const o = seat === null ? undefined : w.heroes[seat];
      const prof = (o ? party.info.profiles[seat!] : room.members.find((m) => m.seat === lan)?.hero) ?? null;
      const wait = !o;
      const away = !!o?.removed;
      const down = o?.state === 'down' && !away;
      const me = i === 0;
      const dim = wait || away;
      t.tiles.push({ id: me ? 'team6-me' : wait ? `team6-wait-${lan}` : `team6-${lan}`, lan, cls: prof?.cls ?? 'guardian', sex: prof?.g === 'f' ? 'f' : 'm', r: c });
      const col = wait ? 0x9aa0c4 : SEAT_COLORS[this.seatLookOf(seat!)]!;
      g.fillStyle(0x14122b, 0.8).fillRoundedRect(c.x, c.y, c.w, c.h, 8 * u);
      g.lineStyle((me ? 3 : 2.5) * u, col, dim ? 0.45 : 1);
      if (dim) {
        for (let k = 0; k < 6; k++) {
          const a = ((k + 0.2) * c.w) / 6;
          const b = ((k + 0.8) * c.w) / 6;
          g.lineBetween(c.x + a, c.y, c.x + b, c.y).lineBetween(c.x + a, c.y + c.h, c.x + b, c.y + c.h).lineBetween(c.x, c.y + a, c.x, c.y + b).lineBetween(c.x + c.w, c.y + a, c.x + c.w, c.y + b);
        }
      } else g.strokeRoundedRect(c.x, c.y, c.w, c.h, 8 * u);
      const src = prof ? this.portraitSrc(prof.cls, prof.g, prof.lk) : null;
      const pic = (t.pic[i] = this.seatPortrait(t.pic[i], src, c.w - 12 * u));
      pic?.setVisible(true).setPosition(c.x + c.w / 2 + 4 * u, c.y + c.w / 2 - 2 * u).setAlpha(dim ? 0.35 : down ? 0.45 : 1);
      const mid = { x: c.x + c.w / 2 + 5 * u, y: c.y + c.h / 2 - 2 * u };
      if (down) g.fillStyle(0xf4f1e8, 1).fillCircle(mid.x, mid.y, (me ? 15 : 12.5) * u);
      t.flag[i]!.setText(wait ? '⏳' : away ? '📡' : down ? '💤' : '').setPosition(mid.x, mid.y).setFontSize((down ? (me ? 20 : 17) : me ? 24 : 20) * u).setDepth(3);
      if (seat !== null) {
        const r = me ? 9.5 : 8.5;
        const bx = c.x + (r + 1) * u;
        const by = c.y + (r + 1) * u;
        g.fillStyle(0x14122b, 1).fillCircle(bx, by, (r + 1.5) * u);
        g.fillStyle(col, 1).fillCircle(bx, by, r * u);
        t.digit[i]!.setText(String(this.seatLookOf(seat) + 1)).setFontSize((me ? 16 : 15) * u).setPosition(bx, by).setVisible(true);
      }
      if (!o) continue;
      const frac = Math.max(0, Math.min(1, o.hp / (o.maxHp || 1)));
      const bx = c.x + 4 * u;
      const by = c.y + c.h - 8 * u;
      const bw = c.w - 8 * u;
      g.fillStyle(0x000000, 0.7).fillRoundedRect(bx, by, bw, 5 * u, 2 * u);
      if (down) {
        const left = Math.max(0, Math.min(1, (o.downedUntil - w.time) / Math.max(1, w.scale?.downedMs ?? 12000)));
        if (left > 0) g.fillStyle(0xff9a3d, calm ? 1 : 0.55 + 0.45 * Math.abs(Math.sin(this.time.now / 250))).fillRoundedRect(bx, by, Math.max(2 * u, bw * left), 5 * u, 2 * u);
      } else if (!away) g.fillStyle(frac > 0.5 ? 0x3fe07f : frac > 0.25 ? COLORS.gold : COLORS.danger).fillRoundedRect(bx, by, Math.max(2 * u, bw * frac), 5 * u, 2 * u);
      if (!down && !away && o.skills.SPACE && (o.cooldownUntil.SPACE ?? 0) <= w.time) g.fillStyle(COLORS.gold, 1).fillCircle(c.x + c.w - 7 * u, c.y + 7 * u, 3.5 * u).lineStyle(1.5 * u, 0xffffff, 1).strokeCircle(c.x + c.w - 7 * u, c.y + 7 * u, 3.5 * u);
    }
  }

  /** Khoảng trống giữa hai khối HUD ở giữa màn (CSS px tính từ mép trái canvas): thẻ tên đội 4–6 dời vào đây. */
  tagZone(): { l: number; r: number } | null {
    const c = this.canvasRect;
    const mid = c.left + c.width / 2;
    let l = c.left;
    let r = c.left + c.width;
    for (const { id, r: q } of this.panelRects()) {
      if (id === 'bossbar' || id === 'prompt' || id === 'lantern' || q.y > c.top + c.height * 0.7 || q.y + q.h < c.top + c.height * 0.35) continue;
      if (q.x + q.w / 2 < mid) l = Math.max(l, q.x + q.w + 4);
      else r = Math.min(r, q.x - 5);
    }
    return r - l > 80 ? { l: l - c.left, r: r - c.left } : null;
  }

  /** Thanh trùm cho thẻ tên đội 4–6: đang hiện dòng mách chưa, mép dưới (CSS px từ mép trên canvas, 0 = không có thanh). */
  bossCover(): { tip: boolean; top: number } {
    const bar = this.bossBar;
    if (!bar?.g.visible) return { tip: false, top: 0 };
    // Đáy = thanh máu hoặc dòng tên trùm nằm dưới nó (màn hẹp), lấy cái thấp hơn.
    const b = this.bossBarBox;
    const q = this.toCss(0, Math.max(b.y + 20, bar.name.y + bar.name.height / 2));
    return { tip: bar.tip.visible, top: q.y - this.canvasRect.top };
  }

  /** Hiệu ứng nhặt cả đội (AC-PARTY-21-3): chip "icon nghề của bé nhặt + icon vật" bay về ô HUD; giảm chuyển động thì đứng yên. Không chữ. */
  private onTeamPickup(chip: PickupChip | null) {
    if (!chip) return;
    const { x, y } = this.keyAt;
    const col = SEAT_COLORS[this.seatLookOf(chip.seat)]!;
    const bg = this.add.circle(0, 0, 20, 0x14122b, 0.9).setStrokeStyle(3, col);
    const face = portraitMark(chip.cls) ? this.portraitSrc(chip.cls!, this.maze.party?.info.profiles[chip.seat]?.g ?? 'm', this.maze.party?.info.profiles[chip.seat]?.lk) : null; // S97-16 / GT-8: Dược Sĩ, Người Gọi Thú dùng chân dung, không emoji tạm (DQ-651-4)
    const glyph = face ? this.add.image(-9, 0, face.key, face.frame).setDisplaySize(24, 24) : this.add.text(-9, 0, CLASS_GLYPH[chip.cls ?? ''] ?? '🙂', { fontSize: '18px' }).setOrigin(0.5).setResolution(RES * this.K);
    const ico = chip.icon === KEY_ICON ? this.keyIcon(11, 0, 20) : this.icon(11, 0, chip.icon, 20);
    const c = this.add.container(x, y + 44, [bg, glyph, ico]).setDepth(60);
    c.setData('teamChip', true);
    if (this.app.store.get().settings.reduceMotion) {
      this.time.delayedCall(1200, () => c.destroy());
      return;
    }
    this.tweens.add({ targets: c, y, duration: 650, ease: 'Cubic.easeOut', onComplete: () => this.time.delayedCall(450, () => c.destroy()) });
  }

  /** #63: nghe thưởng / lên cấp của bé này; mỗi lần vào màn một bộ mới, rời màn là xoá hết. */
  private buildLoot() {
    const calm = () => !!this.app.store.get().settings.reduceMotion;
    this.loot = new LootFly(() => {
      if (calm()) return;
      if (this.touchOn && this.touchUi?.bagRect()) this.touchUi.bumpBag();
      else this.tweens.add({ targets: this.lvChip, scale: 1.08, duration: FLY.bumpMs / 2 - 10, yoyo: true });
    });
    this.lootView = new LootFlyView(this, RES * this.K);
    const offLoot = this.app.bus.on('loot', (e) => this.onLoot(e));
    const offLevel = this.app.bus.on('levelUp', (e) => this.loot.level(e.level));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      offLoot();
      offLevel();
    });
  }

  /** HUD đơn vị cho 1 px CSS. */
  private get cssUnit(): number {
    return this.W / this.canvasRect.width;
  }

  /** Giữa cạnh dưới nút Balo (toạ độ HUD); null = không có nút Balo cảm ứng. */
  private bagSpot(): { x: number; y: number } | null {
    const r = this.touchOn ? this.touchUi?.bagRect() : null;
    if (!r) return null;
    const q = this.fromCss(r);
    return { x: q.x + q.w / 2, y: q.y + q.h };
  }

  private onLoot(e: AppEvents['loot']) {
    const cam = this.maze.cameras.main;
    const at = e.at ?? this.maze.world.hero.pos;
    const sx = (at.x - cam.worldView.x) * (this.W / cam.worldView.width);
    const sy = (at.y - cam.worldView.y) * (this.H / cam.worldView.height);
    const o = this.statusC!;
    const coin = this.coinIcon as Phaser.GameObjects.Image;
    const chip = { x: o.x + this.lvChip.x, y: o.y + this.lvChip.y };
    const bag = this.bagSpot();
    this.loot.add(
      { x: sx, y: sy, gold: e.gold, items: e.items },
      { k: this.cssUnit, gold: { x: o.x + coin.x, y: o.y + coin.y }, bag: bag ?? chip, ...(bag ? {} : { chip }), frameRight: o.x + 20 + this.panelW, reduce: !!this.app.store.get().settings.reduceMotion },
    );
  }

  private updateLoot(gold: number) {
    if (!this.maze.frozen) this.loot.step(this.game.loop.delta);
    const calm = !!this.app.store.get().settings.reduceMotion;
    const pop = this.loot.goldLabel();
    this.goldText.setText(pop ?? gold.toLocaleString('vi-VN'));
    const fit = Math.min(1, this.goldMaxW / Math.max(1, this.goldText.width));
    this.goldText.setScale(fit * this.loot.goldScale(calm));
    const k = this.cssUnit;
    this.lootView.draw(this.loot, k);
    const look = this.loot.levelLook(calm);
    if (!look) return this.lootView.drawLevel(0, null, 0, 0, 0, k);
    const wide = this.canvasRect.width >= 900 ? 1.1 : 1;
    const boss = this.bossCover().top; // 0 = không có thanh trùm
    const bag = this.bagSpot();
    const y = boss ? (boss + 22) * k : (bag?.y ?? this.T + 40 * k) + 36 * k;
    this.lootView.drawLevel(this.loot.levelN, look, bag?.x ?? this.cx, y, (boss ? 40 : 60) * wide, k);
  }

  /** Chơi chung mỗi khung hình: ô bạn đồng đội, trạng thái nút Giúp, 📡 khi ảnh của host chậm. */
  private updateParty() {
    const w = this.maze.world;
    const t = this.team;
    const me = w.hero;
    const sess = this.maze.party!.session;
    const ls = this.maze.party!.info.party;
    // Ghế còn giữ qua / xuống mốc 3 (hoặc ván từng đông: bạn trong thanh đội đổi) → dựng lại HUD.
    const stale = this.hud6 !== (sess.party6 && bigParty(ls)) || (!this.hud6 && !!t && w.heroes.length > 3 && t.seats.join() !== this.stripSeats().join());
    if (stale) return void this.scene.restart({ app: this.app, maze: this.maze });
    if (this.t6) this.drawTeam6();
    if (t) {
      const g = t.g.clear();
      const n = t.seats.length;
      const gap = 6;
      const cw = Math.min(150, (this.panelW - gap * (n - 1)) / n);
      const y0 = this.T + 128 + 6;
      t.seats.forEach((seat, i) => {
        const o = w.heroes[seat]!;
        const x = this.L + i * (cw + gap);
        const col = CLASS_COLORS[this.maze.party!.info.profiles[seat]?.cls ?? ''] ?? SEAT_COLORS[this.seatLookOf(seat)]!;
        g.fillStyle(0x14122b, 0.72).fillRoundedRect(x, y0, cw, 28, 8);
        g.lineStyle(2, col, o.removed ? 0.3 : 0.9).strokeRoundedRect(x, y0, cw, 28, 8);
        const frac = Math.max(0, Math.min(1, o.hp / (o.maxHp || 1)));
        const bx = x + 34;
        const bw = cw - 42;
        g.fillStyle(0x000000, 0.55).fillRoundedRect(bx, y0 + 10, bw, 9, 3);
        if (o.state !== 'down') g.fillStyle(frac > 0.5 ? 0x3fe07f : frac > 0.25 ? COLORS.gold : COLORS.danger).fillRoundedRect(bx, y0 + 10, Math.max(2, bw * frac), 9, 3);
        const prof = this.maze.party!.info.profiles[seat];
        // IN-05: chân dung nghề (không còn 🛡/🔮); chưa có atlas thì giữ glyph cũ.
        const src = prof ? this.portraitSrc(prof.cls, prof.g, prof.lk) : null;
        const pic = (this.teamPics[i] = this.seatPortrait(this.teamPics[i], src, 24));
        if (pic) {
          pic.setPosition(x + 17, y0 + 14).setAlpha(o.removed ? 0.4 : 1);
          t.glyph[i]!.setText('');
        } else t.glyph[i]!.setText(CLASS_GLYPH[prof?.cls ?? ''] ?? '🙂').setPosition(x + 17, y0 + 15).setAlpha(o.removed ? 0.4 : 1);
        t.flag[i]!.setText(o.removed ? '📡' : o.state === 'down' ? '💤' : '').setPosition(bx + bw * 0.5, y0 + 14);
      });
    }
    const net = this.maze.netState();
    // Chờ chủ phòng (ẩn trang / iOS đóng băng): ⏸👑 thay cho 📡 — icon, không chữ.
    const netGlyph = net === 'wait' ? 'crown' : 'net';
    if (this.netText && this.netText.getData('glyph') !== netGlyph) {
      const src = frameSource(this, 'icons_ui', netGlyph);
      if (src) this.netText.setTexture(src.key, src.frame);
      this.netText.setData('glyph', netGlyph);
    }
    this.netText?.setVisible(net !== 'ok');
    this.netText?.setData('net', net);
    if (this.holdHud) this.touchUi?.setParty(!this.maze.holdAlone());
    // Nút Giúp: sáng khi có bạn trong tầm thiếu máu + còn bình + hết hồi chiêu; xám kèm biểu tượng lý do.
    if (this.touchOn) {
      let glyph = '🤝';
      let ready = true;
      const cdLeft = Math.max(0, me.helpCdUntil - w.time);
      if (me.state === 'down') (glyph = '💤', (ready = false));
      else if (this.maze.potionCount() <= 0) (glyph = '🧪', (ready = false));
      else if (cdLeft > 0) (glyph = '⏳', (ready = false));
      else {
        const r = w.helpTargetFor(me);
        if ('reason' in r) {
          ready = false;
          glyph = r.reason === 'full_hp' ? '✅' : '🔍';
        }
      }
      this.touchUi?.setHelp(ready, glyph, cdLeft / Math.max(1, w.scale?.helpCooldownMs ?? 8000));
    }
  }

  private buildHoldHud() {
    const w = this.maze.world;
    const ids = w.content.hold.enemyByRegion[w.level.regionId] ?? [];
    const atlases = ['props_hold', 'icons_ui', ...ids.map((id) => w.content.enemies.get(id)!.atlas ?? '')];
    const hud = (this.holdHud = new HoldHud(atlases, () => this.maze.holdGo()));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => hud.destroy());
    this.objPanel.setVisible(false).disableInteractive();
  }

  /** Mỗi khung: số của cơ chế `hold` → khung cổng, ▶, đĩa báo. Khung nhiệm vụ chỉ còn giữ chỗ (bản đồ nhỏ, hàng buff đứng dưới). */
  private updateHold(w: MazeScene['world']) {
    const rect = this.canvasRect;
    const u = this.W / rect.width;
    const k = window.innerHeight >= 400 ? 1.15 : 1;
    this.objPanel.setSize(224 * k * u, 60 * k * u);
    for (const o of [this.objective, this.goalRow, this.objHead, this.objKey, this.objBadge, this.clockIcon]) o?.setVisible(false);
    this.ringAt = null;
    this.clockOn = false;
    const snap = holdOf(w);
    const mode = holdModeOf(w.level.id);
    const numbers = holdNumbers(w.content, mode);
    const ready = this.maze.holdReady;
    const corner = this.toCss(this.W - this.R, this.T);
    const reduce = !!this.app.store.get().settings.reduceMotion;
    const playing = this.app.store.get().screen === 'playing' && !this.mapOpen && !this.maze.holdOver;
    const plate = this.plates.update(snap, this.time.now);
    const anchor = this.markAnchor();
    const spot = playing ? this.holdGoSpot() : null; // ▶ đang ẩn vẫn tính chỗ, để thông báo không nhảy
    const melee = numbers.enemyByRegion[w.level.regionId]?.[0] ?? '';
    const next = mode === 'lamp' && ready && playing ? nextSide(w.content, w.level.regionId, snap) : null;
    const state: HoldHudState = {
      mode,
      side: next ? { side: next.side, atlas: w.content.enemies.get(next.enemy)!.atlas ?? '', boss: !!next.boss, ...this.holdSideSpot(next.side, k) } : null,
      faded: this.holdFrameFaded,
      right: corner.x,
      top: corner.y,
      k,
      hidden: this.maze.holdOver,
      reduce,
      now: this.time.now,
      gate: ready
        ? {
            hp: snap.hp,
            max: numbers.gate.hp,
            stage: gateStage(snap.hp),
            marks: waveMarks(snap, numbers.groupsPerWave.length),
            foes: nextFoes(w.content, w.level.regionId, snap, mode).map((f) => ({ atlas: w.content.enemies.get(f.enemy)!.atlas ?? '', boss: !!f.boss, rush: !!f.rush })),
            prep: snap.ph === 'prep',
          }
        : null,
      go: ready && playing && snap.ph === 'prep' ? spot : null,
      toast: !playing ? null : this.touchOn ? { x: spot!.x + spot!.size / 2, bottom: window.innerHeight - spot!.y + 8 } : 'top',
      plate: plate && playing ? { kind: plate, x: anchor.x - 23, y: anchor.y, foe: plate === 'boss' ? (w.content.enemies.get(melee)?.atlas ?? null) : null, stage: gateStage(snap.hp) } : null,
    };
    this.holdHud!.update(state);
    const line = ready && this.app.store.get().screen === 'playing' ? this.holdVoice.update(snap) : null;
    if (line) sayHold(this.app.store.get().settings, line, mode);
    this.fadeForBoss(w, snap);
  }

  /**
   * Boss ở cửa (góc trái trên map) hay nằm dưới cột HUD trái: phần nào đang che nó thì mờ đi, hết che thì rõ lại.
   * Chỉ đổi độ mờ, không dời khung, không đổi camera.
   */
  private fadeForBoss(w: MazeScene['world'], snap: ReturnType<typeof holdOf>) {
    let box: { x: number; y: number; w: number; h: number } | null = null;
    if (snap.ph === 'boss') {
      const boss = w.enemies.find((e) => e.elite && e.alive);
      if (boss) box = { x: boss.pos.x - 48, y: boss.pos.y - 110, w: 96, h: 130 };
    } else if (snap.ph === 'prep' && nextFoes(w.content, w.level.regionId, snap, holdModeOf(w.level.id))[0]?.boss) {
      const { doors } = holdLayoutOf(w.level.id);
      const door = holdDoor(holdNumbers(w.content, holdModeOf(w.level.id)), snap.size, snap.wave, 0, doors.length);
      const c = doors[door]![0]!; // chỗ trùm đứng chờ (ô đầu cửa), kèm vương miện
      box = { x: door ? (c.tx + 1) * 64 - 80 : c.tx * 64, y: (c.ty - 1) * 64, w: 80, h: 128 };
    }
    const rects = box || this.holdFaded ? this.panelRects() : [];
    const under = (ids: RegExp) => {
      if (!box) return false;
      const cam = this.maze.cameras.main;
      const s = (cam.zoom * this.canvasRect.width) / this.scale.width;
      const x = this.canvasRect.left + (box.x - cam.worldView.x) * s;
      const y = this.canvasRect.top + (box.y - cam.worldView.y) * s;
      return rects.some((p) => ids.test(p.id) && p.r.x < x + box!.w * s && x < p.r.x + p.r.w && p.r.y < y + box!.h * s && y < p.r.y + p.r.h);
    };
    const status = under(/^(status|team-strip)$/);
    const map = under(/^minimap$/);
    // «Giữ Đèn» có cửa bên phải: khung Đèn cũng phải nhường. Giữ Cổng giữ nguyên.
    this.holdFrameFaded = holdModeOf(w.level.id) === 'lamp' && under(/^objective$/);
    this.holdFaded = status || map || this.holdFrameFaded;
    this.statusC?.setAlpha(status ? 0.25 : 1);
    if (this.team) for (const o of [this.team.g, ...this.team.glyph, ...this.team.flag]) o?.setAlpha(status ? 0.25 : 1);
    if (this.mini) for (const o of [this.mini.bg, this.mini.img, this.mini.dot, ...this.partyDots, ...this.mini.marks.map((k) => k.o)]) o?.setAlpha(map ? 0.25 : 1);
  }

  /** Chỗ mũi phía (mẫu K-237 mục 2): dưới hàng đội ở mép trái / phải, trừ vùng an toàn, không lấn nút ✅. */
  private holdSideSpot(side: 'L' | 'R', k: number): { x: number; y: number; k: number } {
    const [edge, top] = k > 1 ? [139, 155] : [122, 135];
    const width = 54 * k;
    const vw = window.innerWidth;
    const sa = this.toCss(this.ins.l, this.ins.t);
    let x = side === 'L' ? sa.x + edge : vw - (vw - this.toCss(this.W - this.ins.r, 0).x) - edge - width;
    const key = `${vw}x${window.innerHeight}:${!!this.touchUi?.geometry()?.lefty}`;
    if (this.helpCache?.key !== key) {
      const r = document.querySelector('.tb-help')?.getBoundingClientRect();
      if (r?.width) this.helpCache = { key, left: r.left, right: r.right };
    }
    // Bản đồ Đèn rộng hơn bản đồ trong mẫu (30 cột): mũi phía đứng cạnh nó, không đè.
    const bg = this.mini?.bg;
    const map = bg ? this.toCss(bg.x, bg.y, bg.width, bg.height) : null;
    if (map && map.y < sa.y + top + 40 * k && map.y + map.h > sa.y + top) {
      if (side === 'L' && map.x < vw / 2) x = Math.max(x, map.x + map.w + 2);
      if (side === 'R' && map.x > vw / 2) x = Math.min(x, map.x - 2 - width);
    }
    const help = this.helpCache?.key === key ? this.helpCache : null;
    if (help && side === 'R' && help.left > vw / 2) x = Math.max(x, help.right + 1);
    if (help && side === 'L' && help.right < vw / 2) x = Math.min(x, help.left - 1 - width);
    return { x: Math.round(x), y: Math.round(sa.y + top), k };
  }

  /** ▶ giữa khe cần ảo và nút «Dùng», đáy bằng đáy nút «Dùng»; máy tính: giữa màn, chỗ dòng nhắc. */
  private holdGoSpot(): NonNullable<HoldHudState['go']> {
    const size = window.innerHeight >= 400 ? 72 : 64;
    const captain = this.maze.holdCaptain;
    const g = this.touchOn ? this.touchUi?.geometry() : null;
    if (g) {
      // Gọi mỗi khung (K-590 L7): chỉ đọc DOM lại khi kích thước màn hay chỗ cần ảo đổi.
      const key = `${window.innerWidth}x${window.innerHeight}:${g.rest.x}:${g.lefty}`;
      if (this.goCache?.key !== key) {
        const e = document.querySelector('.tb-e')?.getBoundingClientRect();
        const inner = e?.width ? (g.lefty ? [e.right, g.rest.x] : [g.rest.x + g.rest.w, e.left]) : null;
        if (inner) this.goCache = { key, x: Math.round((inner[0]! + inner[1]!) / 2 - size / 2), y: Math.round(e!.bottom - size) };
      }
      if (this.goCache?.key === key) return { x: this.goCache.x, y: this.goCache.y, size, captain };
    }
    const mid = this.toCss(this.cx, this.H - this.B - 120);
    return { x: Math.round(mid.x - size / 2), y: Math.round(mid.y - size / 2), size, captain };
  }

  /** G / nút "Gợi ý": đổi mức gợi ý tìm đường. */
  cycleHint() {
    if (this.holdHud) return; // «Giữ Cổng» không có lối thoát: không mũi tên, không câu sai
    this.hintLevel = (this.hintLevel + 1) % 4;
    if (this.hintLevel >= 2) this.app.telemetry.count('hints');
    this.app.toast(HINT_MSG[this.hintLevel]!, 'info');
  }

  get hintLevelNow() {
    return this.hintLevel;
  }

  /** IN-22: chạm khung mục tiêu → bảng nhiệm vụ chính (ảnh chụp nhiệm vụ cốt truyện của màn này). */
  openQuestBoard() {
    if (this.maze.isPractice || this.holdHud) return;
    const w = this.maze.world;
    const stories = new Map<string, QuestBoardStory>();
    for (const q of w.quests) {
      if (!q.storyId) continue;
      const kt = (t: string) => questKeyText(t, q.group?.templateId, w.level.regionId);
      const sq = w.content.storyById.get(q.storyId);
      const rg = sq && w.content.regionById.get(sq.region);
      const gv = sq && w.content.story.npcs[sq.giver]?.name;
      const hasGrants = !!sq && Object.values(sq.grants).some((v) => v != null && !(typeof v === 'object' && Object.keys(v).length === 0));
      const g: QuestBoardStory = stories.get(q.storyId) ?? {
        id: q.storyId,
        name: kt(q.name),
        steps: [],
        ...(rg ? { where: { icon: QUEST_REGION_ICON[rg.id] ?? '🗺️', name: rg.name, region: rg.id } } : {}),
        ...(gv ? { giver: gv } : {}),
        ...(sq && 'flag' in sq ? (hasGrants ? { reward: { exp: 0, gold: 0, grants: true } } : {}) : sq && (sq.exp > 0 || sq.gold > 0 || hasGrants) ? { reward: { exp: sq.exp, gold: sq.gold, grants: hasGrants } } : {}), // PD-619: nhiệm vụ đội chỉ hiện đúng 1 🎁, không số, không ⭐/🪙
      };
      g.steps.push({ text: kt(q.goal), done: q.step === 'Hoàn thành!', progress: q.progress, target: q.target });
      stories.set(q.storyId, g);
    }
    // IN-40: bảng kèm bản đồ màn này + cửa sang các bản đồ đã mở (đi như Hành trình: màn mới của vùng). Ván chung không đổi màn.
    const m = this.mini;
    const c = this.app.character;
    const here = w.content.regionById.get(w.level.regionId);
    const stage = playingStage(w.content, w.level.id);
    const doors = this.maze.party || !c ? [] : pathRegions(w.content).filter((r) => c.unlockedRegions.includes(r.id) && r.id !== here?.id).map((r) => ({ id: r.id, label: `Màn ${r.index} · ${r.levelRange![0]}–${r.levelRange![1]}`, name: r.name }));
    const map = m
      ? {
          title: stage ? `${stage.no ? `${stage.no}/${stage.total} · ` : ''}${stage.title}` : (here?.name ?? ''),
          badge: here?.levelRange ? `Màn ${here.index} · Cấp ${here.levelRange[0]}–${here.levelRange[1]}` : '',
          gw: w.grid.w,
          gh: w.grid.h,
          pixels: new Uint8ClampedArray(m.data.data),
          hero: { x: w.hero.pos.x / 64, y: w.hero.pos.y / 64 },
          exits: w.exits.map((e) => ({ x: e.tx + 0.5, y: e.ty + 0.5 })),
          doors,
          onGo: (id: string) => {
            const charId = this.app.store.get().charId;
            if (charId) void this.app.play(charId, this.app.newMazeId(id));
          },
        }
      : undefined;
    this.maze.setMapPause(true);
    questBoard.open({ stories: [...stories.values()], trials: this.trialRows(), app: this.app, fallback: this.objFullText, map, onClose: () => this.maze.setMapPause(false) });
  }

  /** Thử Luyện của bé (cờ TALENT_LIVE tắt / chưa đủ cấp → rỗng): đọc `talentQuestsFor`, dòng + thẻ ở Nhật ký (US-091-10). */
  private trialRows() {
    const c = this.app.character;
    if (!c) return [];
    const content = this.app.content;
    const tree = talentTreeOf(content, c.classId);
    const lane = content.engines.lanes.find((l) => l.id === talentLaneOf(content, c.classId, c.flags));
    const el = lane ? ({ kim: 'kim', set: 'set', thucvat: 'tv' } as const)[lane.element as 'kim' | 'set' | 'thucvat'] : undefined;
    const ICON = ['', '👹', '🧩', '👤', '👑'];
    return talentQuestsFor(content, c.classId, c.level, c.flags).flatMap(({ quest, status }) => {
      const node = tree?.branches.flatMap((b) => b.nodes).find((n) => n.gate.story === quest.id);
      if (!node || !lane || !el) return [];
      const elite = quest.stages.find((s) => s.type === 'elite' && s.bossName);
      const boss = elite ? { name: elite.bossName!, icon: elite.bossIcon ?? '', region: content.regionById.get(quest.region)?.name ?? '' } : undefined;
      return [
        {
          id: `trial-${c.classId}-${quest.minLevel}`,
          name: quest.title.split(' · ')[0]!,
          classLabel: content.classes.get(c.classId)?.name ?? '',
          icon: ICON[node.tier] ?? '📜',
          steps: quest.steps,
          done: status === 'done',
          available: status === 'available',
          laneId: lane.id,
          tier: node.tier,
          tierName: lane.tiers[node.tier]!.name,
          el,
          ...(boss ? { boss } : {}),
          warn: !!boss && content.talents.earnLive,
          locked: this.app.inGroup,
          onGo: () => void this.app.startStory(c.id, quest.id),
        },
      ];
    });
  }

  /** IN-32: chạm khung nhân vật → bảng nhân vật; ván tạm dừng khi bảng mở, đóng thì tiếp tục + áp chiêu vừa đổi. */
  openCharPanel(form = false) {
    if (charPanel.isOpen() || this.bigMap || this.app.store.get().screen !== 'playing') return;
    if (this.app.inGroup) return this.app.toast('🔒', 'warn'); // chơi nhóm: không đổi kit giữa ván (K-545)
    this.app.bus.emit('pause', undefined);
    charPanel.open(() => {
      if (this.app.store.get().screen === 'playing') this.app.bus.emit('resume', undefined);
      this.app.emitCharacter();
    }, form);
  }

  /** Đặt hình chìa vào chỗ khoảng trống em ở dòng đầu của khung Mục tiêu (đo bề rộng "▸ " bằng canvas của Text). */
  private placeObjKey(on: boolean, t: Phaser.GameObjects.Text) {
    this.objKey.setVisible(on);
    if (!on) return;
    t.style.syncFont(t.canvas, t.context);
    const fs = parseFloat(String(t.style.fontSize));
    const em = t.context.measureText('\u2003').width;
    const k = fs * (1 + 0.3 * this.keyPulse);
    this.objKey.setDisplaySize(k, k).setPosition(t.x + t.style.strokeThickness / 2 + em / 2 - k / 2, t.y + fs * 0.68 - (k - fs) / 2);
  }

  /** Huy hiệu vùng nằm đúng khoảng trống em ở đầu hàng, to hơn chữ một chút cho bé nhận ra. */
  private placeObjBadge(src: { key: string; frame?: string | number } | null | undefined, t: Phaser.GameObjects.Text) {
    this.objBadge.setVisible(!!src);
    if (!src) return;
    t.style.syncFont(t.canvas, t.context);
    const fs = parseFloat(String(t.style.fontSize));
    const em = t.context.measureText('\u2003').width;
    const k = fs * 1.3;
    this.objBadge.setTexture(src.key, src.frame).setDisplaySize(k, k).setPosition(t.x + t.style.strokeThickness / 2 + em / 2, t.y + fs * 0.68);
  }

  /** Chạm khung mục tiêu: mở hết / thu 1 dòng. */
  toggleObjective() {
    this.objOpen = !this.objectiveOpen;
  }

  get objectiveOpen() {
    return this.objOpen ?? !this.compact;
  }

  get mapOpen() {
    return this.bigMap;
  }

  /** Hook test US-MAZE-05: số ô bản đồ đang có màu (= số ô đã khám phá) và cỡ nút mở (CSS px). */
  get mapInfo() {
    const m = this.mini;
    if (!m) return null;
    const v = this.maze.world.vision;
    let explored = 0;
    for (let i = 0; i < v.explored.length; i++) explored += v.explored[i]! ? 1 : 0;
    return { drawn: m.drawn, explored, total: v.explored.length, button: this.toCss(m.bg.x, m.bg.y, m.bg.width, m.bg.height) };
  }

  /** Màn bản đồ to (US-098): chạm bản đồ nhỏ / M / R2 mở; ✕ / M / Esc / R2 đóng. Chơi một mình thì mô phỏng dừng. */
  toggleMap(on = !this.bigMap) {
    if (this.maze.isPractice) return;
    if (on === this.bigMap) return;
    if (on && (!this.mini || this.app.store.get().screen !== 'playing')) return;
    this.bigMap = on;
    this.maze.mapCloser = on ? () => this.toggleMap(false) : null;
    this.maze.setMapPause(on);
    this.touchUi?.setMapOpen(on);
    if (on) mapFull.show(() => this.toggleMap(false));
    else mapFull.hide();
  }

  /** Dữ liệu một lần đọc cho màn bản đồ to (cả màn Dừng). */
  private mapLive(): MapLive | null {
    const w = this.maze.world;
    const m = this.mini;
    if (!w || !m) return null;
    const { charId, levelId } = this.app.store.get();
    const character = charId ? (this.app.service.view(charId)?.character ?? null) : null;
    const tile = (p: { x: number; y: number }) => ({ x: p.x / 64, y: p.y / 64 });
    const goal = this.hintLevel >= 2 ? w.nextGoal() : null;
    const data = buildMapScreen(w, { character, coop: this.app.coopOpen ?? this.app.coop, chain: levelId ? this.app.chainRun(levelId) : undefined, gate: this.maze.villageGate });
    if (this.holdHud) delete data.lockedSides; // «Giữ Cổng» (mẫu HUD DQ-4): không Nhiệm vụ, Chú ý, Việc phụ
    return {
      data: this.holdHud ? { ...data, hold: true, groups: [], notes: [], sides: [] } : data,
      gw: w.grid.w,
      gh: w.grid.h,
      pixels: m.data.data,
      version: m.version,
      hero: tile(w.hero.pos),
      npcs: npcMapIcons(w.npcs, w.content.npcs).map((n) => ({ x: n.tx + 0.5, y: n.ty + 0.5, frame: n.frame })),
      mates: this.maze.party
        ? w.heroes
            .filter((o) => o !== w.hero && !o.removed)
            .map((o) => {
              const prof = this.maze.party!.info.profiles[o.seat];
              return { ...tile(o.pos), color: `#${this.mateColor(o.seat).toString(16).padStart(6, '0')}`, frame: prof && !this.hud6 ? portraitFrame(prof.cls, prof.g, prof.lk) : '', ...(this.hud6 ? { n: this.seatLookOf(o.seat) + 1 } : {}) };
            })
        : [],
      goal: goal && !this.holdHud ? tile(goal) : null,
    };
  }

  /** Khung các mảng HUD (CSS px) — test kiểm nút cảm ứng không đè HUD. */
  /** #60: mọi khung HUD và nút trên màn (px CSS) mà nhãn NPC phải né. */
  blockRects(): Rect[] {
    const g = this.touchOn ? this.touchUi?.geometry() : null;
    return [...this.panelRects().map((p) => p.r), ...(this.touchOn ? (this.touchUi?.buttonRects().map((b) => b.r) ?? []) : []), ...(g && g.rest.w > 8 && g.rest.h > 0 ? [g.rest] : [])];
  }

  panelRects(): { id: string; r: Rect; cards?: number }[] {
    const out: { id: string; r: Rect; cards?: number }[] = [
      { id: 'status', r: this.toCss(this.L, this.T, this.panelW, 128) },
      { id: 'objective', r: this.toCss(this.objPanel.x - this.objPanel.width, this.objPanel.y, this.objPanel.width, this.objPanel.height) },
    ];
    const gi = this.gaugeInfo();
    if (gi) out.push({ id: 'engine-gauge', r: gi.rect });
    for (const k of this.t6?.tiles ?? []) out.push({ id: k.id, r: this.toCss(k.r.x, k.r.y, k.r.w, k.r.h) });
    if (this.mini) out.push({ id: 'minimap', r: this.toCss(this.mini.bg.x, this.mini.bg.y, this.mini.bg.width, this.mini.bg.height) });
    if (this.lanternText.text) out.push({ id: 'lantern', r: this.toCss(this.lanternText.x, this.lanternText.y, this.lanternText.width, this.lanternText.height) });
    if (this.ringAt && this.clockLabel) out.push({ id: 'clock', r: this.toCss(this.ringAt.x - this.ringAt.r, this.ringAt.y - this.ringAt.r, this.ringAt.r * 2, this.ringAt.r * 2) });
    // AC-E1-3-1/2: hàng thẻ đội (tổ 2–3 bé; HUD 6 bé có ô `team6-*` riêng). Chơi một mình: không có vùng.
    if (this.team && !this.t6 && this.team.seats.length) {
      const n = this.team.seats.length;
      const cw = Math.min(150, (this.panelW - 6 * (n - 1)) / n);
      out.push({ id: 'team-strip', r: this.toCss(this.L, this.T + 128 + 6, n * cw + 6 * (n - 1), 28), cards: n });
    }
    if (this.bossBar?.g.visible) {
      const b = this.bossBarBox;
      out.push({ id: 'bossbar', r: this.toCss(b.x - 6, b.y - 6, b.w + 12, 26) });
    }
    if (this.prompt.visible && this.prompt.text) out.push({ id: 'prompt', r: this.toCss(this.prompt.x - this.prompt.displayWidth / 2, this.prompt.y - this.prompt.displayHeight / 2, this.prompt.displayWidth, this.prompt.displayHeight) });
    return out;
  }

  private reloadChipAt = '';
  /** NU-2: nút 🔄 «không được lưu» (DOM) đứng ở cột trái — ô nhiệm vụ bên phải cao theo số dòng nên không đặt cạnh nó.
      Bản đồ nhỏ ở trái → bên phải bản đồ (và lưới đội 4–6); không thì ngay dưới khung trạng thái / đội. */
  private placeReloadChip() {
    if (!this.app.store.get().unsaved) return;
    const rects = this.panelRects();
    const map = this.miniLeft ? rects.find((p) => p.id === 'minimap')?.r : undefined;
    const x = map ? Math.max(map.x + map.w, ...rects.filter((p) => p.id.startsWith('team6-')).map((p) => p.r.x + p.r.w)) : this.toCss(this.L, 0).x;
    const y = map ? map.y : Math.max(...rects.filter((p) => /^(status|team|engine-gauge)/.test(p.id)).map((p) => p.r.y + p.r.h));
    // Vùng chạm thẻ đội (≥ 44 px) thò xuống dưới hàng thẻ, nút đập phóng to → chừa thêm mép trên.
    const at = `${Math.round(x + 8)},${Math.round(y + (map ? 4 : 20))}`;
    if (at === this.reloadChipAt) return;
    this.reloadChipAt = at;
    const [cx, cy] = at.split(',');
    document.documentElement.style.setProperty('--hud-chip-x', `${cx}px`);
    document.documentElement.style.setProperty('--hud-chip-y', `${cy}px`);
    document.documentElement.dataset['hudChip'] = '1';
  }

  /** Chữ HUD nhỏ nhất đang hiện (CSS px) — test D3 chữ ≥ 11px. */
  minTextCss(): number {
    const sy = this.canvasRect.height / this.H;
    const sizes = [this.hpText, this.expText, this.powerText, this.objective, this.goalRow, this.objHead, this.mobLv, this.goldText].filter((t): t is Phaser.GameObjects.Text => !!t).filter((t) => t.visible && t.text).map((t) => parseFloat(String(t.style.fontSize)) * sy);
    return Math.min(...sizes);
  }

  private swapCue: Phaser.GameObjects.Text | null = null;
  /** Rùa Long Khó đổi mai: dòng nhắc ngắn giữa trên (vàng = ngày, tím = đêm), mờ dần. */
  private onShellSwap(mode: 'day' | 'night') {
    this.swapCue ??= this.text(this.cx, this.T + 92, 18).setOrigin(0.5).setDepth(50);
    const c = this.swapCue;
    this.tweens.killTweensOf(c);
    c.setText(mode === 'night' ? 'Mai Rùa đổi: dội cả đạn phép!' : 'Mai Rùa đổi: chỉ dội đạn vật lý!')
      .setColor(mode === 'night' ? '#B9A2FF' : '#FFC83D')
      .setAlpha(1)
      .setVisible(true);
    this.tweens.add({ targets: c, alpha: 0, delay: 1400, duration: 600, onComplete: () => c.setVisible(false) });
  }

  /** Nút cảm ứng DOM: bật theo cài đặt (Tự động/Bật/Tắt) và chỉ khi đang chơi (không có bảng nào che). */
  private setupTouch() {
    this.touchOn = false; // scene Hud được dùng lại khi vào màn mới: dựng lại ô kỹ năng → áp lại ẩn/hiện
    const refresh = () => {
      const st = this.app.store.get();
      const enabled = clusterActive(st.settings.touchControls);
      const playing = st.screen === 'playing' && !st.dialogue && !st.tutorial;
      if (!playing && this.bigMap) this.toggleMap(false);
      if (enabled && !!st.settings.touchLefty !== this.builtLefty && this.sys.isActive()) {
        this.scene.restart({ app: this.app, maze: this.maze });
        return;
      }
      this.touchUi?.setOptions({ size: st.settings.touchSize ?? 'M', opacity: st.settings.touchOpacity ?? 0.85, lefty: !!st.settings.touchLefty, haptics: st.settings.haptics ?? true });
      this.touchUi?.setHints(controlMode(st.settings.touchControls));
      this.touchUi?.setActive(enabled && playing);
      this.touchUi?.setKeyPick(!enabled && playing);
      if (enabled !== this.touchOn) {
        this.touchOn = enabled;
        // Ô kỹ năng của HUD nhường chỗ cho nút cảm ứng (nút cảm ứng tự hiện icon + hồi chiêu).
        for (const o of [this.skillJ, this.skillK, this.skillL, this.skillSp, this.cdGfx]) o.setVisible(!enabled);
      }
      // PAD-01: có tay cầm → nhãn ô kỹ năng đổi sang ✕ ○ □ △.
      const padOn = padActive();
      const labels = padOn ? (['attack', 'K', 'L', 'SPACE'] as const).map((a) => actLabel(a, 'pad')) : ['J', 'K', 'L', '␣'];
      [this.skillJ, this.skillK, this.skillL, this.skillSp].forEach((c, i) => (c.list[1] as Phaser.GameObjects.Text).setText(labels[i]!));
    };
    refresh();
    const unsub = [this.app.store.subscribe(refresh), onTouchDetected(refresh)];
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      for (const u of unsub) u();
      this.touchUi?.destroy();
      this.touchUi = null;
    });
  }

  /** Món, số còn lại và đèn đang sáng của hai ô vật phẩm. */
  private refreshSlots() {
    const w = this.maze.world;
    const id = this.app.store.get().charId;
    const stacks = id ? this.app.service.view(id)?.stacks : undefined;
    const qty = SLOT_ITEMS.map((it) => [it, id ? (stacks?.get(`use:${it}`)?.qty ?? 0) : -1] as const);
    this.touchUi?.setSlots(getSlots(id), Object.fromEntries(qty), w.lanternActive(w.hero));
  }

  /** Tạo lớp nút cảm ứng sớm (trước bản đồ nhỏ) để HUD biết chỗ các nút. */
  private createTouch() {
    const input = this.maze.input2;
    input.picker = {
      open: (i) => {
        if (this.maze.isPractice) return; // sân tập không dùng vật phẩm (AC-VP-4-4)
        this.refreshSlots(); // nút cảm ứng tắt thì nhịp làm mới không chạy
        this.touchUi?.openPick(i);
      },
      move: (d) => this.touchUi?.movePick(d),
      commit: (i) => this.touchUi?.commitPick(i),
      close: () => this.touchUi?.closePick(),
    };
    input.onMap = () => this.toggleMap(); // R2 trên tay cầm (IN-48)
    const host = document.getElementById('touch') ?? document.body;
    const st = this.app.store.get().settings;
    this.touchUi = new TouchControls(
      input,
      {
        onPause: () => input.onPause?.(),
        onBag: () => input.onBag?.(),
        onItem: (i) => input.onItem?.(i),
        onItemPick: (i, item) => {
          const cid = this.app.store.get().charId;
          if (cid) setSlot(cid, i, item);
          this.potionAt = 0;
        },
        onHint: () => this.cycleHint(),
        onMap: () => this.toggleMap(true),
        onObjective: () => this.openQuestBoard(),
        onStatus: () => this.openCharPanel(),
        onHelp: () => this.maze.useHelp(),
        onSkillSwap: () => this.openCharPanel(true),
        skillInfo: (k) => this.popupInfo(k),
      },
      host,
    );
    this.touchUi.setOptions({ size: st.touchSize ?? 'M', opacity: st.touchOpacity ?? 0.85, lefty: !!st.touchLefty, haptics: st.haptics ?? true });
  }

  /** Chân dung theo đúng bé đang ngồi ghế (K-867): đổi nghề / giới → bỏ ảnh cũ, tạo lại. */
  private seatPortrait(old: Phaser.GameObjects.Image | null | undefined, src: { key: string; frame: string } | null, size: number): Phaser.GameObjects.Image | null {
    if (old && src && old.texture.key === src.key && old.frame.name === src.frame) return old;
    old?.destroy();
    return src ? this.add.image(0, 0, src.key, src.frame).setDisplaySize(size, size) : null;
  }

  /** Chân dung nghề: atlas icons_portraits. HP-5: khung của bé đổi nghề chưa xuất / chưa tải → khung nghề. */
  private portraitSrc(cls: string, g: string, kid?: Kid): { key: string; frame: string } | null {
    return frameSource(this, 'icons_portraits', portraitFrame(cls, g, kid)) ?? frameSource(this, PAIR_PORTRAITS, portraitFrame(cls, g, kid)) ?? frameSource(this, 'icons_portraits', portraitFrame(cls, g));
  }

  private iconFrame(id: string): SlotView['icon'] {
    const src = this.skillSrc(id);
    if (!src) return null;
    const fr = this.textures.get(src.key).get(src.frame);
    return { id, src: fr.source.image as CanvasImageSource, x: fr.cutX, y: fr.cutY, w: fr.cutWidth, h: fr.cutHeight };
  }

  /** Mép trên của nhóm nút cảm ứng phía dưới bản đồ nhỏ (HUD) — bản đồ không được chạm tới. */
  private miniFloor(side: 'left' | 'right'): number {
    const g = this.touchUi?.geometry();
    if (!g || !clusterActive(this.app.store.get().settings.touchControls)) return this.H - this.B - 20;
    const below = (side === 'left') !== g.lefty ? g.rest : g.cluster;
    return this.fromCss(below).y - 12;
  }

  private buildMinimap() {
    const w = this.maze.world;
    if (!w) return;
    const { w: gw, h: gh } = w.grid;
    const key = `minimap:${w.level.id}:${Date.now()}`;
    const tex = this.textures.createCanvas(key, gw, gh)!;
    let scale: number;
    let x: number;
    const y = this.T + 114;
    this.miniLeft = this.compact && !this.builtLefty;
    if (this.miniLeft) {
      // Màn nhỏ: bản đồ dưới khung trạng thái (phía cần ảo), không chạm vòng cần ảo.
      const top = this.T + 128 + 18 + this.stripH;
      const avail = Math.max(60, Math.min(180, this.miniFloor('left') - top));
      scale = Math.max(2, Math.min(6, Math.floor(avail / Math.max(gw, gh))));
      x = this.L + 6;
    } else if (this.compact) {
      // Màn nhỏ + tay trái: cần ảo bên phải → bản đồ dưới đồng hồ (phải), trên vòng cần ảo.
      const top = this.T + 74 + 10 + 30;
      const avail = Math.max(60, Math.min(180, this.miniFloor('right') - top));
      scale = Math.max(2, Math.min(6, Math.floor(avail / Math.max(gw, gh))));
      x = this.W - this.R - gw * scale;
    } else {
      scale = Math.max(2, Math.min(6, Math.floor(180 / Math.max(gw, gh))));
      x = this.W - this.R - gw * scale;
    }
    const bg = this.add.rectangle(x - 6, y - 6, gw * scale + 12, gh * scale + 12, 0x14122b, 0.72).setOrigin(0).setStrokeStyle(2, COLORS.cyan, 0.4);
    bg.setInteractive({ useHandCursor: true }).on('pointerdown', () => !this.touchOn && this.toggleMap(true));
    const img = this.add.image(x, y, key).setOrigin(0).setDisplaySize(gw * scale, gh * scale);
    tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
    const flash = w.level.regionId === 'gear_citadel' ? this.add.graphics() : undefined;
    const dot = this.add.circle(0, 0, Math.max(5, scale * 1.2), this.maze.party ? (CLASS_COLORS[this.app.character?.classId ?? ''] ?? 0xffffff) : 0xffffff).setStrokeStyle(3, 0xff2d2d).setDepth(5); // IN-06: chơi chung → chấm mình theo màu nghề; IN-55: vòng ĐỎ quanh chấm của mình (đồng đội viền trắng)
    this.mini = { tex, key, img, bg, data: tex.context.createImageData(gw, gh), scale, version: -1, dot, flash, drawn: 0, marks: [] };
    // US-MAZE-05: icon bản đồ ở góc (cả khung bản đồ nhỏ ≥ 44 px là nút mở).
    this.mini.marks.push({ o: this.icon(x + 4, y + 4, 'map', 16, 'icons_ui').setAlpha(0.9), dx: 4, dy: 4 }); // ICON-01 #16
    for (const n of npcMapIcons(w.npcs, w.content.npcs)) {
      const dx = (n.tx + 0.5) * scale;
      const dy = (n.ty + 0.5) * scale;
      this.mini.marks.push({ o: this.icon(x + dx, y + dy, n.frame, Math.max(14, scale * 2.4), 'icons_ui'), dx, dy }); // IN-26 + K-245
    }
    // «Giữ Cổng»: chấm cổng như mẫu HUD (ô vuông xanh viền tối ở giữa cổng). «Giữ Đèn»: hình thoi 10 px CSS ở giữa Đèn.
    if (isHoldLevel(w.level.id)) {
      const lamp = holdModeOf(w.level.id) === 'lamp';
      const gate = holdLayoutOf(w.level.id).gate;
      const dx = ((gate[0]!.tx + gate.at(-1)!.tx + 1) / 2) * scale;
      const dy = ((gate[0]!.ty + gate.at(-1)!.ty + 1) / 2) * scale;
      const size = lamp ? (this.fromCss({ x: 0, y: 0, w: 10, h: 10 }).w || 10) / Math.SQRT2 : Math.max(8, scale * 1.8);
      const o = this.add.rectangle(x + dx, y + dy, size, size, 0x2de2ff).setStrokeStyle(2, 0x14122b).setName(lamp ? 'mini-lamp' : 'mini-gate');
      this.mini.marks.push({ o: lamp ? o.setAngle(45).setDepth(4) : o, dx, dy });
    }
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => tex.destroy());
  }

  /** US-M4GEAR-08: đoạn tường vừa đổi chỗ chớp vàng `#FFD23F` 2,0 s kèm viền dày (không chỉ dựa màu); giảm chuyển động: vàng đặc. */
  private drawWallFlash(g: Phaser.GameObjects.Graphics, img: { x: number; y: number }, scale: number) {
    g.clear();
    const list = this.maze.gearView?.minimapFlashes() ?? [];
    const pad = Math.max(2, Math.round(scale / 2));
    for (const f of list) {
      if (!f.on) continue;
      const x = img.x + f.tx * scale;
      const y = img.y + f.ty * scale;
      g.fillStyle(GEAR_LIGHTS.flashColor, 1).fillRect(x, y, scale, scale);
      g.lineStyle(pad, GEAR_LIGHTS.flashColor, 1).strokeRect(x - pad / 2, y - pad / 2, scale + pad, scale + pad);
    }
  }

  /** Chỗ dùng để chọn màu (theo ghế phòng, `lookSeat`). */
  private seatLookOf(seat: number): number {
    const p = this.maze.party;
    return p ? lookSeat(p.lookParty, seat) : seat;
  }

  /** Màu chấm đồng đội (bản đồ nhỏ + màn bản đồ to): màu nghề, thiếu thì màu chỗ. */
  private mateColor(seat: number) {
    if (this.hud6) return SEAT_COLORS[this.seatLookOf(seat)]!;
    return CLASS_COLORS[this.maze.party?.info.profiles[seat]?.cls ?? ''] ?? SEAT_COLORS[this.seatLookOf(seat)]!;
  }

  private updateMinimap() {
    const m = this.mini;
    const w = this.maze.world;
    if (!m || !w) return;
    const h = w.hero;
    m.dot.setPosition(m.img.x + (h.pos.x / 64) * m.scale, m.img.y + (h.pos.y / 64) * m.scale);
    for (const k of m.marks) k.o.setPosition(m.img.x + k.dx, m.img.y + k.dy);
    if (m.flash) this.drawWallFlash(m.flash, m.img, m.scale);
    if (this.maze.party && this.hud6) this.drawDots6(m);
    else if (this.maze.party) {
      // Bạn đồng đội trên bản đồ nhỏ: chấm theo màu chỗ (hợp tầm nhìn của cả đội).
      const others = w.heroes.filter((o) => o !== h);
      others.forEach((o, i) => {
        const prof = this.maze.party!.info.profiles[o.seat];
        const col = this.mateColor(o.seat);
        const d = (this.partyDots[i] ??= this.add.circle(0, 0, Math.max(5, m.scale * 1.5), col).setStrokeStyle(2, 0xffffff));
        if (d.fillColor !== col) d.setFillStyle(col); // bé khác ngồi ghế này → đổi màu nghề
        const px = m.img.x + (o.pos.x / 64) * m.scale;
        const py = m.img.y + (o.pos.y / 64) * m.scale;
        d.setPosition(px, py).setVisible(!o.removed);
        // IN-05: chân dung nghề đè lên chấm màu nghề (IN-06).
        const src = prof ? this.portraitSrc(prof.cls, prof.g, prof.lk) : null;
        const pic = (this.partyPics[i] = this.seatPortrait(this.partyPics[i], src, d.radius * 1.8));
        pic?.setPosition(px, py).setVisible(!o.removed);
      });
    }
    const v = w.vision;
    const stamp = v.version * 1000 + w.questDone.size;
    if (stamp === m.version) return;
    m.version = stamp;
    const questTiles = w.level.spawns.filter((s) => s.questId && s.kind !== 'enemy' && !w.questDone.has(s.id) && w.quests.some((q) => q.id === s.questId && q.step !== 'Hoàn thành!'));
    // Mục tiêu nhiệm vụ chưa làm (đã khám phá ô đó) hiện chấm vàng.
    m.drawn = paintMapPixels(m.data.data, w.grid.tiles, v, mapSpecials(w.grid.w, w.safes, w.exits, questTiles));
    m.tex.context.putImageData(m.data, 0, 0);
    m.tex.refresh();
    m.tex.setFilter(Phaser.Textures.FilterMode.NEAREST); // refresh tải lại texture → giữ ô vuông sắc nét
  }

  /** Vị trí thanh máu boss: máy tính giữa trên (như cũ); có nút cảm ứng → dưới hàng nút trên, giữa hai khung HUD. */
  private bossBarBox = { x: 430, y: 48, w: 420 };
  private placeBossBar() {
    const bar = this.bossBar;
    if (!bar) return;
    const g = this.touchOn ? this.touchUi?.geometry() : null;
    if (!g) {
      this.bossBarBox = { x: this.cx - 210, y: this.T + 30, w: 420 };
      bar.name.setPosition(this.cx, this.T + 12);
      bar.tip.setPosition(this.cx, this.T + 68);
      return;
    }
    const x0 = this.L + this.panelW + 14;
    const x1 = this.objPanel.x - this.objPanel.width - 14;
    const cx = (x0 + x1) / 2;
    const w = Math.max(160, Math.min(420, x1 - x0 - 12));
    const top = this.fromCss(g.top);
    const y = Math.max(this.T + 30, top.y + top.h + 16);
    this.bossBarBox = { x: cx - w / 2, y, w };
    bar.name.setPosition(cx, y + 34);
    const ww = Math.max(160, x1 - x0);
    if (bar.tip.getData('ww') !== ww) bar.tip.setData('ww', ww).setWordWrapWidth(ww);
    bar.tip.setPosition(cx, y + 62).setOrigin(0.5, 0);
  }

  private updateBossBar() {
    const b = this.maze.world.boss;
    const bar = this.bossBar;
    if (!b || !bar) return;
    const show = (b.state !== 'dormant' || this.maze.isBossHang) && b.alive; // AC-103G-58-2: hang hiện từ đầu
    bar.g.setVisible(show);
    bar.name.setVisible(show);
    const tip = show && b.state !== 'dormant' ? b.allTip(this.maze.world) : null;
    bar.tip.setVisible(!!tip);
    if (tip) bar.tip.setText(tip);
    if (!show) return;
    const { x, y, w } = this.bossBarBox;
    const g = bar.g.clear();
    g.fillStyle(0x14122b, 0.85).fillRoundedRect(x - 6, y - 6, w + 12, 26, 8);
    g.fillStyle(0x3a1d5c).fillRoundedRect(x, y, w, 14, 5);
    g.fillStyle(b.exposed ? 0xffd23f : 0xc08bff).fillRoundedRect(x, y, w * (b.hp / b.maxHp), 14, 5);
    for (const th of b.spec.phases) g.lineStyle(2, 0xffffff, 0.8).lineBetween(x + w * th, y - 3, x + w * th, y + 17); // mốc giai đoạn
    const label = b.state === 'phase_change' ? 'BIẾN HÌNH!' : b.exposed ? 'LÕI LỘ — ĐÁNH NGAY!' : `${b.displayName} · Lv ${b.level} · Giai đoạn ${b.phase}`;
    bar.name.setText(label).setColor(b.exposed ? '#FFD23F' : '#FFFFFF');
  }

  /** AC-103G-58: thẻ boss 1,5 s; giảm chuyển động thì không hiện. Đồng hồ đứng theo ván. */
  private updateBossCard() {
    const b = this.maze.world.boss;
    if (!b) return;
    const k = this.cssUnit;
    if (this.maze.takeBossCard() && !this.app.store.get().settings.reduceMotion) {
      const color = this.app.content.regionById.get(this.maze.world.level.regionId)?.gateColor ?? '#FFFFFF';
      this.bossCardView?.destroy();
      this.bossCardView = new BossCardView(
        this,
        { atlas: b.spec.atlas, frame: b.id === 'moss_bear' ? 'idle_side/00' : 'idle_down/00', name: b.displayName, color: parseInt(color.slice(1), 16) },
        this.bossCardSpot(),
        k,
        RES * this.K,
      );
      return;
    }
    if (!this.bossCardView) return;
    if (!b.alive) {
      this.bossCardView.destroy();
      this.bossCardView = null;
    } else if (!this.bossCardView.step(this.maze.frozen ? 0 : this.game.loop.delta, k)) this.bossCardView = null;
  }

  private bossCardSpot() {
    const c = this.canvasRect;
    const u = this.cssUnit;
    const rel = (r: Rect): Rect => ({ x: r.x - c.left, y: r.y - c.top, w: r.w, h: r.h });
    const g = this.touchOn ? this.touchUi?.geometry() : null;
    const at = this.t6?.at;
    return cardSpot({
      w: c.width,
      h: c.height,
      safeB: this.B / u,
      touch: g ? { rest: rel(g.rest), cluster: rel(g.cluster), lefty: g.lefty } : null,
      grid: at ? { l: at.x / u, r: at.x / u + 103 } : null,
    });
  }

  private updateHint() {
    const w = this.maze.world;
    const g = this.hintGfx.clear();
    const pendingQuest = w.quests.find((q) => q.step !== 'Hoàn thành!');
    this.hintText.setText(this.hintLevel >= 1 && pendingQuest && w.hero.state !== 'down' ? `Gợi ý: ${this.say(pendingQuest.hint)}` : '').setVisible(this.hintLevel >= 1 && !this.mapOpen);
    if (this.hintLevel < 2) return;
    const goal = w.nextGoal();
    if (!goal) return;
    const m = this.mini;
    if (m) {
      const blink = Math.floor(this.time.now / 300) % 2 === 0;
      if (blink) g.lineStyle(2, COLORS.gold).strokeCircle(m.img.x + (goal.x / 64) * m.scale, m.img.y + (goal.y / 64) * m.scale, 6);
    }
    if (this.hintLevel < 3) return;
    // Mũi tên quanh nhân vật (giữa màn hình) chỉ hướng tới mục tiêu.
    const h = w.hero;
    const ang = Math.atan2(goal.y - h.pos.y, goal.x - h.pos.x);
    const cam = this.maze.cameras.main;
    const sx = (h.pos.x - cam.worldView.x) * (this.W / cam.worldView.width);
    const sy = (h.pos.y - cam.worldView.y) * (this.H / cam.worldView.height) - 30 / this.K;
    const r = 70 / this.K;
    const tx = sx + Math.cos(ang) * r;
    const ty = sy + Math.sin(ang) * r;
    g.fillStyle(COLORS.gold, 0.9).fillTriangle(
      tx + Math.cos(ang) * 14, ty + Math.sin(ang) * 14,
      tx + Math.cos(ang + 2.4) * 12, ty + Math.sin(ang + 2.4) * 12,
      tx + Math.cos(ang - 2.4) * 12, ty + Math.sin(ang - 2.4) * 12,
    );
  }

  /** Vòng ngày / đêm trong hàng 1 khung mục tiêu (DR-03): lõi ☀ / 🌙, vòng rút dần tới lúc đổi pha; không chữ — thời gian còn lại nằm ở aria-label lớp DOM `clock`. */
  private updateClock() {
    const w = this.maze.world;
    const g = this.clockIcon.clear();
    const ring = this.ringAt;
    const el = this.hudDom?.clock;
    // Màn đua (🏁 / ⚡ / 🛤️) không cần ngày/đêm — đồng hồ đua ở lớp DOM; ⏱ Nhanh có đồng hồ 3 phút riêng (BUG-J-04: một đồng hồ).
    if (!ring) {
      this.clockLabel = '';
      if (el) el.hidden = true;
      return;
    }
    const c = w.clock;
    const night = c.phase === 'night' || c.phase === 'dawn';
    const total = c.phase === 'night' || c.phase === 'dusk' ? w.dayNight.nightMs : w.dayNight.dayMs;
    const frac = Math.max(0, Math.min(1, c.untilSwitchMs / total));
    const col = c.phase === 'night' ? 0x8f96d8 : c.phase === 'dusk' || c.nightSoon ? COLORS.orange : COLORS.gold;
    g.fillStyle(0x14122b, 0.9).fillCircle(ring.x, ring.y, ring.r);
    g.lineStyle(3 * this.os, 0xffffff, 0.2).strokeCircle(ring.x, ring.y, ring.r - 2 * this.os);
    if (frac > 0) g.lineStyle(3 * this.os, col, 1).beginPath().arc(ring.x, ring.y, ring.r - 2 * this.os, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac, false).strokePath();
    if (night) {
      g.fillStyle(0xc9d1ff).fillCircle(ring.x, ring.y, 6 * this.os);
      g.fillStyle(0x14122b).fillCircle(ring.x + 3 * this.os, ring.y - 2 * this.os, 5 * this.os);
    } else g.fillStyle(col).fillCircle(ring.x, ring.y, 6 * this.os);
    const s = Math.ceil(c.untilSwitchMs / 1000);
    const mmss = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    this.clockLabel =
      c.phase === 'dusk' ? `Trời tối dần · tầm nhìn thu hẹp · ${mmss}` : c.phase === 'dawn' ? `Trời sáng dần · tầm nhìn rộng ra · ${mmss}` : c.phase === 'night' ? `Đêm · trời sáng sau ${mmss}` : c.nightSoon ? `Sắp tối · ${mmss}` : `Ngày · còn ${mmss}`;
    if (el) {
      const r = this.toCss(ring.x - ring.r, ring.y - ring.r, ring.r * 2, ring.r * 2);
      el.hidden = false;
      el.style.cssText = `${HUD_HIT_CSS};left:${r.x + r.w / 2 - Math.max(22, r.w / 2)}px;top:${r.y + r.h / 2 - 22}px;width:${Math.max(44, r.w)}px;height:44px`;
      if (el.getAttribute('aria-label') !== this.clockLabel) el.setAttribute('aria-label', this.clockLabel);
    }
  }

  /**
   * Vật bổ trợ đang chạy của bé máy này (K-397, AC-093-7-6): tối đa 3 icon ≥ 46 px CSS, hàng nằm cột phải dưới đồng hồ
   * (máy tính: dưới bản đồ nhỏ), căn mép phải theo vùng an toàn. Nhiều hơn 3 → giữ 3 cái hết hạn muộn nhất. Vòng rút dần, KHÔNG số đếm ngược.
   */
  private updateBuffRow(w: MazeScene['world']) {
    const me = w.heroes[this.maze.mySeat] ?? w.hero;
    const on = BUFF_IDS.filter((id) => BUFFS[id].durationMs > 0 && (me.buffUntil[id] ?? 0) - w.time > 0);
    const shown = on.sort((a, b) => (me.buffUntil[b] ?? 0) - (me.buffUntil[a] ?? 0)).slice(0, 3).sort((a, b) => BUFF_IDS.indexOf(a) - BUFF_IDS.indexOf(b));
    const g = this.buffGfx.clear();
    for (const [id, img] of this.buffImgs) if (!shown.includes(id)) img.setVisible(false);
    if (!shown.length) {
      this.buffDom?.replaceChildren();
      return;
    }
    const kx = this.W / this.canvasRect.width;
    const size = 46 * kx;
    const gap = 6 * kx;
    // SPEC-093-D2 §9b: ngay dưới khối thấp nhất của cột phải (bản đồ nhỏ nếu ở bên phải, không thì khung mục tiêu; hàng 🏮 khi sáng) + 6 px.
    const top = this.mini && !this.miniLeft ? this.mini.bg.y + this.mini.bg.height + 6 * kx : this.T + this.objPanel.height + (this.lanternText.text ? 30 : 6) * kx;
    const cy = top + size / 2;
    // AC-E2-7-1: không giao nút bình máu (cảm ứng, cột phải): nếu hàng rơi vào tầm nút thì lùi sang trái nút 6 px.
    let right = this.W - this.R;
    const pot = document.querySelector<HTMLElement>('.tb-potion');
    if (pot && !pot.hidden && pot.offsetWidth > 0) {
      const pr = pot.getBoundingClientRect();
      const cr = this.canvasRect;
      const pl = (pr.left - cr.left) * kx;
      if (top < (pr.bottom - cr.top) * kx && top + size > (pr.top - cr.top) * kx && right > pl) right = pl - 6 * kx;
    }
    const x0 = right - shown.length * size - (shown.length - 1) * gap;
    if (!this.buffDom) {
      this.buffDom = document.createElement('div');
      this.buffDom.dataset['testid'] = 'buff-hud';
      this.buffDom.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;pointer-events:none';
      underUi(this.buffDom);
    }
    const dom = this.buffDom;
    shown.forEach((id, i) => {
      const cx = x0 + i * (size + gap) + size / 2;
      const k = Math.min(1, ((me.buffUntil[id] ?? 0) - w.time) / BUFFS[id].durationMs);
      g.fillStyle(0x14122b, 0.8).fillCircle(cx, cy, size / 2);
      g.lineStyle(4 * kx, k < 0.25 ? 0xff7a1a : 0x9bff3c, 1).beginPath().arc(cx, cy, size / 2 - 2.5 * kx, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k, false).strokePath();
      let img = this.buffImgs.get(id);
      if (!img) this.buffImgs.set(id, (img = this.add.image(0, 0, buffTexKey(id)).setDepth(5)));
      img.setPosition(cx, cy).setDisplaySize(size * 0.66, size * 0.66).setVisible(true);
      let el = dom.children[i] as HTMLElement | undefined;
      if (!el) {
        el = document.createElement('div');
        el.dataset['testid'] = 'buff-icon';
        el.setAttribute('role', 'img');
        el.style.position = 'fixed';
        dom.append(el);
      }
      const r = this.toCss(cx - size / 2, cy - size / 2, size, size);
      el.dataset['kind'] = id;
      el.setAttribute('aria-label', `${BUFF_LABEL[id]}, còn ${Math.ceil(((me.buffUntil[id] ?? 0) - w.time) / 1000)} giây`);
      el.style.cssText = `position:fixed;left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`;
    });
    while (dom.children.length > shown.length) dom.lastElementChild?.remove();
  }

  /**
   * Dấu vai của bé máy này ở bước `role` nhiệm vụ đội (E2-9, AC-E2-9-11): một đĩa 46 px mang hình huy hiệu thu nhỏ, không chữ, không nhận chạm; đứng giữa khe trên cùng,
   * ngay dưới hàng Dừng · Balo · Gợi ý (khe trống giữa hai khung HUD, xa joystick và nút chiêu). Không hoạt ảnh → giảm chuyển động không đổi gì.
   */
  private updateRoleMark(w: MazeScene['world']) {
    const m = roleMarkOf(w, this.maze.mySeat);
    if (!m) {
      this.roleDom?.remove();
      this.roleDom = null;
      return;
    }
    const size = 46; // CSS px (≥ 44)
    const c = this.markAnchor();
    if (!this.roleDom) {
      this.roleDom = document.createElement('div');
      this.roleDom.dataset['testid'] = 'role-mark';
      this.roleDom.setAttribute('role', 'img');
      underUi(this.roleDom);
    }
    const el = this.roleDom;
    el.dataset['role'] = m.role;
    el.setAttribute('aria-label', `Việc của bạn: ${m.label}`);
    if (el.dataset['frame'] !== m.frame) {
      el.dataset['frame'] = m.frame;
      el.replaceChildren(propIcon(m.frame, 38));
    }
    el.style.cssText = `position:fixed;pointer-events:none;box-sizing:border-box;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(20,18,43,.82);border:3px solid #2de2ff;line-height:0;left:${c.x - size / 2}px;top:${c.y}px;width:${size}px;height:${size}px`;
  }

  /** Điểm đặt dấu vai / dấu 🌙 (CSS px) dưới hàng `.tb-top`; chỉ đọc DOM lại khi kích thước màn đổi (K-590 L7: không truy vấn DOM mỗi khung hình). */
  private markAnchor(): { x: number; y: number } {
    const key = `${window.innerWidth}x${window.innerHeight}`;
    if (this.anchorCache?.key === key) return this.anchorCache.c;
    const top = [...document.querySelectorAll<HTMLElement>('.tb-top')].filter((e) => !e.hidden && e.offsetWidth > 0).map((e) => e.getBoundingClientRect());
    const c = top.length ? { x: (Math.min(...top.map((r) => r.left)) + Math.max(...top.map((r) => r.right))) / 2, y: Math.max(...top.map((r) => r.bottom)) + 6 } : { x: this.toCss(this.cx, 0).x, y: this.toCss(0, this.T).y };
    if (top.length) this.anchorCache = { key, c };
    return c;
  }

  /**
   * 0.9.6 US-096-12: dấu 🌙 khi bé máy này đang ẩn (Hóa Bóng / Màn Đêm). Một đĩa 46 px, chỉ icon, không số, không hoạt ảnh, không nhận chạm;
   * đứng dưới hàng `.tb-top` giữa khe trên (lệch phải khi đang có dấu vai). Icon = khung `mark_stealth` (atlas icons_skills).
   */
  private updateStealthMark(w: MazeScene['world']) {
    const h = w.heroes[this.maze.mySeat];
    if (!h || !(h.stealthUntil > w.time || h.veilUntil > w.time) || h.state === 'down') {
      this.stealthDom?.remove();
      this.stealthDom = null;
      return;
    }
    const size = 46; // CSS px (≥ 44)
    const c = this.markAnchor();
    const x = c.x - size / 2 + (this.roleDom || document.querySelector('.hg-plate') ? size + 8 : 0);
    if (!this.stealthDom) {
      this.stealthDom = document.createElement('div');
      this.stealthDom.dataset['testid'] = 'stealth-mark';
      this.stealthDom.setAttribute('role', 'img');
      this.stealthDom.setAttribute('aria-label', 'Đang ẩn');
      this.stealthDom.append(domIcon('icons_skills', 'mark_stealth', Math.round(size * 0.78))); // khung `mark_stealth` của Dom (atlas icons_skills)
      underUi(this.stealthDom);
    }
    this.stealthDom.style.cssText = `position:fixed;pointer-events:none;box-sizing:border-box;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(27,31,59,.88);border:3px solid #b9a7ff;font-size:${Math.round(size * 0.56)}px;line-height:1;left:${x}px;top:${c.y}px;width:${size}px;height:${size}px`;
  }

  /** US-VIS-05: 🏮 + giây còn lại khi đèn lồng sáng; ngay sau chữ đồng hồ (màn không có đồng hồ: đứng chỗ đồng hồ). */
  private updateLantern() {
    const w = this.maze.world;
    const h = w.hero;
    if (!w.lanternActive(h)) {
      if (this.lanternText.text) this.lanternText.setText('');
      this.lanternImg?.setVisible(false);
      return;
    }
    const s = Math.ceil((h.visionBonusUntil - w.time) / 1000);
    this.lanternText.setText(`${s}s`);
    const x = this.objPanel.x - this.objPanel.width + 12 * this.os;
    const y = this.T + this.objPanel.height + 10;
    // ICON-01 #17: icon đèn 16 px (ảnh) + số giây (chữ)
    this.lanternText.setPosition(x + 20, y);
    this.lanternImg?.setPosition(x + 8, y + this.lanternText.height / 2).setVisible(true);
  }

  /** Huy hiệu đèn lồng đang hiện (QA/e2e). */
  lanternBadge(): string {
    return this.lanternText?.text ?? '';
  }

  private updateSkillSlots() {
    const h = this.maze.world.hero;
    const jLabel: Record<string, string> = { sword: 'Chém', hammer: 'Nện', bow: 'Bắn', gun: 'Bắn', wand: 'Cầu Sáng', scepter: 'Cầu Sáng' };
    (this.skillJ.list[2] as Phaser.GameObjects.Text).setText(jLabel[h.weapon] ?? 'Đánh');
    const g = this.cdGfx.clear();
    const now = this.maze.world.time;
    const tv = this.touchUi;
    if (tv) tv.setSlot('J', { label: jLabel[h.weapon] ?? 'Đánh', icon: tv ? this.iconFrame(atkFrame(h.weapon)) : null, cd: 0, dim: false, locked: false });
    this.setSlotIcon(this.skillJ, atkFrame(h.weapon));
    const slots: [Phaser.GameObjects.Container, 'K' | 'L' | 'SPACE', string][] = [
      [this.skillK, 'K', 'Cấp 3'],
      [this.skillL, 'L', 'Cấp 40'],
      [this.skillSp, 'SPACE', 'Cấp 50'],
    ];
    // IN-61: hệ chiêu mới (classKit) → ô trống ghi cấp mở chiêu kế tiếp theo classKit; hệ cũ (chơi chung) giữ nhãn cũ.
    const ch = this.app.character;
    if (this.maze.world.classKit && ch) {
      const next = kitNextLevel(this.app.content, ch.classId, ch.level);
      for (const s of slots) s[2] = next ? `Cấp ${next}` : '—';
    }
    // US-096-6 (AC-096-6-7): chỉ khi cờ `elements` bật; hệ lấy từ CHIÊU, hệ số do sim (`elementMul`, chỉ đọc). Quái đang nhắm = quái gần nhất trong ±60° hướng nhìn và ≤ 360 px (Jarvis duyệt cách hiểu "đang nhắm"; như ngắm hỗ trợ).
    const w = this.maze.world;
    let aim: (typeof w.enemies)[number] | null = null;
    if (w.elements) {
      let bd = Infinity;
      for (const e of w.enemies) {
        if (!e.targetable) continue;
        const dx = e.pos.x - h.pos.x;
        const dy = e.pos.y - h.pos.y;
        const d = Math.hypot(dx, dy);
        if (d < 1 || d > 360 || (dx * h.facing.x + dy * h.facing.y) / d < 0.5 || d >= bd) continue;
        bd = d;
        aim = e;
      }
    }
    // P5: quái đang nhắm đang chờ một hệ → nút có cặp (dùng được ngay) nhấp sáng, hiện hai hình hệ ghép.
    const waitEl = aim && w.reactions ? this.maze.reactWaiting(aim.uid) : null;
    for (const [slot, key, locked] of slots) {
      const sk = h.skills[key];
      const label = slot.list[2] as Phaser.GameObjects.Text;
      const advT = slot.getData('adv') as Phaser.GameObjects.Text;
      const ready = !!sk && (h.cooldownUntil[key] ?? 0) <= now && h.mana >= h.skillCost(sk) && reactPair(this.app.content, waitEl, sk.element);
      const el = this.slotElement(slot, w.elements ? sk?.element : undefined, ready ? waitEl : null);
      const adv: -1 | 0 | 1 = sk && aim ? (Math.sign(w.elementMul(sk.element, aim) - 1) as -1 | 0 | 1) : 0;
      advT.setText(adv > 0 ? '▲' : adv < 0 ? '▽' : '');
      if (adv > 0) sayFirst(this.app, 'he');
      if (!sk) {
        this.setSlotIcon(slot, null);
        slot.setAlpha(key === 'K' ? 0.45 : 0.3);
        // Đủ cấp nhưng chưa tới nghi thức cốt truyện (bible 4.3) → nhắc tên nghi thức thay vì cấp.
        const c = this.app.character;
        const ritual = c ? pendingRitual(this.app.content, key, c.classId, c.level, c.flags) : null;
        label.setData('want', null).setText(ritual ? 'Nghi thức' : locked);
        tv?.setSlot(key, { label: ritual ? 'Nghi thức' : locked, icon: null, cd: 0, dim: false, locked: true });
        continue;
      }
      const iconId = sk.variantOf && !frameSource(this, 'icons_skills', sk.id) ? sk.variantOf : kitIconFrame(sk, (f) => !!frameSource(this, 'icons_skills', f), this.talentLane()); // biến thể có icon riêng → dùng, thiếu → icon gốc
      this.setSlotIcon(slot, iconId);
      const left = Math.max(0, (h.cooldownUntil[key] ?? 0) - now);
      slot.setAlpha(adv < 0 ? 0.5 : h.mana < h.skillCost(sk) ? 0.6 : 1);
      if (left > 0) label.setData('want', null).setText(`${(left / 1000).toFixed(1).replace('.', ',')}s`);
      else this.fitLabel(label, sk.name.split(' ·')[0]!, ` · ${h.skillCost(sk)}`);
      tv?.setSlot(key, { label: left > 0 ? `${(left / 1000).toFixed(1).replace('.', ',')}s` : sk.name.split(' ·')[0]!, icon: tv ? this.iconFrame(iconId) : null, cd: left > 0 ? left / Math.max(1, h.skillCooldown(sk)) : 0, dim: h.mana < h.skillCost(sk), locked: false, adv, el, ready });
      if (ready && !this.touchOn) {
        // Giảm chuyển động: vòng đứng yên.
        const a = this.app.store.get().settings.reduceMotion ? 1 : 0.6 + 0.4 * Math.sin((now / 1000) * Math.PI * 2);
        g.lineStyle(5, 0x2de2ff, a).strokeCircle(slot.x, slot.y, 36);
      }
      if (left > 0 && !this.touchOn) g.fillStyle(0x000000, 0.55).slice(slot.x, slot.y, 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (left / Math.max(1, h.skillCooldown(sk)))).fillPath();
    }
  }

  /** Nhãn ô kỹ năng vừa 88 px (hai cột ô cách nhau ~90 px): vừa thì "Tên · mana"; dài thì chỉ tên, cắt "…" nếu cần. */
  private fitLabel(label: Phaser.GameObjects.Text, name: string, tail: string) {
    const want = `${name}${tail}`;
    if (label.getData('want') === want) return;
    label.setData('want', want);
    label.setText(want);
    if (label.width <= 88) return;
    let n = name;
    label.setText(n);
    while (label.width > 88 && n.length > 3) {
      n = n.slice(0, -1).trimEnd();
      label.setText(`${n}…`);
    }
  }

  /** AC-103E-2-2: hình hệ ở góc trên trái ô chiêu (kèm hệ quái đang chờ khi ghép được); ▲ / ▽ dời xuống mép trái. Không hệ (hoặc ván tắt hệ) → ô y như cũ. */
  private slotElement(slot: Phaser.GameObjects.Container, element: string | undefined, partner?: string | null): string {
    const own = (element && ELEMENT_ICON[element]) || '';
    const icon = own && partner ? `${ELEMENT_ICON[partner] ?? ''}${own}` : own;
    let t = slot.getData('el') as Phaser.GameObjects.Text | undefined;
    if (!t) {
      if (!icon) return '';
      t = this.text(-24, -26, 15, '#FFFFFF').setOrigin(0.5);
      slot.add(t); // cuối danh sách → list[1]/list[2] (phím/nhãn) giữ nguyên chỉ số
      slot.setData('el', t);
      (slot.getData('adv') as Phaser.GameObjects.Text).setPosition(-28, 2);
    }
    t.setText(icon);
    return icon;
  }

  private skillSlot(x: number, y: number, key: string, label: string, enabled: boolean) {
    const frame = frameSource(this, 'icons_core', 'skill_frame');
    const bg = frame ? this.add.image(0, 0, frame.key, frame.frame).setDisplaySize(64, 64) : this.add.circle(0, 0, 30, 0x1c2045);
    const k = this.text(0, -4, 24, '#FFFFFF', true).setText(key).setOrigin(0.5);
    const l = this.text(0, 40, 12, '#C9C6E0').setText(label).setOrigin(0.5);
    const adv = this.text(-24, -26, 16, '#FFD23F', true).setOrigin(0.5); // US-096-6: ▲ / ▽ (khắc hệ quái đang nhắm)
    const c = this.add.container(x, y, [bg, k, l, adv]);
    c.setData('adv', adv);
    c.setAlpha(enabled ? 1 : 0.45);
    // Máy tính: rê chuột lên ô chiêu ~0,4 s → pop-up mô tả (DES-SKILL-01); rời chuột → ẩn ngay.
    const skey = key === '␣' ? 'SPACE' : (key as 'J' | 'K' | 'L');
    let timer = 0;
    c.setSize(64, 64).setInteractive();
    c.on('pointerover', (p: Phaser.Input.Pointer) => {
      if (p.wasTouch) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const info = this.popupInfo(skey);
        if (info) showSkillPopup(info, { kind: 'above', rect: this.toCss(c.x - 32, c.y - 32, 64, 64) });
      }, HOVER_MS);
    });
    c.on('pointerout', () => {
      window.clearTimeout(timer);
      hideSkillPopupGrace();
    });
    return c;
  }

  /** Nội dung pop-up chiêu của ô J/K/L/Space theo trạng thái hiện tại (đủ mana, hồi chiêu, khoá). */
  private popupInfo(key: 'J' | 'K' | 'L' | 'SPACE'): PopupInfo | null {
    const w = this.maze.world;
    if (!w) return null;
    const h = w.hero;
    const cls = this.app.character?.classId;
    if (key === 'J') return attackPopupInfo(this.app.content, h.weapon, cls);
    const sk = h.skills[key];
    if (!sk) return cls ? lockedPopupInfo(this.app.content, key, cls, key === 'K' ? 3 : key === 'L' ? 40 : 50) : null;
    const frame = sk.variantOf && !frameSource(this, 'icons_skills', sk.id) ? sk.variantOf : kitIconFrame(sk, (f) => !!frameSource(this, 'icons_skills', f), this.talentLane());
    return skillPopupInfo(sk, { frame, manaLow: h.mana < h.skillCost(sk), cdLeftMs: (h.cooldownUntil[key] ?? 0) - w.time, atk: h.atk, content: this.app.content });
  }

  private talentLane() {
    const c = this.app.character;
    return c ? talentLaneOf(this.app.content, c.classId, c.flags) : undefined;
  }

  private svgAsked = new Set<string>();
  /** Nguồn hình của ô chiêu: khung atlas icons_skills, hoặc icon tab `.svg` (chiêu phụ Trấn Phái; chưa nạp thì nạp rồi ô tự vẽ lại). */
  private skillSrc(id: string): { key: string; frame?: string } | null {
    if (!id.endsWith('.svg')) return frameSource(this, 'icons_skills', id);
    if (this.textures.exists(id)) return { key: id };
    if (this.svgAsked.has(id)) return null; // đang nạp (hoặc nạp lỗi): không xếp hàng lại mỗi khung
    this.svgAsked.add(id);
    this.load.svg(id, `${import.meta.env.BASE_URL}${id}`, { width: 72, height: 72 });
    this.load.once(`filecomplete-svg-${id}`, () => this.slotIcons.forEach((v) => v.id === id && (v.id = null)));
    this.load.start();
    return null;
  }

  /** Icon kỹ năng (atlas icons_skills, tên khung = id kỹ năng) trong ô; thiếu khung → giữ chữ phím ở giữa như cũ. */
  private slotIcons = new Map<Phaser.GameObjects.Container, { id: string | null; img: Phaser.GameObjects.Image | null }>();
  private setSlotIcon(slot: Phaser.GameObjects.Container, skillId: string | null) {
    const cur = this.slotIcons.get(slot) ?? { id: null, img: null };
    if (cur.id === skillId && this.slotIcons.has(slot)) return;
    this.slotIcons.set(slot, cur);
    cur.id = skillId;
    const src = skillId ? this.skillSrc(skillId) : null;
    const keyText = slot.list[1] as Phaser.GameObjects.Text;
    if (!src) {
      cur.img?.setVisible(false);
      keyText.setPosition(0, -4).setFontSize(24);
      return;
    }
    if (!cur.img) {
      cur.img = this.add.image(0, -2, src.key, src.frame).setDisplaySize(36, 36);
      slot.add(cur.img); // thêm vào cuối → list[1]/list[2] (phím/nhãn) giữ nguyên chỉ số
    } else cur.img.setTexture(src.key, src.frame).setDisplaySize(36, 36);
    cur.img.setVisible(true);
    // Chữ phím thu nhỏ ra góc trên phải khung lục giác (ngoài vùng icon).
    keyText.setPosition(26, -26).setFontSize(14);
  }

  private onHurt() {
    this.tweens.killTweensOf(this.hurtVignette);
    this.hurtVignette.setStrokeStyle(24, COLORS.danger, 0.55);
    this.tweens.add({
      targets: this.hurtVignette,
      duration: 380,
      onUpdate: (tw) => this.hurtVignette.setStrokeStyle(24, COLORS.danger, 0.55 * (1 - tw.progress)),
      onComplete: () => this.hurtVignette.setStrokeStyle(24, COLORS.danger, 0),
    });
  }

  /** Nút cảm ứng ↔ HUD: hàng nút trên vào khe giữa hai khung, vùng chạm phủ bản đồ nhỏ + khung mục tiêu. */
  private placeTouchBits() {
    const t = this.touchUi;
    if (!t) return;
    this.placeBossBar();
    if (!this.touchOn) return;
    const l = this.toCss(this.L + this.panelW + 8, 0);
    const r = this.toCss(this.objPanel.x - this.objPanel.width - 8, 0);
    t.setTopBand({ x0: l.x, x1: r.x });
    const op = this.objPanel;
    t.setHotspot('status', this.toCss(this.L, this.T, this.panelW, 128));
    t.setHotspot('objective', this.holdHud ? null : this.toCss(op.x - op.width, op.y, op.width, op.height));
    const m = this.mini;
    t.setHotspot('map', m ? this.toCss(m.bg.x, m.bg.y, m.bg.width, m.bg.height) : null);
  }

  /** Dòng nhắc tương tác: máy tính giữa dưới (như cũ); cảm ứng → đáy màn, giữa vòng cần ảo và cụm nút. */
  /** Đội 4–6: mỗi bé còn giữ ghế một chấm số (mình viền đỏ, bạn viền trắng), không chân dung; chấm chồng nhau thì dàn ra. */
  private drawDots6(m: NonNullable<HudScene['mini']>) {
    const w = this.maze.world;
    const u = this.W / this.canvasRect.width;
    m.dot.setVisible(false);
    const six = (this.six ??= { g: this.add.graphics().setDepth(6), digit: [], zzz: [] });
    const g = six.g.clear();
    for (const t of [...six.digit, ...six.zzz]) t?.setVisible(false);
    const heroes = w.heroes.filter((h) => !h.removed);
    const r = 6.5;
    const d = (2 * r + 2) * u;
    const at = clusterDots(heroes.map((h) => ({ x: m.img.x + (h.pos.x / 64) * m.scale, y: m.img.y + (h.pos.y / 64) * m.scale })), d, { x: m.bg.x, y: m.bg.y, w: m.bg.width, h: m.bg.height });
    const calm = !!this.app.store.get().settings.reduceMotion;
    heroes.forEach((h, i) => {
      const { x, y } = at[i]!;
      if (h === w.hero) g.fillStyle(0xff2d2d, 1).fillCircle(x, y, (r + 2) * u);
      else g.fillStyle(0xffffff, 1).fillCircle(x, y, (r + 1) * u);
      g.fillStyle(SEAT_COLORS[this.seatLookOf(h.seat)]!, 1).fillCircle(x, y, r * u);
      const digit = (six.digit[i] ??= this.add.text(0, 0, '', { fontFamily: FONT_TITLE, fontStyle: '800', color: '#14122B' }).setOrigin(0.5, 0.53).setResolution(RES * this.K).setDepth(7));
      digit.setFontSize(15 * u).setText(String(this.seatLookOf(h.seat) + 1)).setPosition(x, y).setVisible(true);
      // 💤 nhấp 1 lần mỗi giây; giảm chuyển động: đứng yên.
      if (h.state !== 'down' || (!calm && this.time.now % 1000 > 700)) return;
      g.fillStyle(0xf4f1e8, 1).fillCircle(x + 7 * u, y - 7 * u, 5 * u);
      const zzz = (six.zzz[i] ??= this.add.text(0, 0, '💤', { fontSize: '8px' }).setOrigin(0.5).setResolution(RES * this.K).setDepth(8));
      zzz.setFontSize(8 * u).setPosition(x + 7 * u, y - 7 * u).setVisible(true);
    });
  }

  private placePrompt() {
    const p = this.prompt;
    const g = this.touchOn ? this.touchUi?.geometry() : null;
    if (!g) {
      if (p.getData('ww') !== -1) p.setData('ww', -1).setWordWrapWidth(null);
      p.setPosition(this.cx, this.H - this.B - 120);
      return;
    }
    const left = this.fromCss(g.lefty ? g.cluster : g.rest);
    const right = this.fromCss(g.lefty ? g.rest : g.cluster);
    const x0 = left.x + left.w + 10;
    const x1 = right.x - 10;
    const ww = Math.max(160, x1 - x0);
    if (p.getData('ww') !== ww) p.setData('ww', ww).setWordWrapWidth(ww);
    const bottom = Math.min(this.H - this.B, right.y + right.h, left.y + left.h);
    p.setPosition((x0 + x1) / 2, bottom - 10 - p.height / 2);
  }

  /** Đồng hồ cỗ máy (SPEC-091 mục 5; K-394 bỏ ⭐): icon Lối + chấm lớp (TÍCH) hoặc ↗×N (LAN); ẩn khi cờ tắt / không Lối / cỗ máy tắt cả ván. */
  private updateGauge() {
    const m = this.maze.gauge();
    const sig = m ? `${m.laneId}|${m.layers}|${m.max}|${m.jumps}|${m.stars}` : '';
    if (sig === this.gaugeSig || !this.gaugeG || !this.gaugeT || !this.gaugeS) return;
    this.gaugeSig = sig;
    const g = this.gaugeG.clear();
    if (!m) {
      this.gaugeT.setVisible(false);
      this.gaugeS.setVisible(false);
      this.gaugeImg?.setVisible(false);
      this.gaugeBox = null;
      this.gaugeLabel = '';
      return;
    }
    const color = { kim: 0x2de2ff, set: 0xb266ff, tv: 0x9bff3c }[m.el];
    const key = `tp_${m.laneId}`;
    if (!this.textures.exists(key)) {
      this.load.svg(key, `${import.meta.env.BASE_URL}icons/talent/${m.laneId}_loi.svg`, { width: 48, height: 48 });
      this.load.once('complete', () => (this.gaugeSig = ''));
      this.load.start();
    } else if (!this.gaugeImg) {
      this.gaugeImg = this.add.image(0, 0, key).setDisplaySize(18, 18);
      this.statusC?.add(this.gaugeImg);
    }
    const x = 24;
    const y = 18 + gaugeTop(this.hasStrip()); // K-394: nằm hẳn dưới khung nhân vật; K-284: ván đội thì dưới hàng đồng đội
    const h = GAUGE_H; // vừa khe trên bản đồ nhỏ
    let cx = x + 22;
    if (m.kind === 'chain') {
      this.gaugeT.setText(`↗×${m.jumps > 99 ? '99+' : m.jumps}`).setPosition(cx, y + h / 2).setOrigin(0, 0.5).setVisible(true);
      cx += this.gaugeT.width + 8;
    } else {
      this.gaugeT.setVisible(false);
      this.gaugeBox = null;
    }
    const dots = m.kind === 'stack' ? m.max : 0;
    const dotsX = cx;
    cx += dots * 13;
    this.gaugeS.setVisible(false); // K-394: bỏ dãy ★ (độ thuần thục cố định cả ván, đã có ở Sách → Trấn Phái; nhãn đọc vẫn nói số sao)
    const w = cx + 4 - x;
    g.fillStyle(0x14122b, 0.93).fillRoundedRect(x, y, w, h, 14);
    g.lineStyle(2, color, 1).strokeRoundedRect(x, y, w, h, 14);
    for (let i = 0; i < dots; i++) {
      const dx = dotsX + i * 13 + 6;
      const dy = y + h / 2;
      const on = i < m.layers;
      g.fillStyle(on ? color : 0x2b2f52, 1).fillPoints([new Phaser.Geom.Point(dx, dy - 5), new Phaser.Geom.Point(dx + 5, dy), new Phaser.Geom.Point(dx, dy + 5), new Phaser.Geom.Point(dx - 5, dy)], true);
      g.lineStyle(1.5, on ? 0xffffff : 0x4a4f7a, 1).strokePoints([new Phaser.Geom.Point(dx, dy - 5), new Phaser.Geom.Point(dx + 5, dy), new Phaser.Geom.Point(dx, dy + 5), new Phaser.Geom.Point(dx - 5, dy)], true);
    }
    this.gaugeImg?.setPosition(x + 12, y + h / 2).setVisible(true);
    this.gaugeBox = { x, y, w, h };
    this.gaugeLabel = m.label;
  }

  /** Đang có hàng thẻ đội dưới khung trạng thái (tổ 2–3 bé; HUD 6 bé và chơi một mình thì không). */
  private hasStrip(): boolean {
    return !!this.team && !this.t6 && this.team.seats.length > 0;
  }

  /** QA / e2e: nhãn đọc + khung CSS của đồng hồ cỗ máy (null = đang ẩn). */
  gaugeInfo(): { label: string; rect: Rect } | null {
    const b = this.gaugeBox;
    return b ? { label: this.gaugeLabel, rect: this.toCss(this.L - 20 + b.x, this.T - 18 + b.y, b.w, b.h) } : null;
  }

  /** Phòng Thử: không mục tiêu, không bản đồ nhỏ, không đồng hồ — góc phải trên để cho nút Về Làng. */
  private hidePracticePanels() {
    for (const o of [this.objPanel, this.objective, this.goalRow, this.objHead, this.objKey, this.objBadge, this.modeText, this.mobLv, this.clockIcon, this.lanternText, this.lanternImg, this.mini?.bg, this.mini?.img, this.mini?.dot, ...(this.mini?.marks.map((m) => m.o) ?? []), this.hintText]) o?.setVisible(false);
    this.objPanel.disableInteractive();
    this.hintGfx.clear();
  }

  /** Thẻ thu gọn: tối đa 2 dòng. Có câu ngắn (Làng) thì dùng nó trước khi phải cắt «…». */
  private setFoldedGoal(full: string, short?: string) {
    this.objective.setText(full);
    if (short && this.objective.getWrappedText().length > 2) this.objective.setText(short);
    const wl = this.objective.getWrappedText();
    if (wl.length > 2) this.objective.setText(`${wl[0]}\n${wl[1]!.replace(/\s*\S?$/, '')}…`);
  }

  /**
   * Thẻ thu gọn có việc đội. Không gợi ý: việc đội hiện trọn, câu chính xuống dưới khi cả phần chữ còn trong 4 dòng (hàng hình vẫn báo chìa, cửa).
   * Có gợi ý (K-260101-417): chữ + gợi ý tối đa 5 dòng để đáy thẻ không lấn hàng vật phẩm; bỏ câu chính, rồi dòng ✓, rồi việc chưa xong từ dưới lên,
   * luôn giữ việc đầu tiên chưa xong.
   */
  private setTeamGoal(team: readonly string[], main: string, hintLines = 0) {
    const max = hintLines ? 5 : 4;
    const fits = (list: readonly string[]) => {
      this.objective.setText(list.join('\n'));
      return this.objective.getWrappedText().length + hintLines <= max;
    };
    if (fits([...team, main])) return;
    const list = [...team];
    while (!fits(list) && hintLines && list.length > 1) {
      const done = list.map((l) => l[0]).lastIndexOf('✓');
      list.splice(done >= 0 ? done : list.length - 1, 1);
    }
  }

  /** Câu nhắc phím đổi theo cách chơi đang dùng ngay lúc vẽ (K-260101-422); câu đọc to vẫn là câu gốc. */
  private say(text: string) {
    return hintText(text, controlMode(this.app.store.get().settings.touchControls));
  }

  private plazaShown = false;
  private useName: string | null = null;
  /** Đứng sát bệ thì nút Dùng mang tên «Chọn cổng» (LANG-NEN-5-VUNG-103 mục 5). */
  private namePlazaButton(on: boolean) {
    const b = document.querySelector('.tb-e');
    if (!b) return;
    this.plazaShown = on;
    if (on) this.useName = b.getAttribute('aria-label');
    const name = on ? 'Chọn cổng' : this.useName;
    if (name) b.setAttribute('aria-label', name);
    else b.removeAttribute('aria-label');
  }

  override update() {
    const w = this.maze.world;
    if (!w) return;
    this.updateGauge();
    const dom = this.hudDom;
    if (dom) {
      const gi = this.gaugeInfo();
      dom.gauge.hidden = !gi;
      if (gi) {
        // vùng chạm ≥ 44 × 44 CSS px căn giữa viên thuốc (tràn ra khe trống, không đẩy bản đồ nhỏ)
        const bw = Math.max(44, gi.rect.w);
        const unit = gi.rect.h / GAUGE_H; // px CSS mỗi đơn vị HUD
        const top = gi.rect.y + (gaugeHitTop(0, 44 / unit, this.hasStrip())) * unit;
        const css = `${HUD_HIT_CSS};left:${gi.rect.x + gi.rect.w / 2 - bw / 2}px;top:${top}px;width:${bw}px;height:44px`;
        if (dom.gauge.dataset['css'] !== css) (dom.gauge.dataset['css'] = css), (dom.gauge.style.cssText = css);
        if (dom.gauge.getAttribute('aria-label') !== gi.label) dom.gauge.setAttribute('aria-label', gi.label);
      }
      // AC-E1-3-17: chip 👾 và thẻ đội (hàng team-strip) cũng là nút ≥ 44 px có aria-label; chạm hiện hộp giải thích.
      const place = (b: HTMLButtonElement, r: Rect | null, label: string, top?: number) => {
        b.hidden = !r;
        if (!r) return;
        const css = `${HUD_HIT_CSS};left:${r.x + r.w / 2 - Math.max(22, r.w / 2)}px;top:${top ?? r.y + r.h / 2 - 22}px;width:${Math.max(44, r.w)}px;height:44px`;
        if (b.dataset['css'] !== css) (b.dataset['css'] = css), (b.style.cssText = css);
        if (b.getAttribute('aria-label') !== label) b.setAttribute('aria-label', label);
      };
      const lv = this.mobLv;
      place(dom.mob, lv ? this.toCss(lv.x - lv.width, lv.y - lv.height / 2, lv.width, lv.height) : null, lv ? `Cấp quái trong màn: ${lv.text.replace('👾', '')}` : '');
      const seats = this.team && !this.t6 ? this.team.seats : [];
      const cw = seats.length ? Math.min(150, (this.panelW - 6 * (seats.length - 1)) / seats.length) : 0;
      while (dom.cards.length < seats.length) {
        const b = dom.hitBtn('team-card');
        b.dataset['i'] = String(dom.cards.length);
        b.addEventListener('click', () => {
          const r = b.getBoundingClientRect();
          dom.show(b, { x: r.left, y: r.top, w: r.width, h: r.height }, b.getAttribute('aria-label') ?? '', '#7fe8ff');
        });
        dom.cards.push(b);
      }
      dom.cards.forEach((b, i) => {
        const seat = seats[i];
        const o = seat === undefined ? undefined : w.heroes[seat];
        const r = o ? this.toCss(this.L + i * (cw + 6), this.T + STRIP_TOP, cw, STRIP_H) : null;
        // Đáy vùng chạm = đáy thẻ, để viên đo ngay bên dưới chạm được.
        const unit = r ? r.h / STRIP_H : 1;
        const top = r ? r.y + (stripHitTop(44 / unit) - STRIP_TOP) * unit : 0;
        place(b, r, o ? `Bạn đồng đội ${i + 1}: máu ${Math.round(Math.max(0, Math.min(1, o.hp / (o.maxHp || 1))) * 100)}%` : '', top);
      });
      if (!dom.tip.hidden && (!gi || this.time.now > this.tipUntil)) {
        dom.tip.hidden = true;
        this.tipUntil = 0;
      }
    }
    const h = w.hero;
    const c = this.app.character;
    const level = c?.level ?? 1;
    this.levelText.setText(`Lv ${level}`);

    const g = this.bars.clear();
    const bar = (y: number, hgt: number, ratio: number, color: number) => {
      g.fillStyle(0x000000, 0.55).fillRoundedRect(118, y, this.barW, hgt, 4);
      g.fillStyle(color).fillRoundedRect(118, y, Math.max(0, this.barW * Math.min(1, ratio)), hgt, 4);
    };
    bar(52, 16, h.hp / h.maxHp, h.hp / h.maxHp < 0.3 ? COLORS.danger : 0x3fe07f);
    // Khiên định kỳ của bộ Vệ Binh: thanh cyan phủ lên đầu thanh máu (nhấp nháy khi sắp hết).
    if (h.gearShield > 0) {
      const left = h.gearShieldUntil - w.time;
      if (left > 1000 || Math.floor(left / 120) % 2 === 0) {
        const sw = Math.max(4, this.barW * Math.min(1, h.gearShield / h.maxHp));
        g.fillStyle(COLORS.cyan, 0.85).fillRoundedRect(118, 52, sw, 16, 4);
        g.lineStyle(2, 0xffffff, 0.9).strokeRoundedRect(118, 52, sw, 16, 4);
      }
    }
    bar(74, 10, h.mana / h.maxMana, COLORS.cyan);
    const need = c ? expToNext(this.app.content.progression, c.level) : 0;
    bar(88, 14, need ? (c?.exp ?? 0) / need : 1, COLORS.lime);
    this.expText.setText(need ? `⭐ EXP ${c?.exp ?? 0}/${need}` : '⭐ EXP đầy');
    // ⚡ chiến lực LUÔN có số: thiếu nhân vật / kho đồ (tải chậm, khách chơi chung, đổi nhân vật) hoặc tính lỗi → tính từ chỉ số anh hùng đang có.
    const items = c ? this.app.service.view(c.id)?.items : undefined;
    const key = c && items ? `c|${c.id}|${c.level}|${JSON.stringify(c.equipment)}|${c.exp}` : `h|${h.maxHp}|${h.maxMana}|${h.atk}|${h.def}|${h.speed}`;
    if (this.powerKey !== key || !this.powerText.text) {
      this.powerKey = key;
      const fromHero = () => powerOfStats({ hp: h.maxHp, mana: h.maxMana, atk: h.atk, def: h.def, speed: h.speed }, w.classKit);
      let to: number;
      try {
        to = c && items ? characterPower(this.app.content, { ...c, classKit: w.classKit, setTier: SET_TIER_LIVE }, items) : fromHero();
      } catch {
        to = fromHero();
      }
      if (!Number.isFinite(to)) to = 0;
      const from = this.powerVal;
      this.powerVal = to;
      const show = (n: number) => this.powerText.active && this.powerText.setText(`⚡ ${Math.round(n).toLocaleString('vi-VN')}`);
      this.powerTween?.remove();
      this.powerTween = undefined;
      if (from < 0 || from === to || this.app.store.get().settings.reduceMotion) {
        show(to); // lần đầu / không đổi / giảm chuyển động: nhảy thẳng số mới
        this.powerText.setColor('#FFD23F');
      } else {
        // Số đếm từ cũ → mới: xanh khi tăng, đỏ khi giảm, xong về vàng (chỉ đổi màu lúc đang đếm).
        this.powerText.setColor(to > from ? '#3DDC84' : '#FF5A5A');
        this.powerTween = this.tweens.addCounter({
          from, to, duration: 700, ease: 'Sine.easeOut',
          onUpdate: (t) => show(t.getValue() ?? to),
          onComplete: () => { show(to); if (this.powerText.active) this.powerText.setColor('#FFD23F'); this.powerTween = undefined; },
        });
      }
    }
    this.hpText.setText(h.gearShield > 0 && h.gearShieldUntil > w.time ? `${Math.ceil(h.hp)} / ${h.maxHp} (+${Math.ceil(h.gearShield)})` : `${Math.ceil(h.hp)} / ${h.maxHp}`);
    this.updateLoot(c?.gold ?? 0);
    this.keyText.setText(`× ${teamBag(w).keys}`); // kho đội: chìa của cả đội (n=1 = chìa của bé)
    this.updateSkillSlots();
    if (this.maze.party) this.updateParty();

    const quick = raceKindOf(w.level.id) === 'quick';
    const locked = quick ? w.doors.filter((d) => w.grid.get(d.tx, d.ty) === Tile.Door).length : 0;
    const full = !!this.app.store.get().settings.fullGoalText;
    const gate = w.level.id === 'village' ? (this.maze.villageGate ?? null) : undefined; // chưa tính lối → không nhắc cổng nào
    const mainFull = raceObjective(w.level.id) ?? (quick ? quickObjective(locked, w.partyKeys) : gate !== undefined ? villageObjective(this.app.content.regionById.get(gate ?? '')?.name) : w.mainObjective());
    // Chữ đầy đủ (công tắc Cài đặt) hoặc câu đọc to / aria-label; mặc định hàng icon + số (màn đua / Nhanh đã là icon sẵn).
    this.objFullText = mainFull;
    const doorsLeft = w.doors.filter((d) => w.grid.get(d.tx, d.ty) === Tile.Door).length;
    const quiz = isQuizLevel(w.level.id);
    const mainIcons = quiz ? quizIcons(w.quests.map((q) => ({ templateId: q.templateId, done: q.done, progress: q.progress, target: q.target }))) : raceObjective(w.level.id) ?? (quick ? quickObjective(locked, w.partyKeys) : goalIcons({ village: w.level.id === 'village', boss: !!w.boss?.alive, locked: doorsLeft, keys: teamBag(w).keys, ...(gate !== undefined ? { gate } : {}) }));
    // Mục tiêu dạng icon: 🔑 thay bằng khoảng trống em + hình chìa từ atlas đặt đúng chỗ (chữ không nhúng được ảnh).
    const keyAtIcon = mainIcons.includes('🔑');
    const keysNow = teamBag(w).keys;
    if (this.prevKeys >= 0 && keysNow > this.prevKeys) {
      if (this.app.store.get().settings.reduceMotion) {
        this.objPanel.setStrokeStyle(2, COLORS.gold, 1);
        this.time.delayedCall(300, () => this.objPanel.active && this.objPanel.setStrokeStyle(2, COLORS.orange, 0.6));
      } else this.tweens.addCounter({ from: 0, to: 1, duration: 150, yoyo: true, onUpdate: (t) => (this.keyPulse = t.getValue() ?? 0), onComplete: () => (this.keyPulse = 0) });
    }
    this.prevKeys = keysNow;
    const badge = w.level.id === 'village' ? villageBadge(mainIcons, gate) : undefined;
    const badgeSrc = badge && frameSource(this, 'props_village_floor', badge.frame);
    const iconsLine = badge && badgeSrc ? badge.line : keyAtIcon ? mainIcons.replace('🔑', '\u2003') : mainIcons;
    const lines = [full ? this.say(mainFull) : iconsLine];
    const chips = quiz ? [] : w.quests.map((q) => ({ done: q.step === 'Hoàn thành!', progress: q.progress, target: q.target }));
    if (!full && chips.length) lines.push(questChips(chips));
    // US-091-10 AC-4: đủ cấp mà chưa xong Thử Luyện của Trấn Phái → nhắc tên (cờ TALENT_LIVE tắt → không có).
    const trial = this.app.character && !quiz ? talentPendingRitual(this.app.content, this.app.character.classId, this.app.character.level, this.app.character.flags) : null;
    if (trial) lines.push(`📜 ${trial}`);
    const isTeam = (id: string) => this.app.content.coopQuests.some((c) => c.id === id);
    const team = full ? teamLines(w.quests, isTeam).map((l) => this.say(l)) : [];
    let lastStory = '';
    for (const q of full && !quiz ? w.quests : []) {
      if (q.storyId && isTeam(q.storyId)) continue; // đã có ở `team`, đứng trên câu chính
      const done = q.step === 'Hoàn thành!';
      const group = q.storyId ?? q.group?.id;
      if (group) {
        // Nhiệm vụ cốt truyện / hợp đồng nhiều bước: tên một lần, mỗi bước một dòng (bước khóa hiện mờ bằng dấu ▫).
        const kt = (t: string) => questKeyText(t, q.group?.templateId, w.level.regionId);
        if (group !== lastStory) {
          lastStory = group;
          lines.push(`${q.storyId ? '★' : '◆'} ${this.say(kt(q.name))}`);
        }
        const locked = !done && !!q.after?.some((id) => w.quests.find((x) => x.id === id)?.step !== 'Hoàn thành!');
        const n = q.target > 1 ? ` · ${Math.min(q.progress, q.target)}/${q.target}` : '';
        lines.push(`  ${done ? '✓' : locked ? '▫' : '◇'} ${q.templateId === 'st_chest' && q.revealed && !done ? 'Mở rương kho báu' : this.say(kt(q.goal))}${done ? '' : n}`);
        continue;
      }
      const prog = q.templateId === 'treasure' && q.revealed ? q.step : `${this.say(q.goal)} · ${Math.min(q.progress, q.target)}/${q.target}`;
      lines.push(`${done ? '✓' : '◇'} ${q.name}${done ? ' — xong' : `: ${prog}`}`);
    }
    // Khung mục tiêu (DR-03): hàng 1 luôn là icon; chữ đầy đủ (công tắc) ở hàng 2, tối đa 2 dòng khi thu gọn, chạm để mở hết.
    const open = this.objectiveOpen;
    const more = lines.length - 1;
    const sum = questSummary(chips);
    const os = this.os;
    const pad = 6 * os; // viền 2 + đệm 4 (đo lại so 0.9.2: khung gọn ≤ 70 % diện tích khi bật chữ)
    const rowH = (this.touchOn ? 28 : 30) * os; // size/goal-row 30 px (SPEC-093-D1 tokens) cho PC (phóng theo --ui-z); cảm ứng giữ 28 để không đổi bố cục 667/932/812
    const minH = 44 * (this.W / this.canvasRect.width); // vùng chạm khung mục tiêu ≥ 44 px CSS
    const cy = this.T + (full ? pad + rowH / 2 : Math.max(pad + rowH / 2, minH / 2));
    const fs1 = 20 * os;
    this.clockOn = w.hasDayNight && !isRaceTrack(w.level.id) && raceKindOf(w.level.id) !== 'quick';
    this.goalRow.setVisible(full).setFontSize(fs1).setText(full ? iconsLine : '');
    if (full) {
      this.objective.setFontSize(14 * os).setLineSpacing(-6).setWordWrapWidth(this.objW - 2 * pad);
      const short = gate !== undefined ? villageObjectiveShort(this.app.content.regionById.get(gate ?? '')?.name) : undefined;
      if (open && (more > 0 || team.length)) this.objective.setText([...team, ...lines].join('\n'));
      else if (team.length) this.setTeamGoal(team, lines[0]!, this.touchOn && this.hintText.visible && this.hintText.text ? this.hintText.getWrappedText().length : 0); // gợi ý nằm trong cùng thẻ
      else this.setFoldedGoal(lines[0]!, short); // thu gọn, hoặc không có dòng nào để mở
    } else {
      this.objective.setFontSize(fs1).setLineSpacing(6).setWordWrapWidth(this.objW - 2 * pad);
      this.objective.setText(open || more === 0 ? lines.join('\n') : `${lines[0]}  ${sum}${trial ? ' 📜' : ''}`);
    }
    this.objHead.setText(this.touchOn ? (more > 0 ? (open ? '▲' : '▼') : '') : padActive() ? '💡' : '💡 G');
    // Bề ngang: chữ bật → đủ khung; chữ tắt → co theo hàng icon (hiện gợi ý thì đủ khung để chữ gợi ý không bị bóp).
    const gap = 6 * os;
    const rightW = (this.clockOn ? 26 * os + 4 * os : 0) + (this.objHead.text ? this.objHead.width + 4 * os : 0) + (this.mobLv ? this.mobLv.width + gap : 0);
    const leftW = (this.modeText ? this.modeText.width + gap : 0) + (full ? this.goalRow.width : this.objective.width);
    const hinting = this.hintText.visible && !!this.hintText.text;
    const pw = full || hinting ? this.objW : Math.min(this.objW, Math.max(leftW + gap + rightW + 2 * pad, 90 * os));
    const ox = this.W - this.R - pw;
    // Hàng 1: từ phải qua trái = vòng ngày/đêm, mũi tên ▼/▲, chip 👾; từ trái = icon chế độ, icon mục tiêu.
    let xr = this.W - this.R - pad;
    this.ringAt = this.clockOn ? { x: xr - 13 * os, y: cy, r: 13 * os } : null;
    if (this.clockOn) xr -= 30 * os;
    this.objHead.setPosition(xr, cy);
    if (this.objHead.text) xr -= this.objHead.width + 4 * os;
    this.mobLv?.setPosition(xr, cy);
    let xl = ox + pad;
    if (this.modeText) this.modeText.setPosition(xl, cy), (xl += this.modeText.width + gap);
    const row1Y = cy - fs1 * 0.68;
    const iconT = full ? this.goalRow : this.objective;
    iconT.setPosition(xl, row1Y);
    this.placeObjKey(keyAtIcon && iconT.visible, iconT);
    this.placeObjBadge(iconT.visible ? badgeSrc : undefined, iconT);
    if (full) this.objective.setPosition(ox + pad, this.T + pad + rowH);
    let objH = Math.max(minH, full ? this.objective.y + this.objective.height - this.T + pad : Math.max(2 * pad + rowH, row1Y + this.objective.height - this.T + pad));
    const said = [...team, mainFull].join('. ');
    if (this.ariaGoal !== said) {
      this.ariaGoal = said;
      document.querySelector('[data-testid="touch-objective"]')?.setAttribute('aria-label', `Mục tiêu: ${said}`);
    }
    this.updateHint();
    // Cảm ứng: gợi ý nằm trong khung mục tiêu (giữa màn dành cho nhân vật + nút).
    if (this.touchOn) {
      this.hintText.setOrigin(0, 0).setAlign('left').setPosition(ox + 10, this.T + objH - 4);
      if (this.hintText.getData('ww') !== this.objW - 20) this.hintText.setData('ww', this.objW - 20).setWordWrapWidth(this.objW - 20);
      if (this.hintText.visible && this.hintText.text) objH += this.hintText.height + 4;
    } else {
      this.hintText.setOrigin(0.5).setAlign('center').setPosition(this.cx, this.H - this.B - 160);
      if (this.hintText.getData('ww') !== -1) this.hintText.setData('ww', -1).setWordWrapWidth(Math.min(640, this.W * 0.5));
    }
    this.objPanel.setSize(pw, objH);
    (this.objPanel.input?.hitArea as Phaser.Geom.Rectangle | undefined)?.setTo(0, 0, pw, objH);
    if (this.holdHud) this.updateHold(w);
    // Bản đồ nhỏ luôn nằm dưới khung mục tiêu (khung dài ra khi có nhiều nhiệm vụ); hàng đèn lồng 🏮 (khi sáng) nằm giữa.
    const below = this.T + this.objPanel.height + 10;
    if (this.mini) {
      const my = this.miniLeft ? this.T + 128 + 24 + this.stripH : below + (this.lanternText.text ? 26 : 4);
      this.mini.bg.setY(my - 6);
      this.mini.img.setY(my);
    }
    this.placeTouchBits();
    this.placeReloadChip();

    this.updateMinimap();
    this.updateClock();
    this.updateLantern();
    this.updateBuffRow(w);
    this.updateRoleMark(w);
    this.updateStealthMark(w);
    this.updateBossBar();
    this.updateBossCard();

    const near = h.state !== 'down' ? w.nearbyInteractable() : null;
    const LABELLED: Record<string, string> = { beacon: '', rotor: 'Xoay một nấc · ', node: 'Bật số ', spawner: 'Đóng cổng · ', anchor: 'Bật điểm neo · ' };
    const lab = near && near.kind in LABELLED ? `Nhấn E · ${LABELLED[near.kind]}${near.kind === 'node' ? `${near.spawn.data?.['order'] ?? ''} · ` : ''}${near.spawn.data?.['label'] ?? 'Tương tác'}` : '';
    let prompt = near ? (PROMPT[near.kind] ?? lab) : '';
    if (near?.kind === 'door' && doorNeedsKey(w)) prompt = `Cửa khóa — cần ${regionKeyName(w.level.regionId)}`;
    prompt = hintText(prompt, controlMode(this.app.store.get().settings.touchControls)); // IN-49
    const plaza = this.maze.plazaNear; // bệ giữa làng: không phải vật của sim
    if (plaza) prompt = hintText('Nhấn E · Chọn cổng', controlMode(this.app.store.get().settings.touchControls));
    this.prompt.setVisible(!!prompt && !this.mapOpen).setText(prompt);
    this.placePrompt();
    this.touchUi?.setInteractReady(!!near || plaza, near ? (E_LABEL[near.kind] ?? 'Dùng') : plaza ? 'Chọn' : 'Dùng'); // «Chọn cổng» dài quá nút: chữ ngắn, tên đọc đủ
    if (plaza !== this.plazaShown) this.namePlazaButton(plaza);
    this.app.coach.signal('near', near ? 1 : 0);
    this.touchUi?.setPotionCd((kind) => this.maze.potionCdFrac(kind));
    // Bé ngã → đóng bảng chọn món, không đổi lựa chọn.
    if (h.state === 'down') {
      this.maze.input2.cancelItems();
      this.touchUi?.closePick();
    }
    if (this.touchOn && this.time.now - this.potionAt > 400) {
      this.potionAt = this.time.now;
      const id = this.app.store.get().charId;
      this.refreshSlots();
      const ch = id ? this.app.service.view(id) : undefined;
      this.touchUi?.setSkillSwap(!!ch && this.maze.isVillage && kitFormIds(this.app.content, ch.character.classId, ch.character.level, ch.character.flags, kitWeaponOf(this.app.content, ch.character, ch.items)).length > 0);
    }

    if (this.showPerf) {
      const s = this.maze.perf.stats();
      this.perfText.setText(
        ` fps ${s.fps.toFixed(0)} · xử lý p95 ${s.workP95.toFixed(1)}ms · khung p95 ${s.p95.toFixed(1)}ms · p99 ${s.p99.toFixed(1)}ms · >50ms ${s.longFrames} · quái ${w.aliveEnemies} · đạn ${w.projectiles.length} · RES ${RES} · zoom ${ZOOM} · HUD ×${this.K.toFixed(2)} `,
      );
    }
    if (this.maze.isPractice) this.hidePracticePanels();
  }
}
