import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { skillsFor } from '@/domain/character/skills';
import { Bot } from './bot';
import { generateMaze } from './maze/generate';
import { REGION_MAZE_PARAMS } from './maze/params';
import { World } from './world';

const content = getContent();

describe('Mỏ Pha Lê · công tắc & cửa pha lê', () => {
  it('300 mê cung hợp lệ, có cửa pha lê và công tắc đi cặp', () => {
    let pairs = 0;
    for (let i = 0; i < 300; i++) {
      const g = generateMaze({ id: `c${i}`, regionId: 'crystal_mine', seed: `cr-${i}`, level: 15, params: REGION_MAZE_PARAMS.crystal_mine! });
      expect(g.report.errors, `seed ${i}`).toEqual([]);
      const d = g.level.spawns.filter((s) => s.kind === 'cdoor').length;
      expect(g.level.spawns.filter((s) => s.kind === 'cswitch').length).toBe(d);
      pairs += d;
    }
    expect(pairs).toBeGreaterThan(100);
  });

  it('bot giẫm công tắc → cửa mở → hết mê cung; lưu/khôi phục giữ trạng thái cửa', () => {
    const g = generateMaze({ id: 'b', regionId: 'crystal_mine', seed: 'bot-1', level: 15, params: REGION_MAZE_PARAMS.crystal_mine! });
    const make = () => {
      const w = new World(g.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 40) });
      w.hero.skills = skillsFor(content, 'guardian', 40);
      return w;
    };
    const w = make();
    const bot = new Bot(w);
    let done = false;
    let snap = null as ReturnType<World['snapshot']> | null;
    for (let t = 0; t < 60 * 60 * 15 && !done; t++) {
      w.step(bot.input());
      for (const e of w.drainEvents()) {
        if (e.type === 'exitReached') done = true;
        if (e.type === 'hint' && e.text === 'crystal_door' && !snap) snap = w.snapshot();
      }
    }
    expect(done).toBe(true);
    expect(snap).not.toBeNull();
    const w2 = make();
    w2.restore(snap!);
    const open = (w2.mechs.find((m) => m.id === 'crystal')!.inst as unknown as { open: Set<string> }).open;
    expect(open.size).toBeGreaterThan(0);
  });
});
