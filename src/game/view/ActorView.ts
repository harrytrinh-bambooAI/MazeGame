// Sprite cho anh hùng & quái: chọn clip theo trạng thái + hướng, nội suy vị trí giữa các bước mô phỏng.
import Phaser from 'phaser';
import type { Boss, BossState } from '@/sim/boss';
import type { Enemy } from '@/sim/enemy';
import type { Pet } from '@/sim/pet';
import type { Hero, HeroWeapon } from '@/sim/hero';
import type { Facing4 } from '@/sim/types';
import { DEPTH, RES } from '../config';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

abstract class BaseView {
  readonly sprite: Phaser.GameObjects.Sprite;
  private currentAnim = '';
  private flashUntil = 0;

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
  protected play(clipName: string, facing: Facing4, restart = false) {
    if (!this.atlas) return;
    const anims = this.scene.anims;
    const base = this.atlas.replace(/-\d+$/, '');
    const key = [facing, 'side', 'down'].map((f) => `${base}.${clipName}.${f}`).find((k) => anims.exists(k));
    if (!key) return;
    if (key !== this.currentAnim || restart) {
      this.currentAnim = key;
      this.sprite.play(key);
    }
  }

  flash(now: number, ms = 90) {
    this.flashUntil = now + ms;
    this.sprite.setTintFill(0xffffff);
  }

  protected place(prev: { x: number; y: number }, pos: { x: number; y: number }, alpha: number, flipX: boolean, now: number) {
    const x = lerp(prev.x, pos.x, alpha);
    const y = lerp(prev.y, pos.y, alpha);
    this.sprite.setPosition(x, y + (this.atlas ? 16 : 0)); // chân khung (y=112) nằm dưới tâm va chạm một chút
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
  hammer: ['idle_hammer', 'run_hammer', 'attack_hammer', 'attack_hammer'],
  bow: ['idle', 'run', 'attack_bow', 'skill_bow'],
  gun: ['idle_gun', 'run_gun', 'attack_gun', 'attack_gun'],
  wand: ['idle', 'run', 'attack_wand', 'skill_cast'],
  scepter: ['idle_scepter', 'run_scepter', 'attack_scepter', 'attack_scepter'],
};

export class HeroView extends BaseView {
  private lastAttackAt = -1;
  private lastCastAt = -1;
  private shieldFx: Phaser.GameObjects.Sprite | null = null;

  constructor(scene: Phaser.Scene, atlas: string, hero: Hero) {
    super(scene, atlas, 'ph_actor', hero.pos.x, hero.pos.y);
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
        this.play('hurt', h.facing4);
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
    this.sprite.setAlpha(blinking ? (Math.floor(now / 80) % 2 ? 0.45 : 1) : 1);
    this.updateShield(h, now);
  }

  /** Khiên Sao: lục giác năng lượng trước mặt khi đang bật. */
  private updateShield(h: Hero, now: number) {
    const on = now < h.starShieldUntil && h.state !== 'down';
    if (!on) {
      this.shieldFx?.setVisible(false);
      return;
    }
    if (!this.shieldFx) {
      const key = 'fx_magic.star_shield.side';
      this.shieldFx = this.scene.anims.exists(key)
        ? this.scene.add.sprite(0, 0, 'fx_magic').play(key)
        : this.scene.add.sprite(0, 0, 'ph_dot').setTint(0x2de2ff).setAlpha(0.6).setScale(3);
      if (this.scene.anims.exists(key)) this.shieldFx.setScale(1 / RES);
    }
    const fx = this.shieldFx.setVisible(true);
    fx.setPosition(this.sprite.x + h.facing.x * 26, this.sprite.y - 28 + h.facing.y * 18);
    fx.setRotation(Math.atan2(h.facing.y, h.facing.x));
    fx.setDepth(this.sprite.depth + (h.facing.y > 0.3 ? 1 : -1));
    fx.setAlpha(h.starShieldUntil - now < 400 ? 0.4 + 0.4 * Math.sin(now / 40) : 0.9);
  }
}

export class EnemyView extends BaseView {
  private hpBar: Phaser.GameObjects.Graphics;
  private dying = false;
  private wasMoving = false;

  constructor(
    scene: Phaser.Scene,
    readonly enemy: Enemy,
  ) {
    super(scene, enemy.def.atlas, 'ph_enemy', enemy.pos.x, enemy.pos.y);
    this.hpBar = scene.add.graphics().setDepth(DEPTH.fx - 1);
    if (enemy.elite) {
      this.sprite.setScale(1.3 / RES);
      this.sprite.preFX?.addGlow(0xffd23f, 4, 0, false, 0.1, 12);
    }
  }

