// Vẽ cỗ máy lên cảnh (US-091-13, 15): đòn cỗ máy của mình (enemyHit eng) gộp số "×N"/250 ms; sự kiện `eng` của bạn (chơi chung) vẽ lại theo n/p.
// Mọi hạt đi qua trần 60 / khung (engineFx.ts); phần vượt thành MỘT vòng to hơn. Giảm chuyển động: giữ kích cỡ, không nhấp nháy.
import Phaser from 'phaser';
import type { ClassId, Content } from '@/content';
import { talentLaneOf, talentLaneTier, talentLive, talentOwned, talentTreeOf } from '@/domain/character/talents';
import { TILE } from '@/sim/grid';
import { COLORS, DEPTH } from '../config';
import { DamageMerger, EngineParticleBudget, mergedLabel, remoteFx, tierFx } from './engineFx';
import type { FxView } from './FxView';
import { planTier } from './skillProg';

/** Kiểu vẽ cỗ máy: màu + tầng; `icon` / `fxPrefix` = của hệ (AC-092-17-3), vắng thì chỉ có hạt màu. */
export type EngineStyle = { color: number; tier: number; icon?: string; fxPrefix?: string; element?: string; lane?: { color2: string; shape: 'in' | 'out' } };

/** Mã clip họ hình của hệ theo tầng: T0..T4 → `<fxPrefix>10..50`. */
export const engineClipOf = (st: EngineStyle) => (st.fxPrefix ? `${st.fxPrefix}${(st.tier + 1) * 10}` : '');

/** Màu hệ + tầng cao nhất đã có của Lối (cờ tắt / không có Lối → null). `flags` vắng (bạn khác) → tầng 0. */
export function engineStyleOf(content: Content, classId: ClassId, flags?: Readonly<Record<string, true>>): EngineStyle | null {
  if (!talentLive(content)) return null;
  const tree = talentTreeOf(content, classId);
  const laneId = flags ? talentLaneOf(content, classId, flags) : tree?.branches[0]?.laneId;
  const lane = content.engines.lanes.find((l) => l.id === laneId);
  const branch = tree?.branches.find((b) => b.laneId === laneId);
  if (!lane || !branch) return null;
  const el = content.engines.elementStyles[lane.element];
  const hex = el?.colors[0] ?? '#ffffff';
  const owned = flags ? talentOwned(content, classId, flags) : new Set<string>();
  const tier = (flags && lane && talentLaneTier(content, classId, lane.id, flags)) ?? Math.max(0, ...branch.nodes.filter((n) => owned.has(n.id)).map((n) => n.tier));
  // Màu phụ + icon + hình dạng theo Lối (FX-PROGRESSION-094 §4.2): 2 Lối cùng hệ không còn giống nhau; vắng thì như hệ.
  return { color: parseInt(hex.slice(1), 16), tier, icon: lane.fx?.icon ?? el?.icons[0], fxPrefix: el?.fxPrefix, element: lane.element, lane: lane.fx && { color2: lane.fx.color2, shape: lane.fx.shape } };
}

export class EngineFxView {
  private readonly budget = new EngineParticleBudget();
  private readonly merger = new DamageMerger();
  private ring: { x: number; y: number; scale: number; color: number } | null = null;
  /** Icon của hệ đứng trước số gộp (AC-092-17-3). */
  private icon = '';
  /** QA: số hạt vẽ khung trước / số hạt gộp vào vòng. */
  lastDrawn = 0;
  lastOverflow = 0;
  constructor(
    private scene: Phaser.Scene,
    private fx: FxView,
    private reduceMotion: () => boolean,
  ) {}

  /** Đòn cỗ máy của chính mình (enemyHit eng:true). */
  hit(ev: { uid: number; damage: number; x: number; y: number }, style: EngineStyle, now: number) {
    const cfg = this.fx.prog.cfg;
    // Icon Lối đứng trước số từ T1 (T0 chỉ hạt).
    this.icon = !cfg || planTier(cfg, style.tier, style.element ?? '', style.lane).icon ? style.icon ?? '' : '';
    this.merger.add(ev.uid, ev.damage, ev.x, ev.y, now);
    this.spawn(ev.x, ev.y, style);
  }

