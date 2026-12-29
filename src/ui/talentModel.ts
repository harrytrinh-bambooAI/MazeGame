// Mô hình hiển thị Trấn Phái (US-091-12): đọc luật ở `domain/character/talents` + dữ liệu Lối, KHÔNG tự tính luật. Thuần, có vitest.
import type { ClassId, Content } from '@/content';
import { masteryStars } from '@/domain/character/mastery';
import { talentLaneOf, talentLive, talentOwned, talentSpend, talentTreeOf } from '@/domain/character/talents';

export type TalentEl = 'kim' | 'set' | 'tv';
export type TierState = 'owned' | 'can' | 'lock' | 'quest' | 'prev';

export interface TierView {
  idx: number;
  nodeId: string;
  name: string;
  price: number;
  state: TierState;
  /** `can` nhưng hết điểm (chạm → "Hết điểm"). */
  noPoints: boolean;
  /** Cấp cần để mở (🔒); T4 + ⭐ đủ ngưỡng → cấp mở sớm. */
  lockLevel: number;
  /** Tên Thử Luyện của tầng (📜), vd "Thử Gan". */
  trial: string;
  /** Tầng có chiêu lớn (✨). */
  bigSkill: boolean;
}
/** Chip chọn Lối (xem Lối nào) ở hàng đầu tab; `chosen` = Lối đang chọn (đang chạy cỗ máy). */
export interface LaneChip {
  laneId: string;
  key: string;
  name: string;
  el: TalentEl;
  chosen: boolean;
}
export interface LoiView {
  laneId: string;
  /** Lối đang xem là Lối đang chọn (T0 có cờ / mặc định). */
  chosen: boolean;
  /** Mọi Lối của nghề (2 Lối ở 0.9.2, US-092-4), Lối đang chọn có `chosen`. */
  lanes: LaneChip[];
  /** Khóa icon: `public/icons/talent/<laneId>_<loi|t0..t4>.svg`. */
  key: string;
  name: string;
  desc: string;
  el: TalentEl;
  eng: 'TICH' | 'LAN';
  stars: number;
  tiers: TierView[];
  /** Ngân sách 8 ô: đã dùng / còn mở được / chưa có chỗ tiêu (PD-501). */
  spent: number;
  free: number;
  later: number;
}

const EL: Record<string, TalentEl> = { kim: 'kim', set: 'set', thucvat: 'tv' };
export const elOf = (element: string): TalentEl => EL[element] ?? 'kim';
/** "Thử Gan · Hộ vệ" → "Thử Gan". */
const trialName = (title: string) => title.split(' · ')[0]!;

type Flags = Readonly<Record<string, true>>;

/** Cờ TALENT_LIVE tắt / nghề không có cây / Lối hỏng → null (ẩn tab, DQ-7). `viewLane` = Lối đang xem (mặc định Lối đang chọn). */
export function talentModel(content: Content, c: { classId: ClassId; level: number; flags: Flags }, viewLane?: string | null): LoiView | null {
  if (!talentLive(content)) return null;
  const tree = talentTreeOf(content, c.classId);
  const chosenId = talentLaneOf(content, c.classId, c.flags);
  const laneId = viewLane && tree?.branches.some((b) => b.laneId === viewLane) ? viewLane! : chosenId;
  const lane = content.engines.lanes.find((l) => l.id === laneId);
  const branch = tree?.branches.find((b) => b.laneId === laneId);
  if (!tree || !lane || !branch) return null;
  const lanes: LaneChip[] = tree.branches.flatMap((b) => {
    const l = content.engines.lanes.find((x) => x.id === b.laneId);
    return l ? [{ laneId: l.id, key: l.id, name: l.name, el: elOf(l.element), chosen: l.id === chosenId }] : [];
  });
  const owned = talentOwned(content, c.classId, c.flags);
  const sp = talentSpend(content, tree, owned, c.level, c.flags);
  const stars = masteryStars(c.flags, c.classId, lane.id);
  const early = stars >= lane.mastery.earlyT4Stars;
  const tiers: TierView[] = branch.nodes.filter((n) => n.kind === 'major').map((n) => {
    const st = sp.nodes.find((x) => x.id === n.id)!.state;
    const q = n.gate.story ? content.storyById.get(n.gate.story) : undefined;
    const state: TierState = st === 'owned' ? 'owned' : st === 'level' ? 'lock' : st === 'quest' ? 'quest' : st === 'prev' ? 'prev' : 'can';
    return {
      idx: n.tier,
      nodeId: n.id,
      name: lane.tiers[n.tier]!.name,
      price: n.cost,
      state,
      noPoints: st === 'points',
      lockLevel: early && n.gate.earlyLevel !== undefined ? n.gate.earlyLevel : n.gate.level,
      trial: q ? trialName(q.title) : '',
      bigSkill: !!lane.tiers[n.tier]!.skill,
    };
  });
  // Điểm còn mở được = ngân sách còn lại, nhưng không quá tổng giá các nút chưa có của cả cây (hết chỗ tiêu → ô xám PD-501).
  const left = content.talents.budget - sp.spent;
  const unowned = tree.branches.filter((b) => b.laneId).flatMap((b) => b.nodes).filter((n) => n.kind === 'major' && !owned.has(n.id)).reduce((a, n) => a + n.cost, 0);
  const free = Math.max(0, Math.min(left, unowned));
  return { laneId: lane.id, chosen: lane.id === chosenId, lanes, key: lane.id, name: lane.name, desc: lane.desc, el: elOf(lane.element), eng: lane.engine === 'spread' ? 'LAN' : 'TICH', stars, tiers, spent: sp.spent, free, later: left - free };
}
