// US-M4X-34: "▶ Chơi tiếp" sau màn thắng mở mê cung phụ mới của CHÍNH vùng vừa chơi (không luôn về Rừng),
// để bé sau game chơi lại mê cung phụ mọi vùng. Vùng chưa mở / không có quái → Rừng.
import type { Content } from '@/content';

export function replayRegionOf(content: Content, levelId: string | null | undefined, unlocked: readonly string[]): string {
  const id = levelId ?? '';
  const m = /^(?:gen|boss|quick|race):([a-z0-9_]+)/.exec(id);
  const regionId = m?.[1] ?? content.levels.get(id)?.regionId;
  return regionId && content.regionById.get(regionId)?.levelRange && unlocked.includes(regionId) ? regionId : 'forest';
}
