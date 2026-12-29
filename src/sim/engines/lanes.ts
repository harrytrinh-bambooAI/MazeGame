// Nối dữ liệu Lối vào sim (B-K-251229-317): chọn Lối + tầng cao nhất đã có + ⭐ → `WorldOptions.engines.lanes[chỗ]`. Cờ TALENT_LIVE tắt → null.
import type { ClassId, Content } from '@/content';
import { engineParamsAt, masteryStars } from '@/domain/character/mastery';
import { talentLaneOf, talentLive, talentMaxTier, talentOwned, talentTreeOf } from '@/domain/character/talents';
import { withStars } from './index';
import type { EngineLane, EnginesOptions, LaneParams } from './types';

/** Loadout của một ghế (B-K-251229-319: đi cùng thẻ ghế khi chơi chung): Lối, tầng, ⭐ + số đã tính. Null = cờ tắt / bé không có Lối. */
export function engineLoadoutOf(content: Content, classId: ClassId, flags: Readonly<Record<string, true>>): { id: string; t: number; s: number; kind: string; params: LaneParams } | null {
  if (!talentLive(content)) return null;
  const laneId = talentLaneOf(content, classId, flags);
  const lane = content.engines.lanes.find((l) => l.id === laneId);
  const branch = talentTreeOf(content, classId)?.branches.find((b) => b.laneId === laneId);
  if (!lane || !branch) return null;
  const owned = talentOwned(content, classId, flags);
  const tier = Math.max(0, ...branch.nodes.filter((n) => owned.has(n.id) && n.tier <= talentMaxTier(content)).map((n) => n.tier));
  const stars = masteryStars(flags, classId, lane.id);
  return { id: lane.id, t: tier, s: stars, kind: lane.engine, params: withStars(lane.tiers[tier]!.params, lane.mastery.perStar, stars) };
}

/** Host tự tính lane của ghế từ (id, t, s) khách gửi bằng dữ liệu của MÌNH (B-K-251229-321): id lạ / tầng ngoài 0..4 → null; t4Live tắt → kẹp tầng ≤ 3; ⭐ chặn trần theo dữ liệu. */
export function laneOfLoadout(content: Content, eng: { id: string; t: number; s: number }): EngineLane | null {
  const lane = content.engines.lanes.find((l) => l.id === eng.id);
  if (!lane || !Number.isInteger(eng.t) || eng.t < 0 || eng.t > 4 || !lane.tiers[eng.t]) return null;
  return { kind: lane.engine, params: engineParamsAt(content, lane.id, Math.min(eng.t, talentMaxTier(content)), eng.s) as LaneParams };
}

export function engineOptionsFor(content: Content, seats: { classId: ClassId; flags: Readonly<Record<string, true>> }[]): EnginesOptions | null {
  if (!talentLive(content)) return null;
  const lanes = seats.map((s): EngineLane | null => {
    const l = engineLoadoutOf(content, s.classId, s.flags);
    return l && { kind: l.kind, params: l.params };
  });
  return { lanes };
}
