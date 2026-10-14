import Phaser from 'phaser';
import { PLAYER } from '../config';
import type { ControlState } from '../systems/Controls';

export class Player extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  hp = PLAYER.maxHp;
  /** Hướng đang nhìn (vector đơn vị), dùng để vung kiếm. */
  readonly facing = new Phaser.Math.Vector2(1, 0);

  private nextAttackAt = 0;
  private invulnerableUntil = 0;
  private stunnedUntil = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'player');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.body.setCircle(16, 4, 10);
    this.setCollideWorldBounds(true);
  }

  get isDead() {
    return this.hp <= 0;
  }

  /** Trả về true nếu frame này người chơi ra đòn. */
  tick(time: number, input: ControlState): boolean {
    if (this.isDead || time < this.stunnedUntil) return false;

    const dir = new Phaser.Math.Vector2(input.x, input.y);
    if (dir.lengthSq() > 1) dir.normalize();
    this.setVelocity(dir.x * PLAYER.speed, dir.y * PLAYER.speed);

    if (dir.lengthSq() > 0.04) {
      this.facing.copy(dir).normalize();
      if (dir.x !== 0) this.setFlipX(dir.x < 0);
      // nhún nhảy nhẹ khi đi
      this.setScale(1, 1 + Math.sin(time / 60) * 0.05);
    } else {
      this.setScale(1);
    }

    if (input.attack && time >= this.nextAttackAt) {
      this.nextAttackAt = time + PLAYER.attackCooldown;
      return true;
    }
    return false;
  }

  /** Trả về true nếu thực sự mất máu (không trong thời gian bất tử). */
  takeHit(time: number, fromX: number, fromY: number): boolean {
    if (this.isDead || time < this.invulnerableUntil) return false;

    this.hp -= 1;
    this.invulnerableUntil = time + PLAYER.invulnerableMs;
    this.stunnedUntil = time + PLAYER.knockbackMs;

    const away = new Phaser.Math.Vector2(this.x - fromX, this.y - fromY).normalize();
    this.setVelocity(away.x * PLAYER.knockbackSpeed, away.y * PLAYER.knockbackSpeed);

    this.scene.tweens.add({
      targets: this,
      alpha: 0.3,
      duration: 100,
      yoyo: true,
      repeat: Math.floor(PLAYER.invulnerableMs / 200) - 1,
      onComplete: () => this.setAlpha(1),
    });
    return true;
  }
}
