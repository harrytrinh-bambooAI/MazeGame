// Lô 4 tự động hoá (Docs/qa/AUTOMATION-PLAN.md) — Sven: hợp đồng Đầm Lầy Sương "Hộ tống" (US-M4SWAMP-19), "Quái trộm đồ"
// (US-M4SWAMP-21), "Thắp sáng mê cung" Rất khó (US-M4SWAMP-22). Tệp riêng để Lô 1/6/7 mở rộng quests.test.ts không đụng nhau.
import { getContent, type QuestDifficulty } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { Bot } from './bot';
import type { Spawn } from './level';
import { encodeQuests, questLogic } from './quests';
import { resolveLevel } from './resolveLevel';
import type { SimEvent } from './types';
import { ESCORT_CART_HP, World } from './world';

const content = getContent();
const TILE = 64;
const idle = { mx: 0, my: 0, attack: false, interact: false };

function swamp(templateId: string, difficulty: QuestDifficulty, seed = 'l4', keepEnemies = false) {
  const r = resolveLevel(content, `gen:mist_swamp:${seed}${encodeQuests([{ templateId, difficulty }])}`, 25);
  const w = new World(r.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 45) });
  if (!keepEnemies) {
    // Chỉ giữ quái thuộc nhiệm vụ, bỏ quái thường cho gọn.
    const keep = new Set(r.level.spawns.filter((s) => s.kind === 'enemy' && s.questId).map((s) => s.id));
    const qe = w.enemies.filter((e) => keep.has(e.spawnId));
    w.enemies.length = 0;
    w.enemies.push(...qe);
  }
  const events: SimEvent[] = [];
  const step = (input = idle) => {
    w.hero.hp = w.hero.maxHp;
    w.step(input);
    events.push(...w.drainEvents());
  };
  const at = (s: { tx: number; ty: number }) => ({ x: s.tx * TILE + 32, y: s.ty * TILE + 32 });
  const use = (s: Spawn) => {
    w.hero.pos = at(s);
    step({ ...idle, interact: true });
    step();
  };
  const objs = (id: string, kind?: Spawn['kind']) => r.level.spawns.filter((s) => s.questId === id && (!kind || s.kind === kind));
  const groupDone = (gid = 'q1') => events.find((e) => e.type === 'questComplete' && e.questId === gid);
  /** Cho bot chơi tới khi xong nhóm nhiệm vụ (tối đa `min` phút). */
  const bot = (min = 12) => {
    const b = new Bot(w);
    for (let t = 0; t < 60 * 60 * min && !groupDone(); t++) step(b.input());
    return !!groupDone();
  };
  return { r, w, events, step, at, use, objs, groupDone, bot };
}
const progressOrder = (events: SimEvent[]) => events.filter((e) => e.type === 'questProgress' || e.type === 'questComplete').map((e) => (e as { questId: string }).questId);

