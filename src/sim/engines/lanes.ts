// Nối dữ liệu Lối vào sim (B-K-251229-317): chọn Lối + tầng cao nhất đã có + ⭐ → `WorldOptions.engines.lanes[chỗ]`. Cờ TALENT_LIVE tắt → null.
import type { ClassId, Content } from '@/content';
import { masteryStars } from '@/domain/character/mastery';
import { talentLaneOf, talentLive, talentOwned, talentTreeOf } from '@/domain/character/talents';
import { withStars } from './index';
import type { EngineLane, EnginesOptions } from './types';

export function engineOptionsFor(content: Content, seats: { classId: ClassId; flags: Readonly<Record<string, true>> }[]): EnginesOptions | null {
  if (!talentLive(content)) return null;
  const lanes = seats.map((s): EngineLane | null => {
    const laneId = talentLaneOf(content, s.classId, s.flags);
    const lane = content.engines.lanes.find((l) => l.id === laneId);
    const branch = talentTreeOf(content, s.classId)?.branches.find((b) => b.laneId === laneId);
    if (!lane || !branch) return null;
    const owned = talentOwned(content, s.classId, s.flags);
    const tier = Math.max(0, ...branch.nodes.filter((n) => owned.has(n.id)).map((n) => n.tier));
    return { kind: lane.engine, params: withStars(lane.tiers[tier]!.params, lane.mastery.perStar, masteryStars(s.flags, s.classId, lane.id)) };
  });
  return { lanes };
}
