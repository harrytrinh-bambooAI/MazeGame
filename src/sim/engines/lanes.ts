// Nối dữ liệu Lối vào sim (B-K-251229-317): chọn Lối + tầng cao nhất đã có + ⭐ → `WorldOptions.engines.lanes[chỗ]`. Cờ TALENT_LIVE tắt → null.
import type { ClassId, Content, TalentNode } from '@/content';
import { engineParamsAt, masteryStars } from '@/domain/character/mastery';
import { talentLaneOf, talentLaneTier, talentLive, talentMaxTier, talentOwned, talentTreeOf } from '@/domain/character/talents';
import { withStars } from './index';
import type { EngineLane, EnginesOptions, LaneParams } from './types';

/** Khoá có đổi được ở nút nhỏ (E2-2a): sàn 1 cho số đếm. */
const FLOOR1: readonly string[] = ['threshold', 'jumps', 'cap'];

/** Nút nhỏ của Lối (E2-2a): cộng `delta` (|δ| ≤ `cap`) vào khoá ĐÃ có trong `params`; khoá vắng thì bỏ qua (không tạo khoá, không NaN), `threshold`/`jumps`/`cap` sàn 1. Chỉ gọi khi có nút nhỏ. */
export function applyMinor(params: LaneParams, effect: NonNullable<TalentNode['effect']>): LaneParams {
  const cur = (params as Record<string, number | undefined>)[effect.param];
  if (cur === undefined) return params;
  const d = Math.sign(effect.delta) * Math.min(Math.abs(effect.delta), effect.cap);
  const v = cur + d;
  return { ...params, [effect.param]: FLOOR1.includes(effect.param) ? Math.max(1, v) : v };
}

/** Nút nhỏ hợp lệ của Lối `laneId` ở tầng `t` theo dữ liệu của máy này (id thuộc nhánh Lối, `minor`, có `effect`, tầng nút ≤ t); không thì undefined. */
function minorOf(content: Content, classId: ClassId, laneId: string, id: string, t: number): TalentNode | undefined {
  const n = talentTreeOf(content, classId)?.branches.find((b) => b.laneId === laneId)?.nodes.find((x) => x.id === id);
  return n && n.kind === 'minor' && n.effect && n.tier <= t ? n : undefined;
}

/** Loadout của một ghế (B-K-251229-319: đi cùng thẻ ghế khi chơi chung): Lối, tầng, ⭐ + số đã tính; `m` = id nút nhỏ đã mua của Lối (chỉ khi có). Null = cờ tắt / bé không có Lối. */
export function engineLoadoutOf(content: Content, classId: ClassId, flags: Readonly<Record<string, true>>): { id: string; t: number; s: number; m?: string; kind: string; params: LaneParams } | null {
  if (!talentLive(content)) return null;
  const laneId = talentLaneOf(content, classId, flags);
  const lane = content.engines.lanes.find((l) => l.id === laneId);
  const branch = talentTreeOf(content, classId)?.branches.find((b) => b.laneId === laneId);
  if (!lane || !branch) return null;
  const owned = talentOwned(content, classId, flags);
  const tier = talentLaneTier(content, classId, lane.id, flags) ?? Math.max(0, ...branch.nodes.filter((n) => owned.has(n.id) && n.kind === 'major' && n.tier <= talentMaxTier(content)).map((n) => n.tier));
  const stars = masteryStars(flags, classId, lane.id);
  const params = withStars(lane.tiers[tier]!.params, lane.mastery.perStar, stars);
  const minor = branch.nodes.find((n) => owned.has(n.id) && minorOf(content, classId, lane.id, n.id, tier));
  if (!minor) return { id: lane.id, t: tier, s: stars, kind: lane.engine, params };
  return { id: lane.id, t: tier, s: stars, m: minor.id, kind: lane.engine, params: applyMinor(params, minor.effect!) };
}

/** Host tự tính lane của ghế từ (id, t, s, m?) khách gửi bằng dữ liệu của MÌNH (B-K-251229-321): id lạ / tầng ngoài 0..4 → null; t4Live tắt → kẹp tầng ≤ 3; ⭐ chặn trần theo dữ liệu; `m` lạ / sai Lối / nút lớn / tầng chưa tới → bỏ `m` (như không có). */
export function laneOfLoadout(content: Content, eng: { id: string; t: number; s: number; m?: string }): EngineLane | null {
  const lane = content.engines.lanes.find((l) => l.id === eng.id);
  if (!lane || !Number.isInteger(eng.t) || eng.t < 0 || eng.t > 4 || !lane.tiers[eng.t]) return null;
  const t = Math.min(eng.t, talentMaxTier(content));
  const params = engineParamsAt(content, lane.id, t, eng.s) as LaneParams;
  const minor = eng.m === undefined ? undefined : minorOf(content, lane.classId, lane.id, eng.m, t);
  return { kind: lane.engine, params: minor ? applyMinor(params, minor.effect!) : params };
}

export function engineOptionsFor(content: Content, seats: { classId: ClassId; flags: Readonly<Record<string, true>> }[]): EnginesOptions | null {
  if (!talentLive(content)) return null;
  const lanes = seats.map((s): EngineLane | null => {
    const l = engineLoadoutOf(content, s.classId, s.flags);
    return l && { kind: l.kind, params: l.params };
  });
  return { lanes };
}
