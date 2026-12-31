// S97-15 (K-251231-674, C9) AC-097-8-3: màu nấc 2 bộ Dược Sĩ theo hệ (tách khỏi src/sim vì sim không được import ui).
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { tierColor } from './setBenefits';

const content = getContent();
describe('S97-15 · màu nấc bộ Dược Sĩ', () => {
  it('màu nấc theo hệ: Y dược hồng, Độc dược lime, 4 nấc khác nhau và khác màu chung; bộ cũ giữ màu chung (AC-097-8-3)', () => {
    const app = { content } as unknown as Parameters<typeof tierColor>[0];
    const order = content.setTiers.tierOrder;
    for (const id of ['doctor_firefly', 'bubble_lab']) {
      const cs = order.map((t) => tierColor(app, t, id));
      expect(new Set(cs).size, id).toBe(4);
      order.forEach((t, i) => expect(cs[i], `${id}/${t}`).not.toBe(content.setTiers.tiers[t]!.color));
    }
    expect(tierColor(app, 'rare', 'dawn_guard')).toBe('#B266FF');
  });
});
