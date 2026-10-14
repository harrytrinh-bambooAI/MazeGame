import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';

export interface ControlState {
  x: number; // -1..1
  y: number; // -1..1
  attack: boolean; // true đúng 1 frame khi bấm
}

type KeyName = 'up' | 'down' | 'left' | 'right' | 'w' | 'a' | 's' | 'd' | 'space' | 'j';

const JOYSTICK_RADIUS = 60;
const JOYSTICK_DEADZONE = 0.2;

/**
 * Gộp bàn phím (mũi tên/WASD + Space/J) và cảm ứng (joystick ảo + nút đánh)
 * thành một trạng thái điều khiển duy nhất.
 */
export class Controls {
  private keys: Record<KeyName, Phaser.Input.Keyboard.Key>;
  private joystick = new Phaser.Math.Vector2();
  private joystickPointerId: number | null = null;
  private attackQueued = false;

  constructor(private scene: Phaser.Scene) {
    this.keys = scene.input.keyboard!.addKeys({
      up: 'UP', down: 'DOWN', left: 'LEFT', right: 'RIGHT',
      w: 'W', a: 'A', s: 'S', d: 'D',
      space: 'SPACE', j: 'J',
    }) as Record<KeyName, Phaser.Input.Keyboard.Key>;

    // Dùng sự kiện 'down' thay vì JustDown: phím bấm rất nhanh (nhả trong cùng 1 frame) vẫn được tính
    const queueAttack = () => { this.attackQueued = true; };
    this.keys.space.on('down', queueAttack);
    this.keys.j.on('down', queueAttack);

    if (scene.sys.game.device.input.touch) this.createTouchControls();
  }

  read(): ControlState {
    const k = this.keys;
    let x = (k.right.isDown || k.d.isDown ? 1 : 0) - (k.left.isDown || k.a.isDown ? 1 : 0);
    let y = (k.down.isDown || k.s.isDown ? 1 : 0) - (k.up.isDown || k.w.isDown ? 1 : 0);

    if (this.joystickPointerId !== null) {
      x = this.joystick.x;
      y = this.joystick.y;
    }

    const attack = this.attackQueued;
    this.attackQueued = false;

    return { x, y, attack };
  }

  private createTouchControls() {
    const s = this.scene;
    const depth = 10_000;

    // Joystick xuất hiện ở chỗ ngón tay chạm (nửa trái màn hình)
    const base = s.add.circle(0, 0, JOYSTICK_RADIUS, 0xffffff, 0.15)
      .setStrokeStyle(3, 0xffffff, 0.4).setScrollFactor(0).setDepth(depth).setVisible(false);
    const thumb = s.add.circle(0, 0, 28, 0xffffff, 0.45)
      .setScrollFactor(0).setDepth(depth + 1).setVisible(false);

    s.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.joystickPointerId !== null || p.x > GAME_WIDTH / 2) return;
      this.joystickPointerId = p.id;
      base.setPosition(p.x, p.y).setVisible(true);
      thumb.setPosition(p.x, p.y).setVisible(true);
    });

    s.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (p.id !== this.joystickPointerId) return;
      const d = new Phaser.Math.Vector2(p.x - base.x, p.y - base.y).limit(JOYSTICK_RADIUS);
      thumb.setPosition(base.x + d.x, base.y + d.y);
      d.scale(1 / JOYSTICK_RADIUS);
      this.joystick.copy(d.length() < JOYSTICK_DEADZONE ? Phaser.Math.Vector2.ZERO : d);
    });

    const release = (p: Phaser.Input.Pointer) => {
      if (p.id !== this.joystickPointerId) return;
      this.joystickPointerId = null;
      this.joystick.reset();
      base.setVisible(false);
      thumb.setVisible(false);
    };
    s.input.on('pointerup', release);
    s.input.on('pointerupoutside', release);

    // Nút đánh to ở góc phải dưới
    const bx = GAME_WIDTH - 100;
    const by = GAME_HEIGHT - 100;
    const button = s.add.circle(bx, by, 56, 0xff7043, 0.65)
      .setStrokeStyle(4, 0xffffff, 0.8).setScrollFactor(0).setDepth(depth).setInteractive();
    s.add.image(bx, by, 'sword').setRotation(-Math.PI / 4).setScale(1.3)
      .setScrollFactor(0).setDepth(depth + 1);

    button.on('pointerdown', () => {
      this.attackQueued = true;
      button.setScale(0.9);
    });
    button.on('pointerup', () => button.setScale(1));
    button.on('pointerout', () => button.setScale(1));
  }
}
