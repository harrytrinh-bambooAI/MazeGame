// Đợt 1A "cảm giác chiến đấu" (FEATURES-VIRAL §3e) — điều phối hiệu ứng ở lớp hình cho MazeScene:
// khựng hình, lóe trắng, lùi hình, mảnh vỡ, rung, số nảy, nổ khi hạ (A1) · vòng chuỗi đòn (A2) · né hoàn hảo (A3) ·
// Pin kỹ năng (A4) · phóng camera điện thoại/phòng boss · khoảnh khắc thắng boss. KHÔNG đổi mô phỏng (chỉ đọc sự kiện/vị trí);
// riêng Pin kỹ năng gán tạm `hero.skills` như applyWeapon vẫn làm (chỉ chơi một mình) — golden n=1 không đi qua lớp này.
import Phaser from 'phaser';
import type { JuiceConfig, SkillDef } from '@/content';
import type { Hero } from '@/sim/hero';
import type { SimEvent } from '@/sim/types';
import type { World } from '@/sim/world';
import { frameSource } from '../assets/AssetLoader';
import type { Sfx } from '../audio/Sfx';
import { DEPTH, ZOOM, layout } from '../config';
import { SEAT_COLORS } from './seats';
import { ReactFx } from './reactFx';
import { cameraZoomFactor, isPhoneCanvas } from '../viewport';
import { pickTrialTile, TrialTimer, type TrialPick } from '../skillTrial';
import type { BuffId } from '@/sim/buffs';
import { buffTexKey, ensureBuffTextures } from './buffIcons';
import type { BossView, EnemyView, HeroView } from './ActorView';
import type { FxView } from './FxView';
import { ComboTracker, comboPitch, HitStop, particleCapFor, PerfectDodge, shakeFor, TimeFx } from './juice';

/** Màu mảnh vỡ theo vùng: lá (rừng), pha lê, rêu, ốc vít đồng, vàng nhật nguyệt. */
const DEBRIS: Record<string, number> = {
  forest: 0x6fcf4a,
  crystal_mine: 0x9fe8ff,
  mist_swamp: 0xa7c4a0,
  gear_citadel: 0xc98a4b,
  sun_moon_castle: 0xffd23f,
  village: 0xc9a36b,
};

/** AC-103E-2-3: nhiều đòn cùng lúc chỉ một tiếng hệ mỗi chừng này (ms, chung cho hai tiếng). */
const ELEMENT_CUE_GAP_MS = 300;

/** Hệ màu hạt hạ quái theo nghề (palette skillFx): Sát Thủ = đom đóm tím Ám (AC-096-12-7), Dược Sĩ = đom đóm lime Độc dược (DUOC-SI-ART-097 §2 #9), Gọi Thú = hổ phách Sinh Vật; nghề khác = màu mặc định. */
export const KILL_ELEMENT: Partial<Record<string, string>> = { assassin: 'am', alchemist: 'doc', beastmaster: 'sinhvat' };

export interface FeelHost {
  scene: Phaser.Scene;
  world: () => World;
  fx: () => FxView;
  sfx: () => Sfx;
  reduceMotion: () => boolean;
  enemyView: (uid: number) => EnemyView | undefined;
  bossView: () => BossView | null;
  heroView: () => HeroView;
  mySeat: () => number;
  clsOf: (seat: number) => string | undefined;
  toast: (text: string) => void;
  /** Phản ứng hệ: hình bé ở chỗ `seat` và màu ghế của bé đó (viền khi hai bé ghép). */
  heroSprite?: (seat: number) => { x: number; y: number } | undefined;
  seatColor?: (seat: number) => number;
  /** Lần đầu thấy ▲ / nổ phản ứng: lớp ngoài đọc câu một lần mỗi hồ sơ. */
  hint?: (kind: 'he' | 'react') => void;
}

export interface TrialSetup {
  /** Có đặt Pin ở màn này (đã xét làng/chơi chung/cấp). */
  allowed: boolean;
  pick: TrialPick | null;
  seed: string;
  /** Test: luôn đặt Pin (bỏ tỉ lệ xuất hiện). */
  force: boolean;
}

