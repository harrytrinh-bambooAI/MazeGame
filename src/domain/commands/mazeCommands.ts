// Lưu mê cung đang chơi dở (Input 20.3): một bản ghi mỗi mazeKey, ghi đè khi lưu, xóa khi kết thúc.
// `state` là JSON do game định nghĩa (vị trí, cửa/công tắc/rương đã mở, ô đã khám phá, đồng hồ…).
// Đọc lại: GameService.view(charId).mazes.get(mazeKey).
import { ChangeSet } from './changeset';
import { bossFlag } from '../craft/craft';
import { fail, type BaseCommand, type CommandHandler } from './types';

/** Giới hạn kích thước state (ký tự JSON) — tránh lỗi ghi vô hạn [cân bằng]. */
export const MAX_MAZE_STATE_CHARS = 2_000_000;

export interface MazeSaveCommand extends BaseCommand {
  type: 'maze.save';
  mazeKey: string;
  levelId: string;
  seed: string;
  runId: string;
  state: unknown;
}

export const mazeSave: CommandHandler<MazeSaveCommand, { mazeKey: string; updatedAt: number }> = (view, cmd, ctx) => {
  if (!cmd.mazeKey || !cmd.levelId || typeof cmd.seed !== 'string' || !cmd.runId) return fail('BAD_REQUEST', 'Thiếu thông tin mê cung.');
  let json: string | undefined;
  try {
    json = JSON.stringify(cmd.state ?? null);
  } catch {
    json = undefined;
  }
  if (json === undefined) return fail('BAD_REQUEST', 'Trạng thái mê cung phải là JSON.');
  if (json.length > MAX_MAZE_STATE_CHARS) return fail('BAD_REQUEST', 'Trạng thái mê cung quá lớn.');
  const cs = new ChangeSet(view, ctx);
  cs.putMaze({
    charId: view.character.id,
    mazeKey: cmd.mazeKey,
    levelId: cmd.levelId,
    seed: cmd.seed,
    runId: cmd.runId,
    state: JSON.parse(json),
    updatedAt: ctx.now,
  });
  return cs.ok('MAZE_SAVE', { mazeKey: cmd.mazeKey, updatedAt: ctx.now });
};

export interface MazeEndCommand extends BaseCommand {
  type: 'maze.end';
  mazeKey: string;
}

export const mazeEnd: CommandHandler<MazeEndCommand, { ended: boolean }> = (view, cmd, ctx) => {
  const cs = new ChangeSet(view, ctx);
  const had = !!cs.getMaze(cmd.mazeKey);
  if (had) cs.deleteMaze(cmd.mazeKey);
  return cs.ok('MAZE_END', { ended: had });
};

/** US-M4X-02: cờ "cổng vùng chờ mở" — đặt khi thanh tẩy boss, chỉ thành vĩnh viễn khi bé tới lối thoát và xác nhận rời. */
export const REGION_GATE_PREFIX = 'region_gate:';
export const regionGateFlag = (regionId: string) => `${REGION_GATE_PREFIX}${regionId}`;

export interface RegionLeaveCommand extends BaseCommand {
  type: 'region.leave';
  /** true = tới lối thoát + xác nhận rời (mở vĩnh viễn vùng đang chờ); false = bỏ lượt (lượt mới / thoát ngang) → xoá cờ chờ. */
  confirm: boolean;
  /** Chỉ xét các vùng này (ván chung / màn ngắn mở cổng do boss của chính ván); vắng = mọi cờ chờ. */
  only?: string[];
}

/** Rời mê cung: mở vĩnh viễn các vùng đang chờ (confirm) hoặc bỏ chúng (lượt kết thúc không qua lối thoát). */
export const regionLeave: CommandHandler<RegionLeaveCommand, { unlocked: string[] }> = (view, cmd, ctx) => {
  const cs = new ChangeSet(view, ctx);
  const pending = Object.keys(cs.character.flags)
    .filter((f) => f.startsWith(REGION_GATE_PREFIX))
    .filter((f) => !cmd.only || cmd.only.includes(f.slice(REGION_GATE_PREFIX.length)));
  const unlocked: string[] = [];
  if (cmd.confirm) {
    for (const f of pending) {
      const id = f.slice(REGION_GATE_PREFIX.length);
      if (cs.character.unlockedRegions.includes(id) || unlocked.includes(id)) continue;
      // EXP-CAP-01: mở vùng BẮT BUỘC đã thắng boss vùng liền trước (cờ cổng đơn lẻ không đủ).
      const next = ctx.content.regionById.get(id);
      const prev = next ? ctx.content.regions.find((r) => r.index === next.index - 1) : undefined;
      if (prev?.bossId && !cs.character.flags[bossFlag(prev.bossId)]) continue;
      unlocked.push(id);
    }
    if (unlocked.length > 0) cs.patchCharacter({ unlockedRegions: [...cs.character.unlockedRegions, ...unlocked] });
  }
  if (pending.length > 0) cs.setFlags([], pending);
  return cs.ok('REGION_LEAVE', { unlocked });
};
