import Phaser from 'phaser';
import { FONT, GAME_WIDTH, PLAYER } from '../config';

/** HUD chạy song song trên GameScene: tim, xu, số slime còn lại. */
export class UIScene extends Phaser.Scene {
  private hearts: Phaser.GameObjects.Image[] = [];
  private coinText!: Phaser.GameObjects.Text;
  private slimeText!: Phaser.GameObjects.Text;

  constructor() {
    super('UI');
  }

  create() {
    this.hearts = Array.from({ length: PLAYER.maxHp }, (_, i) =>
      this.add.image(28 + i * 38, 30, 'heart'));

    const style = {
      fontFamily: FONT, fontSize: '28px', color: '#ffffff', fontStyle: 'bold',
      stroke: '#000000', strokeThickness: 5,
    };
    this.add.image(GAME_WIDTH - 130, 30, 'coin').setScale(1.3);
    this.coinText = this.add.text(GAME_WIDTH - 108, 30, '0', style).setOrigin(0, 0.5);
    this.add.image(GAME_WIDTH - 260, 30, 'slime');
    this.slimeText = this.add.text(GAME_WIDTH - 236, 30, '0', style).setOrigin(0, 0.5);

    this.refresh();
    this.registry.events.on('changedata', this.refresh, this);
    this.events.once('shutdown', () => this.registry.events.off('changedata', this.refresh, this));
  }

  private refresh() {
    const hp: number = this.registry.get('hp') ?? PLAYER.maxHp;
    this.hearts.forEach((h, i) => h.setTexture(i < hp ? 'heart' : 'heart-empty'));
    this.coinText.setText(String(this.registry.get('coins') ?? 0));
    this.slimeText.setText(String(this.registry.get('slimesLeft') ?? 0));
  }
}
