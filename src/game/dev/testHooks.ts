// Hook cho e2e/bot/đo hiệu năng — chỉ cài ở bản dev/test (window.__mca). Không có trong bản phát hành.
import type Phaser from 'phaser';
import type { App } from '@/app/App';
import { Bot } from '@/sim/bot';
import { Grid, TILE } from '@/sim/grid';
import type { HeroInput } from '@/sim/types';
import type { HudScene } from '../scenes/HudScene';
import type { MazeScene } from '../scenes/MazeScene';

export interface TestHooks {
  app: App;
  game: Phaser.Game;
  maze(): MazeScene | null;
  /** HUD đang chạy (bố cục, gợi ý, bản đồ lớn — test cảm ứng). */
  hud(): HudScene | null;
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
  /** Chơi chung (LAN): trạng thái nhìn thấy ở máy này (host: World chuẩn; client: World phản chiếu). Null khi chơi một mình. */
  party(): {
    role: 'host' | 'client';
    seat: number;
    net: string;
    level: string;
    time: number;
    heroes: { seat: number; hp: number; maxHp: number; state: string; removed: boolean; x: number; y: number; reviveMs: number; keys: number }[];
    camSeat: number;
    stats: unknown;
  } | null;
  /** Chỉ host: dịch chuyển anh hùng chỗ `seat` tới ô (tx,ty) (test). */
  partyMove(seat: number, tx: number, ty: number): void;
  /** Chỉ host: cho anh hùng chỗ `seat` ngã (test ngã + cứu). */
  partyDown(seat: number): void;
  /** Chỉ host: đặt máu anh hùng chỗ `seat` theo tỉ lệ (test nút Giúp). */
  partyHurt(seat: number, ratio: number): void;
  /** Chỉ host: đưa cả đội tới con quái còn sống gần nhất rồi hạ nó (chỗ 0 gây đòn) — test EXP theo từng bé. Trả về số quái đã hạ (0/1). */
  partyKill(): number;
  /** Chỉ host: mọi quái ngừng đánh (hồi chiêu vô hạn) để bài test ngã/cứu/Giúp không bị quái làm nhiễu. */
  partyCalm(): void;
  /** Chỉ host: tập cả đội sát chỗ 0 (trong ~1,2 ô), xóa hồi chiêu Giúp, quái ngừng đánh, mọi bé bất tử 3 s — để bước Giúp luôn trong tầm và không bị bẫy/quái làm nhiễu (test). */
  partyGather(): void;
  /** Cắt kết nối WebSocket của máy này như rớt Wi-Fi (kết nối sẽ tự nối lại; `holdMs` > 0 = mất mạng hẳn ngần ấy ms rồi mới nối lại được). */
  partyDrop(holdMs?: number): void;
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
  let botWorld: unknown = null;
  const botStep = () => {
    const m = maze();
    if (m && bot) m.input2.override = bot.input();
  };
  window.__mca = {
    app,
    game,
    maze,
    hud: () => {
      const s = game.scene.getScene('Hud') as HudScene | null;
      return s && s.sys.isActive() ? s : null;
    },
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
      // Bot đang chạy trên đúng màn này: giữ nguyên (tạo Bot mới giữa chừng làm lệch đường đi → thời gian đua không lặp lại được).
      if (on && m && bot && botScene === m && botWorld === m.world) return;
      botScene?.events.off('prestep', botStep);
      bot = null;
      if (!on || !m) {
        if (m) m.input2.override = null;
        return;
      }
      bot = new Bot(m.world);
      botWorld = m.world;
      botScene = m;
      m.events.on('prestep', botStep);
    },
    speed: (x) => {
      const m = maze();
      if (m) m.timeScale = x;
    },
    party: () => {
      const m = maze();
      const p = app.party;
      if (!m || !p) return null;
      const w = m.world;
      return {
        role: p.link.role,
        seat: p.mySeat,
        net: p.link.state(),
        level: w.level.id,
        time: Math.round(w.time),
        heroes: w.heroes.map((h) => ({ seat: h.seat, hp: Math.round(h.hp), maxHp: Math.round(h.maxHp), state: h.state, removed: h.removed, x: Math.round(h.pos.x), y: Math.round(h.pos.y), reviveMs: Math.round(h.reviveMs), keys: h.keys })),
        camSeat: m.cameraSeat,
        stats: p.link.stats,
      };
    },
    partyMove: (seat, tx, ty) => {
      const m = maze();
      const h = m && app.party?.isHost ? m.world.heroes[seat] : null;
      if (!h) return;
      h.pos = { x: tx * TILE + TILE / 2, y: ty * TILE + TILE / 2 };
      h.prev = { ...h.pos };
    },
    partyDown: (seat) => {
      const m = maze();
      const h = m && app.party?.isHost ? m.world.heroes[seat] : null;
      if (!m || !h) return;
      h.iframesUntil = 0;
      h.starShieldUntil = 0;
      h.hp = 1; // bảo hiểm "không ai bị một phát": hạ máu trước rồi mới đánh
      m.world.damageHero(1e9, { x: h.pos.x, y: h.pos.y + 1 }, 0, h);
      h.downedUntil = m.world.time + 600_000; // test: không tự dậy trong lúc chụp ảnh (máy tải nặng chụp rất chậm)
    },
    partyHurt: (seat, ratio) => {
      const m = maze();
      const h = m && app.party?.isHost ? m.world.heroes[seat] : null;
      if (h) h.hp = Math.max(1, Math.round(h.maxHp * ratio));
    },
    partyKill: () => {
      const m = maze();
      if (!m || !app.party?.isHost) return 0;
      const w = m.world;
      const e = w.enemies.filter((x) => x.alive).sort((a, b) => Math.hypot(a.pos.x - w.hero.pos.x, a.pos.y - w.hero.pos.y) - Math.hypot(b.pos.x - w.hero.pos.x, b.pos.y - w.hero.pos.y))[0];
      if (!e) return 0;
      for (const h of w.heroes) {
        h.pos = { x: e.pos.x - 20, y: e.pos.y };
        h.prev = { ...h.pos };
      }
      w.hitEnemy(e, 1e9, { x: e.pos.x - 20, y: e.pos.y }, 0, 0, { seat: 0, ignoreShield: true });
      return 1;
    },
    partyGather: () => {
      const m = maze();
      if (!m || !app.party?.isHost) return;
      const w = m.world;
      const c = w.heroes[0]!.pos;
      w.heroes.forEach((h, i) => {
        if (i > 0) {
          h.pos = { x: c.x + i * 24, y: c.y };
          h.prev = { ...h.pos };
        }
        h.helpCdUntil = 0;
      });
      for (const e of w.enemies) e.cooldownUntil = 1e12;
    },
    partyCalm: () => {
      const m = maze();
      if (!m || !app.party?.isHost) return;
      for (const e of m.world.enemies) e.cooldownUntil = 1e12;
    },
    partyDrop: (holdMs = 0) => {
      const conn = app.party?.session.conn as unknown as { ws?: WebSocket | null; opts: { WebSocketCtor: new (url: string) => WebSocket } } | undefined;
      if (!conn) return;
      if (holdMs > 0) {
        // Mất mạng hẳn: mọi lần nối lại trong `holdMs` đều hỏng ngay (như Wi-Fi tắt), sau đó nối được như thường.
        const orig = conn.opts.WebSocketCtor;
        const until = performance.now() + holdMs;
        conn.opts.WebSocketCtor = function (url: string) {
          if (performance.now() < until) throw new Error('offline');
          conn.opts.WebSocketCtor = orig;
          return new orig(url);
        } as unknown as new (url: string) => WebSocket;
      }
      conn.ws?.close();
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
        exp: app.character?.exp ?? 0,
        level: app.character?.level ?? 0,
      };
    },
  };
}
