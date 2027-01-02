// Sprite cho anh hùng & quái: chọn clip theo trạng thái + hướng, nội suy vị trí giữa các bước mô phỏng.
import { holdModeOf } from '@/domain/race';
import Phaser from 'phaser';
import type { BossBase } from '@/sim/boss';
import type { Enemy } from '@/sim/enemy';
import type { Pet } from '@/sim/pet';
import type { Hero, HeroWeapon } from '@/sim/hero';
import type { Facing4 } from '@/sim/types';
import { DEPTH, RES } from '../config';
import { frameSource } from '../assets/AssetLoader';
import { bossViewTint } from './bossPurify';
import { EnemyMarks, HeroBuffView } from './alchView';
import { CASTLE_FX, clawHooks, crouchFrame, crouchScale, enemyAtlas, enemyLook } from './castleFx';
import { auraFrame, auraKey, type SetAura } from './setAura';
import type { ElementMark } from './elementMarks';
import { enemyTargetAlpha, stepEnemyFade } from './enemyFade';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const CALM_HIT_TINT = 0xff7a2e; // cam đậm: đọc được trên nền cả năm vùng (K-274)
const CALM_HIT_MS = 300;

abstract class BaseView {
  readonly sprite: Phaser.GameObjects.Sprite;
  private currentAnim = '';
  protected flashUntil = 0;
  /** Đợt 1A: lùi hình khi trúng (chỉ hình, sim không đổi) — lệch tối đa rồi bật về trong kickMs. */
  private kickX = 0;
  private kickY = 0;
  private kickAt = 0;
  private kickMs = 0;

  constructor(
    protected scene: Phaser.Scene,
    protected atlas: string | null,
    fallback: string,
    x: number,
    y: number,
  ) {
    // Atlas chia trang (vượt 2048²) có khóa "<atlas>-0", "<atlas>-1"…; clip vẫn tên gốc.
    if (atlas && !scene.textures.exists(atlas) && scene.textures.exists(`${atlas}-0`)) atlas = `${atlas}-0`;
    this.atlas = atlas;
    const hasAtlas = !!atlas && scene.textures.exists(atlas);
    this.sprite = hasAtlas ? scene.add.sprite(x, y, atlas!) : scene.add.sprite(x, y, fallback).setOrigin(0.5, 0.9);
    this.sprite.setScale(1 / RES);
    if (!hasAtlas) this.atlas = null;
  }

  /** Phát clip "<atlas>.<clip>.<facing>"; thiếu hướng thì thử 'side' rồi 'down'. Atlas chia trang (<atlas>-0…) vẫn tìm được. */
  protected play(clipName: string | string[], facing: Facing4, restart = false) {
    if (!this.atlas) return;
    const anims = this.scene.anims;
    const base = this.atlas.replace(/-\d+$/, '');
    // Thiếu clip (art chưa vẽ) → dùng idle thay vì đứng hình. Nhiều tên = thử lần lượt (vd clip theo giai đoạn trước).
    const key = [...(Array.isArray(clipName) ? clipName : [clipName]), 'idle'].flatMap((c) => [facing, 'side', 'down'].map((f) => `${base}.${c}.${f}`)).find((k) => anims.exists(k));
    if (!key) return;
    if (key !== this.currentAnim || restart) {
      this.currentAnim = key;
      this.sprite.play(key);
    }
  }

  /** Tên hình đang vẽ (bỏ số trang); null = hình tạm. */
  get art(): string | null {
    return this.atlas?.replace(/-\d+$/, '') ?? null;
  }

  /** HP-3: thay hình tại chỗ (cùng sprite: không nháy, không đổi vị trí), giữ clip và tiến độ đang chạy.
   * Hình mới chưa nạp thì giữ nguyên. false = đang là hình tạm mà giờ đã có hình → người gọi dựng lại. */
  reskin(name: string): boolean {
    const t = this.scene.textures;
    const key = t.exists(name) ? name : `${name}-0`;
    const from = this.art;
    if (from === name || !t.exists(key)) return true;
    if (!from) return false;
    this.atlas = key;
    const old = this.currentAnim;
    const next = old.startsWith(`${from}.`) ? name + old.slice(from.length) : '';
    this.currentAnim = '';
    if (next && this.scene.anims.exists(next)) {
      const a = this.sprite.anims;
      const at = a.getProgress();
      const playing = a.isPlaying;
      this.sprite.play(next);
      a.setProgress(at);
      if (!playing) a.stop();
      this.currentAnim = next;
    } else this.play('idle', 'down');
    return true;
  }

  /** `calm` (giảm chuyển động): không chớp trắng, chỉ ám màu đứng yên, giữ lâu hơn để đòn dồn không nhấp nháy. */
  flash(now: number, ms = 90, calm = false) {
    this.flashUntil = now + (calm ? Math.max(ms, CALM_HIT_MS) : ms);
    if (calm) this.sprite.setTint(CALM_HIT_TINT);
    else this.sprite.setTintFill(0xffffff);
  }

  /** Đợt 1A: lùi hình theo hướng (dx,dy) px trong `ms` (thời gian sim). */
  kick(dx: number, dy: number, now: number, ms: number) {
    this.kickX = dx;
    this.kickY = dy;
    this.kickAt = now;
    this.kickMs = ms;
  }

  protected place(prev: { x: number; y: number }, pos: { x: number; y: number }, alpha: number, flipX: boolean, now: number) {
    const x = lerp(prev.x, pos.x, alpha);
    const y = lerp(prev.y, pos.y, alpha);
    let ox = 0;
    let oy = 0;
    if (this.kickMs > 0) {
      const k = (now - this.kickAt) / this.kickMs;
      if (k >= 1 || k < 0) this.kickMs = 0;
      else {
        const f = k < 0.25 ? k / 0.25 : (1 - k) / 0.75; // vọt nhanh, về chậm
        ox = this.kickX * f;
        oy = this.kickY * f;
      }
    }
    this.sprite.setPosition(x + ox, y + oy + (this.atlas ? 16 : 0)); // chân khung (y=112) nằm dưới tâm va chạm một chút
    this.sprite.setFlipX(flipX);
    this.sprite.setDepth(DEPTH.actors + y);
    if (this.flashUntil && now >= this.flashUntil) {
      this.flashUntil = 0;
      this.sprite.clearTint();
    }
  }

