// IN-27: dữ liệu thuần cho màn Chọn hành trình (đường vùng, thẻ "Chơi tiếp", thẻ phụ). Chỉ đọc content + cờ nhân vật, không luật mới.
import type { Content, StoryQuest } from '@/content';
import { missingPrereqs, storyDone, storyStatus, type StoryActor, type StoryStatus } from './story';

export type RegionState = 'done' | 'cur' | 'open' | 'locked';

/** Nhiệm vụ chính của vùng theo thứ tự đề cương (8 cái, cái cuối là trận boss). */
export const mainQuests = (content: Content, regionId: string): StoryQuest[] => content.story.quests.filter((q) => q.region === regionId && q.kind === 'main');
export const sideQuests = (content: Content, regionId: string): StoryQuest[] => content.story.quests.filter((q) => q.region === regionId && q.kind === 'side');

export interface Unlockable extends StoryActor {
  unlockedRegions: readonly string[];
}

/** Vùng có quái theo thứ tự `index`. */
export const pathRegions = (content: Content) => [...content.regions].filter((r) => r.levelRange).sort((a, b) => a.index - b.index);

export function regionState(content: Content, c: Unlockable, regionId: string, selectedId: string): RegionState {
  if (regionId === selectedId) return 'cur';
  const r = content.regionById.get(regionId);
  if (r?.bossId && c.flags[`boss:${r.bossId}`]) return 'done';
  return c.unlockedRegions.includes(regionId) ? 'open' : 'locked';
}

export const mainDoneCount = (content: Content, c: StoryActor, regionId: string): number => mainQuests(content, regionId).filter((q) => storyDone(content, c, q)).length;

export type NextKind = 'resume' | 'story' | 'need_level' | 'done';
export interface NextCard {
  kind: NextKind;
  /** story / need_level: nhiệm vụ chính kế tiếp. */
  quest?: StoryQuest;
  /** Nhiệm vụ chính kế tiếp chưa đủ tiền đề (hiếm): thẻ hiện nhưng không bấm được. */
  blocked?: boolean;
}

/** Bảng ưu tiên 3.3: chỗ dở > nhiệm vụ chính kế (đủ cấp) > cần cấp > xong vùng. */
export function nextCard(content: Content, c: StoryActor, regionId: string, hasActive: boolean): NextCard {
  if (hasActive) return { kind: 'resume' };
  const q = mainQuests(content, regionId).find((m) => !storyDone(content, c, m));
  if (!q) return { kind: 'done' };
  const st: StoryStatus = storyStatus(content, c, q);
  if (st === 'available') return { kind: 'story', quest: q };
  if (st === 'need_level') return { kind: 'need_level', quest: q };
  return { kind: 'story', quest: q, blocked: true };
}

export interface SideStats {
  total: number;
  done: number;
  /** Đủ điều kiện làm, chưa làm. */
  fresh: number;
}
export function sideStats(content: Content, c: StoryActor, regionId: string): SideStats {
  const s = sideQuests(content, regionId);
  return { total: s.length, done: s.filter((q) => storyDone(content, c, q)).length, fresh: s.filter((q) => storyStatus(content, c, q) === 'available').length };
}

/** Số nhiệm vụ chính còn thiếu trước trận boss (0 = boss mở). */
export function bossMissing(content: Content, c: StoryActor, regionId: string): number {
  const boss = mainQuests(content, regionId).find((q) => q.stages.some((s) => s.type === 'boss'));
  if (!boss) return 0;
  const r = content.regionById.get(regionId);
  if (r?.bossId && c.flags[`boss:${r.bossId}`]) return 0;
  return mainQuests(content, regionId).filter((q) => q !== boss && !storyDone(content, c, q)).length;
}

/** Nhiệm vụ phụ: trạng thái hiển thị + lý do khoá (cấp / nhiệm vụ cần làm trước). */
export function sideRows(content: Content, c: StoryActor, regionId: string) {
  return sideQuests(content, regionId).map((q) => {
    const status = storyStatus(content, c, q);
    return { quest: q, status, need: status === 'need_prereq' ? missingPrereqs(content, c, q)[0]?.title : undefined };
  });
}

/** IN-34: màn cốt truyện đang chơi (`…|s=<nhiệm vụ>`): tên nguyên văn + "Màn x/y" của vùng (chỉ nhiệm vụ chính); màn phụ chỉ có tên; mê cung tự do → null. */
export function playingStage(content: Content, levelId: string | null | undefined): { title: string; no?: number; total?: number } | null {
  const q = content.storyById.get(/\|s=([A-Za-z0-9_-]+)/.exec(levelId ?? '')?.[1] ?? '');
  if (!q) return null;
  if (q.kind !== 'main') return { title: q.title };
  const mains = mainQuests(content, q.region);
  return { title: q.title, no: mains.findIndex((m) => m.id === q.id) + 1, total: mains.length };
}
