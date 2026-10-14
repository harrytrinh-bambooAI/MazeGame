import Phaser from 'phaser';
import { FONT, GAME_HEIGHT, GAME_WIDTH } from '../config';
import { createButton } from '../ui/Button';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    const cx = GAME_WIDTH / 2;
    this.add.tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'floor').setOrigin(0).setAlpha(0.35);

    const title = this.add.text(cx, 120, 'MAZE HERO', {
      fontFamily: FONT, fontSize: '84px', color: '#ffd54f', fontStyle: 'bold',
      stroke: '#5d4037', strokeThickness: 10,
    }).setOrigin(0.5);
    this.tweens.add({ targets: title, y: 132, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this.add.image(cx - 70, 240, 'player').setScale(2);
    this.add.image(cx + 70, 248, 'slime').setScale(2).setFlipX(true);

    this.add.text(cx, 320, 'Hạ gục hết Slime để chiến thắng!', {
      fontFamily: FONT, fontSize: '26px', color: '#ffffff',
    }).setOrigin(0.5);

    const touch = this.sys.game.device.input.touch;
    this.add.text(cx, 360, touch
      ? 'Kéo bên trái để đi  •  Bấm nút kiếm để đánh'
      : 'Mũi tên / WASD để đi  •  Space / J để đánh', {
      fontFamily: FONT, fontSize: '20px', color: '#b3e5fc',
    }).setOrigin(0.5);

    const start = () => this.scene.start('Game');
    createButton(this, cx, 450, 'CHƠI', start);
    this.input.keyboard!.once('keydown-SPACE', start);
    this.input.keyboard!.once('keydown-ENTER', start);
  }
}
