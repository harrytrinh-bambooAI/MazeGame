// K-251231-730 (BUG-K720-04): số nhịp độc không phụ thuộc pha tung (mốc cộng dồn số thực). Quét mọi khung trong 4 s cho quái và boss, mọi `poisonMs` trong dữ liệu.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { POISON_TICK_MS } from './buffs';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { NO_INPUT } from './types';
import { STEP_MS, World } from './world';

const content = getContent();
const stats = baseStats(content.classes.get('alchemist')!, content.progression, 20);
const MAP = ['#####################', '#...................#', '#........P.....G....#', '#...................#', '#####################'];
const PHASES = 240;
const DURATIONS = [...new Set([...content.classKit.skills, ...content.classKit.weaponSkills].map((s) => Number((s.params as Record<string, unknown>)['poisonMs'] ?? 0)).filter((ms) => ms > 0))];

/** Thế giới mới mỗi pha: chạy `phase` khung trước khi bám độc để T0 đổi; boss thức, đứng trước mặt. */
function setup(phase = 0) {
  const w = new World(parseAsciiLevel('t', 'forest', 1, MAP), content, { seed: 'phase', heroStats: stats });
  w.hero.hp = w.hero.maxHp = 1e9;
  const idle = (n: number) => {
    for (let i = 0; i < n; i++) {
      w.step(NO_INPUT);
      w.drainEvents();
    }
  };
  idle(3);
  const b = w.boss!;
  b.pos = { x: w.hero.pos.x + 3 * TILE, y: w.hero.pos.y };
  b.prev = { ...b.pos };
  b.hp = b.maxHp = 1e9;
  idle(phase);
  const e = w.spawnEnemy('moss_wolf', Math.floor((w.hero.pos.x + 3 * TILE) / TILE), Math.floor(w.hero.pos.y / TILE));
  e.hp = e.maxHp = 1e9;
  e.cooldownUntil = e.freezeUntil = 1e9;
  return { w, e, b };
}

describe('độc: đủ số nhịp ở mọi pha', () => {
  it.each(DURATIONS)('poisonMs %i: quái và boss đều mất đúng ms / 500 nhịp ở mọi pha', (ms) => {
    const bad: string[] = [];
    let bossBlocked = 0;
    for (let phase = 0; phase < PHASES; phase++) {
      const { w, e, b } = setup(phase);
      let foe = 0;
      let boss = 0;
      let up = true;
      w.applyPoison(e, { stacks: 1, ms }, 0, e);
      w.applyPoison(b, { stacks: 1, ms }, 0);
      let hp = e.hp;
      let bhp = b.hp;
      const steps = Math.ceil((ms + 2 * POISON_TICK_MS) / STEP_MS);
      for (let i = 0; i < steps; i++) {
        w.step(NO_INPUT);
        w.drainEvents();
        if (b.invulnerable) up = false;
        if (e.hp < hp) foe++;
        if (b.hp < bhp) boss++;
        hp = e.hp;
        bhp = b.hp;
      }
      if (!up) bossBlocked++;
      if (foe !== ms / POISON_TICK_MS || (up && boss !== ms / POISON_TICK_MS)) bad.push(`${phase}:${foe}/${boss}`);
    }
    expect(bad).toEqual([]);
    expect(bossBlocked).toBeLessThan(PHASES / 2); // boss phải thật sự được đo ở phần lớn pha
  });
  it('thêm lớp đúng khung hết hạn (trước vòng nhịp) không nuốt nhịp cuối', () => {
    const { w, e } = setup();
    w.applyPoison(e, { stacks: 1, ms: 5000 }, 0, e);
    let hp = e.hp;
    let n = 0;
    for (let i = 0; i < 660; i++) {
      // vùng thêm lớp nằm TRƯỚC vòng nhịp trong cùng khung: dựng nhịp vùng rơi đúng khung hết hạn của lớp đầu.
      if (i === 0) w.slowZones.push({ x: e.pos.x, y: e.pos.y, r: 96, until: w.time + 5000 + STEP_MS / 2, mul: 1, poison: { spec: { stacks: 1, ms: 5000 }, seat: 0, every: 5000, nextAt: e.poisonUntil } });
      w.step(NO_INPUT);
      w.drainEvents();
      if (e.hp < hp) n++;
      hp = e.hp;
    }
    expect(n).toBe(20);
  });
});
