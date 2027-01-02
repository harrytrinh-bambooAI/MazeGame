// K-260101-411: lượt chờ bình, kiểu tách (game) và kiểu chung (bộ đo cân bằng so).
import { describe, expect, it } from 'vitest';
import { potionCooldowns } from './potionCd';

describe('potionCooldowns', () => {
  it('tách (mặc định): mỗi loại một lượt; hết 25 s thì về 0', () => {
    const cd = potionCooldowns(() => 25_000);
    cd.start('hp_potion', 1000);
    expect([cd.frac('hp_potion', 1000), cd.frac('mana_potion', 1000)]).toEqual([1, 0]);
    cd.start('mana_potion', 11_000);
    expect([cd.frac('hp_potion', 11_000), cd.frac('mana_potion', 11_000)]).toEqual([0.6, 1]);
    expect(cd.frac('hp_potion', 26_000)).toBe(0);
  });
  it('chung: uống loại nào cả hai cùng chờ', () => {
    const cd = potionCooldowns(() => 25_000, 'shared');
    cd.start('mana_potion', 0);
    expect([cd.frac('hp_potion', 0), cd.frac('mana_potion', 0)]).toEqual([1, 1]);
  });
  it('giờ thế giới về 0 (mê cung mới) thì phần còn lại không quá giờ chơi thật còn lại', () => {
    const cd = potionCooldowns(() => 25_000);
    cd.start('hp_potion', 60_000, 60_000);
    expect(cd.frac('hp_potion', 0, 70_000)).toBe(0.6);
    expect(cd.frac('hp_potion', 0, 85_000)).toBe(0);
    cd.clear();
    expect(cd.frac('hp_potion', 0, 60_000)).toBe(0);
  });
  it('TC-103V-5-1-3: uống ở 0, hỏi ở 24 999 còn chờ, 25 000 uống được; khoá theo loại bình, loại kia xen kẽ không ảnh hưởng', () => {
    for (const [a, b] of [['hp_potion', 'mana_potion'], ['mana_potion', 'hp_potion']] as const) {
      const cd = potionCooldowns(() => 25_000);
      cd.start(a, 0, 0);
      cd.start(b, 10, 10);
      expect(cd.frac(a, 24_999, 24_999), `${a} 24 999`).toBeGreaterThan(0);
      expect(cd.frac(a, 25_000, 25_000), `${a} 25 000`).toBe(0);
      expect(cd.frac(b, 25_009, 25_009), `${b} 24 999`).toBeGreaterThan(0);
      expect(cd.frac(b, 25_010, 25_010), `${b} 25 000`).toBe(0);
    }
  });
});
