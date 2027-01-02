// Cây Trấn Phái (US-091-7, 091-8, 091-10): ngân sách 8, giá, cổng cấp / nhiệm vụ Thử Luyện. Hàm thuần; luật cây ở domain, sim chỉ nhận số đã tính.
// Cờ `tal:<classId>:<nodeId>` = true (theo nghề, đổi nghề không mất). T0 (Lối đang chọn) miễn phí; mỗi nghề 2 Lối (US-092-4), ngân sách 8 dùng chung: một Lối trọn tốn 6, Lối kia chỉ còn 2.
import { AUX_PARAM_OF, type AuxKey, type ClassId, type Content, type SkillDef, type StoryQuest, type TalentNode, type TalentTree } from '@/content';
import { storyDone, storyFlag, storyStatus, type StoryStatus } from '../story/story';

type Flags = Readonly<Record<string, true>>;

export const talentFlag = (classId: ClassId, nodeId: string) => `tal:${classId}:${nodeId}`;
/** TALENT_LIVE (G3): tắt = game y như 0.9.0. */
export const talentLive = (content: Content) => content.talents.live;
/** Khoá T4 riêng (PD-516): tắt = T4 không mua / không mở sớm, không chiêu lớn, Lối dùng tối đa T3 (kể cả save cũ có cờ T4). */
export const talentT4Live = (content: Content) => content.talents.t4Live;
/** Tầng cao nhất được dùng. */
export const talentMaxTier = (content: Content) => (content.talents.t4Live ? 4 : 3);

export const talentTreeOf = (content: Content, classId: ClassId): TalentTree | undefined => content.talents.trees.find((t) => t.classId === classId);
const nodesOf = (tree: TalentTree) => tree.branches.flatMap((b) => b.nodes.map((n) => ({ node: n, laneId: b.laneId })));

/** Lối đã chọn: nút T0 có cờ; chưa có thì Lối mặc định (Lối đầu / duy nhất của cây). Không ghi cờ. */
export function talentLaneOf(content: Content, classId: ClassId, flags: Flags): string | undefined {
  const tree = talentTreeOf(content, classId);
  if (!tree) return undefined;
  const chosen = tree.branches.find((b) => b.nodes.some((n) => n.tier === 0 && flags[talentFlag(classId, n.id)]));
  return (chosen ?? tree.branches[0])?.laneId;
}

/** Nút đã có: cờ `tal:*` hợp lệ của cây + T0 của Lối đã chọn (mặc định). */
export function talentOwned(content: Content, classId: ClassId, flags: Flags): Set<string> {
  const tree = talentTreeOf(content, classId);
  const out = new Set<string>();
  if (!tree) return out;
  const lane = talentLaneOf(content, classId, flags);
  // Cờ cũ (0.9.2 / 0.9.3) cho nút mới của cây vòng tròn: đọc, không ghi (REVIEW-TP-POE D3); tẩy xoá luôn cờ cũ (D4).
  for (const { node, laneId } of nodesOf(tree)) if (flags[talentFlag(classId, node.id)] || (node.legacy ?? []).some((l) => flags[talentFlag(classId, l)]) || (node.tier === 0 && laneId === lane)) out.add(node.id);
  return out;
}

/** open = mua được; level = 🔒 chưa đủ cấp; quest = 📜 chưa xong nhiệm vụ; prev = thiếu tầng trước cùng Lối; points = hết điểm; lock = 🚫 đã chọn nút loại trừ (`excludes`). */
export type TalentState = 'owned' | 'open' | 'level' | 'quest' | 'prev' | 'points' | 'lock';

