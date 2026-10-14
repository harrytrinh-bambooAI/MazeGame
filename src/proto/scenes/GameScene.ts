import Phaser from 'phaser';
import { FONT, PLAYER, SLIME, TILE } from '../config';
import { Player } from '../entities/Player';
import { Slime } from '../entities/Slime';
import { LEVEL_1, parseLevel } from '../levels/level1';
import { Controls } from '../systems/Controls';
import { Sfx } from '../systems/Sfx';

export class GameScene extends Phaser.Scene {
  private player!: Player;
  private slimes!: Phaser.Physics.Arcade.Group;
  private coins!: Phaser.Physics.Arcade.StaticGroup;
  private controls!: Controls;
  private sfx!: Sfx;
  private sparks!: Phaser.GameObjects.Particles.ParticleEmitter;
  private ended = false;

  constructor() {
    super('Game');
  }

  create() {
    this.ended = false;
    this.sfx = new Sfx(this);
    this.controls = new Controls(this);

    this.buildLevel();

    this.sparks = this.add.particles(0, 0, 'particle', {
      speed: { min: 80, max: 220 },
      lifespan: 450,
      scale: { start: 1, end: 0 },
      tint: [0x66bb6a, 0xa5d6a7, 0xffffff],
      emitting: false,
    }).setDepth(9000);

    this.registry.set({ hp: PLAYER.maxHp, coins: 0, slimesLeft: this.slimes.countActive() });
    this.scene.launch('UI');

    this.input.keyboard!.on('keydown-M', () => { Sfx.muted = !Sfx.muted; });
  }

  override update(time: number) {
    if (this.ended) return;

    if (this.player.tick(time, this.controls.read())) this.swingSword(time);

    for (const slime of this.slimes.getChildren() as Slime[]) {
      slime.tick(time, this.player);
      slime.setDepth(slime.y);
    }
    this.player.setDepth(this.player.y);
  }

  private buildLevel() {
    const level = parseLevel(LEVEL_1);
    const width = level.cols * TILE;
    const height = level.rows * TILE;

    this.physics.world.setBounds(0, 0, width, height);
    this.add.tileSprite(0, 0, width, height, 'floor').setOrigin(0);

    const walls = this.physics.add.staticGroup();
    this.coins = this.physics.add.staticGroup();
    this.slimes = this.physics.add.group({ collideWorldBounds: true });

    let spawn = { x: TILE * 1.5, y: TILE * 1.5 };
    for (const { char, col, row } of level.cells) {
      const x = col * TILE + TILE / 2;
      const y = row * TILE + TILE / 2;
      switch (char) {
        case 'W': walls.create(x, y, 'wall'); break;
        case 'C': this.spawnCoin(x, y); break;
        case 'S': this.slimes.add(new Slime(this, x, y)); break;
        case 'P': spawn = { x, y }; break;
      }
    }

    this.player = new Player(this, spawn.x, spawn.y);

    this.physics.add.collider(this.player, walls);
    this.physics.add.collider(this.slimes, walls);
    this.physics.add.collider(this.slimes, this.slimes);
    this.physics.add.overlap(this.player, this.slimes, (_p, s) => this.onTouchSlime(s as Slime));
    this.physics.add.overlap(this.player, this.coins, (_p, c) => this.onCollectCoin(c as Phaser.Physics.Arcade.Sprite));

    this.cameras.main.setBounds(0, 0, width, height);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
  }

  private spawnCoin(x: number, y: number) {
    const coin = this.coins.create(x, y, 'coin') as Phaser.Physics.Arcade.Sprite;
    this.tweens.add({ targets: coin, scaleX: 0.2, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  private swingSword(time: number) {
    const p = this.player;
    const angle = p.facing.angle();
    const sword = this.add.image(p.x, p.y, 'sword')
      .setOrigin(0, 0.5)
      .setRotation(angle - 1.2)
      .setDepth(p.depth + 1);
    this.tweens.add({
      targets: sword,
      rotation: angle + 1.2,
      duration: 140,
      onUpdate: () => sword.setPosition(p.x, p.y + 6),
      onComplete: () => sword.destroy(),
    });
    this.sfx.swing();

    // Vùng đánh: hình quạt phía trước mặt người chơi
    for (const slime of [...this.slimes.getChildren()] as Slime[]) {
      const dx = slime.x - p.x;
      const dy = slime.y - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist > PLAYER.attackRange) continue;
      if (dist > 16 && (dx * p.facing.x + dy * p.facing.y) / dist < 0.2) continue;
      this.hitSlime(slime, time);
    }
  }

  private hitSlime(slime: Slime, time: number) {
    this.sfx.hit();
    if (!slime.hurt(time, this.player.x, this.player.y)) return;

    this.sfx.pop();
    this.sparks.explode(16, slime.x, slime.y);
    if (Math.random() < SLIME.coinDropChance) this.spawnCoin(slime.x, slime.y);
    slime.destroy();

    const left = this.slimes.countActive();
    this.registry.set('slimesLeft', left);
    if (left === 0) this.endGame(true);
  }

  private onTouchSlime(slime: Slime) {
    if (this.ended) return;
    if (!this.player.takeHit(this.time.now, slime.x, slime.y)) return;

    this.sfx.hurt();
    this.cameras.main.shake(120, 0.006);
    this.registry.set('hp', this.player.hp);
    if (this.player.isDead) this.endGame(false);
  }

  private onCollectCoin(coin: Phaser.Physics.Arcade.Sprite) {
    this.tweens.killTweensOf(coin);
    coin.destroy();
    this.sfx.coin();
    this.registry.inc('coins', 1);

    const label = this.add.text(coin.x, coin.y - 10, '+1', {
      fontFamily: FONT, fontSize: '22px', color: '#ffd54f', fontStyle: 'bold',
      stroke: '#000000', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(9000);
    this.tweens.add({ targets: label, y: label.y - 30, alpha: 0, duration: 600, onComplete: () => label.destroy() });
  }

  private endGame(win: boolean) {
    this.ended = true;
    this.physics.pause();
    if (win) this.sfx.win(); else this.sfx.lose();
    if (!win) this.player.setTint(0x888888);

    this.time.delayedCall(1200, () => {
      this.scene.stop('UI');
      this.scene.start('GameOver', { win, coins: this.registry.get('coins') });
    });
  }
}
