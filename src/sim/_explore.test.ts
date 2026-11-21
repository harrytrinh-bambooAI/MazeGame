import { getContent } from '@/content';
import { generateMaze } from './maze/generate';
import { REGION_MAZE_PARAMS } from './maze/params';
const content = getContent();
const base = content.combat.partyScale['1'];
const cands: Record<string, any> = {
  solo: undefined,
  n2a: { ...base, enemyCountMul: 1.15, mazeSizeMul: 1.1, corridorWidthMin: 2, mergeChanceMul: 1.3, trapChanceMul: 1.1, hazardRateMul: 1.1, guardCountMul: 1.3, enemyCapLevel: 90 },
  n3a: { ...base, enemyCountMul: 1.2, groupSizeAdd: 1, mazeSizeMul: 1.2, cellSizeAdd: 1, corridorWidthMin: 2, mergeChanceMul: 1.6, trapChanceMul: 1.2, hazardRateMul: 1.2, guardCountMul: 1.6, enemyCapLevel: 100 },
};
it('explore', () => {
  for (const r of Object.keys(REGION_MAZE_PARAMS)) {
    const out: string[] = [];
    for (const [k, party] of Object.entries(cands)) {
      let en = 0, w = 0, pe = 0, N = 30;
      for (let i = 0; i < N; i++) { const g = generateMaze({ id: 'x', regionId: r, seed: `e${i}`, level: 10, params: REGION_MAZE_PARAMS[r]!, party }); en += g.metrics.enemies; w += g.metrics.width; pe += g.metrics.pathToExit; }
      out.push(`${k}: en ${(en / N).toFixed(0)} w ${(w / N).toFixed(0)} path ${(pe / N).toFixed(0)}`);
    }
    console.log(r.padEnd(16), out.join(' | '));
  }
});
