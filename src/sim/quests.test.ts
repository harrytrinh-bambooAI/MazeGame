import { getContent, type QuestDifficulty } from '@/content';
import { Rng } from '@/core/rng';
import { baseStats } from '@/domain/character/stats';
import { Bot } from './bot';
import { generateMaze } from './maze/generate';
import { REGION_MAZE_PARAMS } from './maze/params';
import { buildQuestPlans, decodeQuests, encodeQuests, pickQuests } from './quests';
import { resolveLevel } from './resolveLevel';
import type { SimEvent } from './types';
import { World } from './world';

const content = getContent();
const TEMPLATES = ['light_maze', 'rescue', 'treasure', 'supplies', 'hunt_elite'];
const DIFFS: QuestDifficulty[] = ['medium', 'hard', 'very_hard'];

describe('nhiệm vụ phụ', () => {
  it('mã hóa id màn ↔ danh sách nhiệm vụ', () => {
    const specs = [{ templateId: 'rescue', difficulty: 'hard' as const }];
    expect(decodeQuests(encodeQuests(specs).slice(3))).toEqual(specs);
    const r = resolveLevel(content, `gen:forest:x${encodeQuests(specs)}`, 3);
    expect(r.level.quests?.[0]?.templateId).toBe('rescue');
    expect(r.level.spawns.filter((s) => s.kind === 'cage')).toHaveLength(2);
  });

  it('không lặp loại vừa hoàn thành', () => {
    const r = new Rng('p');
    for (let i = 0; i < 50; i++) expect(pickQuests(content, 'forest', r, 'medium', 2, ['rescue']).map((q) => q.templateId)).not.toContain('rescue');
  });

  it('MAZE-01 với nhiệm vụ: 300 mê cung (mọi mẫu × độ khó) đều giải được, đủ vật thể', () => {
    for (let i = 0; i < 300; i++) {
      const specs = [
        { templateId: TEMPLATES[i % 5]!, difficulty: DIFFS[i % 3]! },
        { templateId: TEMPLATES[(i + 2) % 5]!, difficulty: DIFFS[(i + 1) % 3]! },
      ];
      const quests = buildQuestPlans(content, specs);
      const g = generateMaze({ id: 'q', regionId: 'forest', seed: `q-${i}`, level: 3, params: REGION_MAZE_PARAMS.forest!, quests });
      expect(g.report.errors).toEqual([]);
      for (const q of quests) {
        const objs = g.level.spawns.filter((s) => s.questId === q.id && s.kind !== 'enemy');
        if (q.templateId === 'hunt_elite') expect(g.level.spawns.filter((s) => s.questId === q.id && s.elite).length).toBe(q.target);
        else expect(objs.length).toBeGreaterThanOrEqual(q.target);
      }
    }
  });

  it.each(TEMPLATES.flatMap((t) => DIFFS.map((d) => [t, d] as const)))('bot hoàn thành %s (%s) rồi thoát', (templateId, difficulty) => {
    const quests = buildQuestPlans(content, [{ templateId, difficulty }]);
    const g = generateMaze({ id: 'q', regionId: 'forest', seed: `bot-${templateId}-${difficulty}`, level: 4, params: REGION_MAZE_PARAMS.forest!, quests });
    const w = new World(g.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 5) });
    const bot = new Bot(w);
    const seen: SimEvent['type'][] = [];
    let done = false;
    for (let t = 0; t < 60 * 60 * 12 && !done; t++) {
      w.step(bot.input());
      for (const e of w.drainEvents()) {
        seen.push(e.type);
        if (e.type === 'exitReached') done = true;
      }
    }
    expect(seen).toContain('questComplete');
    expect(done).toBe(true);
  });
});
