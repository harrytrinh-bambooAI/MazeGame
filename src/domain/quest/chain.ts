// Chuỗi nhiệm vụ Lời Nhắn L1–L5 (US-090-8/10). Hàm thuần: bước nào mở, vùng chơi, cờ tiến độ `qchain:<chuỗi>:<bước>`.
// Mọi thứ nằm sau cờ `content.questChains.live` (MAP_SKIN_LIVE): tắt = không chuỗi nào mở.
import type { Content } from '@/content';
import type { CharacterRecord } from '../records';
import { storyDone } from '../story/story';

export type QuestChain = Content['questChains']['chains'][number];
export type ChainActor = Pick<CharacterRecord, 'flags' | 'unlockedRegions'> & { level: number };
/** Tham chiếu một bước chuỗi: `step` tính từ 1. */
export interface ChainRef {
  id: string;
  step: number;
}

export const chainFlag = (id: string, step: number) => `qchain:${id}:${step}`;

export const chainById = (content: Content, id: string): QuestChain | undefined => content.questChains.chains.find((c) => c.id === id);

/** Vùng chơi ván của một bước: vùng của bước nếu có mê cung, không thì (bước ở làng) vùng đích của chuỗi. */
export function stepPlayRegion(content: Content, chain: QuestChain, step: number): string {
  const r = chain.steps[step - 1]?.region;
  return r && content.regionById.get(r)?.levelRange ? r : chain.region;
}

/** Chuỗi đã mở? L1 = xong nhiệm vụ cốt truyện `unlock.story`; còn lại = vùng đích đã mở theo luật hiện có. */
export function chainOpen(content: Content, c: ChainActor, chain: QuestChain): boolean {
  if (!content.questChains.live) return false;
  if (chain.unlock) {
    const q = content.storyById.get(chain.unlock.story);
    return !!q && storyDone(content, c, q);
  }
  return c.unlockedRegions.includes(chain.region);
}

/** Bước kế cần làm (1..n), hoặc null khi chuỗi đóng / không có / đã xong. Cờ bước lẻ loi không cho nhảy cóc. */
export function nextStep(content: Content, c: ChainActor, id: string): number | null {
  const chain = chainById(content, id);
  if (!chain || !chainOpen(content, c, chain)) return null;
  for (let step = 1; step <= chain.steps.length; step++) if (!c.flags[chainFlag(id, step)]) return step;
  return null;
}

/** Chuỗi đang mở đầu tiên có bước kế chơi ở vùng này. */
export function activeChain(content: Content, c: ChainActor, regionId: string): ChainRef | null {
  for (const chain of content.questChains.chains) {
    const step = nextStep(content, c, chain.id);
    if (step !== null && stepPlayRegion(content, chain, step) === regionId) return { id: chain.id, step };
  }
  return null;
}
