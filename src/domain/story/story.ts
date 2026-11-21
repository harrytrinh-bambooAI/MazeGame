// Nhiệm vụ cốt truyện (Story/): trạng thái, điều kiện nhận, nhiệm vụ kế tiếp. Thuần — chỉ đọc content + cờ nhân vật.
// Tiến độ lưu bằng cờ `story:<id>`; nhân vật cũ đã thanh tẩy boss vùng được coi như đã xong các MQ của vùng đó.
import type { Content, StoryQuest } from '@/content';

export interface StoryActor {
  level: number;
  flags: Readonly<Record<string, true>>;
}

export const storyFlag = (id: string) => `story:${id}`;

/** Đã hoàn thành (cờ, hoặc nhân vật cũ đã thanh tẩy boss vùng này/vùng sau với MQ). */
export function storyDone(content: Content, c: StoryActor, q: StoryQuest): boolean {
  if (c.flags[storyFlag(q.id)]) return true;
  if (q.kind !== 'main') return false;
  const idx = content.regionById.get(q.region)?.index ?? 0;
  return content.regions.some((r) => r.bossId && r.index >= idx && c.flags[`boss:${r.bossId}`]);
}

export type StoryStatus = 'done' | 'available' | 'need_level' | 'need_prereq';

export function storyStatus(content: Content, c: StoryActor, q: StoryQuest): StoryStatus {
  if (storyDone(content, c, q)) return 'done';
  const pre = q.prereq.every((id) => {
    const p = content.storyById.get(id);
    return !p || storyDone(content, c, p);
  });
  if (!pre) return 'need_prereq';
  return c.level >= q.minLevel ? 'available' : 'need_level';
}

/** Nhiệm vụ đang làm được / sắp làm được (đủ tiền đề), theo thứ tự đề cương, mới nhất trước. */
export function openStory(content: Content, c: StoryActor, region?: string): { quest: StoryQuest; status: StoryStatus }[] {
  const out: { quest: StoryQuest; status: StoryStatus }[] = [];
  for (const q of content.story.quests) {
    if (q.kind === 'epilogue' || (region && q.region !== region)) continue; // EP01 nhận ở làng (Bác Lâm)
    const status = storyStatus(content, c, q);
    if (status === 'available' || status === 'need_level') out.push({ quest: q, status });
  }
  return out;
}

/** MQ chính kế tiếp (đầu tiên chưa xong). null khi hết chiến dịch. */
export function nextMain(content: Content, c: StoryActor): { quest: StoryQuest; status: StoryStatus } | null {
  for (const q of content.story.quests) {
    if (q.kind !== 'main') continue;
    const status = storyStatus(content, c, q);
    if (status !== 'done') return { quest: q, status };
  }
  return null;
}

/** MQ có trận boss của vùng (MQ02-04, MQ04-04…). */
export function bossQuestFor(content: Content, regionId: string): StoryQuest | undefined {
  return content.story.quests.find((q) => q.kind === 'main' && q.region === regionId && q.stages.some((s) => s.type === 'boss'));
}

/** Nhiệm vụ cốt truyện chỉ có trận boss → hoàn thành ngay khi thanh tẩy boss (không cần chạy riêng). */
export function isBossOnly(q: StoryQuest): boolean {
  return q.stages.length === 1 && q.stages[0]!.type === 'boss';
}

/** Nhà vật phẩm "Cấp nhận" đã đủ cấp nhưng tiền đề chưa xong → thông báo thiếu gì. */
export function missingPrereqs(content: Content, c: StoryActor, q: StoryQuest): StoryQuest[] {
  return q.prereq.flatMap((id) => {
    const p = content.storyById.get(id);
    return p && !storyDone(content, c, p) ? [p] : [];
  });
}
