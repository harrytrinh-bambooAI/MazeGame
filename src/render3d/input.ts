// Input cho renderer 3D: bàn phím (cùng phím/bindings với game) + nút cảm ứng DÙNG LẠI `TouchControls` của Phaser
// (lớp đó thuần DOM, chỉ cần một đối tượng có `touch` + `press()` — cùng hình dạng với InputMap).
import { DEFAULT_BINDINGS, type Action } from '@/game/input/actions';
import type { InputMap } from '@/game/input/InputMap';
import { TouchControls, type TouchOptions } from '@/game/input/TouchControls';
import type { HeroInput } from '@/sim/types';

/** Tên phím Phaser → KeyboardEvent.code. */
const CODE: Record<string, string> = { UP: 'ArrowUp', DOWN: 'ArrowDown', LEFT: 'ArrowLeft', RIGHT: 'ArrowRight', SPACE: 'Space', ESC: 'Escape', TAB: 'Tab', ENTER: 'Enter', SHIFT: 'ShiftLeft' };
const codeOf = (k: string) => CODE[k] ?? (k.length === 1 && /[A-Z]/.test(k) ? `Key${k}` : /^[0-9]$/.test(k) ? `Digit${k}` : k);

export class KeyInput {
  private down = new Set<string>();
  private codes = new Map<Action, string[]>();
  private queued = { attack: false, interact: false, skill: null as 'K' | 'L' | 'SPACE' | null };
  touch = { mx: 0, my: 0, active: false, attackHeld: false, interactHeld: false };
  override: HeroInput | null = null;
  holdToAttack = true;
  onPause: (() => void) | null = null;
  onBag: (() => void) | null = null;
  onPotion: (() => void) | null = null;
  onCamera: (() => void) | null = null;
  private onKeyDown = (e: KeyboardEvent) => {
    if ((e.target as HTMLElement | null)?.tagName === 'INPUT') return;
    if (e.repeat) {
      if (this.isGame(e.code)) e.preventDefault();
      return;
    }
    this.down.add(e.code);
    const a = this.actionOf(e.code);
    if (a === 'attack') this.queued.attack = true;
    else if (a === 'interact') this.queued.interact = true;
    else if (a === 'skillK') this.queued.skill = 'K';
    else if (a === 'skillL') this.queued.skill = 'L';
    else if (a === 'skillSpace') this.queued.skill = 'SPACE';
    else if (a === 'pause') this.onPause?.();
    else if (a === 'bag') this.onBag?.();
    else if (a === 'potion') this.onPotion?.();
    else if (e.code === 'KeyC') this.onCamera?.();
    if (a || e.code === 'KeyC') e.preventDefault();
  };
  private onKeyUp = (e: KeyboardEvent) => this.down.delete(e.code);
  private onBlur = () => this.down.clear();

  constructor(custom: Partial<Record<string, string[]>> = {}) {
    const b = { ...DEFAULT_BINDINGS, ...custom } as Record<Action, string[]>;
    for (const [a, keys] of Object.entries(b) as [Action, string[]][]) this.codes.set(a, keys.map(codeOf));
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
  }

  private actionOf(code: string): Action | null {
    for (const [a, cs] of this.codes) if (cs.includes(code)) return a;
    return null;
  }
  private isGame(code: string) {
    return this.actionOf(code) !== null;
  }
  private held(a: Action) {
    return this.codes.get(a)!.some((c) => this.down.has(c));
  }
  interactHeld() {
    return this.held('interact') || this.touch.interactHeld;
  }
  consume(): HeroInput {
    if (this.override) {
      const o = this.override;
      this.override = { ...o, attack: false, interact: false, skill: null };
      return o;
    }
    let mx = (this.held('right') ? 1 : 0) - (this.held('left') ? 1 : 0);
    let my = (this.held('down') ? 1 : 0) - (this.held('up') ? 1 : 0);
    if (this.touch.active) {
      mx = this.touch.mx;
      my = this.touch.my;
    }
    const out: HeroInput = { mx, my, attack: this.queued.attack || (this.holdToAttack && (this.held('attack') || this.touch.attackHeld)), interact: this.queued.interact, skill: this.queued.skill };
    this.queued.attack = this.queued.interact = false;
    this.queued.skill = null;
    return out;
  }
  clear() {
    this.queued.attack = this.queued.interact = false;
    this.queued.skill = null;
    this.down.clear();
    this.touch.attackHeld = this.touch.interactHeld = false;
  }
  press(action: 'attack' | 'interact' | 'K' | 'L' | 'SPACE') {
    if (action === 'attack') this.queued.attack = true;
    else if (action === 'interact') this.queued.interact = true;
    else this.queued.skill = action;
  }
  dispose() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
  }
}

/** Lớp nút cảm ứng của game (cần ảo + J/K/L/Space/E/bình + Dừng/Balo/Gợi ý), gắn vào #touch như HudScene làm. */
export function makeTouch(input: KeyInput, cb: { onPause: () => void; onBag: () => void; onPotion: () => void; onHint: () => void; onMap: () => void }, opts: TouchOptions): TouchControls {
  const host = document.getElementById('touch') ?? document.body;
  const tc = new TouchControls(input as unknown as InputMap, { ...cb, onItem: () => cb.onPotion(), onObjective: () => {} }, host); // bản 3D chỉ có nút bình (ô 2 ẩn vì không gọi setSlots)
  tc.setOptions(opts);
  return tc;
}
