import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { generateMaze } from './maze/generate';
import { REGION_MAZE_PARAMS } from './maze/params';
import { World } from './world';

const content = getContent();

describe('Đầm Lầy Sương · bùn & sương', () => {
  it('mê cung hợp lệ và có bùn/sương', () => {
    let n = 0;
    for (let i = 0; i < 60; i++) {
      const g = generateMaze({ id: `m${i}`, regionId: 'mist_swamp', seed: `ms-${i}`, level: 25, params: REGION_MAZE_PARAMS.mist_swamp! });
      expect(g.report.errors).toEqual([]);
      n += g.level.spawns.filter((s) => s.kind === 'mud' || s.kind === 'fog').length;
    }
    expect(n).toBeGreaterThan(100);
  });

  it('bùn làm chậm, sương thu tầm nhìn khi đứng trong', () => {
    const g = generateMaze({ id: 'm', regionId: 'mist_swamp', seed: 'ms-t', level: 25, params: REGION_MAZE_PARAMS.mist_swamp! });
    const w = new World(g.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 25) });
    const mud = g.level.spawns.find((s) => s.kind === 'mud')!;
    const fog = g.level.spawns.find((s) => s.kind === 'fog')!;
    expect(w.speedMulAt(mud.tx, mud.ty)).toBeCloseTo(0.55);
    expect(w.speedMulAt(g.level.spawns.find((s) => s.kind === 'hero')!.tx, g.level.spawns.find((s) => s.kind === 'hero')!.ty)).toBe(1);
    w.hero.pos = { x: fog.tx * 64 + 32, y: fog.ty * 64 + 32 };
    w.step({ mx: 0, my: 0, attack: false, interact: false });
    const inFog = w.visionRadius;
    w.hero.pos = { ...w.hero.pos, x: w.hero.pos.x };
    const start = g.level.spawns.find((s) => s.kind === 'hero')!;
    w.hero.pos = { x: start.tx * 64 + 32, y: start.ty * 64 + 32 };
    w.step({ mx: 0, my: 0, attack: false, interact: false });
    expect(inFog).toBeLessThan(w.visionRadius);
  });
});
