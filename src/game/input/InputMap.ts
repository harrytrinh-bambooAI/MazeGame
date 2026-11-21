// Gộp bàn phím (đổi phím được) + cảm ứng thành HeroInput. Bấm nút được ghi vào hàng chờ
// tới khi bước mô phỏng kế tiếp tiêu thụ → bấm rất nhanh vẫn không mất.
import Phaser from 'phaser';
import type { HeroInput } from '@/sim/types';

import { DEFAULT_BINDINGS, type Action } from './actions';
export { DEFAULT_BINDINGS, type Action } from './actions';

export class InputMap {
  private keys = new Map<Action, Phaser.Input.Keyboard.Key[]>();
  private queued = { attack: false, interact: false, skill: null as 'K' | 'L' | 'SPACE' | null };
  /** Cần điều khiển ảo + nút đánh đang giữ (ghi bởi TouchControls). */
  touch = { mx: 0, my: 0, active: false, attackHeld: false, interactHeld: false };
  /** Test/bot ghi đè input (window.__mca). */
  override: HeroInput | null = null;
  onPause: (() => void) | null = null;
  onBag: (() => void) | null = null;
  onPotion: (() => void) | null = null;

  /** Giữ phím đánh = đánh lặp (cài đặt). */
  holdToAttack = true;

  constructor(scene: Phaser.Scene, custom: Partial<Record<string, string[]>> = {}) {
    const bindings = { ...DEFAULT_BINDINGS, ...custom } as Record<Action, string[]>;
    const kb = scene.input.keyboard!;
    for (const [action, codes] of Object.entries(bindings) as [Action, string[]][]) {
      const list = codes.map((c) => kb.addKey(c, true, false));
      this.keys.set(action, list);
      for (const k of list) {
        if (action === 'attack') k.on('down', () => (this.queued.attack = true));
        if (action === 'interact') k.on('down', () => (this.queued.interact = true));
        if (action === 'pause') k.on('down', () => this.onPause?.());
        if (action === 'bag') k.on('down', () => this.onBag?.());
        if (action === 'potion') k.on('down', () => this.onPotion?.());
        if (action === 'skillK') k.on('down', () => (this.queued.skill = 'K'));
        if (action === 'skillL') k.on('down', () => (this.queued.skill = 'L'));
        if (action === 'skillSpace') k.on('down', () => (this.queued.skill = 'SPACE'));
      }
    }
  }

  private held(a: Action) {
    return this.keys.get(a)!.some((k) => k.isDown);
  }

  /** Đang GIỮ nút tương tác (phím E hoặc nút E cảm ứng) — cứu bạn ngã trong đội. */
  interactHeld(): boolean {
    return this.held('interact') || this.touch.interactHeld;
  }

  /** Đọc input cho một bước mô phỏng; nút bấm được tiêu thụ. */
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
    const out = { mx, my, attack: this.queued.attack || (this.holdToAttack && (this.held('attack') || this.touch.attackHeld)), interact: this.queued.interact, skill: this.queued.skill };
    this.queued.attack = this.queued.interact = false;
    this.queued.skill = null;
    return out;
  }

  /** Bỏ mọi phím đang chờ (khi tạm dừng / chuyển cảnh). */
  clear() {
    this.queued.attack = this.queued.interact = false;
    this.queued.skill = null;
    for (const list of this.keys.values()) for (const k of list) k.reset();
    this.touch.attackHeld = false;
    this.touch.interactHeld = false;
  }

  /** Nút cảm ứng (DOM, xem TouchControls) gọi vào đây — cùng hàng chờ với phím nên bấm nhanh không mất. */
  press(action: 'attack' | 'interact' | 'K' | 'L' | 'SPACE') {
    if (action === 'attack') this.queued.attack = true;
    else if (action === 'interact') this.queued.interact = true;
    else this.queued.skill = action;
  }
}
