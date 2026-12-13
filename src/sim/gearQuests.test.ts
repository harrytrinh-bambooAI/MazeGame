// Lô 6 (Docs/qa/AUTOMATION-PLAN.md) · nhiệm vụ Thành Cổ: Bảo vệ cổng làng (US-M4GEAR-20), Vượt hành lang bẫy (US-M4GEAR-21).
// Sinh mê cung Thành Cổ kèm hợp đồng, rồi làm từng bước trực tiếp (dịch bé tới vật, E, hạ quái bằng hitEnemy) — không chạy bot.
import { getContent, type QuestDifficulty } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { generateMaze } from './maze/generate';
import { REGION_MAZE_PARAMS } from './maze/params';
import { buildQuestPlans, type QuestPlan } from './quests';
import type { Spawn } from './level';
import { center as cellCenter, World } from './world';

const content = getContent();
const NO = { mx: 0, my: 0, attack: false, interact: false };
const DIFFS: QuestDifficulty[] = ['medium', 'hard', 'very_hard'];
const NEAR_GATE_TILES = 12;

function gen(templateId: string, difficulty: QuestDifficulty, seed = `g6-${templateId}-${difficulty}`) {
  const quests = buildQuestPlans(content, [{ templateId, difficulty }]);
  const g = generateMaze({ id: 'q', regionId: 'gear_citadel', seed, level: 35, params: REGION_MAZE_PARAMS.gear_citadel!, quests });
  expect(g.report.errors).toEqual([]);
  return { quests, level: g.level };
}
function play(templateId: string, difficulty: QuestDifficulty) {
  const { quests, level } = gen(templateId, difficulty);
  const w = new World(level, content, { seed: 's6', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 35) });
  return { quests, w };
}
const stageSpawns = (level: { spawns: Spawn[] }, q: QuestPlan) => level.spawns.filter((s) => s.questId === q.id);
/** Đứng cạnh vật rồi bấm E (hồi máu mỗi khung để quái quanh đó không hạ bé). */
function use(w: World, s: Spawn, types: string[]) {
  w.hero.pos = { ...cellCenter(s) };
  for (let i = 0; i < 4; i++) {
    w.hero.hp = w.hero.maxHp;
    w.step({ ...NO, interact: i === 0 });
    types.push(...w.drainEvents().map((e) => e.type));
  }
}
/** Hạ mọi quái của bước. */
function clear(w: World, q: QuestPlan, types: string[]) {
  const ids = new Set(stageSpawns(w.level, q).filter((s) => s.kind === 'enemy').map((s) => s.id));
  for (const e of w.enemies.filter((x) => ids.has(x.spawnId))) {
    for (let i = 0; i < 50 && e.hp > 0; i++) {
      w.hero.hp = w.hero.maxHp;
      w.hitEnemy(e, 99_999, { x: e.pos.x + 40, y: e.pos.y }, 0, 0, { ignoreShield: true });
      w.step(NO);
    }
  }
  for (let i = 0; i < 5; i++) w.step(NO);
  types.push(...w.drainEvents().map((e) => e.type));
}
const dist = (a: Spawn, b: Spawn) => Math.hypot(a.tx - b.tx, a.ty - b.ty);