  destroy() {
    this.sprite.destroy();
  }
}

/** Bộ clip theo vũ khí: [đứng, chạy, đánh, kỹ năng]. */
const HERO_CLIPS: Record<HeroWeapon, [string, string, string, string]> = {
  sword: ['idle', 'run', 'attack_sword', 'block'],
  hammer: ['idle_hammer', 'run_hammer', 'attack_hammer', 'skill_hammer'],
  bow: ['idle', 'run', 'attack_bow', 'skill_bow'],
  gun: ['idle_gun', 'run_gun', 'attack_gun', 'skill_gun'],
  wand: ['idle', 'run', 'attack_wand', 'skill_cast'],
  scepter: ['idle_scepter', 'run_scepter', 'attack_scepter', 'skill_scepter'],
  crossbow: ['idle_crossbow', 'run_crossbow', 'attack_crossbow', 'skill_crossbow'],
  beam_cannon: ['idle_cannon', 'run_cannon', 'attack_cannon', 'skill_cannon'],
  // Sát Thủ (atlas Dom S96-04: chỉ có bộ kiếm / búa / gun, không có bộ cung): dagger → kiếm, claw → búa theo TECH; shuriken ném → bộ gun (attack_bow không có trong atlas nên trước đây rơi về idle)
  dagger: ['idle', 'run', 'attack_sword', 'block'],
  shuriken: ['idle_gun', 'run_gun', 'attack_gun', 'skill_gun'],
  claw: ['idle_hammer', 'run_hammer', 'attack_hammer', 'skill_hammer'],
  // Dược Sĩ (atlas Dom, DUOC-SI-ART-097 §1.1): Bình Ném ném bằng tay vung kiếm, Vạc → bộ búa, Ống Phun → bộ gun.
  flask: ['idle', 'run', 'attack_sword', 'skill_hammer'],
  cauldron: ['idle_hammer', 'run_hammer', 'attack_hammer', 'skill_hammer'],
  bubbler: ['idle_gun', 'run_gun', 'attack_gun', 'skill_gun'],
  // Người Gọi Thú (atlas Dom beastmaster_*, ART-099 §3): Còi → bộ kiếm, Trượng Bạn Thú → bộ búa, Roi Dây Leo → bộ gun.
  whistle: ['idle', 'run', 'attack_sword', 'skill_cast'],
  beaststaff: ['idle_hammer', 'run_hammer', 'attack_hammer', 'skill_hammer'],
  vinewhip: ['idle_gun', 'run_gun', 'attack_gun', 'skill_gun'],
};
/** Clip ngã khi trúng đòn riêng theo vũ khí; nghề cũ chỉ có `hurt` (gọi tên khác sẽ rơi về đứng yên). */
const HERO_HURT: Partial<Record<HeroWeapon, string>> = { beaststaff: 'hurt_hammer', vinewhip: 'hurt_gun' };

export class HeroView extends BaseView {
  private lastAttackAt = -1;
  private lastCastAt = -1;
  private shieldFx: Phaser.GameObjects.Sprite | null = null;
  private shieldKey = '';
  /** US-M4X-27-2: VFX bộ chồng lớp (viền / vòng chân / hào quang), null = không bộ nào đạt 2 món. */
  private aura: SetAura | null = null;
  private auraGfx: Phaser.GameObjects.Graphics | null = null;
  private auraDrawn = '';
  private reduceMotion: () => boolean = () => false;
  /** Màu hệ của chiêu khiên (từ elementStyles của nội dung) cho vòng khiên mặc định; null = giữ màu hình gốc. */
  shieldTint: (fx: string) => number | null = () => null;

  constructor(scene: Phaser.Scene, atlas: string, hero: Hero) {
    super(scene, atlas, 'ph_actor', hero.pos.x, hero.pos.y);
    this.hpBar = scene.add.graphics().setDepth(DEPTH.fx - 1);
  }

  private hpBar: Phaser.GameObjects.Graphics;
  private lastBarKey = '';

  /** Thanh máu trên đầu anh hùng (giống quái, nhưng luôn hiện, rộng hơn, xanh lá → vàng → đỏ khi nguy). */
  private updateHpBar(h: Hero) {
    const frac = Math.max(0, Math.min(1, h.hp / (h.maxHp || 1)));
    const x = Math.round(this.sprite.x - 24);
    const y = Math.round(this.sprite.y - (this.atlas ? 90 : 60));
    const key = `${x},${y},${frac.toFixed(3)},${h.state === 'down'}`;
    if (key === this.lastBarKey) return;
    this.lastBarKey = key;
    const g = this.hpBar.clear();
    if (h.state === 'down') return;
    const color = frac > 0.5 ? 0x4dff88 : frac > 0.25 ? 0xffd23f : 0xff4d4d;
    g.fillStyle(0x000000, 0.7).fillRect(x - 2, y - 2, 52, 10);
    g.fillStyle(0x2a2f45, 1).fillRect(x, y, 48, 6);
    if (frac > 0) g.fillStyle(color, 1).fillRect(x, y, Math.max(2, 48 * frac), 6);
    g.fillStyle(0xffffff, 0.25).fillRect(x, y, 48 * frac, 2);
  }

  private stealthRing: Phaser.GameObjects.Graphics | null = null;
  private stealthKey = '';
  private stealthMax = 0; // thời lượng ẩn đã thấy (ms): lớn nhất của phần còn lại; không ghi cứng 3000 (K-590 L7)

