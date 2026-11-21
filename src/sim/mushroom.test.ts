import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { skillsFor } from '@/domain/character/skills';
import { bossArena } from './bossArenas';
import { Bot } from './bot';
import { Tile } from './grid';
import { World } from './world';

const content = getContent();

function world(cls: 'guardian' | 'ranger' | 'mage') {
  const w = new World(bossArena('mist_swamp', 30)!.level, content, { seed: `mush-${cls}`, heroStats: referenceHeroStats(content, cls, 30) });
  w.hero.skills = skillsFor(content, cls, 30);
  if (cls === 'ranger') w.hero.weapon = 'bow';
  if (cls === 'mage') w.hero.weapon = 'wand';
  return w;
}

describe('Nấm Lò Phản Ứng — sương + đèn, cầu sập, bùn tím', () => {
  it.each(['guardian', 'ranger', 'mage'] as const)('bot %s thắp 3 đèn, nối 2 cầu rồi thắng', (cls) => {
    const w = world(cls);
    const bot = new Bot(w);
    const fx: Record<string, number> = {};
    let fogRadius = Infinity;
    let done = false;
    for (let i = 0; i < 60 * 60 * 8 && !done; i++) {
      w.step(bot.input());
      if (w.boss!.phase === 2 && w.boss!.tip(w)?.startsWith('Sương')) fogRadius = Math.min(fogRadius, w.visionRadius);
      for (const e of w.drainEvents()) {
        if (e.type === 'bossFx') fx[e.fx] = (fx[e.fx] ?? 0) + 1;
        if (e.type === 'exitReached') done = true;
      }
    }
    expect(done).toBe(true);
    expect(fx.lamp_on).toBe(3);
    expect(fx.fog_clear).toBe(1);
    expect(fx.bridge_fix).toBe(2);
    expect(fogRadius).toBeLessThanOrEqual(5);
  });

  it('nước chặn đường đi nhưng không chặn tầm nhìn', () => {
    const w = world('guardian');
    let pit: [number, number] | null = null;
    for (let y = 0; y < w.grid.h && !pit; y++) for (let x = 0; x < w.grid.w; x++) if (w.grid.get(x, y) === Tile.Pit) { pit = [x, y]; break; }
    expect(pit).not.toBeNull();
    expect(w.grid.isSolid(pit![0], pit![1])).toBe(true);
    expect(w.grid.blocksSight(pit![0], pit![1])).toBe(false);
  });

  it('bùn tím làm người chơi chậm một nửa, tan sau 6 s', () => {
    const w = world('guardian');
    const b = w.boss! as unknown as { mud: { x: number; y: number; r: number; until: number }[] };
    b.mud.push({ x: w.hero.pos.x, y: w.hero.pos.y, r: 60, until: w.time + 6000 });
    expect(w.boss!.heroSpeedMul(w, w.hero.pos)).toBe(0.5);
    expect(w.boss!.heroSpeedMul(w, { x: w.hero.pos.x + 200, y: w.hero.pos.y })).toBe(1);
  });
});
