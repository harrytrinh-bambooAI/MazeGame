// DEBUG (chỉ bản dev): hành động nhanh để qua màn / sang nhiệm vụ cốt truyện kế tiếp / hồi đầy.
// Module này CHỈ được import từ khối `import.meta.env.DEV` (src/ui/debug.tsx) nên Vite loại khỏi bản PROD.
// Mọi thay đổi trạng thái đi qua đường chính thức (reward.claim, cheat.apply, sự kiện exitReached của mê cung).
import type { Content } from '@/content';
import type { RewardSource } from '@/domain/commands/rewardCommands';
import { missingPrereqs, nextMain, storyFlag, storyStatus } from '@/domain/story/story';
import type { App } from './App';

/** Chuỗi nhận diện duy nhất: release:check kiểm nó KHÔNG có trong dist/. */
export const DEBUG_MARKER = 'MCA_DEBUG_BUILD_ONLY_7f3a91';

/** Phần App mà các hành động debug cần (tách để test mà không dựng cả App). */
export type DebugHost = Pick<App, 'content' | 'character' | 'claim' | 'cmd' | 'toast'>;
export type DebugMazeHost = Pick<App, 'store' | 'bus' | 'resume'>;

/** Qua màn: thắng màn hiện tại theo đúng đường "đến lối ra" (hạ boss nếu có) → thưởng/tiến độ như thắng thật. */
export function debugWinLevel(app: DebugMazeHost): boolean {
  const screen = app.store.get().screen;
  if (screen !== 'playing' && screen !== 'paused') return false;
  if (screen === 'paused') app.resume();
  app.bus.emit('cheat', { op: 'win' });
  return true;
}

/** Hồi đầy máu/mana trong mê cung. */
export function debugHeal(app: DebugMazeHost): boolean {
  const screen = app.store.get().screen;
  if (screen !== 'playing' && screen !== 'paused') return false;
  app.bus.emit('cheat', { op: 'heal' });
  return true;
}

/** Id nhiệm vụ cốt truyện của màn đang chơi (`...|s=MQ01-02`), nếu có. */
export function storyIdOfLevel(content: Content, levelId: string | null): string | null {
  const m = /\|s=([A-Za-z0-9_-]+)/.exec(levelId ?? '');
  return m && content.storyById.has(m[1]!) ? m[1]! : null;
}

/** Hoàn thành một nhiệm vụ cốt truyện (kèm tiền đề còn thiếu, nâng cấp nếu thiếu cấp) bằng reward.claim: không mở hội thoại. */
export async function debugCompleteStory(app: DebugHost, id: string, depth = 0): Promise<string[]> {
  const done: string[] = [];
  const q = app.content.storyById.get(id);
  const c = app.character;
  if (!q || !c || depth > 12) return done;
  if (storyStatus(app.content, c, q) === 'done') return done;
  for (const p of missingPrereqs(app.content, c, q)) done.push(...(await debugCompleteStory(app, p.id, depth + 1)));
  let cur = app.character!;
  if (cur.level < q.minLevel) {
    // Thiếu cấp: nâng đúng cấp yêu cầu qua cheat.apply (đánh dấu "cheated" như mọi cheat).
    if (!(await app.cmd('cheat.apply', { ops: [{ op: 'level', value: q.minLevel }] }))) return done;
    cur = app.character!;
  }
  if (storyStatus(app.content, cur, q) === 'need_prereq') return done;
  const src: RewardSource = { kind: 'story', key: storyFlag(q.id), storyId: q.id };
  const r = await app.claim(src);
  if (r && !r.duplicate) done.push(q.id);
  return done;
}

/** Quest tiếp theo: xong nhiệm vụ cốt truyện đang làm (màn hiện tại), không thì MQ chính kế tiếp. */
export async function debugNextQuest(app: DebugHost, levelId: string | null): Promise<string[]> {
  const c = app.character;
  if (!c) return [];
  const inLevel = storyIdOfLevel(app.content, levelId);
  const cur = inLevel && storyStatus(app.content, c, app.content.storyById.get(inLevel)!) !== 'done' ? inLevel : null;
  const target = cur ?? nextMain(app.content, c)?.quest.id ?? null;
  if (!target) {
    app.toast('DEBUG: chiến dịch chính đã hoàn tất.', 'info');
    return [];
  }
  const done = await debugCompleteStory(app, target);
  app.toast(done.length ? `DEBUG: xong ${done.join(', ')}` : `DEBUG: không hoàn thành được ${target}`, done.length ? 'reward' : 'warn');
  return done;
}
