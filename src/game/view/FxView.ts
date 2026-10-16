// Hiệu ứng: vùng báo trước (cam), số sát thương (có pool), tia lửa trúng đòn, đạn.
import Phaser from 'phaser';
import type { TelegraphShape } from '@/sim/types';
import type { HeroShot, Projectile } from '@/sim/world';
import { COLORS, DEPTH, FONT, RES } from '../config';

interface TelegraphFx {
  g: Phaser.GameObjects.Graphics;
  shape: TelegraphShape;
  start: number;
  duration: number;
}

export class FxView {
  private telegraphs: TelegraphFx[] = [];
  private numbers: Phaser.GameObjects.Text[] = [];
  private sparks: Phaser.GameObjects.Particles.ParticleEmitter;
  private projectiles = new Map<number, Phaser.GameObjects.Sprite>();

  constructor(
    private scene: Phaser.Scene,
    private projectileAtlas: string | null,
  ) {
    this.sparks = scene.add
      .particles(0, 0, 'ph_spark', {
        speed: { min: 90, max: 260 },
        lifespan: 380,
        scale: { start: 0.9 / RES, end: 0 },
        rotate: { min: 0, max: 360 },
        emitting: false,
      })
      .setDepth(DEPTH.fx);
  }

  telegraph(shape: TelegraphShape, now: number, duration: number) {
    const g = this.scene.add.graphics().setDepth(DEPTH.telegraphTop);
    this.telegraphs.push({ g, shape, start: now, duration });
  }

  /** Xóa vùng báo trước khi quái bị hạ (không để vùng cam "ma"). */
  clearTelegraphsAt(x: number, y: number) {
    for (const t of this.telegraphs) if (Math.hypot(t.shape.from.x - x, t.shape.from.y - y) < 200) t.duration = 0;
  }

  number(x: number, y: number, text: string, color: string, big = false) {
    let t = this.numbers.find((n) => !n.active);
    if (!t) {
      t = this.scene.add.text(0, 0, '', { fontFamily: FONT, fontStyle: '800', stroke: '#14122B', strokeThickness: 5 });
      t.setResolution(RES).setOrigin(0.5).setDepth(DEPTH.fx + 1);
      this.numbers.push(t);
    }
    t.setActive(true).setVisible(true).setText(text).setColor(color).setFontSize(big ? 26 : 20);
    t.setPosition(x + (Math.random() - 0.5) * 16, y - 40).setAlpha(1).setScale(0.6);
    this.scene.tweens.add({ targets: t, scale: 1, duration: 90, ease: 'Back.out' });
    this.scene.tweens.add({
      targets: t,
      y: t.y - 36,
      alpha: 0,
      delay: 320,
      duration: 420,
      onComplete: () => t!.setActive(false).setVisible(false),
    });
  }

  burst(x: number, y: number, color: number, count = 10) {
    this.sparks.setParticleTint(color);
    this.sparks.explode(count, x, y - 24);
  }

  private shots = new Map<number, Phaser.GameObjects.Sprite>();

  /** Đạn của anh hùng: tìm clip fx trong fx_ranged / fx_magic. */
  syncHeroShots(list: readonly HeroShot[], alpha: number) {
    const alive = new Set<number>();
    for (const p of list) {
      alive.add(p.id);
      let s = this.shots.get(p.id);
      if (!s) {
        const atlas = ['fx_ranged', 'fx_magic'].find((a) => this.scene.anims.exists(`${a}.${p.fx}.side`));
        s = atlas
          ? this.scene.add.sprite(0, 0, atlas).play(`${atlas}.${p.fx}.side`).setScale(1 / RES)
          : this.scene.add.sprite(0, 0, 'ph_dot').setTint(0xffd23f).setScale(0.8 / RES);
        s.setRotation(Math.atan2(p.vel.y, p.vel.x));
        this.shots.set(p.id, s);
      }
      // Khung đạn neo theo bóng dưới đất (y=112), viên đạn ở y≈64 → dời xuống để đạn trùng tâm va chạm.
      s.setPosition(p.prev.x + (p.pos.x - p.prev.x) * alpha, p.prev.y + (p.pos.y - p.prev.y) * alpha + (s.texture.key === 'ph_dot' ? 0 : 48));
      s.setDepth(DEPTH.actors + p.pos.y + 1);
    }
    for (const [id, s] of this.shots) {
      if (!alive.has(id)) {
        s.destroy();
        this.shots.delete(id);
      }
    }
  }