  /** Vòng bóng quanh bé đang ẩn: cung tím cạn dần theo thời lượng Hóa Bóng; chỉ Màn Đêm thì vòng đầy. Không chữ, không nhấp nháy. */
  private updateStealthRing(h: Hero, now: number, on: boolean) {
    if (!on) {
      this.stealthRing?.setVisible(false);
      this.stealthKey = '';
      this.stealthMax = 0;
      return;
    }
    const g = (this.stealthRing ??= this.scene.add.graphics());
    this.stealthMax = Math.max(this.stealthMax, h.stealthUntil - now);
    const frac = h.stealthUntil > now ? Math.min(1, (h.stealthUntil - now) / this.stealthMax) : 1;
    const x = Math.round(this.sprite.x);
    const y = Math.round(this.sprite.y - (this.atlas ? 6 : 0));
    const key = `${x},${y},${frac.toFixed(2)}`;
    g.setVisible(true).setDepth(this.sprite.depth + 1);
    if (key === this.stealthKey) return;
    this.stealthKey = key;
    g.clear().lineStyle(8, 0x1b1f3b, 0.85).strokeCircle(x, y, 44);
    g.lineStyle(4, 0xb9a7ff, 1).beginPath().arc(x, y, 44, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac, false).strokePath();
  }

  private alch: HeroBuffView | null = null;
  /** Hàng icon buff trên đầu (MazeScene xếp chồng khi các bé đứng sát). */
  get buffRow() {
    return this.alch;
  }

  override destroy() {
    this.alch?.destroy();
    this.hpBar.destroy();
    this.stealthRing?.destroy();
    this.shieldFx?.destroy();
    this.auraGfx?.destroy();
    super.destroy();
  }

  /** Ẩn / hiện cả bé: thanh máu, vòng chân bộ, vòng bóng, khiên đi theo hình (bé đã rời không được để lại gì giữa màn). Gọi sau `update`. */
  show(on: boolean) {
    this.sprite.setVisible(on);
    this.hpBar.setVisible(on);
    if (on) return;
    this.auraGfx?.setVisible(false);
    this.stealthRing?.setVisible(false);
    this.shieldFx?.setVisible(false);
  }

  update(h: Hero, alpha: number, now: number) {
    this.place(h.prev, h.pos, alpha, h.facing4 === 'side' && h.flipX, now);
    const [idle, run, attack, skill] = HERO_CLIPS[h.weapon];
    switch (h.state) {
      case 'attack': {
        const restart = h.attackAt !== this.lastAttackAt;
        this.lastAttackAt = h.attackAt;
        this.play(attack, h.facing4, restart);
        break;
      }
      case 'cast': {
        const restart = h.castAt !== this.lastCastAt;
        this.lastCastAt = h.castAt;
        this.play(h.castSkill?.behavior === 'shield' ? 'block' : skill, h.facing4, restart);
        break;
      }
      case 'run':
        this.play(run, h.facing4);
        break;
      case 'hurt':
        this.play(HERO_HURT[h.weapon] ?? 'hurt', h.facing4);
        break;
      case 'block':
        this.play('block', h.facing4);
        break;
      case 'down':
        this.play('rescued', 'down');
        break;
      default:
        this.play(idle, h.facing4);
    }
    // Nhấp nháy khi đang bất tử sau trúng đòn.
    const blinking = now < h.iframesUntil && h.state !== 'down';
    // 0.9.6 Sát Thủ ẩn (Hóa Bóng hoặc Màn Đêm): mờ 50 %, vòng bóng đếm 3 s quanh bé (chỉ hình, sim không đổi).
    const hidden = h.stealthUntil > now || h.veilUntil > now;
    this.sprite.setAlpha((hidden ? 0.5 : 1) * (blinking && Math.floor(now / 80) % 2 ? 0.45 : 1));
    this.updateStealthRing(h, now, hidden && h.state !== 'down');
    if (h.alchBuff.length || this.alch) (this.alch ??= new HeroBuffView(this.scene)).update(h, now, this.sprite, this.reduceMotion());
    this.updateShield(h, now);
    this.updateAura(h, now);
    this.updateHpBar(h);
  }

  /** Đặt VFX bộ (gọi khi đồng bộ trang bị). Rơi mốc → lớp tắt ngay, cùng lúc dải đỏ SetWarning. */
  setAura(aura: SetAura | null, reduceMotion?: () => boolean) {
    this.aura = aura;
    if (reduceMotion) this.reduceMotion = reduceMotion;
    this.auraDrawn = '';
  }

  /** Vẽ lớp bộ quanh bé: hào quang sau lưng, viền sáng quanh thân, vòng chân dưới đất. Giảm chuyển động → ảnh tĩnh. */
  private updateAura(h: Hero, now: number) {
    if (!this.aura || h.state === 'down') {
      this.auraGfx?.setVisible(false);
      return;
    }
    const rm = this.reduceMotion();
    const g = (this.auraGfx ??= this.scene.add.graphics());
    g.setVisible(true).setPosition(this.sprite.x, this.sprite.y).setDepth(this.sprite.depth - 0.5);
    const key = `${auraKey(this.aura)}:${rm}`;
    if (rm && key === this.auraDrawn) return; // tĩnh: vẽ một lần
    this.auraDrawn = key;
    const f = auraFrame(this.aura, now, rm);
    const c = this.aura.color;
    const top = this.atlas ? -34 : -22; // tâm thân (so với chân)
    g.clear();
    if (f.halo) {
      const { radius: r, alpha: a, rot } = f.halo;
      if (f.halo.kind === 'hex_shield') {
        const pts = Array.from({ length: 6 }, (_, i) => new Phaser.Math.Vector2(Math.cos(rot + (i * Math.PI) / 3) * r, top + Math.sin(rot + (i * Math.PI) / 3) * r));
        g.fillStyle(c, a * 0.35).fillPoints(pts, true).lineStyle(3, c, a).strokePoints(pts, true);
      } else if (f.halo.kind === 'whirlwind') {
        for (let i = 0; i < 3; i++) {
          const a0 = rot * 2 + (i * Math.PI * 2) / 3;
          g.lineStyle(3, c, a).beginPath().arc(0, top, r - i * 6, a0, a0 + Math.PI * 0.9).strokePath();
        }
      } else {
        for (let i = 0; i < 5; i++) {
          const ang = rot + (i * Math.PI * 2) / 5;
          g.fillStyle(c, Math.min(1, a * 2)).fillCircle(Math.cos(ang) * r, top + Math.sin(ang) * r, 3);
        }
        g.lineStyle(1, c, a).strokeCircle(0, top, r);
      }
    }
    if (f.ring) g.lineStyle(3, c, f.ring.alpha).strokeEllipse(0, 2, f.ring.radius * 2, f.ring.radius * 0.8);
    if (f.rim) g.lineStyle(f.rim.width, c, f.rim.alpha).strokeEllipse(0, top, 34, this.atlas ? 72 : 46);
  }

