import Phaser from 'phaser';
import type { App } from '@/app/App';
import { COLORS, LAYOUT_EVENT, ZOOM, layout } from './config';
import { canvasCssHeight, hudScaleFor, isPcLayout, logicalWidth, PC_HUD_PX, VIEW_H } from './viewport';
import { AudioDirector } from './audio/AudioDirector';
import { BootScene } from './scenes/BootScene';
import { HudScene } from './scenes/HudScene';
import { MazeScene } from './scenes/MazeScene';

/** Tính lại bố cục theo khung #game (D2/D3). Trả về true nếu chiều rộng logic hoặc hệ số HUD đổi. */
function measure(parent: HTMLElement | null): boolean {
  const r = parent?.getBoundingClientRect();
  const cw = r && r.width > 0 ? r.width : window.innerWidth;
  const ch = r && r.height > 0 ? r.height : window.innerHeight;
  const w = logicalWidth(cw, ch);
  const cssH = canvasCssHeight(cw, ch, w);
  // D6/D11: khung 4:3 (logic 960) hẹp hơn điện thoại → giảm hệ số HUD để bề rộng HUD luôn ≥ ~880 đơn vị (như 16:9 ×1,4): hai khung + hàng nút giữa vẫn vừa.
  let hudK = Math.min(hudScaleFor(cssH), w / 880);
  if (isPcLayout()) hudK = Math.min(hudK, (PC_HUD_PX * VIEW_H) / cssH); // DR-05: HUD PC ≤ 1,13 px / đơn vị
  const changed = w !== layout.w || Math.abs(hudK - layout.hudK) > 0.01;
  layout.w = w;
  layout.cssH = cssH;
  layout.hudK = hudK;
  return changed;
}

export function createGame(app: App, parent: string): Promise<Phaser.Game> {
  const host = document.getElementById(parent);
  measure(host);
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: Math.round(layout.w * ZOOM),
    height: Math.round(VIEW_H * ZOOM),
    backgroundColor: COLORS.bg,
    // FIT + chiều rộng logic theo tỉ lệ màn → điện thoại 19,5:9 lấp đầy, không viền đen.
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { activePointers: 3 },
    render: { antialias: true, roundPixels: false, powerPreference: 'high-performance' },
    fps: { target: 60, smoothStep: true },
    disableContextMenu: true,
    // B-278: mặc định 32 tệp cùng lúc → Safari iPhone giải mã dồn hàng chục atlas 2048² một lúc (đỉnh bộ nhớ, bị huỷ yêu cầu); 6 tệp thôi.
    loader: { maxParallelDownloads: 6 },
    scene: [BootScene, MazeScene, HudScene],
    callbacks: { preBoot: (g) => g.registry.set('app', app) },
  });
  game.registry.set('audio', new AudioDirector(game, app));
  // Hook test (+ trace kiểm thử) tách chunk riêng: không nằm trong gói chính của bản phát hành, chỉ tải khi dev/test.
  if (app.devMode) void import('./dev/testHooks').then((m) => m.installTestHooks(app, game));
  // Lớp thông số hiệu năng cho QA quay video (Docs/qa/README.md): chỉ khi ?perf=1, chunk riêng, mặc định tắt.
  if (new URLSearchParams(location.search).get('perf') === '1') void import('./perf/perfOverlay').then((m) => m.installPerfOverlay(app, game));

  // Xoay máy / đổi cỡ cửa sổ: đổi chiều rộng logic (canvas) rồi báo HUD dựng lại. Gộp nhiều sự kiện liên tiếp.
  // B-278: iOS Safari báo cỡ cửa sổ CŨ (dọc) ngay sau khi xoay và có khi không gửi thêm sự kiện → khung chơi kẹt ~46% màn. Đo lại thêm 2 lần muộn.
  let timers: number[] = [];
  const apply = () => {
    const prevW = layout.w;
    const changed = measure(host);
    if (layout.w !== prevW) game.scale.setGameSize(Math.round(layout.w * ZOOM), Math.round(VIEW_H * ZOOM));
    else game.scale.refresh();
    if (changed) game.events.emit(LAYOUT_EVENT);
  };
  const onResize = () => {
    timers.forEach(clearTimeout);
    timers = [60, 350, 1000].map((ms) => window.setTimeout(apply, ms));
  };
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', onResize);
  window.visualViewport?.addEventListener('resize', onResize);
  game.events.once(Phaser.Core.Events.DESTROY, () => {
    window.removeEventListener('resize', onResize);
    window.removeEventListener('orientationchange', onResize);
    window.visualViewport?.removeEventListener('resize', onResize);
    timers.forEach(clearTimeout);
  });
  return new Promise((resolve) => game.events.once('booted', () => resolve(game)));
}
