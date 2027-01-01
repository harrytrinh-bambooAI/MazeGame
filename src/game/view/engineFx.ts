// Lớp vẽ cỗ máy 0.9.1 (US-091-13): trần 60 hạt mỗi khung (phần vượt gộp thành vòng to), gộp số sát thương "×N" mỗi 250 ms theo quái,
// kích cỡ / độ sáng / số hạt không giảm khi lên tầng. TOÀN BỘ ở lớp vẽ: sim không biết trần hạt, kết quả sim không đổi (AC-091-13-3).
import type { ClassId, Content } from '@/content';
import skillFxJson from '@/content/data/skillFx.json';
import { talentLaneOf, talentLaneTier, talentLive, talentOwned, talentTreeOf } from '@/domain/character/talents';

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

/** Kiểu vẽ cỗ máy: màu + tầng; `icon` / `fxPrefix` = của hệ (AC-092-17-3), vắng thì chỉ có hạt màu. */
export type EngineStyle = { color: number; tier: number; icon?: string; fxPrefix?: string; element?: string; lane?: { color2: string; shape: 'in' | 'out' } };

/** Mã clip họ hình của hệ theo tầng: T0..T4 → `<fxPrefix>10..50`. T4 hệ Kim có clip nổ riêng: `kit_guardian_kim_50` là khiên vàng lặp mãi, chỉ hợp ôm quanh bé (AC-092-17-8). */
export const engineClipOf = (st: Pick<EngineStyle, 'fxPrefix' | 'tier'>) => {
  const clip = st.fxPrefix ? `${st.fxPrefix}${(st.tier + 1) * 10}` : '';
  // K-251231-787: Sét T0 thu nhỏ từ viên đạn gần như không thấy → tia sét đứng riêng.
  return clip === 'kit_guardian_kim_50' || clip === 'kit_mage_set_10' ? `${clip}_engine` : clip;
};

/** Bán kính clip (px thế giới): T0..T3 = 20..44, T4 nhảy hẳn lên 72 để nhìn ra bằng cỡ. */
export const engineClipRadius = (tier: number) => (tier >= 4 ? 72 : 20 + 8 * tier);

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
