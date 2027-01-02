// Hiệu ứng: vùng báo trước (cam), số sát thương (có pool), tia lửa trúng đòn, đạn.
import Phaser from 'phaser';
import type { TelegraphShape } from '@/sim/types';
import type { Enemy } from '@/sim/enemy';
import { shotPose } from './shotPose';
import type { HeroShot, Projectile } from '@/sim/world';
import { COLORS, DEPTH, FONT, RES } from '../config';
import { ParticleBudget } from './juice';
import { frameSource } from '../assets/AssetLoader';
import { CASTLE_FX, isMoonOrb, moonOrbClip, moonOrbLook, moonTrail, mouthAt, mouthGlow, resetRing, slideMarks, turnRingAlpha } from './castleFx';
import { SkillProgView } from './skillProgView';
import { isRushFx } from './beastView';
import { assassinBaseClip, stillFrame } from './skillProg';
import type { SkillFxConfig } from '@/content/skillFxSchemas';
import { SWAMP_FX, burstParticle, chargeFill, chargeRadius, shieldArc, shieldFlashAlpha, sporeTrail } from './swampFx';

interface TelegraphFx {
  g: Phaser.GameObjects.Graphics;
  shape: TelegraphShape;
  start: number;
  duration: number;
  /** Đòn chí tử: vòng ĐỎ to + ‼️ (không né = bị hạ). */
  lethal?: boolean;
  mark?: Phaser.GameObjects.Text;
}

export class FxView {
  private telegraphs: TelegraphFx[] = [];
  private numbers: Phaser.GameObjects.Text[] = [];
  private sparks: Phaser.GameObjects.Particles.ParticleEmitter;
  /** Hạt cỗ máy (BUG-J2): emitter riêng để cỡ / độ sáng theo tầng không đổi hạt của hiệu ứng khác. */
  private engineSparks: Phaser.GameObjects.Particles.ParticleEmitter;
  /** Đợt 1A: mảnh vỡ có trọng lực (ốc vít/lá) khi trúng đòn. */
  private debrisFx: Phaser.GameObjects.Particles.ParticleEmitter;
  /** Trần hạt mỗi khung hình (đặt lại theo số khung của vòng lặp game). */
  private budget = new ParticleBudget(240);
  private budgetFrame = -1;
  /** Số nảy tối đa cùng lúc (đợt 1A: ≤ 12) — vượt thì dùng lại số cũ nhất. */
  maxNumbers = 12;
  private numberSeq = 0;
  private comboG: Phaser.GameObjects.Graphics | null = null;
  private comboT: Phaser.GameObjects.Text | null = null;
  private projectiles = new Map<number, Phaser.GameObjects.Sprite>();
  /** Vệt hồng sau quả bào tử Đầm (vẽ trên lớp sương để thấy trong sương, AC-M4SWAMP-10-1). */
  private trails = new Map<number, Phaser.GameObjects.Graphics>();
  /** Chiêu mạnh dần theo mốc (FX-PROGRESSION-094): vòng, lớp sáng, lõi, hạt, đuôi mờ. */
  readonly prog: SkillProgView;

  /** Cảnh đã đóng: chữ trong pool đã bị huỷ. Callback về muộn (thưởng lưu xong sau khi qua màn) không được vẽ nữa. */
  dead = false;

  constructor(
    private scene: Phaser.Scene,
    private projectileAtlas: string | null,
    /** Giảm chuyển động (cài đặt): fx Đầm giữ hình tĩnh, không nhấp nháy. */
    private reduceMotion: () => boolean = () => false,
  ) {
    scene.events?.once('shutdown', () => (this.dead = true)); // cảnh giả trong test không có events
    this.prog = new SkillProgView(scene, (x, y, c, n) => this.burst(x, y, c, n), reduceMotion);
    this.sparks = scene.add
      .particles(0, 0, 'ph_spark', {
        speed: { min: 90, max: 260 },
        lifespan: 380,
        scale: { start: 0.9 / RES, end: 0 },
        rotate: { min: 0, max: 360 },
        emitting: false,
      })
      .setDepth(DEPTH.fx);
    this.engineSparks = scene.add
      .particles(0, 0, 'ph_spark', {
        speed: { min: 90, max: 260 },
        lifespan: 380,
        scale: { start: 0.9 / RES, end: 0 },
        rotate: { min: 0, max: 360 },
        emitting: false,
      })
      .setDepth(DEPTH.fx);
    this.debrisFx = scene.add
      .particles(0, 0, 'ph_spark', {
        speed: { min: 120, max: 240 },
        angle: { min: 200, max: 340 },
        gravityY: 700,
        lifespan: 460,
        scale: { start: 0.8 / RES, end: 0.25 / RES },
        rotate: { min: 0, max: 360 },
        emitting: false,
      })
      .setDepth(DEPTH.fx);
  }

  /** Nạp bảng hiệu ứng chiêu mạnh dần (content.skillFx); chưa nạp = không vẽ lớp thêm. */
  setSkillFx(cfg: SkillFxConfig) {
    this.prog.cfg = cfg;
  }

  /** Đặt trần hạt mỗi khung (120 trên điện thoại, 240 trên máy tính). */
  setParticleCap(cap: number) {
    this.budget = new ParticleBudget(cap);
    this.budgetFrame = -1;
  }

  /** Số hạt được phát trong khung hình hiện tại (cắt theo trần). */
  private allow(n: number): number {
    const f = this.scene.game.loop.frame;
    if (f !== this.budgetFrame) {
      this.budgetFrame = f;
      this.budget.beginFrame();
    }
    return this.budget.take(n);
  }

  telegraph(shape: TelegraphShape, now: number, duration: number, lethal = false) {
    const g = this.scene.add.graphics().setDepth(DEPTH.telegraphTop);
    const mark = lethal
      ? this.scene.add.text(shape.from.x, shape.from.y, '‼️', { fontFamily: FONT, fontSize: '44px', fontStyle: '800', stroke: '#14122B', strokeThickness: 6 }).setResolution(RES).setOrigin(0.5).setDepth(DEPTH.telegraphTop + 1)
      : undefined;
    this.telegraphs.push({ g, shape, start: now, duration, lethal, mark });
  }

  /** Hào quang khiên tinh anh (enemyFx `elite_shield`): quầng xanh-trắng quanh quái, đánh không mất máu. Giảm chuyển động: đứng yên. */
  eliteShield(x: number, y: number, radius: number, ms: number) {
    const g = this.scene.add.graphics().setDepth(DEPTH.fx).setPosition(x, y);
    const r = radius * 1.6;
    g.fillStyle(COLORS.cyan, 0.22).fillCircle(0, 0, r);
    g.lineStyle(5, COLORS.white, 0.9).strokeCircle(0, 0, r);
    g.lineStyle(3, COLORS.cyan, 0.9).strokeCircle(0, 0, r * 0.82);
    if (!this.reduceMotion()) this.scene.tweens.add({ targets: g, alpha: 0.45, scale: 1.08, duration: 260, yoyo: true, repeat: -1 });
    this.scene.tweens.add({ targets: g, alpha: 0, delay: Math.max(0, ms - 250), duration: 250, onComplete: () => (this.scene.tweens.killTweensOf(g), g.destroy()) });
  }

  /** Trúng đòn chí tử (heroHurt.lethal): vòng đỏ nổ ra + ‼️ lớn tại chỗ. */
  lethalHurt(x: number, y: number) {
    this.slamRing(x, y, 90, COLORS.danger);
    this.burst(x, y, COLORS.danger, 16);
    this.number(x, y - 30, '‼️', '#FF4D4D', true, 2);
  }

  /** Xóa vùng báo trước khi quái bị hạ (không để vùng cam "ma"). */
  clearTelegraphsAt(x: number, y: number) {
    for (const t of this.telegraphs) if (Math.hypot(t.shape.from.x - x, t.shape.from.y - y) < 200) t.duration = 0;
  }

  /** `still` (dấu hệ khi giảm chuyển động): đặt thẳng chỗ nghỉ, không phóng, không nảy; hết giờ thì mờ. */
  number(x: number, y: number, text: string, color: string, big = false, scale = 1, still = false) {
    if (this.dead) return;
    let t = this.numbers.find((n) => !n.active);
    if (!t && this.numbers.length >= this.maxNumbers) {
      // Đủ số đang bay: dùng lại số cũ nhất (không bao giờ quá maxNumbers cùng lúc).
      t = this.numbers.reduce((a, b) => ((a.getData('seq') as number) <= (b.getData('seq') as number) ? a : b));
      this.scene.tweens.killTweensOf(t);
    }
    if (!t) {
      t = this.scene.add.text(0, 0, '', { fontFamily: FONT, fontStyle: '800', stroke: '#14122B', strokeThickness: 5 });
      t.setResolution(RES).setOrigin(0.5).setDepth(DEPTH.fx + 1);
      this.numbers.push(t);
    }
    t.setData('seq', ++this.numberSeq);
    t.setActive(true).setVisible(true).setText(text).setColor(color).setFontSize(Math.round((big ? 26 : 20) * scale));
    // BUG-092-T-01: xếp so le, ngang trước rồi lên hàng, để không che số đang bay (cỡ cuối, chừa đường nảy 34 px và lệch ngang ±20).
    const w = t.width, h = t.height;
    const others = this.numbers.filter((n) => n !== t && n.active);
    let x0 = x + (Math.random() - 0.5) * 16;
    let y0 = y - 40;
    const bx = x0, by = y0;
    slot: for (let r = 0; r < 5; r++) {
      for (const c of [0, 1, -1, 2, -2, 3, -3]) {
        const cx = bx + c * (0.6 * w + 20), cy = by - r * (0.6 * h + 34);
        const clear = others.every((o) => {
          const dx = Math.abs(cx - (o.getData('ax') as number)), dy = Math.abs(cy - (o.getData('ay') as number));
          return dx >= (w + o.width) / 2 - 0.4 * Math.min(w, o.width) + 20 || dy >= (h + o.height) / 2 + 34 - 0.4 * Math.min(h, o.height);
        });
        if (clear) { x0 = cx; y0 = cy; break slot; }
      }
    }
    t.setData('ax', x0).setData('ay', y0);
    t.setPosition(x0, still ? y0 - 14 : y0).setAlpha(1).setScale(still ? 1 : 0.6);
    if (!still) {
      this.scene.tweens.add({ targets: t, scale: 1, duration: 90, ease: 'Back.out' });
      // Nảy: vọt lên rồi rơi xuống nảy nhẹ, sau đó mờ dần.
      const side = (Math.random() - 0.5) * 24;
      this.scene.tweens.add({ targets: t, x: x0 + side, duration: 520, ease: 'Sine.out' });
      this.scene.tweens.add({
        targets: t,
        y: y0 - 34,
        duration: 200,
        ease: 'Quad.out',
        onComplete: () => this.scene.tweens.add({ targets: t, y: y0 - 14, duration: 320, ease: 'Bounce.out' }),
      });
    }
    const tt = t;
    this.scene.tweens.add({
      targets: t,
      alpha: 0,
      delay: 560,
      duration: 260,
      onComplete: () => tt.setActive(false).setVisible(false),
    });
  }

