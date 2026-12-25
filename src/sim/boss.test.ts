import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { MOSS_BEAR } from './boss';
import { bossArena } from './bossArenas';
import { Bot } from './bot';
import type { SimEvent } from './types';
import { resolveLevel } from './resolveLevel';
import { validateLevel } from './validate';
import { World } from './world';

const content = getContent();

function fight(seed: string, heroLevel = 10) {
  const arena = bossArena('forest', 10)!;
  const w = new World(arena.level, content, { seed, heroStats: baseStats(content.classes.get('guardian')!, content.progression, heroLevel) });
  const bot = new Bot(w);
  const types: SimEvent['type'][] = [];
  const telegraphs: { at: number; ms: number }[] = [];
  let hurtTimes: number[] = [];
  let done = false;
  for (let i = 0; i < 60 * 60 * 8 && !done; i++) {
    w.step(bot.input());
    for (const e of w.drainEvents()) {
      types.push(e.type);
      if (e.type === 'telegraph') telegraphs.push({ at: w.time, ms: e.durationMs });
      if (e.type === 'heroHurt') hurtTimes.push(w.time);
      if (e.type === 'exitReached') done = true;
    }
  }
  return { w, types, telegraphs, hurtTimes, done };
}

describe('Boss Gấu Rêu', () => {
  it('phòng boss hợp lệ', () => {
    expect(validateLevel(bossArena('forest', 10)!.level).errors).toEqual([]);
  });

  it('lối thoát khóa tới khi thanh tẩy boss', () => {
    const arena = bossArena('forest', 10)!;
    const w = new World(arena.level, content, { seed: 'x', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 10) });
    const exit = w.exits[0]!;
    w.hero.pos = { x: exit.tx * 64 + 32, y: (exit.ty + 1) * 64 + 32 };
    w.step({ mx: 0, my: 0, attack: false, interact: true });
    expect(w.drainEvents().map((e) => e.type)).toContain('exitLocked');
  });

  it('TC-M4X-03-2: mê cung phụ không có boss → thoát chỉ phát exitReached, không bossDefeated (không có đường mở vùng kế)', () => {
    for (const regionId of ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle']) {
      const lv = content.regionById.get(regionId)!.levelRange![0];
      const r = resolveLevel(content, `gen:${regionId}:side1`, lv);
      expect(r.level.spawns.some((s) => s.kind === 'boss'), regionId).toBe(false);
      const w = new World(r.level, content, { seed: 'x', heroStats: baseStats(content.classes.get('guardian')!, content.progression, lv) });
      expect(w.boss ?? null).toBeNull();
      const exit = w.exits[0]!;
      w.hero.pos = { x: exit.tx * 64 + 32, y: exit.ty * 64 + 32 };
      w.hero.prev = { ...w.hero.pos };
      const types: SimEvent['type'][] = [];
      for (let i = 0; i < 5; i++) {
        w.step({ mx: 0, my: 0, attack: false, interact: true });
        types.push(...w.drainEvents().map((e) => e.type));
      }
      expect(types, regionId).toContain('exitReached');
      expect(types).not.toContain('exitLocked');
      expect(types).not.toContain('bossDefeated');
    }
  });

  it.each(['a', 'b', 'c', 'd'])('bot biết né thắng được boss ở cấp 10 (seed %s), đủ 2 giai đoạn', (seed) => {
    const r = fight(seed);
    const downs = r.types.filter((t) => t === 'heroDown').length;
    console.log(`boss/${seed}: ${(r.w.time / 60000).toFixed(1)} phút, trúng ${r.hurtTimes.length} đòn, bị hạ ${downs}, choáng ${r.types.filter((t) => t === 'bossStunned').length}`);
    expect(r.types).toContain('bossAwake');
    expect(r.types).toContain('bossPhase');
    expect(r.types).toContain('bossDefeated');
    expect(r.done).toBe(true);
    expect(downs).toBeLessThanOrEqual(2);
    expect(r.w.slowTiles.size).toBeGreaterThan(0);
  });

  it('mọi đòn boss báo trước ≥ 0,8 giây', () => {
    const r = fight('t');
    expect(Math.min(...r.telegraphs.map((t) => t.ms))).toBeGreaterThanOrEqual(800);
  });

  it('bị hạ ở GĐ2 → boss giữ mốc 50% HP', () => {
    const arena = bossArena('forest', 10)!;
    const w = new World(arena.level, content, { seed: 'p', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 10) });
    w.boss!.phase = 2;
    w.boss!.hp = 10;
    w.boss!.reset(0);
    expect(w.boss!.hp).toBe(Math.round(w.boss!.maxHp * MOSS_BEAR.phase2At));
  });
});

describe('Boss với mọi nghề', () => {
  for (const [cls, weapon, shield] of [['ranger', 'bow', false], ['mage', 'wand', true], ['guardian', 'hammer', false]] as const) {
    it(`${cls} (${weapon}) thắng được Gấu Rêu ở cấp 10`, () => {
      const arena = bossArena('forest', 10)!;
      const w = new World(arena.level, content, { seed: cls, heroStats: baseStats(content.classes.get(cls)!, content.progression, 10) });
      w.hero.weapon = weapon;
      w.hero.hasShield = shield;
      const bot = new Bot(w);
      let done = false;
      let downs = 0;
      for (let i = 0; i < 60 * 60 * 8 && !done; i++) {
        w.step(bot.input());
        for (const e of w.drainEvents()) {
          if (e.type === 'exitReached') done = true;
          if (e.type === 'heroDown') downs++;
        }
      }
      console.log(`boss/${cls}: ${(w.time / 60000).toFixed(1)} phút, bị hạ ${downs}`);
      expect(done).toBe(true);
      expect(downs).toBeLessThanOrEqual(3);
    });
  }
});
