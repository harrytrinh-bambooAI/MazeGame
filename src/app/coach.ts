// "Bé học chơi": hướng dẫn bằng hình, từng bước, lần đầu vào mê cung. Chạy theo trạng thái game thật:
// MazeScene/HudScene/App báo tín hiệu (đi được bao xa, đã đánh, đã dùng kỹ năng…) → bước nào làm xong thì hiện dấu tích
// rồi sang bước kế. Bỏ qua luôn được; lớp phủ không chặn nút thật (xem src/ui/coach.tsx).
import { createStore, type Store } from './store';

export type CoachStep = 'move' | 'attack' | 'skill' | 'bag' | 'equip' | 'interact';

/** Thứ tự các bước; 'skill' chỉ hiện khi đã có kỹ năng mở khóa; 'equip' (mặc đồ trong balo) chỉ khi lúc mở balo có
 * món mặc được mà chưa mặc (bộ khởi đầu đã mặc sẵn → thường bỏ qua ở chuyến đầu). */
export const COACH_ORDER: readonly CoachStep[] = ['move', 'attack', 'skill', 'bag', 'equip', 'interact'];
/** Quãng đường (điểm ảnh thế giới) để coi là "đã biết đi": ~3 ô. */
export const MOVE_GOAL = 192;
/** Dấu tích hiện bao lâu trước khi sang bước kế (ms). */
export const TICK_MS = 900;
export const FINISH_MS = 1600;

export interface CoachSignals {
  moved: number;
  attacks: number;
  skills: number;
  interacts: number;
  bags: number;
  equips: number;
}

export const ZERO_SIGNALS: CoachSignals = { moved: 0, attacks: 0, skills: 0, interacts: 0, bags: 0, equips: 0 };

/** Bước `step` đã xong chưa, so với số đếm lúc bắt đầu bước (`base`). */
export function stepComplete(step: CoachStep, sig: CoachSignals, base: CoachSignals): boolean {
  switch (step) {
    case 'move':
      return sig.moved - base.moved >= MOVE_GOAL;
    case 'attack':
      return sig.attacks - base.attacks >= 1;
    case 'skill':
      return sig.skills - base.skills >= 1;
    case 'bag':
      return sig.bags - base.bags >= 1;
    case 'equip':
      return sig.equips - base.equips >= 1;
    case 'interact':
      return sig.interacts - base.interacts >= 1;
  }
}

/** Bước kế tiếp sau `from` (bỏ 'skill' nếu chưa có kỹ năng, 'equip' nếu không có đồ để mặc); null = hết. */
export function nextStep(from: CoachStep | null, hasSkill: boolean, hasEquip = false): CoachStep | null {
  const i = from ? COACH_ORDER.indexOf(from) + 1 : 0;
  for (const s of COACH_ORDER.slice(i)) if ((s !== 'skill' || hasSkill) && (s !== 'equip' || hasEquip)) return s;
  return null;
}

export interface CoachState {
  active: boolean;
  step: CoachStep | null;
  /** Các bước đã xong (hiện dấu tích ở thanh tiến độ). */
  done: CoachStep[];
  /** Bước hiện tại vừa xong, đang chờ chuyển (hiện dấu tích lớn). */
  ticking: boolean;
  /** Hết mọi bước: hiện lời khen ngắn rồi tắt. */
  finished: boolean;
  /** Có thứ để bấm E ngay cạnh anh hùng. */
  interactNear: boolean;
}

export const IDLE: CoachState = { active: false, step: null, done: [], ticking: false, finished: false, interactNear: false };

export interface CoachHost {
  charId(): string | null;
  /** Danh sách người chơi đã xong coach ('*' = mọi người, dùng cho test). */
  doneIds(): string[];
  saveDone(ids: string[], charId: string | null): void;
  log(event: string, data: Record<string, unknown>): void;
}

export class Coach {
  readonly store: Store<CoachState> = createStore<CoachState>({ ...IDLE });
  private sig: CoachSignals = { ...ZERO_SIGNALS };
  private base: CoachSignals = { ...ZERO_SIGNALS };
  private hasSkill = false;
  private hasEquip = false;
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor(private host: CoachHost) {}

  get active() {
    return this.store.get().active;
  }

  /** Người chơi này đã xong/bỏ qua chưa. */
  isDone(): boolean {
    const ids = this.host.doneIds();
    const id = this.host.charId();
    return ids.includes('*') || (!!id && ids.includes(id));
  }

  /** Bắt đầu; `force` = chơi lại từ nút ❓. Trả về true nếu đang chạy (để App bỏ thẻ chữ "Lên đường!"). */
  start(force = false): boolean {
    if (this.active) return true;
    if (!force && this.isDone()) return false;
    this.clearTimer();
    this.base = { ...this.sig };
    this.store.set({ ...IDLE, active: true, step: nextStep(null, this.hasSkill, this.hasEquip) });
    this.host.log('ui.coach', { op: force ? 'replay' : 'start' });
    return true;
  }

  /** Tín hiệu từ game. Rẻ khi coach không chạy (gọi mỗi khung hình). */
  signal(kind: 'move' | 'attack' | 'skill' | 'interact' | 'bag' | 'equip' | 'near' | 'hasSkill' | 'hasEquip', v = 1) {
    if (kind === 'hasSkill') {
      this.hasSkill = v > 0;
      return;
    }
    if (kind === 'hasEquip') {
      this.hasEquip = v > 0;
      return;
    }
    const st = this.store.get();
    if (!st.active) return;
    if (kind === 'near') {
      if (st.interactNear !== v > 0) this.store.set({ interactNear: v > 0 });
      return;
    }
    switch (kind) {
      case 'move':
        this.sig.moved += v;
        break;
      case 'attack':
        this.sig.attacks += 1;
        break;
      case 'skill':
        this.sig.skills += 1;
        break;
      case 'bag':
        this.sig.bags += 1;
        break;
      case 'equip':
        this.sig.equips += 1;
        break;
      case 'interact':
        if (st.interactNear) this.sig.interacts += 1;
        break;
    }
    this.check();
  }

  private check() {
    const st = this.store.get();
    if (!st.active || st.ticking || st.finished || !st.step) return;
    if (!stepComplete(st.step, this.sig, this.base)) return;
    const step = st.step;
    this.store.set({ ticking: true, done: [...st.done, step] });
    this.host.log('ui.coach', { op: 'step', step });
    this.clearTimer();
    this.timer = setTimeout(() => this.advance(step), TICK_MS);
  }

  private advance(from: CoachStep) {
    this.timer = null;
    if (!this.active) return;
    const next = nextStep(from, this.hasSkill, this.hasEquip);
    if (!next) {
      this.store.set({ ticking: false, finished: true, step: null });
      this.markDone();
      this.timer = setTimeout(() => this.stop(false), FINISH_MS);
      return;
    }
    this.base = { ...this.sig };
    this.store.set({ step: next, ticking: false });
    this.check();
  }

  /** Nút ⏭: bỏ qua hết, luôn dùng được. */
  skip() {
    if (!this.active) return;
    this.host.log('ui.coach', { op: 'skip', step: this.store.get().step });
    this.stop(true);
  }

  /** Tắt (rời màn chơi / hết bước). `markDone`: ghi nhớ đã xem. */
  stop(markDone = true) {
    this.clearTimer();
    const was = this.active;
    this.store.set({ ...IDLE });
    if (was && markDone) this.markDone();
  }

  private markDone() {
    const id = this.host.charId();
    const ids = this.host.doneIds();
    if (id && !ids.includes(id)) this.host.saveDone([...ids, id], id);
  }

  private clearTimer() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }
}
