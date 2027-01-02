// Tra màn theo id: màn làm tay trong content ("forest_01") hoặc mê cung sinh ngẫu nhiên ("gen:<vùng>:<seed>").
import { PRACTICE_ID, practiceLevel } from './practice';
import type { Content } from '@/content';
import { clampEnemyLevel } from '@/domain/combat/enemyStats';
import { parseAsciiLevel, type LevelDef } from './level';
import { bossArena } from './bossArenas';
import { HOLD_PREFIX, holdLevel } from './holdMap';
import { quizLevel } from './quizMap';
import { villageLevel, VILLAGE_ID, type VillageVisitor } from './village';
import { generateMaze } from './maze/generate';
import { buildQuestPlans, buildStoryPlans, decodeQuests, type QuestPlan } from './quests';
import { REGION_MAZE_PARAMS } from './maze/params';
import { generateRaceTrack, quickMazeParams, RACE_TRACKS } from './maze/race';
import { partyScaleRow } from './party';
import { CART_REGIONS, holdModeOf, isQuizLevel, type RaceKind } from '@/domain/race';

export interface ResolvedLevel {
  level: LevelDef;
  name: string;
  generated: boolean;
}

export const genLevelId = (regionId: string, seed: string) => `gen:${regionId}:${seed}`;

/** Id phòng boss theo độ khó đã chọn (Trung bình = id gốc). */
export const bossLevelId = (regionId: string, difficulty: string) => (difficulty === 'hard' || difficulty === 'very_hard' ? `boss:${regionId}|d=${difficulty}` : `boss:${regionId}`);

/**
 * `who`: người chơi vào màn — làng dùng để chọn NPC trạm vùng/trang trí theo tiến độ.
 * `partyN`: số người lúc dựng màn (1–6, mặc định 1): mê cung sinh ngẫu nhiên to hơn/nhiều quái hơn/lối rộng hơn theo `combat.partyScale[n]`.
 * Cùng id + cùng seed + n = 1 cho đúng màn cũ; màn làm tay, làng và phòng boss không đổi bố cục (boss/quái tự nhân chỉ số ở `World`).
 */
export function resolveLevel(content: Content, levelId: string, playerLevel: number, who?: VillageVisitor, partyN = 1): ResolvedLevel {
  if (levelId === PRACTICE_ID) return { level: practiceLevel(), name: 'Phòng Thử', generated: false };
  if (levelId === VILLAGE_ID) return { level: villageLevel(content, who), name: content.regionById.get(VILLAGE_ID)?.name ?? 'Làng Đom Đóm', generated: false };
  const hand = content.levels.get(levelId);
  if (hand) return { level: parseAsciiLevel(hand.id, hand.regionId, hand.level, hand.rows), name: hand.name, generated: false };
  // `boss:<vùng>[|s=<nhiệm vụ>][|d=hard|very_hard]` — d = biến thể độ khó cao (Hành trình chọn Khó / Rất khó).
  const boss = /^boss:([a-z_]+)(?:\|s=([A-Za-z0-9_-]+))?(?:\|d=(hard|very_hard))?$/.exec(levelId);
  if (boss) {
    const region = content.regionById.get(boss[1]!);
    const arena = region?.levelRange ? bossArena(region.id, region.levelRange[1]) : null;
    if (!arena) throw new Error(`Không có phòng boss: ${levelId}`);
    if (boss[2]) {
      // Chuỗi Canh đèn: đấu trường ký ức với hình vọng boss (không đánh lại người canh đèn thật).
      if (boss[2].startsWith('SQ-CANH')) {
        for (const s of arena.level.spawns) if (s.kind === 'boss') s.data = { ...s.data, echo: boss[2] };
        arena.name = `Đấu trường ký ức · ${arena.name.split(' · ')[0]}`;
      }
      const plans = buildStoryPlans(content, boss[2]);
      placeInArena(arena.level, plans);
      arena.level.id = levelId;
      arena.level.quests = plans;
    }
    if (boss[3]) {
      for (const s of arena.level.spawns) if (s.kind === 'boss') s.data = { ...s.data, diff: boss[3] };
      arena.level.id = levelId;
      arena.name = `${arena.name} · ${boss[3] === 'hard' ? 'Khó' : 'Rất khó'}`;
    }
    return { level: arena.level, name: arena.name, generated: false };
  }
  if (isQuizLevel(levelId)) {
    if (!/^quiz:crystal_mine:[A-Za-z0-9-]+$/.test(levelId)) throw new Error(`Màn không tồn tại: ${levelId}`);
    return { level: quizLevel(levelId), name: '🧩 Đố Vui', generated: false };
  }
  if (levelId.startsWith(HOLD_PREFIX)) {
    const h = /^hold:(?:gate|lamp):([a-z_]+):[A-Za-z0-9-]+$/.exec(levelId);
    const region = h ? content.regionById.get(h[1]!) : undefined;
    if (!region?.levelRange) throw new Error(`Màn không tồn tại: ${levelId}`);
    return { level: holdLevel(levelId, region.id, clampEnemyLevel(region, playerLevel)), name: holdModeOf(levelId) === 'lamp' ? `💡 ${region.name} · Giữ Đèn` : `🏰 ${region.name} · Giữ Cổng`, generated: false };
  }
  const short = resolveShortRun(content, levelId, playerLevel);
  if (short) return short;
  const m = /^gen:([a-z_]+):([^|]+)(?:\|q=([^|]*))?(?:\|s=([A-Za-z0-9_-]+))?$/.exec(levelId);
  const region = m ? content.regionById.get(m[1]!) : undefined;
  const params = m ? REGION_MAZE_PARAMS[m[1]!] : undefined;
  if (!m || !region?.levelRange || !params) throw new Error(`Màn không tồn tại: ${levelId}`);
  const level = clampEnemyLevel(region, playerLevel);
  const quests = m[4] ? buildStoryPlans(content, m[4]) : buildQuestPlans(content, decodeQuests(m[3]));
  // PD-634: một mình có trần quái theo vùng (data `soloEnemyCap`) qua đúng đường trần của nhóm; hàng n = 1 là hàng đơn vị nên chỉ trần đổi.
  const soloCap = partyN > 1 ? undefined : content.combat.soloEnemyCap[region.id];
  const party = partyN > 1 ? partyScaleRow(content.combat, partyN) : soloCap ? { ...partyScaleRow(content.combat, 1), enemyCapLevel: soloCap } : undefined;
  const g = generateMaze({ id: levelId, regionId: region.id, seed: m[2]!, level, params, quests, party });
  const story = m[4] ? content.storyById.get(m[4]) : undefined;
  return { level: g.level, name: story ? `${region.name} · ${story.title}` : `${region.name} · Mê cung #${m[2]!.slice(0, 4).toUpperCase()}`, generated: true };
}

