import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { skillsFor } from '@/domain/character/skills';
import { Bot } from './bot';
import { generateMaze } from './maze/generate';
import { REGION_MAZE_PARAMS } from './maze/params';
import { gearPhase } from './mechanisms/gear';
import { World } from './world';

const content = getContent();
const gen = (seed: string) => generateMaze({ id: seed, regionId: 'gear_citadel', seed, level: 35, params: REGION_MAZE_PARAMS.gear_citadel! });

describe('Thành Cổ · tường đổi chỗ', () => {
  it('nhịp: mở → báo trước (≥ 1 s) → đóng → mở lại', () => {
    expect([0, 3999, 4000, 4999, 5000, 7999, 8000].map((t) => gearPhase(t, 0))).toEqual(['open', 'open', 'warn', 'warn', 'closed', 'closed', 'open']);
  });

  it('200 mê cung hợp lệ, có tường đổi chỗ', () => {
    let n = 0;
    for (let i = 0; i < 200; i++) {
      const g = gen(`gw-${i}`);
      expect(g.report.errors, `seed ${i}`).toEqual([]);
      n += g.level.spawns.filter((s) => s.kind === 'gwall').length;
    }
    expect(n).toBeGreaterThan(100);
  });

  it('tường đóng đúng pha, không đóng đè lên người chơi, mở lại sau đó', () => {
    const g = gen('gw-t');
    const sp = g.level.spawns.find((s) => s.kind === 'gwall')!;
    const w = new World(g.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 35) });
    const ph = Number(sp.data?.phase ?? 0);
    const closed = () => w.grid.isSolid(sp.tx, sp.ty);
    // Người chơi đứng ngay trên ô: tới pha đóng vẫn không đóng.
    w.hero.pos = { x: sp.tx * 64 + 32, y: sp.ty * 64 + 32 };
    for (let i = 0; i < 60 * 8.2; i++) w.step({ mx: 0, my: 0, attack: false, interact: false });
    expect(w.time).toBeGreaterThan(8000 - ph);
    expect(closed()).toBe(false);
    // Dời đi → tường đóng ở pha đóng.
    w.hero.pos = { x: 2 * 64 + 32, y: 2 * 64 + 32 };
    let sawClosed = false;
    for (let i = 0; i < 60 * 16; i++) {
      w.step({ mx: 0, my: 0, attack: false, interact: false });
      if (closed()) sawClosed = true;
    }
    expect(sawClosed).toBe(true);
  });

  it('bot hết được mê cung Thành Cổ (đợi tường mở)', () => {
    for (const seed of ['gb-1', 'gb-2', 'gb-3']) {
      const g = gen(seed);
      const w = new World(g.level, content, { seed: 's', heroStats: { ...baseStats(content.classes.get('guardian')!, content.progression, 40), hp: 9999 } });
      w.hero.skills = skillsFor(content, 'guardian', 40);
      const bot = new Bot(w);
      let done = false;
      for (let t = 0; t < 60 * 60 * 25 && !done; t++) {
        w.step(bot.input());
        for (const e of w.drainEvents()) if (e.type === 'exitReached') done = true;
      }
      expect(done, seed).toBe(true);
    }
  }, 300_000); // 3 mê cung lớn chơi bằng bot — chậm khi chạy song song
});
