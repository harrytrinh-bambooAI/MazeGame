// Chuỗi ánh sáng (Lâu Đài): thấu kính → gương xoay → bộ thu mở cửa nắng; màn vẫn hợp lệ; bot giải được.
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { Bot } from './bot';
import { Tile } from './grid';
import { resolveLevel } from './resolveLevel';
import { validateLevel } from './validate';
import { World } from './world';

const content = getContent();

describe('chuỗi ánh sáng Lâu Đài Nhật Nguyệt', () => {
  it('nhiều mê cung Lâu Đài có chuỗi ánh sáng; màn hợp lệ', () => {
    let n = 0;
    for (let i = 0; i < 30; i++) {
      const r = resolveLevel(content, `gen:sun_moon_castle:l${i}`, 41);
      expect(validateLevel(r.level).errors, `seed l${i}`).toEqual([]);
      if (r.level.spawns.some((s) => s.kind === 'lmirror')) n++;
    }
    expect(n).toBeGreaterThan(5);
  });

  it('xoay gương tới hướng bộ thu → cửa nắng mở; bot làm được', () => {
    let seed = '';
    for (let i = 0; i < 30 && !seed; i++) if (resolveLevel(content, `gen:sun_moon_castle:l${i}`, 41).level.spawns.some((s) => s.kind === 'lmirror')) seed = `l${i}`;
    const r = resolveLevel(content, `gen:sun_moon_castle:${seed}`, 41);
    const b = baseStats(content.classes.get('guardian')!, content.progression, 45);
    const w = new World(r.level, content, { seed: 's', heroStats: { ...b, hp: b.hp * 2, atk: b.atk * 2, def: b.def * 2 } });
    const gates = r.level.spawns.filter((s) => s.kind === 'lgate');
    expect(gates.every((g) => w.grid.get(g.tx, g.ty) === Tile.Gate)).toBe(true);
    const bot = new Bot(w);
    for (let t = 0; t < 60 * 60 * 20 && gates.some((g) => w.grid.get(g.tx, g.ty) !== Tile.Floor); t++) w.step(bot.input());
    expect(gates.every((g) => w.grid.get(g.tx, g.ty) === Tile.Floor)).toBe(true);
  });
});
