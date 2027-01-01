// Cân bằng cấp 10–50 (Docs/balance/BALANCE.md): người chơi tham chiếu (đúng cấp, đủ đồ vùng) thắng boss trong ~2–4 phút,
// bị hạ ≤ 2 lần; quái thường chết sau vài đòn và mỗi đòn của quái lấy một phần nhỏ máu.
import { getContent, type ClassId } from '@/content';
import { enemyStats } from '@/domain/combat/enemyStats';
import { skillsFor } from '@/domain/character/skills';
import { mitigate } from '@/domain/character/stats';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { bossArena } from './bossArenas';
import { Bot } from './bot';
import { World } from './world';

const content = getContent();
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand', assassin: 'sword', alchemist: 'wand', beastmaster: 'wand' } as const;
const BOSSES = [
  ['forest', 10],
  ['crystal_mine', 20],
  ['mist_swamp', 30],
  ['gear_citadel', 40],
  ['sun_moon_castle', 50],
] as const;

/** `classSet`: thêm chỉ số phụ + hiệu ứng 6 món bộ nghề (hệ số độ hiếm cao nhất). Chỉ số phụ của đồ tham chiếu (cdr, hồi mana) luôn tính. */
function fight(region: string, cls: ClassId, level: number, classSet = false) {
  const heroGear = referenceHeroGear(content, cls, level, { classSet });
  const w = new World(bossArena(region, level)!.level, content, { seed: `bal-${cls}`, heroStats: referenceHeroStats(content, cls, level), heroGear });
  w.hero.skills = skillsFor(content, cls, level);
  w.hero.weapon = WEAPON[cls];
  if (cls === 'guardian') w.hero.hasShield = true;
  const bot = new Bot(w);
  let engaged = -1;
  let downs = 0;
  let done = false;
  for (let i = 0; i < 60 * 60 * 8 && !done; i++) {
    w.step(bot.input());
    if (engaged < 0 && w.boss && w.boss.state !== 'dormant') engaged = w.time;
    for (const e of w.drainEvents()) {
      if (e.type === 'bossDefeated') done = true;
      if (e.type === 'heroDown') downs++;
    }
  }
  return { done, downs, minutes: (w.time - Math.max(0, engaged)) / 60000 };
}

describe.each(BOSSES)('boss %s cấp %i — người chơi tham chiếu', (region, level) => {
  it.each(['guardian', 'ranger', 'mage'] as const)('%s thắng trong 1–5 phút, bị hạ ≤ 2', (cls) => {
    const r = fight(region, cls, level);
    if (process.env.BAL_LOG) console.log(`${region} ${cls}: ${r.minutes.toFixed(2)} phút, hạ ${r.downs}`);
    expect(r.done).toBe(true);
    expect(r.downs).toBeLessThanOrEqual(2);
    expect(r.minutes).toBeGreaterThan(1);
    expect(r.minutes).toBeLessThan(5);
  });
});

// Hiệu ứng 6 món bộ nghề (khiên định kỳ / xuyên / phép hỗ trợ) giúp nhưng không làm boss thành "đánh một phát là xong".
describe.each(BOSSES)('boss %s cấp %i — đủ bộ nghề 6 món', (region, level) => {
  it.each(['guardian', 'ranger', 'mage'] as const)('%s thắng trong 1–5 phút, bị hạ ≤ 2', (cls) => {
    const r = fight(region, cls, level, true);
    if (process.env.BAL_LOG) console.log(`${region} ${cls} +bộ: ${r.minutes.toFixed(2)} phút, hạ ${r.downs}`);
    expect(r.done).toBe(true);
    expect(r.downs).toBeLessThanOrEqual(2);
    expect(r.minutes).toBeGreaterThan(1);
    expect(r.minutes).toBeLessThan(5);
  });
});

describe('quái thường theo vùng', () => {
  it('cuối vùng, đồ tham chiếu: hạ quái trong 2–9 đòn, một đòn quái lấy 1–12% máu', () => {
    for (const e of content.enemies.values()) {
      if (e.atk.perLevel === 0) continue; // quái hỗ trợ không đánh
      const L = content.regionById.get(e.regionId)!.levelRange![1];
      const s = enemyStats(e, L);
      for (const cls of ['guardian', 'ranger', 'mage'] as const) {
        const h = referenceHeroStats(content, cls, L);
        const hits = Math.ceil(s.hp / mitigate(h.atk, s.def));
        const pct = mitigate(s.atk, h.def) / h.hp;
        expect(hits, `${e.id} ${cls}`).toBeGreaterThanOrEqual(2);
        expect(hits, `${e.id} ${cls}`).toBeLessThanOrEqual(9);
        expect(pct, `${e.id} ${cls}`).toBeGreaterThan(0.01);
        expect(pct, `${e.id} ${cls}`).toBeLessThan(0.12);
      }
    }
  });
});
