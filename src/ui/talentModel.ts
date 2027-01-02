// Mô hình hiển thị Trấn Phái (US-091-12): đọc luật ở `domain/character/talents` + dữ liệu Lối, KHÔNG tự tính luật. Thuần, có vitest.
import type { BranchDir, ClassId, Content } from '@/content';
import { masteryStars } from '@/domain/character/mastery';
import { storyDone } from '@/domain/story/story';
import { talentLaneOf, talentLaneTier, talentLive, talentNodesReachT3, talentOwned, talentSpend, talentT4Live, talentTreeOf } from '@/domain/character/talents';

export type TalentEl = 'kim' | 'set' | 'tv' | 'lua';
export type TierState = 'owned' | 'can' | 'lock' | 'quest' | 'prev';

export interface TierView {
  idx: number;
  nodeId: string;
  name: string;
  price: number;
  state: TierState;
  /** `can` nhưng hết điểm (chạm → "Hết điểm"). */
  noPoints: boolean;
  /** Cấp cần để mở (🔒). */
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

const EL: Record<string, TalentEl> = { kim: 'kim', set: 'set', thucvat: 'tv', lua: 'lua' }; // thêm hệ Lối mới: thêm cả `.el-*` (talentElColor.test canh)
export const elOf = (element: string): TalentEl => EL[element] ?? 'kim';
/** "Thử Gan · Hộ vệ" → "Thử Gan". */
const trialName = (title: string) => title.split(' · ')[0]!;

type Flags = Readonly<Record<string, true>>;

/** Cờ TALENT_LIVE tắt / nghề không có cây / Lối hỏng → null (ẩn tab, DQ-7). `viewLane` = Lối đang xem (mặc định Lối đang chọn). */
export function talentModel(content: Content, c: { classId: ClassId; level: number; flags: Flags }, viewLane?: string | null): LoiView | null {
  if (!talentLive(content)) return null;
  const tree = talentTreeOf(content, c.classId);
  // Nghề chưa có Lối trong engines.json (Sát Thủ, PD-648): mọi nhánh thường, không có laneId → chỉ dựng khung cho cây vòng tròn (không có thẻ Lối / tầng).
  if (tree && !tree.branches.some((b) => b.laneId)) {
    const sp = talentSpend(content, tree, talentOwned(content, c.classId, c.flags), c.level, c.flags);
    const left = content.talents.budget - sp.spent;
    return { laneId: '', chosen: true, lanes: [], key: c.classId, name: '', desc: '', el: 'kim', eng: 'TICH', stars: 0, tiers: [], spent: sp.spent, free: Math.max(0, left), later: 0 };
  }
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
      lockLevel: n.gate.level,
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

// ---------- Cây vòng tròn (TRAN-PHAI-RING v1.02 §5, §9): vẽ từ dữ liệu; luật ở domain, chỗ này chỉ đổi tên state và gom số hiển thị ----------

/** 7 giá trị `data-state` = map 1-1 từ `TalentState` của domain (Ben B3): `open` → `can`, `lock` → `excl`, còn lại giữ chữ. */
export type RingState = 'owned' | 'can' | 'prev' | 'level' | 'quest' | 'points' | 'excl';
const RING_STATE: Record<string, RingState> = { owned: 'owned', open: 'can', prev: 'prev', level: 'level', quest: 'quest', points: 'points', lock: 'excl' };

export interface RingNode {
  id: string;
  name: string;
  /** Emoji tạm "<hệ/loại><hành vi>" của dữ liệu (icon thật theo thẻ ICON). */
  icon: string;
  kind: 'major' | 'minor';
  cost: number;
  type: BranchDir;
  branchId: string;
  branchLabel: string;
  weapon?: string;
  /** Khung icon riêng trong atlas icons_skills (Sát Thủ: `atk_<vũ khí>` / `tp_assassin_<id>`); vắng = icon chung. */
  frame?: string;
  /** Tên vũ khí hiển thị riêng của nghề (Sát Thủ), vắng = tên theo loại vũ khí. */
  weaponName?: string;
  laneId?: string;
  /** Màu hệ: kim / set / tv / tho… (DÒNG theo Lối, HỆ CHIÊU theo nhánh), `vk` VŨ KHÍ, `ht` HỖ TRỢ. */
  el: string;
  state: RingState;
  /** Cấp cổng (🔒N / 📜N). */
  lvl: number;
  /** Nút phải có trước (nếu có) để vẽ đường nối và lý do `prev`. */
  req?: string;
  /** Nút khoá nhau (rẽ); `lockedBy` = nút trong số đó đã mua. */
  excl: string[];
  lockedBy?: string;
  fx: string[];
  /** Thứ tự chuỗi trong nhánh (1 = nút đầu). */
  pos: number;
}
/** Nút T4 của Lối đang chạy (AC-097G-5-9): tự mở, không mua; chỉ có khi `t4Live`. */
export interface RingT4 {
  laneId: string;
  laneName: string;
  /** Tên tầng 4 trong dữ liệu Lối. */
  name: string;
  /** `level` = chưa đủ cấp, `quest` = thiếu Thử Luyện, `prev` = chưa đạt T3 theo nút, `soon` = chưa mở ở bản này (`t4Live` tắt). */
  state: 'owned' | 'level' | 'quest' | 'prev' | 'soon';
  lvl: number;
  /** Tên Thử Luyện cấp `lvl`, vd "Thử Lòng". */
  trial: string;
  trialDone: boolean;
  nodesOk: boolean;
}
export interface RingView {
  classId: ClassId;
  nodes: RingNode[];
  t4?: RingT4;
  /** Dải điểm: tiêu / còn mở được / tổng = max(earned, spent). */
  spent: number;
  free: number;
  total: number;
  /** 4 nhóm kim cương theo mốc Thử Luyện: {mốc, số kim cương}. */
  groups: { level: number; n: number }[];
  /** Lối đang chạy cỗ máy + Lối còn lại (nút Đổi Lối). */
  laneId: string;
  laneName: string;
  otherLane?: { laneId: string; name: string };
}

/** Sát Thủ dùng 3 loại vũ khí sẵn có của sim (dagger / shuriken / claw, TECH v1.01), vẽ và gọi tên theo Song Đoản Đao / Phi Tiêu Bóng / Móng Vuốt Bóng. */
const ASSASSIN_WEAPON: Record<string, { frame: string; name: string }> = {
  dagger: { frame: 'atk_twin_dagger', name: 'Song Đoản Đao' },
  shuriken: { frame: 'atk_shadow_star', name: 'Phi Tiêu Bóng' },
  claw: { frame: 'atk_shadow_claw', name: 'Móng Vuốt Bóng' },
};

/** Dược Sĩ: 3 loại vũ khí riêng (flask / cauldron / bubbler), khung hình và tên gọi trên cây. */
const ALCHEMIST_WEAPON: Record<string, { frame: string; name: string }> = {
  flask: { frame: 'atk_potion_flask', name: 'Bình Ném' },
  cauldron: { frame: 'atk_cauldron', name: 'Vạc Thuốc' },
  bubbler: { frame: 'atk_bubble_blaster', name: 'Ống Phun' },
};
const BEAST_WEAPON = {
  whistle: { frame: 'atk_whistle', name: 'Còi Thú' },
  beaststaff: { frame: 'atk_beaststaff', name: 'Trượng Bạn Thú' },
  vinewhip: { frame: 'atk_vinewhip', name: 'Roi Dây Leo' },
};
/** Nghề có khung icon riêng cho từng nút (`tp_<nghề>_<nút>`) và bảng vũ khí trên cây. */
const RING_ART: Partial<Record<ClassId, typeof ASSASSIN_WEAPON>> = { assassin: ASSASSIN_WEAPON, alchemist: ALCHEMIST_WEAPON, beastmaster: BEAST_WEAPON };

const GAIN = [{ level: 10, n: 2 }, { level: 20, n: 3 }, { level: 30, n: 3 }, { level: 40, n: 4 }];

/** Cờ TALENT_LIVE tắt / nghề không có cây vòng tròn (`dir`) → null (dùng giao diện cũ hoặc ẩn tab). */
export function ringModel(content: Content, c: { classId: ClassId; level: number; flags: Flags }): RingView | null {
  if (!talentLive(content)) return null;
  const tree = talentTreeOf(content, c.classId);
  if (!tree || !tree.branches.some((b) => b.dir)) return null;
  const laneId = talentLaneOf(content, c.classId, c.flags);
  const lane = content.engines.lanes.find((l) => l.id === laneId);
  // Nhánh không có laneId (Sát Thủ, PD-648) thì không có Lối: vẫn dựng cây, laneId / laneName rỗng, không có nút Đổi Lối.
  if (!lane && tree.branches.some((b) => b.laneId)) return null;
  const owned = talentOwned(content, c.classId, c.flags);
  const sp = talentSpend(content, tree, owned, c.level, c.flags);
  const nodes: RingNode[] = tree.branches.flatMap((b) => {
    const bl = content.engines.lanes.find((l) => l.id === b.laneId);
    return b.nodes.flatMap((n, i) => {
      if (n.auto || n.tier === 0 || !b.dir) return [];
      const st = sp.nodes.find((x) => x.id === n.id)!.state;
      const ex = n.excludes ?? [];
      const node: RingNode = {
        id: n.id,
        name: n.name ?? n.id,
        icon: n.icon ?? '',
        kind: n.kind,
        cost: n.cost,
        type: b.dir,
        branchId: b.id,
        branchLabel: b.label ?? b.id,
        el: bl ? elOf(bl.element) : b.dir === 'V' ? 'vk' : b.dir === 'H' ? 'ht' : (b.el ?? 'kim'),
        state: RING_STATE[st] ?? 'prev',
        lvl: n.gate.level,
        excl: ex,
        fx: n.fx ?? [],
        pos: i,
      };
      if (b.weapon) node.weapon = b.weapon;
      if (b.laneId) node.laneId = b.laneId;
      const art = RING_ART[c.classId];
      if (art) {
        const w = b.dir === 'V' && b.weapon ? art[b.weapon] : undefined;
        node.frame = w ? w.frame : `tp_${c.classId}_${n.id.replace('.', '_')}`;
        if (w) node.weaponName = w.name;
      }
      const req = n.requires.find((r) => !r.endsWith('.t0'));
      if (req) node.req = req;
      const by = ex.find((x) => owned.has(x));
      if (by) node.lockedBy = by;
      return [node];
    });
  });
  // Điểm còn mở được = còn lại, nhưng không quá tổng giá nút chưa mua (mỗi bộ rẽ chưa chọn tính 1 nút, nút đã bị khoá không tính; AC-E2-3-17).
  const seen = new Set<string>();
  let unowned = 0;
  for (const n of nodes) {
    if (n.state === 'owned' || n.state === 'excl' || seen.has(n.id)) continue;
    n.excl.forEach((x) => seen.add(x));
    unowned += n.cost;
  }
  const total = sp.spent + sp.left;
  const chips = tree.branches.filter((b) => b.laneId && b.dir === 'L');
  const other = chips.find((b) => b.laneId !== laneId);
  const otherLane = other && content.engines.lanes.find((l) => l.id === other.laneId);
  const t4 = ringT4(content, c, laneId);
  return {
    ...(t4 ? { t4 } : {}),
    classId: c.classId,
    nodes,
    spent: sp.spent,
    free: Math.max(0, Math.min(sp.left, unowned)),
    total,
    groups: GAIN,
    laneId: lane?.id ?? '',
    laneName: lane?.name ?? '',
    ...(otherLane ? { otherLane: { laneId: otherLane.id, name: otherLane.name } } : {}),
  };
}

function ringT4(content: Content, c: { classId: ClassId; level: number; flags: Flags }, laneId: string | undefined): RingT4 | undefined {
  const lane = content.engines.lanes.find((l) => l.id === laneId);
  const node = talentTreeOf(content, c.classId)?.branches.find((b) => b.laneId === laneId)?.nodes.find((n) => n.tier === 4);
  if (!lane || !node) return undefined;
  const q = node.gate.story ? content.storyById.get(node.gate.story) : undefined;
  // US-103-PHAN-KHOA L6: tầng 4 chưa mở bản này → ô khoá «chờ bản mới», không theo cấp / Thử Luyện.
  if (!talentT4Live(content)) return { laneId: lane.id, laneName: lane.name, name: lane.tiers[4]!.name, state: 'soon', lvl: node.gate.level, trial: '', trialDone: false, nodesOk: false };
  const trialDone = !q || storyDone(content, { level: c.level, flags: c.flags }, q);
  const nodesOk = talentNodesReachT3(content, c.classId, lane.id, c.flags);
  const open = (talentLaneTier(content, c.classId, lane.id, c.flags) ?? 0) >= 4;
  const state = c.level < node.gate.level ? 'level' : open ? 'owned' : trialDone && !nodesOk ? 'prev' : 'quest';
  return { laneId: lane.id, laneName: lane.name, name: lane.tiers[4]!.name, state, lvl: node.gate.level, trial: q ? trialName(q.title) : '', trialDone, nodesOk };
}
