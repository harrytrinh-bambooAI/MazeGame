// Đồ dựng màn dùng chung cho các bài «Giữ Cổng» (C3, C4, C5). Chỉ bài kiểm dùng.
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { holdLevelId } from '@/domain/race';
import { TILE, type Vec } from './grid';
import { resolveLevel } from './resolveLevel';
import { NO_INPUT, type HeroInput, type SimEvent } from './types';
import { STEP_MS, World, type PartySeat, type WorldOptions } from './world';

export const content = getContent();
export const REGIONS = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
export const at = (tx: number, ty: number): Vec => ({ x: tx * TILE + TILE / 2, y: ty * TILE + TILE / 2 });
export const stats = (cls = 'guardian', level = 5) => baseStats(content.classes.get(cls as 'guardian')!, content.progression, level);
export const seats = (n: number, cls = 'guardian', level = 5): PartySeat[] => Array.from({ length: n }, () => ({ stats: stats(cls, level) }));

export function mk(n: number, o: { region?: string; level?: number; seed?: string; seats?: PartySeat[]; opts?: Partial<WorldOptions> } = {}): World {
  const region = o.region ?? 'forest';
  const level = resolveLevel(content, holdLevelId(region, 'thu'), o.level ?? 5).level;
  return new World(level, content, { seed: o.seed ?? 's', party: o.seats ?? seats(n), ...o.opts });
}

/** Đưa mọi bé ra khỏi map: không quái nào thấy, không đỡ được đòn nào. */
export const away = (w: World) => w.heroes.forEach((h) => (h.pos = at(200, 200)));

export function run(w: World, ms: number, inputs?: (i: number) => HeroInput, each?: (ev: SimEvent[]) => void): SimEvent[] {
  const all: SimEvent[] = [];
  for (let t = 0; t < ms - 0.001; t += STEP_MS) {
    w.step(w.heroes.map((_, i) => inputs?.(i) ?? NO_INPUT));
    const ev = w.drainEvents();
    each?.(ev);
    all.push(...ev);
  }
  return all;
}
