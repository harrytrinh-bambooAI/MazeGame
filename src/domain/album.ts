// Đợt 3A (thuần trang trí, không chỉ số): Sổ Quái dán tem + chặng "lớn lên" của pet. Hàm thuần theo bản ghi nhân vật.
import type { Content } from '@/content';
import type { CharacterRecord } from './records';

type CharLike = Pick<CharacterRecord, 'flags'> & Partial<Pick<CharacterRecord, 'kills' | 'eliteKills' | 'petDeeds'>>;

export type StickerKind = 'monster' | 'boss';

export interface Sticker {
  id: string;
  kind: StickerKind;
  /** Mã loài (enemies.json) hoặc mã boss. */
  refId: string;
  name: string;
  regionId: string;
  /** Nhóm atlas (`creep_*`, `boss_*`). */
  atlas: string;
  /** Hành vi tấn công → hình vùng cam trong tranh gợi ý. */
  behavior: string;
  have: number;
  need: number;
  unlocked: boolean;
  /** Tem viền vàng (quái): đã hạ đủ tinh anh. */
  gold: boolean;
  goldHave: number;
  goldNeed: number;
}

export function monsterSticker(content: Content, c: CharLike, enemyId: string): Sticker | null {
  const e = content.enemies.get(enemyId);
  if (!e) return null;
  const { normalKills, eliteKills } = content.album.stickers;
  const have = Math.min(c.kills?.[enemyId] ?? 0, normalKills);
  const goldHave = Math.min(c.eliteKills?.[enemyId] ?? 0, eliteKills);
  return {
    id: `m_${e.id}`,
    kind: 'monster',
    refId: e.id,
    name: e.name,
    regionId: e.regionId ?? '',
    atlas: e.atlas ?? '',
    behavior: e.behavior,
    have,
    need: normalKills,
    unlocked: have >= normalKills,
    gold: goldHave >= eliteKills,
    goldHave,
    goldNeed: eliteKills,
  };
}

/** Tem boss "mắt xanh": có khi đã thanh tẩy boss (cờ `boss:<id>`). */
export function bossSticker(content: Content, c: CharLike, regionId: string): Sticker | null {
  const r = content.regionById.get(regionId);
  if (!r?.bossId) return null;
  const done = !!c.flags[`boss:${r.bossId}`];
  const need = content.album.stickers.bossPurify;
  return {
    id: `b_${r.bossId}`,
    kind: 'boss',
    refId: r.bossId,
    name: r.bossName ?? r.bossId,
    regionId,
    atlas: `boss_${r.bossId}`,
    behavior: r.bossId === 'eclipse_dragon' ? 'dive' : 'slam',
    have: done ? need : 0,
    need,
    unlocked: done,
    gold: false,
    goldHave: 0,
    goldNeed: 0,
  };
}

/** Các tem của một vùng: quái theo thứ tự dữ liệu rồi boss cuối. */
export function regionStickers(content: Content, c: CharLike, regionId: string): Sticker[] {
  const out: Sticker[] = [];
  for (const e of content.enemies.values()) {
    if (e.regionId !== regionId) continue;
    const s = monsterSticker(content, c, e.id);
    if (s) out.push(s);
  }
  const b = bossSticker(content, c, regionId);
  if (b) out.push(b);
  return out;
}

export function albumRegions(content: Content): string[] {
  return content.regions.filter((r) => r.bossId).map((r) => r.id);
}

export function albumTotals(content: Content, c: CharLike): { owned: number; total: number } {
  let owned = 0;
  let total = 0;
  for (const r of albumRegions(content)) for (const s of regionStickers(content, c, r)) (total++, s.unlocked && owned++);
  return { owned, total };
}

/** Hình vùng cam của đòn báo trước (để vẽ tranh gợi ý). */
export type TelegraphShape = 'line' | 'circle' | 'cone';
const SHAPE: Record<string, TelegraphShape> = { slam: 'circle', lob: 'circle', burrow: 'circle', support: 'circle', fan: 'cone' };
export const telegraphShape = (behavior: string): TelegraphShape => SHAPE[behavior] ?? 'line';

/** Đếm một lần hạ quái (gọi từ lệnh nhận thưởng — đã chống trùng theo khóa nguồn). Trả bản vá nhân vật. */
export function killPatch(c: CharLike, enemyId: string, elite: boolean): Pick<CharacterRecord, 'kills'> & Partial<Pick<CharacterRecord, 'eliteKills'>> {
  const kills = { ...(c.kills ?? {}), [enemyId]: (c.kills?.[enemyId] ?? 0) + 1 };
  if (!elite) return { kills };
  return { kills, eliteKills: { ...(c.eliteKills ?? {}), [enemyId]: (c.eliteKills?.[enemyId] ?? 0) + 1 } };
}

// ---------------------------------------------------------------- Tí Tách lớn lên

export const PET_MAX_STAGE = 3;

/** Chặng 0–3 theo điểm chiến công của pet. */
export function petStageOf(content: Content, points: number): number {
  const at = content.album.petGrowth.stageAt;
  return at.filter((n) => points >= n).length;
}

export function petStage(content: Content, c: CharLike, petId: string | null | undefined): number {
  return petId ? petStageOf(content, c.petDeeds?.[petId] ?? 0) : 0;
}

/** Điểm còn thiếu tới chặng kế (null = đã đủ 3 chặng). */
export function petNextAt(content: Content, points: number): number | null {
  return content.album.petGrowth.stageAt.find((n) => points < n) ?? null;
}

export function petPointsFor(content: Content, kind: 'boss' | 'quest'): number {
  return kind === 'boss' ? content.album.petGrowth.bossPoints : content.album.petGrowth.questPoints;
}
