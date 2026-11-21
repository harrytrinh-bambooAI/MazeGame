// Pin kỹ năng (Đợt 1A · A4): vật nhặt trong mê cung cho bé DÙNG THỬ phím L/Space chưa mở trong một lúc.
// Mốc mở thật (20/40/50 + nghi thức) giữ nguyên. Toàn bộ ở lớp game: vị trí chọn bằng Rng RIÊNG (hạt giống = lượt chơi),
// không thêm spawn vào sim, không dùng world.rng → mô phỏng/golden n=1 không đổi. Chỉ bật khi chơi một mình.
import type { ClassId, Content, JuiceConfig, SkillDef } from '@/content';
import { Rng } from '@/core/rng';
import { skillsFor, type SkillKey } from '@/domain/character/skills';
import { Tile, type Grid } from '@/sim/grid';
import type { LevelDef } from '@/sim/level';

export interface TrialPick {
  key: SkillKey;
  skill: SkillDef;
}

/** Kỹ năng thử: phím L nếu chưa mở, không thì Space nếu chưa mở; đã mở cả hai → null. Lấy bản gốc (không biến thể). */
export function trialSkillFor(content: Content, classId: ClassId, level: number, flags?: Readonly<Record<string, true>>): TrialPick | null {
  const have = skillsFor(content, classId, level, flags);
  for (const key of ['L', 'SPACE'] as const) {
    if (have[key]) continue;
    for (const s of content.skills.values()) if (s.classId === classId && s.key === key && !s.variantOf) return { key, skill: s };
  }
  return null;
}

/** Có đặt Pin ở màn này không (không phải làng, không chơi chung, đủ cấp tối thiểu). */
export function trialAllowed(o: { village: boolean; party: boolean; level: number }, cfg: JuiceConfig['skillTrial']): boolean {
  return !o.village && !o.party && o.level >= cfg.minLevel;
}

/**
 * Chọn ô đặt Pin: ô nền đi tới được từ chỗ xuất phát (BFS 4 hướng qua Tile.Floor), cách xuất phát 25–60% quãng xa nhất,
 * không sát (≤ 1 ô) vật thể/quái nào. `force` bỏ qua tỉ lệ xuất hiện (test). Trả tâm ô (px) hoặc null.
 */
export function pickTrialTile(level: Pick<LevelDef, 'grid' | 'spawns'>, seed: string, chance: number, force = false, tile = 64): { x: number; y: number } | null {
  const rng = new Rng(`${seed}:skillTrial`);
  if (!force && !rng.chance(chance)) return null;
  const start = level.spawns.find((s) => s.kind === 'hero');
  if (!start) return null;
  const dist = bfs(level.grid, start.tx, start.ty);
  let max = 0;
  for (const d of dist) if (d > max) max = d;
  if (max < 4) return null;
  const busy = new Set<number>();
  for (const s of level.spawns) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) busy.add((s.ty + dy) * level.grid.w + (s.tx + dx));
  const cands: number[] = [];
  for (let i = 0; i < dist.length; i++) {
    const d = dist[i]!;
    if (d >= max * 0.25 && d <= max * 0.6 && !busy.has(i)) cands.push(i);
  }
  if (!cands.length) return null;
  const i = cands[rng.int(0, cands.length - 1)]!;
  const tx = i % level.grid.w;
  const ty = Math.floor(i / level.grid.w);
  return { x: tx * tile + tile / 2, y: ty * tile + tile / 2 };
}

function bfs(grid: Grid, sx: number, sy: number): Int32Array {
  const d = new Int32Array(grid.w * grid.h).fill(-1);
  const q: number[] = [sy * grid.w + sx];
  d[q[0]!] = 0;
  for (let h = 0; h < q.length; h++) {
    const c = q[h]!;
    const x = c % grid.w;
    const y = (c - x) / grid.w;
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]] as const) {
      if (grid.get(nx, ny) !== Tile.Floor) continue;
      const n = ny * grid.w + nx;
      if (d[n]! >= 0) continue;
      d[n] = d[c]! + 1;
      q.push(n);
    }
  }
  return d;
}

/** Đồng hồ dùng thử (thời gian sim, ms). */
export class TrialTimer {
  private until = 0;
  pick: TrialPick | null = null;
  start(now: number, durationMs: number, pick: TrialPick) {
    this.until = now + durationMs;
    this.pick = pick;
  }
  active(now: number): boolean {
    return !!this.pick && now < this.until;
  }
  left(now: number): number {
    return this.pick ? Math.max(0, this.until - now) : 0;
  }
  /** Hết giờ: trả true đúng một lần (bên gọi trả lại bộ kỹ năng thật). */
  expired(now: number): boolean {
    if (!this.pick || now < this.until) return false;
    this.pick = null;
    return true;
  }
}