  /** Khiên Sao: lục giác năng lượng trước mặt khi đang bật. */
  private updateShield(h: Hero, now: number) {
    const on = now < h.starShieldUntil && h.state !== 'down';
    if (!on) {
      this.shieldFx?.setVisible(false);
      return;
    }
    // Chiêu có clip khiên riêng (fx_skills, IN-41a): dựng lại khi đổi chiêu; vắng clip → lục giác cũ.
    const own = h.starShieldFx ? `fx_skills.${h.starShieldFx}.side` : '';
    const ownOk = !!own && this.scene.anims.exists(own);
    if (this.shieldFx && this.shieldKey !== (ownOk ? own : '')) {
      this.shieldFx.destroy();
      this.shieldFx = null;
    }
    if (ownOk && !this.shieldFx) {
      this.shieldKey = own;
      this.shieldFx = this.scene.add.sprite(0, 0, this.scene.anims.get(own).frames[0]!.textureKey).play(own).setScale(1 / RES);
      const ownTint = this.shieldTint(h.starShieldFx);
      if (ownTint !== null) this.shieldFx.setTintFill(ownTint);
    }
    if (!this.shieldFx) {
      this.shieldKey = '';
      const key = 'fx_magic.star_shield.side';
      this.shieldFx = this.scene.anims.exists(key)
        ? this.scene.add.sprite(0, 0, 'fx_magic').play(key)
        : this.scene.add.sprite(0, 0, 'ph_dot').setTint(0x2de2ff).setAlpha(0.6).setScale(3);
      if (this.scene.anims.exists(key)) {
        this.shieldFx.setScale(1 / RES);
        const tint = this.shieldTint(h.starShieldFx);
        if (tint !== null) this.shieldFx.setTintFill(tint);
      }
    }
    const fx = this.shieldFx.setVisible(true);
    if (this.shieldKey) {
      // Khung clip khiên: tâm quay ở (64,64), neo atlas (64,112) thấp hơn 48 → bù theo góc. Khiên trước mặt (tâm lệch +32) xoay theo hướng nhìn; khiên 360° đứng yên quanh bé.
      const front = this.shieldKey === 'fx_skills.kit_guardian_kim_10.side'; // chỉ Khiên Sao là khiên trước mặt
      const rot = front ? Math.atan2(h.facing.y, h.facing.x) : 0;
      fx.setPosition(this.sprite.x - 48 * Math.sin(rot), this.sprite.y - 28 + 48 * Math.cos(rot));
      fx.setRotation(rot);
    } else {
      fx.setPosition(this.sprite.x + h.facing.x * 26, this.sprite.y - 28 + h.facing.y * 18);
      fx.setRotation(Math.atan2(h.facing.y, h.facing.x));
    }
    fx.setDepth(this.sprite.depth + (h.facing.y > 0.3 ? 1 : -1));
    fx.setAlpha(h.starShieldUntil - now < 400 ? 0.4 + 0.4 * Math.sin(now / 40) : 0.9);
  }
}

export class EnemyView extends BaseView {
  private hpBar: Phaser.GameObjects.Graphics;
  readonly lvText: Phaser.GameObjects.Text;
  readonly nameText: Phaser.GameObjects.Text;
  private dying = false;
  private wasMoving = false;

  constructor(
    scene: Phaser.Scene,
    readonly enemy: Enemy,
  ) {
    super(scene, enemyAtlas(enemy.def, (k) => scene.textures.exists(k)), 'ph_enemy', enemy.pos.x, enemy.pos.y);
    this.hpBar = scene.add.graphics().setDepth(DEPTH.fx - 1);
    // IN-56: nhãn cấp quái nhỏ trên thanh máu (cấp từ sim: enemy.level).
    this.lvText = scene.add.text(0, 0, `Lv ${enemy.level}`, { fontFamily: 'sans-serif', fontSize: '11px', fontStyle: '800', color: '#FFFFFF', stroke: '#14122b', strokeThickness: 3 }).setOrigin(0.5, 1).setResolution(RES).setDepth(DEPTH.fx - 1);
    // K-185: tên quái nằm trên nhãn Lv (tạo một lần, chỉ đổi vị trí mỗi khung).
    this.nameText = scene.add.text(0, 0, enemy.def.name, { fontFamily: 'sans-serif', fontSize: '11px', fontStyle: '800', color: '#FFFFFF', stroke: '#14122b', strokeThickness: 3 }).setOrigin(0.5, 1).setResolution(RES).setDepth(DEPTH.fx - 1);
    if (!this.atlas && enemy.def.tint !== undefined) this.sprite.setTint(enemy.def.tint);
    // Long Vuốt Thép: có atlas riêng (PD-455) thì art tự có màu/vuốt/nhún; thiếu atlas → tô thép xanh lên atlas mượn + vuốt vẽ bằng đồ họa.
    this.look = enemyLook(enemy.def.id, !!this.atlas && this.atlas.replace(/-\d+$/, '') === `creep_${enemy.def.id}`);
    if (this.look) {
      this.sprite.setTint(this.look.tint);
      if (this.look.claws) this.claws = scene.add.graphics();
    }
    if (enemy.elite) {
      this.sprite.setScale(1.3 / RES);
      this.sprite.preFX?.addGlow(0xffd23f, 4, 0, false, 0.1, 12);
    }
  }

