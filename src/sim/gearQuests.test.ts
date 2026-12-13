// Lô 6 (Docs/qa/AUTOMATION-PLAN.md) · nhiệm vụ Thành Cổ: Bảo vệ cổng làng (US-M4GEAR-20), Vượt hành lang bẫy (US-M4GEAR-21).
// Sinh mê cung Thành Cổ kèm hợp đồng, rồi làm từng bước trực tiếp (dịch bé tới vật, E, hạ quái bằng hitEnemy) — không chạy bot.
import { getContent, type QuestDifficulty } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { skillsFor } from '@/domain/character/skills';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { Bot } from './bot';
import { generateMaze } from './maze/generate';
import { REGION_MAZE_PARAMS } from './maze/params';
import type { HazardInstance } from './mechanisms/hazard';
import { buildQuestPlans, encodeQuests, type QuestPlan } from './quests';
import { resolveLevel } from './resolveLevel';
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
/** Hạ mọi quái của bước (kể cả các đợt xuất hiện sau). */
function clear(w: World, q: QuestPlan, types: string[]) {
  const ids = new Set(stageSpawns(w.level, q).filter((s) => s.kind === 'enemy').map((s) => s.id));
  for (let round = 0; round < 6; round++) {
    const alive = w.enemies.filter((x) => ids.has(x.spawnId) && x.alive);
    if (alive.length === 0) break;
    for (const e of alive) {
      for (let i = 0; i < 50 && e.hp > 0; i++) {
        w.hero.hp = w.hero.maxHp;
        w.hitEnemy(e, 99_999, { x: e.pos.x + 40, y: e.pos.y }, 0, 0, { ignoreShield: true });
        w.step(NO);
      }
    }
    for (let i = 0; i < 5; i++) w.step(NO);
    types.push(...w.drainEvents().map((e) => e.type));
  }
}
const waveIds = (w: World, q: QuestPlan, wave: number) =>
  stageSpawns(w.level, q).filter((s) => s.kind === 'enemy' && Number(s.data?.wave) === wave).map((s) => s.id);
const present = (w: World, ids: string[]) => ids.filter((id) => w.enemies.some((e) => e.spawnId === id && e.alive));
const side = (s: Spawn, gate: Spawn) => (Math.abs(s.tx - gate.tx) >= Math.abs(s.ty - gate.ty) ? (s.tx > gate.tx ? 'E' : 'W') : s.ty > gate.ty ? 'S' : 'N');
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

  // S4-c (BUG-L6-03 đã sửa): quái chia 2 đợt, đứng ở MỘT lối vào kề cổng (≤ 12 ô); chưa có mặt lúc vào màn, đợt 1 ra khi bé
  // giữ cổng (bước mở), đợt 2 ra khi đợt 1 bị hạ hết, kéo thẳng tới bé ở cổng.
  it('TC-M4GEAR-20-1 · Trung bình: 2 đợt quái kéo tới cổng (≤ 12 ô) từ cùng một hướng', () => {
    const { quests, w } = play('defend_gate', 'medium');
    const [gateStage, defeat] = quests;
    const gate = stageSpawns(w.level, gateStage!).find((s) => s.kind === 'beacon')!;
    const foes = stageSpawns(w.level, defeat!).filter((s) => s.kind === 'enemy');
    expect(foes).toHaveLength(defeat!.target);
    expect(foes.every((s) => dist(s, gate) <= NEAR_GATE_TILES)).toBe(true);
    expect(new Set(foes.map((s) => s.data?.lane)).size).toBe(1);
    expect(new Set(foes.map((s) => side(s, gate))).size).toBe(1);
    const w1 = waveIds(w, defeat!, 1);
    const w2 = waveIds(w, defeat!, 2);
    expect(w1.length).toBeGreaterThan(0);
    expect(w2.length).toBeGreaterThan(0);
    // Vào màn: chưa đợt nào có mặt (quái không rải sẵn khắp mê cung).
    for (let i = 0; i < 30; i++) w.step(NO);
    expect(present(w, [...w1, ...w2])).toEqual([]);
    const types: string[] = [];
    use(w, gate, types);
    expect(present(w, w1)).toHaveLength(w1.length);
    expect(present(w, w2)).toEqual([]);
    expect(types).toContain('bossFx');
    expect(w.enemies.filter((e) => w1.includes(e.spawnId)).every((e) => e.aggro)).toBe(true);
    // Hạ hết đợt 1 → đợt 2 ra; hạ hết → hoàn thành.
    for (const e of w.enemies.filter((x) => w1.includes(x.spawnId))) w.hitEnemy(e, 99_999, { x: e.pos.x + 40, y: e.pos.y }, 0, 0, { ignoreShield: true });
    for (let i = 0; i < 5; i++) w.step(NO);
    expect(present(w, w2)).toHaveLength(w2.length);
    clear(w, defeat!, types);
    expect(w.quests.find((q) => q.id === defeat!.id)!.progress).toBe(defeat!.target);
    expect(types).toContain('questComplete');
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

  // S4-c (BUG-L6-04 đã sửa): Khó 2 lối vào (mỗi đợt chia 2 lối); Rất khó luân phiên 3 lối (mỗi đợt một lối khác), sau bước sửa cổng.
  it.each(['hard', 'very_hard'] as const)('TC-M4GEAR-20-2 · %s: quái kéo tới cổng (≤ 12 ô) từ ≥ 2 lối vào', (d) => {
    const { quests, level } = gen('defend_gate', d);
    const gate = stageSpawns(level, quests.find((q) => q.mark === 'gate')!).find((s) => s.kind === 'beacon')!;
    const last = quests.at(-1)!;
    const foes = stageSpawns(level, last).filter((s) => s.kind === 'enemy');
    expect(foes.every((s) => dist(s, gate) <= NEAR_GATE_TILES)).toBe(true);
    expect(new Set(foes.map((s) => side(s, gate))).size).toBeGreaterThanOrEqual(2);
    const waves = [...new Set(foes.map((s) => Number(s.data?.wave)))].sort();
    if (d === 'hard') {
      expect(waves).toEqual([1, 2]);
      for (const wv of waves) expect(new Set(foes.filter((s) => Number(s.data?.wave) === wv).map((s) => s.data?.lane)).size).toBe(2);
    } else {
      expect(waves).toEqual([1, 2, 3]);
      const laneOf = waves.map((wv) => [...new Set(foes.filter((s) => Number(s.data?.wave) === wv).map((s) => s.data?.lane))]);
      for (const l of laneOf) expect(l).toHaveLength(1); // mỗi đợt một lối
      expect(new Set(laneOf.flat()).size).toBe(3); // luân phiên 3 lối
    }
  });
});

