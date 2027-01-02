// Nhiệm vụ phụ trong mê cung (Input 11). Mỗi mẫu = một "logic mục tiêu" đăng ký ở đây (ObjectiveRegistry);
// bộ sinh mê cung đặt vật thể (spawn có questId), World gọi các hook khi người chơi tương tác / hạ quái / nhặt.
// Thêm loại nhiệm vụ mới: thêm mẫu trong content/quests.json + một logic + cách đặt vật thể trong maze/questPlacement.
import { COOP_ROLES } from '@/core/coop';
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
  /** Nhiệm vụ cốt truyện: id nhiệm vụ cha (Story/). Mọi bước cùng storyId xong → nhận thưởng cố định một lần. */
  storyId?: string;
  /** Bước cốt truyện: id các bước phải xong trước khi gạt/nhặt/mở được. */
  after?: string[];
  /** Loại điểm tương tác của bước "visit" (lever, latch, station…). */
  mark?: string;
  /** Bước của hợp đồng nhiều bước (RQ): thưởng một lần khi xong cả nhóm, theo mẫu `templateId` của nhóm. */
  group?: { id: string; templateId: string };
  /** Bước xoay (rotate): số nấc mỗi vật, nấc đích cố định (mặc định mỗi vật một đích theo ký hiệu). */
  states?: number;
  goalState?: number;
  /** Hộ tống: số ga có phục kích (US-M4SWAMP-19). */
  ambush?: number;
  /** Theo dấu: số dấu giả (US-M4SWAMP-21). */
  fakes?: number;
  /** Bước "visit": nhãn từng vật xoay vòng (Hành lang bẫy Khó: 2 loại cơ cấu) — US-M4GEAR-21. */
  marks?: string[];
  /** Bước "visit": số vật thêm ngoài `target` (chọn đường: làm đủ `target` trong số đó là xong). */
  extra?: number;
  /** Bước "visit": ưu tiên ô lớn có ≥ N lối vào (cổng cần bảo vệ nhiều hướng) — US-M4GEAR-20. */
  junction?: number;
  /** Bước "visit" cuối hành lang: chỉ số (trong nhóm) bước có cơ cấu bẫy → mỗi cơ cấu gắn một bẫy vùng trên lối tới đây. */
  trapsOf?: string;
  /** Bước "defeat" giữ cổng: số đợt, số lối vào quanh cổng (bước `after[0]`), luân phiên lối theo đợt — US-M4GEAR-20. */
  waves?: number;
  lanes?: number;
  rotate?: boolean;
  /** Bước `together` (E2-9): cửa sổ (ms, theo world.time) để N bé khác nhau cùng gạt; thấp hơn `TOGETHER_MIN_MS` thì nâng lên. */
  windowMs?: number;
}

export interface QuestState extends QuestPlan {
  progress: number;
  done: boolean;
  /** Kho báu: rương đã hiện (đủ mảnh bản đồ). */
  revealed: boolean;
  /** Bước hiện tại để hiển thị/gợi ý (vd "Mở rương kho báu"). */
  step: string;
  /** Trạng thái riêng từng vật (góc xoay của gương/van/mặt số…), lưu cùng bản lưu giữa màn. */
  vals?: Record<string, number>;
}

export type QuestEventHook = 'interact' | 'pickup' | 'enemyDefeated' | 'chestOpened';

/** E2-9: cửa sổ tối thiểu của bước `together` (ms) — dài hơn độ trễ mạng 100–200 ms (PD-529). */
export const TOGETHER_MIN_MS = 1500;
/** E2-9: bạn vắng mặt từng này ms (world.time) thì bước đội hạ về dạng một người (PD-529: 5 s > 1,5 s + độ trễ). */
export const COOP_AWAY_MS = 5000;
/** E2-9: 4 vai hành động (theo hành động, không theo nghề) — danh sách vai HỢP LỆ; giao ghế theo danh sách vai của quest (`seatHasRole`). */
export { COOP_ROLES };
/** E2-9: bước đội chỉ hoạt động khi `WorldOptions.coopQuests` bật. */
export const COOP_TEMPLATES: ReadonlySet<string> = new Set(['st_together', 'st_role']);