const nodeState = (content: Content, classId: ClassId, n: TalentNode, laneId: string | undefined, owned: ReadonlySet<string>, level: number, flags: Flags, left: number): TalentState => {
  if (owned.has(n.id)) return 'owned';
  // T0 = "Lối đang chọn" (đổi bằng lệnh talent.pick ở Làng), không mua được bằng talent.buy (US-092-5).
  if (n.tier === 0 || n.auto) return 'prev';
  if (n.tier > talentMaxTier(content)) return 'level';
  // Nút đã loại trừ bởi nút kia đã có thì khoá (Tẩy điểm xoá cờ nên gỡ khoá). Nhánh phụ (không Lối) đã có hiệu lực từ E2-2a (chiêu phụ trong talentSkillsOf), không còn khoá tạm.
  if ((n.excludes ?? []).some((x) => owned.has(x))) return 'lock';
  // Yêu cầu T0 bỏ qua (miễn phí, ngầm có ở mọi Lối): mua T1 Lối kia không bắt buộc đổi sang Lối đó trước (AC-092-4-5). Tầng khác vẫn cần tầng trước cùng Lối.
  const t0 = new Set(talentTreeOf(content, classId)?.branches.find((b) => b.laneId === laneId)?.nodes.filter((x) => x.tier === 0).map((x) => x.id));
  if (!n.requires.every((r) => owned.has(r) || t0.has(r))) return 'prev';
  if (level < n.gate.level) return 'level';
  const q = n.gate.story ? content.storyById.get(n.gate.story) : undefined;
  if (q && !storyDone(content, { level, flags }, q)) return 'quest';
  return n.cost > left ? 'points' : 'open';
};

/** Điểm thưởng mỗi mốc Thử Luyện (TRAN-PHAI L3, H-49): +2 / +3 / +3 / +4 = 12. */
export const TALENT_GAIN: Readonly<Record<number, number>> = { 10: 2, 20: 3, 30: 3, 40: 4 };
/** Cờ hoàn 1 điểm cho Lối đã mở đủ T1–T3 trong save 0.9.2 (migrate một lần, H-49 mặc định 1). Cờ vừa là dấu "đã hoàn" vừa là điểm. */
export const talentRefundFlag = (classId: ClassId, laneId: string) => `talrefund:${classId}:${laneId}`;

/** Điểm kiếm được = tổng TALENT_GAIN các mốc Thử Luyện TL-<nghề>-10/20/30/40 đã xong (cờ `story:*` theo bé và nghề) + điểm hoàn của save 0.9.2. Không lưu; `talentSpend` đọc max(earned, spent) khi `talents.earnLive` bật, tắt thì ngân sách 8 như cũ. */
export const talentEarned = (content: Content, classId: ClassId, flags: Flags): number => {
  const refunds = Object.keys(flags).filter((k) => k.startsWith(`talrefund:${classId}:`)).length;
  // Trần 12 (AC-E2-5-5): điểm hoàn chỉ giúp có điểm sớm, không vượt trần cuối game.
  return Math.min(12, refunds + [10, 20, 30, 40].filter((m) => content.storyById.has(`TL-${classId}-${m}`) && flags[storyFlag(`TL-${classId}-${m}`)]).reduce((a, m) => a + TALENT_GAIN[m]!, 0));
};

/** Điểm đã tiêu / còn lại và trạng thái từng nút. `owned` thường là `talentOwned(...)`. */
export function talentSpend(content: Content, tree: TalentTree, owned: ReadonlySet<string>, level: number, flags: Flags) {
  const all = nodesOf(tree);
  const spent = all.filter(({ node }) => owned.has(node.id)).reduce((a, { node }) => a + node.cost, 0);
  // Cây vòng tròn (có `dir`) luôn tính điểm theo mốc Thử Luyện (TRAN-PHAI L3), không phụ thuộc cờ `earnLive` của cây kiểu cũ.
  const byMilestone = content.talents.earnLive || tree.branches.some((b) => b.dir);
  const left = (byMilestone ? Math.max(talentEarned(content, tree.classId, flags), spent) : content.talents.budget) - spent;
  return { spent, left, nodes: all.map(({ node, laneId }) => ({ id: node.id, tier: node.tier, cost: node.cost, state: nodeState(content, tree.classId, node, laneId, owned, level, flags, left) })) };
}

