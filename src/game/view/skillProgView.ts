// Vẽ hiệu ứng chiêu mạnh dần (FX-PROGRESSION-094): vòng hào quang chia đoạn, lớp sáng ADD, lõi trắng nóng, mảnh vỡ, đuôi mờ.
// Kế hoạch số lấy từ skillProg.ts (dữ liệu skillFx.json). Không đụng bán kính trúng đòn: chỉ thêm lớp vẽ chồng lên clip gốc.
import Phaser from 'phaser';
import type { SkillFxConfig } from '@/content/skillFxSchemas';
import { DEPTH } from '../config';
import { planProg, type ProgPlan } from './skillProg';

const SEGMENTS = 12;
/** K-251231-870: chiêu Sát Thủ có hình riêng (hình trắng, dễ bị lớp ADD đè mất) → lớp theo mốc nằm dưới hình, mờ còn nửa, bớt nửa hạt. */
const under = (id: string) => id.startsWith('kit_assassin_');
/** K-260101-150 (D-1): Độc mốc 30 và 50 có đĩa và lõi to đè lên bé (30: Dom ký v1.01) → làm trong hơn để còn thấy bé và đòn báo trước của quái; vòng và bán kính giữ nguyên. */
const faint = (id: string) => (/^kit_alchemist_doc_[35]0/.test(id) ? 0.35 : 1);

export class SkillProgView {
  cfg: SkillFxConfig | null = null;
  private at = new Map<string, number>();
  private halos = new Map<number, Phaser.GameObjects.Sprite>();
  /** QA: số lần vẽ đủ lớp và id gần nhất. */
  drawn = 0;
  last = '';

  constructor(
    private scene: Phaser.Scene,
    private burst: (x: number, y: number, color: number, n: number) => void,
    private reduceMotion: () => boolean,
  ) {}

  /** Có kế hoạch cho id chiêu này không (bên gọi bỏ hạt cũ để tổng hạt = bảng đích). */
  has(id: string): boolean {
    return !!this.cfg && !!planProg(this.cfg, id, false);
  }

  /**
   * Vẽ đủ lớp quanh (x, y). `clone` = sprite clip vừa dựng (lớp sáng = chính clip đó chồng ADD, đuôi mờ giữ khung cuối);
   * không có clip (khiên, tường, nổ không clip) → lớp sáng là đĩa ADD. Cùng id trong một cửa sổ thời gian chỉ vẽ vòng / lõi / hạt một lần
   * (mưa nhiều điểm rơi: vòng bao một lần, mỗi điểm rơi vẫn có lớp sáng riêng).
   */
  layers(id: string, x: number, y: number, o: { clone?: Phaser.GameObjects.Sprite; key?: string; hold?: boolean } = {}): boolean {
    if (!this.cfg) return false;
    const reduce = this.reduceMotion();
    const plan = planProg(this.cfg, id, reduce);
    if (!plan) return false;
    const low = under(id);
    // Hình vùng giữ nằm sát sàn (floorObjects + 2) → lớp dưới phải theo độ sâu của chính hình đó.
    const base = low ? (o.clone?.depth ?? DEPTH.fx) - 0.5 : DEPTH.fx;
    const dim = low ? 0.4 : 1;
    const now = this.scene.time.now;
    const full = now - (this.at.get(id) ?? -1e9) > Math.max(250, plan.lifeMs);
    if (o.clone && o.key) this.glowClone(o.clone, o.key, plan, !!o.hold, low ? base : o.clone.depth + 0.5, dim);
    else if (full) this.glowDisc(x, y, plan, base, dim * faint(id));
    if (!full) return true;
    this.at.set(id, now);
    this.drawn++;
    this.last = id;
    if (plan.ringD > 0) this.ring(x, y, plan, base, dim);
    if (plan.coreR >= 2) this.core(x, y, plan, low ? base : DEPTH.fx + 1, dim * faint(id));
    for (const b of plan.burst) this.burst(x, y + 24, b.color, low ? Math.ceil(b.n / 2) : b.n); // burst phát ở y − 24: bù để tâm hạt trùng tâm vòng
    return true;
  }

  private fade(t: Phaser.GameObjects.GameObject, plan: ProgPlan) {
    if (this.reduceMotion()) {
      this.scene.time.delayedCall(plan.lifeMs, () => t.destroy());
      return;
    }
    this.scene.tweens.add({ targets: t, alpha: 0, delay: Math.max(0, plan.lifeMs - 260), duration: 260, onComplete: () => t.destroy() });
  }

