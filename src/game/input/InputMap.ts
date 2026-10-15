// Gộp bàn phím (đổi phím được) + cảm ứng thành HeroInput. Bấm nút được ghi vào hàng chờ
// tới khi bước mô phỏng kế tiếp tiêu thụ → bấm rất nhanh vẫn không mất.
import Phaser from 'phaser';
import type { HeroInput } from '@/sim/types';
import { COLORS, DEPTH, VIEW_H, VIEW_W } from '../config';

export type Action = 'up' | 'down' | 'left' | 'right' | 'attack' | 'interact' | 'pause' | 'bag' | 'potion' | 'skillK' | 'skillL' | 'skillSpace';

/** Phím mặc định (Input 3.1). Lưu tùy chỉnh ở cài đặt hồ sơ (E14). */
export const DEFAULT_BINDINGS: Record<Action, string[]> = {
  up: ['W', 'UP'],
  down: ['S', 'DOWN'],
  left: ['A', 'LEFT'],
  right: ['D', 'RIGHT'],
  attack: ['J'],
  interact: ['E'],
  pause: ['ESC'],
  bag: ['TAB'],
  potion: ['H'],
  skillK: ['K'],
  skillL: ['L'],
  skillSpace: ['SPACE'],
};

const JOY_R = 60;

export class InputMap {
  private keys = new Map<Action, Phaser.Input.Keyboard.Key[]>();
  private queued = { attack: false, interact: false, skill: null as 'K' | 'L' | 'SPACE' | null };
  private joy = { x: 0, y: 0, pointer: -1 };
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

  /** Đọc input cho một bước mô phỏng; nút bấm được tiêu thụ. */
  consume(): HeroInput {
    if (this.override) {
      const o = this.override;
      this.override = { ...o, attack: false, interact: false, skill: null };
      return o;
    }
    let mx = (this.held('right') ? 1 : 0) - (this.held('left') ? 1 : 0);
    let my = (this.held('down') ? 1 : 0) - (this.held('up') ? 1 : 0);
    if (this.joy.pointer >= 0) {
      mx = this.joy.x;
      my = this.joy.y;
    }
    const out = { mx, my, attack: this.queued.attack || (this.holdToAttack && this.held('attack')), interact: this.queued.interact, skill: this.queued.skill };
    this.queued.attack = this.queued.interact = false;
    this.queued.skill = null;
    return out;
  }

  /** Bỏ mọi phím đang chờ (khi tạm dừng / chuyển cảnh). */
  clear() {
    this.queued.attack = this.queued.interact = false;
    this.queued.skill = null;
    for (const list of this.keys.values()) for (const k of list) k.reset();
  }

  /** Nút cảm ứng vẽ trên scene HUD (camera không cuộn). Chỉ gọi khi thiết bị có cảm ứng. */
  attachTouch(s: Phaser.Scene) {
    const ui = <T extends Phaser.GameObjects.Components.Depth>(o: T) => o.setDepth(DEPTH.overlay);
    const base = ui(s.add.circle(0, 0, JOY_R, 0xffffff, 0.12).setStrokeStyle(3, 0xffffff, 0.35).setVisible(false));
    const thumb = ui(s.add.circle(0, 0, 26, 0xffffff, 0.4).setVisible(false));
    const toWorld = (p: Phaser.Input.Pointer) => s.cameras.main.getWorldPoint(p.x, p.y);
    s.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      const { x, y } = toWorld(p);
      if (this.joy.pointer >= 0 || x > VIEW_W / 2) return;
      this.joy.pointer = p.id;
      base.setPosition(x, y).setVisible(true);
      thumb.setPosition(x, y).setVisible(true);
    });
    s.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (p.id !== this.joy.pointer) return;
      const { x, y } = toWorld(p);
      const v = new Phaser.Math.Vector2(x - base.x, y - base.y).limit(JOY_R);
      thumb.setPosition(base.x + v.x, base.y + v.y);
      v.scale(1 / JOY_R);
      this.joy.x = v.length() < 0.2 ? 0 : v.x;
      this.joy.y = v.length() < 0.2 ? 0 : v.y;
    });
    const release = (p: Phaser.Input.Pointer) => {
      if (p.id !== this.joy.pointer) return;
      this.joy = { x: 0, y: 0, pointer: -1 };
      base.setVisible(false);
      thumb.setVisible(false);
    };
    s.input.on('pointerup', release);
    s.input.on('pointerupoutside', release);

    const button = (x: number, y: number, r: number, color: number, label: string, onDown: () => void) => {
      const c = ui(s.add.circle(x, y, r, color, 0.6).setStrokeStyle(4, 0xffffff, 0.8).setInteractive());
      ui(s.add.text(x, y, label, { fontSize: '22px', fontStyle: 'bold', color: '#fff' }).setOrigin(0.5));
      c.on('pointerdown', () => {
        onDown();
        c.setScale(0.9);
      });
      c.on('pointerup', () => c.setScale(1));
      c.on('pointerout', () => c.setScale(1));
    };
    button(VIEW_W - 110, VIEW_H - 110, 58, COLORS.orange, 'J', () => (this.queued.attack = true));
    button(VIEW_W - 230, VIEW_H - 70, 40, COLORS.cyan, 'E', () => (this.queued.interact = true));
    button(VIEW_W - 110, VIEW_H - 230, 40, 0x6a3de8, 'K', () => (this.queued.skill = 'K'));
    button(VIEW_W - 50, 50, 28, 0x444466, 'II', () => this.onPause?.());
  }
}
