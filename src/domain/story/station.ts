// Trạm nhiệm vụ vùng (B12): NPC đứng ở làng cạnh cổng vùng giao (1) nhiệm vụ cốt truyện có `giver` là mình,
// (2) một phần các hợp đồng (RQ) của vùng — hợp đồng của vùng chia đều cho các NPC trạm cùng vùng. Hàm thuần.
import type { Content, NpcDef, QuestsConfig, StoryQuest } from '@/content';
import { storyStatus, type StoryActor, type StoryStatus } from './story';

export interface StationQuest {
  quest: StoryQuest;
  status: StoryStatus;
}

/** NPC trạm của một vùng (theo thứ tự trong npcs.json). */
export function stationNpcs(content: Content, regionId: string): NpcDef[] {
  return [...content.npcs.values()].filter((n) => n.service === 'region' && n.region === regionId);
}

/** Nhiệm vụ cốt truyện do NPC này giao: chưa xong trước (nhận được → còn khóa), đã xong xếp cuối. */
export function stationStory(content: Content, c: StoryActor, npc: NpcDef): StationQuest[] {
  if (!npc.storyId) return [];
  const order: Record<StoryStatus, number> = { available: 0, need_level: 1, need_prereq: 2, done: 3 };
  return content.story.quests
    .filter((q) => q.giver === npc.storyId)
    .map((quest) => ({ quest, status: storyStatus(content, c, quest) }))
    .sort((a, b) => order[a.status] - order[b.status]);
}

/** Hợp đồng vùng NPC này nhận giao: mẫu của vùng chia vòng tròn cho các NPC trạm cùng vùng. */
export function stationContracts(content: Content, npc: NpcDef): QuestsConfig['templates'] {
  if (!npc.region) return [];
  const peers = stationNpcs(content, npc.region);
  const i = Math.max(0, peers.findIndex((p) => p.id === npc.id));
  return content.quests.templates.filter((t) => t.regions.includes(npc.region!)).filter((_, k) => k % peers.length === i);
}
