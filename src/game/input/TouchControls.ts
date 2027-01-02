// Lớp nút cảm ứng v2 (D4, Docs/platform/MOBILE.md) — DOM nằm trên canvas để to, đa chạm và chừa vùng tai thỏ.
// • Cần ảo nổi ở nửa trái (vòng nghỉ mờ chỉ chỗ), cụm phải: J lớn + K/L/Space xếp cung quanh J, E nổi bật khi có thứ
//   tương tác, bình máu (có số lượng) cạnh E; hàng trên giữa: Dừng · Balo · Gợi ý (đặt vào khe trống giữa hai khung HUD).
// • Vị trí tính bằng JS theo chiều cao màn (tối thiểu 52px), cỡ Nhỏ/Vừa/Lớn, độ đậm, đổi bên cho tay trái.
// • Vùng chạm phủ lên HUD: bản đồ nhỏ (chạm = bản đồ lớn) và khung mục tiêu (chạm = mở/thu) — HUD báo vị trí.
// Ghi vào InputMap — cùng đường với bàn phím.
import { FLY } from '../view/lootFly';
import { domIcon } from '@/assets/iconFrames';
export { domIcon }; // render3d chỉ được dùng lớp DOM game/input (luật phân lớp): sao choáng K-643 lấy icon qua đây
import { joystickVector } from './joystick';
import { mapEnd, mapMove, newMapGesture } from './mapGesture';
import { onSafeAreaChange, safeArea } from '@/app/safeArea';
import { TOUCH_PATHS } from './actions';
import { isPcLayout, PC_MARGIN_MAX, PC_TB_MAX } from '../viewport';
import { actLabel, type ControlMode } from '@/domain/input/controlHint';
import type { InputMap } from './InputMap';
import { isPotion, SLOT_ITEMS, type PotionKind, type SlotIndex, type SlotItem, type Slots } from '@/app/potionPick';
import { ITEM_HOLD_MS } from './holdPick';
import { HOLD_MS, HOVER_MS, hideSkillPopup, hideSkillPopupGrace, hideSkillPopupSoon, showSkillPopup, type PopupInfo } from '@/app/skillPopupApi';

export interface SlotView {
  label: string;
  /** Khung icon kỹ năng đã cắt sẵn từ atlas (null = chỉ hiện chữ phím). */
  icon: { id: string; src: CanvasImageSource; x: number; y: number; w: number; h: number } | null;
  /** Phần hồi chiêu còn lại 0..1. */
  cd: number;
  dim: boolean;
  locked: boolean;
  /** 0.9.6 US-096-6 (AC-096-6-7): hệ chiêu khắc quái đang nhắm → 1 = ▲ (sáng viền), -1 = ▽ (mờ), 0/vắng = không dấu. */
  adv?: -1 | 0 | 1;
  /** AC-103E-2-2: hình hệ của chiêu (góc trên trái); vắng / rỗng = không vẽ. */
  el?: string;
  /** P5: sắp ghép được phản ứng → nút nhấp sáng. */
  ready?: boolean;
}

