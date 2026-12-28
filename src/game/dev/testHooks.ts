// Hook cho e2e/bot/đo hiệu năng — chỉ cài ở bản dev/test (window.__mca). Không có trong bản phát hành.
import type Phaser from 'phaser';
import type { App } from '@/app/App';
import { Bot } from '@/sim/bot';
import { Grid, TILE } from '@/sim/grid';
import { mapDump, WorldTrace, type MapDump } from '@/sim/trace';
import type { ClassId } from '@/content';
import type { HeroInput } from '@/sim/types';
import { raceObjective, type HudScene } from '../scenes/HudScene';
import { KEY_SPRITE } from '../view/LevelView';
import type { MazeScene } from '../scenes/MazeScene';
import type { AudioDirector } from '../audio/AudioDirector';
import { forcedMazeMusic, playingInstruments, type ForcedBossStage, type ForcedMusicPhase } from '../audio/musicSelect';
import { TRACKS } from '../audio/tracks';
import { lastGenTiming, type GenTiming } from '../mazeGen/asyncLevel';
import { calmEnemies, gatherParty, hurtSeat } from './partyPrep';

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
    /** Emote đang vẽ trên đầu từng chỗ (US-PARTY-19). */
    emotes: (string | null)[];
    /** Emote đang có hiệu lực theo bảng dữ liệu (chỗ, chỉ số) — để phân biệt lỗi mạng với lỗi vẽ. */
    emoteBoard: [number, number][];
    /** Nhật ký emote đã vẽ theo chỗ: [biểu tượng, Date.now()]. */
    emoteSeen: [string, number][][];
    /** Mức ping đã vẽ theo chỗ (good/fair/bad/unknown, NET-PING-01). */
    pingLevels: string[];
    /** Thẻ Đội của ván tới lúc này. */
    team: unknown;
    /** US-091-15: loại động cơ theo ghế ở host (null = ghế không có Lối); null cả mảng = cỗ máy tắt / máy khách (World phản chiếu không chạy cỗ máy). */
    eng: (string | null)[] | null;
  } | null;
  /** Chỉ host: dịch chuyển anh hùng chỗ `seat` tới ô (tx,ty) (test). */
  partyMove(seat: number, tx: number, ty: number): void;
  /** Chỉ host: cho anh hùng chỗ `seat` ngã (test ngã + cứu). */
  partyDown(seat: number): void;
  /** Chỉ host: đặt máu anh hùng chỗ `seat` theo tỉ lệ (test nút Giúp). */
  partyHurt(seat: number, ratio: number): void;
  /** Chỉ host: đưa cả đội tới con quái còn sống gần nhất rồi hạ nó (chỗ 0 gây đòn) — test EXP theo từng bé. Trả về số quái đã hạ (0/1). */
  partyKill(): number;
  /** Gửi emote thẳng qua phiên LAN, bỏ qua giới hạn của nút (test: máy nhận phải tự bỏ emote dồn). */
  partyEmoteRaw(e: number): void;
  /** Bấm emote như nút (qua giới hạn 2 s): true nếu gửi được. */
  partyEmote(e: number): boolean;
  /** Chỉ host: mọi quái ngừng đánh (hồi chiêu vô hạn) để bài test ngã/cứu/Giúp không bị quái làm nhiễu. */
  partyCalm(): void;
  /** Chỉ host: tập cả đội sát chỗ 0 (trong ~1,2 ô), xóa hồi chiêu Giúp, quái ngừng đánh, mọi bé bất tử 3 s — để bước Giúp luôn trong tầm và không bị bẫy/quái làm nhiễu (test). */
  partyGather(): void;
  /** Cắt kết nối WebSocket của máy này như rớt Wi-Fi (kết nối sẽ tự nối lại; `holdMs` > 0 = mất mạng hẳn ngần ấy ms rồi mới nối lại được). */
  partyDrop(holdMs?: number): void;
  /** Vào thẳng màn `levelId` bằng nhân vật thử nghề `cls` (tạo nếu chưa có), hạt giống `seed`. Xong khi màn đã dựng. */
  load(levelId: string, cls?: ClassId, seed?: string): Promise<boolean>;
  /** US-MAZE-07: số đo lần dựng màn gần nhất (worker/đồng bộ, ms chặn luồng chính). */
  mazeGen(): GenTiming | null;
  /** Bật/tắt trace từng tick (Docs/qa/TRACE.md). Bật lại = trace mới. */
  trace(on: boolean, opts?: { everyTicks?: number; maxLines?: number }): void;
  /** Trace đang/đã ghi (JSONL), rỗng nếu chưa bật. */
  traceDump(): string;
  /** Bản đồ màn hiện tại (lưới, cửa ra, chìa, cửa, rương, dấu an toàn, quái…). */
  mapDump(): MapDump | null;
  /** Đặt máu boss theo tỉ lệ máu tối đa (test đổi pha: pha đổi ở đòn trúng kế tiếp). */
  bossHp(ratio: number): boolean;
  /** Ép pha nhạc của vùng hiện tại ('day' | 'night' | 'boss'; null = trả về chọn nhạc tự động). `fadeMs` mặc định như game (ngày ↔ đêm 8000, boss 1500). Null nếu chưa ở mê cung. */
  setMusicPhase(phase: ForcedMusicPhase | null, fadeMs?: number, stage?: ForcedBossStage, sky?: 'day' | 'night'): MusicState | null;
  /** Nhạc mê cung hiện tại: bài, BPM, crossfade lần đổi gần nhất, có đang ép không, bài đang phát thật, GĐ boss + lớp/nhạc cụ đang bật. */
  music(): MusicState | null;
}

