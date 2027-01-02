// Một lượt chơi trong renderer 3D: dựng World THẬT (cùng luật/seed/input như MazeScene chơi một mình), bước cố định 60 Hz,
// vẽ trạng thái sim mỗi khung bằng three.js, chuyển sự kiện sim sang App (thưởng, lưu, qua màn) như Phaser làm.
import * as THREE from 'three';
import type { App } from '@/app/App';
import { touchActive } from '@/app/touch';
import { uuidFrom } from '@/core/ids';
import { Rng } from '@/core/rng';
import { petStage } from '@/domain/album';
import { skillsFor } from '@/domain/character/skills';
import { CLASS_KIT_LIVE, kitCombat, kitSkillsFor, kitWeaponOf } from '@/domain/character/classKit';
import { talentEffectsOf, talentT4Live } from '@/domain/character/talents';
import { engineOptionsFor } from '@/sim/engines/lanes';
import { characterGear, characterStats, SET_TIER_LIVE } from '@/domain/items/equipment';
import type { HeroWeapon } from '@/sim/hero';
import { Grid, TILE } from '@/sim/grid';
import { resolveLevel } from '@/sim/resolveLevel';
import type { SimEvent } from '@/sim/types';
import { STEP_MS, World, type WorldSnapshot } from '@/sim/world';
import { BossView3, EnemyView3, HeroView3, PetView3 } from './actors';
import { FollowCamera } from './camera';
import { domIcon } from '@/game/input/TouchControls';
import { elementMark, reactIcons } from '@/game/view/elementMarks';
import { engineClipRadius, EngineParticleBudget, engineStyleOf, tierFx, type EngineStyle } from '@/game/view/engineFx';
import { FxView } from './fx';
import { Hud3 } from './hud';
import { KeyInput, makeTouch } from './input';
import { LevelMesh } from './level';
import type { HeroClass } from './models';
import { PropsView } from './props';
import type { StyleModule } from './styles';
import { PAL, toX, toZ } from './units';

const AUTOSAVE_MS = 30_000;
const MAX_STEPS = 6;
const MAX_STEPS_FAST = 40;
const CLASS_NAME: Record<string, string> = { guardian: 'Hộ vệ', ranger: 'Xạ thủ', mage: 'Pháp sư', assassin: 'Sát Thủ', alchemist: 'Dược Sĩ', beastmaster: 'Người Gọi Thú' };
const CLASS_COLOR: Record<string, string> = { guardian: '#2F6BFF', ranger: '#2E8B57', mage: '#6A3DE8', assassin: '#8676EA', alchemist: '#FF4F9A', beastmaster: '#E8A43A' };

export interface RunData {
  charId: string;
  levelId: string;
  resume?: { runId: string; state: unknown };
}

export interface PerfStats {
  fps: number;
  avg: number;
  p95: number;
  frames: number;
  calls: number;
  triangles: number;
  pixelRatio: number;
  canvas: { w: number; h: number };
}

export class Render3dRun {
  readonly world: World;
  readonly input: KeyInput;
  readonly cam = new FollowCamera();
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly level: LevelMesh;
  readonly props: PropsView;
  readonly fx: FxView;
  readonly hud: Hud3;
  private hero: HeroView3;
  private enemies = new Map<number, EnemyView3>();
  private boss: BossView3 | null = null;
  private pet: PetView3 | null = null;
  private touch: ReturnType<typeof makeTouch> | null = null;
  private lights;
  private acc = 0;
  private paused = false;
  private finished = false;
  private raf = 0;
  private last = 0;
  private lastSaveAt = 0;
  private runId: string;
  private unsubs: (() => void)[] = [];
  private frames: number[] = [];
  private lastCalls = 0;
  private lastTris = 0;
  timeScale = 1;
  god = false;
  readonly levelName: string;

