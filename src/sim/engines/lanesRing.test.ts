// Cỗ máy Lối theo cây vòng tròn của Hộ vệ (TRAN-PHAI L5): tầng đưa vào sim lấy từ `talentLaneTier`.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { storyFlag } from '@/domain/story/story';
import { talentFlag } from '@/domain/character/talents';
import { engineLoadoutOf } from './lanes';

const content = getContent();
type F = Record<string, true>;
const tl = (...marks: number[]): F => Object.fromEntries(marks.map((m) => [storyFlag(`TL-guardian-${m}`), true as const]));
const own = (...ids: string[]): F => Object.fromEntries(ids.map((i) => [talentFlag('guardian', i), true as const]));

describe('Hộ vệ · loadout cỗ máy', () => {
  it('engineLoadoutOf dùng tầng mới: Nổ Sớm (loi1.1) có hiệu lực ngay từ tầng 1 (m = loi1.1)', () => {
    const base = engineLoadoutOf(content, 'guardian', tl(10))!;
    const withMinor = engineLoadoutOf(content, 'guardian', { ...tl(10), ...own('loi1.1') })!;
    expect(base.t).toBe(0);
    expect(withMinor.t).toBe(1);
    expect(withMinor.m).toBe('loi1.1');
  });
});
