// Nhiệm vụ phụ trong mê cung (Input 11). Mỗi mẫu = một "logic mục tiêu" đăng ký ở đây (ObjectiveRegistry);
// bộ sinh mê cung đặt vật thể (spawn có questId), World gọi các hook khi người chơi tương tác / hạ quái / nhặt.
// Thêm loại nhiệm vụ mới: thêm mẫu trong content/quests.json + một logic + cách đặt vật thể trong maze/questPlacement.
import type { QuestDifficulty } from '@/content';
import type { QuestSpec } from '@/domain/quest/specs';
import type { Spawn } from './level';

export { decodeQuests, encodeQuests, pickQuests, type QuestSpec } from '@/domain/quest/specs';

export interface QuestPlan {
  id: string;
  templateId: string;
  difficulty: QuestDifficulty;
  name: string;
  /** Câu mục tiêu đã thay {n}. */
  goal: string;
  hint: string;
  target: number;
  /** Số quái canh của biến thể. */
  guards?: number;
}

export interface QuestState extends QuestPlan {
  progress: number;
  done: boolean;
  /** Kho báu: rương đã hiện (đủ mảnh bản đồ). */
  revealed: boolean;
  /** Bước hiện tại để hiển thị/gợi ý (vd "Mở rương kho báu"). */
  step: string;
}

export type QuestEventHook = 'interact' | 'pickup' | 'enemyDefeated' | 'chestOpened';

/** Logic một mẫu nhiệm vụ: nhận sự kiện liên quan spawn của nó, trả true nếu tiến độ đổi. */
export interface QuestLogic {
  /** Spawn của nhiệm vụ còn cần làm (để gợi ý mức 2–3 chỉ đường). */
  pending(q: QuestState, spawns: Spawn[], done: ReadonlySet<string>): Spawn[];
  on(q: QuestState, hook: QuestEventHook, spawn: Spawn, ctx: { done: Set<string>; guardsAlive: (spawn: Spawn) => number }): boolean;
}

const registry = new Map<string, QuestLogic>();
export function registerQuestLogic(templateId: string, l: QuestLogic) {
  registry.set(templateId, l);
}
export function questLogic(templateId: string): QuestLogic {
  const l = registry.get(templateId);
  if (!l) throw new Error(`Chưa có logic nhiệm vụ: ${templateId}`);
  return l;
}

const mine = (q: QuestState, spawns: Spawn[], kind: Spawn['kind']) => spawns.filter((s) => s.questId === q.id && s.kind === kind);

/** Đếm vật thể đã xong theo loại — dùng cho nhiệm vụ "làm đủ N cái". */
function countLogic(kind: Spawn['kind'], hook: QuestEventHook): QuestLogic {
  return {
    pending: (q, spawns, done) => mine(q, spawns, kind).filter((s) => !done.has(s.id)),
    on(q, h, spawn, ctx) {
      if (h !== hook || spawn.kind !== kind || ctx.done.has(spawn.id)) return false;
      ctx.done.add(spawn.id);
      q.progress++;
      return true;
    },
  };
}

registerQuestLogic('light_maze', countLogic('light', 'interact'));
registerQuestLogic('supplies', countLogic('supply', 'pickup'));

registerQuestLogic('rescue', {
  pending: (q, spawns, done) => mine(q, spawns, 'cage').filter((s) => !done.has(s.id)),
  on(q, h, spawn, ctx) {
    if (h !== 'interact' || spawn.kind !== 'cage' || ctx.done.has(spawn.id)) return false;
    if (ctx.guardsAlive(spawn) > 0) return false; // phải hạ quái canh trước
    ctx.done.add(spawn.id);
    q.progress++;
    return true;
  },
});

registerQuestLogic('hunt_elite', {
  pending: (q, spawns, done) => spawns.filter((s) => s.questId === q.id && s.elite && !done.has(s.id)),
  on(q, h, spawn, ctx) {
    if (h !== 'enemyDefeated' || !spawn.elite || ctx.done.has(spawn.id)) return false;
    ctx.done.add(spawn.id);
    q.progress++;
    return true;
  },
});

registerQuestLogic('treasure', {
  pending(q, spawns, done) {
    if (!q.revealed) return mine(q, spawns, 'clue').filter((s) => !done.has(s.id));
    return mine(q, spawns, 'treasure').filter((s) => !done.has(s.id));
  },
  on(q, h, spawn, ctx) {
    if (h === 'interact' && spawn.kind === 'clue' && !ctx.done.has(spawn.id)) {
      ctx.done.add(spawn.id);
      q.progress++;
      if (q.progress >= q.target) {
        q.revealed = true;
        q.step = 'Mở rương kho báu (đã đánh dấu trên bản đồ)';
      }
      return true;
    }
    if (h === 'chestOpened' && spawn.kind === 'treasure' && q.revealed && !ctx.done.has(spawn.id)) {
      ctx.done.add(spawn.id);
      q.done = true;
      return true;
    }
    return false;
  },
});

/** Hoàn thành khi đủ số lượng (trừ kho báu: hoàn thành khi mở rương). */
export function isComplete(q: QuestState): boolean {
  return q.templateId === 'treasure' ? q.done : q.progress >= q.target;
}

export function newQuestState(p: QuestPlan): QuestState {
  return { ...p, progress: 0, done: false, revealed: false, step: p.goal };
}

/** Số mục tiêu chính của từng mẫu theo biến thể (khóa trong quests.json → variants). */
const TARGET_KEY: Record<string, string> = {
  light_maze: 'pillars',
  supplies: 'crates',
  rescue: 'cages',
  treasure: 'clues',
  hunt_elite: 'elites',
};

/** Dựng kế hoạch nhiệm vụ từ mẫu nội dung. */
export function buildQuestPlans(content: import('@/content').Content, specs: QuestSpec[]): QuestPlan[] {
  return specs.flatMap((sp, i) => {
    const t = content.quests.templates.find((x) => x.id === sp.templateId);
    if (!t) return [];
    const v = t.variants[sp.difficulty];
    const target = v[TARGET_KEY[t.id] ?? ''] ?? 1;
    return [{ id: `q${i + 1}`, templateId: t.id, difficulty: sp.difficulty, name: t.name, goal: t.goal.replace('{n}', String(target)), hint: t.hint, target, guards: v['guards'] ?? 0 }];
  });
}

