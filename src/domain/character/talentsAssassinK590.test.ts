// K-251231-590 · nút VŨ KHÍ Sát Thủ có tác dụng thật: Tiêu Nhanh (tốc đạn), Tiêu Xa (range), Tiêu Nảy (nảy thêm), Móng Xé (radius); cây không đổi cho 3 nghề cũ.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { kitCombat, kitLoadout, kitSlotFlag } from './classKit';
import { storyFlag } from '../story/story';
import { talentEffectsOf, talentFlag } from './talents';

const content = getContent();
type F = Record<string, true>;
const tl = (...m: number[]): F => Object.fromEntries(m.map((x) => [storyFlag(`TL-assassin-${x}`), true as const]));
const own = (...ids: string[]): F => Object.fromEntries(ids.map((i) => [talentFlag('assassin', i), true as const]));
const sk = (id: string, weapon: string, ...nodes: string[]) => kitLoadout(content, 'assassin', 50, { ...tl(10, 20, 30), ...own(...nodes), [kitSlotFlag(1, id)]: true as const }, weapon)[0]!.params as Record<string, number>;
const kit = (weapon: string, ...nodes: string[]) => kitCombat(content, 'assassin', 50, talentEffectsOf(content, 'assassin', { ...tl(10, 20, 30), ...own(...nodes) }, weapon))!;

describe('K-590 · nút vũ khí Sát Thủ', () => {
  it('L1 Tiêu Nhanh: khoá projSpeed 0,05 (không còn cdr) → kitCombat.projSpeed; chỉ khi cầm phi tiêu', () => {
    expect(talentEffectsOf(content, 'assassin', { ...tl(10), ...own('vk2.1') }, 'shuriken')).toEqual({ projSpeed: 0.05 });
    expect(kit('shuriken', 'vk2.1').projSpeed).toBe(0.05);
    expect(kit('dagger', 'vk2.1').projSpeed).toBeUndefined();
    expect(kit('shuriken').projSpeed).toBeUndefined();
  });
  it('L1: Tiêu Nhanh nhân tốc đạn chiêu phi tiêu (projectileSpeed ×1,05)', () => {
    const a = sk('kit_assassin_gio_30', 'shuriken')['projectileSpeed']!;
    expect(a).toBeGreaterThan(0);
    expect(sk('kit_assassin_gio_30', 'shuriken', 'vk2.1')['projectileSpeed']).toBeCloseTo(a * 1.05, 5);
  });
  it('vk2.2 Tiêu Xa: range +0,5 → rangeTiles của chiêu phi tiêu ×1,5', () => {
    const a = sk('kit_assassin_am_30', 'shuriken')['rangeTiles']!;
    expect(a).toBeGreaterThan(0);
    expect(sk('kit_assassin_am_30', 'shuriken', 'vk2.1', 'vk2.2')['rangeTiles']).toBeCloseTo(a * 1.5, 5);
    expect(sk('kit_assassin_am_30', 'claw', 'vk2.1', 'vk2.2')['rangeTiles']).toBe(sk('kit_assassin_am_30', 'claw')['rangeTiles']); // chỉ khi cầm phi tiêu (nút vk lọc theo vũ khí)
  });
  it('vk2.3 Tiêu Nảy: khoá bounces (tách khỏi jumps của Bóng Phụ) → kitCombat.bounceAdd 1; loi1.1 không làm phi tiêu nảy thêm', () => {
    expect(kit('shuriken', 'vk2.1', 'vk2.2', 'vk2.3').bounceAdd).toBe(1);
    expect(kit('shuriken', 'loi1.1').bounceAdd).toBeUndefined();
    expect(kit('dagger', 'vk2.1', 'vk2.2', 'vk2.3').bounceAdd).toBeUndefined();
  });
  it('vk3.1 Móng Xé: radius +1,0 ô → vùng xé cuối burstRadius +64, cầm móng mới có', () => {
    const a = sk('kit_assassin_am_10', 'claw')['burstRadius']!;
    expect(a).toBeGreaterThan(0);
    expect(sk('kit_assassin_am_10', 'claw', 'vk3.1')['burstRadius']).toBe(a + 64);
    expect(sk('kit_assassin_am_10', 'shuriken', 'vk3.1')['burstRadius']).toBeUndefined();
  });
});
