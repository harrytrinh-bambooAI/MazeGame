// Lệnh Trấn Phái (US-091-7, 8, 9): mua tầng, chọn Lối, tẩy ở Làng, ghi ⭐ sau ván. Lưu bằng cờ `tal:*` / `mastery:*` (không đổi SAVE_VERSION).
// Mọi lệnh chỉ chạy khi cờ TALENT_LIVE (content.talents.live) bật; tắt thì cờ giữ nguyên trong save, không áp hiệu lực.
import { kitOtherClassSkillIds, kitOwnSlotFlags } from '../character/classKit';
import { masteryAfterRun, masteryFlagsToAdd, masteryStars } from '../character/mastery';
import { talentBuyCheck, talentFlag, talentLaneOf, talentLive, talentRespecFlags, talentRespecPlace, talentTreeOf } from '../character/talents';
import { ChangeSet } from './changeset';
import { fail, type BaseCommand, type CommandHandler } from './types';

export interface TalentBuyCommand extends BaseCommand {
  type: 'talent.buy';
  nodeId: string;
}
export interface TalentPickCommand extends BaseCommand {
  type: 'talent.pick';
  laneId: string;
  /** Id nơi bé đang đứng; đổi sang Lối khác chỉ ở "village" (cùng luật với tẩy điểm, US-092-5). */
  levelId: string;
}
export interface TalentRespecCommand extends BaseCommand {
  type: 'talent.respec';
  /** Id nơi bé đang đứng ("village", "gen:…", "boss:…"); chỉ "village" được tẩy. */
  levelId: string;
}
export interface TalentMasteryCommand extends BaseCommand {
  type: 'talent.mastery';
  /** Số kích hoạt cỗ máy đã xử lý trong ván theo Lối (sim trả về). */
  counts: Record<string, number>;
}

const REASON: Record<string, [string, string]> = {
  live: ['LOCKED', 'Trấn Phái chưa mở.'],
  unknown: ['BAD_REQUEST', 'Không có nút này.'],
  owned: ['ALREADY', 'Đã có tầng này.'],
  prev: ['LOCKED', 'Cần tầng trước cùng Lối.'],
  level: ['LOCKED', 'Chưa đủ cấp.'],
  quest: ['LOCKED', 'Chưa xong nhiệm vụ Thử Luyện.'],
  points: ['LOCKED', 'Hết điểm.'],
  lock: ['LOCKED', 'Đã chọn nút kia.'],
};

export const talentBuy: CommandHandler<TalentBuyCommand, { nodeId: string }> = (view, cmd, ctx) => {
  const c = view.character;
  const r = talentBuyCheck(ctx.content, c.classId, cmd.nodeId, c.level, c.flags);
  if (!r.ok) return fail(...(REASON[r.reason] as [string, string]));
  const cs = new ChangeSet(view, ctx);
  cs.setFlags([talentFlag(c.classId, cmd.nodeId)]);
  return cs.ok('TALENT_BUY', { nodeId: cmd.nodeId });
};

export const talentPick: CommandHandler<TalentPickCommand, { laneId: string }> = (view, cmd, ctx) => {
  const c = view.character;
  if (!talentLive(ctx.content)) return fail(...(REASON.live as [string, string]));
  const branch = talentTreeOf(ctx.content, c.classId)?.branches.find((b) => b.laneId === cmd.laneId);
  const t0 = branch?.nodes.find((n) => n.tier === 0);
  if (!branch || !t0) return fail('BAD_REQUEST', 'Nghề này không có Lối đó.');
  const cur = talentLaneOf(ctx.content, c.classId, c.flags);
  if (cur !== cmd.laneId && !talentRespecPlace(cmd.levelId)) return fail('LOCKED', 'Chỉ đổi Lối ở Làng.');
  // Đổi Lối = xoá T0 của Lối khác, ghi T0 mới; cờ tầng đã mua và ⭐ của mọi Lối giữ nguyên (đi cùng đường cờ với tẩy).
  const others = (talentTreeOf(ctx.content, c.classId)?.branches ?? []).filter((b) => b.laneId !== cmd.laneId).flatMap((b) => b.nodes.filter((n) => n.tier === 0).map((n) => talentFlag(c.classId, n.id))).filter((f) => c.flags[f]);
  const cs = new ChangeSet(view, ctx);
  cs.setFlags([talentFlag(c.classId, t0.id)], others);
  return cs.ok('TALENT_PICK', { laneId: cmd.laneId });
};

export const talentRespec: CommandHandler<TalentRespecCommand, { removed: string[] }> = (view, cmd, ctx) => {
  const c = view.character;
  if (!talentLive(ctx.content)) return fail(...(REASON.live as [string, string]));
  if (!talentRespecPlace(cmd.levelId)) return fail('LOCKED', 'Chỉ tẩy điểm ở Làng.');
  const removed = talentRespecFlags(ctx.content, c.classId, c.flags);
  // Chiêu lớn đang gắn ô thì rời ô (ô quay về chiêu kho theo luật kitSlotsAfter / mặc định). Chỉ ô của nghề đang tẩy (AC-100-4-5).
  const slots = kitOwnSlotFlags(c.flags, kitOtherClassSkillIds(ctx.content, c.classId)).filter((f) => /^kitslot:[123]:tal_/.test(f));
  const cs = new ChangeSet(view, ctx);
  cs.setFlags([], [...removed, ...slots]);
  return cs.ok('TALENT_RESPEC', { removed });
};

export const talentMastery: CommandHandler<TalentMasteryCommand, { stars: number }> = (view, cmd, ctx) => {
  const c = view.character;
  if (!talentLive(ctx.content)) return fail(...(REASON.live as [string, string]));
  const laneId = talentLaneOf(ctx.content, c.classId, c.flags);
  if (!laneId) return fail('BAD_REQUEST', 'Nghề này chưa có Lối.');
  const cur = masteryStars(c.flags, c.classId, laneId);
  const next = masteryAfterRun(ctx.content, laneId, Math.max(0, Math.floor(cmd.counts[laneId] ?? 0)), cur); // chỉ Lối của nghề này tăng
  const cs = new ChangeSet(view, ctx);
  cs.setFlags(masteryFlagsToAdd(c.flags, c.classId, laneId, next));
  return cs.ok('TALENT_MASTERY', { stars: next });
};
