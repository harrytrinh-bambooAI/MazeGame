// K-251231-674 (TECH-DUOC-SI v1.04 mục 11.5) + K-251231-730 (BUG-K720-03): lớp do VÙNG thêm mà quái đã ở trần của vùng (`poisonMax`, kể cả 6) KHÔNG làm mới hạn độc;
// lớp do chiêu thường ở trần CHUNG 6 lớp vẫn làm mới `poisonUntil` (B12c, AC-097-2-5).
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
const BOSS_MAP = ['#####################', '#...................#', '#........P.....G....#', '#...................#', '#####################'];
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

/** Vùng độc của Vạc Lớn đặt ngay chỗ quái, đi qua vòng thêm lớp thật (`updatePoison`). */
function zoneAt(w: World, x: number, y: number, every: number, max: number) {
  w.slowZones.push({ x, y, r: 96, until: w.time + 6000, mul: 0.45, poison: { spec: { stacks: 1, ms: 5000, max }, seat: 0, every, nextAt: w.time + every } });
  w.anyPoison = true;
}

describe('độc: làm mới hạn ở trần vùng và trần chung', () => {
  // BUG-K720-03 (B12c): phân biệt bằng NGUỒN lớp (vùng hay chiêu), không bằng số trần.
  it.each([
    ['a', 950, 6],
    ['b', 1150, 5],
    ['c', 1150, 5],
  ])('vạc dạng %s (mỗi %i ms, trần %i): quái đã ở trần của vùng thì nhịp vùng KHÔNG làm mới hạn', (_, every, max) => {
    const { w, e } = setup();
    w.applyPoison(e, { stacks: max, ms: 5000 }, 0, e);
    const until = e.poisonUntil;
    zoneAt(w, e.pos.x, e.pos.y, every, max);
    wait(w, 9000); // wait() đi 1 khung mỗi 50 → 180 khung = 3 s: đủ 2–3 nhịp vùng
    expect(e.poisonStacks).toBe(max);
    expect(e.poisonUntil).toBe(until);
  });
  // K-251231-744 U6a: nhánh BOSS của vòng thêm lớp cũng phải báo là lớp của vùng.
  it.each([
    ['a', 950, 6],
    ['b', 1150, 5],
    ['c', 1150, 5],
  ])('boss, vạc dạng %s (mỗi %i ms, trần %i): đã ở trần của vùng thì nhịp vùng KHÔNG làm mới hạn', (_, every, max) => {
    const w = new World(parseAsciiLevel('t', 'forest', 1, BOSS_MAP), content, { seed: 'cap', heroStats: stats });
    w.hero.hp = w.hero.maxHp = 1e9;
    wait(w, 50);
    const b = w.boss!;
    b.hp = b.maxHp = 1e9;
    b.pos = { x: w.hero.pos.x + 3 * TILE, y: w.hero.pos.y }; // đưa boss tới gần để thức
    b.prev = { ...b.pos };
    for (let i = 0; i < 600 && b.invulnerable; i++) wait(w, 50);
    expect(b.invulnerable).toBe(false);
    w.applyPoison(b, { stacks: max, ms: 5000 }, 0);
    const until = b.poisonUntil;
    zoneAt(w, b.pos.x, b.pos.y, every, max);
    w.slowZones.at(-1)!.r = 1000; // boss đi lại vẫn nằm trong vùng
    const nextAt = w.slowZones.at(-1)!.poison!.nextAt;
    wait(w, 9000);
    expect(w.slowZones.at(-1)!.poison!.nextAt).toBeGreaterThan(nextAt + every); // vùng đã qua ≥ 2 nhịp
    expect(b.poisonStacks).toBe(max);
    expect(b.poisonUntil).toBe(until);
  });
  it('vùng: chưa chạm trần thì lớp mới vẫn làm mới hạn', () => {
    const { w, e } = setup();
    w.applyPoison(e, { stacks: 1, ms: 5000 }, 0, e);
    const until = e.poisonUntil;
    zoneAt(w, e.pos.x, e.pos.y, 950, 6);
    wait(w, 3000);
    expect(e.poisonStacks).toBe(2);
    expect(e.poisonUntil).toBeGreaterThan(until);
  });
  it('chiêu thường ở trần chung 6: vẫn làm mới poisonUntil, không thêm lớp (B12c, PD-667)', () => {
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
});