  private ring(x: number, y: number, plan: ProgPlan, depth: number, dim: number) {
    const g = this.scene.add.graphics().setDepth(depth).setPosition(x, y);
    const R = plan.ringD / 2;
    const gap = Math.PI / 24;
    const step = (Math.PI * 2) / SEGMENTS;
    g.lineStyle(4, plan.ringColor, 0.95 * dim);
    for (let i = 0; i < SEGMENTS; i++) g.beginPath().arc(0, 0, R, i * step + gap, (i + 1) * step - gap).strokePath();
    if (plan.ringInner !== null) {
      g.lineStyle(2, plan.ringInner, 0.8);
      g.strokeCircle(0, 0, R * 0.86);
    }
    if (!this.reduceMotion()) {
      g.setScale(0.7);
      this.scene.tweens.add({ targets: g, scale: 1, duration: 160, ease: 'Quad.out' });
    }
    this.fade(g, plan);
  }

  private core(x: number, y: number, plan: ProgPlan, depth: number, dim: number) {
    const g = this.scene.add.graphics().setDepth(depth).setPosition(x, y).setBlendMode(Phaser.BlendModes.ADD);
    g.fillStyle(plan.coreColor, 0.55 * dim).fillCircle(0, 0, plan.coreR);
    // Lõi là tia lóe nóng: tắt nhanh hơn vòng (giảm chuyển động: đứng yên cùng vòng).
    if (this.reduceMotion()) this.fade(g, plan);
    else this.scene.tweens.add({ targets: g, alpha: 0, duration: Math.max(160, plan.lifeMs * 0.6), ease: 'Quad.out', onComplete: () => g.destroy() });
  }

  private glowDisc(x: number, y: number, plan: ProgPlan, depth: number, dim: number) {
    const g = this.scene.add.graphics().setDepth(depth).setPosition(x, y).setBlendMode(Phaser.BlendModes.ADD);
    g.fillStyle(plan.ringColor, plan.glow * 0.6 * dim).fillCircle(0, 0, Math.max(20, (plan.ringD || 96) * 0.3));
    this.fade(g, plan);
  }

  private glowClone(s: Phaser.GameObjects.Sprite, key: string, plan: ProgPlan, hold: boolean, depth: number, dim: number) {
    const g = this.scene.add
      .sprite(s.x, s.y, s.texture.key)
      .setScale(s.scaleX, s.scaleY)
      .setRotation(s.rotation)
      .setFlipY(s.flipY)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(plan.glow * dim)
      .setDepth(depth);
    g.play(key);
    if (hold) {
      s.once(Phaser.GameObjects.Events.DESTROY, () => g.destroy());
      return;
    }
    // Clip hết → đuôi mờ: giữ khung cuối của lớp sáng rồi tắt dần (giảm chuyển động: tắt ngay, plan.tailMs = 0).
    g.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
      if (plan.tailMs <= 0) return g.destroy();
      this.scene.tweens.add({ targets: g, alpha: 0, duration: plan.tailMs, onComplete: () => g.destroy() });
    });
  }

  /** Đạn chiêu đang bay: lớp sáng ADD chồng đúng clip đạn, theo đạn (vòng / lõi / hạt vẽ lúc trúng). */
  followShot(id: number, shot: Phaser.GameObjects.Sprite, key: string, fxId: string) {
    const low = under(fxId);
    const plan = this.cfg && planProg(this.cfg, fxId, this.reduceMotion());
    if (!plan) return;
    let h = this.halos.get(id);
    if (!h) {
      h = this.scene.add.sprite(shot.x, shot.y, shot.texture.key).setScale(shot.scaleX, shot.scaleY).setBlendMode(Phaser.BlendModes.ADD).setAlpha(plan.glow * (low ? 0.4 : 1));
      h.play(key);
      this.halos.set(id, h);
    }
    h.setPosition(shot.x, shot.y).setRotation(shot.rotation).setFlipY(shot.flipY).setDepth(shot.depth + (low ? -0.5 : 0.5));
  }

  dropShots(alive: ReadonlySet<number>) {
    for (const [id, h] of this.halos)
      if (!alive.has(id)) {
        h.destroy();
        this.halos.delete(id);
      }
  }
}
