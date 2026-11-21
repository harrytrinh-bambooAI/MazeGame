import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { skillsFor } from '@/domain/character/skills';
import { bossArena } from './bossArenas';
import { Bot } from './bot';
import { TILE } from './grid';
import { World } from './world';

const content = getContent();
function world(cls: 'guardian' | 'ranger' | 'mage' = 'guardian') {
  const w = new World(bossArena('sun_moon_castle', 50)!.level, content, { seed: `dr-${cls}`, heroStats: referenceHeroStats(content, cls, 50) });
  w.hero.skills = skillsFor(content, cls, 50);
  if (cls === 'ranger') w.hero.weapon = 'bow';
  if (cls === 'mage') w.hero.weapon = 'wand';
  return w;
}

describe('Rồng Vành Nhật Thực — ngày/đêm, gương hội tụ', () => {
  it('GĐ2: đêm thu tầm nhìn còn 5 ô và bật 4 đèn góc; ngày thì không', () => {
    const w = world();
    const b = w.boss!;
    (b as unknown as { onPhase(w: World, p: number): void }).onPhase(w, 2);
    b.phase = 2;
    expect(b.visionCap(w)).toBeNull();
    for (let i = 0; i < 60 * 21; i++) { w.hero.hp = w.hero.maxHp; w.step({ mx: 0, my: 0, attack: false, interact: false }); }
    expect(b.visionCap(w)).toBe(5);
    expect(b.lights(w)).toHaveLength(4);
  });

  it('GĐ3: đánh gương sáng → tia phản ngược làm rồng rơi xuống (lõi lộ)', () => {
    const w = world();
    const b = w.boss!;
    (b as unknown as { onPhase(w: World, p: number): void }).onPhase(w, 3);
    b.phase = 3;
    b.set('idle', w.time);
    let reflected = false;
    for (let i = 0; i < 60 * 30 && !reflected; i++) {
      w.hero.hp = w.hero.maxHp;
      // Đứng cạnh gương phía tây và vung đòn liên tục.
      const m = w.level.spawns.find((s) => s.kind === 'bprop' && s.data?.tag === 'm' && s.tx < 5)!;
      w.hero.pos = { x: (m.tx + 1.2) * TILE, y: (m.ty + 0.5) * TILE };
      w.step({ mx: 0, my: 0, attack: i % 20 === 0, interact: false });
      for (const e of w.drainEvents()) if (e.type === 'bossFx' && e.fx === 'mirror_reflect') reflected = true;
    }
    expect(reflected).toBe(true);
    expect(b.exposed).toBe(true);
  });

  it.each(['guardian', 'ranger', 'mage'] as const)('bot %s thắng bằng gương ở GĐ3', (cls) => {
    const w = world(cls);
    const bot = new Bot(w);
    let reflects = 0;
    let done = false;
    for (let i = 0; i < 60 * 60 * 10 && !done; i++) {
      w.step(bot.input());
      for (const e of w.drainEvents()) {
        if (e.type === 'bossFx' && e.fx === 'mirror_reflect') reflects++;
        if (e.type === 'exitReached') done = true;
      }
    }
    expect(done).toBe(true);
    expect(reflects).toBeGreaterThanOrEqual(1);
  });
});