  /** Hiệu ứng trúng/nổ một lần (hit_ranger, hit_magic, fire_burst). */
  oneShot(fx: string, x: number, y: number, scale = 1) {
    const atlas = ['fx_ranged', 'fx_magic'].find((a) => this.scene.anims.exists(`${a}.${fx}.side`));
    if (!atlas) return this.burst(x, y, 0xffd23f, 10);
    const s = this.scene.add.sprite(x, y + 24, atlas).setScale(scale / RES).setDepth(DEPTH.fx);
    s.play(`${atlas}.${fx}.side`);
    s.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => s.destroy());
  }

  syncProjectiles(list: readonly Projectile[], alpha: number) {
    const alive = new Set<number>();
    for (const p of list) {
      alive.add(p.id);
      let s = this.projectiles.get(p.id);
      if (!s) {
        const key = this.projectileAtlas ? `${this.projectileAtlas}.projectile.side` : null;
        if (key && this.scene.anims.exists(key)) s = this.scene.add.sprite(0, 0, this.projectileAtlas!).play(key);
        else s = this.scene.add.sprite(0, 0, 'ph_dot').setTint(COLORS.lime);
        s.setScale(1 / RES).setRotation(Math.atan2(p.vel.y, p.vel.x));
        if (Math.abs(p.vel.x) < Math.abs(p.vel.y) && key) s.setRotation(0);
        s.setFlipX(p.vel.x < 0);
        this.projectiles.set(p.id, s);
      }
      // Khung đạn neo theo bóng dưới đất (y=112); đạn bay ở độ cao nòng.
      s.setPosition(p.prev.x + (p.pos.x - p.prev.x) * alpha, p.prev.y + (p.pos.y - p.prev.y) * alpha + 20);
      s.setDepth(DEPTH.actors + p.pos.y);
    }
    for (const [id, s] of this.projectiles) {
      if (!alive.has(id)) {
        s.destroy();
        this.projectiles.delete(id);
      }
    }
  }

  update(now: number) {
    for (let i = this.telegraphs.length - 1; i >= 0; i--) {
      const t = this.telegraphs[i]!;
      const k = (now - t.start) / Math.max(1, t.duration);
      if (k >= 1) {
        t.g.destroy();
        this.telegraphs.splice(i, 1);
        continue;
      }
      drawTelegraph(t.g, t.shape, k);
    }
  }
}

/** Vùng cam: viền rõ + phần lấp đầy tăng dần theo thời gian còn lại (trẻ nhìn là biết "sắp tới"). */
function drawTelegraph(g: Phaser.GameObjects.Graphics, s: TelegraphShape, k: number) {
  g.clear();
  const pulse = 0.55 + 0.25 * Math.sin(k * Math.PI * 6);
  g.lineStyle(3, COLORS.orange, pulse);
  if (s.type === 'circle') {
    // Lấp dần từ mép vào tâm; đầy = gây sát thương (bảng boss).
    g.fillStyle(COLORS.orange, 0.16).fillCircle(s.from.x, s.from.y, s.radius);
    g.fillStyle(COLORS.orange, 0.38).fillCircle(s.from.x, s.from.y, s.radius * k);
    g.strokeCircle(s.from.x, s.from.y, s.radius);
    return;
  }
  if (s.type === 'ring') {
    // Sóng lan: vành cam, lòng vòng trong để trống (chỗ an toàn).
    const mid = (s.inner + s.radius) / 2;
    g.lineStyle(s.radius - s.inner, COLORS.orange, 0.16).strokeCircle(s.from.x, s.from.y, mid);
    g.lineStyle((s.radius - s.inner) * k, COLORS.orange, 0.35).strokeCircle(s.from.x, s.from.y, mid);
    g.lineStyle(3, COLORS.orange, pulse).strokeCircle(s.from.x, s.from.y, s.radius).strokeCircle(s.from.x, s.from.y, s.inner);
    return;
  }
  const ang = Math.atan2(s.dir.y, s.dir.x);
  if (s.type === 'lane') {
    const pts = rect(s.from.x, s.from.y, ang, s.length, s.width);
    g.fillStyle(COLORS.orange, 0.16).fillPoints(pts, true);
    g.fillStyle(COLORS.orange, 0.35).fillPoints(rect(s.from.x, s.from.y, ang, s.length * k, s.width), true);
    g.strokePoints(pts, true);
  } else if (s.type === 'fan') {
    const half = ((s.arcDeg / 2) * Math.PI) / 180;
    g.fillStyle(COLORS.orange, 0.18).slice(s.from.x, s.from.y, s.radius, ang - half, ang + half).fillPath();
    g.fillStyle(COLORS.orange, 0.35).slice(s.from.x, s.from.y, s.radius * k, ang - half, ang + half).fillPath();
    g.beginPath().slice(s.from.x, s.from.y, s.radius, ang - half, ang + half).strokePath();
  } else {
    g.lineStyle(2, COLORS.orange, pulse * 0.9);
    const ex = s.from.x + s.dir.x * s.length;
    const ey = s.from.y + s.dir.y * s.length;
    for (let d = 0; d < s.length; d += 22) {
      const a = d / s.length;
      const b = Math.min(1, (d + 12) / s.length);
      g.lineBetween(s.from.x + (ex - s.from.x) * a, s.from.y + (ey - s.from.y) * a, s.from.x + (ex - s.from.x) * b, s.from.y + (ey - s.from.y) * b);
    }
    g.fillStyle(COLORS.orange, 0.5).fillCircle(s.from.x + s.dir.x * 24, s.from.y + s.dir.y * 24, 6 + 6 * k);
  }
}

function rect(x: number, y: number, ang: number, len: number, width: number): Phaser.Math.Vector2[] {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  const hw = width / 2;
  return [
    new Phaser.Math.Vector2(x - s * hw, y + c * hw),
    new Phaser.Math.Vector2(x + c * len - s * hw, y + s * len + c * hw),
    new Phaser.Math.Vector2(x + c * len + s * hw, y + s * len - c * hw),
    new Phaser.Math.Vector2(x + s * hw, y - c * hw),
  ];
}
