// K-251231-592 · hồi chiêu thực giảm 6 % khi Sát Thủ cầm dagger + mở vk1.2 (Đao Nhanh): kitCombat.cdr → Hero.applyKit → cdMul.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { kitCombat } from '@/domain/character/classKit';
import { storyFlag } from '@/domain/story/story';
import { talentEffectsOf, talentFlag } from '@/domain/character/talents';
import { Hero } from './hero';

const content = getContent();
type F = Record<string, true>;
const tl = (...m: number[]): F => Object.fromEntries(m.map((x) => [storyFlag(`TL-assassin-${x}`), true as const]));
const own = (...ids: string[]): F => Object.fromEntries(ids.map((i) => [talentFlag('assassin', i), true as const]));
const kit = (weapon: string, ...nodes: string[]) => kitCombat(content, 'assassin', 50, talentEffectsOf(content, 'assassin', { ...tl(10, 20, 30), ...own(...nodes) }, weapon))!;

describe('K-592 · hồi chiêu thực', () => {
  it('hồi chiêu thực giảm 6 % (cdMul − 0,06) khi áp kit lên anh hùng', () => {
    const stats = baseStats(content.classes.get('assassin')!, content.progression, 5);
    const mkHero = (k: ReturnType<typeof kit>) => { const h = new Hero({ x: 0, y: 0 }, stats, content.combat); h.applyKit(k); return h; };
    const a = mkHero(kit('dagger'));
    const b = mkHero(kit('dagger', 'vk1.2'));
    expect(a.cdMul - b.cdMul).toBeCloseTo(0.06, 6);
    expect(b.skillCooldown({ cooldownMs: 10000 })).toBe(Math.round(10000 * b.cdMul));
  });
});