describe('Đầm Lầy Sương · Hộ tống (Lô 4)', () => {
  it('TC-M4SWAMP-19-1 Trung bình: tuyến ngắn 1 điểm dừng; xe theo bé khi ở gần, chờ khi bé dừng/đi xa; tới đích thì hoàn thành', () => {
    const m = swamp('escort', 'medium');
    expect(m.objs('q1s1', 'stop')).toHaveLength(1);
    const cart = m.w.cart!;
    expect(cart).toBeTruthy();
    // Bé đứng xa > 9 ô: xe chờ.
    const c0 = { ...cart.pos };
    m.w.hero.pos = { x: c0.x + 30 * TILE, y: c0.y };
    for (let i = 0; i < 60; i++) m.step();
    expect(Math.hypot(cart.pos.x - c0.x, cart.pos.y - c0.y)).toBe(0);
    // Bé đứng yên gần xe (≤ 2 ô): xe không chạy vượt, đứng chờ.
    m.w.hero.pos = { ...c0, x: c0.x + 1 };
    for (let i = 0; i < 60; i++) m.step();
    expect(Math.hypot(cart.pos.x - c0.x, cart.pos.y - c0.y)).toBe(0);
    // Bot dẫn xe tới đích.
    expect(m.bot()).toBe(true);
    const done = m.groupDone();
    expect(done && done.type === 'questComplete' && [done.templateId, done.difficulty]).toEqual(['escort', 'medium']);
    expect(m.events.some((e) => e.type === 'cartStop')).toBe(true);
  });

  it('TC-M4SWAMP-19-2 Khó: nhiều điểm dừng (3); Rất khó: chọn tuyến (cần gạt) + dọn 3 vật cản, xe chờ tới khi chọn tuyến; bot hoàn thành cả hai', () => {
    const h = swamp('escort', 'hard');
    expect(h.objs('q1s1', 'stop')).toHaveLength(3);
    expect(h.bot()).toBe(true);
    expect(h.events.filter((e) => e.type === 'cartStop').length).toBe(3);

    const v = swamp('escort', 'very_hard');
    expect(v.r.level.spawns.filter((s) => s.kind === 'enemy' && s.questId === 'q1s2')).toHaveLength(3);
    const stages = v.w.quests.map((q) => [q.templateId, q.target, q.mark ?? '']);
    expect(stages).toEqual([['st_visit', 1, 'switch'], ['st_defeat', 3, ''], ['st_escort', 3, '']]);
    const escort = v.w.quests.find((q) => q.templateId === 'st_escort')!;
    expect(v.w.stageLocked(escort)).toBe(true);
    // Xe đứng chờ khi chưa chọn tuyến dù bé ở gần (3 ô).
    const cart = v.w.cart!;
    const c0 = { ...cart.pos };
    v.w.hero.pos = { x: c0.x + 3 * TILE, y: c0.y };
    for (let i = 0; i < 60; i++) v.step();
    expect(cart.pos).toEqual(c0);
    v.use(v.objs('q1s1', 'beacon')[0]!);
    expect(v.w.stageLocked(escort)).toBe(false);
    // Dọn vật cản: tới cạnh từng quái thuộc bước và đánh (bot đôi khi bỏ sót quái ở góc khuất).
    for (const e of v.w.enemies.filter((x) => v.objs('q1s2', 'enemy').some((s) => s.id === x.spawnId))) {
      for (let i = 0; i < 60 * 30 && e.alive; i++) {
        v.w.hero.pos = { x: e.pos.x - 40, y: e.pos.y };
        v.step({ mx: 1, my: 0, attack: true, interact: false });
      }
    }
    expect(v.w.quests[1]!.progress).toBe(3);
    // Bé quay về chỗ xe (xe chỉ theo khi bé trong 9 ô) rồi để bot dẫn xe.
    v.w.hero.pos = { ...v.w.cart!.pos };
    v.step();
    expect(v.bot(15)).toBe(true);
    expect(v.events.filter((e) => e.type === 'cartStop').length).toBe(3);
  });

  // BUG-L4-04 đã sửa (S3-c · Hank): Khó có phục kích 2 ga × 2 quái thuộc bước; xe hợp đồng có máu, ga = điểm khôi phục.
  it('TC-M4SWAMP-19-2 Khó có phục kích (quái thuộc nhiệm vụ trên tuyến) và xe/NPC có máu + điểm khôi phục', () => {
    const h = swamp('escort', 'hard', 'l4', true);
    const stops = h.objs('q1s1', 'stop');
    const ambush = h.r.level.spawns.filter((s) => s.kind === 'enemy' && s.questId?.startsWith('q1'));
    expect(ambush).toHaveLength(4);
    // Quái phục kích nằm ở ô lớn của 2 ga đầu.
    for (const a of ambush) expect(stops.slice(0, 2).some((st) => Math.max(Math.abs(st.tx - a.tx), Math.abs(st.ty - a.ty)) <= 4)).toBe(true);
    const cart = h.w.cart!;
    expect(cart.hp).toBe(ESCORT_CART_HP);
    // Quái sát xe → xe mất máu.
    const foe = h.w.enemies.find((e) => e.alive)!;
    const home = { ...cart.pos };
    h.w.hero.pos = { x: home.x + 30 * TILE, y: home.y };
    foe.pos = { x: cart.pos.x + 20, y: cart.pos.y };
    h.step();
    expect(cart.hp!).toBeLessThan(ESCORT_CART_HP);
    // Hết máu → về điểm khôi phục (chỗ xuất phát) với máu đầy, không thua nhiệm vụ.
    cart.hp = 0.01;
    cart.pos = { x: home.x + 64, y: home.y };
    foe.pos = { x: cart.pos.x + 20, y: cart.pos.y };
    h.step();
    expect(cart.pos).toEqual(home);
    expect(cart.hp).toBe(ESCORT_CART_HP);
    expect(h.events.some((e) => e.type === 'bossFx' && e.fx === 'cart_down')).toBe(true);
    expect(h.w.quests[0]!.done).toBe(false);
    // Xe nhiệm vụ cốt truyện vẫn bất tử (không có máu).
    const story = new World(resolveLevel(content, 'gen:forest:q1|s=MQ01-04', 6).level, content, { seed: 'e1', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 6) });
    expect(story.cart && story.cart.hp).toBeUndefined();
  });

  it('TC-M4SWAMP-19-2 Khó: tới ga thì xe hồi đầy và ga thành điểm khôi phục; bot dẫn xe qua phục kích hoàn thành', () => {
    const h = swamp('escort', 'hard', 'l4', true);
    const b = new Bot(h.w);
    const cart = h.w.cart!;
    for (let t = 0; t < 60 * 60 * 15 && !h.groupDone(); t++) {
      h.step(b.input());
      if (h.events.some((e) => e.type === 'cartStop') && !h.events.some((e) => e.type === 'bossFx' && e.fx === 'cart_down')) {
        const st = h.events.filter((e) => e.type === 'cartStop').at(-1)!;
        if (st.type === 'cartStop') expect(cart.home).toEqual({ x: st.x, y: st.y });
      }
    }
    expect(h.groupDone()).toBeTruthy();
    expect(h.events.filter((e) => e.type === 'cartStop').length).toBe(3);
  });
});

