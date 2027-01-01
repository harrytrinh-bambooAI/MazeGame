// «Giữ Cổng» (US-102, mẫu GIU-CONG-HUD-102 mục 5): phần thuần của HUD trong ván. Chỉ đọc ảnh chụp cơ chế `hold`.
import type { Content } from '@/content';
import { holdWave } from '@/sim/holdMap';
import { gateStage } from '@/domain/holdGate';
import type { HoldInstance } from '@/sim/mechanisms/hold';

type Snap = Pick<HoldInstance, 'ph' | 'wave' | 'round' | 'hp' | 'size'>;

export interface NextFoe {
  enemy: string;
  boss?: true;
}
const ROLE_ORDER = ['melee', 'ranged', 'shield'];

/** Loại quái của đợt sắp tới (chuẩn bị: đợt này; đang đánh: đợt kế), không kèm số. */
export function nextFoes(content: Content, regionId: string, s: Snap): NextFoe[] {
  if (s.ph !== 'prep' && s.ph !== 'wave') return [];
  const at = s.ph === 'prep' ? s.wave : s.wave + 1;
  if (!content.hold.waves[String(s.size)]?.[at]) return [{ enemy: content.hold.enemyByRegion[regionId]![0]!, boss: true }];
  const rank = (id: string) => ROLE_ORDER.indexOf(content.enemies.get(id)?.role ?? '');
  return [...new Set(holdWave(content, regionId, s.size, at).flat())].sort((a, b) => rank(a) - rank(b)).map((enemy) => ({ enemy }));
}

export type Plate = 'wave' | 'boss' | 'weak';
const PLATE_MS: Record<Plate, number> = { wave: 1500, boss: 1500, weak: 3000 };
const RANK: Record<Plate, number> = { wave: 0, boss: 1, weak: 2 };

/** Một chỗ, mỗi lúc một đĩa: 🏰❗ thắng 👑, 👑 thắng 🌊. */
export class PlateQueue {
  private seen: { ph: Snap['ph']; round: number; worst: number } | null = null;
  private kind: Plate | null = null;
  private until = 0;

  update(s: Snap, now: number): Plate | null {
    const level = ['whole', 'cracked', 'breaking'].indexOf(gateStage(s.hp));
    const was = this.seen;
    if (!was || was.round !== s.round) {
      this.kind = null; // lần đầu thấy hoặc 🔁: không phát dồn
      this.seen = { ph: s.ph, round: s.round, worst: level };
      return null;
    }
    if (this.kind && now >= this.until) this.kind = null;
    const show = (k: Plate) => {
      if (!this.kind || RANK[k] >= RANK[this.kind]) (this.kind = k), (this.until = now + PLATE_MS[k]);
    };
    if (was.ph !== s.ph && s.ph === 'wave') show('wave');
    if (was.ph !== s.ph && s.ph === 'boss') show('boss');
    if (level > was.worst && s.hp > 0) show('weak');
    this.seen = { ph: s.ph, round: s.round, worst: Math.max(was.worst, level) };
    if (s.ph === 'won' || s.ph === 'lost') this.kind = null;
    return this.kind;
  }
}
