// Nạp manifest + bundle "core", tạo hình tạm, rồi chờ App yêu cầu vào màn.
import Phaser from 'phaser';
import type { App } from '@/app/App';
import { createAnimations, getManifest, makePlaceholders, preloadManifest, queueBundle } from '../assets/AssetLoader';
import { COLORS, VIEW_H, ZOOM, layout } from '../config';
import { baseAtlas, isLateHero, isPair, PAIR_PORTRAITS, pairReady, waitPair } from '@/assets/pairs';
import { charAtlas } from '@/domain/character/look';
import { dropPrefetched, genArgsFor, prefetchThenLaunch } from '../mazeGen/asyncLevel';
import { isGeneratedLevelId } from '../mazeGen/levelWire';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    preloadManifest(this, () => {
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
    // US-MAZE-07: màn sinh theo seed dựng trong Web Worker trước khi mở cảnh (luồng chính không đứng hình).
    let token = 0;
    /** Hình mỗi nhân vật dùng ở lần mở cảnh trước: khác đi = vừa đổi nghề / bé. */
    const lastArt = new Map<string, string>();
    const start = (data: { charId: string; levelId: string; resume?: { runId: string; state: unknown } }) => {
      this.scene.stop('Hud');
      this.scene.stop('Maze');
      dropPrefetched(); // màn dựng sẵn của lượt trước mà cảnh chưa lấy → bỏ
      const my = ++token;
      const current = () => my === token;
      const launch = () => void (current() && this.scene.launch('Maze', { app, ...data }));
      const args = isGeneratedLevelId(data.levelId) ? genArgsFor(app, data.charId, data.levelId) : null;
      const open = () => (args ? void prefetchThenLaunch(app.content, args, current, launch) : launch());
      // HP-3 (TECH-100-PAIR-LOAD 3.3): cặp chưa sẵn sàng thì chờ ngắn để bé không nháy hình — vừa đổi tối đa 3 s, mở lại 1,5 s.
      // Chơi chung không chờ (cả đội đang vào ván; hình thay sau).
      const c = app.service.view(data.charId)?.character;
      const art = c ? charAtlas(c) : '';
      const prev = lastArt.get(data.charId);
      lastArt.set(data.charId, art);
      // Chỉ chờ ngắn ở đây cho cặp và nghề thêm sau (quá hạn thì cảnh vào bằng hình lùi); hình nghề cũ cảnh tự nạp.
      const needs = [...(isPair(art) ? [art, PAIR_PORTRAITS] : []), ...(isLateHero(baseAtlas(art)) ? [baseAtlas(art)] : [])];
      if (app.party || needs.every(pairReady)) return open();
      void Promise.all(needs.map((n) => waitPair(n, prev && prev !== art ? 3000 : 1500))).then(() => current() && open());
    };
    app.bus.on('startLevel', start);
    app.bus.on('quitToTitle', () => {
      token++; // màn đang dựng dở trong worker: không mở nữa (xong thì tự bỏ khỏi bộ đệm)
      dropPrefetched();
      this.scene.stop('Hud');
      this.scene.stop('Maze');
      // Bỏ giữ phím W/A/S/D/Space… của màn cũ → ô nhập tên ở màn chọn người chơi gõ được đủ chữ (màn mới tự giữ lại).
      this.input.keyboard?.clearCaptures();
    });
    this.events.once(Phaser.Scenes.Events.DESTROY, () => dropPrefetched()); // game bị huỷ: không giữ màn dựng sẵn
    this.scene.sendToBack();
    this.game.events.emit('booted');
  }
}