export type TalentBuy = { ok: true; node: TalentNode } | { ok: false; reason: 'live' | 'unknown' | TalentState };

/** Kiểm mua một nút (mỗi nút một lần). Cờ TALENT_LIVE tắt → từ chối. */
export function talentBuyCheck(content: Content, classId: ClassId, nodeId: string, level: number, flags: Flags): TalentBuy {
  if (!talentLive(content)) return { ok: false, reason: 'live' };
  const tree = talentTreeOf(content, classId);
  const node = tree && nodesOf(tree).find((x) => x.node.id === nodeId)?.node;
  if (!tree || !node) return { ok: false, reason: 'unknown' };
  const st = talentSpend(content, tree, talentOwned(content, classId, flags), level, flags).nodes.find((x) => x.id === nodeId)!.state;
  return st === 'open' ? { ok: true, node } : { ok: false, reason: st };
}

/** Cờ phải xoá khi tẩy: mọi nút giá ≥ 1 của nghề và cờ cũ quy đổi. Cờ T0 và `mastery:*` không bao giờ bị xoá. */
export function talentRespecFlags(content: Content, classId: ClassId, flags: Flags): string[] {
  const tree = talentTreeOf(content, classId);
  if (!tree) return [];
  // Cờ cũ (`legacy`, kể cả nút không còn trong cây) cũng xoá, nếu không tẩy xong vẫn quy đổi lại thành nút mới (REVIEW-TP-POE D4).
  const ids = new Set(nodesOf(tree).flatMap(({ node }) => (node.cost >= 1 ? [node.id] : []).concat(node.legacy ?? [])));
  return [...ids].filter((id) => flags[talentFlag(classId, id)]).map((id) => talentFlag(classId, id));
}

/** Tẩy chỉ ở Làng (vùng `village`); `levelId` là id nơi đang đứng ("village", "gen:forest:…|…", "boss:…"). */
export const talentRespecPlace = (levelId: string) => levelId.split('|')[0] === 'village';

/** Mở tầng đủ cấp + nhiệm vụ (kể cả đã mua), không xét điểm — nhắc HUD / `unlockReady` của Trấn Phái. */
export function talentUnlockReady(content: Content, classId: ClassId, nodeId: string, level: number, flags: Flags): boolean {
  const tree = talentTreeOf(content, classId);
  if (!tree) return false;
  const st = talentSpend(content, tree, talentOwned(content, classId, flags), level, flags).nodes.find((x) => x.id === nodeId)?.state;
  return st === 'owned' || st === 'open' || st === 'points';
}

/** Đủ cấp nhưng chưa xong Thử Luyện → tên nhiệm vụ (HUD `pendingRitual`); cờ tắt hoặc không có → null. */
export function talentPendingRitual(content: Content, classId: ClassId, level: number, flags: Flags): string | null {
  if (!talentLive(content)) return null;
  const tree = talentTreeOf(content, classId);
  if (!tree) return null;
  const owned = talentOwned(content, classId, flags);
  for (const { node } of nodesOf(tree)) {
    if (owned.has(node.id) || !node.gate.story) continue;
    const q = content.storyById.get(node.gate.story);
    if (q && level >= node.gate.level && !storyDone(content, { level, flags }, q)) return q.title;
  }
  for (const id of tree.trials ?? []) {
    const q = content.storyById.get(id);
    if (q && level >= q.minLevel && !storyDone(content, { level, flags }, q)) return q.title;
  }
  return null;
}

