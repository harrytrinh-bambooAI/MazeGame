// TC-QUEST-02-3 (PD-445): mẫu hợp đồng `escort` (Hộ tống) và `thief` (Quái trộm đồ) dùng chung 5 vùng, kể cả Rừng ở độ
// Khó / Rất khó. Điều kiện an toàn: bé không thua, không mất đồ; xe hộ tống hết máu chỉ về ga trước (hồi đầy), không phạt.
// Chỉ kiểm sim; mặc định Dễ/Trung bình khi mở Rừng là việc lớp UI, không thuộc tệp này.
import { getContent, type QuestDifficulty } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { Bot } from './bot';
import { generateMaze } from './maze/generate';
import { REGION_MAZE_PARAMS } from './maze/params';
import { buildQuestPlans, encodeQuests, type QuestPlan } from './quests';
import type { Spawn } from './level';
import { resolveLevel } from './resolveLevel';
import type { SimEvent } from './types';
import { validateLevel } from './validate';
import { center as cellCenter, World } from './world';

const content = getContent();

function forest(templateId: string, difficulty: QuestDifficulty, seed = 'q23') {
  const r = resolveLevel(content, `gen:forest:${seed}${encodeQuests([{ templateId, difficulty }])}`, 10);
  const w = new World(r.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 20) });
  const events: SimEvent[] = [];
  const groupDone = () => events.find((e) => e.type === 'questComplete' && e.questId === 'q1');
  /** Bot chơi tới khi xong nhóm nhiệm vụ (tối đa `min` phút sim). Không hồi máu hộ: bé phải tự sống. */
  const bot = (min = 12) => {
    const b = new Bot(w);
    for (let t = 0; t < 60 * 60 * min && !groupDone(); t++) {
      w.step(b.input());
      events.push(...w.drainEvents());
    }
    return !!groupDone();
  };
  return { r, w, events, groupDone, bot };
}

const CASES = [
  ['escort', 'hard'],
  ['escort', 'very_hard'],
  ['thief', 'hard'],
  ['thief', 'very_hard'],
] as const;

describe('TC-QUEST-02-3 · Rừng nhận Hộ tống / Quái trộm Khó, Rất khó (PD-445)', () => {
  it.each(CASES)('Rừng %s %s: màn hợp lệ, bé không thua (không heroDown), bot hoàn thành hợp đồng', (tpl, diff) => {
    const f = forest(tpl, diff);
    expect(validateLevel(f.r.level).errors).toEqual([]);
    expect(f.w.quests.length).toBeGreaterThan(0);
    expect(f.bot(15)).toBe(true);
    const done = f.groupDone();
    expect(done && done.type === 'questComplete' && [done.templateId, done.difficulty]).toEqual([tpl, diff]);
    expect(f.events.some((e) => e.type === 'heroDown'), 'bé không thua').toBe(false);
  }, 300_000);

  // PD-445: Hộ tống Khó — xe 100 máu, mất 10/s mỗi quái sát xe, hết máu về ga trước (hồi đầy), có phục kích. Đạt sau S3-c (B7).
  // Cơ chế game (Ben soát): "hết máu → về ga" chỉ xét khi có quái sát xe → test đặt 1 quái phục kích sát xe, chạy tick tới khi máu cạn.
  it('Rừng Hộ tống Khó: xe có máu, có quái phục kích thuộc nhiệm vụ; xe hết máu về ga trước, không thua', () => {
    const f = forest('escort', 'hard');
    const ambush = f.r.level.spawns.filter((s) => s.kind === 'enemy' && s.questId?.startsWith('q1'));
    expect(ambush.length).toBeGreaterThan(0);
    const cart = f.w.cart!;
    expect(cart.hp).toBe(100);
    expect(cart.maxHp).toBe(100);
    const home = { ...cart.home! };
    // Xe đã rời ga một đoạn; 1 quái phục kích của nhiệm vụ đứng sát xe, máu xe còn ít.
    cart.pos = { x: home.x + 4, y: home.y };
    cart.prev = { ...cart.pos };
    const foe = f.w.enemies.find((e) => e.alive && e.questId?.startsWith('q1'))!;
    expect(foe).toBeDefined();
    cart.hp = 1;
    const idle = { mx: 0, my: 0, attack: false, interact: false };
    let restored = false;
    for (let t = 0; t < 60 && !restored; t++) {
      foe.pos = { x: cart.pos.x, y: cart.pos.y + 1 };
      f.w.step(idle);
      const ev = f.w.drainEvents();
      f.events.push(...ev);
      restored = ev.some((e) => e.type === 'bossFx' && e.fx === 'cart_restore');
    }
    expect(restored, 'xe hết máu → về ga').toBe(true);
    expect(f.events.some((e) => e.type === 'bossFx' && e.fx === 'cart_down')).toBe(true);
    expect(cart.hp).toBe(100);
    expect(cart.pos).toEqual(home);
    expect(f.events.some((e) => e.type === 'heroDown')).toBe(false);
  });

  // PD-445: Quái trộm Khó / Rất khó có 2 dấu giả — đạt sau S3-c (B7, it.fails → it).
  it.each([['hard'], ['very_hard']] as const)('Rừng Quái trộm %s: có dấu giả (số dấu > target), theo dấu giả không tiến bước', (diff) => {
    const f = forest('thief', diff);
    const clues = f.r.level.spawns.filter((s) => s.questId === 'q1s1' && s.kind === 'clue');
    expect(clues.length).toBeGreaterThan(f.w.quests[0]!.target);
    expect(clues.some((c) => (c.data as { fake?: boolean } | undefined)?.fake)).toBe(true);
  });
});

