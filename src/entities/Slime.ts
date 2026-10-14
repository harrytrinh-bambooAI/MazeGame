import Phaser from 'phaser';
import { SLIME } from '../config';

export class Slime extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  hp = SLIME.hp;
  private nextWanderAt = 0;
  private stunnedUntil = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'slime');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.body.setCircle(15, 5, 6);

    // Nhún nhún dễ thương
    scene.tweens.add({
      targets: this,
      scaleX: 1.12,
      scaleY: 0.88,
      duration: 380,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      delay: Phaser.Math.Between(0, 400),
    });
  }

  tick(time: number, target: Phaser.GameObjects.Components.Transform) {
    if (time < this.stunnedUntil) return;

    const dist = Phaser.Math.Distance.Between(this.x, this.y, target.x, target.y);
    if (dist < SLIME.sightRange) {
      this.scene.physics.moveTo(this, target.x, target.y, SLIME.chaseSpeed);
      this.setFlipX(target.x < this.x);
      return;
    }

    if (time >= this.nextWanderAt) {
      this.nextWanderAt = time + Phaser.Math.Between(1200, 2800);
      if (Math.random() < 0.3) {
        this.setVelocity(0, 0); // đứng nghỉ
      } else {
        const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
        this.setVelocity(Math.cos(angle) * SLIME.wanderSpeed, Math.sin(angle) * SLIME.wanderSpeed);
        this.setFlipX(Math.cos(angle) < 0);
      }
    }
  }

  /** Trả về true nếu slime bị hạ. */
  hurt(time: number, fromX: number, fromY: number): boolean {
    this.hp -= 1;
    this.stunnedUntil = time + SLIME.stunMs;
    this.nextWanderAt = 0;

    const away = new Phaser.Math.Vector2(this.x - fromX, this.y - fromY).normalize();
    this.setVelocity(away.x * SLIME.knockbackSpeed, away.y * SLIME.knockbackSpeed);

    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(90, () => this.active && this.clearTint());
    return this.hp <= 0;
  }
}
