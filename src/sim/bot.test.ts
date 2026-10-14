import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { Bot } from './bot';
import { parseAsciiLevel } from './level';
import type { SimEvent } from './types';
import { validateLevel } from './validate';
import { World } from './world';

const content = getContent();

describe('bot chơi hết mọi màn', () => {
  for (const l of content.levels.values()) {
    it.each(['seed-a', 'seed-b', 'seed-c'])(`${l.id} · hoàn thành với nhân vật cấp đầu vùng (%s)`, (seed) => {
      const level = parseAsciiLevel(l.id, l.regionId, l.level, l.rows);
      expect(validateLevel(level).ok).toBe(true);
      const region = content.regionById.get(l.regionId)!;
      const heroStats = baseStats(content.classes.get('guardian')!, content.progression, region.levelRange![0]);
      const w = new World(level, content, { seed, heroStats });
      const bot = new Bot(w);
      const counts: Partial<Record<SimEvent['type'], number>> = {};
      const maxTicks = 60 * 60 * 8; // 8 phút chơi
      let done = false;
      for (let i = 0; i < maxTicks && !done; i++) {
        w.step(bot.input());
        for (const e of w.drainEvents()) {
          counts[e.type] = (counts[e.type] ?? 0) + 1;
          if (e.type === 'exitReached') done = true;
        }
      }
      const minutes = w.time / 60000;
      console.log(`${l.id}/${seed}: ${minutes.toFixed(1)} phút, giải cứu ${counts.heroDown ?? 0} lần, hạ ${counts.enemyDefeated ?? 0} quái, rương ${counts.chestOpened ?? 0}`);
      expect(done).toBe(true);
      expect(counts.chestOpened).toBe(level.spawns.filter((s) => s.kind === 'chest').length);
      // Màn đầu vùng không được "khó gây bực": bot đơn giản cũng không bị hạ quá 2 lần.
      expect(counts.heroDown ?? 0).toBeLessThanOrEqual(2);
    });
  }
});