  /** Dấu đòn hiểm Sát Thủ (K-251231-640): khung fx_weapons.backstab_star thay glyph chữ '★', nảy lên rồi mờ như số; giảm chuyển động: đứng yên rồi mờ. */
  backstabStar(x: number, y: number) {
    const key = 'fx_weapons.backstab_star.side';
    if (!this.scene.anims.exists(key)) return;
    this.popMark(x, y, this.clipTexture(key), this.scene.anims.get(key).frames[0]!.frame.name, 1 / RES);
  }

  /** Sao choáng quái (K-643, K-251231-665): khung icons_skills.mark_stun thay glyph chữ '★', nảy/mờ như sao đòn hiểm (cao ≈ 34 px). */
  stunStar(x: number, y: number) {
    const src = frameSource(this.scene, 'icons_skills', 'mark_stun');
    if (!src) return;
    this.popMark(x, y, src.key, src.frame, 34 / this.scene.textures.getFrame(src.key, src.frame).height);
  }

  private popMark(x: number, y: number, texture: string, frame: string, k: number) {
    const x0 = x, y0 = y - 40;
    const s = this.scene.add.sprite(x0, y0, texture, frame).setOrigin(0.5).setDepth(DEPTH.fx + 1);
    const done = { targets: s, alpha: 0, delay: 560, duration: 260, onComplete: () => s.destroy() };
    if (this.reduceMotion()) return void (s.setScale(k), this.scene.tweens.add(done));
    s.setScale(0.6 * k);
    this.scene.tweens.add({ targets: s, scale: k, duration: 90, ease: 'Back.out' });
    this.scene.tweens.add({ targets: s, y: y0 - 34, duration: 200, ease: 'Quad.out', onComplete: () => this.scene.tweens.add({ targets: s, y: y0 - 14, duration: 320, ease: 'Bounce.out' }) });
    this.scene.tweens.add(done);
  }

  /** Số nảy đang bay (test). */
  get activeNumbers() {
    return this.numbers.filter((n) => n.active).length;
  }

  burst(x: number, y: number, color: number, count = 10, tier?: { size: number; glow: number }) {
    const n = this.reduceMotion() ? 0 : this.allow(count);
    if (!n) return;
    const em = tier ? this.engineSparks : this.sparks;
    if (tier) {
      em.ops.scaleX.start = tier.size / RES;
      em.ops.scaleY.start = tier.size / RES;
      em.setParticleAlpha(tier.glow);
    }
    em.setParticleTint(color);
    em.explode(n, x, y - 24);
  }

  /** Đợt 1A: 4–8 mảnh rơi có trọng lực (màu theo vùng: lá/ốc vít/pha lê). */
  debris(x: number, y: number, color: number, count: number) {
    const n = this.reduceMotion() ? 0 : this.allow(count);
    if (!n) return;
    this.debrisFx.setParticleTint(color);
    this.debrisFx.explode(n, x, y - 30);
  }

  /** Đợt 1A: hạ quái — nổ mảnh lớn + vòng sáng lan. */
  killBurst(x: number, y: number, color: number, count: number, element?: string) {
    const pal = element ? this.prog.cfg?.elements[element]?.palette : undefined; // US-096 AC-096-12-7: Sát Thủ hạ quái = đom đóm tím (palette hệ Ám)
    const main = pal ? parseInt(pal[1]!.slice(1), 16) : color;
    this.burst(x, y, main, count);
    this.debris(x, y, pal ? parseInt(pal[2]!.slice(1), 16) : 0xffffff, Math.round(count / 2));
    const g = this.scene.add.graphics().setDepth(DEPTH.fx).setPosition(x, y - 24);
    g.lineStyle(5, main, 0.9).strokeCircle(0, 0, 18);
    this.scene.tweens.add({ targets: g, scale: 3, alpha: 0, duration: 320, ease: 'Quad.out', onComplete: () => g.destroy() });
  }

  /** Đợt 1A: né hoàn hảo — sao lấp lánh quanh anh hùng. */
  sparkle(x: number, y: number) {
    this.burst(x, y, 0xfff4c2, 16);
    this.burst(x, y - 10, 0x2de2ff, 10);
    this.number(x, y - 30, '✨', '#FFF4C2', true, 1.4);
  }

  /**
   * Đợt 1A: vòng chuỗi đòn trên đầu anh hùng — vòng sáng rút dần theo thời gian còn lại + số đòn (chỉ chữ số).
   * `count` = 0 → ẩn.
   */
  comboRing(x: number, y: number, count: number, left: number) {
    if (!this.comboG) {
      this.comboG = this.scene.add.graphics().setDepth(DEPTH.fx + 2);
      this.comboT = this.scene.add.text(0, 0, '', { fontFamily: FONT, fontStyle: '800', fontSize: '22px', color: '#FFD23F', stroke: '#14122B', strokeThickness: 5 }).setOrigin(0.5).setResolution(RES).setDepth(DEPTH.fx + 3);
    }
    const g = this.comboG.clear();
    const t = this.comboT!;
    if (count <= 0) {
      t.setVisible(false);
      return;
    }
    const cx = x + 44;
    const cy = y - 92;
    const hot = count >= 6 ? COLORS.orange : COLORS.gold;
    g.fillStyle(0x14122b, 0.7).fillCircle(cx, cy, 22);
    g.lineStyle(5, 0x3a3560, 1).strokeCircle(cx, cy, 22);
    g.lineStyle(5, hot, 1).beginPath().arc(cx, cy, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left, false).strokePath();
    if (t.text !== `×${count}`) {
      t.setText(`×${count}`);
      t.setScale(1.5);
      this.scene.tweens.add({ targets: t, scale: 1, duration: 160, ease: 'Back.out' });
    }
    t.setVisible(true).setPosition(cx, cy).setColor(count >= 6 ? '#FF7A1A' : '#FFD23F');
  }

