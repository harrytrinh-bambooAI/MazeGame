// Lô 2 tự động hoá (Docs/qa/AUTOMATION-PLAN.md) — Sven: hợp đồng Mỏ Pha Lê "Tìm chìa" (US-M4MINE-19) và "Sửa xe mỏ" (US-M4MINE-21).
// Tệp riêng (không chen vào quests.test.ts) để Lô 4/6/7 cùng mở rộng quests.test.ts không đụng nhau.
import { getContent, type QuestDifficulty } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { skillsFor } from '@/domain/character/skills';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { Bot } from './bot';
import type { Spawn } from './level';
import { encodeQuests } from './quests';
import { resolveLevel } from './resolveLevel';
import type { SimEvent } from './types';
import { World } from './world';

const content = getContent();

function mine(templateId: string, difficulty: QuestDifficulty, seed = 'l2') {
  const r = resolveLevel(content, `gen:crystal_mine:${seed}${encodeQuests([{ templateId, difficulty }])}`, 15);
  const w = new World(r.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 40) });
  // Chỉ giữ quái thuộc nhiệm vụ (bước "bảo vệ"), bỏ quái thường cho gọn.
  const keep = new Set(r.level.spawns.filter((s) => s.kind === 'enemy' && s.questId).map((s) => s.id));
  const qe = w.enemies.filter((e) => keep.has(e.spawnId));
  w.enemies.length = 0;
  w.enemies.push(...qe);
  const events: SimEvent[] = [];
  const step = (interact = false) => {
    w.hero.hp = w.hero.maxHp;
    w.step({ mx: 0, my: 0, attack: false, interact });
    events.push(...w.drainEvents());
  };
  const goTo = (s: { tx: number; ty: number }) => (w.hero.pos = { x: s.tx * 64 + 32, y: s.ty * 64 + 32 });
  /** Đi qua (nhặt). */
  const walk = (s: Spawn) => {
    goTo(s);
    step();
    step();
  };
  /** Đứng cạnh + E. */
  const use = (s: Spawn) => {
    goTo(s);
    step(true);
    step();
  };
  const stage = (n: number) => w.quests.find((q) => q.id === `q1s${n}`)!;
  const objs = (n: number, kind?: Spawn['kind']) => r.level.spawns.filter((s) => s.questId === `q1s${n}` && (!kind || s.kind === kind));
  const groupDone = () => events.find((e) => e.type === 'questComplete' && e.questId === 'q1');
  return { r, w, events, step, walk, use, stage, objs, groupDone };
}

const rewardMul = (d: QuestDifficulty) => content.quests.difficulties.find((x) => x.id === d)!.rewardMul;
const S = 6; // cellSize Mỏ
const cell = (s: Spawn) => `${Math.floor((s.tx - 1) / S)},${Math.floor((s.ty - 1) / S)}`;

describe('Mỏ Pha Lê · Tìm chìa (Lô 2)', () => {
  it('TC-M4MINE-19-1 Trung bình: 1 chìa → mở cửa phụ → hoàn thành, thưởng ×1,0', () => {
    const m = mine('find_key', 'medium');
    const keys = m.objs(1, 'supply');
    expect(keys).toHaveLength(1);
    m.walk(keys[0]!);
    expect(m.stage(1).done || m.stage(1).progress).toBe(1);
    const door = m.objs(2, 'treasure')[0]!;
    m.use(door);
    const done = m.groupDone();
    expect(done && done.type === 'questComplete' && [done.templateId, done.difficulty]).toEqual(['find_key', 'medium']);
    expect(rewardMul('medium')).toBe(1.0);
  });

  it('TC-M4MINE-19-2 Khó: đúng 2 chìa ở 2 nhánh khác nhau; 1 chìa chưa mở được, đủ 2 mới mở', () => {
    const m = mine('find_key', 'hard');
    const keys = m.objs(1, 'supply');
    expect(keys).toHaveLength(2);
    expect(cell(keys[0]!)).not.toBe(cell(keys[1]!));
    const door = m.objs(2, 'treasure')[0]!;
    m.walk(keys[0]!);
    m.use(door);
    expect(m.events.some((e) => e.type === 'chestOpened')).toBe(false);
    expect(m.groupDone()).toBeUndefined();
    m.walk(keys[1]!);
    m.use(door);
    expect(m.events.some((e) => e.type === 'chestOpened')).toBe(true);
    const done = m.groupDone();
    expect(done && done.type === 'questComplete' && done.difficulty).toBe('hard');
  });

  it('TC-M4MINE-19-3 Rất khó: làm sai thứ tự (chìa/cửa trước chuỗi công tắc) không mở; đúng thứ tự thì mở, thưởng ×1,5', () => {
    const m = mine('find_key', 'very_hard');
    const switches = m.objs(1, 'beacon');
    const keys = m.objs(2, 'supply');
    const door = m.objs(3, 'treasure')[0]!;
    expect(switches).toHaveLength(2);
    expect(keys).toHaveLength(2);
    // Sai thứ tự: nhặt chìa, mở cửa trước khi gạt chuỗi công tắc → không nhận, cửa không mở.
    for (const k of keys) m.walk(k);
    m.use(door);
    expect(m.stage(2).progress).toBe(0);
    expect(m.events.some((e) => e.type === 'chestOpened')).toBe(false);
    // Đúng thứ tự.
    for (const s of switches) m.use(s);
    expect(m.stage(1).progress).toBe(2);
    for (const k of keys) m.walk(k);
    expect(m.stage(2).progress).toBe(2);
    m.use(door);
    const done = m.groupDone();
    expect(done && done.type === 'questComplete' && done.difficulty).toBe('very_hard');
    expect(rewardMul('very_hard')).toBe(1.5);
  });
});

