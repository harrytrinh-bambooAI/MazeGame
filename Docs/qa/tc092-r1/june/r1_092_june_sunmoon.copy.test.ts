// June · TC-092 R1 · BẢN SAO NGUYÊN VĂN src/sim/sunmoon.test.ts (chỉ đổi đường import sang '@/sim/...' và nới giờ ca bot 300 s → 3000 s). Mục đích: ca cổng `sunmoon` đỏ 'Test timed out in 300000ms' khi tải máy ≥ 8; chạy bản nới giờ để biết thân ca (bot hết mê cung ×3 seed) xanh hay đỏ thật.
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { skillsFor } from '@/domain/character/skills';
import { Bot } from '@/sim/bot';
import { generateMaze } from '@/sim/maze/generate';
import { REGION_MAZE_PARAMS } from '@/sim/maze/params';
import type { SunMoonInstance } from '@/sim/mechanisms/sunmoon';
import { World } from '@/sim/world';

const content = getContent();
const gen = (seed: string) => generateMaze({ id: seed, regionId: 'sun_moon_castle', seed, level: 45, params: REGION_MAZE_PARAMS.sun_moon_castle! });
const strong = (w: World) => {
  w.hero.skills = skillsFor(content, 'guardian', 45);
};

describe('Lâu Đài · đĩa Nhật/Nguyệt', () => {
  it('150 mê cung hợp lệ, mỗi cửa có đĩa (≥ 2) ở hai phía', () => {
    let doors = 0;
    for (let i = 0; i < 150; i++) {
      const g = gen(`sm-${i}`);
      expect(g.report.errors, `seed ${i}`).toEqual([]);
      const d = g.level.spawns.filter((s) => s.kind === 'pdoor').length;
      doors += d;
      if (d > 0) expect(g.level.spawns.filter((s) => s.kind === 'pdisk').length).toBeGreaterThanOrEqual(2);
    }
    expect(doors).toBeGreaterThan(50);
  });

  it('đổi pha đóng cửa đúng loại, không đóng đè người chơi', () => {
    const g = gen('sm-t');
    const dsp = g.level.spawns.find((s) => s.kind === 'pdoor')!;
    const w = new World(g.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 45) });
    const inst = w.mechs.find((m) => m.id === 'sunmoon')!.inst as SunMoonInstance;
    const door = inst.doors.find((d) => d.tx === dsp.tx && d.ty === dsp.ty)!;
    expect(inst.phase).toBe('sun');
    // Đứng trên ô cửa: đổi pha vẫn không đóng.
    w.hero.pos = { x: dsp.tx * 64 + 32, y: dsp.ty * 64 + 32 };
    inst.phase = door.when === 'sun' ? 'moon' : 'sun';
    w.step({ mx: 0, my: 0, attack: false, interact: false });
    expect(w.grid.isSolid(dsp.tx, dsp.ty)).toBe(false);
    w.hero.pos = { x: 2 * 64 + 32, y: 2 * 64 + 32 };
    w.step({ mx: 0, my: 0, attack: false, interact: false });
    expect(w.grid.isSolid(dsp.tx, dsp.ty)).toBe(true);
  });

  it('bot hết được mê cung Lâu Đài (biết đổi pha khi bị chắn)', () => {
    for (const seed of ['sb-1', 'sb-2', 'sb-3']) {
      const g = gen(seed);
      const w = new World(g.level, content, { seed: 's', heroStats: { ...baseStats(content.classes.get('guardian')!, content.progression, 45), hp: 9999 } });
      strong(w);
      const bot = new Bot(w);
      let done = false;
      for (let t = 0; t < 60 * 60 * 30 && !done; t++) {
        w.step(bot.input());
        for (const e of w.drainEvents()) if (e.type === 'exitReached') done = true;
      }
      expect(done, seed).toBe(true);
    }
  }, 3_000_000); // BẢN SAO của June (TC-092 R1) chỉ nới giờ 300 s → 3000 s để phân biệt 'đỏ do tải' với đỏ thật; 3 mê cung lớn chơi bằng bot — chậm khi chạy song song
});
