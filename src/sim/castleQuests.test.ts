// Lô 7 (Docs/qa/AUTOMATION-PLAN.md) · nhiệm vụ Lâu Đài Nhật–Nguyệt: Giải mật mã cổ (US-M4CASTLE-20), Vận chuyển ngọc năng lượng (US-M4CASTLE-21).
// Sinh mê cung Lâu Đài kèm hợp đồng, rồi làm từng bước trực tiếp (dịch bé tới vật, E / đi qua) — không chạy bot.
import { getContent, type QuestDifficulty } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { generateMaze } from './maze/generate';
import { REGION_MAZE_PARAMS } from './maze/params';
import { buildQuestPlans, type QuestPlan } from './quests';
import type { Spawn } from './level';
import { center as cellCenter, World } from './world';

const content = getContent();
const NO = { mx: 0, my: 0, attack: false, interact: false };

function gen(templateId: string, difficulty: QuestDifficulty, seed = `c7-${templateId}-${difficulty}`) {
  const quests = buildQuestPlans(content, [{ templateId, difficulty }]);
  const g = generateMaze({ id: 'q', regionId: 'sun_moon_castle', seed, level: 45, params: REGION_MAZE_PARAMS.sun_moon_castle!, quests });
  expect(g.report.errors).toEqual([]);
  return { quests, level: g.level };
}
function play(templateId: string, difficulty: QuestDifficulty) {
  const { quests, level } = gen(templateId, difficulty);
  const w = new World(level, content, { seed: 's7', heroStats: { ...baseStats(content.classes.get('guardian')!, content.progression, 45), hp: 99_999 } });
  return { quests, w };
}
const stageSpawns = (level: { spawns: Spawn[] }, q: QuestPlan) => level.spawns.filter((s) => s.questId === q.id);
const state = (w: World, q: QuestPlan) => w.quests.find((x) => x.id === q.id)!;
/** Đứng trên vật rồi bấm E (đi qua = nhặt). */
function use(w: World, s: Spawn, types: string[]) {
  w.hero.pos = { ...cellCenter(s) };
  w.hero.prev = { ...w.hero.pos };
  for (let i = 0; i < 4; i++) {
    w.hero.hp = w.hero.maxHp;
    w.step({ ...NO, interact: i === 0 });
    types.push(...w.drainEvents().map((e) => e.type));
  }
}