describe('Lô 6 · Vượt hành lang bẫy (trap_corridor, Thành Cổ)', () => {
  it('TC-M4GEAR-21-1 · Trung bình tắt 1, Khó tắt 2 loại, Rất khó chọn 2 trong 3 rồi dọn quái; xong khi tới cuối hành lang', () => {
    const plans = Object.fromEntries(DIFFS.map((d) => [d, buildQuestPlans(content, [{ templateId: 'trap_corridor', difficulty: d }])]));
    expect(plans.medium!.map((q) => [q.templateId, q.target, q.mark])).toEqual([['st_visit', 1, 'switch'], ['st_visit', 1, 'corridor_end']]);
    expect(plans.hard!.map((q) => [q.templateId, q.target, q.mark])).toEqual([['st_visit', 2, 'switch'], ['st_visit', 1, 'corridor_end']]);
    expect(plans.very_hard!.map((q) => q.templateId)).toEqual(['st_visit', 'st_defeat', 'st_visit']);
    for (const d of DIFFS) {
      const { quests, level } = gen('trap_corridor', d);
      expect(stageSpawns(level, quests[0]!).filter((s) => s.kind === 'beacon')).toHaveLength(quests[0]!.target + (quests[0]!.extra ?? 0));
      // Mỗi cơ cấu gắn đúng một bẫy búa piston trên lối tới cuối hành lang.
      const mechs = stageSpawns(level, quests[0]!).map((s) => s.id);
      const traps = level.spawns.filter((s) => s.kind === 'hazard' && s.data?.offBy !== undefined);
      expect(traps.length).toBeGreaterThan(0);
      expect(traps.every((t) => mechs.includes(String(t.data!.offBy)) && t.data!.variant === 'piston')).toBe(true);
    }
    const { quests, w } = play('trap_corridor', 'medium');
    const types: string[] = [];
    const sw = stageSpawns(w.level, quests[0]!).find((s) => s.kind === 'beacon')!;
    const end = stageSpawns(w.level, quests[1]!).find((s) => s.kind === 'beacon')!;
    // Tới cuối hành lang trước khi tắt cơ cấu: bước cuối còn khóa.
    expect(w.stageLocked(w.quests[1]!)).toBe(true);
    const hz = w.mechs.find((m) => m.id === 'hazard')!.inst as unknown as HazardInstance;
    const linked = hz.list.find((x) => x.offBy === sw.id)!;
    expect(linked.off).toBe(false);
    use(w, sw, types);
    expect(w.quests[0]!.progress).toBe(1);
    expect(linked.off).toBe(true); // tắt cơ cấu → bẫy gắn với nó ngừng
    expect(types).not.toContain('exitReached');
    const before = types.filter((t) => t === 'questComplete').length;
    use(w, end, types);
    expect(w.quests[1]!.progress).toBe(1);
    expect(types.filter((t) => t === 'questComplete').length).toBeGreaterThan(before);
  });

  // S4-c (BUG-L6-05 đã sửa): Khó 2 LOẠI cơ cấu (công tắc + cần gạt); mọi độ khó kết thúc bằng bước "tới cuối hành lang".
  it('TC-M4GEAR-21-1 · Khó tắt 2 LOẠI cơ cấu; mọi độ khó hoàn thành khi tới cuối hành lang', () => {
    const hard = gen('trap_corridor', 'hard');
    const marks = stageSpawns(hard.level, hard.quests[0]!).map((s) => s.data?.mark);
    expect(new Set(marks).size).toBe(2);
    for (const d of DIFFS) {
      const last = buildQuestPlans(content, [{ templateId: 'trap_corridor', difficulty: d }]).at(-1)!;
      expect(last.templateId).toBe('st_visit');
      expect(last.mark).not.toBe('switch');
    }
    // Rất khó: 3 cơ cấu, tắt 2 là đủ (vô hiệu một phần) — bẫy của cơ cấu còn lại vẫn chạy.
    const vh = buildQuestPlans(content, [{ templateId: 'trap_corridor', difficulty: 'very_hard' }]);
    expect(vh[0]).toMatchObject({ target: 2, extra: 1 });
  });
});

