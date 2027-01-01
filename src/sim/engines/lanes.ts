// Nối dữ liệu Lối vào sim (B-K-251229-317): chọn Lối + tầng cao nhất đã có + ⭐ → `WorldOptions.engines.lanes[chỗ]`. Cờ TALENT_LIVE tắt → null.
import type { ClassId, Content, TalentNode } from '@/content';
import { engineParamsAt, masteryStars } from '@/domain/character/mastery';
import { talentLaneOf, talentLaneTier, talentLive, talentMaxTier, talentOwned, talentT4Live, talentTreeOf } from '@/domain/character/talents';
import { withStars } from './index';
import type { EngineLane, EnginesOptions, LaneParams } from './types';

/** Khoá có đổi được ở nút nhỏ (E2-2a): sàn 1 cho số đếm. */
const FLOOR1: readonly string[] = ['threshold', 'jumps', 'cap'];

/** Nút của Lối (E2-2a nhỏ, K-535 cả nút lớn): cộng `delta` (|δ| ≤ `cap`) vào khoá ĐÃ có trong `params`; khoá vắng thì bỏ qua (không tạo khoá, không NaN), `threshold`/`jumps`/`cap` sàn 1. Chỉ gọi cho nút có effect. */
export function applyMinor(params: LaneParams, effect: NonNullable<TalentNode['effect']>): LaneParams {
  const cur = (params as Record<string, number | undefined>)[effect.param];
  if (cur === undefined) return params;
  const d = Math.sign(effect.delta) * Math.min(Math.abs(effect.delta), effect.cap);
  const v = cur + d;
  return { ...params, [effect.param]: FLOOR1.includes(effect.param) ? Math.max(1, v) : v };
}

/** Nút có hiệu lực của Lối `laneId` ở tầng `t` theo dữ liệu của máy này, theo thứ tự nhánh (K-535 B1: nút NHỎ lẫn LỚN; id thuộc nhánh Lối, có `effect`, tầng nút ≤ t, không lặp). */
function laneNodesOf(content: Content, classId: ClassId, laneId: string, ids: readonly string[], t: number): TalentNode[] {
  const nodes = talentTreeOf(content, classId)?.branches.find((b) => b.laneId === laneId)?.nodes ?? [];
  const effectIds = new Set(nodes.filter((n) => n.effect).map((n) => n.id));
  const kept = new Set<string>();
  // Theo thứ tự nhánh: nút chỉ có hiệu lực khi các nút `requires` có effect đã có hiệu lực (K-542 L-B: khách không nhảy cóc chuỗi).
  return nodes.filter((n) => {
    const ok = ids.includes(n.id) && n.effect && n.tier <= t && n.requires.every((r) => !effectIds.has(r) || kept.has(r));
    if (ok) kept.add(n.id);
    return !!ok;
  });
}

const applyAll = (params: LaneParams, nodes: readonly TalentNode[]): LaneParams => nodes.reduce((p, n) => applyMinor(p, n.effect!), params);

/** Loadout của một ghế (B-K-251229-319: đi cùng thẻ ghế khi chơi chung): Lối, tầng, ⭐ + số đã tính; `m` = id các nút có hiệu lực đã mua của Lối, nối bằng dấu phẩy (chỉ khi có). Null = cờ tắt / bé không có Lối. */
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
  const nodes = laneNodesOf(content, classId, lane.id, [...owned], tier);
  if (!nodes.length) return { id: lane.id, t: tier, s: stars, kind: lane.engine, params };
  return { id: lane.id, t: tier, s: stars, m: nodes.map((n) => n.id).join(','), kind: lane.engine, params: applyAll(params, nodes) };
}

/** Host tự tính lane của ghế từ (id, t, s, m?) khách gửi bằng dữ liệu của MÌNH (B-K-251229-321): id lạ / tầng ngoài 0..4 → null; t4Live tắt → kẹp tầng ≤ 3; ⭐ chặn trần theo dữ liệu; `m` (danh sách id) lạ / sai Lối / tầng chưa tới → bỏ id đó (hết id hợp lệ = như không có). */
export function laneOfLoadout(content: Content, eng: { id: string; t: number; s: number; m?: string }): EngineLane | null {
  const lane = content.engines.lanes.find((l) => l.id === eng.id);
  if (!lane || !Number.isInteger(eng.t) || eng.t < 0 || eng.t > 4 || !lane.tiers[eng.t]) return null;
  const t = Math.min(eng.t, talentMaxTier(content));
  const params = engineParamsAt(content, lane.id, t, eng.s) as LaneParams;
  const nodes = eng.m === undefined ? [] : laneNodesOf(content, lane.classId, lane.id, eng.m.split(',').slice(0, 8), t);
  return { kind: lane.engine, params: applyAll(params, nodes) };
}

/** Giáp gắn vào ván (một mình lẫn chơi chung): cờ `t4Live` đọc một chỗ duy nhất (J2). */
export const armorOption = (content: Content): Pick<EnginesOptions, 'armor'> => (talentT4Live(content) ? { armor: content.combat.engineArmor } : {});

export function engineOptionsFor(content: Content, seats: { classId: ClassId; flags: Readonly<Record<string, true>> }[]): EnginesOptions | null {
  if (!talentLive(content)) return null;
  const lanes = seats.map((s): EngineLane | null => {
    const l = engineLoadoutOf(content, s.classId, s.flags);
    return l && { kind: l.kind, params: l.params };
  });
  return { lanes, ...armorOption(content) };
}