describe('Lô 7 · Giải mật mã cổ (cipher, Lâu Đài)', () => {
  it('TC-M4CASTLE-20-1 · Trung bình: ghép ký hiệu rồi mở phòng phụ; Khó: nhiều ký hiệu hơn ở nhiều phòng; Rất khó: thêm bước xoay theo thứ tự', () => {
    const m = gen('cipher', 'medium').quests;
    expect(m.map((q) => q.templateId)).toEqual(['st_clue', 'st_treasure']);
    expect(m[1]!.after).toEqual([m[0]!.id]);
    const h = gen('cipher', 'hard');
    expect(h.quests.map((q) => q.templateId)).toEqual(['st_clue', 'st_treasure']);
    expect(h.quests[0]!.target).toBeGreaterThan(m[0]!.target);
    // Manh mối nhiều phòng: các ký hiệu nằm rải ở các ô khác nhau, cách nhau ≥ 3 ô.
    const clues = stageSpawns(h.level, h.quests[0]!).filter((s) => s.kind === 'clue');
    expect(clues).toHaveLength(h.quests[0]!.target);
    for (let i = 0; i < clues.length; i++)
      for (let j = i + 1; j < clues.length; j++) expect(Math.hypot(clues[i]!.tx - clues[j]!.tx, clues[i]!.ty - clues[j]!.ty)).toBeGreaterThanOrEqual(3);
    const v = gen('cipher', 'very_hard').quests;
    expect(v.map((q) => q.templateId)).toEqual(['st_clue', 'st_sequence', 'st_treasure']);
    expect(v[1]).toMatchObject({ mark: 'dial', target: 3, after: [v[0]!.id] });
  });

  it('TC-M4CASTLE-20-1 · Rất khó: xoay đúng thứ tự mới mở phòng phụ; sai thứ tự thì làm lại từ số 1, phòng chưa mở', () => {
    const { quests, w } = play('cipher', 'very_hard');
    const [clue, seq, chest] = quests as [QuestPlan, QuestPlan, QuestPlan];
    const types: string[] = [];
    for (const s of stageSpawns(w.level, clue).filter((s) => s.kind === 'clue')) use(w, s, types);
    expect(state(w, clue).progress).toBe(clue.target);
    const nodes = stageSpawns(w.level, seq)
      .filter((s) => s.kind === 'node')
      .sort((a, b) => Number(a.data?.order) - Number(b.data?.order));
    expect(nodes).toHaveLength(3);
    // Sai: bật số 1 rồi số 3 → về 0, rương phòng phụ chưa hiện.
    use(w, nodes[0]!, types);
    expect(state(w, seq).progress).toBe(1);
    use(w, nodes[2]!, types);
    expect(state(w, seq).progress).toBe(0);
    expect(state(w, chest).revealed).toBe(false);
    // Đúng: 1 → 2 → 3.
    for (const n of nodes) use(w, n, types);
    expect(state(w, seq).progress).toBe(3);
    expect(state(w, chest).revealed).toBe(true);
  });

  // AC-M4CASTLE-20-1 (S5-c, BUG-L7-09): Trung bình ghép đúng 3 biểu tượng; thu đủ 3 → phòng phụ (rương) hiện, thiếu thì chưa.
  it('TC-M4CASTLE-20-1 · Trung bình ghép đúng 3 biểu tượng; đủ 3 mới mở phòng phụ', () => {
    const { quests, w } = play('cipher', 'medium');
    const [clue, chest] = quests as [QuestPlan, QuestPlan];
    expect(clue.target).toBe(3);
    const clues = stageSpawns(w.level, clue).filter((s) => s.kind === 'clue');
    expect(clues).toHaveLength(3);
    const types: string[] = [];
    use(w, clues[0]!, types);
    use(w, clues[1]!, types);
    expect(state(w, chest).revealed).toBe(false);
    use(w, clues[2]!, types);
    expect(state(w, clue).progress).toBe(3);
    expect(state(w, chest).revealed).toBe(true);
  });
});

describe('Lô 7 · Vận chuyển ngọc năng lượng (energy_gem, Lâu Đài)', () => {
  it('TC-M4CASTLE-21-1 · Trung bình: nhặt ngọc → 1 trụ; Khó: mở đường trước; Rất khó: nạp nhiều trạm theo trình tự', () => {
    const m = gen('energy_gem', 'medium').quests;
    expect(m.map((q) => q.templateId)).toEqual(['st_pickup', 'st_visit']);
    expect(m[1]).toMatchObject({ target: 1, mark: 'power', after: [m[0]!.id] });
    const h = gen('energy_gem', 'hard').quests;
    expect(h.map((q) => q.templateId)).toEqual(['st_visit', 'st_pickup', 'st_visit']);
    expect(h[0]).toMatchObject({ mark: 'switch' });
    expect(h[1]!.after).toEqual([h[0]!.id]);
    expect(h[2]).toMatchObject({ mark: 'power', after: [h[1]!.id] });
    const v = gen('energy_gem', 'very_hard').quests;
    expect(v.map((q) => q.templateId)).toEqual(['st_pickup', 'st_sequence']);
    expect(v[1]!.target).toBeGreaterThanOrEqual(2);
  });

  it('TC-M4CASTLE-21-1 · Trung bình: mang ngọc tới trụ hoàn thành; ngọc là vật nhiệm vụ (không vào túi đồ → không bán/bỏ được)', () => {
    const { quests, w } = play('energy_gem', 'medium');
    const [pick, put] = quests as [QuestPlan, QuestPlan];
    const types: string[] = [];
    const gem = stageSpawns(w.level, pick).find((s) => s.kind === 'supply')!;
    expect(gem).toBeDefined();
    use(w, gem, types);
    expect(state(w, pick).progress).toBe(1);
    // Không rơi đồ khi nhặt ngọc (không thành vật phẩm túi đồ).
    expect(types.filter((t) => /loot|item|drop/i.test(t))).toEqual([]);
    use(w, stageSpawns(w.level, put).find((s) => s.kind === 'beacon')!, types);
    expect(state(w, put).progress).toBe(1);
    expect(types).toContain('questComplete');
  });
});
