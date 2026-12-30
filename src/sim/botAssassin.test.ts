// 0.9.6 K-251231-589 (AC-096-11-11): bot Sát Thủ dùng Hóa Bóng ≥ 1 lần mỗi ván; 0 ngoại lệ khi bé tàng hình.
import { describe, expect, it } from 'vitest';
import { getContent, type SkillDef } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { Bot } from './bot';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { STEP_MS, World } from './world';

const content = getContent();
const stats = baseStats(content.classes.get('guardian')!, content.progression, 10);
const ROOM = ['#########################', '#.......................#', '#.......................#', '#.......................#', '#.......................#', '#.........P.............#', '#.......................#', '#.......................#', '#.......................#', '#.......................#', '#########################'];
const hoaBong = content.classKit.skills.find((s) => s.id === 'kit_assassin_am_10')! as SkillDef;

describe('AC-096-11-11 · bot dùng Hóa Bóng', () => {
  it.each(['a', 'b', 'c'])('có quái trong tầm: bot tàng hình ≥ 1 lần, không ném lỗi (%s)', (seed) => {
    const w = new World(parseAsciiLevel('t', 'forest', 1, ROOM), content, { seed, heroStats: { ...stats, mana: 9999 } });
    w.hero.skills = { K: hoaBong };
    const e = w.spawnEnemy('moss_wolf', Math.floor((w.hero.pos.x + 90) / TILE), Math.floor(w.hero.pos.y / TILE));
    e.hp = 1e9;
    const bot = new Bot(w);
    let hid = 0;
    let was = false;
    for (let i = 0; i < Math.ceil(20000 / STEP_MS); i++) {
      w.step(bot.input());
      w.drainEvents();
      const now = w.hero.stealthUntil > w.time;
      if (now && !was) hid++;
      was = now;
    }
    expect(hid).toBeGreaterThanOrEqual(1);
  });

  it('ván thật (màn đầu Rừng): bot tàng hình ≥ 1 lần, chạy đủ 3 phút không ném lỗi', () => {
    const l = [...content.levels.values()].find((x) => x.regionId === 'forest')!;
    const w = new World(parseAsciiLevel(l.id, l.regionId, l.level, l.rows), content, { seed: 'real', heroStats: { ...stats, mana: 9999 } });
    w.hero.skills = { K: hoaBong };
    const bot = new Bot(w);
    let hid = 0;
    let was = false;
    for (let i = 0; i < Math.ceil(180000 / STEP_MS); i++) {
      w.step(bot.input());
      w.drainEvents();
      const now = w.hero.stealthUntil > w.time;
      if (now && !was) hid++;
      was = now;
    }
    expect(hid).toBeGreaterThanOrEqual(1);
  });
});