/** Bối cảnh đội — CHỈ có khi cờ `coopQuests` bật (cờ tắt: `QuestLogic.on` nhận đúng như 0.9.1). */
export interface CoopCtx {
  /** Ghế của bé làm việc này (−1 = không rõ). */
  seat: number;
  /** world.time lúc đó (ms). */
  time: number;
  /** Số ghế trong ván. */
  seats: number;
  /** Vai của quest (theo thứ tự bước `role`, không trùng) — giao ghế theo `seatHasRole`. */
  roles: readonly string[];
  /** Bước đã hạ về dạng một người (n = 1, đội thiếu người, hoặc bạn rớt mạng ≥ `COOP_AWAY_MS`). */
  solo: boolean;
}

/** Bối cảnh đặt vật thể nhiệm vụ trong bộ sinh mê cung (mỗi vật 1 ô lớn riêng). */
export interface QuestPlaceCtx {
  /** Chọn k ô lớn trống, rải đều theo khoảng cách từ xuất phát; ưu tiên ô thỏa `prefer`. */
  spread(k: number, prefer?: (c: number) => boolean): number[];
  /** Đặt vật thể nhiệm vụ ở giữa ô lớn. */
  put(kind: Spawn['kind'], cell: number, extra?: Partial<Spawn>): Spawn;
  /** Xếp quái canh / tinh anh vào ô lớn. */
  guard(cell: number, count: number, opts?: { guardOf?: string; elite?: boolean; wave?: number; lane?: number }): void;
  /** Số lối ra của ô lớn (1 = ngõ cụt). */
  deg(c: number): number;
  /** Khoảng cách (ô lớn) từ xuất phát. */
  dist(c: number): number;
  /** Khoảng cách tới lối thoát. */
  exitDist: number;
  /** Ô lớn kề (nối thông) với ô c. */
  near(c: number): number[];
  /** Ô lớn còn trống (chưa có vật/xuất phát/lối thoát/chìa/rương). */
  free(c: number): boolean;
  /** Ô lớn chứa các vật đã đặt của bước `questId`. */
  placed(questId: string): { spawn: Spawn; cell: number }[];
  /** Vùng của mê cung (bẫy theo vùng). */
  regionId: string;
}

/** Bẫy vùng gắn cơ cấu của Hành lang bẫy (US-M4GEAR-21). Rừng không có bẫy chu kỳ → cơ cấu không gắn bẫy. */
export const QUEST_TRAP: Readonly<Record<string, string>> = { crystal_mine: 'rockfall', mist_swamp: 'geyser', gear_citadel: 'piston', sun_moon_castle: 'sunbeam' };

