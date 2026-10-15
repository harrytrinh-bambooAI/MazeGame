// Chọn & mã hóa nhiệm vụ phụ cho một màn (thuần, dùng chung cho App và sim).
import type { Content, QuestDifficulty } from '@/content';
import type { Rng } from '@/core/rng';

export interface QuestSpec {
  templateId: string;
  difficulty: QuestDifficulty;
}

/** Mã hóa / đọc danh sách nhiệm vụ trong id màn: "gen:forest:<seed>|q=light_maze.medium,rescue.hard". */
export function encodeQuests(specs: QuestSpec[]): string {
  return specs.length ? `|q=${specs.map((s) => `${s.templateId}.${s.difficulty}`).join(',')}` : '';
}
export function decodeQuests(text: string | undefined): QuestSpec[] {
  if (!text) return [];
  return text
    .split(',')
    .map((x) => x.split('.'))
    .filter((p) => p.length === 2)
    .map(([templateId, difficulty]) => ({ templateId: templateId!, difficulty: difficulty as QuestDifficulty }));
}

/** Chọn 1–3 nhiệm vụ phụ ngẫu nhiên cho vùng, không lặp loại vừa hoàn thành (Input 11.1). */
export function pickQuests(
  content: Content,
  regionId: string,
  rng: Rng,
  difficulty: QuestDifficulty,
  count: number,
  avoid: readonly string[] = [],
): QuestSpec[] {
  const pool = content.quests.templates.filter((t) => t.regions.includes(regionId));
  const fresh = pool.filter((t) => !avoid.includes(t.id));
  const src = rng.shuffle([...(fresh.length >= count ? fresh : pool)]);
  return src.slice(0, count).map((t) => ({ templateId: t.id, difficulty }));
}