  constructor(
    readonly app: App,
    readonly style: StyleModule,
    readonly data: RunData,
    host: HTMLElement,
  ) {
    const content = app.content;
    const char = app.service.view(data.charId)!.character;
    const view = app.service.view(data.charId)!;
    const resolved = resolveLevel(content, data.levelId, char.level, char);
    this.levelName = resolved.name;
    app.setRunName(resolved.name);
    this.runId = data.resume?.runId ?? uuidFrom(new Rng(`${data.charId}:${data.levelId}:${Date.now()}`));
    // Cỗ máy + Giáp như MazeScene (K-251231-752). Chỉ khi t4Live: cờ tắt thì ván 3D giữ nguyên như trước.
    const engines = talentT4Live(content) ? engineOptionsFor(content, [{ classId: char.classId, flags: char.flags }]) : null;
    this.world = new World(resolved.level, content, {
      seed: this.runId,
      ...(engines ? { engines } : {}),
      ...(app.he ? { elements: true } : {}),
      ...(app.hx ? { reactions: true } : {}),
      heroStats: characterStats(content, { ...char, classKit: CLASS_KIT_LIVE, setTier: SET_TIER_LIVE }, view.items),
      petId: char.petId,
      heroGear: characterGear(content, char, view.items, SET_TIER_LIVE),
      classKit: CLASS_KIT_LIVE,
      creepLive: true, // CREEP-X3 (IN-50)
      castRefund: true,
      heroKit: CLASS_KIT_LIVE ? kitCombat(content, char.classId, char.level, talentEffectsOf(content, char.classId, char.flags, kitWeaponOf(content, char, view.items))) : null,
    });
    // Vũ khí/khiên/kỹ năng như MazeScene.applyWeapon.
    const weaponId = char.equipment.weapon;
    const item = weaponId ? view.items.get(weaponId) : undefined;
    const type = item ? content.itemTemplates.get(item.templateId)?.weaponType : undefined;
    const map: Record<string, HeroWeapon> = { sword: 'sword', hammer: 'hammer', bow: 'bow', crossbow: 'crossbow', gun: 'gun', wand: 'wand', scepter: 'scepter', beam_cannon: 'beam_cannon', dagger: 'dagger', shuriken: 'shuriken', claw: 'claw', flask: 'flask', cauldron: 'cauldron', bubbler: 'bubbler', whistle: 'whistle', beaststaff: 'beaststaff', vinewhip: 'vinewhip' };
    const fallback: Record<string, HeroWeapon> = { guardian: 'sword', ranger: 'bow', mage: 'wand', assassin: 'dagger', alchemist: 'flask', beastmaster: 'whistle' };
    const h = this.world.hero;
    h.weapon = (type && map[type]) || fallback[char.classId] || 'sword';
    h.hasShield = !!char.equipment.shield && !!view.items.get(char.equipment.shield);
    h.skills = CLASS_KIT_LIVE ? kitSkillsFor(content, char.classId, char.level, char.flags, type ?? undefined) : skillsFor(content, char.classId, char.level, char.flags);
    if (data.resume?.state) {
      try {
        this.world.restore(data.resume.state as WorldSnapshot);
      } catch (e) {
        console.warn('Không khôi phục được lượt chơi dở (3D)', e);
      }
    }

    // ---- renderer ----
    this.renderer = new THREE.WebGLRenderer({ antialias: style.id !== 'voxel', powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.domElement.dataset['testid'] = 'r3d-canvas';
    this.renderer.domElement.style.display = 'block';
    host.appendChild(this.renderer.domElement);
    this.lights = style.setup(this.renderer, this.scene);
    this.level = new LevelMesh(this.world, style);
    this.scene.add(this.level.group);
    this.props = new PropsView(this.world, style);
    this.scene.add(this.props.group);
    const uiHost = document.getElementById('touch') ?? document.body;
    this.fx = new FxView(this.world, style, uiHost);
    this.scene.add(this.fx.group);
    this.hero = new HeroView3(style, (char.classId as HeroClass) ?? 'guardian', h);
    this.scene.add(this.hero.root);
    for (const e of this.world.enemies) this.addEnemy(e.uid);
    if (this.world.boss) {
      this.boss = new BossView3(style, this.world.boss);
      this.scene.add(this.boss.root);
    }
    const pet = this.world.pet;
    if (pet) {
      this.pet = new PetView3(style, pet, petStage(content, char, char.petId));
      this.scene.add(this.pet.root);
    }
    this.hud = new Hud3(uiHost, { name: char.name, cls: CLASS_NAME[char.classId] ?? char.classId, color: CLASS_COLOR[char.classId] ?? '#2F6BFF', styleLabel: style.label, dev: app.devMode, onCamera: () => this.toggleCamera(), overlayCss: style.overlayCss });
    const settings = app.store.get().settings;
    this.fx.reduceMotion = !!settings.reduceMotion;
    this.input = new KeyInput(settings.bindings);
    this.input.holdToAttack = settings.holdToAttack;
    this.input.onPause = () => app.pause();
    this.input.onBag = () => app.openBag();
    this.input.onPotion = () => void this.drinkPotion();
    this.input.onCamera = () => this.toggleCamera();
    if (touchActive(settings.touchControls)) {
      this.touch = makeTouch(this.input, { onPause: () => app.pause(), onBag: () => app.openBag(), onPotion: () => void this.drinkPotion(), onHint: () => this.hud.toast('Gợi ý: chưa có trong bản thử 3D'), onMap: () => this.toggleCamera() }, { size: settings.touchSize, opacity: settings.touchOpacity, lefty: settings.touchLefty, haptics: true });
      this.touch.setActive(true);
      this.touch.setSlot('J', { label: 'Đánh', icon: null, cd: 0, dim: false, locked: false });
      for (const k of ['K', 'L', 'SPACE'] as const) this.touch.setSlot(k, { label: '', icon: null, cd: 0, dim: !h.skills[k], locked: !h.skills[k] });
    }
    this.unsubs.push(
      app.bus.on('pause', () => {
        this.paused = true;
        this.input.clear();
        this.touch?.setActive(false);
      }),
      app.bus.on('resume', () => {
        this.paused = false;
        this.acc = 0;
        this.last = performance.now();
        this.touch?.setActive(touchActive(app.store.get().settings.touchControls));
      }),
      app.bus.on('saveNow', () => this.saveProgress()),
    );
    this.onResize();
    window.addEventListener('resize', this.onResize);
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
    this.hud.toast(`${resolved.name} · ${style.label}`);
  }

  private onResize = () => {
    const w = window.innerWidth;
    const hgt = window.innerHeight;
    this.renderer.setSize(w, hgt, true);
    this.cam.resize(w, hgt);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
  };

  toggleCamera() {
    this.cam.mode = this.cam.mode === 'iso' ? 'top' : 'iso';
    this.hud.setCamera(this.cam.mode);
  }

  private addEnemy(uid: number) {
    const e = this.world.enemies.find((x) => x.uid === uid);
    if (!e || this.enemies.has(uid)) return;
    const v = new EnemyView3(this.style, e);
    this.scene.add(v.root);
    this.enemies.set(uid, v);
  }

  private frame = (t: number) => {
    this.raf = requestAnimationFrame(this.frame);
    const delta = Math.min(100, t - this.last);
    this.last = t;
    this.frames.push(delta);
    if (this.frames.length > 600) this.frames.shift();
    if (this.finished) return;
    if (!this.paused) {
      this.acc += delta * this.timeScale;
      const max = this.timeScale > 1 ? MAX_STEPS_FAST : MAX_STEPS;
      let steps = 0;
      while (this.acc >= STEP_MS && steps < max) {
        if (this.god) this.world.hero.hp = this.world.hero.maxHp;
        const input = this.input.consume();
        if (input.interact) this.app.coach.signal('interact');
        this.world.step(input);
        for (const ev of this.world.drainEvents()) this.onEvent(ev);
        this.acc -= STEP_MS;
        steps++;
      }
      if (steps === max) this.acc = 0;
      if (this.world.time - this.lastSaveAt >= AUTOSAVE_MS) this.saveProgress();
    }
    const alpha = this.paused ? 1 : this.acc / STEP_MS;
    this.draw(alpha, delta / 1000);
  };

  private draw(alpha: number, dt: number) {
    const w = this.world;
    const now = w.time;
    const h = w.hero;
    this.hero.update(h, alpha, now, dt);
    for (const e of w.enemies) {
      let v = this.enemies.get(e.uid);
      if (!v) {
        this.addEnemy(e.uid);
        v = this.enemies.get(e.uid)!;
      }
      if (v.update(e, alpha, now, dt, w.vision.isVisible(e.pos.x, e.pos.y), elementMark(w, e))) {
        v.dispose();
        this.enemies.delete(e.uid);
      }
    }
    if (w.boss && this.boss) this.boss.update(w.boss, alpha, now, dt, w.vision.isVisible(w.boss.pos.x, w.boss.pos.y));
    if (w.pet && this.pet) this.pet.update(w.pet, alpha, now, dt);
    this.props.update(now, dt);
    this.engBudget.beginFrame();
    this.fx.update(now, dt, alpha, this.cam.camera, window.innerWidth, window.innerHeight);
    // Ngày/đêm: giảm sáng, trời tối hơn, đom đóm rõ hơn.
    const night = w.hasDayNight ? w.clock.nightness : 0;
    this.level.update(performance.now() / 1000, night);
    const sunK = 1 - night * 0.7;
    this.lights.sun.intensity = this.lights.sun.intensity * 0.9 + (this.lights.sun.userData['base'] ??= this.lights.sun.intensity) * sunK * 0.1;
    this.lights.hemi.intensity = (this.lights.hemi.userData['base'] ??= this.lights.hemi.intensity) * (1 - night * 0.55);
    (this.scene.background as THREE.Color).set(this.style.palette.sky).multiplyScalar(1 - night * 0.6);
    (this.scene.fog as THREE.Fog).color.copy(this.scene.background as THREE.Color);
    // Camera + mặt trời bám anh hùng (bóng chỉ cần quanh màn hình).
    const hx = toX(h.prev.x + (h.pos.x - h.prev.x) * alpha);
    const hz = toZ(h.prev.y + (h.pos.y - h.prev.y) * alpha);
    this.cam.update(hx, hz, dt, this.fx.reduceMotion ? 0 : this.fx.shake);
    this.lights.sun.position.set(hx + 8, 18, hz + 6);
    this.lights.sun.target.position.set(hx, 0, hz);
    this.lights.sun.target.updateMatrixWorld();
    const st = this.perf();
    this.hud.update(h, w.boss, dt, `${st.fps.toFixed(0)} fps · ${st.calls} dc`);
    this.renderer.render(this.scene, this.cam.camera);
    this.lastCalls = this.renderer.info.render.calls;
    this.lastTris = this.renderer.info.render.triangles;
  }

  perf(): PerfStats {
    const arr = [...this.frames].sort((a, b) => a - b);
    const avg = arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
    const p95 = arr.length ? arr[Math.min(arr.length - 1, Math.floor(arr.length * 0.95))]! : 0;
    const c = this.renderer.domElement;
    return { fps: avg ? 1000 / avg : 0, avg, p95, frames: arr.length, calls: this.lastCalls, triangles: this.lastTris, pixelRatio: this.renderer.getPixelRatio(), canvas: { w: c.width, h: c.height } };
  }
  perfReset() {
    this.frames = [];
  }

  private key(spawnId: string) {
    return `run:${this.runId}:${spawnId}`;
  }

  private shake(k: number) {
    this.fx.shake = Math.max(this.fx.shake, k);
  }

  private readonly engBudget = new EngineParticleBudget();

  /** Cỗ máy T4 (AC-097G-6-5): 2 vòng màu hệ + màu phụ của Lối, mảnh màu hệ trong trần 60 / khung; giảm chuyển động = vòng đứng yên. */
  private engineT4(x: number, y: number, eng: EngineStyle) {
    const fx = this.fx;
    const r = engineClipRadius(eng.tier);
    const second = eng.lane ? parseInt(eng.lane.color2.slice(1), 16) : eng.color;
    const n = this.engBudget.take(tierFx(eng.tier).particles);
    if (n <= 0) return;
    if (fx.reduceMotion) fx.zone(x, y, r, 450, eng.color);
    else fx.shockwave(x, y, r, eng.color);
    fx.zone(x, y, r * 0.6, 300, second);
    fx.burst(x, y, eng.color, Math.ceil(n / 2), 5);
    fx.burst(x, y, second, Math.floor(n / 2), 5);
  }

  private reactAt: number[] = [];

  private onEvent(ev: SimEvent) {
    const { app, fx } = this;
    const w = this.world;
    const now = w.time;
    const h = w.hero;
    switch (ev.type) {
      case 'heroAttack':
        app.coach.signal('attack');
        if (!h.ranged) fx.swing(h.pos.x, h.pos.y, ev.facing, this.style.id === 'cel' ? 0xbffbff : 0xe8fbff);
        break;
      case 'heroShot':
        app.coach.signal('attack');
        break;
      case 'heroShotGone':
        fx.burst(ev.x, ev.y, ev.aoe > 0 ? PAL.orangeHot : PAL.cyan, ev.aoe > 0 ? 18 : 6, ev.aoe > 0 ? 6 : 3);
        break;
      case 'skillCast':
        app.coach.signal('skill');
        fx.zone(h.pos.x, h.pos.y, TILE * 1.2, 400, PAL.cyan);
        fx.burst(h.pos.x, h.pos.y, PAL.cyan, 14, 5, 1.0);
        break;
      case 'zoneOn':
        fx.zone(ev.x, ev.y, ev.radius, ev.ms, ev.fx.includes('ice') ? 0x9fe9ff : ev.fx.includes('vine') ? PAL.lime : PAL.cyan);
        break;
      case 'strike':
        fx.shockwave(ev.x, ev.y, ev.radius, PAL.gold);
        fx.burst(ev.x, ev.y, PAL.gold, 16, 6);
        this.shake(0.12);
        break;
      case 'skillFail':
        if (ev.reason === 'mana') this.hud.toast('Chưa đủ mana');
        else if (ev.reason === 'no_target') this.hud.toast('🎯 Lại gần quái hơn');
        else if (ev.reason === 'locked') this.hud.toast(`Kỹ năng ${ev.key} chưa mở`);
        break;
      case 'barrierBlock':
        fx.burst(ev.x, ev.y, ev.fx === 'ice' ? 0x7fe9ff : PAL.gold, 8);
        break;
      case 'skillBounce':
        fx.line(ev.fromX, ev.fromY, ev.toX, ev.toY, PAL.orangeHot, 0.18, 220);
        break;
      case 'enemyStunned':
        fx.number(ev.x, ev.y, domIcon('icons_skills', 'mark_stun', 30), '#FFD23F'); // K-643: khung atlas thay glyph chữ
        break;
      case 'heroHeal':
        fx.number(ev.x, ev.y, `+${ev.amount}`, '#9BFF3C');
        break;
      case 'heroBlock':
        fx.burst(ev.x + h.facing.x * 24, ev.y + h.facing.y * 24, ev.full ? PAL.gold : PAL.cyan, 10, 4, 0.9);
        fx.number(ev.x, ev.y, ev.full ? 'ĐỠ!' : 'đỡ', '#2DE2FF');
        break;
      case 'gearShield':
        if (ev.absorbed === 0) fx.number(ev.x, ev.y, `Khiên +${ev.amount}`, '#2DE2FF');
        break;
      case 'react': {
        // P4 bản 3D: hai hình hệ ghép tại chỗ nổ (chưa có hình quay quanh, chưa có tiếng); gộp như bản 2D.
        this.reactAt = this.reactAt.filter((t) => now - t < 1000);
        if (this.reactAt.length >= (fx.reduceMotion ? 3 : 6)) break;
        this.reactAt.push(now);
        fx.number(ev.x, ev.y - 40, reactIcons(app.content, ev.id), '#FFFFFF', true, fx.reduceMotion);
        break;
      }
      case 'enemyHit': {
        if (ev.rx) {
          this.enemies.get(ev.uid)?.flash(now);
          break;
        }
        // AC-103E-2-3: đòn có hệ → ▲ chữ to / ▽ chữ xám. Bản 3D chưa có lớp tiếng trúng đòn.
        const foe = ev.el ? w.enemies.find((e) => e.uid === ev.uid) : undefined;
        const adv = foe ? Math.sign(w.elementMul(ev.el, foe) - 1) : 0;
        const sign = adv > 0 ? '▲' : adv < 0 ? '▽' : '';
        fx.number(ev.x, ev.y, `${sign}${ev.damage}`, adv < 0 ? '#9AA0B5' : ev.killed ? '#FFD23F' : '#FFFFFF', ev.killed || adv > 0, adv !== 0 && fx.reduceMotion);
        const eng = ev.eng && app.character ? engineStyleOf(app.content, app.character.classId, app.character.flags) : null;
        if (eng && eng.tier >= 4) this.engineT4(ev.x, ev.y, eng);
        else fx.burst(ev.x, ev.y, PAL.cyan, 8, 4);
        this.enemies.get(ev.uid)?.flash(now);
        this.shake(0.05);
        break;
      }
      case 'blocked':
        fx.number(ev.x, ev.y, 'KENG!', '#FF7A1A');
        fx.burst(ev.x, ev.y, PAL.white, 6, 3);
        break;
      case 'enemyDefeated':
        fx.burst(ev.x, ev.y, PAL.lime, 18, 5);
        const eliteDiff = ev.elite ? w.level.quests?.find((q) => q.id === w.level.spawns.find((x) => x.id === ev.spawnId)?.questId)?.difficulty : undefined; // B-252: như MazeScene, mức ⭐ tinh anh theo nhiệm vụ
        void app.claim({ kind: 'enemy', key: this.key(ev.spawnId), enemyId: ev.enemyId, level: ev.level, elite: ev.elite, ...(eliteDiff ? { difficulty: eliteDiff } : {}), ...(ev.rewardPct !== undefined ? { rewardPct: ev.rewardPct } : {}), ...(ev.noLoot ? { noLoot: true } : {}) }).then((r) => {
          if (!r || r.duplicate) return;
          fx.number(ev.x, ev.y - 24, `+${r.exp} EXP`, '#9BFF3C');
          if (r.gold) {
            fx.coins(ev.x, ev.y, Math.min(8, 2 + Math.round(r.gold / 2)));
            setTimeout(() => fx.number(ev.x + 20, ev.y - 10, `+${r.gold} vàng`, '#FFD23F'), 180);
          }
        });
        break;
      case 'telegraph':
        if (ev.uid >= 0) app.tutorial('telegraph');
        break;
      case 'projectileGone':
        fx.burst(ev.x, ev.y, PAL.lime, 5, 3);
        break;
      case 'heroHurt':
        fx.number(ev.x, ev.y, `-${ev.damage}`, '#FF4D4D');
        this.hero.flash(now, 70);
        this.shake(0.22);
        break;
      case 'heroDown':
        app.noteRescue();
        this.hud.toast('Đội cứu hộ đang tới đón bạn…');
        break;
      case 'heroRespawn':
        this.hud.toast('Bạn được đưa về điểm an toàn.');
        this.cam.snap();
        break;
      case 'chestOpened':
        fx.burst(ev.x, ev.y, PAL.gold, ev.treasure ? 30 : 18, 5, 0.6);
        if (ev.treasure) break;
        void app.claim({ kind: 'chest', key: this.key(ev.spawnId), regionId: w.level.regionId, level: w.level.level }).then((r) => {
          if (!r || r.duplicate) return;
          fx.coins(ev.x, ev.y, 6);
          fx.number(ev.x, ev.y - 20, `+${r.gold} vàng`, '#FFD23F', true);
          setTimeout(() => fx.number(ev.x, ev.y, `+${r.exp} EXP`, '#9BFF3C'), 200);
        });
        break;
      case 'keyTaken':
        fx.burst(h.pos.x, h.pos.y, PAL.lime, 12, 4, 1.0);
        this.hud.toast('Nhặt được chìa khóa hình lá!');
        break;
      case 'doorOpened':
        fx.burst(h.pos.x + h.facing.x * 40, h.pos.y + h.facing.y * 40, PAL.lime, 14, 4, 1.0);
        break;
      case 'doorLocked':
        this.hud.toast('Cửa khóa — cần chìa khóa hình lá.');
        break;
      case 'exitReached':
        this.finished = true;
        void app.completeLevel({ chestsTotal: w.chests.length, chestsOpened: w.chests.filter((c) => c.opened).length, questsTotal: w.quests.length, questsDone: w.quests.filter((q) => q.done).length });
        break;
      case 'exitLocked':
        this.hud.toast(`Cổng còn khóa — thanh tẩy ${w.boss?.displayName ?? 'boss'} trước!`);
        break;
      case 'safeEntered':
        if (ev.healed) fx.burst(h.pos.x, h.pos.y, PAL.lime, 14, 3, 1.0);
        void app.atSafePoint(ev.healed);
        this.saveProgress();
        break;
      case 'questProgress':
        this.hud.toast(`${w.quests.find((q) => q.id === ev.questId)?.name ?? 'Nhiệm vụ'}: ${ev.progress}/${ev.target}`);
        break;
      case 'questComplete':
        if (ev.storyId || ev.stepOf) break;
        void app.questComplete({ key: this.key(`quest:${ev.questId}`), templateId: ev.templateId, difficulty: ev.difficulty, regionId: w.level.regionId, level: w.level.level, name: ev.name });
        break;
      case 'storyComplete':
        void app.storyComplete(ev.storyId);
        break;
      case 'lightLit':
        fx.burst(ev.x, ev.y, PAL.lime, 20, 4, 1.8);
        break;
      case 'petAlert':
        fx.number(ev.x, ev.y, '!', '#FFD23F', true);
        break;
      case 'petBeam':
        fx.line(ev.fromX, ev.fromY, ev.toX, ev.toY, PAL.lime, 0.14, 260);
        break;
      case 'petTeleport':
        fx.burst(ev.x, ev.y, PAL.cyan, 10, 3, 1.4);
        break;
      case 'bossAwake':
        this.hud.toast(`${ev.name} thức giấc! Ra khỏi vùng cam để né đòn.`);
        this.shake(0.3);
        break;
      case 'bossHit': {
        fx.number(ev.x, ev.y - 40, ev.exposed ? `${ev.damage}!` : String(ev.damage), ev.exposed ? '#FFD23F' : '#FFFFFF', ev.exposed);
        const eng = ev.eng && app.character ? engineStyleOf(app.content, app.character.classId, app.character.flags) : null;
        if (eng && eng.tier >= 4) this.engineT4(ev.x, ev.y, eng);
        else fx.burst(ev.x, ev.y, ev.exposed ? 0xc08bff : PAL.cyan, ev.exposed ? 14 : 8, 5, 1.6);
        this.boss?.flash(now);
        break;
      }
      case 'bossPhase':
        this.hud.toast('Gấu Rêu biến hình! Coi chừng Pháo Bào Tử và rêu tối.');
        this.shake(0.4);
        break;
      case 'bossStunned':
        fx.burst(ev.x, ev.y, PAL.gold, 20, 6, 2.2);
        fx.number(ev.x, ev.y, '★ CHOÁNG ★', '#FFD23F', true);
        this.shake(0.35);
        break;
      case 'bossSlam':
        fx.shockwave(ev.x, ev.y, 92, 0xffd08a);
        fx.burst(ev.x, ev.y, 0x8a6a3a, 18, 5, 0.3);
        this.shake(0.4);
        break;
      case 'bossSpore':
        fx.burst(ev.x, ev.y, PAL.lime, 12, 4, 0.5);
        break;
      case 'bossFx':
        if (ev.fx === 'beam' && ev.dir) fx.line(ev.x, ev.y, ev.x + ev.dir.x * (ev.radius ?? 18 * TILE), ev.y + ev.dir.y * (ev.radius ?? 18 * TILE), PAL.white, 0.5, 300);
        else fx.burst(ev.x, ev.y, PAL.cyan, 10, 4);
        break;
      case 'bossDefeated':
        fx.burst(ev.x, ev.y, PAL.cyan, 40, 7, 1.5);
        fx.burst(ev.x, ev.y, PAL.gold, 30, 6, 1.5);
        fx.coins(ev.x, ev.y, 12);
        this.hud.toast('THANH TẨY! Gấu Rêu trở lại làm hộ vệ của rừng.');
        void app.bossDefeated({ bossId: ev.bossId, key: this.key(ev.spawnId), regionId: w.level.regionId, level: ev.level, ...(ev.difficulty ? { difficulty: ev.difficulty } : {}) }).then((r) => {
          if (!r) return;
          fx.number(ev.x, ev.y - 60, `+${r.exp} EXP`, '#9BFF3C', true);
        });
        break;
      case 'hint':
        if (ev.text === 'nightfall') this.hud.toast('Màn đêm buông xuống — tầm nhìn thu hẹp.');
        else if (ev.text === 'daybreak') this.hud.toast('Trời sáng dần.');
        break;
      case 'npcTalk':
        void app.npcTalk(ev.npcId);
        break;
      case 'gateUse':
        app.openJourneys(ev.regionId);
        break;
      default:
        break;
    }
  }

  /** K-796: như MazeScene (HOTFIX-0421) — đang trừ bình thì không nhận lệnh uống thứ hai. */
  private drinking = false;
  private async drinkPotion() {
    const h = this.world.hero;
    if (this.paused || h.state === 'down' || this.drinking) return;
    if (h.hp >= h.maxHp) return this.hud.toast('Máu đang đầy.');
    this.drinking = true;
    const r = await this.app
      .cmd<{ effect: { type: string; amount: number }; left: number }>('inventory.useConsumable', { consumableId: 'hp_potion' })
      .finally(() => (this.drinking = false));
    if (!r) return;
    const heal = Math.round(h.maxHp * r.effect.amount);
    h.hp = Math.min(h.maxHp, h.hp + heal);
    this.fx.number(h.pos.x, h.pos.y, `+${heal}`, '#3FE07F', true);
    this.fx.burst(h.pos.x, h.pos.y, 0x3fe07f, 12, 3, 1.0);
  }

  saveProgress() {
    if (this.finished || this.data.levelId === 'village') return;
    this.lastSaveAt = this.world.time;
    void this.app.saveMaze(this.data.levelId, this.runId, this.world.snapshot());
  }

  heroTile() {
    const h = this.world.hero;
    return { tx: Grid.tileOf(h.pos.x), ty: Grid.tileOf(h.pos.y) };
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.onResize);
    for (const u of this.unsubs) u();
    this.input.dispose();
    this.touch?.destroy();
    this.hud.dispose();
    this.fx.dispose();
    this.level.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