  private shown = 1;

  update(e: Enemy, alpha: number, now: number, visible = true): boolean {
    if (this.dying) return true;
    this.place(e.prev, e.pos, alpha, e.facing4 === 'side' && e.flipX, now);
    if (e.elite) this.sprite.setScale(1.3 / RES);
    // Ngoài tầm nhìn: ẩn dần; đang báo trước thì vẫn hiện mờ (ban đêm chỉ thấy mắt đỏ + vùng cam).
    const target = visible ? 1 : e.state === 'telegraph' || e.state === 'attack' ? 0.55 : 0;
    this.shown += (target - this.shown) * 0.2;
    this.sprite.setAlpha(this.shown);
    if (!e.alive) {
      this.dying = true;
      this.hpBar.destroy();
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
    this.wasMoving = moving;
    this.play(anim, e.facing4);
    // Thanh máu nhỏ chỉ hiện khi đã mất máu.
    this.hpBar.clear();
    if (e.hp < e.maxHp && visible) {
      const x = this.sprite.x - 20;
      const y = this.sprite.y - (this.atlas ? 86 : 56);
      this.hpBar.fillStyle(0x000000, 0.6).fillRect(x - 1, y - 1, 42, 7);
      this.hpBar.fillStyle(0xff4d4d).fillRect(x, y, 40 * (e.hp / e.maxHp), 5);
    }
    return false;
  }

  override destroy() {
    this.hpBar.destroy();
    super.destroy();
  }
}

const BOSS_CLIP: Record<BossState, string> = {
  dormant: 'idle',
  idle: 'idle',
  walk: 'move',
  telegraph_charge: 'telegraph_charge',
  charge: 'attack_charge',
  telegraph_slam: 'telegraph_slam',
  slam: 'attack_slam',
  telegraph_cannon: 'telegraph_roar',
  vent: 'attack_roar',
  stunned: 'stunned',
  recover: 'idle',
  phase_change: 'phase_change',
  defeated: 'defeat',
};
/** Clip có bản dạng 2 chân (GĐ2) theo atlas. */
const P2 = new Set(['idle', 'move', 'telegraph_charge', 'attack_charge', 'hurt', 'stunned']);

export class BossView extends BaseView {
  private shown = 1;
  private lastState: BossState | null = null;

  constructor(scene: Phaser.Scene, atlas: string, boss: Boss) {
    super(scene, atlas, 'ph_enemy', boss.pos.x, boss.pos.y);
    this.sprite.setScale(1.5 / RES);
  }

  update(b: Boss, alpha: number, now: number, visible: boolean) {
    this.place(b.prev, b.pos, alpha, b.facing4 === 'side' && b.flipX, now);
    this.sprite.setScale(1.5 / RES);
    this.sprite.y += 8;
    const name = BOSS_CLIP[b.state];
    const clip = b.phase === 2 && P2.has(name) ? `${name}_p2` : name;
    const restart = b.state !== this.lastState && (b.state === 'charge' || b.state.startsWith('telegraph'));
    this.lastState = b.state;
    const facing = name === 'phase_change' || name === 'defeat' || name.endsWith('roar') ? 'down' : b.facing4;
    this.play(clip, facing, restart);
    const target = visible || b.state !== 'dormant' ? 1 : 0;
    this.shown += (target - this.shown) * 0.2;
    this.sprite.setAlpha(this.shown);
  }
}

export class PetView extends BaseView {
  constructor(scene: Phaser.Scene, pet: Pet) {
    super(scene, `pet_${pet.kind}`, 'ph_dot', pet.pos.x, pet.pos.y);
    if (!this.atlas) this.sprite.setTint(pet.kind === 'turtle' ? 0xc08bff : pet.kind === 'fox' ? 0xff7a1a : 0x9bff3c).setScale(1.6 / RES);
  }

  update(p: Pet, alpha: number, now: number) {
    this.place(p.prev, p.pos, alpha, p.facing4 === 'side' && p.flipX, now);
    if (p.kind !== 'fox' && this.atlas) this.sprite.y -= 6 + Math.sin(now / 300) * 3; // bay / lơ lửng
    this.play(p.state === 'alert' ? 'alert' : p.state === 'beam' ? 'beam' : p.moving ? 'move' : 'idle', p.state === 'alert' ? 'down' : p.facing4);
  }
}
