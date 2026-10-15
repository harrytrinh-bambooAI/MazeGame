import Phaser from 'phaser';
import type { App } from '@/app/App';
import { RES, VIEW_H, VIEW_W, COLORS } from './config';
import { AudioDirector } from './audio/AudioDirector';
import { installTestHooks } from './dev/testHooks';
import { BootScene } from './scenes/BootScene';
import { HudScene } from './scenes/HudScene';
import { MazeScene } from './scenes/MazeScene';

export function createGame(app: App, parent: string): Promise<Phaser.Game> {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: VIEW_W * RES,
    height: VIEW_H * RES,
    backgroundColor: COLORS.bg,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { activePointers: 3 },
    render: { antialias: true, roundPixels: false, powerPreference: 'high-performance' },
    fps: { target: 60, smoothStep: true },
    disableContextMenu: true,
    scene: [BootScene, MazeScene, HudScene],
    callbacks: { preBoot: (g) => g.registry.set('app', app) },
  });
  game.registry.set('audio', new AudioDirector(game, app));
  if (app.devMode) installTestHooks(app, game);
  return new Promise((resolve) => game.events.once('booted', () => resolve(game)));
}
