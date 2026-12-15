// Lệnh nhiệm vụ cốt truyện chơi ngoài mê cung (EP01 ở làng): ghi dấu từng việc đã làm, chỉ khi nhiệm vụ đang nhận được.
import { storyStatus } from '../story/story';
import { MAIN_STORY_DONE, bossRegions } from '../story/ending';
import { ChangeSet } from './changeset';
import { fail, type BaseCommand, type CommandHandler } from './types';

export interface StoryMarkCommand extends BaseCommand {
  type: 'story.mark';
  storyId: string;
  /** Việc đã làm (vd mã NPC đã gặp). */
  mark: string;
}

export const storyMarkFlag = (storyId: string, mark: string) => `storymark:${storyId}:${mark}`;

export const storyMark: CommandHandler<StoryMarkCommand, { flag: string }> = (view, cmd, ctx) => {
  const q = ctx.content.storyById.get(cmd.storyId);
  if (!q || q.kind !== 'epilogue') return fail('BAD_REQUEST', 'Nhiệm vụ lạ.');
  if (!/^[a-z_]{1,24}$/.test(cmd.mark)) return fail('BAD_REQUEST', 'Dấu lạ.');
  if (storyStatus(ctx.content, view.character, q) !== 'available') return fail('LOCKED', 'Chưa nhận được nhiệm vụ này.');
  const flag = storyMarkFlag(q.id, cmd.mark);
  const cs = new ChangeSet(view, ctx);
  cs.setFlags([flag]);
  return cs.ok('STORY_MARK', { flag });
};

export interface StoryEndingCommand extends BaseCommand {
  type: 'story.ending';
}

/** US-M4X-33: xem xong / bỏ qua cảnh kết thúc tuyến chính → cờ bền `mainStoryDone` (chỉ khi đã thanh tẩy boss vùng cuối). */
export const storyEnding: CommandHandler<StoryEndingCommand, { flag: string }> = (view, _cmd, ctx) => {
  const all = bossRegions(ctx.content);
  const last = all[all.length - 1];
  if (!last || !view.character.flags[`boss:${last.bossId}`]) return fail('LOCKED', 'Chưa thanh tẩy boss cuối.');
  const cs = new ChangeSet(view, ctx);
  if (!view.character.flags[MAIN_STORY_DONE]) cs.setFlags([MAIN_STORY_DONE]);
  return cs.ok('STORY_ENDING', { flag: MAIN_STORY_DONE });
};
