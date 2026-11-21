// Đợt 1A "cảm giác chiến đấu" (FEATURES-VIRAL §3e) — logic thuần của lớp hình: khựng hình, trần hạt, chuỗi đòn, né hoàn hảo.
// Không import Phaser (test được trong node). Không đổi mô phỏng: chỉ ĐỌC vị trí/sự kiện sim, quyết định hiệu ứng hiển thị.
import type { JuiceConfig } from '@/content';
import { inShape } from '@/sim/shapes';
import type { Vec } from '@/sim/grid';
import type { TelegraphShape } from '@/sim/types';

/** Khựng hình khi trúng: trả số ms cần khựng (0 = bỏ qua vì vừa khựng hoặc đang giảm chuyển động). */
export class HitStop {
  private lastAt = -Infinity;
  constructor(
    private ms: number,
    private gapMs: number,
  ) {}
  trigger(now: number, reduceMotion: boolean): number {
    if (reduceMotion || this.ms <= 0 || now - this.lastAt < this.gapMs) return 0;
    this.lastAt = now;
    return this.ms;
  }
}

/** Trần hạt mỗi khung hình: `take(n)` trả số hạt còn được phép phát trong khung này. */
export class ParticleBudget {
  private used = 0;
  constructor(readonly cap: number) {}
  beginFrame() {
    this.used = 0;
  }
  take(n: number): number {
    const k = Math.max(0, Math.min(Math.floor(n), this.cap - this.used));
    this.used += k;
    return k;
  }
  get left() {
    return this.cap - this.used;
  }
}

/** Trần hạt theo máy: điện thoại (khung canvas thấp < 500 CSS px hoặc cảm ứng) dùng trần thấp. */
export function particleCapFor(j: JuiceConfig, phone: boolean): number {
  return phone ? j.particleCap.phone : j.particleCap.desktop;
}

/** Cường độ rung camera Phaser theo loại (0 khi giảm chuyển động). */
export function shakeFor(j: JuiceConfig, kind: 'hit' | 'kill' | 'bossSlam', reduceMotion: boolean): { ms: number; intensity: number } | null {
  if (reduceMotion) return null;
  const intensity = j.shake[kind] * j.shakeScale;
  return intensity > 0 ? { ms: j.shakeMs[kind], intensity } : null;
}

/**
 * Chuỗi đòn (A2): mỗi đòn trúng cách đòn trước ≤ windowMs thì nối chuỗi, quá thì bắt đầu lại.
 * Vòng chuỗi hiện khi chuỗi ≥ minHits.
 */
export class ComboTracker {
  private n = 0;
  private lastAt = -Infinity;
  constructor(
    private windowMs: number,
    readonly minHits: number,
  ) {}
  hit(now: number): number {
    this.n = now - this.lastAt <= this.windowMs ? this.n + 1 : 1;
    this.lastAt = now;
    return this.n;
  }
  count(now: number): number {
    return now - this.lastAt <= this.windowMs ? this.n : 0;
  }
  /** Phần thời gian còn lại của chuỗi (1 = vừa trúng, 0 = hết). */
  left(now: number): number {
    return this.count(now) ? Math.max(0, 1 - (now - this.lastAt) / this.windowMs) : 0;
  }
  /** Đang hiện vòng chuỗi. */
  shown(now: number): boolean {
    return this.count(now) >= this.minHits;
  }
  reset() {
    this.n = 0;
    this.lastAt = -Infinity;
  }
}

/** Cao độ tiếng chuỗi: mỗi đòn từ đòn thứ minHits lên nửa cung (×2^(1/12)·2), trần maxSteps bậc. */
export function comboPitch(count: number, minHits: number, maxSteps: number): number {
  const step = Math.max(0, Math.min(maxSteps, count - minHits));
  return Math.pow(2, (step * 2) / 12);
}

interface PendingTele {
  shape: TelegraphShape;
  landAt: number;
  insideAt: number;
  outsideAtLand: boolean | null;
}

/**
 * Né hoàn hảo (A3), tính hoàn toàn ở lớp hình từ sự kiện `telegraph` + vị trí anh hùng mỗi bước sim:
 * anh hùng đã ĐỨNG TRONG vùng cam trong `windowMs` cuối trước khi đòn rơi, lúc đòn rơi đã ra ngoài,
 * và không bị trúng đòn quanh lúc đó (tới `settleMs` sau) → thưởng (chỉ hình/âm). Nghỉ `cooldownMs` giữa hai lần.
 */
export class PerfectDodge {
  private pending: PendingTele[] = [];
  private lastHurtAt = -Infinity;
  private lastAwardAt = -Infinity;
  constructor(private cfg: JuiceConfig['perfectDodge']) {}

  telegraph(shape: TelegraphShape, now: number, durationMs: number) {
    if (this.pending.length >= 16) this.pending.shift();
    this.pending.push({ shape, landAt: now + durationMs, insideAt: -Infinity, outsideAtLand: null });
  }

  hurt(now: number) {
    this.lastHurtAt = now;
  }

  /** Gọi sau mỗi bước sim (sau khi đã báo `hurt` của bước đó). Trả true khi vừa né hoàn hảo. */
  step(now: number, hero: Vec, heroRadius = 0): boolean {
    let award = false;
    const { windowMs, settleMs, cooldownMs } = this.cfg;
    this.pending = this.pending.filter((t) => {
      if (now < t.landAt) {
        if (inShape(t.shape, hero, heroRadius)) t.insideAt = now;
        return true;
      }
      if (t.outsideAtLand === null) t.outsideAtLand = !inShape(t.shape, hero, heroRadius);
      if (now < t.landAt + settleMs) return true;
      const close = t.landAt - t.insideAt <= windowMs;
      const clean = this.lastHurtAt < t.landAt - windowMs;
      if (close && clean && t.outsideAtLand && now - this.lastAwardAt >= cooldownMs) {
        this.lastAwardAt = now;
        award = true;
      }
      return false;
    });
    return award;
  }

  /** Quái bị hạ giữa lúc báo trước: đòn không rơi → bỏ (không thưởng "né" một đòn không có). */
  cancelNear(x: number, y: number, r = 200) {
    this.pending = this.pending.filter((t) => Math.hypot(t.shape.from.x - x, t.shape.from.y - y) >= r);
  }

  clear() {
    this.pending = [];
  }
}

/**
 * Nhịp thời gian của lớp hình (không phải sim): khựng (0×) và chậm (slow-mo) cho hoạt ảnh/tween.
 * `scale(now)` = 0 khi đang khựng, `slowScale` khi đang chậm, 1 khi bình thường. Thời gian thực (ms).
 */
export class TimeFx {
  private holdUntil = 0;
  private slowUntil = 0;
  private slowK = 1;
  hold(now: number, ms: number) {
    if (ms > 0) this.holdUntil = Math.max(this.holdUntil, now + ms);
  }
  slow(now: number, ms: number, scale: number, reduceMotion: boolean) {
    if (reduceMotion || ms <= 0) return;
    this.slowK = now < this.slowUntil ? Math.min(this.slowK, scale) : scale;
    this.slowUntil = Math.max(this.slowUntil, now + ms);
  }
  scale(now: number): number {
    if (now < this.holdUntil) return 0;
    if (now < this.slowUntil) return this.slowK;
    this.slowK = 1;
    return 1;
  }
}
