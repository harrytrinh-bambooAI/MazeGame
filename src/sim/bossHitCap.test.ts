// BUG-T-02 / PD-402: bé tay trắng ở cấp vùng không bị boss hạ trong một đòn — mỗi đòn boss ≤ 50% máu tối đa (chịu ≥ 2 đòn).
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { bossArena } from './bossArenas';
import { BOSS_MAX_HIT_PCT } from './world';
import { World } from './world';

const content = getContent();
const REGIONS = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'] as const;

/** Bé tay trắng đi thẳng vào boss 40 s (máu nạp lại sau mỗi đòn để đo từng đòn). Trả đòn lớn nhất / máu tối đa. */
function worstHit(region: string, lvl: number): number {
  const level = bossArena(region, lvl)!.level;
  const w = new World(level, content, { seed: `t02-${region}-${lvl}`, heroStats: baseStats(content.classes.get('mage')!, content.progression, lvl) });
  let worst = 0;
  for (let i = 0; i < 60 * 40; i++) {
    w.enemies.length = 0; // chỉ đo đòn của boss, không tính quái gọi thêm
    const b = w.boss;
    const h = w.hero;
    const dx = b ? b.pos.x - h.pos.x : 0;
    const dy = b ? b.pos.y - h.pos.y : 0;
    const len = Math.hypot(dx, dy) || 1;
    w.step({ mx: len > 70 ? dx / len : 0, my: len > 70 ? dy / len : 0, attack: false, interact: false });
    for (const e of w.drainEvents()) {
      if (e.type === 'heroHurt') worst = Math.max(worst, e.damage / h.maxHp);
      if (e.type === 'heroHurt' || e.type === 'heroDown') {
        h.hp = h.maxHp;
        if (h.state === 'down') h.setState('idle', w.time);
      }
    }
  }
  return worst;
}

describe('BUG-T-02 · trần sát thương mỗi đòn boss (PD-402)', () => {
  it('trần = 50% máu tối đa', () => expect(BOSS_MAX_HIT_PCT).toBe(0.5));
  it.each(REGIONS)('%s: bé tay trắng cấp đầu/cuối vùng — không đòn boss nào quá 50% máu', (region) => {
    const [a, b] = content.regionById.get(region)!.levelRange!;
    for (const lvl of [a, b]) expect(worstHit(region, lvl), `${region} cấp ${lvl}`).toBeLessThanOrEqual(0.5 + 1e-6);
  }, 60_000);
});