  private look: ReturnType<typeof enemyLook> = null;
  private claws: Phaser.GameObjects.Graphics | null = null;
  private crouchAt = 0;
  private crouchMs = 0;
  private crouchReduce = false;

  /** enemyFx `claw_crouch`: nhún thân 4 khung suốt `ms` (thời gian sim). */
  crouch(now: number, ms: number, reduce: boolean) {
    this.crouchAt = now;
    this.crouchMs = ms;
    this.crouchReduce = reduce;
  }

  /** Nhún (scale) + tô lại màu riêng (chớp trúng đòn xoá tint) + vẽ vuốt theo chân khung. */
  private updateLook(e: Enemy, now: number) {
    if (!this.look) return;
    if (!this.sprite.isTinted) this.sprite.setTint(this.look.tint);
    const frame = this.crouchMs > 0 && e.state === 'telegraph' ? crouchFrame(now - this.crouchAt, this.crouchMs, this.crouchReduce) : -1;
    const base = (e.elite ? 1.3 : 1) / RES;
    const k = crouchScale(frame);
    this.sprite.setScale(base * k.sx, base * k.sy);
    const g = this.claws;
    if (!g) return;
    g.clear();
    if (this.sprite.alpha <= 0.05) return;
    g.setPosition(this.sprite.x, this.sprite.y - (this.atlas ? 16 : 0)).setDepth(this.sprite.depth + 1).setAlpha(this.sprite.alpha);
    const hooks = clawHooks(this.sprite.flipX, frame);
    g.lineStyle(4, 0x3a3020, 0.7);
    for (const h of hooks) g.lineBetween(h.x1, h.y1, h.x2, h.y2);
    g.lineStyle(2, CASTLE_FX.gold, 1);
    for (const h of hooks) g.lineBetween(h.x1, h.y1, h.x2, h.y2);
  }

  /** null = chưa vẽ khung nào (khung đầu nhảy thẳng tới đích, BUG-H-11). */
  private shown: number | null = null;

  update(e: Enemy, alpha: number, now: number, visible = true, shell: readonly ('physical' | 'magic')[] | null = null, drowsyUntil = e.slowUntil, mark: ElementMark | null = null): boolean {
    if (this.dying) return true;
    this.place(e.prev, e.pos, alpha, e.facing4 === 'side' && e.flipX, now);
    if (e.elite) this.sprite.setScale(1.3 / RES);
    // Ngoài tầm nhìn: ẩn dần; đang báo trước thì vẫn hiện mờ (ban đêm chỉ thấy mắt đỏ + vùng cam).
    // Đang chui đất / bay lên: chỉ còn bóng mờ (vòng cam chỗ trồi lên đã hiện).
    this.shown = stepEnemyFade(this.shown, enemyTargetAlpha(e.hidden, visible, e.state));
    this.sprite.setAlpha(this.shown);
    this.updateLook(e, now);
    this.updateLost(e, visible);
    this.updatePoison(e, now, visible && e.alive && !e.hidden, drowsyUntil);
    this.updateElement(e, visible && e.alive && !e.hidden && (this.shown ?? 1) > 0.3 ? mark : null);
    if (!e.alive) {
      this.dying = true;
      this.claws?.setVisible(false);
      this.updateElement(e, null);
      this.hpBar.destroy();
      this.lvText.setVisible(false);
      this.nameText.setVisible(false);
      this.rushTag?.setVisible(false);
      this.wardFx?.setVisible(false);
      this.shellBadge?.setVisible(false);
      this.shellSwap?.setVisible(false);
      this.play('defeat', 'down');
      this.scene.tweens.add({
        targets: this.sprite,
        alpha: 0,
        delay: 420,
        duration: 260,
        onComplete: () => this.destroy(),
      });
      return true;
    }
    const moving = Math.hypot(e.pos.x - e.prev.x, e.pos.y - e.prev.y) > 0.2;
    const anim =
      e.state === 'telegraph' ? 'telegraph' : e.state === 'attack' ? 'attack' : e.state === 'hurt' ? 'hurt' : moving || this.wasMoving ? 'move' : 'idle';
    // Đứng thở sau đòn (recover): clip `turn` nếu atlas có (Long Vuốt Thép quay đầu), không thì như cũ.
    const clips = e.state === 'recover' ? ['turn', anim] : anim;
    this.wasMoving = moving;
    // Tinh anh biến hình: clip transform (thiếu → telegraph).
    if (e.state === 'transform') this.play(['transform', 'telegraph'], 'down');
    else this.play(clips, e.facing4);
    this.updateWard(e, visible);
    this.updateShell(e, visible, shell);
    // Thanh máu nhỏ chỉ hiện khi đã mất máu.
    this.hpBar.clear();
    const barY = this.sprite.y - (this.atlas ? 86 : 56);
    this.lvText.setVisible(visible && (this.shown ?? 1) > 0.3).setPosition(this.sprite.x, barY - 3);
    this.nameText.setVisible(this.lvText.visible).setPosition(this.sprite.x, barY - 17);
    // «Giữ Cổng» (AC-102-4-19): quái phá cổng đội hình cổng nhỏ (rộng 0,4 ô, trên dòng tên) suốt lúc sống; đứng yên, nhận ra bằng dáng. Chủ lẫn khách (`ru`).
    if (e.rusher && !this.rushTag) this.rushTag = this.rushIcon();
    this.rushTag?.setVisible(this.lvText.visible).setPosition(this.sprite.x, barY - 34);
    if (e.hp < e.maxHp && visible) {
      const x = this.sprite.x - 20;
      const y = barY;
      this.hpBar.fillStyle(0x000000, 0.6).fillRect(x - 1, y - 1, 42, 7);
      this.hpBar.fillStyle(0xff4d4d).fillRect(x, y, 40 * (e.hp / e.maxHp), 5);
    }
    return false;
  }