/** Thử Luyện của nghề hiện cho bé (đã đủ cấp mốc); cờ TALENT_LIVE tắt → rỗng. */
export function talentQuestsFor(content: Content, classId: ClassId, level: number, flags: Flags): { quest: StoryQuest; status: StoryStatus }[] {
  if (!talentLive(content)) return [];
  const tree = talentTreeOf(content, classId);
  if (!tree) return [];
  const out: { quest: StoryQuest; status: StoryStatus }[] = [];
  for (const id of [...nodesOf(tree).map(({ node }) => node.gate.story), ...(tree.trials ?? [])]) {
    const q = id ? content.storyById.get(id) : undefined;
    // Hai Lối cùng nghề dùng chung nhiệm vụ Thử Luyện của nghề (US-092-3): mỗi nhiệm vụ chỉ một lần.
    if (q && level >= q.minLevel && !out.some((x) => x.quest.id === q.id)) out.push({ quest: q, status: storyStatus(content, { level, flags }, q) });
  }
  return out;
}

/** Trần tầng của Lối theo nút đã mua (TRAN-PHAI L5): 0 / T2 / T3. */
const nodeCap = (branch: TalentTree['branches'][number], owned: ReadonlySet<string>) => {
  const mine = branch.nodes.filter((n) => !n.auto && n.tier > 0 && owned.has(n.id));
  return mine.length >= 2 || mine.some((n) => n.cost >= 2) ? 3 : mine.length >= 1 ? 2 : 0;
};
/** Lối đã đạt T3 theo nút (điều kiện mở T4, PD-680 / 682). */
export function talentNodesReachT3(content: Content, classId: ClassId, laneId: string, flags: Flags): boolean {
  const branch = talentTreeOf(content, classId)?.branches.find((b) => b.laneId === laneId);
  return !!branch && nodeCap(branch, talentOwned(content, classId, flags)) === 3;
}

/** Mô tả Lối theo tầng bé đang có (K-260101-431): Lối đếm lần tung chiêu thì nói đúng số lần, còn lại giữ mô tả trong dữ liệu. */
export function talentLaneDesc(content: Content, classId: ClassId, laneId: string, flags: Flags): string {
  const lane = content.engines.lanes.find((l) => l.id === laneId);
  if (!lane) return '';
  const every = lane.engine === 'chain' ? lane.tiers[talentLaneTier(content, classId, laneId, flags) ?? 0]?.params.threshold : undefined;
  return every && every > 1 ? `Cứ ${every} lần tung chiêu, phép kia tự bắn` : lane.desc;
}

/**
 * Tầng thật của Lối theo cây vòng tròn (TRAN-PHAI L5): chưa mua nút = T0; ≥ 1 nút = trần T2; ≥ 2 nút hoặc 1 nút giá ≥ 2 = trần T3;
 * T4 (PD-680 / 682) không có luật nút riêng: đã đạt T3 theo nút thì trần là 4, và cổng T4 chỉ mở bằng Thử Luyện (cờ T4 cũ không tính).
 * tầng thật = min(trần theo nút, tầng theo cổng Thử Luyện của `t1..t4`, tầng tối đa; `t4Live` tắt = 3). Chỉ xét Thử Luyện (cờ story), không cần cấp: Thử Luyện chỉ nhận khi đủ cấp.
 * Nhánh Lối không có `dir` (cây kiểu cũ) → `undefined`, chỗ gọi dùng cách cũ (tầng cao nhất của nút lớn đã có).
 */
export function talentLaneTier(content: Content, classId: ClassId, laneId: string, flags: Flags): number | undefined {
  const branch = talentTreeOf(content, classId)?.branches.find((b) => b.laneId === laneId);
  if (!branch?.dir) return undefined;
  const owned = talentOwned(content, classId, flags);
  const cap = nodeCap(branch, owned);
  let gate = 0;
  for (const n of branch.nodes.filter((x) => x.auto && x.tier <= talentMaxTier(content)).sort((a, b) => a.tier - b.tier)) {
    const q = n.gate.story ? content.storyById.get(n.gate.story) : undefined;
    // Save cũ: cờ của tầng tự mở (`t1..t3`) cho biết cổng đã qua dù chưa có cờ Thử Luyện (cheat / dữ liệu cũ).
    if (q && !(n.tier < 4 && owned.has(n.id)) && !storyDone(content, { level: 0, flags }, q)) break;
    gate = n.tier;
  }
  return Math.min(cap === 3 ? 4 : cap, gate, talentMaxTier(content));
}

