// Thời lượng (đo 13/12, tải máy ~7, 1 worker): không treo, nhưng CHẬM vì vitest chạy tuần tự trong một tệp và Bot
// (src/sim/bot.ts, tìm đường mỗi bước) chiếm ~95% thời gian: Thành Cổ 20–33 s/ca, Lâu Đài 57–67 s/ca, cả tệp ~8 phút.
// Trần ngoài khi chạy QA nên ≥ 900 s, hoặc lọc `-t "vùng sau · MQ09"` để chạy riêng. Vòng lặp nào cũng có trần bước.
import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { baseStats } from '@/domain/character/stats';
import { skillsFor } from '@/domain/character/skills';
import { Bot } from './bot';
import { resolveLevel } from './resolveLevel';
import type { SimEvent } from './types';
import { World } from './world';

const content = getContent();
/** Chỉ số nhân vật ở cấp `lvl` kèm trang bị tương đương (bot không mặc đồ): HP/ATK/DEF ×(1 + lvl/40). */
function geared(lvl: number) {
  // Người chơi tham chiếu có đồ vùng đúng cấp (Docs/balance/BALANCE.md — quái/boss đã cân cho người có đồ).
  return referenceHeroStats(content, 'guardian', lvl);
}
const all = content.story.quests.filter((q) => q.kind !== 'epilogue'); // EP01 chơi ở làng, không có mê cung

/** Chơi bằng bot tới khi xong nhiệm vụ cốt truyện (và thoát được màn). */
function play(storyId: string, seed = 'a') {
  const q = content.storyById.get(storyId)!;
  const hasBoss = q.stages.some((s) => s.type === 'boss');
  const id = hasBoss ? `boss:${q.region}|s=${storyId}` : `gen:${q.region}:${seed}|s=${storyId}`;
  const r = resolveLevel(content, id, q.minLevel);
  const w = new World(r.level, content, { seed: 's', heroStats: hasBoss ? referenceHeroStats(content, 'guardian', Math.max(q.minLevel, 10)) : geared(Math.max(q.minLevel, 5)) });
  w.hero.skills = skillsFor(content, 'guardian', Math.max(q.minLevel, hasBoss ? 10 : 5));
  const bot = new Bot(w);
  const seen: SimEvent[] = [];
  let done = false;
  // Trần 30 phút sim (108 000 bước) để không bao giờ lặp vô hạn. Cờ `done` thay cho quét lại cả mảng sự kiện mỗi bước.
  for (let t = 0; t < 60 * 60 * 30 && !done; t++) {
    w.step(bot.input());
    for (const e of w.drainEvents()) (seen.push(e), e.type === 'storyComplete' && (done = true));
  }
  return { w, seen };
}

describe('nhiệm vụ cốt truyện — bot chơi được', () => {
  const forest = all.filter((q) => q.region === 'forest');
  it.each(forest.map((q) => [q.id, q.title] as const))('%s · %s', (id) => {
    const { seen, w } = play(id);
    const done = seen.filter((e) => e.type === 'storyComplete');
    expect(done).toHaveLength(1);
    expect(w.quests.every((q) => q.step === 'Hoàn thành!')).toBe(true);
  });

  it('nhiều seed: mọi nhiệm vụ cốt truyện Rừng (trừ boss) đều hoàn thành được', () => {
    for (const q of forest.filter((x) => !x.stages.some((s) => s.type === 'boss'))) {
      for (const seed of ['b', 'c', 'd', 'e', 'f']) {
        const { seen } = play(q.id, seed);
        expect(seen.some((e) => e.type === 'storyComplete'), `${q.id}/${seed}`).toBe(true);
      }
    }
  }, 1_200_000);

  it.each(all.filter((q) => q.stages.some((s) => s.type === 'boss')).map((q) => [q.id, q.region] as const))('%s · trận boss %s hoàn thành được', (id) => {
    const q = content.storyById.get(id)!;
    const r = resolveLevel(content, `boss:${q.region}|s=${id}`, q.minLevel);
    const lvl = content.regionById.get(q.region)!.levelRange![1];
    const w = new World(r.level, content, { seed: 's', heroStats: referenceHeroStats(content, 'guardian', lvl) });
    w.hero.skills = skillsFor(content, 'guardian', lvl);
    const bot = new Bot(w);
    let done = false;
    for (let t = 0; t < 60 * 60 * 12 && !done; t++) {
      w.step(bot.input());
      for (const e of w.drainEvents()) if (e.type === 'storyComplete') done = true;
    }
    expect(done).toBe(true);
  });

  it('bước khóa không nhận tiến độ trước bước trước', () => {
    const r = resolveLevel(content, 'gen:forest:order|s=MQ01-03', 3);
    const w = new World(r.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 3) });
    const locked = w.quests.find((q) => q.templateId === 'st_pickup')!;
    expect(w.stageLocked(locked)).toBe(true);
    const sup = r.level.spawns.find((s) => s.questId === locked.id)!;
    w.hero.pos = { x: sup.tx * 64 + 32, y: sup.ty * 64 + 32 };
    w.step({ mx: 0, my: 0, attack: false, interact: false });
    expect(locked.progress).toBe(0);
  });

  const later = all.filter((q) => q.region !== 'forest' && !q.stages.some((s) => s.type === 'boss'));
  it.each(later.map((q) => [q.id, q.title] as const))('vùng sau · %s · %s', (id) => {
    const { seen } = play(id, 'z');
    expect(seen.some((e) => e.type === 'storyComplete')).toBe(true);
  }, 1_200_000); // MQ10-01 (cầu nhiều lớp) ~40 s chạy riêng, quá 60 s khi chạy song song

  it('mọi nhiệm vụ cốt truyện của vùng khác sinh được mê cung hợp lệ (trừ boss)', () => {
    for (const q of all.filter((x) => x.region !== 'forest' && !x.stages.some((s) => s.type === 'boss'))) {
      const r = resolveLevel(content, `gen:${q.region}:v|s=${q.id}`, q.minLevel);
      expect(r.level.quests?.length, q.id).toBe(q.stages.length);
    }
  });
});
