import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { tierColor } from './setBenefits';

const content = getContent();

// K-251231-611 (AC-096-9-3): Bóng Đêm Sao đổi màu theo hệ Ám qua 4 nấc; bộ khác (gồm 3 bộ nghề cũ) giữ màu nấc chung.
describe('K-251231-611 · màu nấc theo hệ Ám', () => {
  const app = { content } as unknown as Parameters<typeof tierColor>[0];
  const order = content.setTiers.tierOrder;
  it('Bóng Đêm Sao: 4 màu Ám riêng, khác nhau, khác màu chung', () => {
    const am = order.map((t) => tierColor(app, t, 'shadow_star'));
    expect(am).toEqual(['#8676EA', '#A399FF', '#C6BFFF', '#EEEBFF']);
    expect(new Set(am).size).toBe(4);
    order.forEach((t, i) => expect(am[i]).not.toBe(content.setTiers.tiers[t]!.color));
  });
  it('3 bộ nghề cũ + mọi bộ không hệ giữ nguyên màu nấc chung', () => {
    for (const set of content.sets.values()) {
      if (set.id === 'shadow_star' || (set as { element?: string }).element) continue; // bộ có hệ (Ám, Độc dược, Y dược) có màu riêng
      for (const t of order) expect(tierColor(app, t, set.id)).toBe(content.setTiers.tiers[t]!.color);
    }
    for (const id of ['dawn_guard', 'wind_traveler', 'starlight']) expect(tierColor(app, 'rare', id)).toBe('#B266FF');
    expect(tierColor(app, 'mythic')).toBe('#F2FBFF');
  });
});
