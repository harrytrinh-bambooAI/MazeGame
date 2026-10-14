// Lưu mê cung đang chơi dở (Input 20.3): một bản ghi mỗi mazeKey, ghi đè khi lưu, xóa khi kết thúc.
// `state` là JSON do game định nghĩa (vị trí, cửa/công tắc/rương đã mở, ô đã khám phá, đồng hồ…).
// Đọc lại: GameService.view(charId).mazes.get(mazeKey).
import { ChangeSet } from './changeset';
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