  private rushTag: Phaser.GameObjects.Image | null = null;

  private rushIcon() {
    const level = (this.scene as unknown as { world?: { level: { id: string } } }).world?.level.id ?? '';
    const src = frameSource(this.scene, 'props_hold', `${holdModeOf(level)}_icon_whole`);
    return src ? this.scene.add.image(0, 0, src.key, src.frame).setOrigin(0.5, 1).setDisplaySize(26, 52).setDepth(DEPTH.fx - 1).setName('rush-tag') : null;
  }

  private wardFx: Phaser.GameObjects.Sprite | null = null;
  private shellBadge: Phaser.GameObjects.Sprite | null = null;
  private shellSwap: Phaser.GameObjects.Sprite | null = null;
  private shellMode: 'day' | 'night' | null = null;
  private tintedShell = false;

  /**
   * Rùa Long Khó: mai đổi theo ngày/đêm. Huy hiệu mặt trời (vàng, chỉ dội đạn vật lý) / mặt trăng (tím, dội cả phép) trên đầu +
   * mai nhuốm màu tương ứng + clip `swap` một lần khi chuyển. `shell` = loại đạn đang dội (null = quái này không có biến thể Khó).
   * Thiếu art → chỉ nhuốm màu (và huy hiệu bằng chấm màu).
   */
  private updateShell(e: Enemy, visible: boolean, shell: readonly ('physical' | 'magic')[] | null) {
    if (!shell || !visible || e.hidden) {
      this.shellBadge?.setVisible(false);
      if (this.tintedShell) {
        this.sprite.clearTint();
        this.tintedShell = false;
      }
      if (!shell) this.shellMode = null;
      return;
    }
    const mode = shell.includes('magic') ? 'night' : 'day';
    const col = mode === 'night' ? 0x9b7bff : 0xffc83d;
    const key = `fx_enemies.badge_${mode === 'night' ? 'moon' : 'sun'}.side`;
    if (!this.shellBadge) this.shellBadge = this.scene.add.sprite(0, 0, 'fx_enemies');
    const b = this.shellBadge;
    if (this.scene.anims.exists(key)) b.play(key, true).setScale(1 / RES).clearTint();
    else b.setTexture('ph_dot').setTint(col).setScale(0.9).stop();
    b.setVisible(true).setAlpha(this.sprite.alpha).setPosition(this.sprite.x, this.sprite.y - (this.atlas ? 108 : 78)).setDepth(this.sprite.depth + 2);
    // Nhuốm màu mai (nhân với màu gốc): ngày vàng ấm, đêm tím.
    this.sprite.setTint(mode === 'night' ? 0xb9a2ff : 0xffe08a);
    this.tintedShell = true;
    if (this.shellMode && this.shellMode !== mode) {
      this.scene.events.emit('shellSwap', mode);
      const swap = 'fx_enemies.swap.side';
      if (this.scene.anims.exists(swap)) {
        this.shellSwap ??= this.scene.add.sprite(0, 0, 'fx_enemies');
        this.shellSwap.setVisible(true).setScale((e.radius * 3.4) / 54 / RES).play(swap).once('animationcomplete', () => this.shellSwap?.setVisible(false));
      }
    }
    this.shellMode = mode;
    if (this.shellSwap?.visible) this.shellSwap.setPosition(this.sprite.x, this.sprite.y + 48 - 40).setDepth(this.sprite.depth + 1);
  }

  private marks: EnemyMarks | null = null;
  private limed = false;

  /** S97-16: quái dính độc ánh lime + dấu độc; đang chậm vì chiêu Độc thêm dấu 💤 (khung Heather). Chớp trúng đòn thắng màu lime. */
  private updatePoison(e: Enemy, now: number, visible: boolean, drowsyUntil: number) {
    const poisoned = visible && e.poisonUntil > now;
    const asleep = visible && drowsyUntil > now; // `World.drowsyUntil`: chậm theo quái hoặc đang đứng trong vùng ngủ gật
    if (poisoned && !this.flashUntil) (this.sprite.setTint(0xb6f03c), (this.limed = true));
    else if (this.limed && !poisoned) (this.sprite.clearTint(), (this.limed = false));
    if (poisoned || asleep || this.marks) (this.marks ??= new EnemyMarks(this.scene)).update(poisoned, asleep, this.sprite.x, this.sprite.y - (this.atlas ? 132 : 102), this.sprite.depth + 2); // trên tên + cấp quái
  }

  private elRing: Phaser.GameObjects.Graphics | null = null;
  private elIcon: Phaser.GameObjects.Text | null = null;

  /** TECH-103 E3: vòng màu hệ dưới chân + hình hệ cạnh thanh máu. Đứng yên (không nảy, không nhấp nháy) nên giảm chuyển động không phải đổi gì. */
  private updateElement(e: Enemy, mark: ElementMark | null) {
    if (!mark) {
      this.elRing?.setVisible(false);
      this.elIcon?.setVisible(false);
      return;
    }
    if (!this.elRing) {
      const w = e.radius * 2.6;
      const h = w * 0.45;
      this.elRing = this.scene.add.graphics();
      this.elRing.lineStyle(7, 0x14122b, 0.75).strokeEllipse(0, 0, w, h);
      this.elRing.lineStyle(4, Number.parseInt(mark.color.slice(1), 16), 1).strokeEllipse(0, 0, w, h);
      this.elIcon = this.scene.add.text(0, 0, mark.icon, { fontFamily: 'sans-serif', fontSize: '16px', color: '#FFFFFF', stroke: '#14122b', strokeThickness: 3 }).setOrigin(0.5, 0.5).setResolution(RES).setDepth(DEPTH.fx - 1);
    }
    this.elRing.setVisible(true).setPosition(this.sprite.x, this.sprite.y - (this.atlas ? 6 : 0)).setDepth(this.sprite.depth - 0.5);
    // Bên trái thanh máu: không đè tên, Lv (giữa, phía trên) và dấu độc / ngủ (cao hơn).
    this.elIcon!.setVisible(true).setPosition(this.sprite.x - 33, this.sprite.y - (this.atlas ? 86 : 56));
  }