export interface MusicState {
  track: string;
  bpm: number | null;
  fadeMs: number;
  forced: ForcedMusicPhase | null;
  /** Bài WebAudio đang phát (null = chưa có thao tác mở khoá âm thanh). */
  playing: string | null;
  /** GĐ boss của tâm trạng nhạc (1 ngoài trận boss). */
  stage: number;
  /** Pha ngày/đêm riêng của trận boss (lớp `sky`, Lâu Đài GĐ2). */
  sky: 'day' | 'night';
  /** Nhạc cụ của từng lớp GĐ đang bật (vd Thành Cổ GĐ3: [['guitar'], ['strings','choir']]). */
  layers: string[][];
  /** Mọi nhạc cụ đang phát: phần nền + lớp GĐ (không trùng). */
  instruments: string[];
  /** Âm lượng 3 bus đang áp (US-AUD-04): nhạc / hiệu ứng / giọng. */
  gains: { music: number; sfx: number; voice: number };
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
  let lastTrace: WorldTrace | null = null;
  let botScene: MazeScene | null = null;
  let botWorld: unknown = null;
  const botStep = () => {
    const m = maze();
    if (m && bot) m.input2.override = bot.input();
  };
  const audio = () => game.registry.get('audio') as AudioDirector | undefined;
  let forcedPhase: ForcedMusicPhase | null = null;
  const musicState = (): MusicState | null => {
    const a = audio();
    if (!a) return null;
    const mood = a.mazeMood;
    return {
      track: a.mazeTrack,
      bpm: TRACKS[a.mazeTrack]?.bpm ?? null,
      fadeMs: a.lastFadeMs,
      forced: a.forced ? forcedPhase : null,
      playing: a.playing,
      stage: mood.phase,
      sky: mood.night ? 'night' : 'day',
      ...playingInstruments(a.mazeTrack, mood),
      gains: { ...a.gains },
    };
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
      if (!m) return;
      m.god = on;
      m.world.godMode = on; // có hiệu lực ngay, không chờ bước sim kế tiếp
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
        emotes: [...m.partyEmotes],
        emoteBoard: p.emotes.active(performance.now()).map((e) => [e.seat, e.e] as [number, number]),
        emoteSeen: m.partyEmoteSeen.map((x) => x.map((y) => [y[0], y[1]] as [string, number])),
        pingLevels: [...m.partyPingLevels],
        team: p.teamCard(),
        eng: w.engines ? w.engines.lanes.map((l) => l?.kind ?? null) : null,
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
      if (m && app.party?.isHost) hurtSeat(m.world, seat, ratio);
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
      // Sát thương = máu quái (số hiện trên màn nhỏ, không 9 chữ số); giáp/dao động ±10% có thể chưa đủ → đánh thêm tới khi chết.
      for (let i = 0; i < 6 && e.alive; i++) w.hitEnemy(e, Math.max(1, e.hp), { x: e.pos.x - 20, y: e.pos.y }, 0, 0, { seat: 0, ignoreShield: true });
      return 1;
    },
    partyGather: () => {
      const m = maze();
      if (m && app.party?.isHost) gatherParty(m.world);
    },
    partyEmote: (e) => !!app.party?.sendEmote(e),
    partyEmoteRaw: (e) => {
      app.party?.session.emote(e);
    },
    partyCalm: () => {
      const m = maze();
      if (m && app.party?.isHost) calmEnemies(m.world);
    },
    mazeGen: () => lastGenTiming(),
    load: async (levelId, cls = 'ranger', seed = 'trace') => {
      const name = `Thử ${cls}`;
      let c = app.store.get().characters.find((x) => x.name === name && x.classId === cls);
      c ??= await app.createCharacter({ name, classId: cls, gender: 'male' });
      const before = maze()?.world ?? null;
      app.nextRunSeed = seed;
      try {
        await app.play(c.id, levelId);
        for (let i = 0; i < 400; i++) {
          const m = maze();
          if (m && m.world !== before) return true;
          await new Promise((r) => setTimeout(r, 50));
        }
        return false;
      } finally {
        // Màn không dựng (lỗi/hết giờ): hạt giống thử không được lọt sang ván thật kế tiếp.
        if (app.nextRunSeed === seed) app.nextRunSeed = null;
      }
    },
    trace: (on, opts = {}) => {
      const m = maze();
      if (!m) return;
      if (!on) {
        m.trace = null;
        return;
      }
      const cls = app.store.get().characters.find((x) => x.id === app.store.get().charId)?.classId;
      lastTrace = m.trace = new WorldTrace(m.world, { everyTicks: opts.everyTicks, maxLines: opts.maxLines, cls: cls ? [cls] : [], meta: { seed: (m as unknown as { runId: string }).runId, source: 'browser' } });
    },
    traceDump: () => lastTrace?.text() ?? '',
    mapDump: () => {
      const m = maze();
      if (!m) return null;
      const d = mapDump(m.world);
      // Lớp nhìn thấy (A-04/A-06): chữ mục tiêu đúng như HUD (màn đua có mục tiêu riêng), hình chìa trên sàn, lớp trang trí đã vẽ.
      d.objective = raceObjective(m.world.level.id) ?? d.objective;
      d.keyKind = { frame: KEY_SPRITE.frame, tint: `#${KEY_SPRITE.tint.toString(16).padStart(6, '0')}`, region: m.world.level.regionId };
      d.decor = m.levelView?.decor;
      if (m.mineView) d.mine = m.mineView.state();
      if (m.swampView) d.swamp = m.swampView.state();
      if (m.gearView) d.gear = m.gearView.state();
      if (m.castleView) d.castle = m.castleView.state();
      return d;
    },
    bossHp: (ratio) => {
      const b = maze()?.world.boss;
      if (!b) return false;
      b.hp = Math.max(1, Math.round(b.maxHp * Math.min(1, Math.max(0, ratio))));
      return true;
    },
    setMusicPhase: (phase, fadeMs, stage, sky) => {
      const a = audio();
      const m = maze();
      if (!a) return null;
      if (phase === null) {
        forcedPhase = null;
        a.force(null);
        return musicState();
      }
      if (!m) return null;
      const pick = forcedMazeMusic(m.world.level.regionId, phase, fadeMs, stage ?? 1, sky === 'night'); // ném lỗi nếu stage sai
      forcedPhase = phase;
      a.force(pick);
      return musicState();
    },
    music: () => musicState(),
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
