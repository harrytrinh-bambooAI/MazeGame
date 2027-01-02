// «Giữ Cổng» (US-102, mẫu GIU-CONG-HUD-102 mục 5): phần thuần của HUD trong ván. Chỉ đọc ảnh chụp cơ chế `hold`.
import type { Content } from '@/content';
import type { HoldMode } from '@/domain/race';
import { holdDoor, holdNumbers, holdRushers, holdWave } from '@/sim/holdMap';
import { gateStage, type HoldLine } from '@/domain/holdGate';
import type { HoldInstance } from '@/sim/mechanisms/hold';

type Snap = Pick<HoldInstance, 'ph' | 'wave' | 'round' | 'hp' | 'size'>;

export interface NextFoe {
  enemy: string;
  boss?: true;
  /** Quái phá cổng: icon riêng kèm hình cổng (AC-102-4-19). */
  rush?: true;
}
const ROLE_ORDER = ['melee', 'ranged', 'shield'];

/** Loại quái của đợt sắp tới (chuẩn bị: đợt này; đang đánh: đợt kế), không kèm số. */
export function nextFoes(content: Content, regionId: string, s: Snap, mode: HoldMode = 'gate'): NextFoe[] {
  if (s.ph !== 'prep' && s.ph !== 'wave') return [];
  const at = s.ph === 'prep' ? s.wave : s.wave + 1;
  const numbers = holdNumbers(content, mode);
  const counts = numbers.waves[String(s.size)]?.[at];
  if (!counts) return [{ enemy: numbers.enemyByRegion[regionId]![0]!, boss: true }];
  const rank = (id: string) => ROLE_ORDER.indexOf(content.enemies.get(id)?.role ?? '');
  const melee = numbers.enemyByRegion[regionId]![0]!;
  const rush = Math.min(holdRushers(content, s.size, at, mode), counts[0]!);
  return [...new Set(holdWave(content, regionId, s.size, at, mode).flat())]
    .sort((a, b) => rank(a) - rank(b))
    .flatMap((enemy): NextFoe[] => {
      if (enemy !== melee || !rush) return [{ enemy }];
      return rush < counts[0]! ? [{ enemy }, { enemy, rush: true }] : [{ enemy, rush: true }];
    });
}

export interface NextSide {
  /** Cửa A nằm bên trái map, cửa B bên phải. */
  side: 'L' | 'R';
  enemy: string;
  boss?: true;
}

/** «Giữ Đèn» (PD-1051): phía của nhóm quái sẽ ra kế tiếp; null = không còn nhóm nào (ẩn mũi). */
export function nextSide(content: Content, regionId: string, s: Snap & Pick<HoldInstance, 'sent'>): NextSide | null {
  if (s.ph !== 'prep' && s.ph !== 'wave') return null;
  const numbers = holdNumbers(content, 'lamp');
  const boss = !numbers.waves[String(s.size)]?.[s.wave];
  const group = s.ph === 'prep' ? 0 : s.sent;
  const enemy = boss ? (s.ph === 'prep' ? numbers.enemyByRegion[regionId]![0] : undefined) : holdWave(content, regionId, s.size, s.wave, 'lamp')[group]?.[0];
  if (!enemy) return null;
  const side = holdDoor(numbers, s.size, s.wave, group, 2) === 0 ? 'L' : 'R';
  return boss ? { side, enemy, boss: true } : { side, enemy };
}

const LEVELS = ['whole', 'cracked', 'breaking'];

/** Câu đọc theo mốc trong ván (V2..V5); mỗi mốc một lần. Thắng / thua (V6, V7) do bảng kết quả đọc. */
export class HoldVoice {
  private seen: { ph: Snap['ph']; round: number; worst: number } | null = null;

  update(s: Snap): HoldLine | null {
    const level = LEVELS.indexOf(gateStage(s.hp));
    const was = this.seen;
    this.seen = { ph: s.ph, round: s.round, worst: Math.max(was?.round === s.round ? was.worst : 0, level) };
    // Lần đầu thấy hoặc 🔁: chỉ dặn lúc chuẩn bị đợt 1, vào giữa ván không đọc bù.
    if (!was || was.round !== s.round) return s.ph === 'prep' && s.wave === 0 ? 'V2' : null;
    if (s.ph === 'won' || s.ph === 'lost') return null;
    if (level > was.worst && s.hp > 0) return 'V5';
    if (was.ph === s.ph) return null;
    return s.ph === 'wave' ? 'V3' : s.ph === 'boss' ? 'V4' : null;
  }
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
    const level = LEVELS.indexOf(gateStage(s.hp));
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
