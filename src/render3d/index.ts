// Điểm vào renderer 3D (tải lười từ src/main.ts khi có `?r3d=cel|voxel|painted`). Thay chỗ Phaser: nghe `startLevel`
// của App, dựng một `Render3dRun` trong #game; `quitToTitle` thì hủy. Cờ phụ: `r3dLevel=<id>` ép màn (vd. boss:forest,
// gen:forest:abcd1234) để thử nhanh; `r3dCam=top` bắt đầu ở góc nhìn thẳng.
import type { App } from '@/app/App';
import type { HeroInput } from '@/sim/types';
import { TILE } from '@/sim/grid';
import { Render3dRun, type PerfStats } from './run';
import { styleFor, type StyleModule } from './styles';

export interface Render3dHooks {
  run(): Render3dRun | null;
  style: string;
  setInput(i: HeroInput | null): void;
  teleport(tx: number, ty: number): void;
  god(on: boolean): void;
  speed(x: number): void;
  heroTile(): { tx: number; ty: number } | null;
  perfReset(): void;
  perf(): PerfStats | null;
  state(): unknown;
  camera(mode: 'iso' | 'top'): void;
}

declare global {
  interface Window {
    __mca3d?: Render3dHooks;
  }
}

export function installRender3d(app: App, styleId: string): StyleModule {
  app.noVision = true;
  const style = styleFor(styleId);
  const params = new URLSearchParams(location.search);
  const forcedLevel = params.get('r3dLevel');
  const host = document.getElementById('game')!;
  let run: Render3dRun | null = null;
  const stop = () => {
    run?.dispose();
    run = null;
  };
  app.bus.on('startLevel', (data) => {
    stop();
    const levelId = forcedLevel && data.levelId !== 'village' ? forcedLevel : data.levelId;
    run = new Render3dRun(app, style, { ...data, levelId }, host);
    if (params.get('r3dCam') === 'top') run.toggleCamera();
  });
  app.bus.on('quitToTitle', stop);
  app.bus.on('levelLeave', () => run?.saveProgress());
  window.__mca3d = {
    run: () => run,
    style: style.id,
    setInput: (i) => {
      if (run) run.input.override = i;
    },
    teleport: (tx, ty) => {
      const h = run?.world.hero;
      if (!h) return;
      h.pos = { x: tx * TILE + TILE / 2, y: ty * TILE + TILE / 2 };
      h.prev = { ...h.pos };
    },
    god: (on) => {
      if (run) run.god = on;
    },
    speed: (x) => {
      if (run) run.timeScale = x;
    },
    heroTile: () => run?.heroTile() ?? null,
    perfReset: () => run?.perfReset(),
    perf: () => run?.perf() ?? null,
    state: () => {
      const w = run?.world;
      return {
        screen: app.store.get().screen,
        level: w?.level.id ?? null,
        name: run?.levelName ?? null,
        hero: w ? { hp: w.hero.hp, keys: w.hero.keys, state: w.hero.state, x: Math.round(w.hero.pos.x), y: Math.round(w.hero.pos.y) } : null,
        enemies: w?.aliveEnemies ?? 0,
        boss: w?.boss ? { state: w.boss.state, hp: w.boss.hp, phase: w.boss.phase } : null,
        dangers: w?.dangers.length ?? 0,
        walls: run?.level.wallCount ?? 0,
      };
    },
    camera: (mode) => {
      if (run && run.cam.mode !== mode) run.toggleCamera();
    },
  };
  return style;
}
