// PD-615: danh hiệu Hai Đèn không phải kỷ vật, không cộng chỉ số. PD-1067 (AC-103N-4-7): vẫn hiện ở Bộ sưu tập như danh hiệu (titles.test.ts).
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { achievementMods, keepsakes } from './collection';

describe('danh hiệu «Người Thắp Hai Đèn»', () => {
  it('cosmetic không vào KEEPSAKES, không cộng chỉ số', () => {
    const content = getContent();
    const c = { flags: { 'title:giu_den': true as const } };
    expect(keepsakes(content, c).filter((x) => x.owned)).toEqual([]);
    expect(achievementMods(content, c)).toEqual([]);
  });
});