/**
 * Hiệu lực nút VŨ KHÍ (chỉ khi cầm đúng loại vũ khí của nhánh) và HỖ TRỢ (E2-4, K-535 M1): tổng `delta` (|δ| ≤ `cap`) của từng khoá `effect.param` trên mọi nút đã có.
 * Nhánh DÒNG có Lối (sim, `lanes.ts`; Sát Thủ không có Lối thì tính ở đây) và HỆ CHIÊU (chiêu phụ) không tính ở đây. Cờ TALENT_LIVE tắt / không cờ → rỗng. Thuần, không sửa dữ liệu.
 */
export function talentEffectsOf(content: Content, classId: ClassId, flags: Flags | undefined, weapon?: string): Record<string, number> {
  const out: Record<string, number> = {};
  const tree = flags && talentLive(content) ? talentTreeOf(content, classId) : undefined;
  if (!tree || !flags) return out;
  const owned = talentOwned(content, classId, flags);
  for (const b of tree.branches) {
    if (b.dir === 'L' && !b.laneId) { /* nhánh Dòng không Lối (Sát Thủ, PD-648): nút có tác dụng trực tiếp (K-585 M9) */ } else if ((b.dir !== 'V' && b.dir !== 'H') || (b.dir === 'V' && b.weapon !== weapon)) continue;
    for (const n of b.nodes) {
      if (!owned.has(n.id) || n.tier > talentMaxTier(content)) continue;
      for (const e of [n.effect, n.effect2]) {
        if (!e) continue;
        // `range` của nút Dòng (Dược Sĩ · Độc Xa) chỉ dành cho chiêu Độc: khoá riêng, không cộng vào `range` của nút VŨ KHÍ (áp mọi chiêu theo vũ khí).
        const k = b.dir === 'L' && e.param === 'range' ? 'lineRange' : e.param;
        out[k] = (out[k] ?? 0) + Math.sign(e.delta) * Math.min(Math.abs(e.delta), e.cap);
      }
    }
  }
  return out;
}

/** Ô lưới (px) của sim (`src/sim/grid.ts` TILE); domain không import sim nên chép, test khoá hai nơi khớp nhau. */
export const AUX_TILE_PX = 64;

/**
 * Nút nhỏ của nhánh phụ (E2-2a, EST-093 §8.2 bảng quy đổi): trả chiêu phụ đã cộng `effect` vào ĐÚNG một tham số.
 * `range` = ô, `radius` = ô × 64 px, `dur` = ms, `slow` = hệ số (sàn 0,1), `cdr` = cooldownMs × (1 − δ) làm tròn ms. |δ| ≤ `cap`.
 * Khoá không áp cho hành vi này / tham số vắng → trả NGUYÊN chiêu (không tạo khoá, không NaN). Thuần, không sửa chiêu gốc.
 */
export function applyAuxMinor(skill: SkillDef, effect: NonNullable<TalentNode['effect']>): SkillDef {
  const d = Math.sign(effect.delta) * Math.min(Math.abs(effect.delta), effect.cap);
  if (effect.param === 'cdr') return Object.hasOwn(AUX_PARAM_OF, skill.behavior) ? { ...skill, cooldownMs: Math.round(skill.cooldownMs * (1 - d)) } : skill;
  const key = Object.hasOwn(AUX_PARAM_OF, skill.behavior) ? AUX_PARAM_OF[skill.behavior]![effect.param as AuxKey] : undefined;
  const cur = key === undefined ? undefined : skill.params[key];
  if (key === undefined || typeof cur !== 'number') return skill;
  const v = effect.param === 'radius' ? cur + d * AUX_TILE_PX : effect.param === 'slow' ? Math.max(0.1, cur + d) : cur + d;
  return { ...skill, params: { ...skill.params, [key]: v } };
}