  /** Sự kiện chơi chung {n, p}: không có sát thương từng đòn → hiện "×n" tại toạ độ đầu. */
  remote(ev: { n: number; p: number[] }, style: EngineStyle) {
    const { wants, label } = remoteFx(ev.n, Math.floor(ev.p.length / 2), style.tier);
    wants.forEach((w, i) => this.spawn(ev.p[i * 2]! * TILE + TILE / 2, ev.p[i * 2 + 1]! * TILE + TILE / 2, style, w));
    if (ev.p.length >= 2) this.fx.number(ev.p[0]! * TILE + TILE / 2, ev.p[1]! * TILE + TILE / 2, `${style.icon ?? ''}${label}`, '#' + style.color.toString(16).padStart(6, '0'));
  }

  private spawn(x: number, y: number, style: EngineStyle, want = tierFx(style.tier).particles) {
    const n = this.budget.take(want);
    if (n > 0) {
      const cfg = this.fx.prog.cfg;
      const plan = cfg ? planTier(cfg, style.tier, style.element ?? '', style.lane) : null;
      // T2+: nửa hạt tô màu phụ của Lối (màu chính vẫn theo hệ để nhận ra hệ).
      const second = plan?.color2 != null ? Math.floor(n / 2) : 0;
      this.fx.burst(x, y, style.color, n - second, tierFx(style.tier));
      if (second > 0) this.fx.burst(x, y, plan!.color2!, second, tierFx(style.tier));
      if (plan && (plan.rings > 0 || plan.core)) this.tierMarks(x, y, plan);
      const clip = engineClipOf(style); // họ hình của hệ, cỡ theo tầng (thiếu clip → chỉ còn hạt)
      if (clip) this.fx.skillClip(clip, x, y - 24, { radius: 20 + 8 * style.tier, noProg: true });
    }
    if (this.budget.overflow > 0) this.ring = { x, y, scale: 1 + Math.min(2, this.budget.overflow / this.budget.cap), color: style.color };
    this.lastDrawn += n;
    this.lastOverflow = this.budget.overflow;
  }

  private marksAt = 0;
  /** Chi tiết theo tầng: T2 vòng mảnh 1 nét, T3 + lõi trắng, T4 vòng chia đoạn 2 nét. Co vào ('in') hoặc bắn ra ('out') theo Lối; tối đa 1 lần / 120 ms. */
  private tierMarks(x: number, y: number, plan: ReturnType<typeof planTier>) {
    const now = this.scene.time.now;
    if (now - this.marksAt < 120) return;
    this.marksAt = now;
    const reduce = this.reduceMotion();
    const g = this.scene.add.graphics().setDepth(DEPTH.fx).setPosition(x, y - 24);
    const R = 18 * plan.size;
    if (plan.rings === 1 && plan.ring1Color !== null) g.lineStyle(2, plan.ring1Color, 0.9).strokeCircle(0, 0, R);
    if (plan.rings === 2 && plan.ring2Color !== null) {
      for (const [r, w] of [[R, 4], [R * 0.78, 2]] as const) {
        g.lineStyle(w, plan.ring2Color, 0.95);
        for (let i = 0; i < 8; i++) g.beginPath().arc(0, 0, r, (i * Math.PI) / 4 + 0.12, ((i + 1) * Math.PI) / 4 - 0.12).strokePath();
      }
    }
    if (plan.core) g.fillStyle(0xffffff, 0.95).fillCircle(0, 0, R * 0.3);
    g.setScale(reduce ? 1 : plan.shape === 'in' ? 1.6 : 0.7);
    this.scene.tweens.add({ targets: g, scale: reduce ? 1 : plan.shape === 'in' ? 0.7 : 1.6, alpha: 0, duration: 320, onComplete: () => g.destroy() });
  }

  /** Đầu mỗi khung: đặt lại trần, xả số đã gộp (mỗi quái một số), vẽ vòng gộp nếu có phần vượt. */
  update(now: number) {
    for (const m of this.merger.flush(now)) this.fx.number(m.x, m.y, `${this.icon}${mergedLabel(m)}`, '#FFFFFF', false, 1);
    const r = this.ring;
    if (r) {
      this.ring = null;
      const g = this.scene.add.graphics().setDepth(DEPTH.fx).setPosition(r.x, r.y - 24);
      const base = 40 * r.scale;
      g.lineStyle(4, r.color, 0.9).strokeCircle(0, 0, base);
      g.lineStyle(2, COLORS.white, 0.8).strokeCircle(0, 0, base * 0.8);
      this.scene.tweens.add({ targets: g, alpha: 0, scale: this.reduceMotion() ? 1 : 1.4, duration: 320, onComplete: () => g.destroy() });
    }
    this.budget.beginFrame();
    this.lastDrawn = 0;
  }
}