/** Logic một mẫu nhiệm vụ: nhận sự kiện liên quan spawn của nó, trả true nếu tiến độ đổi. */
export interface QuestLogic {
  /** Khóa số lượng mục tiêu trong biến thể (quests.json → variants), vd "pillars". */
  targetKey: string;
  /** Đặt vật thể lúc sinh mê cung. Quái canh mặc định (guards) do bộ sinh rải thêm nếu `placesGuards` không bật. */
  place(ctx: QuestPlaceCtx, q: QuestPlan): void;
  placesGuards?: boolean;
  /** Hoàn thành (mặc định: progress ≥ target). */
  complete?(q: QuestState): boolean;
  /** Spawn của nhiệm vụ còn cần làm (để gợi ý mức 2–3 chỉ đường). */
  pending(q: QuestState, spawns: Spawn[], done: ReadonlySet<string>): Spawn[];
  on(
    q: QuestState,
    hook: QuestEventHook,
    spawn: Spawn,
    ctx: { done: Set<string>; guardsAlive: (spawn: Spawn) => number; /** id vật thể thuộc bước (bước thứ tự cần tắt lại). */ nodesOf?: (q: QuestState) => string[]; /** E2-9: chỉ khi cờ `coopQuests` bật. */ coop?: CoopCtx },
  ): boolean;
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
function countLogic(kind: Spawn['kind'], hook: QuestEventHook, targetKey: string): QuestLogic {
  return {
    targetKey,
    place(ctx, q) {
      for (const c of ctx.spread(q.target)) ctx.put(kind, c);
    },
    pending: (q, spawns, done) => mine(q, spawns, kind).filter((s) => !done.has(s.id)),
    on(q, h, spawn, ctx) {
      if (h !== hook || spawn.kind !== kind || ctx.done.has(spawn.id)) return false;
      ctx.done.add(spawn.id);
      q.progress++;
      return true;
    },
  };
}

/** Thắp sáng: Rất khó đánh dấu đèn trụ là "mạng đèn" (data.net) — vùng có cầu ánh sáng (Đầm, US-M4SWAMP-22) nối mạng này với một lối bị chắn. */
registerQuestLogic('light_maze', {
  ...countLogic('light', 'interact', 'pillars'),
  place(ctx, q) {
    for (const c of ctx.spread(q.target)) ctx.put('light', c, q.difficulty === 'very_hard' && !q.storyId && !q.group ? { data: { net: 1 } } : {});
  },
});
registerQuestLogic('supplies', countLogic('supply', 'pickup', 'crates'));

registerQuestLogic('rescue', {
  targetKey: 'cages',
  placesGuards: true,
  place(ctx, q) {
    for (const c of ctx.spread(q.target, (c) => ctx.deg(c) === 1)) {
      const cage = ctx.put('cage', c);
      ctx.guard(c, Math.max(1, q.guards ?? 0), { guardOf: cage.id });
    }
  },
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
  targetKey: 'elites',
  placesGuards: true,
  place(ctx, q) {
    for (const c of ctx.spread(q.target, (c) => ctx.dist(c) > ctx.exitDist / 3)) {
      ctx.guard(c, 1, { elite: true });
      if (q.guards) ctx.guard(c, Math.min(2, q.guards));
    }
  },
  pending: (q, spawns, done) => spawns.filter((s) => s.questId === q.id && s.elite && !done.has(s.id)),
  on(q, h, spawn, ctx) {
    if (h !== 'enemyDefeated' || !spawn.elite || ctx.done.has(spawn.id)) return false;
    ctx.done.add(spawn.id);
    q.progress++;
    return true;
  },
});

registerQuestLogic('treasure', {
  targetKey: 'clues',
  complete: (q) => q.done,
  place(ctx, q) {
    for (const c of ctx.spread(q.target)) ctx.put('clue', c);
    const [tc] = ctx.spread(1, (c) => ctx.deg(c) === 1);
    if (tc !== undefined) ctx.put('treasure', tc);
  },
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


// ---------------------------------------------------------------- Bước nhiệm vụ cốt truyện (Story/)
// Mỗi bước của một nhiệm vụ cốt truyện là một QuestPlan có templateId `st_<loại>` (đăng ký dưới đây).
// Bước dùng lại logic có sẵn (đèn, lồng, thùng, tinh anh) hoặc logic mới (điểm tương tác, hạ quái, hộ tống, rương, boss, kỹ năng).

registerQuestLogic('st_light', questLogic('light_maze'));
registerQuestLogic('st_rescue', questLogic('rescue'));
registerQuestLogic('st_pickup', questLogic('supplies'));
registerQuestLogic('st_elite', questLogic('hunt_elite'));
/** Theo dấu: `fakes` dấu giả xen giữa dấu thật (US-M4SWAMP-21) — E vào dấu giả: dấu tắt, KHÔNG tiến bước; gợi ý/bot chỉ dẫn dấu thật. */
registerQuestLogic('st_clue', {
  targetKey: '',
  place(ctx, q) {
    let fakes = q.fakes ?? 0;
    ctx.spread(q.target + fakes).forEach((c, i) => {
      const fake = fakes > 0 && i % 2 === 1;
      if (fake) fakes--;
      ctx.put('clue', c, fake ? { data: { fake: 1 } } : {});
    });
  },
  pending: (q, spawns, done) => mine(q, spawns, 'clue').filter((s) => !s.data?.fake && !done.has(s.id)),
  on(q, h, spawn, ctx) {
    if (h !== 'interact' || spawn.kind !== 'clue' || ctx.done.has(spawn.id)) return false;
    ctx.done.add(spawn.id);
    if (spawn.data?.fake) return false;
    q.progress++;
    return true;
  },
});

/** Điểm tương tác có nhãn (công tắc, chốt, trạm, hộp thư…): đứng cạnh + E. */
registerQuestLogic('st_visit', {
  targetKey: '',
  place(ctx, q) {
    const n = q.target + (q.extra ?? 0);
    const prefer = q.junction ? (c: number) => ctx.deg(c) >= q.junction! : q.trapsOf ? (c: number) => ctx.dist(c) >= 3 : undefined;
    const cells = ctx.spread(n, prefer);
    cells.forEach((c, i) => ctx.put('beacon', c, { data: { label: q.goal, mark: q.marks?.[i % q.marks.length] ?? q.mark ?? 'visit' } }));
    // Cuối hành lang bẫy: mỗi cơ cấu của bước `trapsOf` gắn một bẫy vùng đặt trên lối từ cuối hành lang lùi về xuất phát.
    const variant = QUEST_TRAP[ctx.regionId];
    if (!q.trapsOf || !variant || cells[0] === undefined) return;
    const mechs = ctx.placed(q.trapsOf).map((p) => p.spawn);
    let c = cells[0];
    let k = 0;
    for (let guard = 0; guard < 12 && k < mechs.length; guard++) {
      const back = ctx.near(c).find((x) => ctx.dist(x) === ctx.dist(c) - 1);
      if (back === undefined || ctx.dist(back) === 0) break;
      c = back;
      if (!ctx.free(c)) continue;
      ctx.put('hazard', c, { questId: undefined, data: { variant, phase: (k % 2) * 1500, dx: 1, dy: 0, offBy: mechs[k]!.id, trap: 1 } });
      k++;
    }
  },
  pending: (q, spawns, done) => mine(q, spawns, 'beacon').filter((s) => !done.has(s.id)),
  on(q, h, spawn, ctx) {
    if (h !== 'interact' || spawn.kind !== 'beacon' || ctx.done.has(spawn.id)) return false;
    ctx.done.add(spawn.id);
    q.progress++;
    return true;
  },
});

/** Hạ N quái canh (mỗi ô một con) — đếm theo quái thuộc bước. */
registerQuestLogic('st_defeat', {
  targetKey: '',
  placesGuards: true,
  place(ctx, q) {
    const gate = q.waves && q.after?.[0] ? ctx.placed(q.after[0])[0]?.cell : undefined;
    if (gate === undefined) {
      for (const c of ctx.spread(q.target, (c) => ctx.dist(c) > 0)) ctx.guard(c, 1);
      return;
    }
    // Giữ cổng (US-M4GEAR-20): quái chia đợt, đứng ở các ô lớn kề cổng (lối vào); đợt sau chỉ xuất hiện khi đợt trước bị hạ hết.
    // Lối vào: ô kề cổng, xa xuất phát trước (quái từ ngoài kéo vào); ít lối hơn `lanes` thì dùng lại.
    const ways = ctx.near(gate).filter((c) => ctx.dist(c) > 0).sort((a, b) => ctx.dist(b) - ctx.dist(a) || a - b);
    const lanes = ways.slice(0, Math.max(1, q.lanes ?? 1));
    if (lanes.length === 0) lanes.push(gate);
    const waves = Math.max(1, Math.min(q.waves ?? 1, q.target));
    for (let i = 0; i < q.target; i++) {
      const wave = Math.floor((i * waves) / q.target) + 1;
      const lane = q.rotate ? (wave - 1) % lanes.length : i % lanes.length;
      ctx.guard(lanes[lane]!, 1, { wave, lane });
    }
  },
  pending: (q, spawns, done) => spawns.filter((s) => s.questId === q.id && s.kind === 'enemy' && !done.has(s.id)),
  on(q, h, spawn, ctx) {
    if (h !== 'enemyDefeated' || spawn.kind !== 'enemy' || ctx.done.has(spawn.id)) return false;
    ctx.done.add(spawn.id);
    q.progress++;
    return true;
  },
});

/** Xếp ô theo đường đi: ô gần `from` nhất theo đường mê cung, rồi ô gần ô đó nhất. */
function byRoute(ctx: QuestPlaceCtx, from: number, cells: readonly number[]): number[] {
  const left = new Set(cells);
  const out: number[] = [];
  for (let at: number | undefined = from; at !== undefined && left.size; ) {
    const queue: number[] = [at];
    const seen = new Set(queue);
    at = undefined;
    for (let i = 0; i < queue.length && at === undefined; i++) {
      for (const nb of ctx.near(queue[i]!)) {
        if (seen.has(nb)) continue;
        seen.add(nb);
        queue.push(nb);
        if (at === undefined && left.has(nb)) at = nb;
      }
    }
    if (at !== undefined) (left.delete(at), out.push(at));
  }
  return out;
}

/** Hộ tống xe: xe theo người chơi khi ở gần, chờ khi xa; tiến độ = số điểm dừng xe đã qua. */
registerQuestLogic('st_escort', {
  targetKey: '',
  place(ctx, q) {
    const [start] = ctx.spread(1, (c) => ctx.dist(c) <= 2);
    if (start !== undefined) ctx.put('cart', start);
    const stops = ctx.spread(q.target, (c) => ctx.dist(c) > 2);
    for (const c of stops) ctx.put('stop', c);
    // Phục kích (hợp đồng Khó, US-M4SWAMP-19): 2 quái thuộc bước nằm chờ ở các ga đầu.
    // Xe Mỏ (US-103-XE-MO mục 7): «ga đầu» là theo đường xe đi, không theo thứ tự sinh. Hợp đồng Khó giữ nguyên từng bit.
    const order = q.storyId && start !== undefined ? byRoute(ctx, start, stops) : stops;
    for (const c of order.slice(0, q.ambush ?? 0)) ctx.guard(c, 2);
  },
  pending: (q, spawns, done) => mine(q, spawns, 'stop').filter((s) => !done.has(s.id)),
  on(q, h, spawn, ctx) {
    if (h !== 'interact' || spawn.kind !== 'stop' || ctx.done.has(spawn.id)) return false;
    ctx.done.add(spawn.id);
    q.progress++;
    return true;
  },
});

/** Rương ẩn: hiện khi các bước trước xong; hoàn thành khi mở. */
registerQuestLogic('st_treasure', {
  targetKey: '',
  complete: (q) => q.done,
  place(ctx) {
    const [c] = ctx.spread(1, (c) => ctx.deg(c) === 1);
    if (c !== undefined) ctx.put('treasure', c);
  },
  pending: (q, spawns, done) => mine(q, spawns, 'treasure').filter((s) => !done.has(s.id)),
  on(q, h, spawn, ctx) {
    if (h !== 'chestOpened' || spawn.kind !== 'treasure' || !q.revealed || ctx.done.has(spawn.id)) return false;
    ctx.done.add(spawn.id);
    q.progress = 1;
    q.done = true;
    return true;
  },
});

/** Xoay vật (gương, van, ghi ray, mặt số): mỗi E xoay một nấc; đúng nấc đích (theo ký hiệu) → vật khóa lại, +1.
 *  Không cần phân biệt màu: đích hiện bằng ký hiệu/mũi tên. */
registerQuestLogic('st_rotate', {
  targetKey: '',
  place(ctx, q) {
    const n = Math.max(2, q.states ?? 4);
    for (const c of ctx.spread(q.target)) {
      const target = q.goalState ?? (c * 7 + 3) % n;
      const start = q.goalState !== undefined ? 0 : (target + 1 + (c % (n - 1))) % n;
      ctx.put('rotor', c, { data: { label: q.goal, mark: q.mark ?? 'mirror', states: n, target, start } });
    }
  },
  pending: (q, spawns, done) => mine(q, spawns, 'rotor').filter((s) => !done.has(s.id)),
  on(q, h, spawn, ctx) {
    if (h !== 'interact' || spawn.kind !== 'rotor' || ctx.done.has(spawn.id)) return false;
    const n = Number(spawn.data?.states ?? 4);
    const vals = (q.vals ??= {});
    const cur = vals[spawn.id] ?? Number(spawn.data?.start ?? 0);
    vals[spawn.id] = (cur + 1) % n;
    if (vals[spawn.id] !== Number(spawn.data?.target ?? 0)) return false; // mới xoay, chưa khớp
    ctx.done.add(spawn.id);
    q.progress++;
    return true;
  },
});

/** Theo thứ tự (đầu phát, trụ đèn, điểm neo có số): bật đúng số kế tiếp; sai → làm lại từ số 1 (không cần nhanh). */
registerQuestLogic('st_sequence', {
  targetKey: '',
  place(ctx, q) {
    ctx.spread(q.target).forEach((c, i) => ctx.put('node', c, { data: { label: q.goal, mark: q.mark ?? 'switch', order: i + 1 } }));
  },
  pending: (q, spawns, done) => mine(q, spawns, 'node').filter((s) => !done.has(s.id) && Number(s.data?.order) === q.progress + 1),
  on(q, h, spawn, ctx) {
    if (h !== 'interact' || spawn.kind !== 'node' || ctx.done.has(spawn.id)) return false;
    if (Number(spawn.data?.order) === q.progress + 1) {
      ctx.done.add(spawn.id);
      q.progress++;
      q.step = q.goal;
      return true;
    }
    // Sai thứ tự: tắt lại các vật đã bật của bước này.
    for (const id of [...ctx.done]) if (id.startsWith('node') && ctx.nodesOf?.(q).includes(id)) ctx.done.delete(id);
    q.progress = 0;
    q.step = `Sai thứ tự — bắt đầu lại từ số 1 (${q.goal})`;
    return true;
  },
});

/** Cổng sinh quái thật: còn mở thì cứ vài giây sinh thêm quái (World), đứng cạnh + E để đóng. */
registerQuestLogic('st_spawner', {
  targetKey: '',
  place(ctx, q) {
    for (const c of ctx.spread(q.target, (c) => ctx.dist(c) > 1)) ctx.put('spawner', c, { data: { label: q.goal, mark: 'spawner' } });
  },
  pending: (q, spawns, done) => mine(q, spawns, 'spawner').filter((s) => !done.has(s.id)),
  on(q, h, spawn, ctx) {
    if (h !== 'interact' || spawn.kind !== 'spawner' || ctx.done.has(spawn.id)) return false;
    ctx.done.add(spawn.id);
    q.progress++;
    return true;
  },
});

/** Điểm neo: bật (E) → giữ các tường đổi chỗ quanh đó luôn mở (Thành Cổ); vùng khác = ổn định lối đi. */
registerQuestLogic('st_anchor', {
  targetKey: '',
  place(ctx, q) {
    for (const c of ctx.spread(q.target)) ctx.put('anchor', c, { data: { label: q.goal, mark: 'anchor' } });
  },
  pending: (q, spawns, done) => mine(q, spawns, 'anchor').filter((s) => !done.has(s.id)),
  on(q, h, spawn, ctx) {
    if (h !== 'interact' || spawn.kind !== 'anchor' || ctx.done.has(spawn.id)) return false;
    ctx.done.add(spawn.id);
    q.progress++;
    return true;
  },
});

/** E2-9: N bé KHÁC NHAU cùng gạt (E) trong cửa sổ; dạng một người: gạt lần lượt từng vật (mỗi vật một lần). */
registerQuestLogic('st_together', {
  targetKey: '',
  place(ctx, q) {
    for (const c of ctx.spread(q.target)) ctx.put('beacon', c, { data: { label: q.goal, mark: q.mark ?? 'together' } });
  },
  pending: (q, spawns, done) => mine(q, spawns, 'beacon').filter((s) => !done.has(s.id)),
  on(q, h, spawn, ctx) {
    const c = ctx.coop;
    if (!c || h !== 'interact' || spawn.kind !== 'beacon' || c.seat < 0 || ctx.done.has(spawn.id)) return false;
    if (c.solo) {
      ctx.done.add(spawn.id);
      q.progress++;
      return true;
    }
    const vals = (q.vals ??= {});
    // Gương Nhật Nguyệt (AC-103N-2-5): hai bé khác nhau VÀ hai đĩa khác nhau — dấu của đĩa thứ hai mang số âm.
    const discs = q.storyId === 'coop_castle';
    const sign = discs && spawn.id !== ctx.nodesOf?.(q)[0] ? -1 : 1;
    vals[`p${c.seat}`] = sign * (c.time + 1); // +1: 0 = chưa gạt
    const win = Math.max(TOGETHER_MIN_MS, q.windowMs ?? 0);
    const live = Object.entries(vals).filter(([k, v]) => k[0] === 'p' && c.time + 1 - Math.abs(v) <= win);
    // Mỗi bé chỉ giữ một dấu (lần gạt mới nhất), nên đếm số đĩa khác nhau cũng là đếm bé khác nhau.
    q.progress = Math.min(discs ? new Set(live.map(([, v]) => v < 0)).size : live.length, q.target);
    if (q.progress >= q.target) for (const id of ctx.nodesOf?.(q) ?? []) ctx.done.add(id);
    return true;
  },
});

/** E2-9: bước vai — vật chỉ bé được giao vai (`seatHasRole`) gạt được; dạng một người: bé nào cũng gạt được. */
registerQuestLogic('st_role', {
  targetKey: '',
  place(ctx, q) {
    const role = q.mark ?? '';
    if (!(COOP_ROLES as readonly string[]).includes(role)) throw new Error(`Bước vai: vai không hợp lệ "${role}" (${COOP_ROLES.join(', ')})`);
    for (const c of ctx.spread(q.target)) ctx.put('beacon', c, { data: { label: q.goal, mark: 'role', role } });
  },
  pending: (q, spawns, done) => mine(q, spawns, 'beacon').filter((s) => !done.has(s.id)),
  on(q, h, spawn, ctx) {
    const c = ctx.coop;
    if (!c || h !== 'interact' || spawn.kind !== 'beacon' || c.seat < 0 || ctx.done.has(spawn.id)) return false;
    if (!c.solo && !seatHasRole(String(spawn.data?.role ?? ''), c.roles, c.seats, c.seat)) return false;
    ctx.done.add(spawn.id);
    q.progress++;
    return true;
  },
});

/** Ghế `seat` làm được vai `role` không: k = min(số vai, số bé); vai thứ r (trong `roles` của quest) giao cho ghế g khi r mod k == g mod k (PD-611, Q6). Vai lạ → false. */
export function seatHasRole(role: string, roles: readonly string[], seats: number, seat: number): boolean {
  const r = roles.indexOf(role);
  const k = Math.min(roles.length, seats);
  return r >= 0 && k >= 1 && seat >= 0 && r % k === seat % k;
}

/** Bước chỉ chờ sự kiện của thế giới (hạ boss, dùng kỹ năng) — không đặt vật thể. */
const eventLogic: QuestLogic = { targetKey: '', place() {}, pending: () => [], on: () => false };
registerQuestLogic('st_boss', eventLogic);
registerQuestLogic('st_skill', eventLogic);

/** Dựng các bước của một nhiệm vụ cốt truyện thành kế hoạch (id `s1`, `s2`…). */
export function buildStoryPlans(content: import('@/content').Content, storyId: string): QuestPlan[] {
  const sq = content.storyById.get(storyId);
  if (!sq) throw new Error(`Nhiệm vụ cốt truyện không tồn tại: ${storyId}`);
  return sq.stages.map((st, i) => ({
    id: `s${i + 1}`,
    templateId: `st_${st.type}`,
    difficulty: 'medium' as QuestDifficulty,
    name: sq.title,
    goal: st.label,
    hint: stageHint(st.type),
    target: st.target,
    guards: st.guards ?? 0,
    storyId,
    after: (st.after ?? []).map((a) => `s${a + 1}`),
    mark: st.mark,
    ...(st.states ? { states: st.states } : {}),
    ...(st.goal !== undefined ? { goalState: st.goal } : {}),
    ...(st.ambush ? { ambush: st.ambush } : {}),
    ...(st.windowMs ? { windowMs: st.windowMs } : {}),
  }));
}

function stageHint(type: string): string {
  switch (type) {
    case 'defeat':
      return 'Quan sát vùng cam báo đòn, né sang ô trống rồi đánh.';
    case 'light':
      return 'Đèn tắt là cột đá có rêu — đứng cạnh và nhấn E.';
    case 'rescue':
      return 'Hạ hết quái canh quanh lồng rồi nhấn E để mở lồng.';
    case 'pickup':
      return 'Vật phát sáng nằm ở nhánh phụ — đi qua là nhặt.';
    case 'clue':
      return 'Dấu hiệu phát sáng cam — đứng cạnh và nhấn E.';
    case 'elite':
      return 'Quái tinh anh có viền vàng — né đòn rồi phản công.';
    case 'escort':
      return 'Xe đi theo bạn khi ở gần và chờ khi bạn đi xa. Dẫn xe qua các điểm dừng.';
    case 'boss':
      return 'Né đòn theo vùng cam, đánh khi nút khóa lộ ra.';
    case 'skill':
      return 'Bấm K để dùng kỹ năng (cần đủ mana).';
    case 'rotate':
      return 'Đứng cạnh và nhấn E để xoay từng nấc, tới khi mũi tên chỉ đúng ký hiệu đích.';
    case 'sequence':
      return 'Bật theo số 1 → 2 → 3… Bật sai số thì làm lại từ số 1 — không cần vội.';
    case 'spawner':
      return 'Cổng tím còn mở thì quái cứ kéo ra — tới sát cổng, nhấn E để đóng.';
    case 'together':
      return 'Cùng bạn gạt cùng lúc: mỗi bé một vật, bấm E gần nhau. Chơi một mình thì gạt lần lượt.';
    case 'role':
      return 'Mỗi bé một việc: tới vật có dấu của mình và nhấn E.';
    case 'anchor':
      return 'Nhấn E ở điểm neo: các tường đổi chỗ quanh đó sẽ đứng yên, giữ lối an toàn.';
    default:
      return 'Tới dấu hiệu phát sáng rồi nhấn E.';
  }
}

/** Hoàn thành khi đủ số lượng (trừ mẫu có luật riêng, vd kho báu: khi mở rương). */
export function isComplete(q: QuestState): boolean {
  const l = registry.get(q.templateId);
  return l?.complete ? l.complete(q) : q.progress >= q.target;
}

export function newQuestState(p: QuestPlan): QuestState {
  return { ...p, progress: 0, done: false, revealed: false, step: p.goal };
}

/** Dựng kế hoạch nhiệm vụ từ mẫu nội dung. Hợp đồng nhiều bước → mỗi bước một kế hoạch `q<i>s<j>` cùng nhóm `q<i>`. */
export function buildQuestPlans(content: import('@/content').Content, specs: QuestSpec[]): QuestPlan[] {
  return specs.flatMap((sp, i) => {
    const t = content.quests.templates.find((x) => x.id === sp.templateId);
    if (!t) return [];
    const stages = t.stages?.[sp.difficulty];
    if (stages) {
      const gid = `q${i + 1}`;
      return stages.map((st, j) => ({
        id: `${gid}s${j + 1}`,
        templateId: `st_${st.type}`,
        difficulty: sp.difficulty,
        name: t.name,
        goal: st.label,
        hint: t.hint,
        target: st.target,
        guards: st.guards ?? 0,
        after: (st.after ?? []).map((a) => `${gid}s${a + 1}`),
        mark: st.mark,
        ...(st.states ? { states: st.states } : {}),
        ...(st.goal !== undefined ? { goalState: st.goal } : {}),
        ...(st.ambush ? { ambush: st.ambush } : {}),
        ...(st.fakes ? { fakes: st.fakes } : {}),
        ...(st.marks ? { marks: st.marks } : {}),
        ...(st.extra ? { extra: st.extra } : {}),
        ...(st.junction ? { junction: st.junction } : {}),
        ...(st.trapsOf !== undefined ? { trapsOf: `${gid}s${st.trapsOf + 1}` } : {}),
        ...(st.waves ? { waves: st.waves, lanes: st.lanes ?? 1, ...(st.rotate ? { rotate: true } : {}) } : {}),
        ...(st.windowMs ? { windowMs: st.windowMs } : {}),
        group: { id: gid, templateId: t.id },
      }));
    }
    const v = t.variants[sp.difficulty];
    const target = v[registry.get(t.id)?.targetKey ?? ''] ?? 1;
    return [{ id: `q${i + 1}`, templateId: t.id, difficulty: sp.difficulty, name: t.name, goal: t.goal.replace('{n}', String(target)), hint: t.hint, target, guards: v['guards'] ?? 0 }];
  });
}

