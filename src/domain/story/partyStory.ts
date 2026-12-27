// Chơi chung · chế độ Cốt truyện (HOTFIX 0.7.8, K-251227-201): màn của đội = màn chính tuyến thấp nhất mà MỌI bé đang ở.
// Thuần: chỉ đọc content + cờ cốt truyện. Mỗi máy gửi "chỉ số tiến độ" của mình (`storyIndex`), cả phòng tính cùng một màn.
import type { Content, StoryQuest } from '@/content';
import { mainQuests, pathRegions } from './journeyView';
import { storyDone, type StoryActor } from './story';

/** Mọi nhiệm vụ chính theo thứ tự chiến dịch: vùng theo `index`, trong vùng theo đề cương (8 cái, cái cuối là boss). */
export function mainOrder(content: Content): StoryQuest[] {
  return pathRegions(content).flatMap((r) => mainQuests(content, r.id));
}

/** Tiến độ của một bé = số thứ tự (0..N) của nhiệm vụ chính đầu tiên chưa xong; N = đã xong hết. Người đã qua màn thì không lùi (cờ không bị xoá). */
export function storyIndex(content: Content, c: StoryActor): number {
  const order = mainOrder(content);
  const i = order.findIndex((q) => !storyDone(content, c, q));
  return i < 0 ? order.length : i;
}

/** Màn chính tuyến của đội = nhỏ nhất trong tiến độ các bé; null khi chưa có tiến độ của ai hoặc cả đội đã xong hết. */
export function partyStoryQuest(content: Content, indices: readonly number[]): StoryQuest | null {
  if (!indices.length) return null;
  return mainOrder(content)[Math.min(...indices)] ?? null;
}

/** "Màn x/y" của vùng (chỉ nhiệm vụ chính), vd 2/8. */
export function stageOf(content: Content, q: StoryQuest): { no: number; total: number } {
  const mains = mainQuests(content, q.region);
  return { no: mains.findIndex((m) => m.id === q.id) + 1, total: mains.length };
}
