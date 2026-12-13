// US-M4SWAMP-24 / AC-M4SWAMP-24-2: mạch bùn sủi tăng dần 1,0 s trước khi phun. Hàm thuần: tính chu kỳ để view phát âm đúng 1 lần.
import { TILE } from '@/sim/grid';

export const MUD_BUBBLE_LEAD_MS = 1000;
/** Bẫy đánh ở mốc `cycleMs - STRIKE_LEAD_MS` của chu kỳ (giống `hazard` view). */
export const STRIKE_LEAD_MS = 400;
/** Chỉ nghe mạch bùn trong bán kính này quanh bé. */
export const MUD_HEAR_TILES = 7;

/** Chỉ số chu kỳ có âm sủi đã bắt đầu tại `time` (đổi số = đến lúc phát âm mới). */
export function bubbleCycle(time: number, phase: number, cycleMs: number): number {
  const start = cycleMs - STRIKE_LEAD_MS - MUD_BUBBLE_LEAD_MS;
  return Math.floor((time + phase - start) / cycleMs);
}

export function canHearMud(hz: { x: number; y: number }, hero: { x: number; y: number }): boolean {
  return Math.hypot(hz.x - hero.x, hz.y - hero.y) <= MUD_HEAR_TILES * TILE;
}