describe('Lô 6 · Bảo vệ cổng làng (defend_gate, Thành Cổ)', () => {
  it('TC-M4GEAR-20-1 · Trung bình: tới cổng trước rồi chặn quái một hướng; hoàn thành khi hạ hết quái', () => {
    const { quests, w } = play('defend_gate', 'medium');
    const [gate, defeat] = quests;
    expect(gate).toMatchObject({ templateId: 'st_visit', mark: 'gate', target: 1 });
    expect(defeat).toMatchObject({ templateId: 'st_defeat', after: [gate!.id] });
    expect(defeat!.target).toBeGreaterThanOrEqual(2);
    const types: string[] = [];
    use(w, stageSpawns(w.level, gate!).find((s) => s.kind === 'beacon')!, types);
    expect(w.quests.find((q) => q.id === gate!.id)!.progress).toBe(1);
    expect(types).not.toContain('exitReached');
    const before = types.filter((t) => t === 'questComplete').length;
    clear(w, defeat!, types);
    const st = w.quests.find((q) => q.id === defeat!.id)!;
    expect(st.progress).toBe(defeat!.target);
    expect(types.filter((t) => t === 'questComplete').length).toBeGreaterThan(before);
  });

  // BUG? AC-M4GEAR-20-1: quái của bước "chặn" là quái canh rải khắp mê cung, có mặt ngay từ đầu (không có đợt, không kéo tới cổng
  // từ một hướng, cổng không có "độ nguyên vẹn").
  it.fails('TC-M4GEAR-20-1 · BUG? Trung bình: 2 đợt quái kéo tới cổng (≤ 12 ô) từ cùng một hướng', () => {
    const { quests, level } = gen('defend_gate', 'medium');
    const gate = stageSpawns(level, quests[0]!).find((s) => s.kind === 'beacon')!;
    const foes = stageSpawns(level, quests[1]!).filter((s) => s.kind === 'enemy');
    expect(foes.every((s) => dist(s, gate) <= NEAR_GATE_TILES)).toBe(true);
    expect(foes.length).toBeLessThan(quests[1]!.target); // đợt 2 chưa có mặt lúc vào màn
  });

  it('TC-M4GEAR-20-2 · Khó nhiều quái hơn Trung bình; Rất khó có bước thu vật liệu → sửa cổng → chặn quái', () => {
    const med = buildQuestPlans(content, [{ templateId: 'defend_gate', difficulty: 'medium' }]);
    const hard = buildQuestPlans(content, [{ templateId: 'defend_gate', difficulty: 'hard' }]);
    expect(hard.map((q) => q.templateId)).toEqual(['st_visit', 'st_defeat']);
    expect(hard[1]!.target).toBeGreaterThan(med[1]!.target);
    const { quests, w } = play('defend_gate', 'very_hard');
    expect(quests.map((q) => q.templateId)).toEqual(['st_pickup', 'st_visit', 'st_defeat']);
    expect(quests[1]).toMatchObject({ mark: 'gate', after: [quests[0]!.id] });
    expect(quests[2]!.after).toEqual([quests[1]!.id]);
    // Chưa đủ vật liệu thì bước "sửa cổng" còn khóa.
    expect(w.stageLocked(w.quests.find((q) => q.id === quests[1]!.id)!)).toBe(true);
  });

  // BUG? AC-M4GEAR-20-2: Khó/Rất khó cũng chỉ là quái canh rải khắp mê cung — không có "2 lối vào" hay "luân phiên nhiều lối" quanh cổng.
  it.fails.each(['hard', 'very_hard'] as const)('TC-M4GEAR-20-2 · BUG? %s: quái kéo tới cổng (≤ 12 ô) từ ≥ 2 lối vào', (d) => {
    const { quests, level } = gen('defend_gate', d);
    const gate = stageSpawns(level, quests.find((q) => q.mark === 'gate')!).find((s) => s.kind === 'beacon')!;
    const foes = stageSpawns(level, quests.at(-1)!).filter((s) => s.kind === 'enemy');
    expect(foes.every((s) => dist(s, gate) <= NEAR_GATE_TILES)).toBe(true);
    const sides = new Set(foes.map((s) => (Math.abs(s.tx - gate.tx) >= Math.abs(s.ty - gate.ty) ? (s.tx > gate.tx ? 'E' : 'W') : s.ty > gate.ty ? 'S' : 'N')));
    expect(sides.size).toBeGreaterThanOrEqual(2);
  });
});

describe('Lô 6 · Vượt hành lang bẫy (trap_corridor, Thành Cổ)', () => {
  it('TC-M4GEAR-21-1 · Trung bình tắt 1, Khó tắt 2, Rất khó tắt 2 rồi dọn quái; tắt đủ cơ cấu thì hoàn thành', () => {
    const plans = Object.fromEntries(DIFFS.map((d) => [d, buildQuestPlans(content, [{ templateId: 'trap_corridor', difficulty: d }])]));
    expect(plans.medium!.map((q) => [q.templateId, q.target, q.mark])).toEqual([['st_visit', 1, 'switch']]);
    expect(plans.hard!.map((q) => [q.templateId, q.target, q.mark])).toEqual([['st_visit', 2, 'switch']]);
    expect(plans.very_hard!.map((q) => q.templateId)).toEqual(['st_visit', 'st_defeat']);
    for (const d of DIFFS) {
      const { quests, level } = gen('trap_corridor', d);
      expect(stageSpawns(level, quests[0]!).filter((s) => s.kind === 'beacon')).toHaveLength(quests[0]!.target);
    }
    const { quests, w } = play('trap_corridor', 'medium');
    const types: string[] = [];
    use(w, stageSpawns(w.level, quests[0]!).find((s) => s.kind === 'beacon')!, types);
    expect(w.quests[0]!.progress).toBe(1);
    expect(types).toContain('questComplete');
  });

  // BUG? AC-M4GEAR-21-1: hai cơ cấu của bản Khó cùng một loại (`switch`), công tắc không gắn bẫy nào, và không có bước
  // "tới cuối hành lang" — nhiệm vụ xong ngay khi bấm đủ công tắc.
  it.fails('TC-M4GEAR-21-1 · BUG? Khó tắt 2 LOẠI cơ cấu; mọi độ khó hoàn thành khi tới cuối hành lang', () => {
    const hard = gen('trap_corridor', 'hard');
    const marks = stageSpawns(hard.level, hard.quests[0]!).map((s) => s.data?.mark);
    expect(new Set(marks).size).toBe(2);
    for (const d of DIFFS) {
      const last = buildQuestPlans(content, [{ templateId: 'trap_corridor', difficulty: d }]).at(-1)!;
      expect(last.templateId).toBe('st_visit');
      expect(last.mark).not.toBe('switch');
    }
  });
});