// "Bot qua 3 độ khó" (S4-c): bot tự chơi mê cung Thành Cổ có hợp đồng, nhận thưởng nhóm và tới lối ra.
// Hạt giống `s4c-…`: với `bot-trap_corridor-medium` bot gạt phòng xoay rr0 mãi không mở được rương (lỗi bot/phòng xoay có sẵn,
// không thuộc hợp đồng — ghi BUGS mục Lô 6, BUG-S4C-01).
describe('Thành Cổ · bot làm xong Bảo vệ cổng / Hành lang bẫy ở 3 độ khó', () => {
  const cases = (['defend_gate', 'trap_corridor'] as const).flatMap((t) => DIFFS.map((d) => [t === 'defend_gate' ? 'TC-M4GEAR-20' : 'TC-M4GEAR-21', t, d] as const));
  it.each(cases)('%s bot hoàn thành %s ở Thành Cổ (%s)', (_tc, templateId, difficulty) => {
    const lvl = content.regionById.get('gear_citadel')!.levelRange![0];
    const r = resolveLevel(content, `gen:gear_citadel:s4c-${templateId}-${difficulty}${encodeQuests([{ templateId, difficulty }])}`, lvl);
    const w = new World(r.level, content, { seed: 's', heroStats: referenceHeroStats(content, 'guardian', lvl) });
    w.hero.skills = skillsFor(content, 'guardian', lvl);
    const bot = new Bot(w);
    let rewarded = false;
    let exit = false;
    for (let t = 0; t < 60 * 60 * 25 && !exit; t++) {
      w.step(bot.input());
      for (const e of w.drainEvents()) {
        if (e.type === 'questComplete' && !e.stepOf && e.templateId === templateId) rewarded = true;
        if (e.type === 'exitReached') exit = true;
      }
    }
    expect(rewarded, 'nhận thưởng hợp đồng').toBe(true);
    expect(exit).toBe(true);
  }, 300_000);
});

// BUG-S4C-01: hạt giống `bot-trap_corridor-medium` có cần gạt rr0 (33,25) và nút đặt lại (35,25) cách nhau 2 ô; bot tới gần cần
// từ phía đông, dừng ở giữa hai vật và bấm E trúng nút đặt lại → đĩa quay ngược về đầu, gạt – đặt lại mãi (681 lần trong 25 phút).
describe('BUG-S4C-01 · bot không bấm nút đặt lại phòng xoay khi đứng giữa cần và nút', () => {
  it('bot-trap_corridor-medium: bot mở rương sau đĩa, nhận thưởng hợp đồng và ra cửa; đĩa xoay ít lần', () => {
    const lvl = content.regionById.get('gear_citadel')!.levelRange![0];
    const r = resolveLevel(content, `gen:gear_citadel:bot-trap_corridor-medium${encodeQuests([{ templateId: 'trap_corridor', difficulty: 'medium' }])}`, lvl);
    const w = new World(r.level, content, { seed: 's', heroStats: referenceHeroStats(content, 'guardian', lvl) });
    w.hero.skills = skillsFor(content, 'guardian', lvl);
    const bot = new Bot(w);
    let turns = 0;
    let rewarded = false;
    let exit = false;
    for (let t = 0; t < 60 * 60 * 25 && !exit; t++) {
      w.step(bot.input());
      for (const e of w.drainEvents()) {
        if (e.type === 'bossFx' && e.fx === 'rot_turn') turns++;
        if (e.type === 'questComplete' && !e.stepOf && e.templateId === 'trap_corridor') rewarded = true;
        if (e.type === 'exitReached') exit = true;
      }
    }
    expect(turns, 'số lần xoay đĩa').toBeLessThanOrEqual(12);
    expect(rewarded, 'nhận thưởng hợp đồng').toBe(true);
    expect(exit).toBe(true);
  }, 300_000);
});
