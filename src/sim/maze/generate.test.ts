import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { Bot } from '../bot';
import { World } from '../world';
import { generateMaze, type MazeMetrics } from './generate';
import { REGION_MAZE_PARAMS } from './params';

const content = getContent();
const SEEDS = Number(process.env.MAZE_SEEDS ?? 1000);

describe('MAZE-01 · sinh mê cung', () => {
  for (const [regionId, params] of Object.entries(REGION_MAZE_PARAMS)) {
    it(`${regionId}: ${SEEDS} seed đều giải được và chỉ số trong khoảng`, () => {
      const range = content.regionById.get(regionId)!.levelRange!;
      const all: MazeMetrics[] = [];
      for (let i = 0; i < SEEDS; i++) {
        const g = generateMaze({ id: `t${i}`, regionId, seed: `${regionId}-${i}`, level: range[0], params });
        expect(g.report.errors).toEqual([]);
        all.push(g.metrics);
      }
      const avg = (f: (m: MazeMetrics) => number) => all.reduce((a, m) => a + f(m), 0) / all.length;
      const retries = all.filter((m) => m.attempts > 1).length;
      console.log(
        `${regionId}: rộng ${all[0]!.width} · đường chính TB ${avg((m) => m.pathToExit).toFixed(0)} ô · ngõ cụt ${avg((m) => m.deadEnds).toFixed(1)} · ngã ba ${avg((m) => m.junctions).toFixed(1)} · vòng ${avg((m) => m.loops).toFixed(1)} · quái ${avg((m) => m.enemies).toFixed(1)} · sinh lại ${retries}`,
      );
      // Mê cung phải là mê cung: đường chính dài so với kích thước, có rẽ nhánh.
      expect(avg((m) => m.pathToExit)).toBeGreaterThan(all[0]!.width * 1.2);
      expect(avg((m) => m.junctions)).toBeGreaterThan(1);
      expect(Math.min(...all.map((m) => m.locks))).toBe(params.locks);
      expect(retries / SEEDS).toBeLessThan(0.05);
      expect(Math.min(...all.map((m) => m.chests))).toBe(params.chests);
    });
  }

  it('xác định: cùng seed → cùng bố cục', () => {
    const a = generateMaze({ id: 'a', regionId: 'forest', seed: 'x', level: 1, params: REGION_MAZE_PARAMS.forest! });
    const b = generateMaze({ id: 'a', regionId: 'forest', seed: 'x', level: 1, params: REGION_MAZE_PARAMS.forest! });
    expect(Array.from(a.level.grid.tiles)).toEqual(Array.from(b.level.grid.tiles));
    expect(a.level.spawns).toEqual(b.level.spawns);
  });

  it('bot chơi hết mê cung Rừng ngẫu nhiên (20 seed) với nhân vật cấp 1', () => {
    const times: number[] = [];
    let downs = 0;
    for (let i = 0; i < 20; i++) {
      const g = generateMaze({ id: 'b', regionId: 'forest', seed: `bot-${i}`, level: 1, params: REGION_MAZE_PARAMS.forest! });
      const w = new World(g.level, content, { seed: `bot-${i}`, heroStats: baseStats(content.classes.get('guardian')!, content.progression, 1) });
      const bot = new Bot(w);
      let done = false;
      for (let t = 0; t < 60 * 60 * 10 && !done; t++) {
        w.step(bot.input());
        for (const e of w.drainEvents()) {
          if (e.type === 'exitReached') done = true;
          if (e.type === 'heroDown') downs++;
        }
      }
      expect(done, `seed bot-${i}`).toBe(true);
      times.push(w.time / 60000);
    }
    console.log(`Rừng ngẫu nhiên: TB ${(times.reduce((a, b) => a + b) / times.length).toFixed(1)} phút, chậm nhất ${Math.max(...times).toFixed(1)}, bị hạ ${downs} lần / 20 màn`);
    expect(downs / 20).toBeLessThan(1);
  });
});
