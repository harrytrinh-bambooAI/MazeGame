// Scene chơi một màn: chạy mô phỏng bước cố định, đồng bộ hình ảnh, chuyển sự kiện sang App (thưởng, lưu).
import Phaser from 'phaser';
import type { App } from '@/app/App';
import { uuidFrom } from '@/core/ids';
import { Rng } from '@/core/rng';
import { skillsFor } from '@/domain/character/skills';
import { characterStats } from '@/domain/items/equipment';
import type { HeroWeapon } from '@/sim/hero';
import { TILE } from '@/sim/grid';
import { levelRegion, resolveLevel } from '@/sim/resolveLevel';
import type { SimEvent } from '@/sim/types';
import { STEP_MS, World, type WorldSnapshot } from '@/sim/world';
import { createAnimations, queueBundle } from '../assets/AssetLoader';
import { TRACKS } from '../audio/tracks';
import { createMechViews, type MechView } from '../view/mech';
import type { AudioDirector } from '../audio/AudioDirector';
import { Sfx } from '../audio/Sfx';
import { DEPTH, RES } from '../config';
import { PerfMonitor } from '../dev/PerfMonitor';
import { InputMap } from '../input/InputMap';
import { BossView, EnemyView, HeroView, PetView } from '../view/ActorView';
import { FogView } from '../view/FogView';
import { FxView } from '../view/FxView';
import { LevelView } from '../view/LevelView';

export interface MazeSceneData {
  app: App;
  charId: string;
  levelId: string;
  /** Tiếp tục lượt chơi dở: giữ runId (khóa thưởng không đổi → không nhận trùng) + ảnh chụp trạng thái. */
  resume?: { runId: string; state: unknown };
}

const AUTOSAVE_MS = 30_000;

const MAX_STEPS_PER_FRAME = 6;
const MAX_STEPS_FAST = 40;

export class MazeScene extends Phaser.Scene {
  app!: App;
  world!: World;
  input2!: InputMap;
  readonly perf = new PerfMonitor();
  private data_!: MazeSceneData;
  private levelView!: LevelView;
  private mechViews: MechView[] = [];
  private heroView!: HeroView;
  private enemyViews = new Map<number, EnemyView>();
  private fx!: FxView;
  private fog!: FogView;
  private bossView: BossView | null = null;
  private petView: PetView | null = null;
  private slowGfx!: Phaser.GameObjects.Graphics;
  private slowDrawn = 0;
  private stunTipShown = false;
  private lastSaveAt = 0;
  private sfx!: Sfx;
  private acc = 0;
  private paused = false;
  private finished = false;
  private runId = '';
  private unsubs: (() => void)[] = [];
  /** Bật bởi hook test: anh hùng không mất máu. */
  god = false;
  get isVillage() {
    return this.data_.levelId === 'village';
  }