  private lostMark: Phaser.GameObjects.Image | Phaser.GameObjects.Text | null = null;

  /** 0.9.6: quái mất dấu bé ẩn (`lostSight`) thì hiện đúng 1 dấu "?" trên đầu (khung `mark_lost` của Dom; thiếu atlas thì chữ "?"); không chữ khác. */
  private updateLost(e: Enemy, visible: boolean) {
    if (!e.lostSight || !e.alive || e.hidden || !visible) {
      this.lostMark?.setVisible(false);
      return;
    }
    if (!this.lostMark) {
      const src = frameSource(this.scene, 'icons_skills', 'mark_lost');
      this.lostMark = src
        ? this.scene.add.image(0, 0, src.key, src.frame).setOrigin(0.5, 1).setDisplaySize(40, 40)
        : this.scene.add.text(0, 0, '?', { fontFamily: 'sans-serif', fontSize: '30px', fontStyle: '900', color: '#B9A7FF', stroke: '#1B1F3B', strokeThickness: 6 }).setOrigin(0.5, 1).setResolution(RES);
    }
    this.lostMark.setVisible(true).setPosition(this.sprite.x, this.sprite.y - (this.atlas ? 100 : 70)).setDepth(this.sprite.depth + 2);
  }

  /** Khiên pha lê (Trụ Cộng Hưởng) bọc quái: lục giác tím quanh thân khi còn khiên. */
  private updateWard(e: Enemy, visible: boolean) {
    const on = e.ward > 0 && visible && !e.hidden;
    if (!on) {
      this.wardFx?.setVisible(false);
      return;
    }
    if (!this.wardFx) {
      const key = 'fx_enemies.ward.side';
      this.wardFx = this.scene.anims.exists(key)
        ? this.scene.add.sprite(0, 0, 'fx_enemies').play(key).setScale(1 / RES)
        : this.scene.add.sprite(0, 0, 'ph_dot').setTint(0xb266ff).setAlpha(0.5).setScale(3);
    }
    this.wardFx.setVisible(true).setPosition(this.sprite.x, this.sprite.y + 48 - 40).setDepth(this.sprite.depth + 1);
  }

  override destroy() {
    this.hpBar.destroy();
    this.lvText.destroy();
    this.nameText.destroy();
    this.rushTag?.destroy();
    this.lostMark?.destroy();
    this.elRing?.destroy();
    this.elIcon?.destroy();
    this.marks?.destroy();
    this.claws?.destroy();
    this.wardFx?.destroy();
    this.shellBadge?.destroy();
    this.shellSwap?.destroy();
    super.destroy();
  }
}

export class BossView extends BaseView {
  private shown = 1;
  private lastState = '';
  private readonly scale: number;

  /** K-235 (0.7.13): vòng giáp vàng quanh boss (chỉ hình). Một Graphics duy nhất, vẽ lại khi đổi trạng thái; nhịp sáng chỉ chỉnh alpha. */
  readonly ring: Phaser.GameObjects.Graphics;
  armor: 'off' | 'warn' | 'on' = 'off';
  private readonly ringR: number;

  constructor(
    scene: Phaser.Scene,
    boss: BossBase,
    private reduceMotion: () => boolean = () => false,
  ) {
    super(scene, boss.spec.atlas, 'ph_enemy', boss.pos.x, boss.pos.y);
    this.scale = boss.spec.scale ?? 1.5;
    this.sprite.setScale(this.scale / RES);
    this.ringR = boss.radius * 1.25;
    this.ring = scene.add.graphics().setVisible(false);
  }

  /** Đổi trạng thái giáp: báo trước = vòng mảnh nhạt, bật = vòng vàng dày, tắt = ẩn. */
  setArmor(state: 'off' | 'warn' | 'on') {
    if (state === this.armor) return;
    this.armor = state;
    this.ring.clear();
    if (state === 'off') return this.ring.setVisible(false);
    this.ring.lineStyle(state === 'on' ? 6 : 2, state === 'on' ? 0xffd23f : 0xfff1a8, 1).strokeCircle(0, 0, this.ringR);
    this.ring.setVisible(true);
  }

  private tint: number | null = null;

  private marks: EnemyMarks | null = null;

  override destroy() {
    this.marks?.destroy();
    super.destroy();
  }