export interface TouchOptions {
  size: 'S' | 'M' | 'L';
  opacity: number;
  lefty: boolean;
  haptics: boolean;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

type SlotKey = 'J' | 'K' | 'L' | 'SPACE';
type Hotspot = 'map' | 'objective' | 'status';
const SIZE_K: Record<TouchOptions['size'], number> = { S: 0.86, M: 1, L: 1.18 };
/** Cỡ nút tối thiểu (CSS px) — D4. */
export const TB_MIN = 52;

interface Callbacks {
  onPause: () => void;
  onBag: () => void;
  /** K-260101-363: bấm nút ô vật phẩm 1 (0) / 2 (1). */
  onItem: (i: SlotIndex) => void;
  /** Bé chọn món cho một ô trong bảng chọn. */
  onItemPick?: (i: SlotIndex, item: SlotItem) => void;
  onHint: () => void;
  onMap: () => void;
  onObjective: () => void;
  /** IN-32: chạm khung nhân vật → bảng nhân vật. */
  onStatus?: () => void;
  /** Nút Giúp (chỉ hiện khi chơi cùng bạn). */
  onHelp?: () => void;
  /** 📖 đổi dạng chiêu (chỉ ở làng, khi đã học dạng 2): mở thẳng bảng chọn dạng. */
  onSkillSwap?: () => void;
  /** Nội dung pop-up chiêu khi giữ nút K/L/Space (DES-SKILL-01); null = không hiện. */
  skillInfo?: (key: SlotKey) => PopupInfo | null;
}

const ITEM_LOOK: Record<SlotItem, { atlas: string; frame: string; label: string }> = {
  hp_potion: { atlas: 'icons_core', frame: 'potion_hp', label: 'Máu' },
  mana_potion: { atlas: 'icons_core', frame: 'potion_mana', label: 'Năng lượng' },
  lantern: { atlas: 'icons_ui', frame: 'lantern', label: 'Đèn lồng' },
  wind_boots: { atlas: 'icons_items', frame: 'wind_boots', label: 'Giày gió' },
  bubble_shield: { atlas: 'icons_items', frame: 'bubble_shield', label: 'Khiên bong bóng' },
};

/** Khoảng cách đáy màn của bảng chọn khi nút cảm ứng tắt (CSS px). */
const PICK_ALONE_BOTTOM = 120;

/** Dấu nhỏ 20 px trên ô / món. Bọc ngoài vì `domIcon` ghi đè class của nó khi atlas nạp xong. */
function markIcon(cls: string, frame: string) {
  const el = document.createElement('i');
  el.className = cls;
  el.setAttribute('aria-hidden', 'true');
  el.append(domIcon('icons_ui', frame, 20));
  return el;
}

function union(rs: Rect[]): Rect {
  const x0 = Math.min(...rs.map((r) => r.x));
  const y0 = Math.min(...rs.map((r) => r.y));
  const x1 = Math.max(...rs.map((r) => r.x + r.w));
  const y1 = Math.max(...rs.map((r) => r.y + r.h));
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** Ngón đặt trên bản đồ nhỏ kéo quá chừng này (CSS px) → là cần ảo, không phải chạm mở bản đồ (BUG-J-01). */

export class TouchControls {
  private root: HTMLElement;
  private zone: HTMLElement;
  private rest: HTMLElement;
  private base: HTMLElement;
  private thumb: HTMLElement;
  private slots = new Map<SlotKey, { el: HTMLElement; label: HTMLElement; canvas: HTMLCanvasElement; icon: string; cd: number }>();
  private interactEl: HTMLElement;
  private kb = new Map<string, HTMLElement>();
  private itemEls: HTMLElement[] = [];
  private itemBadges: HTMLElement[] = [];
  private pickBox!: HTMLElement;
  private pickBtns = new Map<SlotItem, { el: HTMLElement; badge: HTMLElement }>();
  /** Ô đang mở bảng (null = bảng đóng) và món đang trỏ bằng phím / D-pad. */
  private pickSlot: SlotIndex | null = null;
  private pickCur: SlotItem = 'hp_potion';
  private slotItems: Slots | null = null;
  private itemHeld = false;
  /** «Nút cảm ứng: Tắt» mà đang chơi: giữ phím / nút tay cầm vẫn mở riêng bảng chọn (PD-1187). */
  private keyPick = false;
  private pickCloseT = 0;
  private pickHoldT = 0;
  private onOutside: (e: PointerEvent) => void = () => {};
  /** Nút Giúp: chỉ có khi chơi cùng bạn (ẩn khi chơi một mình). */
  private helpEl: HTMLElement;
  private swapEl: HTMLElement;
  private swapOn = false;
  private party = false;
  private top: HTMLElement[] = [];
  private hot = new Map<Hotspot, HTMLElement>();
  private hotRects = new Map<Hotspot, Rect | null>();
  private joyPointer = -1;
  private joyR = 56;
  private origin = { x: 0, y: 0 };
  /** Điểm chạm đầu của ngón: vector cần tính từ đây, không từ đế đã bị kẹp trong màn (kẹp đáy làm "đi xuống" sẵn → đi LÊN chậm hơn). */
  private grab = { x: 0, y: 0 };
  private active = false;
  private mapOpen = false;
  private opts: TouchOptions = { size: 'M', opacity: 0.85, lefty: false, haptics: true };
  /** Khe trống trên cùng (CSS px, giữa khung trạng thái và khung mục tiêu) cho hàng Dừng/Balo/Gợi ý. */
  private topBand: { x0: number; x1: number } | null = null;
  private onResize = () => this.layout();
  private offSafeArea: () => void = () => {};
  private sa = { t: 0, r: 0, b: 0, l: 0 };
  private geo = { rest: { x: 0, y: 0, w: 0, h: 0 }, cluster: { x: 0, y: 0, w: 0, h: 0 }, top: { x: 0, y: 0, w: 0, h: 0 } };

  constructor(private input: InputMap, private cb: Callbacks, host: HTMLElement) {
    this.root = document.createElement('div');
    this.root.className = 'touch-controls';
    this.root.dataset['testid'] = 'touch-controls';
    this.root.hidden = true;
    this.root.addEventListener('contextmenu', (e) => e.preventDefault());

    this.zone = this.add('div', 'tj-zone');
    this.zone.dataset['testid'] = TOUCH_PATHS.up;
    this.rest = this.add('div', 'tj-hint');
    this.rest.innerHTML = '<i></i><i></i><i></i><i></i>';
    this.base = this.add('div', 'tj-base');
    this.thumb = this.add('div', 'tj-thumb');
    this.base.hidden = this.thumb.hidden = true;
    this.bindJoystick();
    this.guardSlotEdges();

    // Vùng chạm trên HUD (thêm sau vùng cần ảo → nằm trên, chạm không thành kéo cần).
    for (const [id, testid, label] of [
      ['map', TOUCH_PATHS.map, 'Bản đồ lớn'],
      ['objective', 'touch-objective', 'Mở/thu mục tiêu'],
      ['status', 'touch-status', 'Bảng nhân vật'],
    ] as const) {
      const el = this.button('th-hot', testid);
      el.setAttribute('aria-label', label);
      el.hidden = true;
      this.hot.set(id, el);
      if (id === 'map') this.bindMapHot(el);
      else this.hold(el, () => (id === 'status' ? this.cb.onStatus?.() : this.cb.onObjective()), () => {}, 0);
    }

    const slotDef: [SlotKey, string, string][] = [
      ['J', 'tb-j', 'J'],
      ['K', 'tb-k', 'K'],
      ['L', 'tb-l', 'L'],
      ['SPACE', 'tb-s', '␣'],
    ];
    const testids: Record<SlotKey, string> = { J: TOUCH_PATHS.attack, K: TOUCH_PATHS.skillK, L: TOUCH_PATHS.skillL, SPACE: TOUCH_PATHS.skillSpace };
    for (const [key, cls, glyph] of slotDef) {
      const el = this.button(`tb tb-skill ${cls}`, testids[key]);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 128; // K-251229-392: 64 → 128 (nút ~88 CSS px × DPR; 64 bị phóng 1,4–3× nên mờ)
      canvas.className = 'tb-icon';
      canvas.hidden = true;
      const k = document.createElement('span');
      k.className = 'tb-key';
      k.textContent = glyph;
      const label = document.createElement('span');
      label.className = 'tb-label';
      const adv = document.createElement('span');
      adv.className = 'tb-adv';
      adv.hidden = true;
      adv.setAttribute('aria-hidden', 'true');
      const elem = document.createElement('span');
      elem.className = 'tb-el';
      elem.hidden = true;
      elem.setAttribute('aria-hidden', 'true');
      el.append(canvas, k, label, adv, elem);
      this.slots.set(key, { el, label, canvas, icon: '', cd: -1 });
      if (key === 'J') this.hold(el, () => ((this.input.touch.attackHeld = true), this.input.press('attack')), () => (this.input.touch.attackHeld = false), 12);
      else this.holdSkill(el, key, 16);
      this.hoverSkill(el, key);
    }
    this.interactEl = this.button('tb tb-e', TOUCH_PATHS.interact, 'E', 'Dùng', { atlas: 'icons_ui', frame: 'interact', size: 34 });
    // Giữ nút E cạnh bạn đã ngã = cứu (đội); một chạm vẫn là tương tác như cũ.
    this.hold(this.interactEl, () => (this.input.press('interact'), (this.input.touch.interactHeld = true)), () => (this.input.touch.interactHeld = false), 14);
    const item1 = this.itemButton(0, TOUCH_PATHS.potion);
    this.helpEl = this.button('tb tb-util tb-help', TOUCH_PATHS.help, '🤝', undefined, { atlas: 'icons_ui', frame: 'help', size: 30 });
    this.helpEl.hidden = true;
    this.hold(this.helpEl, () => this.cb.onHelp?.(), () => {}, 14);
    const item2 = this.itemButton(1, TOUCH_PATHS.item2);
    this.pickBox = this.buildPick();
    this.swapEl = this.button('tb tb-util tb-swap', 'touch-skillswap', '📖', 'Đổi');
    this.swapEl.hidden = true;
    this.hold(this.swapEl, () => this.cb.onSkillSwap?.(), () => {}, 14);
    const pause = this.button('tb tb-util tb-top tb-pause', TOUCH_PATHS.pause, 'II', 'Dừng', { atlas: 'icons_ui', frame: 'hud_pause', size: 26 });
    this.hold(pause, () => this.cb.onPause(), () => {}, 8);
    const bag = this.button('tb tb-util tb-top tb-bag', TOUCH_PATHS.bag, '▣', 'Balo', { atlas: 'icons_ui', frame: 'bag', size: 26 });
    this.hold(bag, () => this.cb.onBag(), () => {}, 8);
    const hint = this.button('tb tb-util tb-top tb-hint', TOUCH_PATHS.hint, '?', 'Gợi ý', { atlas: 'icons_ui', frame: 'hint', size: 26 });
    this.hold(hint, () => this.cb.onHint(), () => {}, 8);
    this.top = [pause, bag, hint];
    // Máy tính / tay cầm: mỗi nút ghi phím hoặc nút tay cầm tương ứng (góc trên); cảm ứng thì ẩn (setHints).
    for (const [act, el] of [['interact', this.interactEl], ['potion', item1], ['lantern', item2], ['pause', pause], ['bag', bag], ['hint', hint]] as const) {
      const kb = document.createElement('span');
      kb.className = 'tb-kb';
      kb.hidden = true;
      el.append(kb);
      this.kb.set(act, kb);
    }

    host.append(this.root);
    window.addEventListener('resize', this.onResize);
    window.visualViewport?.addEventListener('resize', this.onResize);
    this.offSafeArea = onSafeAreaChange(this.onResize); // xoay 180° / vào-ra toàn màn hình: tai thỏ đổi bên
    this.layout();
  }

  private add<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string) {
    const el = document.createElement(tag);
    el.className = cls;
    this.root.append(el);
    return el;
  }

  private button(cls: string, testid: string, glyph?: string, label?: string, ico?: { atlas: string; frame: string; size: number }) {
    const el = this.add('button', cls);
    el.type = 'button';
    el.tabIndex = -1;
    el.dataset['testid'] = testid;
    if (glyph) {
      const k = document.createElement('span');
      k.className = 'tb-key';
      if (ico) k.append(domIcon(ico.atlas, ico.frame, ico.size)); // ICON-01: icon thay chữ; glyph còn làm aria-label
      else k.textContent = glyph;
      el.append(k);
    }
    if (label) {
      const l = document.createElement('span');
      l.className = 'tb-label';
      l.textContent = label;
      el.append(l);
    }
    el.setAttribute('aria-label', label ?? glyph ?? testid);
    return el;
  }

  private buzz(ms: number) {
    if (!ms || !this.opts.haptics) return;
    try {
      if (typeof navigator.vibrate === 'function') navigator.vibrate(ms);
    } catch {
      // Trình duyệt chặn rung — bỏ qua.
    }
  }

  /** SKL-UI-01: máy tính rê chuột lên nút chiêu ~0,4 s → thẻ mô tả; rời chuột hoặc bấm nút → thôi. */
  private hoverSkill(el: HTMLElement, key: SlotKey) {
    let timer = 0;
    el.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      timer = window.setTimeout(() => {
        const info = this.cb.skillInfo?.(key);
        if (!info) return;
        const r = el.getBoundingClientRect();
        showSkillPopup(info, { kind: 'above', rect: { x: r.x, y: r.y, w: r.width, h: r.height } });
      }, HOVER_MS);
    });
    el.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      window.clearTimeout(timer);
      hideSkillPopupGrace();
    });
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      window.clearTimeout(timer);
      hideSkillPopup();
    });
  }

  /**
   * Nút chiêu K/L/Space (DES-SKILL-01): chạm nhanh → ra chiêu khi nhấc ngón (như cũ); giữ ≥ HOLD_MS → hiện pop-up mô tả,
   * thả ra KHÔNG ra chiêu, game không dừng. Vòng cyan chạy quanh nút trong lúc giữ (CSS .holding).
   */
  private holdSkill(el: HTMLElement, key: Exclude<SlotKey, 'J'>, buzz: number) {
    let id = -1;
    let timer = 0;
    let shown = false;
    let downAt = 0;
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (id >= 0) return;
      id = e.pointerId;
      shown = false;
      downAt = e.timeStamp;
      try {
        el.setPointerCapture(id);
      } catch {
        /* bỏ qua */
      }
      el.classList.add('down', 'holding');
      this.buzz(buzz);
      hideSkillPopup();
      timer = window.setTimeout(() => {
        const info = this.cb.skillInfo?.(key);
        if (!info) return;
        shown = true;
        el.classList.remove('holding');
        showSkillPopup(info, { kind: 'corner', rest: this.geo.rest, cluster: this.geo.cluster, lefty: this.opts.lefty }, { hold: true });
      }, HOLD_MS);
    });
    const end = (fire: boolean) => (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = -1;
      window.clearTimeout(timer);
      el.classList.remove('down', 'holding');
      // Giữ lâu hay chạm nhanh tính theo mốc thời gian của sự kiện (không theo timer: máy chậm có thể trễ timer).
      const long = e.timeStamp - downAt >= HOLD_MS;
      if (long) {
        if (shown) hideSkillPopupSoon();
      } else {
        if (shown) hideSkillPopup();
        if (fire) this.input.press(key);
      }
    };
    el.addEventListener('pointerup', end(true));
    el.addEventListener('pointercancel', end(false));
    el.addEventListener('lostpointercapture', end(false));
  }

  /**
   * Nút "chạm thật" cho việc tốn đồ (bình máu): chỉ làm khi NHẤC ngón ngay trên nút, ngón chưa trượt xa và chưa giữ quá lâu.
   * Ngón đặt nhầm rồi lướt đi / chạm dồn trong `coolMs` thì không làm (tránh tự uống bình khi vừa đi vừa đánh).
   */
  private tap(el: HTMLElement, fire: () => unknown, buzz: number, coolMs: number) {
    let id = -1;
    let downAt = 0;
    let lastFire = -1e9;
    const clear = () => {
      id = -1;
      el.classList.remove('down');
    };
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (id >= 0) return;
      id = e.pointerId;
      downAt = e.timeStamp;
      try {
        el.setPointerCapture(id);
      } catch {
        /* bỏ qua */
      }
      el.classList.add('down');
    });
    el.addEventListener('pointerup', (e) => {
      if (e.pointerId !== id) return;
      const r = el.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      const quick = e.timeStamp - downAt <= 900;
      clear();
      if (!inside || !quick || e.timeStamp - lastFire < coolMs) return;
      this.buzz(buzz);
      if (fire() !== false) lastFire = e.timeStamp; // `false` = không dùng gì (nhấc sau khi giữ) thì không tính nghỉ
    });
    el.addEventListener('pointercancel', clear);
    el.addEventListener('lostpointercapture', (e) => e.pointerId === id && clear());
  }

  /** Nhấn giữ độc lập từng ngón (pointer capture) — vừa đi vừa đánh được. */
  private hold(el: HTMLElement, down: () => void, up: () => void, buzz: number) {
    let id = -1;
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (id >= 0) return;
      id = e.pointerId;
      try {
        el.setPointerCapture(id);
      } catch {
        /* bỏ qua */
      }
      el.classList.add('down');
      this.buzz(buzz);
      down();
    });
    const end = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = -1;
      el.classList.remove('down');
      up();
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', end);
  }

  /**
   * Bản đồ nhỏ nằm đúng chỗ ngón cái bé hay đặt (BUG-J-01): chạm ngắn không kéo → mở bản đồ lớn; đặt ngón rồi kéo quá
   * `MAP_DRAG_PX` (mapGesture.ts) → thành cần ảo (đế cần ở chỗ đặt ngón), không mở bản đồ.
   */
  private bindMapHot(el: HTMLElement) {
    let id = -1;
    let g = newMapGesture();
    let start = { x: 0, y: 0 };
    let inZone = true;
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (id >= 0) return;
      id = e.pointerId;
      g = newMapGesture();
      start = { x: e.clientX, y: e.clientY };
      // Tablet: bản đồ nhỏ ở nửa màn bên kia khung cần ảo → kéo không thành cần ảo (review F1 #2).
      const r = this.zone.getBoundingClientRect();
      inZone = start.x >= r.left && start.x <= r.right && start.y >= r.top && start.y <= r.bottom;
      try {
        el.setPointerCapture(id);
      } catch {
        /* bỏ qua */
      }
      el.classList.add('down');
    });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      const act = mapMove(g, e.clientX - start.x, e.clientY - start.y, this.joyPointer >= 0, inZone);
      if (act === 'move') return this.move(e);
      if (g.moved) el.classList.remove('down');
      if (act !== 'joystick') return;
      this.beginJoystick(id, start.x, start.y);
      this.move(e);
    });
    const end = (e: PointerEvent, tap: boolean) => {
      if (e.pointerId !== id) return;
      id = -1;
      el.classList.remove('down');
      const act = mapEnd(g, tap);
      if (act === 'release' && this.joyPointer === e.pointerId) this.releaseJoystick();
      else if (act === 'map') this.cb.onMap();
      g = newMapGesture();
    };
    el.addEventListener('pointerup', (e) => end(e, true));
    el.addEventListener('pointercancel', (e) => end(e, false));
    el.addEventListener('lostpointercapture', (e) => end(e, false));
  }

  /**
   * K-260101-453: Chromium «chỉnh đích chạm» giao cho nút ô vật phẩm / ⇄ cả ngón đặt sát mép NGOÀI nút (đo được tới ~10 px).
   * Toạ độ vẫn là chỗ ngón thật, nên chạm ngoài hộp nút thì nút không nhận: trong vùng cần ảo thì giao cho cần, ngoài vùng thì bỏ.
   */
  private guardSlotEdges() {
    const inside = (el: Element, e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    };
    this.root.addEventListener('pointerdown', (e) => {
      const btn = (e.target as Element).closest('.tb-item, .tb-swap');
      if (!btn || e.pointerType === 'mouse' || inside(btn, e)) return;
      e.stopPropagation(); // nút (và bộ hẹn giữ mở bảng) không thấy lần chạm này
      e.preventDefault();
      this.closePick(); // chạm ra ngoài thì đóng bảng chọn món như mọi chỗ khác
      if (inside(this.zone, e)) this.startStick(e);
    }, true);
  }

  private startStick(e: PointerEvent) {
    e.preventDefault();
    if (this.joyPointer >= 0) return;
    try {
      this.zone.setPointerCapture(e.pointerId);
    } catch {
      /* bỏ qua */
    }
    this.beginJoystick(e.pointerId, e.clientX, e.clientY);
    this.move(e);
  }

  private bindJoystick() {
    const z = this.zone;
    z.addEventListener('pointerdown', (e) => this.startStick(e));
    z.addEventListener('pointermove', (e) => e.pointerId === this.joyPointer && this.move(e));
    const end = (e: PointerEvent) => e.pointerId === this.joyPointer && this.releaseJoystick();
    z.addEventListener('pointerup', end);
    z.addEventListener('pointercancel', end);
    z.addEventListener('lostpointercapture', end);
  }

  /** Đặt đế cần ảo tại (x, y) cho ngón `pointerId`. */
  private beginJoystick(pointerId: number, cx: number, cy: number) {
    this.joyPointer = pointerId;
    const z = this.zone;
    // Đế cần nổi theo ngón, nhưng không tràn ra ngoài mép màn hình.
    const r = z.getBoundingClientRect();
    const R = this.joyR;
    const m = this.sa; // đế cần không chui vào tai thỏ / thanh home
    const x0 = Math.max(r.left, m.l) + R + 8;
    const x1 = Math.min(r.right, window.innerWidth - m.r) - R - 8;
    const y0 = Math.max(r.top, m.t) + R + 8;
    const y1 = Math.min(r.bottom, window.innerHeight - m.b) - R - 8;
    this.origin = { x: Math.max(x0, Math.min(x1, cx)), y: Math.max(y0, Math.min(y1, cy)) };
    this.grab = { x: cx, y: cy };
    this.place(this.base, this.origin.x, this.origin.y);
    this.place(this.thumb, this.origin.x, this.origin.y);
    this.base.hidden = this.thumb.hidden = false;
    this.rest.classList.add('used');
    this.input.touch.active = true;
  }

  private move(e: { clientX: number; clientY: number }) {
    const R = this.joyR;
    let dx = e.clientX - this.grab.x;
    let dy = e.clientY - this.grab.y;
    const len = Math.hypot(dx, dy);
    if (len > R) {
      dx = (dx / len) * R;
      dy = (dy / len) * R;
    }
    this.place(this.thumb, this.origin.x + dx, this.origin.y + dy);
    const v = joystickVector(dx, dy, R);
    this.input.touch.mx = v.mx;
    this.input.touch.my = v.my;
  }

  private place(el: HTMLElement, x: number, y: number) {
    el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
  }

  private releaseJoystick() {
    this.joyPointer = -1;
    this.input.touch.active = false;
    this.input.touch.mx = this.input.touch.my = 0;
    this.base.hidden = this.thumb.hidden = true;
    this.rest.classList.remove('used');
  }

  /** Lề nút = vùng an toàn (tai thỏ / thanh home / lỗ camera, nguồn chung `safeArea()`) + khoảng thở tối thiểu. */
  private margins() {
    const v = safeArea();
    let m = Math.max(1, Math.min(window.innerWidth, window.innerHeight) / 430); // D11: lề phóng theo cạnh ngắn (điện thoại 430 → ×1)
    if (isPcLayout()) m = Math.min(m, PC_MARGIN_MAX); // DR-05
    return { t: Math.max(8 * m, v.t + 4), r: Math.max(14 * m, v.r + 6), b: Math.max(12 * m, v.b + 4), l: Math.max(14 * m, v.l + 6) };
  }

  private box(el: HTMLElement, cx: number, cy: number, size: number): Rect {
    const r = { x: Math.round(cx - size / 2), y: Math.round(cy - size / 2), w: Math.round(size), h: Math.round(size) };
    el.style.width = el.style.height = `${r.w}px`;
    el.style.left = `${r.x}px`;
    el.style.top = `${r.y}px`;
    return r;
  }

  /** Đặt vị trí mọi nút theo cỡ màn + cài đặt (gọi khi đổi cỡ / xoay / đổi cài đặt). */
  layout() {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const sa = (this.sa = this.margins());
    const k = SIZE_K[this.opts.size] ?? 1;
    // Theo chiều cao màn; cửa sổ hẹp (iPad Split View/Stage Manager) thì theo chiều ngang để hai cụm không chạm nhau.
    let tb = Math.max(TB_MIN, Math.min(H, W / (4 / 3)) * 0.15 * k); // D11: không còn trần 96px — iPad/web phóng theo cạnh ngắn như điện thoại
    if (isPcLayout()) tb = Math.min(tb, PC_TB_MAX); // DR-05: nút ≤ 88 px trên PC
    const J = tb * 1.5;
    const gap = Math.max(6, tb * 0.12);
    const side = this.opts.lefty ? -1 : 1; // 1: cụm đánh bên phải
    const jx = side > 0 ? W - sa.r - J / 2 : sa.l + J / 2;
    const jy = H - sa.b - J / 2;
    const r = J / 2 + tb / 2 + gap + 6; // +6: K/L/␣ cách nhau ≥ 6 px (trước 2–3 px)
    // Góc tính từ chiều sang phải, ngược chiều kim đồng hồ (180° = bên trái J); tay trái thì lật ngang.
    const at = (deg: number) => ({ x: jx + side * r * Math.cos((deg * Math.PI) / 180), y: jy - r * Math.sin((deg * Math.PI) / 180) });
    this.root.style.setProperty('--tb', `${tb}px`);
    this.root.style.setProperty('--ico-k', String(Math.max(1, Math.round((tb / 56) * 100) / 100))); // icon trong nút phóng theo cỡ nút (56 px = nút điện thoại ngang)
    this.root.style.setProperty('--tb-alpha', String(Math.max(0.35, Math.min(1, this.opts.opacity))));
    this.root.classList.toggle('lefty', this.opts.lefty);

    const rs: Rect[] = [this.box(this.slots.get('J')!.el, jx, jy, J)];
    const K = at(180);
    const L = at(135);
    const S = at(90);
    rs.push(this.box(this.slots.get('K')!.el, K.x, K.y, tb));
    rs.push(this.box(this.slots.get('L')!.el, L.x, L.y, tb));
    rs.push(this.box(this.slots.get('SPACE')!.el, S.x, S.y, tb));
    // E: bên ngoài K, cùng hàng đáy, to hơn chút để dễ thấy.
    const E = tb * 1.08;
    const ex = K.x - side * (tb / 2 + gap + E / 2);
    rs.push(this.box(this.interactEl, ex, jy + (J - E) / 2 - tb * 0.08, E));
    // Bình máu: ngay trên E (trong tầm ngón cái, không đè cung K/L/Space).
    const P = Math.max(TB_MIN, tb * 0.9);
    const potionY = jy + (J - E) / 2 - tb * 0.08 - E / 2 - gap - P / 2;
    // DR-20 (DQ-5): khổ hẹp (≤ 700 px, hoặc ≤ 820 px khi có vùng an toàn bên) → Máu + đèn thành hàng trên cụm nút, mép ngoài thẳng nút ␣, Máu ngoài cùng; không nằm giữa vùng chơi.
    const narrow = side > 0 && (W <= 700 || (W <= 820 && sa.l + sa.r > 0)); // tay trái: cụm ở góc trái dưới bản đồ nhỏ + khung HUD → giữ chỗ cũ (spec chỉ định mép phải)
    const rowY = S.y - tb / 2 - 10 - P / 2;
    const rowEdge = S.x + (side * tb) / 2;
    const px = narrow ? rowEdge - (side * P) / 2 : ex;
    const py = narrow ? rowY : potionY;
    rs.push(this.box(this.itemEls[0]!, px, py, P));
    // Nút Giúp (chỉ đội): cột ngay trên bình máu, cùng x — ngoài cung K/L/Space, ngoài cần ảo, dưới hàng Dừng/Balo/Gợi ý. ≥ 56 px.
    const HB = Math.max(56, tb);
    const hr = this.box(this.helpEl, ex, potionY - P / 2 - gap - HB / 2, HB);
    if (this.party) rs.push(hr);
    // Ô vật phẩm 2: cùng hàng ô 1, phía ngoài (xa cung kỹ năng, chưa tới nửa màn của cần ảo). ≥ 52 px, luôn hiện.
    rs.push(this.box(this.itemEls[1]!, narrow ? px - side * (P + 8) : ex - side * (P / 2 + gap + P / 2), py, P));
    // 📖 đổi dạng chiêu (chỉ làng): ngay trên đèn lồng, cùng cột, ngoài cung K/L/Space.
    const sr = this.box(this.swapEl, ex - side * (P / 2 + gap + P / 2), potionY - P - gap, P);
    if (this.swapOn) rs.push(sr);
    this.geo.cluster = union(rs);

    // Hàng trên: Dừng · Balo · Gợi ý — trong khe trống giữa hai khung HUD (HUD báo), mặc định giữa màn.
    const n = this.top.length;
    const band = this.topBand ?? { x0: W * 0.3, x1: W * 0.7 };
    const U = Math.max(TB_MIN, Math.min(tb, (band.x1 - band.x0 - (n - 1) * gap) / n));
    const rowW = n * U + (n - 1) * gap;
    let x0 = (band.x0 + band.x1) / 2 - rowW / 2;
    x0 = Math.max(sa.l, Math.min(W - sa.r - rowW, x0));
    this.geo.top = union(this.top.map((el, i) => this.box(el, x0 + U / 2 + i * (U + gap), sa.t + U / 2, U)));

    // Cần ảo: nửa màn phía còn lại; vòng nghỉ ở góc dưới.
    const zoneW = W * 0.5;
    this.zone.style.left = side > 0 ? '0px' : `${W - zoneW}px`;
    this.zone.style.width = `${zoneW}px`;
    this.zone.style.top = '0px';
    this.zone.style.height = `${H}px`;
    this.joyR = tb * 0.95;
    const ring = this.joyR * 2;
    const rx = side > 0 ? sa.l + 12 + ring / 2 : W - sa.r - 12 - ring / 2;
    this.geo.rest = this.box(this.rest, rx, H - sa.b - 6 - ring / 2, ring);
    // Khe trống đáy màn giữa vòng cần ảo và cụm nút → CSS đặt thông báo nhanh (toast) vào đây, không đè nút.
    // Bàn phím/tay cầm: cần ảo ẩn → khe thông báo trải từ mép màn tới cụm nút (trước: vẫn chừa chỗ vòng cần ảo → thông báo thành cột hẹp từng chữ một dòng).
    const joy = this.root.dataset['mode'] === 'touch' ? this.geo.rest : { x: side > 0 ? 0 : W - sa.r - 8, y: 0, w: side > 0 ? sa.l - 8 : sa.r + 8, h: 0 };
    const left = side > 0 ? joy : this.geo.cluster;
    const right = side > 0 ? this.geo.cluster : joy;
    const de = document.documentElement.style;
    de.setProperty('--tc-free-l', `${Math.round(left.x + left.w + 8)}px`);
    de.setProperty('--tc-free-r', `${Math.round(W - right.x + 8)}px`);
    this.base.style.width = this.base.style.height = `${ring}px`;
    this.thumb.style.width = this.thumb.style.height = `${Math.round(tb * 0.9)}px`;
    this.placeHotspots();
  }

  private placeHotspots() {
    for (const [id, el] of this.hot) {
      const r = this.hotRects.get(id);
      el.hidden = !r || this.mapOpen;
      if (!r) continue;
      el.style.left = `${Math.round(r.x)}px`;
      el.style.top = `${Math.round(r.y)}px`;
      el.style.width = `${Math.round(r.w)}px`;
      el.style.height = `${Math.round(r.h)}px`;
    }
  }

  /** Cài đặt người chơi (cỡ/độ đậm/tay trái/rung). */
  setOptions(o: TouchOptions) {
    if (o.size === this.opts.size && o.opacity === this.opts.opacity && o.lefty === this.opts.lefty && o.haptics === this.opts.haptics) return;
    const relayout = o.size !== this.opts.size || o.lefty !== this.opts.lefty;
    this.opts = { ...o };
    if (relayout) this.layout();
    else this.root.style.setProperty('--tb-alpha', String(Math.max(0.35, Math.min(1, o.opacity))));
  }

  get lefty() {
    return this.opts.lefty;
  }

  /** HUD báo khe trống trên cùng (CSS px) để đặt hàng Dừng/Balo/Gợi ý không đè khung. */
  setTopBand(band: { x0: number; x1: number } | null) {
    const same = band && this.topBand && Math.abs(band.x0 - this.topBand.x0) < 1 && Math.abs(band.x1 - this.topBand.x1) < 1;
    if (same || (!band && !this.topBand)) return;
    this.topBand = band;
    this.layout();
  }

  /** HUD báo vị trí (CSS px) bản đồ nhỏ / khung mục tiêu để phủ vùng chạm; null = ẩn. */
  setHotspot(id: Hotspot, r: Rect | null) {
    const cur = this.hotRects.get(id);
    if (cur === r || (cur && r && Math.abs(cur.x - r.x) < 1 && Math.abs(cur.y - r.y) < 1 && Math.abs(cur.w - r.w) < 1 && Math.abs(cur.h - r.h) < 1)) return;
    this.hotRects.set(id, r);
    this.placeHotspots();
  }

  /** Hình học lớp nút (CSS px, tính sẵn ở layout — không đọc DOM): vòng nghỉ cần ảo, cụm nút đánh, hàng nút trên. */
  geometry(): { rest: Rect; cluster: Rect; top: Rect; lefty: boolean } {
    return { ...this.geo, lefty: this.opts.lefty };
  }

  /** Khung (CSS px) các nút đang hiện — HUD tránh đặt bản đồ/chữ dưới các nút này, test kiểm chồng lấn. */
  buttonRects(): { id: string; r: Rect }[] {
    return [...this.root.querySelectorAll<HTMLElement>('.tb, .tj-hint')]
      .filter((el) => !el.hidden)
      .map((el) => {
        const b = el.getBoundingClientRect();
        return { id: el.dataset['testid'] ?? el.className, r: { x: b.left, y: b.top, w: b.width, h: b.height } };
      });
  }

  /** #63: khung (CSS px) nút Balo — đích của món bay; null = nút đang ẩn. */
  bagRect(): Rect | null {
    const el = this.root.querySelector<HTMLElement>('.tb-bag');
    const b = el?.getBoundingClientRect();
    return b && b.width > 0 ? { x: b.left, y: b.top, w: b.width, h: b.height } : null;
  }

  /** #63: nảy một nhịp khi món tới; chỉ phóng hình bên trong, vùng chạm giữ nguyên. */
  bumpBag() {
    this.root.querySelector('.tb-bag .tb-key')?.animate?.([{ scale: '1' }, { scale: '1.08' }, { scale: '1' }], FLY.bumpMs - 20);
  }

  /** Màn bản đồ to mở: ẩn mọi nút (đóng bằng ✕ của màn đó). */
  setMapOpen(on: boolean) {
    if (on === this.mapOpen) return;
    this.mapOpen = on;
    this.root.classList.toggle('map-open', on);
    if (on) {
      this.releaseJoystick();
      this.input.touch.attackHeld = false;
      this.closePick();
    }
    this.placeHotspots();
  }

  /** Nhãn phím theo chế độ điều khiển: bàn phím → J K L ␣ E H Esc Tab G; tay cầm → nút theo loại; cảm ứng → không chữ phím (PD-562), cần ảo hiện. */
  setHints(mode: ControlMode) {
    const changed = this.root.dataset['mode'] !== mode;
    this.root.dataset['mode'] = mode;
    if (changed) this.layout(); // khe thông báo phụ thuộc cần ảo có hiện hay không
    for (const [key, act, glyph] of [['J', 'attack', 'J'], ['K', 'K', 'K'], ['L', 'L', 'L'], ['SPACE', 'SPACE', '␣']] as const) {
      const k = this.slots.get(key)!.el.querySelector('.tb-key')!;
      const t = mode === 'touch' ? '' : actLabel(act, mode) || glyph; // PD-562: cảm ứng không in J/K/L/␣
      if (k.textContent !== t) k.textContent = t;
    }
    for (const [act, el] of this.kb) {
      const t = actLabel(act, mode);
      el.hidden = !t;
      if (el.textContent !== t) el.textContent = t;
    }
  }

  /** Hiện/ẩn (ẩn khi có bảng che: tạm dừng, balo, hội thoại…) — ẩn thì nhả mọi ngón. */
  setActive(on: boolean) {
    if (on === this.active) return;
    this.closePick();
    this.active = on;
    this.root.hidden = !on;
    document.body.classList.toggle('touch-on', on);
    if (on) this.layout();
    else {
      clearTimeout(this.pickHoldT);
      this.closePick();
      this.releaseJoystick();
      this.input.touch.attackHeld = false;
      this.input.touch.interactHeld = false;
      for (const s of this.slots.values()) s.el.classList.remove('down');
    }
  }

  setSlot(key: SlotKey, v: SlotView) {
    const s = this.slots.get(key)!;
    if (this.root.dataset['mode'] !== 'touch' && s.label.textContent !== v.label) s.label.textContent = v.label;
    s.el.classList.toggle('dim', v.dim);
    s.el.classList.toggle('locked', v.locked);
    const adv = v.locked ? 0 : (v.adv ?? 0);
    s.el.classList.toggle('adv-up', adv > 0);
    s.el.classList.toggle('adv-down', adv < 0);
    const elIcon = v.locked ? '' : (v.el ?? '');
    const elEl = s.el.querySelector<HTMLElement>('.tb-el')!;
    s.el.classList.toggle('has-el', !!elIcon);
    s.el.classList.toggle('react-ready', !v.locked && !!v.ready);
    elEl.hidden = !elIcon;
    if (elEl.textContent !== elIcon) elEl.textContent = elIcon;
    const advEl = s.el.querySelector<HTMLElement>('.tb-adv')!;
    advEl.hidden = adv === 0;
    const advTxt = adv > 0 ? '▲' : adv < 0 ? '▽' : '';
    if (advEl.textContent !== advTxt) advEl.textContent = advTxt;
    if (this.root.dataset['mode'] === 'touch') {
      // PD-562: nút khoá = 🔒 + số cấp mở (nghi thức = 📜), không chữ phím.
      const lv = /(\d+)/.exec(v.label)?.[1];
      const shown = v.locked ? (v.label === 'Nghi thức' ? '📜' : lv ?? v.label) : v.label;
      if (s.label.textContent !== shown) s.label.textContent = shown;
      const kt = s.el.querySelector('.tb-key')!;
      const want = v.locked ? '🔒' : '';
      if (kt.textContent !== want) kt.textContent = want;
    }
    const aria = v.locked ? (v.label === 'Nghi thức' ? 'Khoá · làm nghi thức' : /(\d+)/.test(v.label) ? `Khoá · mở ở cấp ${/(\d+)/.exec(v.label)![1]}` : 'Khoá') : (s.el.dataset['testid'] ?? '');
    if (s.el.getAttribute('aria-label') !== aria) s.el.setAttribute('aria-label', aria);
    const cd = Math.round(v.cd * 360);
    if (cd !== s.cd) {
      s.cd = cd;
      s.el.style.setProperty('--cd', `${cd}deg`);
      s.el.classList.toggle('cooling', cd > 0);
    }
    const id = v.icon?.id ?? '';
    if (id !== s.icon) {
      s.icon = id;
      s.canvas.hidden = !v.icon;
      s.el.classList.toggle('has-icon', !!v.icon);
      if (v.icon) {
        const g = s.canvas.getContext('2d')!;
        g.clearRect(0, 0, 128, 128);
        g.drawImage(v.icon.src, v.icon.x, v.icon.y, v.icon.w, v.icon.h, 0, 0, 128, 128);
      }
    }
  }

  /** Có thứ để tương tác gần đó → nút E sáng, to lên; nhãn ngắn theo việc (Mở/Nói/Gạt…). */
  setInteractReady(on: boolean, label = 'Dùng') {
    this.interactEl.classList.toggle('ready', on);
    const l = this.interactEl.querySelector('.tb-label')!;
    const want = on ? label : 'Dùng';
    if (l.textContent !== want) l.textContent = want;
  }

  /** Bật/tắt nút Giúp (chỉ khi đang chơi cùng bạn). */
  setParty(on: boolean) {
    if (on === this.party) return;
    this.party = on;
    this.helpEl.hidden = !on;
    this.layout();
  }

  /** Trạng thái nút Giúp: sáng khi có bạn trong tầm thiếu máu và còn bình; xám kèm biểu tượng lý do; `cd` = phần hồi chiêu còn lại 0..1. */
  setHelp(ready: boolean, glyph: string, cd: number) {
    this.helpEl.classList.toggle('dim', !ready);
    this.helpEl.classList.toggle('ready', ready);
    const k = this.helpEl.querySelector('.tb-key')!;
    // ICON-01 #15: glyph mặc định 🤝 = icon `help`; glyph lý do (xám) vẫn là ký tự.
    const asIcon = glyph === '🤝';
    if (asIcon) {
      if (!k.querySelector('.icon')) k.replaceChildren(domIcon('icons_ui', 'help', 30));
    } else if (k.textContent !== glyph || k.querySelector('.icon')) k.textContent = glyph;
    const deg = Math.round(Math.max(0, Math.min(1, cd)) * 360);
    this.helpEl.style.setProperty('--cd', `${deg}deg`);
    this.helpEl.classList.toggle('cooling', deg > 0);
  }

  /** Nút ô vật phẩm: nhấc ngón ngay trên nút mới dùng (HOTFIX-0421), nghỉ 0,6 s giữa hai lần; giữ thì mở bảng, không dùng. */
  private itemButton(i: SlotIndex, testid: string) {
    const el = this.button(`tb tb-util tb-item ${i ? 'tb-lantern' : 'tb-potion'}`, testid, '✚', undefined, { atlas: 'icons_core', frame: 'potion_hp', size: 30 });
    const badge = document.createElement('b');
    badge.className = 'tb-badge';
    badge.hidden = true;
    // Dấu «đổi được».
    const chg = markIcon('tb-chg', 'slot_swap');
    el.append(badge, chg);
    this.tap(el, () => (this.itemHeld ? (this.itemHeld = false) : this.cb.onItem(i)), 14, 600);
    el.hidden = i === 1; // hiện khi HUD báo món (setSlots); bản 3D không gọi
    this.itemEls[i] = el;
    this.itemBadges[i] = badge;
    return el;
  }

  /** Bảng chọn món (nút ≥ 52 px, hình + số). Mở: rê chuột / giữ nút / giữ phím; đóng: chọn xong, chạm ra ngoài, chuột rời. */
  private buildPick() {
    const box = this.add('div', 'tb-item-pick');
    box.dataset['testid'] = 'touch-potion-pick'; // giữ testid cũ của bảng bình
    box.hidden = true;
    for (const item of SLOT_ITEMS) {
      const el = document.createElement('button');
      el.type = 'button';
      el.tabIndex = -1;
      el.className = 'tb-pp';
      el.dataset['testid'] = `touch-potion-pick-${item.replace('_potion', '')}`;
      el.setAttribute('aria-label', ITEM_LOOK[item].label);
      el.append(domIcon(ITEM_LOOK[item].atlas, ITEM_LOOK[item].frame, 34));
      const badge = document.createElement('b');
      badge.className = 'tb-badge';
      // Dấu «đang gắn»: CSS chỉ hiện ở món có lớp `on`.
      el.append(badge, markIcon('tb-on', 'slot_on'));
      el.addEventListener('click', () => this.choose(item));
      box.append(el);
      this.pickBtns.set(item, { el, badge });
    }
    // Máy tính: rê chuột lên nút (hoặc lên bảng) thì mở; rời thì đóng sau một nhịp.
    const stay = (e: PointerEvent) => e.pointerType === 'mouse' && clearTimeout(this.pickCloseT);
    const leave = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(this.pickCloseT);
      this.pickCloseT = window.setTimeout(() => this.closePick(), 350);
    };
    box.addEventListener('pointerenter', stay);
    box.addEventListener('pointerleave', leave);
    this.itemEls.forEach((el, i) => {
      el.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse') return;
        clearTimeout(this.pickCloseT);
        this.openPick(i as SlotIndex);
      });
      el.addEventListener('pointerleave', leave);
      // Cảm ứng: giữ ≥ 0,5 s thì mở (nhấc ngón không dùng món).
      el.addEventListener('pointerdown', (e) => {
        this.itemHeld = false;
        if (e.pointerType === 'mouse') return;
        clearTimeout(this.pickHoldT);
        this.pickHoldT = window.setTimeout(() => {
          this.itemHeld = true;
          this.openPick(i as SlotIndex);
        }, ITEM_HOLD_MS);
      });
      const stopHold = () => clearTimeout(this.pickHoldT);
      el.addEventListener('pointerup', stopHold);
      el.addEventListener('pointercancel', stopHold);
    });
    this.onOutside = (e) => {
      const t = e.target as Node | null;
      if (this.pickSlot !== null && t && !box.contains(t) && !this.itemEls.some((el) => el.contains(t))) this.closePick();
    };
    window.addEventListener('pointerdown', this.onOutside);
    return box;
  }

  openPick(i: SlotIndex) {
    if (!(this.active || this.keyPick) || this.mapOpen || !this.slotItems || this.pickSlot === i) return;
    const alone = !this.active;
    if (alone) {
      this.root.classList.add('pick-only');
      this.root.hidden = false;
    }
    this.pickSlot = i;
    this.setCursor(this.slotItems[i]);
    this.markPick();
    this.pickBox.hidden = false;
    const r = this.itemEls[i]!.getBoundingClientRect();
    const rr = this.root.getBoundingClientRect();
    const w = this.pickBox.offsetWidth;
    const h = this.pickBox.offsetHeight;
    if (alone) {
      // Không có nút để bám: giữa màn, trên hàng ô kỹ năng của HUD.
      this.pickBox.style.left = `${Math.round((rr.width - w) / 2)}px`;
      this.pickBox.style.top = `${Math.round(rr.height - this.sa.b - h - PICK_ALONE_BOTTOM)}px`;
      return;
    }
    // Nằm ngay TRÊN hàng hai nút (không đè J/K/L/␣, E ở dưới); hết chỗ thì xuống dưới. Mép ngoài thẳng nút đang mở, kẹp trong màn.
    const x = this.opts.lefty ? r.left - rr.left : r.right - rr.left - w;
    const y = r.top - rr.top - h - 6;
    this.pickBox.style.left = `${Math.round(Math.max(this.sa.l, Math.min(rr.width - this.sa.r - w, x)))}px`;
    this.pickBox.style.top = `${Math.round(y >= this.sa.t ? y : r.bottom - rr.top + 6)}px`;
  }

  /** Phím ← → / D-pad trong lúc giữ: trỏ món kế. */
  movePick(dir: -1 | 1) {
    if (this.pickSlot === null) return;
    const n = SLOT_ITEMS.length;
    this.setCursor(SLOT_ITEMS[(SLOT_ITEMS.indexOf(this.pickCur) + dir + n) % n]!);
  }

  /** Nhả phím / nút tay cầm của ô `i`: chốt món đang trỏ. */
  commitPick(i: SlotIndex) {
    if (this.pickSlot === i) this.choose(this.pickCur);
  }

  closePick() {
    clearTimeout(this.pickCloseT);
    this.pickSlot = null;
    this.pickBox.hidden = true;
    if (this.root.classList.contains('pick-only')) {
      this.root.classList.remove('pick-only');
      this.root.hidden = !this.active;
    }
  }

  setKeyPick(on: boolean) {
    if (on === this.keyPick) return;
    this.keyPick = on;
    if (!on && !this.active) this.closePick();
  }

  private choose(item: SlotItem) {
    const i = this.pickSlot;
    if (i === null) return;
    if (this.slotItems?.[i] !== item) this.cb.onItemPick?.(i, item);
    this.closePick();
  }

  private setCursor(item: SlotItem) {
    this.pickCur = item;
    this.pickBtns.forEach((b, k) => b.el.classList.toggle('cur', k === item));
  }

  private markPick() {
    const on = this.pickSlot === null ? null : this.slotItems?.[this.pickSlot];
    this.pickBtns.forEach((b, k) => b.el.classList.toggle('on', k === on));
  }

  /** Món ở hai ô + số lượng từng món (−1 = không rõ). Hết món / đèn đang sáng → nút mờ, vẫn hiện, bảng vẫn mở được. */
  setSlots(slots: Slots, qty: Record<string, number>, lit: boolean) {
    this.slotItems = slots;
    this.itemEls[1]!.hidden = false;
    const text = (n: number) => (n < 0 ? '' : n > 99 ? '99+' : String(n));
    slots.forEach((item, i) => {
      const el = this.itemEls[i]!;
      if (el.dataset['item'] !== item) {
        el.dataset['item'] = item;
        el.querySelector('.tb-key')?.replaceChildren(domIcon(ITEM_LOOK[item].atlas, ITEM_LOOK[item].frame, 30));
        el.setAttribute('aria-label', ITEM_LOOK[item].label);
        if (isPotion(item)) el.dataset['potionKind'] = item;
        else delete el.dataset['potionKind'];
      }
      const n = qty[item] ?? 0;
      this.itemBadges[i]!.hidden = n < 0;
      this.itemBadges[i]!.textContent = text(n);
      this.itemBadges[i]!.classList.toggle('zero', n === 0);
      el.classList.toggle('dim', n === 0 || (item === 'lantern' && lit));
    });
    this.pickBtns.forEach((b, k) => {
      const n = qty[k] ?? 0;
      b.badge.textContent = text(n);
      b.badge.classList.toggle('zero', n === 0);
      b.el.classList.toggle('dim', n === 0);
    });
    this.markPick();
  }

  /** Vòng hồi bình (0..1 phần còn lại theo loại), hiện ở mọi ô đang gắn bình. */
  setPotionCd(cdOf: (kind: PotionKind) => number) {
    const rings: [HTMLElement, PotionKind | undefined][] = this.itemEls.map((el) => [el, el.dataset['potionKind'] as PotionKind | undefined]);
    for (const [item, b] of this.pickBtns) if (isPotion(item)) rings.push([b.el, item]);
    for (const [el, kind] of rings) {
      const deg = kind ? Math.round(Math.max(0, Math.min(1, cdOf(kind))) * 360) : 0;
      if (el.dataset['cdDeg'] === String(deg)) continue;
      el.dataset['cdDeg'] = String(deg);
      el.style.setProperty('--cd', `${deg}deg`);
      el.classList.toggle('cooling', deg > 0);
    }
  }

  /** 📖 chỉ hiện ở làng khi bé đã học ít nhất 1 dạng 2. */
  setSkillSwap(on: boolean) {
    if (on === this.swapOn) return;
    this.swapOn = on;
    this.swapEl.hidden = !on;
    this.layout();
  }

  destroy() {
    this.setActive(false);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('pointerdown', this.onOutside);
    window.visualViewport?.removeEventListener('resize', this.onResize);
    this.offSafeArea();
    document.documentElement.style.removeProperty('--tc-free-l');
    document.documentElement.style.removeProperty('--tc-free-r');
    this.root.remove();
  }
}
