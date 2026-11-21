// Cầu gãy (Đầm): chặn ngõ cụt có rương; bộ phận ở nhánh khác; nhặt rồi E để sửa; bot sửa được và mở rương.
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { Bot } from './bot';
import { Tile } from './grid';
import { resolveLevel } from './resolveLevel';
import { validateLevel } from './validate';
import { World } from './world';

const content = getContent();

describe('cầu gãy Đầm Lầy Sương', () => {
  it('đa số mê cung Đầm có cầu gãy; màn vẫn hợp lệ (giải được)', () => {
    let withBridge = 0;
    for (let i = 0; i < 30; i++) {
      const r = resolveLevel(content, `gen:mist_swamp:b${i}`, 21);
      expect(validateLevel(r.level).errors, `seed b${i}`).toEqual([]);
      if (r.level.spawns.some((s) => s.kind === 'bgap')) withBridge++;
    }
    expect(withBridge).toBeGreaterThan(5);
  });

  it('bot nhặt bộ phận, sửa cầu, mở rương sau cầu', () => {
    let seed = '';
    for (let i = 0; i < 30 && !seed; i++) if (resolveLevel(content, `gen:mist_swamp:b${i}`, 21).level.spawns.some((s) => s.kind === 'bgap')) seed = `b${i}`;
    const r = resolveLevel(content, `gen:mist_swamp:${seed}`, 21);
    const b = baseStats(content.classes.get('guardian')!, content.progression, 25);
    const w = new World(r.level, content, { seed: 's', heroStats: { ...b, hp: b.hp * 2, atk: b.atk * 2, def: b.def * 2 } });
    const gap = r.level.spawns.find((s) => s.kind === 'bgap')!;
    expect(w.grid.get(gap.tx, gap.ty)).toBe(Tile.Pit);
    const bot = new Bot(w);
    const gaps = r.level.spawns.filter((s) => s.kind === 'bgap');
    let fixes = 0;
    for (let t = 0; t < 60 * 60 * 15 && gaps.some((g) => w.grid.get(g.tx, g.ty) !== Tile.Floor); t++) {
      w.step(bot.input());
      for (const e of w.drainEvents()) if (e.type === 'bossFx' && e.fx === 'bridge_fix') fixes++;
    }
    expect(fixes).toBeGreaterThan(0);
    expect(gaps.every((g) => w.grid.get(g.tx, g.ty) === Tile.Floor)).toBe(true);
  });
});
