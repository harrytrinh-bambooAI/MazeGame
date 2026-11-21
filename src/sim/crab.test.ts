import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { skillsFor } from '@/domain/character/skills';
import { bossArena } from './bossArenas';
import { Bot } from './bot';
import { TILE } from './grid';
import { World } from './world';

const content = getContent();

function world(cls: 'guardian' | 'ranger' | 'mage', seed = 'crab') {
  const lvl = 20;
  const w = new World(bossArena('crystal_mine', lvl)!.level, content, { seed, heroStats: baseStats(content.classes.get(cls)!, content.progression, lvl) });
  w.hero.skills = skillsFor(content, cls, lvl);
  if (cls === 'ranger') w.hero.weapon = 'bow';
  if (cls === 'mage') w.hero.weapon = 'wand';
  return w;
}

describe('Cua Xe Khoan — xe mỏ, công tắc, cột pha lê', () => {
  it.each(['guardian', 'ranger', 'mage'] as const)('bot %s dùng xe mỏ lật cua ở GĐ1 rồi thắng', (cls) => {
    const w = world(cls, `crab-${cls}`);
    const bot = new Bot(w);
    const fx: Record<string, number> = {};
    let flipsP1 = 0;
    let done = false;
    for (let i = 0; i < 60 * 60 * 8 && !done; i++) {
      w.step(bot.input());
      for (const e of w.drainEvents()) {
        if (e.type === 'bossFx') fx[e.fx] = (fx[e.fx] ?? 0) + 1;
        if (e.type === 'bossFx' && e.fx === 'cart_hit' && w.boss!.phase === 1) flipsP1++;
        if (e.type === 'exitReached') done = true;
      }
    }
    expect(done).toBe(true);
    expect(flipsP1).toBeGreaterThanOrEqual(1);
    expect(fx.burrow ?? 0).toBeGreaterThan(0);
  });

  it('cua tự lật sau 2 lần lướt nếu không ai bấm công tắc (chống kẹt)', () => {
    const w = world('guardian');
    const b = w.boss!;
    let stunned = 0;
    let carts = 0;
    // Người chơi đứng yên ngoài tầm (sát mép dưới cửa vào), không bao giờ giẫm công tắc.
    for (let i = 0; i < 60 * 90 && stunned === 0; i++) {
      if (b.state === 'dormant') w.hero.pos = { x: 12.5 * TILE, y: 11.5 * TILE };
      w.hero.hp = w.hero.maxHp;
      w.step({ mx: 0, my: 0, attack: false, interact: false });
      for (const e of w.drainEvents()) {
        if (e.type === 'bossStunned') stunned++;
        if (e.type === 'bossFx' && e.fx === 'cart_hit') carts++;
      }
    }
    expect(stunned).toBe(1);
    expect(carts).toBe(0);
    expect(b.state).toBe('flipped');
  });

  it('tia làm cột nứt, vỡ sau 3 lần; đứng công tắc 2 s dựng lại', () => {
    const w = world('guardian');
    const b = w.boss!;
    const pillar = w.level.spawns.find((s) => s.kind === 'pillar')!;
    // Giả lập 3 tia trúng cột.
    const hit = (b as unknown as { onBeamBlocked(w: World, tx: number, ty: number): void }).onBeamBlocked.bind(b);
    hit(w, pillar.tx, pillar.ty);
    hit(w, pillar.tx, pillar.ty);
    expect(w.isPillar(pillar.tx, pillar.ty)).toBe(true);
    hit(w, pillar.tx, pillar.ty);
    expect(w.isPillar(pillar.tx, pillar.ty)).toBe(false);
    expect(w.grid.isSolid(pillar.tx, pillar.ty)).toBe(false);
    // Sang GĐ2, đứng trên công tắc.
    b.phase = 2;
    b.set('recover', w.time, 60_000);
    const sw = w.level.spawns.find((s) => s.kind === 'bprop' && s.data?.tag === 's')!;
    w.hero.pos = { x: (sw.tx + 0.5) * TILE, y: (sw.ty + 0.5) * TILE };
    for (let i = 0; i < 60 * 2.2; i++) w.step({ mx: 0, my: 0, attack: false, interact: false });
    expect(w.isPillar(pillar.tx, pillar.ty)).toBe(true);
    expect(w.grid.isSolid(pillar.tx, pillar.ty)).toBe(true);
  });
});