describe('Mỏ Pha Lê · Sửa xe mỏ (Lô 2)', () => {
  it('TC-M4MINE-21-1 Trung bình: thu 2 bộ phận → lắp được → hoàn thành', () => {
    const m = mine('repair', 'medium');
    const parts = m.objs(1, 'supply');
    expect(parts).toHaveLength(2);
    for (const p of parts) m.walk(p);
    const spot = m.objs(2, 'beacon');
    expect(spot).toHaveLength(1);
    m.use(spot[0]!);
    expect(m.stage(2).progress).toBe(1);
    expect(m.groupDone()).toBeDefined();
  });

  // AC-M4MINE-21-1 "xe chạy trên ray sau khi lắp" (BUG-L2-09 đã sửa): lắp xong → còi xe ≥ 1 s rồi xe chạy.
  it('TC-M4MINE-21-1 Trung bình: xe chạy trên ray sau khi lắp', () => {
    const m = mine('repair', 'medium');
    for (const p of m.objs(1, 'supply')) m.walk(p);
    const cartFx = () => m.events.filter((e) => e.type === 'bossFx' && (e.fx === 'cart_horn' || e.fx === 'cart_go'));
    expect(cartFx(), 'chưa lắp thì xe chưa chạy').toHaveLength(0);
    m.use(m.objs(2, 'beacon')[0]!);
    const t0 = m.w.time;
    let goAt = -1;
    for (let i = 0; i < 120 && goAt < 0; i++) {
      m.step();
      if (cartFx().some((e) => e.type === 'bossFx' && e.fx === 'cart_go')) goAt = m.w.time;
    }
    expect(cartFx().map((e) => e.type === 'bossFx' && e.fx)).toEqual(['cart_horn', 'cart_go']);
    expect(goAt - t0, 'còi báo trước ≥ 1 s (sai số dấu phẩy động)').toBeGreaterThan(999);
  });

  it('TC-M4MINE-21-1 vùng không có cờ repairCart (Đầm: sửa cầu) thì không có xe chạy', () => {
    const r = resolveLevel(content, `gen:mist_swamp:l2${encodeQuests([{ templateId: 'repair', difficulty: 'medium' }])}`, 25);
    const w = new World(r.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 40) });
    w.enemies.length = 0;
    const ev: SimEvent[] = [];
    const st = (interact = false) => {
      w.step({ mx: 0, my: 0, attack: false, interact });
      ev.push(...w.drainEvents());
    };
    for (const s of r.level.spawns.filter((x) => x.questId === 'q1s1')) {
      w.hero.pos = { x: s.tx * 64 + 32, y: s.ty * 64 + 32 };
      st();
      st();
    }
    const spot = r.level.spawns.find((x) => x.questId === 'q1s2')!;
    w.hero.pos = { x: spot.tx * 64 + 32, y: spot.ty * 64 + 32 };
    st(true);
    for (let i = 0; i < 120; i++) st();
    expect(ev.some((e) => e.type === 'questComplete' && e.questId === 'q1')).toBe(true);
    expect(ev.some((e) => e.type === 'bossFx' && (e.fx === 'cart_horn' || e.fx === 'cart_go'))).toBe(false);
  });

  it('TC-M4MINE-21-2 Khó: lắp khi chưa có bộ phận / chỗ không phát sáng thì không nhận; lắp đúng 2 vị trí thì xong', () => {
    const m = mine('repair', 'hard');
    const spots = m.objs(2, 'beacon');
    expect(spots).toHaveLength(2);
    m.use(spots[0]!);
    expect(m.stage(2).progress).toBe(0);
    expect(m.events.some((e) => e.type === 'questLocked' && e.questId === 'q1s2')).toBe(true);
    for (const p of m.objs(1, 'supply')) m.walk(p);
    // Chỗ sai: ô xuất phát (không phải chỗ lắp) → không tiến độ.
    m.use(m.r.level.spawns.find((s) => s.kind === 'hero')!);
    expect(m.stage(2).progress).toBe(0);
    m.use(spots[0]!);
    expect(m.stage(2).progress).toBe(1);
    expect(m.groupDone()).toBeUndefined();
    m.use(spots[1]!);
    expect(m.groupDone()).toBeDefined();
  });

  it('TC-M4MINE-21-2 Rất khó: phải đổi ray (sau khi lắp) và bảo vệ chỗ sửa (hạ 3 quái) mới xong', () => {
    const m = mine('repair', 'very_hard');
    const rail = m.objs(3, 'beacon');
    expect(rail).toHaveLength(1);
    m.use(rail[0]!); // đổi ray trước khi lắp → khóa
    expect(m.stage(3).progress).toBe(0);
    for (const p of m.objs(1, 'supply')) m.walk(p);
    for (const s of m.objs(2, 'beacon')) m.use(s);
    m.use(rail[0]!);
    expect(m.stage(3).progress).toBe(1);
    expect(m.groupDone(), 'chưa bảo vệ chỗ sửa').toBeUndefined();
    const guards = new Set(m.objs(4).filter((s) => s.kind === 'enemy').map((s) => s.id));
    expect(guards.size).toBe(3);
    for (const e of m.w.enemies.filter((x) => guards.has(x.spawnId))) m.w.hitEnemy(e, 1e9, e.pos, 0, 0);
    m.step();
    expect(m.stage(4).progress).toBe(3);
    expect(m.groupDone()).toBeDefined();
  });
});

