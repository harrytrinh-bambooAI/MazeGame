// Tra màn theo id: màn làm tay trong content ("forest_01") hoặc mê cung sinh ngẫu nhiên ("gen:<vùng>:<seed>").
import type { Content } from '@/content';
import { clampEnemyLevel } from '@/domain/combat/enemyStats';
import { parseAsciiLevel, type LevelDef } from './level';
import { bossArena } from './bossArenas';
import { villageLevel, VILLAGE_ID } from './village';
import { generateMaze } from './maze/generate';
import { buildQuestPlans, decodeQuests } from './quests';
import { REGION_MAZE_PARAMS } from './maze/params';

export interface ResolvedLevel {
  level: LevelDef;
  name: string;
  generated: boolean;
}

export const genLevelId = (regionId: string, seed: string) => `gen:${regionId}:${seed}`;

export function resolveLevel(content: Content, levelId: string, playerLevel: number): ResolvedLevel {
  if (levelId === VILLAGE_ID) return { level: villageLevel(), name: 'Làng Đom Đóm', generated: false };
  const hand = content.levels.get(levelId);
  if (hand) return { level: parseAsciiLevel(hand.id, hand.regionId, hand.level, hand.rows), name: hand.name, generated: false };
  const boss = /^boss:([a-z_]+)$/.exec(levelId);
  if (boss) {
    const region = content.regionById.get(boss[1]!);
    const arena = region?.levelRange ? bossArena(region.id, region.levelRange[1]) : null;
    if (!arena) throw new Error(`Không có phòng boss: ${levelId}`);
    return { level: arena.level, name: arena.name, generated: false };
  }
  const m = /^gen:([a-z_]+):([^|]+)(?:\|q=(.*))?$/.exec(levelId);
  const region = m ? content.regionById.get(m[1]!) : undefined;
  const params = m ? REGION_MAZE_PARAMS[m[1]!] : undefined;
  if (!m || !region?.levelRange || !params) throw new Error(`Màn không tồn tại: ${levelId}`);
  const level = clampEnemyLevel(region, playerLevel);
  const quests = buildQuestPlans(content, decodeQuests(m[3]));
  const g = generateMaze({ id: levelId, regionId: region.id, seed: m[2]!, level, params, quests });
  return { level: g.level, name: `${region.name} · Mê cung #${m[2]!.slice(0, 4).toUpperCase()}`, generated: true };
}

/** Vùng của màn (để tải đúng bundle ảnh trước khi sinh). */
export function levelRegion(content: Content, levelId: string): string {
  if (levelId === VILLAGE_ID) return 'village';
  return content.levels.get(levelId)?.regionId ?? /^(?:gen|boss):([a-z_]+)/.exec(levelId)?.[1] ?? 'forest';
}
