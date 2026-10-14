// Scene chơi một màn: chạy mô phỏng bước cố định, đồng bộ hình ảnh, chuyển sự kiện sang App (thưởng, lưu).
import Phaser from 'phaser';
import type { App } from '@/app/App';
import { uuidFrom } from '@/core/ids';
import { Rng } from '@/core/rng';
import { finalStats } from '@/domain/character/stats';
import { TILE } from '@/sim/grid';
import { parseAsciiLevel } from '@/sim/level';
import type { SimEvent } from '@/sim/types';
import { STEP_MS, World } from '@/sim/world';
import { createAnimations, queueBundle } from '../assets/AssetLoader';
import { Sfx } from '../audio/Sfx';
import { RES } from '../config';
import { PerfMonitor } from '../dev/PerfMonitor';
import { InputMap } from '../input/InputMap';
import { EnemyView, HeroView } from '../view/ActorView';
import { FxView } from '../view/FxView';
import { LevelView } from '../view/LevelView';

export interface MazeSceneData {
  app: App;
  charId: string;
  levelId: string;
}

const MAX_STEPS_PER_FRAME = 6;

export class MazeScene extends Phaser.Scene {
  app!: App;
  world!: World;
  input2!: InputMap;
  readonly perf = new PerfMonitor();
  private data_!: MazeSceneData;
  private levelView!: LevelView;
  private heroView!: HeroView;
  private enemyViews = new Map<number, EnemyView>();
  private fx!: FxView;
  private sfx!: Sfx;
  private acc = 0;
  private paused = false;
  private finished = false;
  private runId = '';
  private unsubs: (() => void)[] = [];
  /** Bật bởi hook test: anh hùng không mất máu. */
  god = false;

  constructor() {
    super('Maze');
  }

  init(data: MazeSceneData) {
    this.data_ = data;
    this.app = data.app;
    this.acc = 0;
    this.paused = false;
    this.finished = false;
    this.enemyViews.clear();
    this.runId = uuidFrom(new Rng(`${data.charId}:${data.levelId}:${Date.now()}`));
  }

  preload() {
    const level = this.app.content.levels.get(this.data_.levelId)!;
    queueBundle(this, level.regionId);
  }