// "Bot hoàn thành được cả 3 độ khó" (S2-c): bot tự chơi mê cung Mỏ có hợp đồng, nhận thưởng nhóm và tới lối ra.
describe('Mỏ Pha Lê · bot làm xong Tìm chìa / Sửa xe mỏ ở 3 độ khó', () => {
  const DIFFS: QuestDifficulty[] = ['medium', 'hard', 'very_hard'];
  const cases = (['find_key', 'repair'] as const).flatMap((t) => DIFFS.map((d) => [t === 'find_key' ? 'TC-M4MINE-19' : 'TC-M4MINE-21', t, d] as const));
  it.each(cases)('%s bot hoàn thành %s ở Mỏ (%s)', (_tc, templateId, difficulty) => {
    const lvl = content.regionById.get('crystal_mine')!.levelRange![0];
    const r = resolveLevel(content, `gen:crystal_mine:bot-${templateId}-${difficulty}${encodeQuests([{ templateId, difficulty }])}`, lvl);
    const w = new World(r.level, content, { seed: 's', heroStats: referenceHeroStats(content, 'guardian', lvl) });
    w.hero.skills = skillsFor(content, 'guardian', lvl);
    const bot = new Bot(w);
    let rewarded = false;
    let cartGo = false;
    let exit = false;
    for (let t = 0; t < 60 * 60 * 25 && !exit; t++) {
      w.step(bot.input());
      for (const e of w.drainEvents()) {
        if (e.type === 'questComplete' && !e.stepOf && e.templateId === templateId) rewarded = true;
        if (e.type === 'bossFx' && e.fx === 'cart_go') cartGo = true;
        if (e.type === 'exitReached') exit = true;
      }
    }
    expect(rewarded, 'nhận thưởng hợp đồng').toBe(true);
    if (templateId === 'repair') expect(cartGo, 'xe mỏ chạy sau khi lắp').toBe(true);
    expect(exit).toBe(true);
  }, 300_000);
});
