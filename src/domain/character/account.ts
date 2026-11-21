// Tóm tắt "tài khoản" người chơi cho màn chọn người chơi: cấp, EXP, tiến độ cốt truyện, boss đã thanh tẩy,
// trang bị đang mặc, thời gian chơi và điểm lưu (mê cung đang dở hoặc làng). Hàm thuần trên CharacterView.
import type { Content } from '@/content';
import type { CharacterView } from '../commands/types';
import { storyDone } from '../story/story';
import { expToNext } from './progression';

export interface AccountSummary {
  expPct: number;
  mainDone: number;
  mainTotal: number;
  sideDone: number;
  bosses: number;
  bossTotal: number;
  /** Vùng xa nhất đã mở. */
  frontier: string;
  equipped: number;
  slots: number;
  /** Độ hiếm cao nhất đang mặc (tên + màu), null nếu chưa mặc gì. */
  bestRarity: { name: string; color: string } | null;
  playMs: number;
  lastPlayedAt: number;
  /** Điểm lưu: mê cung đang dở (vào lại ở trạm sạc gần nhất) hoặc làng. */
  savePoint: { kind: 'maze' | 'village'; place: string; at: number };
}

/** Tên nơi chơi từ id màn: "gen:<vùng>:<seed>|s=…", "boss:<vùng>", màn làm sẵn, "village". */
export function placeName(content: Content, levelId: string): string {
  const id = levelId.split('|')[0]!;
  const [kind, region] = id.split(':');
  if (kind === 'gen' && region) return `${content.regionById.get(region)?.name ?? region} · mê cung`;
  if (kind === 'boss' && region) {
    const r = content.regionById.get(region);
    return r?.lairName ?? `Phòng boss ${r?.name ?? region}`;
  }
  return content.levels.get(id)?.name ?? content.regionById.get(id)?.name ?? id;
}

export function accountSummary(content: Content, view: CharacterView): AccountSummary {
  const c = view.character;
  const quests = content.story.quests;
  const main = quests.filter((q) => q.kind === 'main');
  const bossRegions = content.regions.filter((r) => r.bossId);
  const need = c.level >= content.progression.maxLevel ? 0 : expToNext(content.progression, c.level);
  const frontier = [...content.regions].filter((r) => c.unlockedRegions.includes(r.id) && r.levelRange).sort((a, b) => b.index - a.index)[0];
  let best: AccountSummary['bestRarity'] = null;
  let bestIdx = -1;
  let equipped = 0;
  for (const id of Object.values(c.equipment)) {
    const it = id ? view.items.get(id) : undefined;
    if (!it) continue;
    equipped++;
    const idx = content.rarities.findIndex((r) => r.id === it.rarity);
    if (idx > bestIdx) {
      bestIdx = idx;
      const r = content.rarities[idx]!;
      best = { name: r.name, color: r.color };
    }
  }
  const maze = view.mazes.get('active');
  return {
    expPct: need > 0 ? Math.min(1, c.exp / need) : 1,
    mainDone: main.filter((q) => storyDone(content, c, q)).length,
    mainTotal: main.length,
    sideDone: quests.filter((q) => q.kind === 'side' && storyDone(content, c, q)).length,
    bosses: bossRegions.filter((r) => c.flags[`boss:${r.bossId}`]).length,
    bossTotal: bossRegions.length,
    frontier: frontier?.name ?? '',
    equipped,
    slots: content.slots.length,
    bestRarity: best,
    playMs: c.playMs ?? 0,
    lastPlayedAt: Math.max(c.updatedAt, maze?.updatedAt ?? 0),
    savePoint: maze
      ? { kind: 'maze', place: placeName(content, maze.levelId), at: maze.updatedAt }
      : { kind: 'village', place: content.regionById.get('village')?.name ?? 'Làng', at: c.updatedAt },
  };
}