  create() {
    createAnimations(this);
    const { app } = this;
    const content = app.content;
    const levelData = content.levels.get(this.data_.levelId)!;
    const level = parseAsciiLevel(levelData.id, levelData.regionId, levelData.level, levelData.rows);
    const char = app.service.view(this.data_.charId)!.character;
    const cls = content.classes.get(char.classId)!;
    this.world = new World(level, content, {
      seed: this.runId,
      heroStats: finalStats(cls, content.progression, char.level, []),
    });

    this.levelView = new LevelView(this, this.world, `tiles_${levelData.regionId}`);
    const heroAtlas = `${char.classId}_${char.gender === 'male' ? 'm' : 'f'}`;
    this.heroView = new HeroView(this, this.textures.exists(heroAtlas) ? heroAtlas : 'guardian_m', this.world.hero);
    for (const e of this.world.enemies) this.enemyViews.set(e.uid, new EnemyView(this, e));
    const shooter = this.world.enemies.find((e) => e.def.attack.projectileSpeed)?.def.atlas ?? null;
    this.fx = new FxView(this, shooter);
    this.sfx = new Sfx(this);

    const cam = this.cameras.main;
    cam.setZoom(RES);
    // Lề ngoài bản đồ để anh hùng ở góc không bị khung HUD che.
    cam.setBounds(-TILE * 3, -TILE * 2.5, level.grid.w * TILE + TILE * 6, level.grid.h * TILE + TILE * 5);
    cam.startFollow(this.heroView.sprite, false, 0.14, 0.14, 0, 30);
    cam.setDeadzone(48, 32);
    cam.setBackgroundColor(0x0d1a12);

    this.input2 = new InputMap(this);
    this.input2.onPause = () => app.pause();
    this.unsubs.push(
      app.bus.on('pause', () => {
        this.paused = true;
        this.input2.clear();
      }),
      app.bus.on('resume', () => {
        this.paused = false;
        this.acc = 0;
      }),
      app.bus.on('levelUp', () => this.onLevelUp()),
    );
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      for (const u of this.unsubs) u();
      this.unsubs = [];
    });

    this.scene.launch('Hud', { app, maze: this });
    this.perf.reset();
  }

  override update(_time: number, delta: number) {
    this.perf.record(delta);
    if (this.paused || this.finished) return;
    const t0 = performance.now();
    this.acc += Math.min(delta, 100);
    let steps = 0;
    while (this.acc >= STEP_MS && steps < MAX_STEPS_PER_FRAME) {
      if (this.god) this.world.hero.hp = this.world.hero.maxHp;
      this.world.step(this.input2.consume());
      for (const ev of this.world.drainEvents()) this.onSimEvent(ev);
      this.acc -= STEP_MS;
      steps++;
    }
    if (steps === MAX_STEPS_PER_FRAME) this.acc = 0; // máy quá chậm: bỏ nợ thời gian thay vì "tua nhanh"
    const alpha = this.acc / STEP_MS;
    const now = this.world.time;
    this.heroView.update(this.world.hero, alpha, now);
    for (const e of this.world.enemies) {
      let v = this.enemyViews.get(e.uid);
      if (!v) this.enemyViews.set(e.uid, (v = new EnemyView(this, e)));
      if (v.update(e, alpha, now) && !e.alive) this.enemyViews.delete(e.uid);
    }
    this.fx.syncProjectiles(this.world.projectiles, alpha);
    this.fx.update(now);
    this.levelView.sync();
    this.perf.recordWork(performance.now() - t0);
  }

  private key(spawnId: string) {
    return `run:${this.runId}:${spawnId}`;
  }

  private onSimEvent(ev: SimEvent) {
    const { app, fx, sfx } = this;
    const now = this.world.time;
    switch (ev.type) {
      case 'heroAttack':
        sfx.swing();
        break;
      case 'heroStep':
        sfx.step();
        break;
      case 'enemyHit':
        fx.number(ev.x, ev.y, String(ev.damage), ev.killed ? '#FFD23F' : '#FFFFFF', ev.killed);
        fx.burst(ev.x, ev.y, 0x2de2ff, 8);
        this.enemyViews.get(ev.uid)?.flash(now);
        sfx.hit();
        break;
      case 'blocked':
        fx.number(ev.x, ev.y, 'KENG!', '#FF7A1A');
        fx.burst(ev.x, ev.y, 0xffffff, 6);
        sfx.clang();
        break;
      case 'enemyDefeated':
        sfx.defeat();
        fx.clearTelegraphsAt(ev.x, ev.y);
        fx.burst(ev.x, ev.y, 0x9bff3c, 16);
        void app
          .claim({ kind: 'enemy', key: this.key(ev.spawnId), enemyId: ev.enemyId, level: ev.level })
          .then((r) => {
            if (!r || r.duplicate) return;
            fx.number(ev.x, ev.y - 24, `+${r.exp} EXP`, '#9BFF3C');
            if (r.gold) this.time.delayedCall(180, () => fx.number(ev.x + 20, ev.y - 10, `+${r.gold} vàng`, '#FFD23F'));
            sfx.coin();
          });
        break;
      case 'telegraph':
        fx.telegraph(ev.shape, now, ev.durationMs);
        sfx.telegraph();
        break;
      case 'projectileFired':
        sfx.shoot();
        break;
      case 'projectileGone':
        fx.burst(ev.x, ev.y, 0x9bff3c, 5);
        break;
      case 'heroHurt':
        fx.number(ev.x, ev.y, `-${ev.damage}`, '#FF4D4D');
        this.cameras.main.shake(120, 0.004);
        this.heroView.flash(now, 70);
        sfx.hurt();
        this.events.emit('heroHurt');
        break;
      case 'heroDown':
        sfx.rescued();
        app.noteRescue();
        app.toast('Đội cứu hộ đang tới đón bạn…', 'warn');
        break;
      case 'heroRespawn':
        app.toast('Bạn được đưa về điểm an toàn. Đồ và vàng vẫn còn nguyên!', 'info');
        break;
      case 'chestOpened':
        this.levelView.openChest(ev.spawnId);
        sfx.chest();
        fx.burst(ev.x, ev.y, 0xffd23f, 18);
        void app
          .claim({ kind: 'chest', key: this.key(ev.spawnId), regionId: this.world.level.regionId, level: this.world.level.level })
          .then((r) => {
            if (!r || r.duplicate) return;
            fx.number(ev.x, ev.y - 20, `+${r.gold} vàng`, '#FFD23F', true);
            this.time.delayedCall(200, () => fx.number(ev.x, ev.y, `+${r.exp} EXP`, '#9BFF3C'));
          });
        break;
      case 'keyTaken':
        this.levelView.takeKey(ev.spawnId);
        sfx.key();
        app.toast('Nhặt được chìa khóa hình lá!', 'reward');
        break;
      case 'doorOpened':
        this.levelView.openDoor(ev.spawnId);
        sfx.door();
        break;
      case 'doorLocked':
        sfx.locked();
        app.toast('Cửa khóa — cần chìa khóa hình lá.', 'warn');
        break;
      case 'exitReached':
        this.finished = true;
        sfx.win();
        void app.completeLevel();
        break;
      case 'safeEntered':
        sfx.heal();
        void app.atSafePoint();
        if (this.world.time > 100) app.toast('Điểm an toàn: hồi phục & đã lưu.', 'info');
        break;
      case 'hint':
      case 'enemyAttack':
        break;
    }
  }

  private onLevelUp() {
    const char = this.app.character;
    if (!char) return;
    const cls = this.app.content.classes.get(char.classId)!;
    const s = finalStats(cls, this.app.content.progression, char.level, []);
    const h = this.world.hero;
    Object.assign(h, { maxHp: s.hp, hp: s.hp, maxMana: s.mana, mana: s.mana, atk: s.atk, def: s.def, speed: s.speed });
    this.fx.burst(h.pos.x, h.pos.y, 0xffd23f, 24);
    this.sfx.levelUp();
  }
}