  /** Hook test: tua nhanh mô phỏng (1 = thời gian thật). */
  timeScale = 1;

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
    this.runId = data.resume?.runId ?? uuidFrom(new Rng(`${data.charId}:${data.levelId}:${Date.now()}`));
    this.lastSaveAt = 0;
  }

  preload() {
    queueBundle(this, levelRegion(this.app.content, this.data_.levelId));
  }

  create() {
    createAnimations(this);
    const { app } = this;
    const content = app.content;
    const char = app.service.view(this.data_.charId)!.character;
    const resolved = resolveLevel(content, this.data_.levelId, char.level);
    const level = resolved.level;
    app.setRunName(resolved.name);
    this.world = new World(level, content, {
      seed: this.runId,
      heroStats: characterStats(content, char, app.service.view(this.data_.charId)!.items),
      petId: char.petId,
    });

    this.applyWeapon();
    if (this.data_.resume?.state) {
      try {
        this.world.restore(this.data_.resume.state as WorldSnapshot);
        app.toast('Tiếp tục hành trình từ điểm an toàn gần nhất.', 'info');
      } catch (e) {
        console.warn('Không khôi phục được lượt chơi dở', e);
      }
    }
    this.levelView = new LevelView(this, this.world, `tiles_${level.regionId}`);
    this.mechViews = createMechViews(this, this.world);
    if (this.isVillage) this.levelView.drawTower(Object.keys(char.flags).filter((f) => f.startsWith('boss:')).length);
    const heroAtlas = `${char.classId}_${char.gender === 'male' ? 'm' : 'f'}`;
    const hasAtlas = (k: string) => this.textures.exists(k) || this.textures.exists(`${k}-0`);
    this.heroView = new HeroView(this, hasAtlas(heroAtlas) ? heroAtlas : 'guardian_m', this.world.hero);
    for (const e of this.world.enemies) this.enemyViews.set(e.uid, new EnemyView(this, e));
    const shooter = this.world.enemies.find((e) => e.def.attack.projectileSpeed)?.def.atlas ?? null;
    this.fx = new FxView(this, shooter);
    this.fog = new FogView(this, this.world);
    this.bossView = null;
    this.slowDrawn = 0;
    this.stunTipShown = false;
    if (this.world.boss) this.bossView = new BossView(this, this.world.boss);
    this.petView = this.world.pet ? new PetView(this, this.world.pet) : null;
    this.slowGfx = this.add.graphics().setDepth(DEPTH.floorObjects + 2);
    this.sfx = new Sfx(this);

    const cam = this.cameras.main;
    cam.setZoom(RES);
    // Lề ngoài bản đồ để anh hùng ở góc không bị khung HUD che.
    cam.setBounds(-TILE * 3, -TILE * 2.5, level.grid.w * TILE + TILE * 6, level.grid.h * TILE + TILE * 5);
    cam.startFollow(this.heroView.sprite, false, 0.14, 0.14, 0, 30);
    cam.setDeadzone(48, 32);
    cam.setBackgroundColor(0x080a12);

    const settings = app.store.get().settings;
    this.input2 = new InputMap(this, settings.bindings);
    this.input2.holdToAttack = settings.holdToAttack;
    this.input2.onPause = () => app.pause();
    this.input2.onBag = () => app.openBag();
    this.input2.onPotion = () => void this.drinkPotion();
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
      app.bus.on('characterChanged', () => this.refreshStats()),
      app.bus.on('saveNow', () => this.saveProgress()),
    );
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      for (const u of this.unsubs) u();
      this.unsubs = [];
    });

    this.scene.launch('Hud', { app, maze: this });
    if (!this.isVillage) this.time.delayedCall(600, () => app.tutorial('move'));
    this.perf.reset();
  }

  override update(_time: number, delta: number) {
    this.perf.record(delta);
    if (this.paused || this.finished) return;
    const t0 = performance.now();
    this.acc += Math.min(delta, 100) * this.timeScale;
    const maxSteps = this.timeScale > 1 ? MAX_STEPS_FAST : MAX_STEPS_PER_FRAME;
    let steps = 0;
    while (this.acc >= STEP_MS && steps < maxSteps) {
      if (this.god) this.world.hero.hp = this.world.hero.maxHp;
      this.events.emit('prestep');
      this.world.step(this.input2.consume());
      for (const ev of this.world.drainEvents()) {
        this.onSimEvent(ev);
        for (const v of this.mechViews) v.onEvent?.(ev);
      }
      this.acc -= STEP_MS;
      steps++;
    }
    if (steps === maxSteps) this.acc = 0;
    if (this.world.time - this.lastSaveAt >= AUTOSAVE_MS) this.saveProgress();
    this.updateMusic(); // máy quá chậm: bỏ nợ thời gian thay vì "tua nhanh"
    const alpha = this.acc / STEP_MS;
    const now = this.world.time;
    this.heroView.update(this.world.hero, alpha, now);
    for (const e of this.world.enemies) {
      let v = this.enemyViews.get(e.uid);
      if (!v) this.enemyViews.set(e.uid, (v = new EnemyView(this, e)));
      if (v.update(e, alpha, now, this.world.vision.isVisible(e.pos.x, e.pos.y)) && !e.alive) this.enemyViews.delete(e.uid);
    }
    if (this.world.pet && this.petView) this.petView.update(this.world.pet, alpha, now);
    const boss = this.world.boss;
    if (boss && this.bossView) this.bossView.update(boss, alpha, now, this.world.vision.isVisible(boss.pos.x, boss.pos.y));
    if (this.world.slowTiles.size !== this.slowDrawn) this.drawSlowZones();
    this.fx.syncProjectiles(this.world.projectiles, alpha);
    this.fx.syncHeroShots(this.world.heroShots, alpha);
    this.fx.update(now);
    this.levelView.sync();
    for (const v of this.mechViews) v.update(alpha, now);
    this.fog.update();
    this.levelView.questDoneAll(this.world.questDone);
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
        if (!this.world.hero.ranged) sfx.swing();
        break;
      case 'heroShot':
        sfx.shoot();
        break;
      case 'heroShotGone':
        fx.oneShot(ev.aoe > 0 ? 'fire_burst' : ev.fx.startsWith('light') || ev.fx.startsWith('fire') ? 'hit_magic' : 'hit_ranger', ev.x, ev.y, ev.aoe > 0 ? 1.2 : 0.8);
        break;
      case 'skillCast':
        sfx.levelUp();
        break;
      case 'skillFail':
        if (ev.reason === 'mana') app.toast('Chưa đủ mana — đợi thanh xanh hồi lại.', 'warn');
        else if (ev.reason === 'locked') app.toast('Kỹ năng K mở ở cấp 3.', 'info');
        break;
      case 'shieldOn':
        sfx.door();
        break;
      case 'heroBlock':
        fx.burst(ev.x + this.world.hero.facing.x * 24, ev.y - 20, ev.full ? 0xffd23f : 0x2de2ff, 8);
        sfx.clang();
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
          .claim({ kind: 'enemy', key: this.key(ev.spawnId), enemyId: ev.enemyId, level: ev.level, elite: ev.elite })
          .then((r) => {
            if (!r || r.duplicate) return;
            fx.number(ev.x, ev.y - 24, `+${r.exp} EXP`, '#9BFF3C');
            if (r.gold) this.time.delayedCall(180, () => fx.number(ev.x + 20, ev.y - 10, `+${r.gold} vàng`, '#FFD23F'));
            sfx.coin();
          });
        break;
      case 'telegraph':
        if (ev.uid >= 0) app.tutorial('telegraph');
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
        this.shake(120, 0.004);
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
        if (ev.treasure) {
          // Rương kho báu: thưởng nằm trong thưởng nhiệm vụ (questComplete) — không cấp thưởng rương thường.
          sfx.chest();
          fx.burst(ev.x, ev.y, 0xffd23f, 30);
          break;
        }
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
        this.saveProgress();
        if (this.world.time > 100) app.toast('Điểm an toàn: hồi phục & đã lưu.', 'info');
        break;
      case 'questProgress':
        app.toast(`${this.world.quests.find((q) => q.id === ev.questId)?.name}: ${ev.progress}/${ev.target}`, 'info');
        break;
      case 'questComplete':
        sfx.win();
        void app.questComplete({
          key: this.key(`quest:${ev.questId}`),
          templateId: ev.templateId,
          difficulty: ev.difficulty,
          regionId: this.world.level.regionId,
          level: this.world.level.level,
          name: ev.name,
        });
        this.levelView.questDoneAll(this.world.questDone);
        break;
      case 'questRevealed':
        this.levelView.revealChest(ev.spawnId);
        sfx.key();
        app.toast('Đủ mảnh bản đồ! Rương kho báu đã hiện ra — xem dấu trên bản đồ nhỏ.', 'reward');
        break;
      case 'cageGuarded':
        app.toast(`Còn ${ev.guards} quái canh quanh lồng — hạ hết rồi mở lồng.`, 'warn');
        sfx.locked();
        break;
      case 'lightLit':
        fx.burst(ev.x, ev.y - 30, 0x9bff3c, 20);
        sfx.heal();
        break;
      case 'supplyTaken':
        sfx.coin();
        break;
      case 'petAlert': {
        // "!" trên đầu pet + vệt chỉ hướng bí mật (chỉ báo, không tự mở).
        const t = this.add
          .text(ev.x, ev.y - 50, '!', { fontFamily: 'Baloo 2, sans-serif', fontSize: '34px', fontStyle: '800', color: '#FFD23F', stroke: '#14122B', strokeThickness: 6 })
          .setOrigin(0.5)
          .setResolution(RES)
          .setDepth(DEPTH.fx);
        this.tweens.add({ targets: t, y: t.y - 20, alpha: 0, delay: 700, duration: 400, onComplete: () => t.destroy() });
        const ang = Math.atan2(ev.targetY - ev.y, ev.targetX - ev.x);
        fx.burst(ev.x + Math.cos(ang) * 40, ev.y + Math.sin(ang) * 40, 0xffd23f, 6);
        sfx.key();
        break;
      }
      case 'petBeam': {
        const g = this.add.graphics().setDepth(DEPTH.fx);
        g.lineStyle(4, 0x9bff3c, 0.9).lineBetween(ev.fromX, ev.fromY - 20, ev.toX, ev.toY - 20);
        this.tweens.add({ targets: g, alpha: 0, duration: 250, onComplete: () => g.destroy() });
        break;
      }
      case 'petTeleport':
        fx.burst(ev.x, ev.y, 0x2de2ff, 10);
        break;
      case 'npcTalk':
        sfx.key();
        void app.npcTalk(ev.npcId);
        break;
      case 'gateUse': {
        const c = app.character;
        if (ev.regionId === 'forest' || c?.unlockedRegions.includes(ev.regionId)) app.openJourneys(ev.regionId);
        else {
          sfx.locked();
          const name = app.content.regionById.get(ev.regionId)?.name ?? '';
          app.toast(`Cổng ${name} còn khóa — thanh tẩy boss vùng trước để mở.`, 'warn');
        }
        break;
      }
      case 'exitLocked':
        sfx.locked();
        app.toast('Cổng còn bị Bóng Tối khóa — hãy thanh tẩy Gấu Rêu trước!', 'warn');
        break;
      case 'bossAwake':
        app.toast(`${ev.name} thức giấc! Đi ra khỏi vùng cam để né đòn.`, 'warn');
        this.shake(400, 0.006);
        this.events.emit('bossAwake');
        break;
      case 'bossHit':
        fx.number(ev.x, ev.y - 40, ev.exposed ? `${ev.damage}!` : String(ev.damage), ev.exposed ? '#FFD23F' : '#FFFFFF', ev.exposed);
        fx.burst(ev.x, ev.y - 20, ev.exposed ? 0xc08bff : 0x2de2ff, ev.exposed ? 14 : 8);
        this.bossView?.flash(now);
        sfx.hit();
        break;
      case 'bossPhase':
        app.toast('Gấu Rêu biến hình! Coi chừng Pháo Bào Tử và rêu tối làm chậm.', 'warn');
        this.shake(600, 0.006);
        break;
      case 'bossStunned':
        fx.burst(ev.x, ev.y, 0xffd23f, 20);
        this.shake(250, 0.008);
        sfx.clang();
        if (!this.stunTipShown) {
          this.stunTipShown = true;
          app.toast('Gấu đâm vào cột và bị choáng — lõi lộ ra, đánh ngay!', 'reward');
        }
        break;
      case 'bossSlam':
        this.shake(220, 0.007);
        fx.burst(ev.x, ev.y, 0x9bff3c, 14);
        break;
      case 'bossSpore':
        fx.burst(ev.x, ev.y, 0x9bff3c, 10);
        break;
      case 'bossDefeated':
        sfx.levelUp();
        fx.burst(ev.x, ev.y, 0x2de2ff, 40);
        app.toast('THANH TẨY! Gấu Rêu trở lại làm hộ vệ của rừng.', 'level');
        void app.bossDefeated({ bossId: ev.bossId, key: this.key(ev.spawnId), regionId: this.world.level.regionId, level: ev.level }).then((r) => {
          if (!r) return;
          fx.number(ev.x, ev.y - 60, `+${r.exp} EXP`, '#9BFF3C', true);
          this.time.delayedCall(250, () => fx.number(ev.x, ev.y - 30, `+${r.gold} vàng`, '#FFD23F', true));
        });
        break;
      case 'hint':
        if (ev.text === 'nightfall') app.tutorial('night');
        if (ev.text === 'nightfall') app.toast('Màn đêm buông xuống — tầm nhìn thu hẹp. Đi gần trạm an toàn để thấy rõ hơn.', 'warn');
        else if (ev.text === 'daybreak') app.toast('Trời sáng rồi!', 'info');
        break;
      case 'enemyAttack':
        break;
    }
  }

  /** Rung màn hình — tắt khi bật "Giảm chuyển động". */
  private shake(ms: number, intensity: number) {
    if (!this.app.store.get().settings.reduceMotion) this.cameras.main.shake(ms, intensity);
  }

  /** Nhạc theo tình huống: boss khi boss thức; đêm chậm hơn (crossfade 8 s). */
  private updateMusic() {
    const audio = this.registry.get('audio') as AudioDirector | undefined;
    if (!audio) return;
    if (this.isVillage) return audio.setMazeTrack('village', 2000);
    const boss = this.world.boss;
    if (boss && boss.state !== 'dormant' && boss.alive) return audio.setMazeTrack('boss', 1500);
    const night = this.world.clock.phase === 'night' || this.world.clock.phase === 'dusk';
    const id = `${this.world.level.regionId}_${night ? 'night' : 'day'}`;
    audio.setMazeTrack(TRACKS[id] ? id : night ? 'forest_night' : 'forest_day', 8000);
  }

  /** Lưu lượt chơi dở (nền, không chặn khung hình). */
  saveProgress() {
    if (!this.world || this.finished || this.isVillage) return;
    this.lastSaveAt = this.world.time;
    void this.app.saveMaze(this.data_.levelId, this.runId, this.world.snapshot());
  }

  /** Rêu tối GĐ2: mảng tím #8A2BE2 mờ (bảng boss). */
  private drawSlowZones() {
    const g = this.slowGfx.clear();
    const { w } = this.world.grid;
    g.fillStyle(0x8a2be2, 0.45);
    for (const i of this.world.slowTiles) g.fillRect((i % w) * TILE, Math.floor(i / w) * TILE, TILE, TILE);
    this.slowDrawn = this.world.slowTiles.size;
    this.tweens.add({ targets: g, alpha: { from: 0, to: 1 }, duration: 600 });
  }

  /** H: dùng bình hồi phục (Input 3.1). Không phí bình khi đầy máu. */
  private async drinkPotion() {
    const h = this.world.hero;
    if (this.paused || h.state === 'down') return;
    if (h.hp >= h.maxHp) {
      this.app.toast('Máu đang đầy.', 'info');
      return;
    }
    const r = await this.app.cmd<{ effect: { type: string; amount: number }; left: number }>('inventory.useConsumable', { consumableId: 'hp_potion' });
    if (!r) return;
    const heal = Math.round(h.maxHp * r.effect.amount);
    h.hp = Math.min(h.maxHp, h.hp + heal);
    this.fx.number(h.pos.x, h.pos.y, `+${heal}`, '#3FE07F', true);
    this.fx.burst(h.pos.x, h.pos.y, 0x3fe07f, 12);
    this.sfx.heal();
    this.app.toast(`Bình hồi phục: còn ${r.left}.`, 'info');
  }

  /** Kiểu đánh theo vũ khí đang cầm (búa 2 tay → bộ clip & nhịp búa). */
  private applyWeapon() {
    const char = this.app.character;
    const view = char ? this.app.service.view(char.id) : undefined;
    const weaponId = char?.equipment.weapon;
    const item = weaponId ? view?.items.get(weaponId) : undefined;
    const type = item ? this.app.content.itemTemplates.get(item.templateId)?.weaponType : undefined;
    const map: Record<string, HeroWeapon> = { sword: 'sword', hammer: 'hammer', bow: 'bow', crossbow: 'bow', gun: 'gun', wand: 'wand', scepter: 'scepter', beam_cannon: 'scepter' };
    const fallback: Record<string, HeroWeapon> = { guardian: 'sword', ranger: 'bow', mage: 'wand' };
    const h = this.world.hero;
    h.weapon = (type && map[type]) || fallback[char?.classId ?? 'guardian']!;
    h.hasShield = !!char?.equipment.shield && !!view?.items.get(char.equipment.shield);
    if (char) h.skills = skillsFor(this.app.content, char.classId, char.level);
  }

  /** Đổi trang bị → cập nhật chỉ số anh hùng (giữ tỉ lệ máu). */
  private refreshStats() {
    const char = this.app.character;
    if (!char || !this.world) return;
    this.applyWeapon();
    const s = characterStats(this.app.content, char, this.app.service.view(char.id)!.items);
    const h = this.world.hero;
    const hpRatio = h.hp / h.maxHp;
    Object.assign(h, { maxHp: s.hp, maxMana: s.mana, atk: s.atk, def: s.def, speed: s.speed });
    h.hp = Math.max(1, Math.round(s.hp * hpRatio));
    h.mana = Math.min(h.mana, s.mana);
  }

  private onLevelUp() {
    const char = this.app.character;
    if (!char) return;
    const s = characterStats(this.app.content, char, this.app.service.view(char.id)!.items);
    const h = this.world.hero;
    Object.assign(h, { maxHp: s.hp, hp: s.hp, maxMana: s.mana, mana: s.mana, atk: s.atk, def: s.def, speed: s.speed });
    h.skills = skillsFor(this.app.content, char.classId, char.level);
    this.fx.burst(h.pos.x, h.pos.y, 0xffd23f, 24);
    this.sfx.levelUp();
  }
}