  /** Đợt 1A: lóe màn hình nhẹ (né hoàn hảo) — lớp phủ mờ thay cho camera.flash (đỡ chói cho bé). */
  screenFlash(color: number, alpha: number, ms = 220) {
    if (this.reduceMotion()) return;
    const cam = this.scene.cameras.main;
    const r = this.scene.add.rectangle(-cam.width, -cam.height, cam.width * 3, cam.height * 3, color, alpha).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.overlay - 1);
    this.scene.tweens.add({ targets: r, alpha: 0, duration: ms, onComplete: () => r.destroy() });
  }

  /** Đạn anh hùng đang bay (id → hình); MazeScene đọc để biết clip thật đang vẽ (heroShotGone). */
  readonly shots = new Map<number, Phaser.GameObjects.Sprite>();

  /** Đạn của anh hùng: tìm clip fx trong fx_ranged / fx_magic / fx_skills (clip chiêu riêng, IN-41a). */
  syncHeroShots(list: readonly HeroShot[], alpha: number, weaponOf: (seat: number) => string | undefined = () => undefined) {
    const alive = new Set<number>();
    for (const p of list) {
      alive.add(p.id);
      let s = this.shots.get(p.id);
      if (!s) {
        // IN-58/IN-60: đổi hình theo vũ khí ở lớp hình (tên fx trong combat.json giữ nguyên vì golden băm tên). Gậy 1 tay = light_orb;
        // light_orb_big bán kính 14: Pháo = cannon_shot, Quyền trượng = scepter_orb (chiêu dùng light_orb_big bán kính 11 giữ nguyên); Nỏ = arrow → crossbow_bolt (đóng DQ-WV-04); Phi Tiêu = arrow → shuriken_star (K-251231-632).
        const wp = weaponOf(p.ownerSeat);
        // S97-16: đạn Dược Sĩ theo vũ khí (cả chiêu `kit_alchemist_*` không có clip bay riêng): Bình Ném → bình, Vạc / Ống Phun → bong bóng.
        const alch = (wp === 'flask' || wp === 'bubbler' || wp === 'cauldron') && (p.fx === 'light_orb' || p.fx.startsWith('kit_alchemist_'));
        const fx = alch ? (wp === 'flask' ? 'flask_lob' : 'bubble_shot') : p.fx === 'light_orb' ? (wp === 'beaststaff' ? 'beaststaff_bolt' : 'wand_bolt') : p.fx === 'light_orb_big' && p.radius === 14 ? (wp === 'beam_cannon' ? 'cannon_shot' : 'scepter_orb') : p.fx === 'light_orb_big' && p.radius === 11 ? 'kit_mage_set_10' : p.fx === 'arrow' && wp === 'crossbow' ? 'crossbow_bolt' : (p.fx === 'arrow' && wp === 'shuriken') || assassinBaseClip(p.fx) ? 'shuriken_star' : p.fx;
        // GT-9: giảm chuyển động thì thú chớp không bay (beastView đặt hình đứng ở đích), bỏ luôn vệt phi.
        if (this.reduceMotion() && isRushFx(p.fx)) continue;
        const atlas = ['fx_ranged', 'fx_magic', 'fx_skills', 'fx_skills_ranger', 'fx_weapons', 'fx_beastmaster'].find((a) => this.scene.anims.exists(`${a}.${fx}.side`));
        // B-293: thiếu atlas (chưa tải xong / đã nhả khi đổi vùng) thì KHÔNG vẽ hình thay, khung sau thử lại tới khi có clip đúng.
        if (!atlas) continue;
        s = this.scene.add.sprite(0, 0, this.clipTexture(`${atlas}.${fx}.side`)).play(`${atlas}.${fx}.side`).setScale(1 / RES);
        // Giảm chuyển động: đạn Nỏ/Pháo/Phi Tiêu (K-251231-632, không xoay) đứng ở khung 00.
        if (this.reduceMotion() && (fx === 'crossbow_bolt' || fx === 'cannon_shot' || fx === 'shuriken_star' || fx === 'flask_lob' || fx === 'bubble_shot' || fx === 'beaststaff_bolt')) (s.anims.stop(), s.setFrame(this.scene.anims.get(`${atlas}.${fx}.side`).frames[0]!.frame));
        s.setData?.('wp', wp);
        this.shots.set(p.id, s);
      }
      // Khung đạn neo theo bóng dưới đất (y=112), viên đạn ở y≈64 → xoay theo hướng bay và bù neo để TÂM đạn trùng điểm va chạm.
      const cx = p.prev.x + (p.pos.x - p.prev.x) * alpha;
      const cy = p.prev.y + (p.pos.y - p.prev.y) * alpha;
      const q = shotPose(p.vel.x, p.vel.y, cx, cy);
      s.setRotation(q.rot).setFlipY(q.flipY).setPosition(q.x, q.y);
      s.setDepth(DEPTH.actors + p.pos.y + 1);
      if (p.fx.startsWith('kit_')) {
        const k = s.anims.currentAnim?.key;
        if (k) this.prog.followShot(p.id, s, k, p.fx);
      }
    }
    this.prog.dropShots(alive);
    for (const [id, s] of this.shots) {
      if (!alive.has(id)) {
        s.destroy();
        this.shots.delete(id);
      }
    }
  }

  /** Hiệu ứng trúng/nổ một lần (hit_ranger, hit_magic, fire_burst). */
  oneShot(fx: string, x: number, y: number, scale = 1) {
    const atlas = ['fx_ranged', 'fx_magic', 'fx_weapons', 'fx_beastmaster'].find((a) => this.scene.anims.exists(`${a}.${fx}.side`));
    if (!atlas) return this.burst(x, y, 0xffd23f, 10);
    const s = this.scene.add.sprite(x, y + 24, atlas).setScale(scale / RES).setDepth(DEPTH.fx);
    s.play(`${atlas}.${fx}.side`);
    this.afterClip(s, `${atlas}.${fx}.side`, () => s.destroy());
  }

  /**
   * Clip kỹ năng gói I/II/III (atlas fx_skills, tên clip = id kỹ năng). Khung vẽ quanh tâm (64,64) — neo atlas ở (64,112)
   * nên dời xuống 48 px × tỉ lệ. `radius` (px thế giới) → phóng sao cho vòng vùng trong khung (54 px) khớp bán kính thật.
   * `holdMs` > 0: giữ khung cuối rồi mờ dần ở cuối (vùng làm chậm). Trả false nếu chưa có clip → bên gọi vẽ hình thay.
   */
  skillClip(clip: string, x: number, y: number, o: { radius?: number; rot?: number; holdMs?: number; pivot?: [number, number]; flipY?: boolean; noProg?: boolean; depth?: number; still?: boolean } = {}): boolean {
    return !!this.skillSprite(clip, x, y, o);
  }

  /** Như skillClip nhưng trả sprite (null nếu chưa có clip). `holdMs` < 0: giữ khung cuối tới khi bên gọi tự xóa. */
  private skillSprite(clip: string, x: number, y: number, o: { radius?: number; rot?: number; holdMs?: number; depth?: number; pivot?: [number, number]; flipY?: boolean; noProg?: boolean; still?: boolean } = {}): Phaser.GameObjects.Sprite | null {
    const find = (c: string) => ['fx_skills', 'fx_skills_ranger', 'fx_weapons', 'fx_beastmaster'].map((a) => `${a}.${c}.side`).find((k) => this.scene.anims.exists(k));
    const base = assassinBaseClip(clip);
    const key = find(clip) ?? (base ? find(base) : undefined);
    if (!key) return null;
    const k = o.radius ? o.radius / 54 : 1;
    // Xoay quanh điểm neo atlas (64,112); `pivot` = điểm của khung sẽ đặt tại (x,y) (mặc định tâm 64,64); flipY lật khi nhìn sang trái (như shotPose).
    const rot = o.rot ?? 0;
    const sy = o.flipY ? -1 : 1;
    const vx = ((o.pivot?.[0] ?? 64) - 64) * k;
    const vy = ((o.pivot?.[1] ?? 64) - 112) * k * sy;
    const s = this.scene.add
      .sprite(x - (vx * Math.cos(rot) - vy * Math.sin(rot)), y - (vx * Math.sin(rot) + vy * Math.cos(rot)), this.clipTexture(key))
      .setScale(k / RES)
      .setRotation(rot)
      .setFlipY(!!o.flipY)
      .setDepth(o.depth ?? (o.holdMs ? DEPTH.floorObjects + 2 : DEPTH.fx));
    s.play(key);
    // Giảm chuyển động: hình trúng Nỏ/Pháo và bong bóng nổ chỉ hiện khung 01 đứng yên ~150 ms.
    if (this.reduceMotion() && (clip === 'crossbow_hit' || clip === 'cannon_hit' || clip === 'alc_bubble_pop' || (clip === 'alc_buff_ring' && !o.still) || clip === 'kit_mage_set_10_engine')) {
      s.anims.stop();
      s.setFrame(this.scene.anims.get(key).frames[1]!.frame);
      this.scene.time.delayedCall(150, () => s.destroy());
      return s;
    }
    // Gọi Thú (ART-099-FX §3): giảm chuyển động thì nền vùng đứng khung 0, clip một lần đứng khung 1 khoảng 150 ms.
    if (this.reduceMotion() && key.startsWith('fx_beastmaster.')) {
      s.anims.stop();
      s.setFrame(this.scene.anims.get(key).frames[stillFrame(clip, !!o.holdMs)]!.frame);
      this.scene.time.delayedCall(o.holdMs && o.holdMs > 0 ? o.holdMs : 150, () => s.destroy());
      return s;
    }
    // Giảm chuyển động cho cỗ máy T4: khung 05 / 8 (vòng đã bung đủ cỡ) đứng yên rồi mờ.
    if (o.still) {
      s.anims.stop();
      const frames = this.scene.anims.get(key).frames;
      s.setFrame(frames[Math.floor(frames.length * 0.65)]!.frame);
      this.scene.tweens.add({ targets: s, alpha: 0, delay: 200, duration: 250, onComplete: () => s.destroy() });
      return s;
    }
    // K-251231-751: clip lặp của vùng sống đúng bằng vùng (holdMs); clip lặp của đòn một lần sống một vòng clip.
    const loop = this.scene.anims.get(key).repeat === -1;
    const end = () => {
      if (!o.holdMs) return s.destroy();
      if (o.holdMs < 0 || !s.active) return;
      this.scene.tweens.add({ targets: s, alpha: 0, delay: Math.max(0, o.holdMs - 300), duration: 300, onComplete: () => s.destroy() });
    };
    if (loop && o.holdMs) end();
    else this.afterClip(s, key, end);
    // Chiêu kit_* theo mốc: thêm lớp mạnh dần chồng lên clip (không đổi clip / bán kính). Clip hình Lối (engineFxView) tắt bằng noProg.
    if (!o.noProg) this.prog.layers(clip, x, y, { clone: s, key, hold: loop || !!o.holdMs });
    return s;
  }

  /** Chạy `done` khi clip phát xong. Clip lặp không bao giờ báo xong → hẹn giờ đúng một vòng clip. */
  private afterClip(s: Phaser.GameObjects.Sprite, key: string, done: () => void) {
    const a = this.scene.anims.get(key);
    if (a.repeat === -1) this.scene.time.delayedCall(a.duration, done);
    else s.once(Phaser.Animations.Events.ANIMATION_COMPLETE, done);
  }

  /** Trang atlas chứa khung đầu của clip (fx_skills có thể chia nhiều trang: fx_skills-0, fx_skills-1…). */
  private clipTexture(key: string): string {
    return this.scene.anims.get(key)?.frames[0]?.textureKey ?? 'fx_skills';
  }

  /** Lúc tung kỹ năng (sự kiện skillCast): clip quanh anh hùng cho kỹ năng có clip "lúc tung". */
  skillCast(skillId: string, x: number, y: number, facing: { x: number; y: number }): boolean {
    const CAST: Record<string, { dy: number; aim: boolean; radius?: number }> = {
      star_shield_1: { dy: -28, aim: false, radius: 40 },
      leaf_arrow_1: { dy: -28, aim: true },
      leaf_arrow_1_v: { dy: -28, aim: true },
      fireball_1: { dy: -28, aim: true, radius: 40 },
      light_dome_3: { dy: -12, aim: false, radius: 60 },
    };
    // Sát Thủ: Hóa Bóng / Bóng Đánh Theo không phát vùng hay đạn lúc tung → phát hình riêng quanh bé.
    const own = assassinBaseClip(skillId) ?? skillId;
    if (own === 'kit_assassin_am_10' || own === 'kit_assassin_am_30') return this.skillClip(skillId, x, y - 28);
    // Phân Thân Bóng: hình riêng là vụ nổ sau 4 s → lúc tung chỉ thêm vòng + hạt theo mốc.
    if (own === 'kit_assassin_am_50') {
      this.prog.layers(skillId, x, y - 28);
      return true;
    }
    if (skillId === 'kit_assassin_gio_30_shuriken') return this.skillClip(skillId, x, y - 28, { radius: 32, noProg: true });
    const c = CAST[skillId];
    if (!c) return false;
    return this.skillClip(skillId, x, y + c.dy, { radius: c.radius, rot: c.aim ? Math.atan2(facing.y, facing.x) : undefined });
  }

  /**
   * Lướt của Sát Thủ: hình riêng ở chỗ tới, không mượn vệt Sét. Gió (hình vẽ hướng phải) xoay theo hướng lướt `dir`, sang trái thì lật;
   * Nhát Sau Lưng (hình vầng trăng) giữ thẳng. false = không phải chiêu Sát Thủ, bên gọi vẽ vệt lướt chung.
   */
  skillDash(id: string, x: number, y: number, dir: { x: number; y: number } = { x: 1, y: 0 }): boolean {
    const own = assassinBaseClip(id) ?? id;
    if (!own.startsWith('kit_assassin_')) return false;
    const aim = own === 'kit_assassin_am_20' ? {} : { rot: Math.atan2(dir.y, dir.x), flipY: dir.x < 0 };
    if (!this.skillClip(id, x, y - 16, aim)) this.burst(x, y - 16, 0xb9a7ff, 10); // hình chưa nạp: chỉ hạt
    return true;
  }

  private windRing: Phaser.GameObjects.Sprite | null = null;

  /** Lốc Dao / Bão Dao (Gió 30 / 50) có hình vòng riêng → bỏ vòng báo trước chung (tránh chồng hai vòng). */
  hasWindRing(id: string): boolean {
    const own = assassinBaseClip(id) ?? id;
    return /^kit_assassin_gio_[35]0$/.test(own) && this.scene.anims.exists(`fx_skills.${own}.side`);
  }

  /** Vùng kỹ năng (sự kiện zoneOn): clip theo fx (dash/vine/ice) + vòng màu mờ dần làm hình thay/viền vùng. */
  skillZone(ev: { x: number; y: number; radius: number; ms: number; fx: string }, follow?: () => { x: number; y: number }) {
    if (ev.fx.startsWith('kit_alchemist_') || ev.fx.startsWith('tal_alchemist_')) return this.alchZone(ev, follow);
    const CLIP: Record<string, string> = { dash: 'thunder_step_2', vine: 'vine_trap_2', ice: 'ice_ring_2' };
    // Chiêu có clip riêng (IN-41a): fx = id clip. Vùng giữ (ms dài) giữ khung cuối; sóng nện (ms 400) phát một lần.
    if (!CLIP[ev.fx] && (ev.fx.startsWith('kit_') || ev.fx.startsWith('tal_beastmaster_')) && this.skillClip(ev.fx, ev.x, ev.y, { radius: ev.radius, holdMs: ev.ms > 1000 ? ev.ms : 0 })) {
      if (ev.ms > 1000) {
        const g = this.scene.add.graphics().setDepth(DEPTH.floorObjects + 1);
        g.fillStyle(0xffe28a, 0.1).fillCircle(ev.x, ev.y, ev.radius);
        this.scene.tweens.add({ targets: g, alpha: 0, delay: Math.max(0, ev.ms - 300), duration: 300, onComplete: () => g.destroy() });
      }
      if (!this.prog.has(ev.fx)) this.burst(ev.x, ev.y, 0xffd23f, 10); // có bảng mốc → hạt theo bảng, bỏ hạt cũ
      return;
    }
    const clip = CLIP[ev.fx];
    const hasClip = !!clip && this.skillClip(clip, ev.x, ev.y, { radius: ev.fx === 'dash' ? 56 : ev.radius, holdMs: ev.fx === 'dash' ? 0 : ev.ms });
    const col = ev.fx === 'ice' ? 0x7fe9ff : ev.fx === 'vine' ? 0x9bff3c : ev.fx === 'dash' || ev.fx === 'slam' ? 0xffd23f : 0xffe28a;
    if (ev.fx === 'slam') {
      // Sấm Rền (thunder_step_2_v): clip búa sấm riêng; chưa có art → vòng sóng vẽ tay.
      if (this.skillClip('thunder_step_2_v', ev.x, ev.y, { radius: ev.radius })) return this.burst(ev.x, ev.y, col, 14);
      return this.slamRing(ev.x, ev.y, ev.radius, col);
    }
    if (hasClip && ev.fx === 'dash') return;
    const g = this.scene.add.graphics().setDepth(DEPTH.floorObjects + 1);
    // Có clip: chỉ giữ lớp nền mờ (clip đã có viền); không clip: vòng đầy đủ như trước.
    g.fillStyle(col, hasClip ? 0.1 : 0.22).fillCircle(ev.x, ev.y, ev.radius);
    if (!hasClip) g.lineStyle(3, col, 0.8).strokeCircle(ev.x, ev.y, ev.radius);
    this.scene.tweens.add({ targets: g, alpha: 0, delay: Math.max(0, ev.ms - 300), duration: 300, onComplete: () => g.destroy() });
    if (ev.fx === 'dash') this.burst(ev.x, ev.y, 0xffd23f, 12);
  }

  /** Vùng chiêu Dược Sĩ: vòng màu hệ (Độc lime / Y dược hồng) + bong bóng nổ hoặc vòng sương. `follow` = vùng đi theo bé (REVIEW P10): vị trí lấy từ lớp hình, không thêm trường mạng. */
  private alchZone(ev: { x: number; y: number; radius: number; ms: number; fx: string }, follow?: () => { x: number; y: number }) {
    // Chiêu phụ Trấn Phái (AC-097-5-8): `tal_alchemist_loi1_f0` = Vạc Độc (hệ Độc), `_f1` = Phước Hồng (Y dược).
    const col = ev.fx.includes('_doc_') || ev.fx === 'tal_alchemist_loi1_f0' ? 0xb6f03c : 0xff4f9a;
    const at = follow?.() ?? ev;
    const g = this.scene.add.graphics().setDepth(DEPTH.floorObjects + 1).setPosition(at.x, at.y);
    g.fillStyle(col, 0.22).fillCircle(0, 0, ev.radius);
    g.lineStyle(3, col, 0.85).strokeCircle(0, 0, ev.radius);
    // Art đã vẽ sẵn màu: bong bóng nổ là lime (Độc), Y dược mượn vòng sương hồng `alc_buff_ring` (K-260101-150).
    this.skillClip(col === 0xb6f03c ? 'alc_bubble_pop' : 'alc_buff_ring', at.x, at.y, { radius: ev.radius });
    if (follow) this.scene.tweens.addCounter({ from: 0, to: 1, duration: ev.ms, onUpdate: () => { const p = follow(); g.setPosition(p.x, p.y); } });
    this.scene.tweens.add({ targets: g, alpha: 0, delay: Math.max(0, ev.ms - 300), duration: 300, onComplete: () => g.destroy() });
  }

  /**
   * Chùm Y dược của Ống Phun chỉ dành cho bạn trong nón (Q-PO-9): chơi một mình không ai nhận nên bé chỉ thấy giơ tay (K-260101-150 D-2).
   * Phun hai vòng sương hồng có sẵn, loe dần trước mặt; dưới chân bé và quái, không phải dấu nhận buff.
   */
  potionSpray(params: Record<string, unknown> | undefined, x: number, y: number, facing: { x: number; y: number }) {
    if (params?.['pick'] !== 'cone') return;
    for (const [dist, radius] of [[56, 32], [128, 56]] as const)
      this.skillClip('alc_buff_ring', x + facing.x * dist, y + facing.y * dist, { radius, holdMs: 500, depth: DEPTH.floorObjects + 2, still: this.reduceMotion() });
  }

  /** Sấm Rền: vòng sóng sấm lan từ tâm tới bán kính choáng. */
  private slamRing(x: number, y: number, radius: number, col: number) {
    const g = this.scene.add.graphics().setDepth(DEPTH.floorObjects + 1).setPosition(x, y);
    g.fillStyle(col, 0.18).fillCircle(0, 0, radius);
    g.lineStyle(5, col, 0.9).strokeCircle(0, 0, radius);
    g.setScale(0.3);
    this.scene.tweens.add({ targets: g, scale: 1, duration: 160, ease: 'Quad.out' });
    this.scene.tweens.add({ targets: g, alpha: 0, delay: 200, duration: 260, onComplete: () => g.destroy() });
    this.burst(x, y, col, 16);
  }

  /**
   * Khiên Neo (star_shield_1_v) / Tường Băng (ice_ring_2_v): rải các trụ (khung đứng, chân ở neo 112) dọc đoạn tường,
   * mỗi trụ sắp theo y như actor; vạch năng lượng mờ nối hai đầu ở độ cao thân. Chưa có art → dải màu như cũ.
   */
  skillBarrier(ev: { x1: number; y1: number; x2: number; y2: number; ms: number; fx: 'anchor' | 'ice' | 'rock' }, clip?: string) {
    const col = ev.fx === 'ice' ? 0x7fe9ff : ev.fx === 'rock' ? 0xd9a86c : 0xffd23f;
    // clip: tường có hình riêng theo id chiêu (Khiên Neo, Tường Băng — lô 2); vắng → hình theo fx như cũ.
    const key = `fx_skills.${clip ?? (ev.fx === 'ice' ? 'ice_ring_2_v' : ev.fx === 'rock' ? 'kit_guardian_tho_30' : 'star_shield_1_v')}.side`;
    const fade = (t: Phaser.GameObjects.GameObject) =>
      this.scene.tweens.add({ targets: t, alpha: 0, delay: Math.max(0, ev.ms - 300), duration: 300, onComplete: () => t.destroy() });
    if (this.scene.anims.exists(key)) {
      const len = Math.hypot(ev.x2 - ev.x1, ev.y2 - ev.y1);
      const wide = !!clip || ev.fx === 'ice' || ev.fx === 'rock';
      const pitch = wide ? 40 : 34; // bề rộng trụ trong khung ≈ 52 (băng) / 36 (khiên)
      const n = Math.max(2, Math.round(len / pitch) + 1);
      const k = Math.min(1.25, Math.max(0.8, (len / (n - 1) + 6) / (wide ? 44 : 36)));
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1);
        const x = ev.x1 + (ev.x2 - ev.x1) * t;
        const y = ev.y1 + (ev.y2 - ev.y1) * t;
        const p = this.scene.add.sprite(x, y, this.clipTexture(key)).setScale(k / RES).setDepth(DEPTH.actors + y + 1);
        p.setFlipX(i % 2 === 1).setVisible(false);
        // Trụ bật lên lệch nhịp từ giữa ra hai đầu.
        this.scene.time.delayedCall(Math.abs(t - 0.5) * 120, () => p.active && p.setVisible(true).play(key));
        fade(p);
      }
      const g = this.scene.add.graphics().setDepth(DEPTH.actors + Math.max(ev.y1, ev.y2));
      g.lineStyle(10, col, 0.18).lineBetween(ev.x1, ev.y1 - 22, ev.x2, ev.y2 - 22);
      fade(g);
      const pid = clip ?? (ev.fx === 'rock' ? 'kit_guardian_tho_30' : '');
      if (!(pid && this.prog.layers(pid, (ev.x1 + ev.x2) / 2, (ev.y1 + ev.y2) / 2 - 22))) this.burst((ev.x1 + ev.x2) / 2, (ev.y1 + ev.y2) / 2, col, 10);
      return;
    }
    const g = this.scene.add.graphics().setDepth(DEPTH.actors + Math.max(ev.y1, ev.y2) + 2);
    g.lineStyle(18, col, 0.35).lineBetween(ev.x1, ev.y1 - 20, ev.x2, ev.y2 - 20);
    g.lineStyle(6, ev.fx === 'ice' ? 0xffffff : 0xfff2a8, 0.9).lineBetween(ev.x1, ev.y1 - 20, ev.x2, ev.y2 - 20);
    g.fillStyle(col, 0.9).fillCircle(ev.x1, ev.y1 - 20, 7).fillCircle(ev.x2, ev.y2 - 20, 7);
    g.setAlpha(0);
    this.scene.tweens.add({ targets: g, alpha: 1, duration: 120 });
    fade(g);
    this.burst((ev.x1 + ev.x2) / 2, (ev.y1 + ev.y2) / 2, col, 10);
  }

  private roots = new Map<number, Phaser.GameObjects.Sprite | Phaser.GameObjects.Graphics>();

  /** Dây Trói: hàm bẫy dây leo (vine_trap_2_v) giữ tới khi bắt được quái / hết hạn; chưa có art → vòng vẽ tay. */
  rootOn(ev: { id: number; x: number; y: number; radius: number; ms: number }, clip = 'vine_trap_2_v', rootMs?: number) {
    const sp = this.skillSprite(clip, ev.x, ev.y, { radius: ev.radius, holdMs: -1, depth: DEPTH.floorObjects + 2 });
    if (sp) {
      if (rootMs) sp.setData('rootMs', rootMs);
      this.roots.set(ev.id, sp);
      return;
    }
    const g = this.scene.add.graphics().setDepth(DEPTH.floorObjects + 1);
    g.fillStyle(0x9bff3c, 0.2).fillCircle(ev.x, ev.y, ev.radius);
    g.lineStyle(3, 0x4fbf1f, 0.9).strokeCircle(ev.x, ev.y, ev.radius);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      g.lineBetween(ev.x + Math.cos(a) * ev.radius * 0.3, ev.y + Math.sin(a) * ev.radius * 0.3, ev.x + Math.cos(a + 0.6) * ev.radius, ev.y + Math.sin(a + 0.6) * ev.radius);
    }
    this.roots.set(ev.id, g);
  }

  rootOff(ev: { id: number; x: number; y: number; hit: boolean }) {
    const g = this.roots.get(ev.id);
    this.roots.delete(ev.id);
    // Bẫy dựng bằng clip riêng của Dây Trói (lô 2) → trúng thì quấn clip _wrap 3 s (rootMs) lên quái.
    // Chiêu theo vũ khí (Súng/Nỏ/Pháo): clip quấn = <id chiêu>_wrap, thời gian trói lấy từ rootMs của chiêu.
    const rootClip = g instanceof Phaser.GameObjects.Sprite ? /kit_ranger_thucvat_\d+\w*/.exec(g.anims.currentAnim?.key ?? '')?.[0] : undefined;
    const wrap = rootClip ? { clip: `${rootClip}_wrap`, ms: Number(g?.getData('rootMs') ?? 3000) } : undefined;
    if (g) this.scene.tweens.add({ targets: g, alpha: 0, duration: 200, onComplete: () => g.destroy() });
    if (!ev.hit) return;
    // Trúng: dây leo quất lên quấn quanh quái (clip một lần, vẽ trên actor).
    if (wrap) {
      // Dây Trói (lô 2): clip quấn lặp trên quái suốt thời gian trói rồi gỡ.
      const w = this.skillSprite(wrap.clip, ev.x, ev.y - 20, { radius: 40, holdMs: -1 });
      if (w) this.scene.time.delayedCall(wrap.ms, () => w.active && this.scene.tweens.add({ targets: w, alpha: 0, duration: 200, onComplete: () => w.destroy() }));
    } else this.skillClip('vine_trap_2_v_bind', ev.x, ev.y - 20, { radius: 40 });
    this.burst(ev.x, ev.y, 0x9bff3c, 14);
  }

  /** Lửa Nảy: vệt lửa hình cung (fireball_1_v, dải kéo giãn) từ quái vừa trúng sang quái kế tiếp. */
  bounceTrail(ev: { fromX: number; fromY: number; toX: number; toY: number; fx?: string }) {
    // GT-9: dây lao của Gọi Thú chỉ nổ hình trúng của nó, không mượn vệt lửa.
    if (ev.fx?.startsWith('kit_beastmaster_')) return void this.skillClip(`${ev.fx}_hit`, ev.fromX, ev.fromY - 20);
    // Sét Chuỗi (đạn light_orb_big) có dải nảy riêng; chiêu nảy khác (Lửa Nảy) giữ vệt lửa cũ.
    const own = ev.fx === 'light_orb_big' || ev.fx?.startsWith('kit_mage_set_20_scepter') ? 'fx_skills.kit_mage_set_20.side' : '';
    // B-293: chiêu có clip riêng mà clip chưa có thì không vẽ, không mượn vệt lửa của chiêu khác.
    const key = own ? own : 'fx_skills.fireball_1_v.side';
    if (this.scene.anims.exists(key)) {
      const len = Math.hypot(ev.toX - ev.fromX, ev.toY - ev.fromY);
      const ang = Math.atan2(ev.toY - ev.fromY, ev.toX - ev.fromX);
      const s = this.scene.add
        .sprite((ev.fromX + ev.toX) / 2, (ev.fromY + ev.toY) / 2 - 24, this.clipTexture(key))
        .play(key)
        .setOrigin(0.5, 0.5)
        .setRotation(ang)
        .setDepth(DEPTH.fx);
      // Cung luôn vồng lên trên màn hình dù bay sang trái.
      s.setScale(Math.max(24, len) / 128 / RES, (Math.cos(ang) < 0 ? -1 : 1) / RES);
      this.afterClip(s, key, () => s.destroy());
      // Mỗi lần nảy: clip trúng riêng của chiêu (<fx>_hit, lô 2) nếu có; không thì chớp cũ.
      if (!(ev.fx && this.skillClip(`${ev.fx}_hit`, ev.fromX, ev.fromY - 20))) this.oneShot('hit_magic', ev.fromX, ev.fromY, 0.7);
      return;
    }
    const g = this.scene.add.graphics().setDepth(DEPTH.fx);
    g.lineStyle(6, 0xff7a1a, 0.5).lineBetween(ev.fromX, ev.fromY - 24, ev.toX, ev.toY - 24);
    g.lineStyle(2, 0xfff2a8, 0.9).lineBetween(ev.fromX, ev.fromY - 24, ev.toX, ev.toY - 24);
    this.scene.tweens.add({ targets: g, alpha: 0, duration: 240, onComplete: () => g.destroy() });
  }

  /** Đòn rơi (sự kiện strike) của Mưa Sao / Bão Ánh Sáng: clip nếu có, không thì chớp tròn + tia lửa. Trả màu đã dùng. */
  skillStrike(ev: { x: number; y: number; radius: number; fx: string }): number {
    const col = ({ star: 0xffd23f, rockfall: 0x8c97ad, geyser: 0x8a6a40, piston: 0xff7a1a, sunbeam: 0xffb627 } as Record<string, number>)[ev.fx] ?? 0xfff2a8;
    const CLIP: Record<string, string> = { star: 'star_rain_3', light: 'light_storm_3' };
    const clip = CLIP[ev.fx] ?? (ev.fx.startsWith('kit_') ? ev.fx : undefined); // kit_*: clip riêng theo id chiêu (IN-41a)
    if (clip && this.hasWindRing(clip)) {
      // Các đợt cách nhau ngắn hơn clip: bỏ vòng cũ rồi mới vẽ (một vòng), không thêm vòng theo mốc (noProg).
      this.windRing?.destroy();
      this.windRing = this.skillSprite(clip, ev.x, ev.y, { radius: ev.radius, noProg: true });
      return col;
    }
    if (clip && this.skillClip(clip, ev.x, ev.y, { radius: ev.radius })) {
      if (!this.prog.has(clip)) this.burst(ev.x, ev.y, col, 10);
      return col;
    }
    this.burst(ev.x, ev.y, col, 22);
    const g = this.scene.add.graphics().setDepth(DEPTH.fx);
    g.fillStyle(col, 0.5).fillCircle(ev.x, ev.y, ev.radius);
    this.scene.tweens.add({ targets: g, alpha: 0, duration: 260, onComplete: () => g.destroy() });
    return col;
  }

  syncProjectiles(list: readonly Projectile[], alpha: number) {
    const alive = new Set<number>();
    for (const p of list) {
      alive.add(p.id);
      // Cầu trăng: có clip atlas (PD-455) → sprite như đạn riêng bên dưới; thiếu → vẽ đồ họa dự phòng.
      if (isMoonOrb(p.fx) && !this.scene.anims.exists(moonOrbClip(p.fx!))) {
        this.moonOrb(p, alpha);
        continue;
      }
      let s = this.projectiles.get(p.id);
      if (!s) {
        // Đạn riêng quái vùng 2–5 (mảnh pha lê, đinh tán): clip fx_enemies, xoay theo hướng bay.
        const own = p.fx ? `fx_enemies.${p.fx === 'spore' ? 'spore_ball' : p.fx}.side` : null; // gồm moon_orb / moon_orb_night
        if (own && this.scene.anims.exists(own)) {
          s = this.scene.add.sprite(0, 0, 'fx_enemies').play(own).setScale(1 / RES);
          s.setData('own', true);
          this.projectiles.set(p.id, s);
        }
      }
      if (p.fx === 'spore') this.sporeTrail(p, alpha);
      if (s?.getData('own')) {
        // Khung neo y=112, viên đạn ở y=64 → xoay theo hướng bay thật, bù neo để đạn trùng tâm va chạm.
        const q = shotPose(p.vel.x, p.vel.y, p.prev.x + (p.pos.x - p.prev.x) * alpha, p.prev.y + (p.pos.y - p.prev.y) * alpha - 20);
        s.setRotation(q.rot).setFlipY(q.flipY).setPosition(q.x, q.y);
        // Cầu trăng vẽ trên lớp sương/tối (DEPTH.fx) để thấy trong đêm, như bản đồ họa.
        s.setDepth(isMoonOrb(p.fx) ? DEPTH.fx : DEPTH.actors + p.pos.y);
        continue;
      }
      if (!s) {
        const key = this.projectileAtlas ? `${this.projectileAtlas}.projectile.side` : null;
        if (key && p.fx !== 'spore' && this.scene.anims.exists(key)) s = this.scene.add.sprite(0, 0, this.projectileAtlas!).play(key);
        else s = this.scene.add.sprite(0, 0, 'ph_dot').setTint(p.fx === 'spore' ? SWAMP_FX.pink : COLORS.lime);
        s.setScale(1 / RES);
        s.setData('atlasShot', !!key);
        this.projectiles.set(p.id, s);
      }
      // Khung đạn neo theo bóng dưới đất (y=112); đạn bay ở độ cao nòng (tâm đạn cao 56 px trên neo, hạ 36 px so với điểm va chạm).
      const cx = p.prev.x + (p.pos.x - p.prev.x) * alpha;
      const cy = p.prev.y + (p.pos.y - p.prev.y) * alpha;
      if (s.getData('atlasShot')) {
        const q = shotPose(p.vel.x, p.vel.y, cx, cy - 36, 56);
        s.setRotation(q.rot).setFlipY(q.flipY).setPosition(q.x, q.y);
      } else s.setPosition(cx, cy - 16);
      s.setDepth(DEPTH.actors + p.pos.y);
    }
    for (const [id, s] of this.projectiles) {
      if (!alive.has(id)) {
        s.destroy();
        this.projectiles.delete(id);
      }
    }
    for (const [id, g] of this.trails) {
      if (!alive.has(id)) {
        g.destroy();
        this.trails.delete(id);
      }
    }
  }

  /** Vệt hồng nối đuôi quả bào tử (ở độ cao bay, y − 16). Tĩnh theo đạn → giữ cả khi giảm chuyển động. */
  private sporeTrail(p: Projectile, alpha: number) {
    let g = this.trails.get(p.id);
    if (!g) {
      g = this.scene.add.graphics().setDepth(DEPTH.fx);
      this.trails.set(p.id, g);
    }
    const cx = p.prev.x + (p.pos.x - p.prev.x) * alpha;
    const cy = p.prev.y + (p.pos.y - p.prev.y) * alpha - 16;
    g.clear();
    for (const d of sporeTrail(cx, cy, p.vel.x, p.vel.y)) g.fillStyle(SWAMP_FX.pink, d.alpha).fillCircle(d.x, d.y, d.r);
  }

  /** Cầu trăng Long Phun Nguyệt (AC-M4CASTLE-10): vệt cyan + quầng + lõi trắng ở độ cao miệng (y − 24); đêm quầng to/sáng hơn.
   *  Vẽ trên lớp sương/tối (DEPTH.fx) để thấy trong đêm. Dự phòng khi thiếu clip atlas `fx_enemies.moon_orb*`. Tĩnh theo đạn, không nhấp nháy. */
  private moonOrb(p: Projectile, alpha: number) {
    let g = this.trails.get(p.id);
    if (!g) {
      g = this.scene.add.graphics().setDepth(DEPTH.fx);
      this.trails.set(p.id, g);
    }
    const cx = p.prev.x + (p.pos.x - p.prev.x) * alpha;
    const cy = p.prev.y + (p.pos.y - p.prev.y) * alpha - 24;
    const look = moonOrbLook(p.fx!);
    g.clear();
    for (const d of moonTrail(cx, cy, p.vel.x, p.vel.y, p.fx === 'moon_orb_night')) g.fillStyle(look.halo, d.alpha).fillCircle(d.x, d.y, d.r);
    g.fillStyle(look.halo, look.haloAlpha).fillCircle(cx, cy, look.haloR);
    g.fillStyle(look.core, 0.95).fillCircle(cx, cy, CASTLE_FX.orbCore);
    g.lineStyle(2, CASTLE_FX.gold, 0.8).strokeCircle(cx, cy, CASTLE_FX.orbCore + 2);
  }

  /** Long Phun Nguyệt ngẩng cổ: miệng sáng cyan lớn dần suốt lúc báo trước; đêm (`radius` = 1) sáng hơn. */
  private mouthGlow(x: number, y: number, dir: { x: number; y: number } | undefined, ms: number, night: boolean) {
    const m = mouthAt(x, y, dir);
    const reduce = this.reduceMotion();
    this.timed(ms, DEPTH.fx, (g, t) => {
      g.clear();
      const o = mouthGlow(t, ms, night, reduce);
      if (!o) return;
      g.fillStyle(CASTLE_FX.moon, o.alpha * 0.45).fillCircle(m.x, m.y, o.r + 6);
      g.fillStyle(CASTLE_FX.white, o.alpha).fillCircle(m.x, m.y, o.r * 0.55);
    });
  }

  /** Long Vuốt Thép trượt sau cú vồ: 3 vệt cào vàng trên sàn phía sau (DEPTH.floorObjects). */
  private clawSlide(x: number, y: number, dir: { x: number; y: number } | undefined) {
    const reduce = this.reduceMotion();
    this.timed(CASTLE_FX.slideMs, DEPTH.floorObjects + 1, (g, t) => {
      g.clear();
      for (const m of slideMarks(x, y + 10, dir, t, reduce)) {
        g.lineStyle(5, 0x3a3020, m.alpha * 0.5).lineBetween(m.x1, m.y1, m.x2, m.y2);
        g.lineStyle(2, CASTLE_FX.gold, m.alpha).lineBetween(m.x1, m.y1, m.x2, m.y2);
      }
    });
  }

  /** Long Vuốt Thép dừng, quay đầu = sơ hở: vòng ngắm cyan dưới chân + 4 vạch ngắm + mũi tên vàng chỉ xuống trên đầu (đứng yên). */
  private clawTurn(x: number, y: number, ms: number) {
    const R = CASTLE_FX.turnRing;
    this.timed(ms, DEPTH.floorObjects + 2, (g, t) => {
      g.clear();
      const a = turnRingAlpha(t, ms);
      if (a <= 0) return;
      g.fillStyle(CASTLE_FX.moon, a * 0.18).fillEllipse(x, y + 12, R * 2, R);
      g.lineStyle(3, CASTLE_FX.moon, a).strokeEllipse(x, y + 12, R * 2, R);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const)
        g.lineBetween(x + dx * R * 0.7, y + 12 + dy * R * 0.35, x + dx * (R + 8), y + 12 + dy * (R / 2 + 5));
      // Mũi tên vàng kim chỉ xuống trên đầu: "đánh ngay!"
      const ty = y - 78;
      g.fillStyle(CASTLE_FX.gold, a).fillTriangle(x - 10, ty, x + 10, ty, x, ty + 14);
      g.lineStyle(2, 0x3a3020, a).strokeTriangle(x - 10, ty, x + 10, ty, x, ty + 14);
    });
  }

  /** Gương bấm E đặt lại (CASTLE-03): vòng vàng co về gương + cung ↺ cyan (hướng về như cũ). */
  mirrorReset(x: number, y: number) {
    const reduce = this.reduceMotion();
    this.timed(CASTLE_FX.resetMs, DEPTH.fx, (g, t) => {
      g.clear();
      const o = resetRing(t, reduce);
      if (!o) return;
      const cy = y - 24;
      g.lineStyle(4, CASTLE_FX.gold, o.alpha).strokeCircle(x, cy, o.r);
      const R = CASTLE_FX.resetTo + 16;
      const a0 = -Math.PI / 2;
      const a1 = a0 - o.arc; // ngược chiều kim đồng hồ: ↺
      g.lineStyle(3, CASTLE_FX.moon, o.alpha).beginPath().arc(x, cy, R, a0, a1, true).strokePath();
      const hx = x + Math.cos(a1) * R;
      const hy = cy + Math.sin(a1) * R;
      const tx = Math.sin(a1); // tiếp tuyến theo chiều quay ngược
      const ty = -Math.cos(a1);
      g.fillStyle(CASTLE_FX.moon, o.alpha).fillTriangle(hx + tx * 8, hy + ty * 8, hx - ty * 6, hy + tx * 6, hx + ty * 6, hy - tx * 6);
    });
  }

  /** Vẽ lại `draw(t)` mỗi khung trong `ms` (t = ms đã trôi), xong thì hủy. */
  private timed(ms: number, depth: number, draw: (g: Phaser.GameObjects.Graphics, t: number) => void) {
    const g = this.scene.add.graphics().setDepth(depth);
    const c = { t: 0 };
    draw(g, 0);
    this.scene.tweens.add({ targets: c, t: ms, duration: ms, onUpdate: () => draw(g, c.t), onComplete: () => g.destroy() });
  }

  /** Nòng nạp hồng của Nấm Pháo Bào Tử (PD-412: 1,0 s): quầng lớn dần ở miệng nòng. */
  private sporeCharge(x: number, y: number, dir: { x: number; y: number } | undefined, ms: number) {
    const reduce = this.reduceMotion();
    const nx = x + (dir?.x ?? 0) * 18;
    const ny = y - 30 + (dir?.y ?? 0) * 18;
    this.timed(ms, DEPTH.fx, (g, t) => {
      const f = chargeFill(t, ms, reduce);
      g.clear();
      g.fillStyle(SWAMP_FX.pink, 0.25).fillCircle(nx, ny, chargeRadius(1) + 4);
      g.fillStyle(SWAMP_FX.pink, 0.9).fillCircle(nx, ny, chargeRadius(f));
      g.lineStyle(2, SWAMP_FX.white, 0.8).strokeCircle(nx, ny, chargeRadius(1) + 4);
    });
  }

  /** Viền lóe trắng phía mặt khiên của Nấm Khiên Mũ (PD-413: 0,7 s). */
  private shieldFlash(x: number, y: number, dir: { x: number; y: number } | undefined, ms: number) {
    const reduce = this.reduceMotion();
    const { a0, a1 } = shieldArc(dir);
    this.timed(ms, DEPTH.fx, (g, t) => {
      const a = shieldFlashAlpha(t, ms, reduce);
      g.clear();
      if (a <= 0) return;
      g.lineStyle(9, SWAMP_FX.white, a * 0.35).beginPath().arc(x, y - 24, 30, a0, a1).strokePath();
      g.lineStyle(4, SWAMP_FX.white, a).beginPath().arc(x, y - 24, 30, a0, a1).strokePath();
    });
  }

  /** Một hạt bào tử vỡ (sim phát 6 sự kiện / lần vỡ, mỗi sự kiện một hướng). */
  private sporeBurst(x: number, y: number, dir: { x: number; y: number } | undefined) {
    const reduce = this.reduceMotion();
    this.timed(SWAMP_FX.burstMs, DEPTH.fx, (g, t) => {
      const d = burstParticle(x, y - 16, dir, t, reduce);
      g.clear();
      if (d) g.fillStyle(SWAMP_FX.pink, d.alpha).fillCircle(d.x, d.y, d.r);
    });
  }

  // ------------------------------------------------------------ đòn riêng quái vùng 2–5 (sự kiện enemyFx)

  /** Clip vùng của fx_enemies quanh tâm (x,y): khung vẽ quanh (64,64), bán kính chuẩn 54 → phóng theo `radius`.
   *  `loopMs` > 0: clip lặp, giữ rồi mờ dần. Trả false nếu chưa có art. */
  private zoneClip(clip: string, x: number, y: number, o: { radius?: number; loopMs?: number; depth?: number } = {}): boolean {
    const key = `fx_enemies.${clip}.side`;
    if (!this.scene.anims.exists(key)) return false;
    const k = o.radius ? o.radius / 54 : 1;
    const s = this.scene.add.sprite(x, y + 48 * k, 'fx_enemies').setScale(k / RES).setDepth(o.depth ?? DEPTH.fx);
    s.play(key);
    if (o.loopMs) this.scene.tweens.add({ targets: s, alpha: 0, delay: Math.max(0, o.loopMs - 300), duration: 300, onComplete: () => s.destroy() });
    else this.afterClip(s, key, () => s.destroy());
    return true;
  }

  /** Vòng mảnh (không phải vùng cam): báo quái hỗ trợ đang nạp — tím (khiên), xanh lá (hồi), cyan (sửa). */
  private chargeRing(x: number, y: number, radius: number, ms: number, col: number) {
    const g = this.scene.add.graphics().setDepth(DEPTH.floorObjects + 1).setPosition(x, y);
    g.lineStyle(2, col, 0.8).strokeCircle(0, 0, radius);
    g.fillStyle(col, 0.08).fillCircle(0, 0, radius);
    g.setAlpha(0.3);
    this.scene.tweens.add({ targets: g, alpha: 1, duration: ms, onComplete: () => g.destroy() });
  }

  enemyFx(ev: { fx: string; x: number; y: number; x2?: number; y2?: number; radius?: number; ms?: number; dir?: { x: number; y: number } }) {
    const r = ev.radius ?? 64;
    switch (ev.fx) {
      case 'elite_shield':
        return this.eliteShield(ev.x, ev.y, r, ev.ms ?? 2500);
      case 'spore_charge':
        return this.sporeCharge(ev.x, ev.y, ev.dir, ev.ms ?? SWAMP_FX.chargeMs);
      case 'spore_burst':
        return this.sporeBurst(ev.x, ev.y, ev.dir);
      case 'shield_flash':
        return this.shieldFlash(ev.x, ev.y, ev.dir, ev.ms ?? SWAMP_FX.flashMs);
      case 'claw_crouch':
        return; // EnemyView nhún thân 4 khung; dải cam đã có ở telegraph
      case 'claw_slide':
        return this.clawSlide(ev.x, ev.y, ev.dir);
      case 'claw_turn':
        return this.clawTurn(ev.x, ev.y, ev.ms ?? 2000);
      case 'mouth_glow':
        return this.mouthGlow(ev.x, ev.y, ev.dir, ev.ms ?? 1000, ev.radius === 1);
      case 'shockwave':
      case 'land':
        if (!this.zoneClip('shockwave', ev.x, ev.y, { radius: r })) this.slamRing(ev.x, ev.y, r, 0xff7a1a);
        this.burst(ev.x, ev.y, ev.fx === 'land' ? 0xffd23f : 0xb266ff, 14);
        return;
      case 'emerge':
        if (!this.zoneClip('emerge', ev.x, ev.y, { radius: r })) this.slamRing(ev.x, ev.y, r, 0xff4d8d);
        this.burst(ev.x, ev.y, 0xbfe3da, 14);
        return;
      case 'saw':
        if (!this.zoneClip('saw', ev.x, ev.y, { radius: r, loopMs: ev.ms ?? 600 })) this.slamRing(ev.x, ev.y, r, 0xb87333);
        return;
      case 'overheat':
      case 'burrow':
      case 'takeoff':
        this.burst(ev.x, ev.y, ev.fx === 'overheat' ? 0xdde6f5 : ev.fx === 'burrow' ? 0xbfe3da : 0xffd23f, 10);
        return;
      case 'spore_lob':
        return this.lob(ev.x, ev.y, ev.x2 ?? ev.x, ev.y2 ?? ev.y, ev.ms ?? 1000);
      case 'spore_cloud':
        if (!this.zoneClip('spore_cloud', ev.x, ev.y, { radius: r, loopMs: ev.ms ?? 2500, depth: DEPTH.floorObjects + 2 })) {
          const g = this.scene.add.graphics().setDepth(DEPTH.floorObjects + 2);
          g.fillStyle(0xff4d8d, 0.22).fillCircle(ev.x, ev.y, r);
          this.scene.tweens.add({ targets: g, alpha: 0, delay: Math.max(0, (ev.ms ?? 2500) - 300), duration: 300, onComplete: () => g.destroy() });
        }
        this.burst(ev.x, ev.y, 0xff4d8d, 12);
        return;
      case 'beam':
        return this.strip('beam', ev.x, ev.y, ev.x2 ?? ev.x, ev.y2 ?? ev.y, ev.ms ?? 500, (r * 2) / 36, 0xc9b6ff);
      case 'ward_on':
        this.burst(ev.x, ev.y, 0xb266ff, 6);
        return;
      case 'ward_break':
        if (!this.zoneClip('ward_break', ev.x, ev.y - 24, { radius: 40 })) this.burst(ev.x, ev.y, 0xb266ff, 12);
        return;
      case 'heal_ring':
        if (!this.zoneClip('heal_ring', ev.x, ev.y, { radius: r, depth: DEPTH.floorObjects + 2 })) this.slamRing(ev.x, ev.y, r, 0x9bff3c);
        return;
      case 'ward_charge':
        return this.chargeRing(ev.x, ev.y, r, ev.ms ?? 1000, 0xb266ff);
      case 'heal_charge':
        return this.chargeRing(ev.x, ev.y, r, ev.ms ?? 1000, 0x9bff3c);
      case 'repair_charge':
        return this.chargeRing(ev.x, ev.y, 40, ev.ms ?? 1000, 0x2de2ff);
      case 'transform':
        if (!this.zoneClip('transform', ev.x, ev.y - 24, { radius: 56 })) this.burst(ev.x, ev.y, 0x8a2be2, 20);
        return;
    }
  }

  /** Bào tử bay vòng cung từ quái tới vòng cam, rơi đúng lúc vùng cam đầy. */
  private lob(x: number, y: number, x2: number, y2: number, ms: number) {
    const key = 'fx_enemies.spore_ball.side';
    const s = this.scene.anims.exists(key)
      ? this.scene.add.sprite(x, y, 'fx_enemies').play(key).setScale(1 / RES)
      : this.scene.add.sprite(x, y, 'ph_dot').setTint(0xff4d8d).setScale(0.9 / RES);
    s.setDepth(DEPTH.fx);
    const t = { k: 0 };
    const h = 90 + Math.hypot(x2 - x, y2 - y) * 0.25;
    this.scene.tweens.add({
      targets: t,
      k: 1,
      duration: ms,
      onUpdate: () => {
        const px = x + (x2 - x) * t.k;
        const py = y + (y2 - y) * t.k - Math.sin(t.k * Math.PI) * h;
        const vy = y2 - y - Math.cos(t.k * Math.PI) * h * Math.PI;
        if (s.texture.key === 'fx_enemies') {
          const q = shotPose(x2 - x, vy, px, py);
          s.setRotation(q.rot).setFlipY(q.flipY).setPosition(q.x, q.y);
        } else s.setPosition(px, py).setRotation(Math.atan2(vy, x2 - x));
      },
      onComplete: () => s.destroy(),
    });
  }

  /** Dải kéo giãn từ (x,y) tới (x2,y2) — tia trăng / tia sửa chữa. Không có art → vẽ đường. */
  private strip(clip: string, x: number, y: number, x2: number, y2: number, ms: number, thick: number, col: number): Phaser.GameObjects.Sprite | Phaser.GameObjects.Graphics {
    const len = Math.hypot(x2 - x, y2 - y);
    const ang = Math.atan2(y2 - y, x2 - x);
    const key = `fx_enemies.${clip}.side`;
    // Tia vẽ ở độ cao thân (y − 24) như vệt kỹ năng.
    if (this.scene.anims.exists(key)) {
      const s = this.scene.add.sprite((x + x2) / 2, (y + y2) / 2 - 24, 'fx_enemies').play(key).setOrigin(0.5, 0.5).setRotation(ang).setDepth(DEPTH.fx);
      s.setScale(len / 128 / RES, Math.max(0.5, thick) / RES);
      if (ms > 0) this.scene.tweens.add({ targets: s, alpha: 0, delay: Math.max(0, ms - 150), duration: 150, onComplete: () => s.destroy() });
      return s;
    }
    const g = this.scene.add.graphics().setDepth(DEPTH.fx);
    g.lineStyle(10 * thick, col, 0.45).lineBetween(x, y - 24, x2, y2 - 24);
    g.lineStyle(3, 0xffffff, 0.9).lineBetween(x, y - 24, x2, y2 - 24);
    if (ms > 0) this.scene.tweens.add({ targets: g, alpha: 0, delay: Math.max(0, ms - 150), duration: 150, onComplete: () => g.destroy() });
    return g;
  }

  private tethers = new Map<number, Phaser.GameObjects.Sprite | Phaser.GameObjects.Graphics>();

  /** Tia sửa chữa của Thợ Vặn Ốc: vẽ lại mỗi khung theo vị trí hai quái (đứt khi sim bỏ nối). */
  syncTethers(enemies: readonly Enemy[]) {
    const live = new Set<number>();
    for (const e of enemies) {
      if (e.linkUid < 0 || !e.alive) continue;
      const t = enemies.find((o) => o.uid === e.linkUid);
      if (!t) continue;
      live.add(e.uid);
      const old = this.tethers.get(e.uid);
      if (old instanceof Phaser.GameObjects.Sprite) {
        // Giữ sprite (clip lặp chạy tiếp), chỉ cập nhật hai đầu.
        const [x, y, x2, y2] = [e.pos.x, e.pos.y - 20, t.pos.x, t.pos.y];
        old.setPosition((x + x2) / 2, (y + y2) / 2 - 24).setRotation(Math.atan2(y2 - y, x2 - x)).setScale(Math.hypot(x2 - x, y2 - y) / 128 / RES, 0.6 / RES);
        continue;
      }
      old?.destroy();
      this.tethers.set(e.uid, this.strip('repair', e.pos.x, e.pos.y - 20, t.pos.x, t.pos.y, 0, 0.6, 0x2de2ff));
    }
    for (const [uid, g] of this.tethers) {
      if (live.has(uid)) continue;
      g.destroy();
      this.tethers.delete(uid);
    }
  }

  update(now: number) {
    for (let i = this.telegraphs.length - 1; i >= 0; i--) {
      const t = this.telegraphs[i]!;
      const k = (now - t.start) / Math.max(1, t.duration);
      if (k >= 1) {
        t.g.destroy();
        t.mark?.destroy();
        this.telegraphs.splice(i, 1);
        continue;
      }
      if (t.lethal) {
        drawLethal(t.g, t.shape, k, this.reduceMotion());
        t.mark?.setScale(this.reduceMotion() ? 1 : 1 + 0.15 * Math.sin(k * Math.PI * 10));
      } else drawTelegraph(t.g, t.shape, k);
    }
  }
}

