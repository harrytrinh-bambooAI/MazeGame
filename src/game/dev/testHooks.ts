// Hook cho e2e/bot/đo hiệu năng — chỉ cài ở bản dev/test (window.__mca). Không có trong bản phát hành.
import type Phaser from 'phaser';
import type { App } from '@/app/App';
import { Bot } from '@/sim/bot';
import { Grid, TILE } from '@/sim/grid';
import type { HeroInput } from '@/sim/types';
import type { MazeScene } from '../scenes/MazeScene';

export interface TestHooks {
  app: App;
  game: Phaser.Game;
  maze(): MazeScene | null;
  /** Ghi đè input anh hùng (null = trả lại bàn phím). */
  setInput(i: HeroInput | null): void;
  teleport(tx: number, ty: number): void;
  god(on: boolean): void;
  heroTile(): { tx: number; ty: number } | null;
  /** Sinh n quái quanh anh hùng để thử tải nặng. */
  stress(n: number): number;
  /** Bot tự chơi (cùng bot của test mô phỏng) — lái input mỗi khung hình. */
  autoplay(on: boolean): void;
  /** Tua nhanh mô phỏng (bot chạy theo từng bước mô phỏng, không theo khung hình). */
  speed(x: number): void;
  perfReset(): void;
  perf(): ReturnType<MazeScene['perf']['stats']> | null;
  state(): unknown;
}

declare global {
  interface Window {
    __mca?: TestHooks;
  }
}

export function installTestHooks(app: App, game: Phaser.Game) {
  const maze = () => {
    const s = game.scene.getScene('Maze') as MazeScene | null;
    return s && s.sys.isActive() && s.world ? s : null;
  };
  let bot: Bot | null = null;
  let botScene: MazeScene | null = null;
  const botStep = () => {
    const m = maze();
    if (m && bot) m.input2.override = bot.input();
  };
  window.__mca = {
    app,
    game,
    maze,
    setInput: (i) => {
      const m = maze();
      if (m) m.input2.override = i;
    },
    teleport: (tx, ty) => {
      const h = maze()?.world.hero;
      if (!h) return;
      h.pos = { x: tx * TILE + TILE / 2, y: ty * TILE + TILE / 2 };
      h.prev = { ...h.pos };
    },
    god: (on) => {
      const m = maze();
      if (m) m.god = on;
    },
    heroTile: () => {
      const h = maze()?.world.hero;
      return h ? { tx: Grid.tileOf(h.pos.x), ty: Grid.tileOf(h.pos.y) } : null;
    },
    stress: (n) => {
      const w = maze()?.world;
      if (!w) return 0;
      const ids = ['moss_wolf', 'leaf_beetle', 'leaf_pangolin'];
      let made = 0;
      for (let y = 1; y < w.grid.h - 1 && made < n; y++) {
        for (let x = 1; x < w.grid.w - 1 && made < n; x++) {
          if (w.grid.isSolid(x, y) || (x + y) % 2) continue;
          w.spawnEnemy(ids[made % 3]!, x, y);
          made++;
        }
      }
      return made;
    },
    autoplay: (on) => {
      const m = maze();
      botScene?.events.off('prestep', botStep);
      bot = null;
      if (!on || !m) {
        if (m) m.input2.override = null;
        return;
      }
      bot = new Bot(m.world);
      botScene = m;
      m.events.on('prestep', botStep);
    },
    speed: (x) => {
      const m = maze();
      if (m) m.timeScale = x;
    },
    perfReset: () => maze()?.perf.reset(),
    perf: () => maze()?.perf.stats() ?? null,
    state: () => {
      const w = maze()?.world;
      return {
        screen: app.store.get().screen,
        hero: w ? { hp: w.hero.hp, keys: w.hero.keys, state: w.hero.state } : null,
        enemies: w?.aliveEnemies ?? 0,
        gold: app.character?.gold ?? 0,
        level: app.character?.level ?? 0,
      };
    },
  };
}