describe('Đầm Lầy Sương · Quái trộm đồ (Lô 4)', () => {
  it('TC-M4SWAMP-21-1 Trung bình: theo dấu (1) → hạ quái trộm → nhặt lại vật tư, đúng thứ tự; quái trộm khóa tới khi theo dấu xong', () => {
    const m = swamp('thief', 'medium');
    const stages = m.w.quests.map((q) => q.templateId);
    expect(stages).toEqual(['st_clue', 'st_elite', 'st_pickup']);
    expect(m.objs('q1s1', 'clue')).toHaveLength(1);
    expect(m.r.level.spawns.filter((s) => s.questId === 'q1s2' && s.elite)).toHaveLength(1);
    expect(m.w.stageLocked(m.w.quests[1]!)).toBe(true);
    m.use(m.objs('q1s1', 'clue')[0]!);
    expect(m.w.quests[0]!.done || m.w.quests[0]!.progress).toBe(1);
    expect(m.w.stageLocked(m.w.quests[1]!)).toBe(false);
    expect(m.bot()).toBe(true);
    const order = progressOrder(m.events);
    expect(order.indexOf('q1s2')).toBeGreaterThan(order.indexOf('q1s1'));
    expect(order.lastIndexOf('q1s3')).toBeGreaterThan(order.indexOf('q1s2'));
    const done = m.groupDone();
    expect(done && done.type === 'questComplete' && done.templateId).toBe('thief');
  });

  it('TC-M4SWAMP-21-2 Rất khó: phải chặn 2 lối thoát (cổng) trước khi hạ quái trộm; bot hoàn thành; Khó cần 3 dấu', () => {
    const h = swamp('thief', 'hard');
    expect(h.w.quests[0]!.target).toBe(3);
    const v = swamp('thief', 'very_hard');
    expect(v.w.quests.map((q) => [q.templateId, q.target, q.mark ?? ''])).toEqual([
      ['st_clue', 3, ''],
      ['st_visit', 2, 'gate'],
      ['st_elite', 1, ''],
      ['st_pickup', 1, ''],
    ]);
    for (const c of v.objs('q1s1', 'clue')) v.use(c);
    expect(v.w.stageLocked(v.w.quests[2]!)).toBe(true);
    for (const g of v.objs('q1s2', 'beacon')) v.use(g);
    expect(v.w.stageLocked(v.w.quests[2]!)).toBe(false);
    expect(v.bot(15)).toBe(true);
  });

  // BUG-L4-05 đã sửa (S3-c · Hank): Khó/Rất khó thêm 2 dấu giả (data.fake) xen giữa 3 dấu thật.
  it('TC-M4SWAMP-21-2 Khó/Rất khó có dấu giả: đi theo dấu giả không tiến bước', () => {
    for (const d of ['hard', 'very_hard'] as const) {
      const h = swamp('thief', d);
      const clues = h.objs('q1s1', 'clue');
      expect(clues.length).toBeGreaterThan(h.w.quests[0]!.target);
      expect(clues.filter((c) => c.data?.fake)).toHaveLength(2);
      const before = h.w.quests[0]!.progress;
      const fake = clues.find((c) => c.data?.fake);
      h.use(fake!);
      expect(h.w.quests[0]!.progress).toBe(before);
      expect(h.events.some((e) => e.type === 'hint' && e.text === 'fake_clue')).toBe(true);
      expect(h.events.some((e) => e.type === 'questProgress' && e.questId === 'q1s1')).toBe(false);
      // Dấu giả đã tắt: E lại không làm gì; gợi ý/bot chỉ dẫn dấu thật.
      h.use(fake!);
      expect(h.w.quests[0]!.progress).toBe(before);
      const pending = questLogic('st_clue').pending(h.w.quests[0]!, h.r.level.spawns, h.w.questDone);
      expect(pending.every((c) => !c.data?.fake)).toBe(true);
      expect(pending).toHaveLength(3);
    }
    // Trung bình: không có dấu giả.
    expect(swamp('thief', 'medium').objs('q1s1', 'clue').filter((c) => c.data?.fake)).toHaveLength(0);
  });

  it('TC-M4SWAMP-21-2 Khó: bot theo dấu thật (bỏ qua dấu giả), hạ quái trộm, nhặt lại vật tư', () => {
    const h = swamp('thief', 'hard');
    expect(h.bot(15)).toBe(true);
    expect(h.w.quests[0]!.progress).toBe(3);
  });
});

