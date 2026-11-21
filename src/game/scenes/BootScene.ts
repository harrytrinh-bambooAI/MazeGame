// Nạp manifest + bundle "core", tạo hình tạm, rồi chờ App yêu cầu vào màn.
import Phaser from 'phaser';
import type { App } from '@/app/App';
import { createAnimations, getManifest, makePlaceholders, preloadManifest, queueBundle } from '../assets/AssetLoader';
import { COLORS, VIEW_H, ZOOM, layout } from '../config';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    preloadManifest(this);
    this.load.once('filecomplete-json-asset-manifest', () => {
      if (getManifest(this)) queueBundle(this, 'core');
    });
    const bar = this.add.rectangle((layout.w / 2) * ZOOM, (VIEW_H / 2) * ZOOM, 0, 10, COLORS.cyan).setScale(ZOOM);
    this.load.on('progress', (p: number) => bar.setSize(400 * p, 10));
    this.load.on('loaderror', (f: Phaser.Loader.File) => console.warn('Không tải được', f.key));
  }

  create() {
    makePlaceholders(this);
    createAnimations(this);
    const app = this.registry.get('app') as App;
    const start = (data: { charId: string; levelId: string; resume?: { runId: string; state: unknown } }) => {
      this.scene.stop('Hud');
      this.scene.stop('Maze');
      this.scene.launch('Maze', { app, ...data });
    };
    app.bus.on('startLevel', start);
    app.bus.on('quitToTitle', () => {
      this.scene.stop('Hud');
      this.scene.stop('Maze');
      // Bỏ giữ phím W/A/S/D/Space… của màn cũ → ô nhập tên ở màn chọn người chơi gõ được đủ chữ (màn mới tự giữ lại).
      this.input.keyboard?.clearCaptures();
    });
    this.scene.sendToBack();
    this.game.events.emit('booted');
  }
}
