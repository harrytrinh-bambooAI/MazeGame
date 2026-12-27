import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { RANGED_WEAPONS } from '@/sim/hero';
import { weaponOf } from './summary';

// Charlie K-251227-152 · IN-59: Nỏ / Pháo là loại vũ khí riêng trong sim (tách khỏi Cung / Quyền trượng), chỉ số đánh thường giữ số cũ.
const content = getContent();
describe('Nỏ và Pháo tách khỏi Cung và Quyền trượng (Harry 27/12)', () => {
  it('sim có loại crossbow / beam_cannon riêng, có thông số đòn thường riêng, tóm tắt đội không gộp', () => {
    for (const w of ['crossbow', 'beam_cannon'] as const) {
      expect(RANGED_WEAPONS).toContain(w);
      expect(content.combat.ranged[w]).toBeTruthy();
      const t = [...content.itemTemplates.values()].find((x) => x.weaponType === w)!;
      expect(weaponOf(content, { classId: 'ranger', equipment: { weapon: 'w' } }, new Map([['w', { templateId: t.id } as never]])).weapon).toBe(w);
    }
    expect(content.combat.ranged.crossbow.projectileSpeed).toBe(content.combat.ranged.bow.projectileSpeed); // chưa đổi chỉ số
    expect(content.combat.ranged.beam_cannon.damageMul).toBe(content.combat.ranged.scepter.damageMul);
  });
});