/** Vùng ĐỎ chí tử: viền dày 7 px, lấp đầy đỏ đậm hơn vùng cam; thêm vòng ngoài. Giảm chuyển động: không nhấp nháy. */
function drawLethal(g: Phaser.GameObjects.Graphics, s: TelegraphShape, k: number, reduce: boolean) {
  g.clear();
  const pulse = reduce ? 0.95 : 0.7 + 0.3 * Math.sin(k * Math.PI * 12);
  g.lineStyle(7, COLORS.danger, pulse);
  if (s.type === 'circle') {
    g.fillStyle(COLORS.danger, 0.26).fillCircle(s.from.x, s.from.y, s.radius);
    g.fillStyle(COLORS.danger, 0.5).fillCircle(s.from.x, s.from.y, s.radius * k);
    g.strokeCircle(s.from.x, s.from.y, s.radius);
    g.lineStyle(3, COLORS.white, 0.8).strokeCircle(s.from.x, s.from.y, s.radius + 8);
    return;
  }
  // Dạng khác: vẽ như vùng cam rồi phủ đỏ đè lên.
  drawTelegraph(g, s, k);
  g.lineStyle(7, COLORS.danger, pulse);
  if (s.type === 'ring') {
    g.strokeCircle(s.from.x, s.from.y, s.radius);
    g.strokeCircle(s.from.x, s.from.y, s.inner);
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
    if (s.gap) {
      // Có khe an toàn: vẽ cung trừ khe, khe viền trắng.
      const ga = Math.atan2(s.gap.dir.y, s.gap.dir.x);
      const half = ((s.gap.deg / 2) * Math.PI) / 180;
      const n = s.gap.count ?? 1;
      const step = (Math.PI * 2) / n;
      for (let i = 0; i < n; i++) {
        const a0 = ga + i * step;
        const arc = (width: number, color: number, alpha: number, r: number) =>
          g.lineStyle(width, color, alpha).beginPath().arc(s.from.x, s.from.y, r, a0 + half, a0 + step - half).strokePath();
        arc(s.radius - s.inner, COLORS.orange, 0.16, mid);
        arc((s.radius - s.inner) * k, COLORS.orange, 0.35, mid);
        arc(3, COLORS.orange, pulse, s.radius);
        arc(3, COLORS.orange, pulse, s.inner);
        g.lineStyle(4, 0xffffff, pulse).beginPath().arc(s.from.x, s.from.y, mid, a0 - half, a0 + half).strokePath();
      }
      return;
    }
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
