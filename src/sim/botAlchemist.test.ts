// 0.9.7 S97-16 (AC-097-10-15, 10-16): bot Dược Sĩ ném bình buff (chọn bạn) và dùng chiêu Độc; 0 ngoại lệ.
import { describe, expect, it } from 'vitest';
import { getContent, type SkillDef } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { Bot } from './bot';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { STEP_MS, World } from './world';

const content = getContent();
const stats = baseStats(content.classes.get('alchemist')!, content.progression, 10);
const ROOM = ['#########################', '#.......................#', '#.......................#', '#.......................#', '#.......................#', '#.........P.............#', '#.......................#', '#.......................#', '#.......................#', '#.......................#', '#########################'];
const skill = (id: string) => content.classKit.skills.find((s) => s.id === id)! as SkillDef;
const poison = skill('kit_alchemist_doc_10');
const potion = skill('kit_alchemist_yduoc_10');
const seat = { stats: { ...stats, mana: 9999 } };

const run = (n: number, seed: string) => {
  const w = new World(parseAsciiLevel('t', 'forest', 1, ROOM), content, { seed, party: Array.from({ length: n }, () => seat) });
  const h = w.heroes[0]!;
  h.skills = { K: poison, L: potion };
  const e = w.spawnEnemy('moss_wolf', Math.floor((h.pos.x + 90) / TILE), Math.floor(h.pos.y / TILE));
  e.hp = 1e9;
  const bots = w.heroes.map((_, i) => new Bot(w, i));
  const cast = new Set<string>();
  const buffed = new Set<number>();
  for (let i = 0; i < Math.ceil(20000 / STEP_MS); i++) {
    w.step(bots.map((b) => b.input()));
    for (const ev of w.drainEvents()) if (ev.type === 'skillCast' && ev.seat === 0) cast.add(ev.skillId);
    for (const o of w.heroes) if (o.alchBuff.length) buffed.add(o.seat);
  }
  return { cast, buffed };
};

describe('AC-097-10-15 · bot Dược Sĩ', () => {
  it.each(['a', 'b'])('một mình: ném bình (tự uống) và dùng chiêu Độc (%s)', (seed) => {
    const { cast, buffed } = run(1, seed);
    expect([...cast].sort()).toEqual([poison.id, potion.id].sort());
    expect([...buffed]).toEqual([0]);
  });

  it.each(['a', 'b'])('có bạn trong tầm: bình rơi lên bạn, không phải mình (%s)', (seed) => {
    const { cast, buffed } = run(2, seed);
    expect(cast.has(potion.id)).toBe(true);
    expect(buffed.has(1)).toBe(true);
    expect(buffed.has(0)).toBe(false);
  });
});