/** `quick:<vùng>:<seed>` (mê cung 4×4 ô lớn, không hợp đồng con) · `race:<vùng>:<1..3>[|t=trap|cart]` (đường cố định theo số đường). */
function resolveShortRun(content: Content, levelId: string, playerLevel: number): ResolvedLevel | null {
  const q = /^quick:([a-z_]+):([A-Za-z0-9-]+)$/.exec(levelId);
  const r = q ? null : /^race:([a-z_]+):([1-9])(?:\|t=(trap|cart))?$/.exec(levelId);
  const m = q ?? r;
  if (!m) return null;
  const region = content.regionById.get(m[1]!);
  const params = REGION_MAZE_PARAMS[m[1]!];
  if (!region?.levelRange || !params) throw new Error(`Màn không tồn tại: ${levelId}`);
  const level = clampEnemyLevel(region, playerLevel);
  if (q) {
    const g = generateMaze({ id: levelId, regionId: region.id, seed: `quick-${m[2]!}`, level, params: quickMazeParams(params) });
    return { level: g.level, name: `⏱ ${region.name} · Nhanh`, generated: true };
  }
  const track = Number(m[2]);
  if (track > RACE_TRACKS) throw new Error(`Màn không tồn tại: ${levelId}`);
  const kind = (m[3] ?? 'race') as RaceKind;
  if (kind === 'cart' && !CART_REGIONS.includes(region.id)) throw new Error(`Màn không tồn tại: ${levelId}`);
  const t = generateRaceTrack({ id: levelId, regionId: region.id, track: String(track), level, kind });
  const label = kind === 'trap' ? '⚡ · Hành lang bẫy' : kind === 'cart' ? '🛤️ · Xe mỏ tốc hành' : '🏁 · Đường đua';
  const [icon, title] = label.split(' · ');
  return { level: t.level, name: `${icon} ${region.name} · ${title} ${track}`, generated: true };
}

/** Phòng boss làm tay không có bộ sinh: đặt vật thể "điểm tương tác" của các bước phụ ở vài ô nền cố định. */
function placeInArena(level: LevelDef, plans: QuestPlan[]) {
  const g = level.grid;
  const taken = new Set(level.spawns.map((s) => `${s.tx},${s.ty}`));
  const spots: [number, number][] = [[3, 2], [g.w - 4, 2], [3, 7], [g.w - 4, 7], [8, 3], [g.w - 9, 3]];
  const free = () => spots.filter(([x, y]) => !g.isSolid(x, y) && !taken.has(`${x},${y}`));
  for (const q of plans) {
    if (q.templateId === 'st_boss') continue;
    if (q.templateId !== 'st_visit') throw new Error(`Bước ${q.templateId} không đặt được trong phòng boss`);
    for (let i = 0; i < q.target; i++) {
      const spot = free()[0];
      if (!spot) throw new Error('Phòng boss hết chỗ đặt điểm tương tác');
      taken.add(`${spot[0]},${spot[1]}`);
      level.spawns.push({ id: `beacon_${q.id}_${i}`, kind: 'beacon', tx: spot[0], ty: spot[1], questId: q.id, data: { label: q.goal, mark: q.mark ?? 'visit' } });
    }
  }
}

/** Vùng của màn (để tải đúng bundle ảnh trước khi sinh). */
export function levelRegion(content: Content, levelId: string): string {
  if (levelId === VILLAGE_ID) return 'village';
  return content.levels.get(levelId)?.regionId ?? /^(?:gen|boss|quick|race|hold:gate|hold:lamp|quiz):([a-z_]+)/.exec(levelId)?.[1] ?? 'forest';
}
