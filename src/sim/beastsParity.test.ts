// GT-2, điều kiện golden của Ben (TECH-099 §2.5): G3 không có thú thì không vào nhánh mới, G7 ảnh mạng phòng không Gọi Thú không có khoá `bt`.
// G1 = src/sim/golden + engines/bitparity · G2 = git diff src/sim/golden · G4, G6 = beasts.test.ts · G5 = test Lốc Dao của Sát Thủ.
import { describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import * as beasts from './beasts';
import { Bot } from './bot';
import { resolveLevel } from './resolveLevel';
import { World } from './world';

vi.mock('./beasts', async (orig) => {
  const real = await orig<typeof import('./beasts')>();
  const boom = () => {
    throw new Error('không có thú mà vẫn chạy nhánh thú');
  };
  return { ...real, updateBeasts: vi.fn(boom), beastMarkAt: vi.fn(boom), steerHome: vi.fn(boom), spawnCub: vi.fn(boom) };
});

const content = getContent();
const world = (ids: string[]) => Object.assign(new World(resolveLevel(content, 'gen:gear_citadel:c2', 40, undefined, ids.length).level, content, { seed: 'g3', party: ids.map((id) => ({ stats: baseStats(content.classes.get(id as 'guardian')!, content.progression, 40) })) }), { godMode: true });

describe('G3: 5 nghề cũ chạy bằng bot không đụng mã thú', () => {
  it.each([[['guardian', 'ranger', 'mage']], [['assassin', 'alchemist', 'guardian']]])('%s', (ids) => {
    const w = world(ids);
    const bots = w.heroes.map((_, i) => new Bot(w, {}, i));
    for (let t = 0; t < 3600; t++) {
      w.step(bots.map((b) => b.input()));
      w.drainEvents();
    }
    expect(w.tick).toBe(3600);
    expect(beasts.updateBeasts).not.toHaveBeenCalled();
    expect(w.beasts).toHaveLength(0);
  }, 200_000);
});

it('G7: 60 s, 3 nghề cũ, không ảnh nào có khoá `bt`', () => {
  const w = world(['guardian', 'ranger', 'mage']);
  const bots = w.heroes.map((_, i) => new Bot(w, {}, i));
  expect(w.netFull()).not.toHaveProperty('bt');
  for (let t = 1; t <= 3600; t++) {
    w.step(bots.map((b) => b.input()));
    w.drainEvents();
    if (t % 3 === 0) expect(w.netSnapshot()).not.toHaveProperty('bt');
  }
}, 200_000);
