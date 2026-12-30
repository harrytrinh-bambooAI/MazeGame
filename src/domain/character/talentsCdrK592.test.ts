// K-251231-592 · nút cầm dagger Đao Nhanh (vk1.2 cdr 0,06) có tác dụng: kitCombat CỘNG tal.cdr / tal.manaRegen thay vì ghi đè; hồi chiêu thực giảm 6 %.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { kitCombat } from './classKit';
import { storyFlag } from '../story/story';
import { talentEffectsOf, talentFlag } from './talents';

const content = getContent();
type F = Record<string, true>;
const tl = (c: string, ...m: number[]): F => Object.fromEntries(m.map((x) => [storyFlag(`TL-${c}-${x}`), true as const]));
const own = (c: string, ...ids: string[]): F => Object.fromEntries(ids.map((i) => [talentFlag(c as 'assassin', i), true as const]));
const kit = (c: 'assassin' | 'guardian' | 'mage', weapon: string, ...nodes: string[]) => kitCombat(content, c, 50, talentEffectsOf(content, c, { ...tl(c, 10, 20, 30), ...own(c, ...nodes) }, weapon))!;

describe('K-592 · kitCombat cộng khoá cdr / manaRegen của nút', () => {
  it('Sát Thủ cầm dagger + vk1.2: cdr = nền + 0,06; không nút hoặc cầm vũ khí khác = nền', () => {
    const base = kit('assassin', 'dagger').cdr;
    expect(kit('assassin', 'dagger', 'vk1.2').cdr).toBeCloseTo(base + 0.06, 6);
    expect(kit('assassin', 'shuriken', 'vk1.2').cdr).toBe(base);
  });
  it('3 nghề cũ: nút không dùng khoá cdr thì số không đổi; nút dùng khoá (Hộ Vệ vk1.2 kiếm cdr, Pháp Sư vk1.2 manaRegen) mới cộng', () => {
    const g0 = kit('guardian', 'sword');
    expect(kit('guardian', 'sword', 'vk1.1').cdr).toBe(g0.cdr);
    expect(kit('guardian', 'sword', 'vk1.2').cdr).toBeCloseTo(g0.cdr + 0.06, 6);
    const m0 = kit('mage', 'wand');
    expect(kit('mage', 'wand', 'vk1.1').manaRegen).toBe(m0.manaRegen);
    expect(kit('mage', 'wand', 'vk1.2').manaRegen).toBeCloseTo(m0.manaRegen + 0.5, 6);
    expect(kit('mage', 'wand', 'vk1.2').cdr).toBe(m0.cdr);
  });
});
