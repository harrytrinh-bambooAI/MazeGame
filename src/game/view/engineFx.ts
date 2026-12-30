// Lớp vẽ cỗ máy 0.9.1 (US-091-13): trần 60 hạt mỗi khung (phần vượt gộp thành vòng to), gộp số sát thương "×N" mỗi 250 ms theo quái,
// kích cỡ / độ sáng / số hạt không giảm khi lên tầng. TOÀN BỘ ở lớp vẽ: sim không biết trần hạt, kết quả sim không đổi (AC-091-13-3).
import skillFxJson from '@/content/data/skillFx.json';

export const ENGINE_PARTICLE_CAP = 60;
export const MERGE_MS = 250;

/** Chia hạt cho các yêu cầu trong MỘT khung: tổng hạt vẽ ≤ cap; phần vượt không bỏ mà gộp thành một vòng to hơn (`ringScale` ≥ 1). */
export function planParticles(wants: readonly number[], cap = ENGINE_PARTICLE_CAP): { draw: number[]; overflow: number; ringScale: number } {
  let left = cap;
  let overflow = 0;
  const draw = wants.map((w) => {
    const want = Math.max(0, Math.floor(w));
    const k = Math.min(want, left);
    left -= k;
    overflow += want - k;
    return k;
  });
  return { draw, overflow, ringScale: overflow > 0 ? 1 + Math.min(2, overflow / cap) : 1 };
}

/** Trần hạt theo khung: `take` trả số hạt được vẽ, `overflow` = phần phải gộp vào vòng. */
export class EngineParticleBudget {
  private used = 0;
  overflow = 0;
  constructor(readonly cap = ENGINE_PARTICLE_CAP) {}
  beginFrame() {
    this.used = 0;
    this.overflow = 0;
  }
  take(n: number): number {
    const want = Math.max(0, Math.floor(n));
    const k = Math.min(want, this.cap - this.used);
    this.used += k;
    this.overflow += want - k;
    return k;
  }
}

/** Tham số vẽ theo tầng T0 → T4 (FX-PROGRESSION-094 §4.1, số ở skillFx.json `tiers`): size 0,8 → 1,85 · glow (alpha hạt) 0,5 → 1,0 · hạt 3 → 22; tầng sau luôn lớn hơn tầng trước. */
export function tierFx(tier: number, tiers: readonly { size: number; glow: number; particles: number }[] = skillFxJson.tiers): { size: number; glow: number; particles: number } {
  const t = tiers[Math.max(0, Math.min(4, Math.floor(tier)))]!;
  return { size: t.size, glow: t.glow, particles: t.particles };
}

export interface MergedNumber {
  uid: number;
  sum: number;
  n: number;
  x: number;
  y: number;
}
export const mergedLabel = (m: Pick<MergedNumber, 'sum' | 'n'>) => (m.n > 1 ? `${m.sum} ×${m.n}` : String(m.sum));

/** Gộp số sát thương cỗ máy theo quái trong cửa sổ 250 ms (quái khác nhau không gộp chung). */
export class DamageMerger {
  private open = new Map<number, MergedNumber & { at: number }>();
  constructor(readonly windowMs = MERGE_MS) {}
  add(uid: number, dmg: number, x: number, y: number, now: number) {
    const g = this.open.get(uid);
    if (g) {
      g.sum += dmg;
      g.n++;
      g.x = x;
      g.y = y;
    } else this.open.set(uid, { uid, sum: dmg, n: 1, x, y, at: now });
  }
  /** Các số đã đủ cửa sổ (hoặc tất cả khi `all`) — mỗi quái đúng một số. */
  flush(now: number, all = false): MergedNumber[] {
    const out: MergedNumber[] = [];
    for (const [uid, g] of this.open) {
      if (!all && now - g.at < this.windowMs) continue;
      this.open.delete(uid);
      out.push({ uid: g.uid, sum: g.sum, n: g.n, x: g.x, y: g.y });
    }
    return out;
  }
}

/** Máy khách chơi chung: sự kiện `eng` {n đòn, p ≤ 8 toạ độ ô} → yêu cầu hạt mỗi toạ độ (chia đều theo n, tối thiểu 1) + nhãn "×n" (khách không có sát thương từng đòn). */
export function remoteFx(n: number, coords: number, tier = 0): { wants: number[]; label: string } {
  const cells = Math.max(1, coords);
  const per = Math.max(1, Math.round((tierFx(tier).particles * Math.min(n, 8)) / 8 / cells) || 1);
  return { wants: Array.from({ length: coords }, () => per), label: `×${n}` };
}
