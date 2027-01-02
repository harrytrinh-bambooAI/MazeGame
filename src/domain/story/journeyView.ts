// IN-27: dữ liệu thuần cho màn Chọn hành trình (đường vùng, thẻ "Chơi tiếp", thẻ phụ). Chỉ đọc content + cờ nhân vật, không luật mới.
import type { Content, StoryQuest } from '@/content';
import { missingPrereqs, storyDone, storyStatus, type StoryActor, type StoryStatus } from './story';
import type { BossDiff } from './bossDifficulty';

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

/** Hình thẻ nhiệm vụ đội trong `ui/modes/` (TECH-103 mục 3.1). */
export const coopCardArt = (questId: string): string => (questId === 'coop_forest' ? 'coop_card' : `${questId}_card`);

/** Nhiệm vụ phụ: trạng thái hiển thị + lý do khoá (cấp / nhiệm vụ cần làm trước). */
export function sideRows(content: Content, c: StoryActor, regionId: string, coop: boolean | ReadonlySet<string> = false) {
  const team = content.coopQuests.filter((q) => q.region === regionId && (typeof coop === 'boolean' ? coop : coop.has(q.id)));
  // PD-618a: thẻ quest đội («Hai Đèn») chỉ hiện khi cờ coop bật, ở đúng vùng; làm lại được (PD-616) nên đã xong vẫn bấm được.
  return [...sideQuests(content, regionId), ...team].map((q) => {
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

/** E2-8 (SPEC-093-D2 §5c): một mục trong dòng thưởng. `sure` = chắc chắn; không chắc = "có thể có" (hiện mờ, không có xác suất). */
export interface RewardChip {
  kind: 'gold' | 'exp' | 'item' | 'book' | 'potion';
  sure: boolean;
  n: number;
  /** Món đồ: độ hiếm thấp nhất được bảo đảm (chip chắc) — id trong rarities.json. */
  rarity?: string;
}
export type RewardTarget = { kind: 'side'; quest: StoryQuest } | { kind: 'boss'; regionId: string; difficulty: BossDiff; level: number };

/** Độ hiếm thấp nhất có trọng số > 0 trong các bảng (theo `tier` của rarities.json). */
const lowestRarity = (content: Content, tables: readonly Readonly<Record<string, number>>[]): string | undefined => {
  const have = new Set(tables.flatMap((t) => Object.entries(t).filter(([, w]) => w > 0).map(([id]) => id)));
  return content.rarities.find((r) => have.has(r.id))?.id;
};

/** Dòng thưởng ở khung chọn nhiệm vụ phụ / độ khó boss: mọi số đọc từ story.json + loot.json (không viết tay). Rỗng khi không có gì để hiện. */
export function rewardRowOf(content: Content, c: StoryActor, target: RewardTarget): RewardChip[] {
  const loot = content.loot;
  const live = loot.lootLive ? loot.live : undefined;
  const out: RewardChip[] = [];
  if (target.kind === 'side') {
    const q = target.quest;
    const g = q.grants;
    // Quest đội: EXP/vàng theo cấp bé lúc nhận (PD-617), số trong JSON chỉ giữ chỗ → không hiện số sai.
    if (!('flag' in q)) out.push({ kind: 'gold', sure: true, n: q.gold }, { kind: 'exp', sure: true, n: q.exp });
    const stacks = Object.keys(g.stacks ?? {});
    const sureItems = (g.gear?.slots.length ?? 0) + (g.milestone ? g.milestone.set.length + g.milestone.other.length : 0) + (g.chest ? 1 : 0);
    const rars = [g.gear?.rarity, g.milestone?.rarity, g.chest?.rarity].filter((r): r is string => !!r);
    const elite = q.stages.some((s) => s.type === 'elite');
    const eTier = elite && live ? live.elite.medium : undefined;
    const n = sureItems + (eTier?.min ?? 0);
    if (n > 0) {
      const low = lowestRarity(content, [...rars.map((r) => ({ [r]: 1 })), ...(eTier ? [eTier.w] : [])]);
      out.push({ kind: 'item', sure: true, n, ...(low ? { rarity: low } : {}) });
    }
    if (eTier ? eTier.bonusChance > 0 : elite && loot.sources.elite!.equipChance > 0) out.push({ kind: 'item', sure: false, n: 1 });
    const bookSure = (g.pages ?? 0) > 0 || stacks.includes('page:skill');
    if (bookSure) out.push({ kind: 'book', sure: true, n: g.pages ?? 1 });
    else if (elite && live && live.page.elite > 0) out.push({ kind: 'book', sure: false, n: 1 });
    if (stacks.some((k) => k.startsWith('use:'))) out.push({ kind: 'potion', sure: true, n: Object.entries(g.stacks ?? {}).filter(([k]) => k.startsWith('use:')).reduce((s, [, v]) => s + v, 0) });
    else if (elite && loot.sources.elite!.consumableChance > 0) out.push({ kind: 'potion', sure: false, n: 1 });
    return out;
  }
  const region = content.regionById.get(target.regionId);
  if (!region?.levelRange) return out;
  const b = loot.boss;
  const lv = Math.max(region.levelRange[0], Math.min(region.levelRange[1], Math.round(target.level)));
  const bd = content.quests.difficulties.find((d) => d.id === target.difficulty);
  const first = !region.bossId || !c.flags[`boss:${region.bossId}`];
  out.push(
    { kind: 'gold', sure: true, n: Math.round((b.gold.base + b.gold.perLevel * (lv - 1)) * (bd?.goldMul ?? 1) * (live?.goldMultiplier ?? 1)) },
    { kind: 'exp', sure: true, n: Math.round(Math.round((b.exp.base + b.exp.perLevel * (lv - 1)) * (bd?.rewardMul ?? 1)) * (live?.bossExpMultiplier ?? 1)) },
  );
  if (live) {
    const t = first ? live.bossFirst[target.difficulty]! : live.bossRepeat[target.difficulty]!;
    const low = lowestRarity(content, [...(t.first && t.min === 1 ? [t.first] : t.first ? [t.first, t.w] : [t.w])]);
    out.push({ kind: 'item', sure: true, n: t.min, ...(low ? { rarity: low } : {}) });
    if (t.bonusChance > 0) out.push({ kind: 'item', sure: false, n: 1 });
    if (first ? live.page.bossFirst > 0 : live.page.bossRepeat > 0) out.push({ kind: 'book', sure: first, n: first ? live.page.bossFirst : 1 });
  } else {
    out.push({ kind: 'item', sure: true, n: 1 });
    if (b.bonusEquipChance > 0) out.push({ kind: 'item', sure: false, n: 1 });
  }
  if (loot.sources.boss!.consumableChance > 0) out.push({ kind: 'potion', sure: false, n: 1 });
  return out;
}