describe('Đầm Lầy Sương · Thắp sáng Rất khó (Lô 4)', () => {
  it('TC-M4SWAMP-22-1 Rất khó ở Đầm: 5 đèn trụ; nối đủ mạng đèn thì hoàn thành', () => {
    const m = swamp('light_maze', 'very_hard');
    const pillars = m.objs('q1', 'light');
    expect(pillars).toHaveLength(5);
    for (const p of pillars) m.use(p);
    const done = m.groupDone();
    expect(done && done.type === 'questComplete' && [done.templateId, done.difficulty]).toEqual(['light_maze', 'very_hard']);
  });

  // BUG-L4-06 đã sửa (S3-c · Hank): đèn trụ Rất khó ở Đầm là mạng đèn (data.opens) của một cầu ánh sáng.
  it('TC-M4SWAMP-22-1 đủ mạng đèn thì "đường mở" (cửa/cầu liên kết đổi trạng thái); thiếu 1 đèn thì chưa mở', () => {
    const m = swamp('light_maze', 'very_hard');
    const solid = () => { let n = 0; for (let y = 0; y < m.w.grid.h; y++) for (let x = 0; x < m.w.grid.w; x++) if (m.w.grid.isSolid(x, y)) n++; return n; };
    const pillars = m.objs('q1', 'light');
    expect(pillars.every((p) => p.data?.opens !== undefined)).toBe(true);
    const before = solid();
    for (const p of pillars.slice(0, -1)) m.use(p);
    expect(solid()).toBe(before);
    m.use(pillars.at(-1)!);
    expect(solid()).toBeLessThan(before);
    expect(m.groupDone()).toBeTruthy();
  });

  it('Thắp sáng ở Đầm: bot hoàn thành cả 3 độ khó; chỉ Rất khó có mạng đèn mở đường', () => {
    for (const d of ['medium', 'hard', 'very_hard'] as const) {
      const m = swamp('light_maze', d);
      expect(m.objs('q1', 'light').some((p) => p.data?.opens !== undefined)).toBe(d === 'very_hard');
      expect(m.bot(15), d).toBe(true);
    }
  });

  it('TC-M4SWAMP-22-2 mạng chưa đủ: thiếu 1 đèn thì chưa hoàn thành, tiến độ báo n/N (4/5)', () => {
    const m = swamp('light_maze', 'very_hard');
    const pillars = m.objs('q1', 'light');
    for (const p of pillars.slice(0, 4)) m.use(p);
    expect(m.groupDone()).toBeUndefined();
    expect(m.w.quests[0]!.done).toBe(false);
    const last = m.events.filter((e) => e.type === 'questProgress').at(-1);
    expect(last && last.type === 'questProgress' && [last.progress, last.target]).toEqual([4, 5]);
    // Dùng lại đèn đã thắp không cộng thêm.
    m.use(pillars[0]!);
    expect(m.w.quests[0]!.progress).toBe(4);
  });
});
