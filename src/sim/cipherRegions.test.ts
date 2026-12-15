// TC-M4MINE-CIPHER-1 / TC-M4GEAR-CIPHER-1 (PD-452): mẫu "Giải mật mã cổ" (`cipher`) dùng chung Mỏ / Thành Cổ / Lâu Đài.
// Trung bình ghép đúng 3 biểu tượng mới mở phòng phụ (rương); thiếu thì chưa mở. Khó / Rất khó giữ như cũ (nhiều ký hiệu hơn;
// Rất khó thêm bước xoay theo thứ tự). Cùng cách làm với src/sim/castleQuests.test.ts (Lâu Đài), không chạy bot.
import { getContent, type QuestDifficulty } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { generateMaze } from './maze/generate';
import { REGION_MAZE_PARAMS } from './maze/params';
import { buildQuestPlans, type QuestPlan } from './quests';
import type { Spawn } from './level';
import { center as cellCenter, World } from './world';

const content = getContent();
const NO = { mx: 0, my: 0, attack: false, interact: false };

const REGIONS = [
  ['TC-M4MINE-CIPHER-1', 'crystal_mine', 'Mỏ Pha Lê'],
  ['TC-M4GEAR-CIPHER-1', 'gear_citadel', 'Thành Cổ'],
] as const;

function gen(regionId: string, difficulty: QuestDifficulty) {
  const quests = buildQuestPlans(content, [{ templateId: 'cipher', difficulty }]);
  const level = content.regionById.get(regionId)!.levelRange![0];
  const g = generateMaze({ id: 'q', regionId, seed: `cx-${regionId}-${difficulty}`, level, params: REGION_MAZE_PARAMS[regionId]!, quests });
  expect(g.report.errors).toEqual([]);
  return { quests, level: g.level, lv: level };
}
function play(regionId: string, difficulty: QuestDifficulty) {
  const { quests, level, lv } = gen(regionId, difficulty);
  const w = new World(level, content, { seed: 'cx', heroStats: { ...baseStats(content.classes.get('guardian')!, content.progression, lv), hp: 99_999 } });
  return { quests, w };
}
const stageSpawns = (level: { spawns: Spawn[] }, q: QuestPlan) => level.spawns.filter((s) => s.questId === q.id);
const state = (w: World, q: QuestPlan) => w.quests.find((x) => x.id === q.id)!;
/** Đứng trên vật rồi bấm E (đi qua = nhặt). */
function use(w: World, s: Spawn) {
  w.hero.pos = { ...cellCenter(s) };
  w.hero.prev = { ...w.hero.pos };
  for (let i = 0; i < 4; i++) {
    w.hero.hp = w.hero.maxHp;
    w.step({ ...NO, interact: i === 0 });
    w.drainEvents();
  }
}

describe('Mật mã cổ (cipher) ở Mỏ / Thành Cổ · PD-452', () => {
  it('mẫu cipher có mặt ở Mỏ và Thành Cổ', () => {
    const t = content.quests.templates.find((x) => x.id === 'cipher')!;
    for (const [, r] of REGIONS) expect(t.regions).toContain(r);
  });

  it.each(REGIONS)('%s · %s (%s) Trung bình: ghép đúng 3 biểu tượng; thiếu thì phòng phụ chưa mở, đủ 3 mới mở', (_tc, region) => {
    const { quests, w } = play(region, 'medium');
    expect(quests.map((q) => q.templateId)).toEqual(['st_clue', 'st_treasure']);
    const [clue, chest] = quests as [QuestPlan, QuestPlan];
    expect(clue.target).toBe(3);
    expect(chest.after).toEqual([clue.id]);
    const clues = stageSpawns(w.level, clue).filter((s) => s.kind === 'clue');
    expect(clues).toHaveLength(3);
    use(w, clues[0]!);
    use(w, clues[1]!);
    expect(state(w, clue).progress).toBe(2);
    expect(state(w, chest).revealed).toBe(false);
    use(w, clues[2]!);
    expect(state(w, clue).progress).toBe(3);
    expect(state(w, chest).revealed).toBe(true);
  });

  it.each(REGIONS)('%s · %s (%s) Khó / Rất khó giữ như cũ: nhiều ký hiệu hơn; Rất khó thêm bước xoay 3 nút theo thứ tự', (_tc, region) => {
    const m = gen(region, 'medium').quests;
    const h = gen(region, 'hard').quests;
    expect(h.map((q) => q.templateId)).toEqual(['st_clue', 'st_treasure']);
    expect(h[0]!.target).toBeGreaterThan(m[0]!.target);
    const v = gen(region, 'very_hard').quests;
    expect(v.map((q) => q.templateId)).toEqual(['st_clue', 'st_sequence', 'st_treasure']);
    expect(v[1]).toMatchObject({ mark: 'dial', target: 3, after: [v[0]!.id] });
  });
});
