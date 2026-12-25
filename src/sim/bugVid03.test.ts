// BUG-VID-03 (kiểm): số "739036818" trong video Mỏ Pha Lê đến từ hook test partyKill (hitEnemy 1e9, testHooks.ts),
// không phải từ đường tính sát thương thật. Chứng minh bằng độ lớn: đòn thật cấp 50 ≪ 1e6; hook 1e9 sau giáp → 9 chữ số.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { baseStats, mitigate } from '@/domain/character/stats';

const content = getContent();

describe('BUG-VID-03 · số sát thương 9 chữ số', () => {
  it('công cấp 50 của cả 3 nghề còn xa 1e6 (kể cả ×20 cho chí mạng/chiêu/đồ)', () => {
    for (const id of ['guardian', 'ranger', 'mage'] as const) {
      const s = baseStats(content.classes.get(id)!, content.progression, 50);
      expect(s.atk * 20).toBeLessThan(1e6);
    }
  });
  it('hook partyKill 1e9 qua giáp 10–25 cho đúng cỡ 739 036 818', () => {
    const lo = mitigate(Math.round(1e9 * 0.9), 25);
    const hi = mitigate(Math.round(1e9 * 1.1), 10);
    expect(lo).toBeLessThanOrEqual(739036818);
    expect(hi).toBeGreaterThanOrEqual(739036818);
  });
});