  update(b: BossBase, alpha: number, now: number, visible: boolean) {
    const poisoned = visible && b.alive && b.poisonUntil > now;
    if (poisoned || this.marks) (this.marks ??= new EnemyMarks(this.scene)).update(poisoned, false, this.sprite.x, this.sprite.y - 140, this.sprite.depth + 2);
    this.place(b.prev, b.pos, alpha, b.facing4 === 'side' && b.flipX, now);
    this.sprite.setScale(this.scale / RES);
    this.sprite.y += 8;
    if (this.armor !== 'off' && !b.alive) this.setArmor('off');
    if (this.armor !== 'off') {
      this.ring.setPosition(this.sprite.x, this.sprite.y).setDepth(this.sprite.depth + 0.1);
      this.ring.setAlpha(this.reduceMotion() ? 1 : 0.7 + 0.3 * Math.sin(now / 120));
    }
    // Màu vẽ (thanh tẩy US-M4MINE-18: hạ xong → cyan). Chớp trắng (flash) xoá tint → tô lại khi hết chớp.
    const tint = bossViewTint(b.spec, b.alive, !!this.atlas);
    if (tint !== this.tint) {
      this.tint = tint;
      if (tint === null) this.sprite.clearTint();
    }
    if (tint !== null && !this.sprite.isTinted) this.sprite.setTint(tint);
    const c = b.clip();
    const restart = b.state !== this.lastState && !!c.restart;
    this.lastState = b.state;
    // Hình dạng theo giai đoạn (art boss vùng có clip <tên>_p2/_p3).
    const names = b.phase > 1 && !c.name.endsWith(`_p${b.phase}`) ? [`${c.name}_p${b.phase}`, c.name] : [c.name];
    this.play(names, c.facing ?? b.facing4, restart);
    const target = (visible || b.state !== 'dormant' ? 1 : 0) * (b.echo ? 0.8 : 1); // hình vọng: hơi trong suốt
    this.shown += (target - this.shown) * 0.2;
    this.sprite.setAlpha(this.shown);
  }
}

export class PetView extends BaseView {
  /** Phụ kiện của ngoại hình (atlas `pet_skins`, khung `skin_<id>`) vẽ trên pet; thiếu khung → chỉ tô màu. */
  private accessory: Phaser.GameObjects.Image | null = null;
  private headY = -52;
  /** Chặng "ánh sáng" 0–3 (đợt 3A, thuần hình): to hơn, vệt sáng dài hơn, quầng sáng. Không ảnh hưởng mô phỏng. */
  private stage = 0;
  private baseScale: number;
  private color: number;
  private trail: { x: number; y: number }[] = [];
  private glow: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, pet: Pet, skin?: { id: string; tint: string }, stage = 0) {
    super(scene, `pet_${pet.kind}`, 'ph_dot', pet.pos.x, pet.pos.y);
    if (!this.atlas) this.sprite.setTint(Phaser.Display.Color.HexStringToColor(pet.def.color).color).setScale(1.6 / RES);
    this.baseScale = this.sprite.scaleX;
    this.color = Phaser.Display.Color.HexStringToColor(pet.def.color).color;
    this.glow = scene.add.graphics().setBlendMode(Phaser.BlendModes.ADD);
    if (skin) {
      // Ngoại hình = tô màu pet + phụ kiện trên đầu (atlas pet_skins); thiếu khung → chỉ tô màu.
      this.sprite.setTint(Phaser.Display.Color.HexStringToColor(skin.tint).color);
      if (scene.textures.exists('pet_skins') && scene.textures.get('pet_skins').has(`skin_${skin.id}`))
        this.accessory = scene.add.image(pet.pos.x, pet.pos.y, 'pet_skins', `skin_${skin.id}`).setScale(1 / RES);
    }
    this.headY = pet.def.headY;
    this.setStage(stage);
  }

  get currentStage() {
    return this.stage;
  }

  /** Đặt chặng: to hơn một chút (+9%/chặng). */
  setStage(n: number) {
    this.stage = Math.max(0, Math.min(3, Math.round(n)));
    this.sprite.setScale(this.baseScale * (1 + 0.09 * this.stage));
    if (this.accessory) this.accessory.setScale((1 / RES) * (1 + 0.09 * this.stage));
  }

  update(p: Pet, alpha: number, now: number) {
    this.place(p.prev, p.pos, alpha, p.facing4 === 'side' && p.flipX, now);
    if (p.def.flies || (p.kind !== 'fox' && this.atlas)) this.sprite.y -= 6 + Math.sin(now / 300) * 3; // bay / lơ lửng
    this.play(p.state === 'alert' ? 'alert' : p.state === 'beam' ? 'beam' : p.moving ? 'move' : 'idle', p.state === 'alert' ? 'down' : p.facing4);
    if (this.accessory) this.accessory.setPosition(this.sprite.x, this.sprite.y + this.headY - 10).setDepth(this.sprite.depth + 1).setVisible(this.sprite.visible).setAlpha(this.sprite.alpha);
    this.drawGlow(now);
  }

  /** Vệt sáng + quầng theo chặng (chặng 0: không vẽ gì → giống hệt trước đây). */
  private drawGlow(now: number) {
    const g = this.glow;
    g.clear();
    if (this.stage === 0 || !this.sprite.visible) {
      this.trail.length = 0;
      return;
    }
    const cx = this.sprite.x;
    const cy = this.sprite.y + this.headY * 0.45;
    const last = this.trail[this.trail.length - 1];
    if (!last || Math.hypot(cx - last.x, cy - last.y) > 3) this.trail.push({ x: cx, y: cy });
    const keep = 4 + this.stage * 4; // 8 / 12 / 16 điểm
    while (this.trail.length > keep) this.trail.shift();
    g.setDepth(this.sprite.depth - 0.5);
    const n = this.trail.length;
    this.trail.forEach((pt, k) => {
      const f = (k + 1) / n;
      g.fillStyle(this.color, 0.1 + 0.4 * f * f);
      g.fillCircle(pt.x, pt.y, 2 + f * (3 + this.stage * 1.5));
    });
    const pulse = 0.5 + 0.5 * Math.sin(now / 420);
    if (this.stage >= 2) {
      g.fillStyle(this.color, 0.1 + 0.05 * pulse);
      g.fillCircle(cx, cy, 20 + this.stage * 4);
    }
    if (this.stage >= 3) {
      // Tia lấp lánh quay quanh pet.
      for (let k = 0; k < 3; k++) {
        const a = now / 500 + (k * Math.PI * 2) / 3;
        g.fillStyle(0xffffff, 0.55 + 0.35 * Math.sin(now / 200 + k));
        g.fillCircle(cx + Math.cos(a) * 26, cy + Math.sin(a) * 18, 2.2);
      }
    }
  }

  override destroy() {
    this.glow.destroy();
    this.accessory?.destroy();
    super.destroy();
  }
}
