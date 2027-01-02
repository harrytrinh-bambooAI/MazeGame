// Tay cầm PS (PAD-01): đọc navigator.getGamepads mỗi khung. Trong mê cung phát nút cho InputMap; khi có menu [data-nav]
// đang hiện thì D-pad/cần trái = mũi tên, ✕ = bấm, ○ = Esc (dùng lại useKeyboardNav). Tay cầm đầu tiên là của máy này.
import { padKindOf, setPadKind } from '@/domain/input/controlHint';
import { navDir, pressedEdges, readPad, type PadBtn } from '@/domain/input/gamepadMap';
import { underDrawer } from './drawerCover';
import { setPadActive } from './touch';

export const pad = { connected: false, mx: 0, my: 0, attackHeld: false, /** Bảng chọn món mở bằng tay cầm: D-pad ← → để chọn, không đi. */ lockDpadX: false };

type Listener = (b: PadBtn) => void;
const buttonListeners = new Set<Listener>();
const changeListeners = new Set<() => void>();
const releaseListeners = new Set<Listener>();
let prev: ReadonlySet<PadBtn> = new Set();
let navHeldDir: string | null = null;
let navNext = 0;
let raf = 0;
let isOn: () => boolean = () => true;
let actuator: { playEffect?: (t: string, p: object) => Promise<unknown> } | null = null;

/** Nghe nút vừa nhấn (chỉ khi KHÔNG có menu). */
export function onPadButton(fn: Listener): () => void {
  buttonListeners.add(fn);
  return () => buttonListeners.delete(fn);
}
/** Nghe nút vừa nhả (kể cả khi menu đang mở). */
export function onPadRelease(fn: Listener): () => void {
  releaseListeners.add(fn);
  return () => releaseListeners.delete(fn);
}
export function onPadChange(fn: () => void): () => void {
  changeListeners.add(fn);
  return () => changeListeners.delete(fn);
}

/** Có khung menu (phần tử [data-nav]) đang hiện không. */
export function menuOpen(): boolean {
  return [...document.querySelectorAll<HTMLElement>('[data-nav]:not([disabled])')].some((e) => e.getClientRects().length > 0);
}

function visibleNav(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>('[data-nav]:not([disabled])')].filter((e) => e.getClientRects().length > 0 && !e.closest('[inert]') && !underDrawer(e));
}

function key(target: Element, k: string) {
  target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
}

/** Focus đang nằm trong khung menu? Không thì kéo về nút đầu tiên. Trả về phần tử focus. */
function ensureFocus(): HTMLElement | null {
  const list = visibleNav();
  const a = document.activeElement as HTMLElement | null;
  if (a && list.some((e) => e === a || e.contains(a)) ) return a;
  list[0]?.focus();
  return list[0] ?? null;
}

function menuPress(b: PadBtn) {
  document.documentElement.dataset['padNav'] = '1'; // CSS vẽ viền sáng ô đang chọn (focus bằng JS không luôn hiện :focus-visible)
  if (b === 'cross') {
    const had = document.activeElement;
    const el = ensureFocus();
    if (el && el === had) el.click();
  } else if (b === 'circle' || b === 'options') {
    const el = ensureFocus();
    if (el) key(el, 'Escape');
  } else if (b === 'r2') document.querySelector<HTMLElement>('[data-pad-map]')?.click(); // AC-098M-1-2: R2 lần nữa đóng bản đồ
  else if (b === 'up' || b === 'down' || b === 'left' || b === 'right') menuMove(b);
}

function menuMove(d: 'up' | 'down' | 'left' | 'right') {
  document.documentElement.dataset['padNav'] = '1';
  const el = ensureFocus();
  if (el) key(el, { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' }[d]);
}

/** Đọc tay cầm một lần (gọi mỗi khung; gọi thêm lúc nào cũng được — chỉ nút MỚI nhấn mới phát). */
export function pollGamepad(now = performance.now()) {
  const pads = (globalThis.navigator?.getGamepads?.() ?? []) as ArrayLike<Gamepad | null>;
  let p: Gamepad | null = null;
  if (isOn()) for (let i = 0; i < pads.length; i++) if (pads[i]?.connected) { p = pads[i]!; break; }
  const was = pad.connected;
  pad.connected = !!p;
  if (p) setPadKind(padKindOf(p.id)); // nhãn nút theo loại tay cầm (PS / Xbox / chưa rõ)
  if (was !== pad.connected) {
    setPadActive(pad.connected);
    for (const f of changeListeners) f();
  }
  if (!p) {
    delete document.documentElement.dataset['padNav'];
    pad.mx = pad.my = 0;
    pad.attackHeld = false;
    const gone = prev;
    prev = new Set();
    for (const b of gone) for (const f of releaseListeners) f(b);
    actuator = null;
    return;
  }
  actuator = (p as unknown as { vibrationActuator?: typeof actuator }).vibrationActuator ?? null;
  const r = readPad(p, pad.lockDpadX);
  const edges = pressedEdges(prev, r.down);
  const released = pressedEdges(r.down, prev);
  prev = r.down;
  for (const b of released) for (const f of releaseListeners) f(b);
  if (menuOpen()) {
    pad.mx = pad.my = 0;
    pad.attackHeld = false;
    for (const b of edges) if (b !== 'up' && b !== 'down' && b !== 'left' && b !== 'right') menuPress(b);
    // Hướng: D-pad / cần trái, lặp khi giữ (0,4 s rồi 0,15 s).
    const dir = navDir(r.mx, r.my);
    if (dir !== navHeldDir) {
      navHeldDir = dir;
      navNext = now + 400;
      if (dir) menuMove(dir);
    } else if (dir && now >= navNext) {
      navNext = now + 150;
      menuMove(dir);
    }
    return;
  }
  navHeldDir = null;
  pad.mx = r.mx;
  pad.my = r.my;
  pad.attackHeld = r.down.has('cross');
  for (const b of edges) for (const f of buttonListeners) f(b);
}

/** Bật vòng đọc (một lần, gọi ở main). */
/** `on` = công tắc "Chế độ tay cầm" trong Cài đặt (tắt thì bỏ qua tay cầm). */
export function startGamepad(on: () => boolean = () => true) {
  isOn = on;
  if (raf || typeof window === 'undefined') return;
  const loop = () => {
    pollGamepad();
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
}

/** Rung tay cầm (nếu hỗ trợ). Gọi qua haptic(): tôn trọng cài đặt rung + giảm chuyển động. */
export function padRumble(ms: number, strength = 0.5) {
  if (!pad.connected || !actuator?.playEffect) return;
  try {
    void actuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: strength, weakMagnitude: strength }).catch(() => {});
  } catch {
    // Không hỗ trợ — bỏ qua.
  }
}
