// Gộp bàn phím (đổi phím được) + cảm ứng thành HeroInput. Bấm nút được ghi vào hàng chờ
// tới khi bước mô phỏng kế tiếp tiêu thụ → bấm rất nhanh vẫn không mất.
import Phaser from 'phaser';
import type { HeroInput } from '@/sim/types';

import { onPadButton, onPadRelease, pad, pollGamepad } from '@/app/gamepad';
import { GAME_ACT } from '@/domain/input/gamepadMap';
import { DEFAULT_BINDINGS, type Action } from './actions';
import { holdPick } from './holdPick';
import type { SlotIndex } from '@/app/potionPick';
export { DEFAULT_BINDINGS, type Action } from './actions';

const LEFT = 37;
const RIGHT = 39;

export class InputMap {
  private keys = new Map<Action, Phaser.Input.Keyboard.Key[]>();
  private queued = { attack: false, interact: false, skill: null as 'K' | 'L' | 'SPACE' | null };
  /** Cần điều khiển ảo + nút đánh đang giữ (ghi bởi TouchControls). */
  touch = { mx: 0, my: 0, active: false, attackHeld: false, interactHeld: false };
  /** Lần bấm «tương tác» gần nhất là nút «Dùng» cảm ứng («Giữ Cổng»: nút đó không bắt đầu đợt). */
  interactByTouch = false;
  /** Test/bot ghi đè input (window.__mca). */
  override: HeroInput | null = null;
  onPause: (() => void) | null = null;
  onBag: (() => void) | null = null;
  /** K-260101-363: dùng món ở ô 1 (0) / ô 2 (1). */
  onItem: ((i: SlotIndex) => void) | null = null;
  /** Bảng chọn món (HUD lo hiển thị). */
  picker: { open: (i: SlotIndex) => void; move: (dir: -1 | 1) => void; commit: (i: SlotIndex) => void; close: () => void } | null = null;
  private itemKeys = this.makeHolds('key');
  private itemPads = this.makeHolds('pad');
  onMap: (() => void) | null = null;

  /** Giữ phím đánh = đánh lặp (cài đặt). */
  holdToAttack = true;

  constructor(scene: Phaser.Scene, custom: Partial<Record<string, string[]>> = {}) {
    const bindings = { ...DEFAULT_BINDINGS, ...custom } as Record<Action, string[]>;
    // Tay cầm PS (PAD-01): cùng hàng chờ với phím. Gỡ khi cảnh đóng.
    const offPad = onPadButton((b) => {
      const a = GAME_ACT[b];
      if (a === 'attack') this.queued.attack = true;
      else if (a === 'interact') (this.queued.interact = true), (this.interactByTouch = false);
      else if (a === 'K' || a === 'L' || a === 'SPACE') this.queued.skill = a;
      else if (a === 'pause') this.onPause?.();
      else if (a === 'bag') this.onBag?.();
      else if (a === 'potion') this.itemPads[0]!.down();
      else if (a === 'lantern') this.itemPads[1]!.down();
      else if (b === 'left' || b === 'right') for (const p of this.itemPads) p.move(b === 'left' ? -1 : 1);
      else if (a === 'map') this.onMap?.();
    });
    const offUp = onPadRelease((b) => {
      const a = GAME_ACT[b];
      if (a === 'potion') this.itemPads[0]!.up();
      else if (a === 'lantern') this.itemPads[1]!.up();
    });
    const off = () => {
      offPad();
      offUp();
      this.cancelItems();
    };
    scene.events.once('shutdown', off);
    scene.events.once('destroy', off);
    const kb = scene.input.keyboard!;
    for (const [action, codes] of Object.entries(bindings) as [Action, string[]][]) {
      const list = codes.map((c) => kb.addKey(c, true, false));
      this.keys.set(action, list);
      for (const k of list) {
        if (action === 'attack') k.on('down', () => (this.queued.attack = true));
        if (action === 'interact') k.on('down', () => ((this.queued.interact = true), (this.interactByTouch = false)));
        if (action === 'pause') k.on('down', () => this.onPause?.());
        if (action === 'bag') k.on('down', () => this.onBag?.());
        if (action === 'potion' || action === 'item2') {
          const hold = this.itemKeys[action === 'potion' ? 0 : 1]!;
          k.on('down', () => hold.down());
          k.on('up', () => hold.up());
        }
        // Đang giữ phím vật phẩm: ← → chọn món trong bảng.
        if (k.keyCode === LEFT || k.keyCode === RIGHT) k.on('down', () => this.itemKeys.forEach((h) => h.move(k.keyCode === LEFT ? -1 : 1)));
        if (action === 'skillK') k.on('down', () => (this.queued.skill = 'K'));
        if (action === 'skillL') k.on('down', () => (this.queued.skill = 'L'));
        if (action === 'skillSpace') k.on('down', () => (this.queued.skill = 'SPACE'));
      }
    }
  }

  private makeHolds(from: 'key' | 'pad') {
    return ([0, 1] as const).map((i) => {
      const lock = (on: boolean) => from === 'pad' && (pad.lockDpadX = on);
      return holdPick({
        tap: () => this.onItem?.(i),
        open: () => (lock(true), this.picker?.open(i)),
        move: (d) => this.picker?.move(d),
        commit: () => (lock(false), this.picker?.commit(i)),
        cancel: () => (lock(false), this.picker?.close()),
      });
    });
  }

  /** Bỏ mọi phím vật phẩm đang giữ (tạm dừng, balo, bé ngã): đóng bảng, không đổi lựa chọn. */
  cancelItems() {
    for (const h of [...this.itemKeys, ...this.itemPads]) h.cancel();
  }

  private held(a: Action) {
    // Bảng đang mở bằng phím thì ← → để chọn, không đi; WASD vẫn đi.
    const picking = this.itemKeys.some((h) => h.open);
    return this.keys.get(a)!.some((k) => k.isDown && !(picking && (k.keyCode === LEFT || k.keyCode === RIGHT)));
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
    pollGamepad();
    if (!this.touch.active && (pad.mx || pad.my)) {
      mx = pad.mx;
      my = pad.my;
    }
    const out = { mx, my, attack: this.queued.attack || (this.holdToAttack && (this.held('attack') || this.touch.attackHeld || pad.attackHeld)), interact: this.queued.interact, skill: this.queued.skill };
    this.queued.attack = this.queued.interact = false;
    this.queued.skill = null;
    return out;
  }

  /** Bỏ mọi phím đang chờ (khi tạm dừng / chuyển cảnh). */
  clear() {
    this.queued.attack = this.queued.interact = false;
    this.queued.skill = null;
    this.cancelItems();
    for (const list of this.keys.values()) for (const k of list) k.reset();
    this.touch.attackHeld = false;
    this.touch.interactHeld = false;
  }

  /** Nút cảm ứng (DOM, xem TouchControls) gọi vào đây — cùng hàng chờ với phím nên bấm nhanh không mất. */
  press(action: 'attack' | 'interact' | 'K' | 'L' | 'SPACE') {
    if (action === 'attack') this.queued.attack = true;
    else if (action === 'interact') (this.queued.interact = true), (this.interactByTouch = true);
    else this.queued.skill = action;
  }
}
