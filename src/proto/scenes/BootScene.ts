import Phaser from 'phaser';
import { TILE } from '../config';

/**
 * Tạo hình ảnh tạm (placeholder) bằng code để game chạy được ngay.
 * Khi có ảnh thật: bỏ file vào public/assets và gọi this.load.image(...) trong preload().
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    // Ví dụ khi có asset thật:
    // this.load.image('player', 'assets/player.png');
    // this.load.spritesheet('slime', 'assets/slime.png', { frameWidth: 32, frameHeight: 32 });
    // this.load.audio('coin', 'assets/coin.mp3');
  }

  create() {
    this.makeTexture('player', 40, 46, (g) => {
      g.fillStyle(0x000000, 0.2).fillEllipse(20, 42, 30, 8); // bóng
      g.fillStyle(0x42a5f5).fillCircle(20, 26, 17); // thân
      g.fillStyle(0x2e7d32).fillRect(5, 8, 30, 8).fillTriangle(30, 8, 40, 12, 30, 16); // mũ
      g.fillStyle(0xffe0b2).fillEllipse(23, 24, 24, 16); // mặt
      g.fillStyle(0x000000).fillCircle(20, 23, 3).fillCircle(29, 23, 3); // mắt
      g.fillStyle(0xffffff).fillCircle(21, 22, 1).fillCircle(30, 22, 1);
      g.fillStyle(0xf48fb1, 0.8).fillCircle(16, 28, 3).fillCircle(33, 28, 3); // má hồng
    });

    this.makeTexture('slime', 40, 38, (g) => {
      g.fillStyle(0x000000, 0.2).fillEllipse(20, 34, 32, 8);
      g.fillStyle(0x66bb6a).fillEllipse(20, 22, 38, 28);
      g.fillStyle(0xa5d6a7).fillEllipse(13, 15, 10, 6); // bóng sáng
      g.fillStyle(0x1b1b1b).fillCircle(14, 22, 3.5).fillCircle(26, 22, 3.5);
      g.fillStyle(0xffffff).fillCircle(15, 21, 1.3).fillCircle(27, 21, 1.3);
    });

    this.makeTexture('sword', 44, 14, (g) => {
      g.fillStyle(0x8d6e63).fillRect(0, 5, 10, 4); // cán
      g.fillStyle(0xffca28).fillRect(9, 1, 4, 12); // chuôi
      g.fillStyle(0xeceff1).fillRect(13, 4, 24, 6).fillTriangle(37, 4, 44, 7, 37, 10); // lưỡi
      g.fillStyle(0xb0bec5).fillRect(13, 7, 24, 1);
    });

    this.makeTexture('wall', TILE, TILE, (g) => {
      g.fillStyle(0x6d4c41).fillRect(0, 0, TILE, TILE);
      g.fillStyle(0x8d6e63);
      const h = TILE / 3;
      for (let r = 0; r < 3; r++) {
        const offset = r % 2 === 0 ? 0 : TILE / 4;
        for (let c = -1; c < 2; c++) {
          g.fillRoundedRect(offset + c * (TILE / 2) + 2, r * h + 2, TILE / 2 - 4, h - 4, 3);
        }
      }
    });

    this.makeTexture('floor', TILE, TILE, (g) => {
      g.fillStyle(0x7cc576).fillRect(0, 0, TILE, TILE);
      g.fillStyle(0x6ab563);
      g.fillRect(8, 10, 2, 6).fillRect(11, 12, 2, 4);
      g.fillRect(32, 30, 2, 6).fillRect(35, 32, 2, 4);
      g.fillStyle(0xfff59d).fillCircle(38, 12, 2); // hoa nhỏ
    });

    this.makeTexture('coin', 24, 24, (g) => {
      g.fillStyle(0xffb300).fillCircle(12, 12, 11);
      g.fillStyle(0xffd54f).fillCircle(12, 12, 8);
      g.fillStyle(0xffffff, 0.8).fillRect(9, 6, 3, 8);
    });

    const heart = (g: Phaser.GameObjects.Graphics, color: number) => {
      g.fillStyle(color).fillCircle(9, 10, 8).fillCircle(23, 10, 8).fillTriangle(1.5, 13, 30.5, 13, 16, 29);
    };
    this.makeTexture('heart', 32, 30, (g) => {
      heart(g, 0xef5350);
      g.fillStyle(0xffffff, 0.7).fillCircle(8, 8, 3);
    });
    this.makeTexture('heart-empty', 32, 30, (g) => heart(g, 0x455a64));

    this.makeTexture('particle', 10, 10, (g) => g.fillStyle(0xffffff).fillCircle(5, 5, 5));

    this.scene.start('Menu');
  }

  private makeTexture(key: string, w: number, h: number, draw: (g: Phaser.GameObjects.Graphics) => void) {
    const g = this.add.graphics();
    draw(g);
    g.generateTexture(key, w, h);
    g.destroy();
  }
}
