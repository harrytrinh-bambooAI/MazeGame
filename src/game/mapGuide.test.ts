// Cẩm nang đi map: số trong ảnh chụp phải KHỚP world (sau hệ số đội/creep), kể cả chơi chung 2 người.
import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { bossArena } from '@/sim/bossArenas';
import { resolveLevel } from '@/sim/resolveLevel';
import { World } from '@/sim/world';
import { buildMapGuide } from './mapGuide';

const content = getContent();
const stats = referenceHeroStats(content, 'guardian', 5);
const lvl = () => resolveLevel(content, 'gen:forest:s1', 5).level;

describe('buildMapGuide', () => {
  it('một người: mỗi loại quái khớp world, số lượng đủ', () => {
    const w = new World(lvl(), content, { seed: 'x', heroStats: stats });
    const g = buildMapGuide(w, content);
    expect(g.total).toBe(w.enemies.length);
    expect(g.regionName).toBe('Rừng Đom Đóm');
    for (const f of g.foes.filter((x) => x.kind !== 'boss')) {
      const es = w.enemies.filter((e) => e.def.id === f.id && e.elite === (f.kind === 'elite'));
      expect(f.count).toBe(es.length);
      expect(f.hp).toBe(es[0]!.maxHp);
      expect(f.atk).toBe(es[0]!.atk);
    }
    expect(g.foes.reduce((n, f) => n + (f.kind === 'boss' ? 0 : f.count), 0)).toBe(w.enemies.length);
  });
  it('chơi chung 2 người: máu hiện đúng số đã nhân theo đội (lớn hơn một người)', () => {
    const solo = new World(lvl(), content, { seed: 'x', heroStats: stats });
    const duo = new World(lvl(), content, { seed: 'x', party: [{ stats }, { stats }] });
    const a = buildMapGuide(solo, content);
    const b = buildMapGuide(duo, content);
    expect(b.partyN).toBe(2);
    for (const f of b.foes) {
      const es = duo.enemies.filter((e) => e.def.id === f.id && e.elite === (f.kind === 'elite'));
      expect(f.hp).toBe(es[0]!.maxHp);
      expect(f.atk).toBe(es[0]!.atk);
      const f1 = a.foes.find((x) => x.key === f.key)!;
      if (duo.scale.enemyHpMul > 1) expect(f.hp).toBeGreaterThan(f1.hp);
    }
  });
  it('cờ creepLive: số trong cẩm nang tăng theo world', () => {
    const off = buildMapGuide(new World(lvl(), content, { seed: 'x', heroStats: stats }), content);
    const on = buildMapGuide(new World(lvl(), content, { seed: 'x', heroStats: stats, creepLive: true }), content);
    const f = off.foes.find((x) => x.kind === 'normal')!;
    expect(on.foes.find((x) => x.key === f.key)!.hp).toBe(Math.round(f.hp * content.combat.creepLiveScale!.hp));
  });
  it('boss: máu/công khớp world.boss, có số pha', () => {
    const w = new World(bossArena('forest', 10)!.level, content, { seed: 'x', heroStats: stats });
    const b = buildMapGuide(w, content).foes.find((x) => x.kind === 'boss')!;
    expect(b.hp).toBe(w.boss!.maxHp);
    expect(b.atk).toBe(w.boss!.atk);
    expect(b.phases).toBeGreaterThanOrEqual(2);
  });
});