export class CombatFeel {
  readonly j: JuiceConfig;
  private hitStop: HitStop;
  private time = new TimeFx();
  private lastScale = 1;
  readonly combo: ComboTracker;
  readonly dodge: PerfectDodge;
  private zoomTarget = 0;
  /** Số lần né hoàn hảo trong lượt (test/thống kê, chỉ hình). */
  perfectDodges = 0;
  private elementCueAt = -Infinity;
  private rfx: ReactFx | null = null;
  // Pin kỹ năng
  readonly trial = new TrialTimer();
  trialPos: { x: number; y: number } | null = null;
  private trialPick: TrialPick | null = null;
  private trialGfx: Phaser.GameObjects.Graphics | null = null;
  private trialIcon: Phaser.GameObjects.GameObject | null = null;
  private trialHud: Phaser.GameObjects.Graphics | null = null;
  /** K-393 vật bổ trợ: hình trên map theo id vật; HUD (vòng thời gian + icon) trên đầu bé của máy này. */
  private buffViews = new Map<number, Phaser.GameObjects.Image>();

  constructor(
    private h: FeelHost,
    j: JuiceConfig,
    private heroRadius: number,
  ) {
    this.j = j;
    this.hitStop = new HitStop(j.hitStopMs, j.hitStopGapMs);
    this.combo = new ComboTracker(j.combo.windowMs, j.combo.minHits);
    this.dodge = new PerfectDodge(j.perfectDodge);
    h.fx().setParticleCap(particleCapFor(j, isPhoneCanvas(layout.cssH)));
    h.fx().maxNumbers = j.numbers.max;
    h.scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.setScale(1));
  }

  // ───────────── sự kiện sim → hiệu ứng ─────────────

  /** Trả true nếu đã tự vẽ sự kiện này (MazeScene bỏ phần vẽ cũ). */
  onEvent(ev: SimEvent, mine: boolean, actor: Hero): boolean {
    const now = this.h.world().time;
    const fx = this.h.fx();
    const j = this.j;
    switch (ev.type) {
      case 'react': {
        const r = this.reactFx();
        if (r) {
          r.react(ev);
          this.h.hint?.('react');
        }
        return true;
      }
      case 'enemyHit': {
        // AC-103R-2-2: sát thương phản ứng không thêm số, không tính là đòn của bé (không khựng / rung / chuỗi).
        if (ev.rx) {
          fx.debris(ev.x, ev.y, this.debrisColor(), j.particles.hit);
          this.h.enemyView(ev.uid)?.flash(now, j.flashMs, this.h.reduceMotion());
          return true;
        }
        if (ev.el) this.reactFx()?.mark(ev.uid, ev.el);
        // AC-103E-2-3: đòn có hệ của bé máy này → ▲ số to / ▽ số xám nhỏ + tiếng riêng. `el` chỉ có khi ván bật hệ.
        const foe = mine && ev.el ? this.h.world().enemies.find((e) => e.uid === ev.uid) : undefined;
        const adv = foe ? Math.sign(this.h.world().elementMul(ev.el, foe) - 1) : 0;
        const sign = adv > 0 ? '▲' : adv < 0 ? '▽' : '';
        const size = adv > 0 ? 1.35 : adv < 0 ? 0.8 : 1;
        const still = adv !== 0 && this.h.reduceMotion(); // AC-103E-2-4: dấu đứng yên
        if (ev.crit) fx.number(ev.x, ev.y, `${sign}${ev.damage}!`, '#FF4D6D', true, Math.max(1.5, ev.killed ? j.numbers.killScale : 1) * size, still); // chí mạng: to hơn + đỏ hồng, có dấu "!" (không chỉ dựa màu)
        else fx.number(ev.x, ev.y, `${sign}${ev.damage}`, adv < 0 ? '#9AA0B5' : ev.killed ? '#FFD23F' : '#FFFFFF', ev.killed, (ev.killed ? j.numbers.killScale : 1) * size, still);
        if (adv) this.elementCue(adv > 0 ? 'elemUp' : 'elemDown');
        if (adv > 0) this.h.hint?.('he');
        fx.debris(ev.x, ev.y, this.debrisColor(), j.particles.hit);
        const v = this.h.enemyView(ev.uid);
        v?.flash(now, j.flashMs, this.h.reduceMotion());
        if (mine && ev.backstab) fx.backstabStar(ev.x, ev.y - 30); // đòn hiểm: sao vàng khung fx_weapons.backstab_star (K-251231-640); không chữ "giết", không máu
        if (v && !this.h.reduceMotion()) {
          const dx = ev.x - actor.pos.x;
          const dy = ev.y - actor.pos.y;
          const d = Math.hypot(dx, dy) || 1;
          v.kick((dx / d) * j.knockbackPx, (dy / d) * j.knockbackPx, now, j.knockbackMs);
        }
        if (mine) this.onMyHit(now, ev.killed);
        return true;
      }
      case 'bossHit':
        if (mine) this.onMyHit(now, ev.killed);
        if (mine && ev.backstab) fx.backstabStar(ev.x + 34, ev.y - 40); // đòn hiểm lên boss (cờ từ sim, đi qua mạng trong `ev`)
        fx.debris(ev.x, ev.y - 20, this.debrisColor(), j.particles.hit);
        return false;
      case 'enemyDefeated':
        fx.killBurst(ev.x, ev.y, 0x9bff3c, j.particles.kill, KILL_ELEMENT[this.h.clsOf(ev.seat ?? this.h.mySeat()) ?? '']);
        this.dodge.cancelNear(ev.x, ev.y);
        return false;
      case 'telegraph':
        this.dodge.telegraph(ev.shape, now, ev.durationMs);
        return false;
      case 'heroHurt':
        if (mine) this.dodge.hurt(now);
        return false;
      case 'bossSlam':
        this.shake('bossSlam');
        return false;
      case 'bossDefeated':
        this.victory(ev.x, ev.y);
        return false;
      default:
        return false;
    }
  }

  /** Hệ mà quái `uid` đang chờ ghép phản ứng (null: không chờ, hoặc ván không có phản ứng). */
  waiting(uid: number): string | null {
    return this.reactFx()?.waiting(uid) ?? null;
  }

  /** Chỉ tạo khi ván có phản ứng hệ (`hx`); tắt thì không thêm vật nào. */
  private reactFx(): ReactFx | null {
    const w = this.h.world();
    if (!w.reactions || !w.elements) return null;
    return (this.rfx ??= new ReactFx(
      {
        scene: this.h.scene,
        now: () => this.h.world().time,
        reduceMotion: () => this.h.reduceMotion(),
        sfx: () => this.h.sfx(),
        enemy: (uid) => {
          const v = this.h.enemyView(uid);
          return v?.sprite.visible && this.h.world().enemies.some((e) => e.uid === uid && e.alive) ? v.sprite : null;
        },
        hero: (seat) => this.h.heroSprite?.(seat),
        seatColor: (seat) => this.h.seatColor?.(seat) ?? SEAT_COLORS[seat] ?? 0xffffff,
      },
      w.content,
    ));
  }

  private elementCue(cue: 'elemUp' | 'elemDown') {
    const t = performance.now();
    if (t - this.elementCueAt < ELEMENT_CUE_GAP_MS) return;
    this.elementCueAt = t;
    this.h.sfx().play(cue);
  }

  private onMyHit(now: number, killed: boolean) {
    const real = performance.now();
    this.time.hold(real, this.hitStop.trigger(real, this.h.reduceMotion()));
    this.shake(killed ? 'kill' : 'hit');
    const n = this.combo.hit(now);
    if (n >= this.j.combo.minHits) this.h.sfx().combo(comboPitch(n, this.j.combo.minHits, this.j.combo.maxPitchSteps));
  }

  private shake(kind: 'hit' | 'kill' | 'bossSlam') {
    const s = shakeFor(this.j, kind, this.h.reduceMotion());
    if (s) this.h.scene.cameras.main.shake(s.ms, s.intensity);
  }

  private debrisColor() {
    return DEBRIS[this.h.world().level.regionId] ?? 0xc9c6e0;
  }

  /** Thắng boss: chậm 0,5 s + boss vỡ thành mảnh sáng + anh hùng "tạo dáng" (phóng nhẹ) + cúp nảy. */
  private victory(x: number, y: number) {
    const fx = this.h.fx();
    const j = this.j;
    this.time.slow(performance.now(), j.victory.slowMoMs, j.victory.slowMoScale, this.h.reduceMotion());
    fx.killBurst(x, y, 0xfff4c2, j.particles.boss);
    fx.debris(x, y, 0x2de2ff, 8);
    fx.screenFlash(0xffffff, 0.3, 400);
    const hv = this.h.heroView();
    const hero = this.h.world().hero;
    this.h.scene.time.delayedCall(j.victory.slowMoMs, () => {
      fx.number(hero.pos.x, hero.pos.y - 40, '🏆', '#FFD23F', true, 1.6);
      fx.sparkle(hero.pos.x, hero.pos.y);
      if (this.h.reduceMotion()) return;
      const s = hv.sprite.scaleX;
      this.h.scene.tweens.add({ targets: hv.sprite, scaleX: s * 1.2, scaleY: s * 1.2, duration: 220, yoyo: true, hold: Math.max(0, j.victory.poseMs - 440), ease: 'Back.out' });
    });
  }

  // ───────────── mỗi bước sim / mỗi khung ─────────────

  /** Sau mỗi bước sim: kiểm né hoàn hảo bằng vị trí anh hùng của máy này. */
  afterStep() {
    const w = this.h.world();
    const me = w.hero;
    if (me.state === 'down') return;
    if (this.dodge.step(w.time, me.pos, this.heroRadius)) this.onPerfectDodge(me);
  }

  private onPerfectDodge(me: Hero) {
    const j = this.j.perfectDodge;
    this.perfectDodges++;
    const fx = this.h.fx();
    this.time.slow(performance.now(), j.slowMoMs, j.slowMoScale, this.h.reduceMotion());
    fx.screenFlash(0xbff4ff, 0.22, 260);
    fx.sparkle(me.pos.x, me.pos.y);
    this.h.sfx().sparkle();
  }

  /** Mỗi khung hình: nhịp hình (khựng/chậm), vòng chuỗi, zoom camera, Pin kỹ năng. */
  frame() {
    const w = this.h.world();
    const now = w.time;
    this.setScale(this.time.scale(performance.now()));
    const me = w.hero;
    const hv = this.h.heroView();
    this.h.fx().comboRing(hv.sprite.x, hv.sprite.y, this.combo.shown(now) ? this.combo.count(now) : 0, this.combo.left(now));
    this.updateZoom(w);
    this.updateTrial(w, me, hv);
    this.updateBuffs(w);
    if (w.reactions && w.elements) this.rfx?.frame();
    else this.rfx?.clear();
  }

  // ───────────── Vật bổ trợ (K-393) ─────────────

  /** Vật trên map: hình riêng theo loại (buffIcons); icon HUD của bé nằm ở HudScene (hàng icon, không còn vòng trên đầu). */
  private updateBuffs(w: World) {
    const sc = this.h.scene;
    // Vật trên map: thêm cái mới, bỏ cái đã nhặt (nguồn = w.buffDrops của host / ảnh mạng).
    const live = new Set<number>();
    for (const d of w.buffDrops) {
      live.add(d.id);
      if (this.buffViews.has(d.id)) continue;
      ensureBuffTextures(sc);
      const t = sc.add.image(d.x, d.y, buffTexKey(d.kind)).setDisplaySize(36, 36).setDepth(DEPTH.floorObjects + 5);
      if (!this.h.reduceMotion()) sc.tweens.add({ targets: t, y: d.y - 6, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.buffViews.set(d.id, t);
    }
    for (const [id, t] of this.buffViews) {
      if (live.has(id)) continue;
      sc.tweens.killTweensOf(t);
      t.destroy();
      this.buffViews.delete(id);
    }
  }

  /** Hook test: đặt một vật bổ trợ cạnh bé của máy này (chỉ máy chạy sim). */
  debugBuffHere(kind: BuffId): boolean {
    const w = this.h.world();
    const me = w.heroes[this.h.mySeat()] ?? w.hero;
    w.buffDrops.push({ id: 900000 + w.buffDrops.length + w.tick, kind, x: Math.round(me.pos.x), y: Math.round(me.pos.y) });
    return true;
  }

  /** Tạm dừng/thoát: trả nhịp hoạt ảnh về bình thường (globalTimeScale dùng chung cả game). */
  release() {
    this.setScale(1);
  }

  private setScale(k: number) {
    if (k === this.lastScale) return;
    this.lastScale = k;
    this.h.scene.anims.globalTimeScale = k;
    this.h.scene.tweens.timeScale = k;
  }

  private updateZoom(w: World) {
    const boss = w.boss;
    const bossRoom = !!boss && boss.state !== 'dormant' && boss.alive;
    const z = ZOOM * cameraZoomFactor(layout.cssH, bossRoom, this.j.zoom);
    if (z === this.zoomTarget) return;
    const first = this.zoomTarget === 0;
    this.zoomTarget = z;
    const cam = this.h.scene.cameras.main;
    if (first || this.h.reduceMotion() || this.j.zoom.easeMs <= 0) cam.setZoom(z);
    else cam.zoomTo(z, this.j.zoom.easeMs, 'Sine.easeInOut', true);
  }

  /** Mục tiêu zoom hiện tại (test). */
  get zoom() {
    return this.zoomTarget;
  }

  // ───────────── Pin kỹ năng (A4) ─────────────

  setupTrial(s: TrialSetup) {
    this.trialPick = s.pick;
    const w = this.h.world();
    this.trialPos = s.allowed && s.pick ? pickTrialTile(w.level, s.seed, this.j.skillTrial.chance, s.force) : null;
    if (this.trialPos) this.drawTrialPickup(this.trialPos, s.pick!.skill);
  }

  private drawTrialPickup(p: { x: number; y: number }, skill: SkillDef) {
    const sc = this.h.scene;
    const g = (this.trialGfx = sc.add.graphics().setDepth(DEPTH.floorObjects + 4).setPosition(p.x, p.y));
    // Pin: thân vàng + cực + tia sét.
    g.fillStyle(0x2de2ff, 0.25).fillCircle(0, 0, 30);
    g.fillStyle(0x14122b, 1).fillRoundedRect(-14, -22, 28, 40, 6);
    g.fillStyle(0xffd23f, 1).fillRoundedRect(-11, -19, 22, 34, 4);
    g.fillStyle(0xffd23f, 1).fillRect(-5, -27, 10, 6);
    const src = frameSource(sc, 'icons_skills', skill.id);
    this.trialIcon = src
      ? sc.add.image(p.x, p.y - 2, src.key, src.frame).setDisplaySize(24, 24).setDepth(DEPTH.floorObjects + 5)
      : sc.add.text(p.x, p.y - 2, '⚡', { fontSize: '20px' }).setOrigin(0.5).setDepth(DEPTH.floorObjects + 5);
    if (!this.h.reduceMotion()) sc.tweens.add({ targets: [g, this.trialIcon], y: '-=6', duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }

  private updateTrial(w: World, me: Hero, hv: HeroView) {
    const now = w.time;
    if (this.trialPos && this.trialPick && me.state !== 'down') {
      const p = this.trialPos;
      if (Math.hypot(me.pos.x - p.x, me.pos.y - p.y) <= this.j.skillTrial.pickupRadius) this.takeTrial(me, p);
    }
    if (this.trial.expired(now)) {
      const pk = this.trialPick;
      if (pk && me.skills[pk.key] === pk.skill) delete me.skills[pk.key];
      this.trialHud?.clear();
      this.h.fx().burst(me.pos.x, me.pos.y, 0x8c97ad, 8);
      return;
    }
    if (!this.trial.active(now)) return;
    // Pin nhỏ trên đầu (bên trái vòng chuỗi) rút dần theo thời gian còn lại.
    const g = (this.trialHud ??= this.h.scene.add.graphics().setDepth(DEPTH.fx + 2)).clear();
    const k = this.trial.left(now) / this.j.skillTrial.durationMs;
    const x = hv.sprite.x - 58;
    const y = hv.sprite.y - 110;
    g.fillStyle(0x14122b, 0.8).fillRoundedRect(x - 2, y - 2, 18, 34, 4);
    g.fillStyle(0xffd23f, 1).fillRect(x + 4, y - 6, 6, 4);
    g.fillStyle(k < 0.25 ? 0xff7a1a : 0x9bff3c, 1).fillRect(x + 1, y + 1 + 28 * (1 - k), 12, 28 * k);
  }

  private takeTrial(me: Hero, p: { x: number; y: number }) {
    const pk = this.trialPick!;
    this.trialPos = null;
    if (this.trialGfx) this.h.scene.tweens.killTweensOf([this.trialGfx, this.trialIcon!]);
    this.trialGfx?.destroy();
    this.trialIcon?.destroy();
    this.trial.start(this.h.world().time, this.j.skillTrial.durationMs, pk);
    this.applyTrial(me);
    me.mana = me.maxMana;
    this.h.fx().burst(p.x, p.y, 0xffd23f, 20);
    this.h.fx().number(p.x, p.y - 20, '🔋', '#FFD23F', true, 1.4);
    this.h.sfx().charge();
    this.h.toast(`🔋 Thử chiêu ${pk.key === 'SPACE' ? 'Space' : pk.key}!`);
  }

  /** Hook test: đặt Pin cạnh anh hùng (bỏ tỉ lệ/cấp) — false nếu nghề đã mở cả L và Space. */
  debugTrialHere(): boolean {
    if (!this.trialPick) return false;
    const me = this.h.world().hero;
    this.trialPos = { x: me.pos.x, y: me.pos.y };
    this.drawTrialPickup(this.trialPos, this.trialPick.skill);
    return true;
  }

  /** Gán lại kỹ năng thử (sau khi applyWeapon dựng lại bộ kỹ năng thật). */
  applyTrial(me = this.h.world().hero) {
    const pk = this.trial.pick;
    if (pk && this.trial.active(this.h.world().time) && !me.skills[pk.key]) me.skills[pk.key] = pk.skill;
  }
}
