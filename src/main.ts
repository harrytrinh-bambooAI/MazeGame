import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH } from './proto/config';
import { BootScene } from './proto/scenes/BootScene';
import { MenuScene } from './proto/scenes/MenuScene';
import { GameScene } from './proto/scenes/GameScene';
import { UIScene } from './proto/scenes/UIScene';
import { GameOverScene } from './proto/scenes/GameOverScene';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: COLORS.background,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: { debug: false },
  },
  input: { activePointers: 3 },
  scene: [BootScene, MenuScene, GameScene, UIScene, GameOverScene],
});

// Tiện debug trong console trình duyệt (chỉ khi chạy npm run dev)
if (import.meta.env.DEV) (window as unknown as { game: Phaser.Game }).game = game;
