// Lớp thông số hiệu năng cho QA quay video — chỉ cài khi URL có `?perf=1` (tải lười, chunk riêng; người chơi không tải).
// Góc trên-trái, chữ to trên nền đen mờ; mỗi giây đẩy 1 mẫu vào `window.__perfLog` để đối chiếu với video.
import type Phaser from 'phaser';
import type { App } from '@/app/App';
import type { MazeScene } from '../scenes/MazeScene';
import { PerfMeter, formatPerf, type PerfContext, type PerfSample } from './perfMeter';

declare global {
  interface Window {
    __perfLog?: PerfSample[];
  }
}

/** Giữ tối đa 1 giờ mẫu để không phình bộ nhớ khi quay lâu. */
const MAX_LOG = 3600;

export function installPerfOverlay(app: App, game: Phaser.Game) {
  const meter = new PerfMeter();
  const log: PerfSample[] = (window.__perfLog = []);
  const el = document.createElement('div');
  el.dataset.testid = 'perf-overlay';
  el.setAttribute('aria-hidden', 'true');
  Object.assign(el.style, {
    position: 'fixed',
    top: 'calc(env(safe-area-inset-top, 0px) + 4px)',
    left: 'calc(env(safe-area-inset-left, 0px) + 4px)',
    zIndex: '2147483647',
    pointerEvents: 'none',
    background: 'rgba(0,0,0,0.65)',
    color: '#fff',
    font: 'bold 18px/1.3 ui-monospace, Menlo, Consolas, monospace',
    padding: '6px 10px',
    borderRadius: '6px',
    whiteSpace: 'pre',
    textShadow: '0 1px 2px #000',
  } satisfies Partial<CSSStyleDeclaration>);
  document.body.appendChild(el);

  // Thời điểm nhận input: Event.timeStamp cùng gốc performance.now(). Bắt ở pha capture để không lỡ khi UI chặn lan.
  const onInput = (e: Event) => meter.input(e.timeStamp || performance.now());
  for (const type of ['pointerdown', 'keydown'] as const) window.addEventListener(type, onInput, { capture: true, passive: true });

  const context = (): PerfContext => {
    const st = app.store.get();
    const maze = game.scene.getScene('Maze') as MazeScene | null;
    const w = maze && maze.sys.isActive() ? maze.world : null;
    return {
      scene: st.levelId ? `${st.screen} ${st.levelId}` : st.screen,
      region: w?.level.regionId ?? null,
      enemies: w ? w.enemies.reduce((n, e) => n + (e.alive ? 1 : 0), 0) : 0,
    };
  };

  let last: PerfSample | null = null;
  game.events.on('postrender', () => {
    const now = performance.now();
    meter.frame(now);
    const s = meter.flush(now, context());
    if (s) {
      last = s;
      log.push(s);
      if (log.length > MAX_LOG) log.shift();
    }
    el.textContent = formatPerf(last, now).join('\n');
  });
}
