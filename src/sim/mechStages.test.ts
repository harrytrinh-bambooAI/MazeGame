// Bước nhiệm vụ có cơ chế (xoay / theo thứ tự / cổng sinh quái / điểm neo): bot hoàn thành mọi nhiệm vụ cốt truyện dùng chúng.
import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { skillsFor } from '@/domain/character/skills';
import { Bot } from './bot';
import { buildStoryPlans, newQuestState, questLogic } from './quests';
import { resolveLevel } from './resolveLevel';
import type { SimEvent } from './types';
import { World } from './world';

const content = getContent();
const NEW = ['rotate', 'sequence', 'spawner', 'anchor'];
const quests = content.story.quests.filter((q) => q.kind !== 'epilogue' && !q.stages.some((s) => s.type === 'boss') && q.stages.some((s) => NEW.includes(s.type)));

function geared(lvl: number) {
  // Người chơi tham chiếu có đồ vùng đúng cấp (Docs/balance/BALANCE.md — quái/boss đã cân cho người có đồ).
  return referenceHeroStats(content, 'guardian', lvl);
}

describe('bước nhiệm vụ có cơ chế', () => {
  it('xoay: mỗi E một nấc, khóa khi đúng đích; thứ tự sai thì làm lại từ 1', () => {
    const [rot] = buildStoryPlans(content, 'SQ-BANDO-04'); // mặt số 16 nấc, đích 13
    const q = newQuestState(rot!);
    const sp = { id: 'rotor1', kind: 'rotor', tx: 0, ty: 0, questId: q.id, data: { states: 16, target: 13, start: 0 } };
    const done = new Set<string>();
    const ctx = { done, guardsAlive: () => 0 };
    for (let i = 0; i < 12; i++) expect(questLogic('st_rotate').on(q, 'interact', sp, ctx)).toBe(false);
    expect(questLogic('st_rotate').on(q, 'interact', sp, ctx)).toBe(true);
    expect(q.progress).toBe(1);
    const seq = newQuestState({ ...rot!, id: 's9', templateId: 'st_sequence', target: 3 });
    const n = (k: number) => ({ id: `node${k}`, kind: 'node', tx: 0, ty: 0, questId: 's9', data: { order: k } });
    const sctx = { done, guardsAlive: () => 0, nodesOf: () => ['node1', 'node2', 'node3'] };
    questLogic('st_sequence').on(seq, 'interact', n(1), sctx);
    questLogic('st_sequence').on(seq, 'interact', n(3), sctx);
    expect(seq.progress).toBe(0);
    expect(done.has('node1')).toBe(false);
    for (const k of [1, 2, 3]) questLogic('st_sequence').on(seq, 'interact', n(k), sctx);
    expect(seq.progress).toBe(3);
  });

  it('cổng sinh quái còn mở thì sinh quái (tối đa 2 con sống), đóng thì thôi', () => {
    const r = resolveLevel(content, 'gen:crystal_mine:sp|s=MQ04-03', 17);
    const w = new World(r.level, content, { seed: 's', heroStats: { ...geared(17), hp: 99999 } });
    const sp = w.questObjects.find((o) => o.kind === 'spawner')!;
    w.hero.pos = { x: (sp.tx + 0.5) * 64, y: (sp.ty + 2.5) * 64 };
    const before = w.enemies.length;
    for (let i = 0; i < 60 * 20; i++) { w.hero.hp = w.hero.maxHp; w.step({ mx: 0, my: 0, attack: false, interact: false }); }
    const spawned = w.enemies.length - before;
    expect(spawned).toBeGreaterThanOrEqual(2);
    expect(w.enemies.filter((e) => e.spawnId.startsWith(sp.id) && e.alive).length).toBeLessThanOrEqual(2);
  });

  it('điểm neo ở Thành Cổ giữ tường đổi chỗ quanh đó luôn mở', () => {
    const r = resolveLevel(content, 'gen:gear_citadel:an|s=MQ07-02', 31);
    const w = new World(r.level, content, { seed: 's', heroStats: { ...geared(31), hp: 99999 } });
    const gear = (w as unknown as { mechs: { id: string; inst: { walls: { tx: number; ty: number; anchored?: boolean }[] } }[] }).mechs.find((m) => m.id === 'gear')!.inst;
    const anchor = w.questObjects.find((o) => o.kind === 'anchor')!;
    const near = gear.walls.filter((c) => Math.hypot(c.tx - anchor.tx, c.ty - anchor.ty) <= 5);
    // Bước 1 (học báo trước) xong thì mới bật neo được.
    for (const q of w.quests) if (q.id === 's1') q.progress = q.target;
    (w as unknown as { questHook(h: string, s: unknown): void }).questHook('interact', anchor);
    expect(w.questDone.has(anchor.id)).toBe(true);
    expect(near.every((c) => c.anchored)).toBe(true);
    expect(near.length).toBeGreaterThan(0);
  });

  it.each(quests.map((q) => [q.id, q.region, q.title] as const))('bot hoàn thành %s (%s) · %s', (id) => {
    const q = content.storyById.get(id)!;
    const r = resolveLevel(content, `gen:${q.region}:m-${id}|s=${id}`, q.minLevel);
    const lvl = Math.max(5, q.minLevel);
    const w = new World(r.level, content, { seed: 's', heroStats: geared(lvl) });
    w.hero.skills = skillsFor(content, 'guardian', lvl);
    const bot = new Bot(w);
    const seen: SimEvent[] = [];
    for (let t = 0; t < 60 * 60 * 25; t++) {
      w.step(bot.input());
      for (const e of w.drainEvents()) seen.push(e);
      if (seen.some((e) => e.type === 'storyComplete')) break;
    }
    expect(seen.some((e) => e.type === 'storyComplete'), w.quests.map((x) => `${x.goal} ${x.progress}/${x.target}`).join(' | ')).toBe(true);
  }, 1_200_000); // máy chung tải cao: Lâu Đài cần hơn 5 phút
});
