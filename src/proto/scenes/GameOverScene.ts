import Phaser from 'phaser';
import { FONT, GAME_HEIGHT, GAME_WIDTH } from '../config';
import { createButton } from '../ui/Button';

interface GameOverData {
  win: boolean;
  coins: number;
}

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOver');
  }

  create({ win, coins }: GameOverData) {
    const cx = GAME_WIDTH / 2;
    this.add.tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'floor').setOrigin(0).setAlpha(0.35);

    this.add.text(cx, 140, win ? 'CHIẾN THẮNG!' : 'Cố lên nào!', {
      fontFamily: FONT, fontSize: '72px', fontStyle: 'bold',
      color: win ? '#ffd54f' : '#90caf9', stroke: '#263238', strokeThickness: 10,
    }).setOrigin(0.5);

    this.add.text(cx, 230, win ? 'Bạn đã hạ gục hết Slime!' : 'Thử lại lần nữa nhé, bạn làm được mà!', {
      fontFamily: FONT, fontSize: '26px', color: '#ffffff',
    }).setOrigin(0.5);

    this.add.image(cx - 30, 290, 'coin').setScale(1.6);
    this.add.text(cx, 290, `× ${coins}`, {
      fontFamily: FONT, fontSize: '32px', color: '#ffffff', fontStyle: 'bold',
    }).setOrigin(0, 0.5);

    if (win) {
      this.add.particles(0, -20, 'particle', {
        x: { min: 0, max: GAME_WIDTH },
        speedY: { min: 80, max: 180 },
        speedX: { min: -30, max: 30 },
        lifespan: 4000,
        scale: { min: 0.5, max: 1.2 },
        tint: [0xffd54f, 0xef5350, 0x42a5f5, 0x66bb6a, 0xab47bc],
        frequency: 60,
      });
    }

    createButton(this, cx - 140, 420, 'CHƠI LẠI', () => this.scene.start('Game'));
    createButton(this, cx + 140, 420, 'MENU', () => this.scene.start('Menu'));
    this.input.keyboard!.once('keydown-SPACE', () => this.scene.start('Game'));
  }
}
