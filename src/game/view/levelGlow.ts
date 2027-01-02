// #63 lên cấp: vòng sáng đi từ chân lên đầu + cột sáng đi theo nhân vật. Vẽ một lần, mỗi khung chỉ dời chỗ.
import type Phaser from 'phaser';
import { DEPTH } from '../config';
import { FLY } from './lootFly';

const RING_MS = 450;

export class LevelGlow {
  private col: Phaser.GameObjects.Graphics | null = null;
  private ring: Phaser.GameObjects.Graphics | null = null;
  private age: number = FLY.holdMs;
  private unit = 1;
  private reduce = false;

  constructor(private scene: Phaser.Scene) {}

  /** `unit` = đơn vị thế giới cho 1 px CSS. */
  start(unit: number, reduce: boolean) {
    this.age = 0;
    this.unit = unit;
    this.reduce = reduce;
    const col = (this.col ??= this.scene.add.graphics().setDepth(DEPTH.fx));
    const ring = (this.ring ??= this.scene.add.graphics().setDepth(DEPTH.fx));
    col.clear();
    for (let i = 0; i < 6; i++) col.fillStyle(0xffd23f, 0.3 - i * 0.05).fillRect(-42 * unit, -(i + 1) * 25 * unit, 84 * unit, 25 * unit);
    col.setVisible(true);
    ring.clear().lineStyle(4 * unit, 0xfff4c2, 1).strokeEllipse(0, 0, 80 * unit, 26 * unit);
    ring.setVisible(!reduce);
  }

  /** (x, y) = chân nhân vật. */
  update(dt: number, x: number, y: number) {
    if (this.age >= FLY.holdMs || !this.col || !this.ring) return;
    this.age += dt;
    if (this.age >= FLY.holdMs) {
      this.col.setVisible(false);
      this.ring.setVisible(false);
      return;
    }
    const out = FLY.holdMs - FLY.levelOutMs;
    this.col.setPosition(x, y).setAlpha(!this.reduce && this.age > out ? (FLY.holdMs - this.age) / FLY.levelOutMs : 1);
    if (this.reduce) return;
    const t = this.age / RING_MS;
    this.ring.setVisible(t < 1).setPosition(x, y - Math.min(1, t) * 110 * this.unit);
  }
}
