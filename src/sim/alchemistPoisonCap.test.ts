// K-251231-674 (TECH-DUOC-SI v1.04 mục 11.5, lỗi C5): ở trần RIÊNG của vùng (`poisonMax` 5 hoặc 6 nhỏ hơn trần chung) KHÔNG làm mới hạn độc;
// ở trần CHUNG 6 lớp vẫn làm mới `poisonUntil` (B12c, AC-097-2-5).
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { NO_INPUT } from './types';
import { World } from './world';

const content = getContent();
const stats = baseStats(content.classes.get('alchemist')!, content.progression, 20);
const MAP = ['###################', '#.................#', '#........P........#', '#.................#', '###################'];
function setup() {
  const w = new World(parseAsciiLevel('t', 'forest', 1, MAP), content, { seed: 'cap', heroStats: stats });
  const e = w.spawnEnemy('moss_wolf', Math.floor((w.hero.pos.x + 3 * TILE) / TILE), Math.floor(w.hero.pos.y / TILE));
  e.hp = e.maxHp = 1e9;
  e.cooldownUntil = 1e9;
  return { w, e };
}
const wait = (w: World, ms: number) => {
  for (let t = 0; t < ms; t += 50) {
    w.step(NO_INPUT);
    w.drainEvents();
  }
};

describe('độc: làm mới hạn ở trần vùng và trần chung', () => {
  it('trần riêng của vùng (poisonMax 5): lớp thứ 5 xong thì lần thêm sau KHÔNG làm mới poisonUntil', () => {
    const { w, e } = setup();
    const spec = { stacks: 1, ms: 5000, max: 5 };
    for (let i = 0; i < 5; i++) w.applyPoison(e, spec, 0, e);
    expect(e.poisonStacks).toBe(5);
    const until = e.poisonUntil;
    wait(w, 1000);
    w.applyPoison(e, spec, 0, e);
    expect(e.poisonStacks).toBe(5);
    expect(e.poisonUntil).toBe(until);
  });
  it('chưa chạm trần vùng thì vẫn làm mới (lớp mới đẩy hạn ra xa)', () => {
    const { w, e } = setup();
    const spec = { stacks: 1, ms: 5000, max: 5 };
    w.applyPoison(e, spec, 0, e);
    const u1 = e.poisonUntil;
    wait(w, 1000);
    w.applyPoison(e, spec, 0, e);
    expect(e.poisonUntil).toBeGreaterThan(u1);
  });
  it('trần chung 6 lớp (không max riêng): vẫn làm mới poisonUntil, không thêm lớp (B12c)', () => {
    const { w, e } = setup();
    const spec = { stacks: 1, ms: 5000 };
    for (let i = 0; i < 6; i++) w.applyPoison(e, spec, 0, e);
    expect(e.poisonStacks).toBe(6);
    const until = e.poisonUntil;
    wait(w, 1000);
    w.applyPoison(e, spec, 0, e);
    expect(e.poisonStacks).toBe(6);
    expect(e.poisonUntil).toBeGreaterThan(until);
  });
  it('trần vùng 6 (= trần chung): vẫn làm mới', () => {
    const { w, e } = setup();
    const spec = { stacks: 1, ms: 5000, max: 6 };
    for (let i = 0; i < 6; i++) w.applyPoison(e, spec, 0, e);
    const until = e.poisonUntil;
    wait(w, 1000);
    w.applyPoison(e, spec, 0, e);
    expect(e.poisonUntil).toBeGreaterThan(until);
  });
});
