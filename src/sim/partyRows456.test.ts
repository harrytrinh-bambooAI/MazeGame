// TECH-101 T3 (K-260101-64): hàng cỡ đội 4–6 bé theo BALANCE-101-102 v1.01 mục 1.1–1.2 (số CHƯA ĐO). AC-101-4-1, 5-1, 5-3.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { CombatSchema } from '@/content/schemas';
import combatJson from '@/content/data/combat.json';
import { partyCreepMul, partyScaleRow } from './party';

const combat = getContent().combat;
const ps = combat.partyScale as Record<string, (typeof combat.partyScale)['1'] | undefined>;

// Khác nhau giữa 4, 5, 6 bé: [4, 5, 6].
const VARY = {
  enemyCountMul: [2.25, 2.5, 2.75], guardCountMul: [2.25, 2.5, 2.75], enemyHpMul: [3.6, 4.2, 4.8], enemyDamageMul: [1.55, 1.6, 1.65],
  enemyCooldownMul: [1.25, 1.3, 1.35], spawnerAliveMax: [7, 8, 8], spawnerTotalMax: [17, 19, 21], spawnerIntervalMul: [0.3, 0.28, 0.26],
  mazeSizeMul: [1.23, 1.26, 1.3], mergeChanceMul: [1.5, 1.6, 1.7], bossHpMul: [5.7, 6.8, 7.8], bossRestMul: [0.92, 0.9, 0.9], bossAdds: [2, 3, 3],
} as const;
const SAME = {
  groupSizeAdd: 1, enemyCapLevel: 180, foeRespawnRateMul: 3, foeRespawnTotalMax: 180, hazardRateMul: 1.2, trapChanceMul: 1.2, cellSizeAdd: 1,
  corridorWidthMin: 2, bossDamageMul: 1.5, bossExtraPatterns: 1, maxHitPct: 0.4, downedMs: 12000, reviveChannelMs: 1500, reviveHpPct: 0.4,
  riseHpPct: 0.5, reviveIframesMs: 2000, helpRangeTiles: 5, helpCooldownMs: 8000, tauntMul: 1.5, stickyMs: 2000,
};

describe('partyScale 4–6 bé (T3)', () => {
  it.each([4, 5, 6])('hàng %i đúng từng số của Kane, không thiếu và không thừa ô', (n) => {
    const want = { ...SAME, ...Object.fromEntries(Object.entries(VARY).map(([k, v]) => [k, v[n - 4]])) };
    expect(ps[String(n)]).toEqual(want);
    expect(partyScaleRow(combat, n)).toBe(ps[String(n)]);
  });

  it('partyCreepMul đủ tới 6 bé và khớp công thức 0,66 × n ÷ số quái ÷ máu quái', () => {
    expect(combat.liveRules.partyCreepMul).toEqual([0.5, 0.33, 0.33, 0.31, 0.3]);
    for (const n of [4, 5, 6]) expect(partyCreepMul(combat, n)).toBe(Math.round((100 * 0.66 * n) / ps[String(n)]!.enemyCountMul / ps[String(n)]!.enemyHpMul) / 100);
    expect([1, 2, 3].map((n) => partyCreepMul(combat, n))).toEqual([1, 0.5, 0.33]);
  });

  it('hàng 1–3 không đổi một số (băm trên c1ad7e48)', () => {
    const h = createHash('sha256').update(JSON.stringify([ps['1'], ps['2'], ps['3']])).digest('hex');
    expect(h).toBe('309c6f6473f5f9a839cf02f12e2bd6acbe930810bd5f3f4c381cd9a2a46f2774');
  });

  it('thiếu hàng thì báo lỗi, không mượn hàng khác; dữ liệu cũ chỉ có 1–3 vẫn nạp được', () => {
    const { '4': _4, '5': _5, '6': _6, ...three } = (combatJson as unknown as { partyScale: Record<string, unknown> }).partyScale;
    const old = CombatSchema.parse({ ...(combatJson as object), partyScale: three, liveRules: { ...(combatJson as unknown as { liveRules: object }).liveRules, partyCreepMul: [0.5, 0.33] } });
    expect(partyScaleRow(old, 3)).toBe(old.partyScale['3']);
    for (const n of [4, 5, 6]) {
      expect(() => partyScaleRow(old, n)).toThrow(/partyScale/);
      expect(() => partyCreepMul(old, n)).toThrow(/partyCreepMul/);
    }
    expect(() => partyScaleRow(combat, 7)).toThrow(/partyScale/);
  });
});
