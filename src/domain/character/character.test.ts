import fc from 'fast-check';
import { getContent } from '@/content';
import { addExp, expToNext, totalExpToReach, unlocksBetween } from './progression';
import { baseStats, finalStats, mitigate } from './stats';

const c = getContent();
const p = c.progression;

describe('LEVEL-02 · đường cong EXP', () => {
  it('khớp bảng Input 5.2', () => {
    expect([1, 10, 20, 30, 40, 49].map((l) => expToNext(p, l))).toEqual([150, 1500, 4900, 10300, 17700, 26070]);
  });
  it('tổng EXP 1→50 = 458.150', () => {
    expect(totalExpToReach(p, 50)).toBe(458_150);
  });
});

describe('LEVEL-01 · trần cấp 50', () => {
  it('nhận thêm EXP ở cấp 50 không lên 51', () => {
    const r = addExp(p, { level: 50, exp: 0 }, 1_000_000);
    expect(r).toMatchObject({ level: 50, exp: 0, levelsGained: 0, overflow: 1_000_000 });
  });
  it('đủ tổng EXP thì vừa chạm 50', () => {
    const r = addExp(p, { level: 1, exp: 0 }, 458_150);
    expect(r).toMatchObject({ level: 50, exp: 0, overflow: 0 });
  });
  it('cộng nhiều lần = cộng một lần (bất biến)', () => {
    fc.assert(
      fc.property(fc.array(fc.integer({ min: 0, max: 50_000 }), { maxLength: 40 }), (gains) => {
        let s = { level: 1, exp: 0 };
        for (const g of gains) s = addExp(p, s, g);
        const once = addExp(p, { level: 1, exp: 0 }, gains.reduce((a, b) => a + b, 0));
        expect(s.level).toBe(once.level);
        expect(s.exp).toBe(once.exp);
        expect(s.level).toBeLessThanOrEqual(50);
      }),
    );
  });
  it('từ chối EXP âm', () => {
    expect(() => addExp(p, { level: 1, exp: 0 }, -5)).toThrow(RangeError);
  });
});

describe('SKILL-01 · mốc mở khóa', () => {
  it('đi qua 20, 40, 50 mở đúng 3 gói', () => {
    expect(unlocksBetween(p, 1, 50).filter((u) => u.startsWith('pack_'))).toEqual(['pack_1', 'pack_2', 'pack_3']);
    expect(unlocksBetween(p, 19, 20)).toEqual(['pack_1']);
  });
});

describe('chỉ số', () => {
  const guardian = c.classes.get('guardian')!;
  it('tăng tuyến tính theo cấp', () => {
    const s1 = baseStats(guardian, p, 1);
    const s11 = baseStats(guardian, p, 11);
    expect(s11.hp - s1.hp).toBe(10 * guardian.growth.hp);
  });
  it('tốc độ +2% mỗi mốc 10/20/30/40/50', () => {
    expect(baseStats(guardian, p, 9).speed).toBe(200);
    expect(baseStats(guardian, p, 10).speed).toBeCloseTo(204);
    expect(baseStats(guardian, p, 50).speed).toBeCloseTo(220);
  });
  it('cùng nguồn không cộng hai lần', () => {
    const mod = { stat: 'atk' as const, kind: 'flat' as const, value: 5, source: 'item:a' };
    expect(finalStats(guardian, p, 1, [mod, mod]).atk).toBe(15);
  });
  it('tốc độ bị chặn trần', () => {
    const s = finalStats(guardian, p, 50, [{ stat: 'speed', kind: 'pct', value: 5, source: 'buff:x' }]);
    expect(s.speed).toBe(guardian.baseSpeed * p.speedMaxMultiplier);
  });
  it('phòng thủ giảm sát thương nhưng luôn ≥ 1', () => {
    expect(mitigate(100, 0)).toBe(100);
    expect(mitigate(100, 50)).toBe(50);
    expect(mitigate(1, 9999)).toBe(1);
  });
  it('Hộ vệ trâu nhất, Pháp sư nhiều mana nhất ở mọi cấp', () => {
    for (const lv of [1, 25, 50]) {
      const [g, r, m] = (['guardian', 'ranger', 'mage'] as const).map((id) => baseStats(c.classes.get(id)!, p, lv));
      expect(g!.hp).toBeGreaterThan(r!.hp);
      expect(g!.def).toBeGreaterThan(m!.def);
      expect(m!.mana).toBeGreaterThan(g!.mana);
      expect(r!.speed).toBeGreaterThan(g!.speed);
    }
  });
});