// TC-QUEST-02-4 (PD-449): Rừng nhận `defend_gate` (Bảo vệ cổng) / `trap_corridor` (Vượt hành lang) — mẫu dùng chung 5 vùng.
// Ở Rừng CHỈ kiểm hoàn thành được (Rừng không có bẫy: `trap_corridor` không gắn bẫy), không điều kiện thua, không hình phạt.
// Làm từng bước trực tiếp (dịch bé tới vật, E, hạ quái bằng hitEnemy) như src/sim/gearQuests.test.ts — không chạy bot.
describe('TC-QUEST-02-4 · Rừng Bảo vệ cổng / Vượt hành lang chỉ cần hoàn thành, không gắn bẫy (PD-449)', () => {
  const NO = { mx: 0, my: 0, attack: false, interact: false };
  function gen(templateId: string, difficulty: QuestDifficulty) {
    const quests = buildQuestPlans(content, [{ templateId, difficulty }]);
    const g = generateMaze({ id: 'q', regionId: 'forest', seed: `f24-${templateId}-${difficulty}`, level: 10, params: REGION_MAZE_PARAMS.forest!, quests });
    expect(g.report.errors).toEqual([]);
    return { quests, level: g.level };
  }
  function play(templateId: string, difficulty: QuestDifficulty) {
    const { quests, level } = gen(templateId, difficulty);
    const w = new World(level, content, { seed: 's24', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 10) });
    return { quests, w };
  }
  const stageSpawns = (level: { spawns: Spawn[] }, q: QuestPlan) => level.spawns.filter((s) => s.questId === q.id);
  function use(w: World, s: Spawn, ev: SimEvent[]) {
    w.hero.pos = { ...cellCenter(s) };
    w.hero.prev = { ...w.hero.pos };
    for (let i = 0; i < 4; i++) {
      w.hero.hp = w.hero.maxHp;
      w.step({ ...NO, interact: i === 0 });
      ev.push(...w.drainEvents());
    }
  }
  function clear(w: World, q: QuestPlan, ev: SimEvent[]) {
    const ids = new Set(stageSpawns(w.level, q).filter((s) => s.kind === 'enemy').map((s) => s.id));
    for (let round = 0; round < 6; round++) {
      const alive = w.enemies.filter((x) => ids.has(x.spawnId) && x.alive);
      if (alive.length === 0) break;
      for (const e of alive)
        for (let i = 0; i < 50 && e.hp > 0; i++) {
          w.hero.hp = w.hero.maxHp;
          w.hitEnemy(e, 99_999, { x: e.pos.x + 40, y: e.pos.y }, 0, 0, { ignoreShield: true });
          w.step(NO);
        }
      for (let i = 0; i < 5; i++) w.step(NO);
      ev.push(...w.drainEvents());
    }
  }
  const groupDone = (ev: SimEvent[], tpl: string) => ev.some((e) => e.type === 'questComplete' && !e.stepOf && e.templateId === tpl);
  const LOSE = /fail|lose|lost|penalt/i;

  it.each([['medium'], ['hard'], ['very_hard']] as const)('Rừng trap_corridor %s: màn hợp lệ, KHÔNG có bẫy gắn cơ cấu (Rừng không bẫy)', (d) => {
    const { quests, level } = gen('trap_corridor', d);
    expect(validateLevel(level).errors).toEqual([]);
    const mechs = new Set(quests.flatMap((q) => stageSpawns(level, q).map((s) => s.id)));
    expect(level.spawns.filter((s) => s.kind === 'hazard' && s.data?.offBy !== undefined && mechs.has(String(s.data.offBy)))).toEqual([]);
  });

  it('Rừng trap_corridor Trung bình: tắt cơ cấu rồi tới cuối hành lang → hoàn thành, không thua', () => {
    const { quests, w } = play('trap_corridor', 'medium');
    const ev: SimEvent[] = [];
    for (const q of quests) {
      for (const s of stageSpawns(w.level, q).filter((x) => x.kind === 'beacon').slice(0, q.target)) use(w, s, ev);
      expect(w.quests.find((x) => x.id === q.id)!.progress).toBe(q.target);
    }
    expect(groupDone(ev, 'trap_corridor')).toBe(true);
    expect(ev.some((e) => e.type === 'heroDown' || LOSE.test(e.type))).toBe(false);
  });

  it('Rừng defend_gate Trung bình: tới cổng rồi hạ hết quái → hoàn thành, không điều kiện thua', () => {
    const { quests, w } = play('defend_gate', 'medium');
    const [gate, defeat] = quests as [QuestPlan, QuestPlan];
    expect(gate).toMatchObject({ templateId: 'st_visit', mark: 'gate' });
    expect(defeat).toMatchObject({ templateId: 'st_defeat', after: [gate.id] });
    const ev: SimEvent[] = [];
    use(w, stageSpawns(w.level, gate).find((s) => s.kind === 'beacon')!, ev);
    expect(w.quests.find((x) => x.id === gate.id)!.progress).toBe(1);
    clear(w, defeat, ev);
    expect(w.quests.find((x) => x.id === defeat.id)!.progress).toBe(defeat.target);
    expect(groupDone(ev, 'defend_gate')).toBe(true);
    expect(ev.some((e) => e.type === 'heroDown' || LOSE.test(e.type))).toBe(false);
  });
});
