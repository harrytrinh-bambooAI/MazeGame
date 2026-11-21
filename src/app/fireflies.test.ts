import { describe, expect, it } from 'vitest';
import { fireflyCount, fireflyGoals, NO_FACTS } from './fireflies';

const f = (o: Partial<typeof NO_FACTS>) => ({ ...NO_FACTS, ...o });

describe('Ba Đom Đóm', () => {
  it('tới lối ra luôn là đom đóm 1', () => {
    expect(fireflyGoals(NO_FACTS)[0]!.ok).toBe(true);
  });
  it('không ai ngã', () => {
    expect(fireflyGoals(f({ downs: 0 }))[1]!.ok).toBe(true);
    expect(fireflyGoals(f({ downs: 1 }))[1]!.ok).toBe(false);
  });
  it('mục 3: có hợp đồng thì xét hợp đồng (bỏ qua rương)', () => {
    expect(fireflyGoals(f({ questsTotal: 2, questsDone: 1, chestsTotal: 3, chestsOpened: 3 }))[2]!.ok).toBe(false);
    expect(fireflyGoals(f({ questsTotal: 2, questsDone: 2, chestsTotal: 3, chestsOpened: 0 }))[2]!.ok).toBe(true);
  });
  it('mục 3: không hợp đồng thì xét rương; không gì cả = đạt', () => {
    expect(fireflyGoals(f({ chestsTotal: 4, chestsOpened: 3 }))[2]!.ok).toBe(false);
    expect(fireflyGoals(f({ chestsTotal: 4, chestsOpened: 4 }))[2]!.ok).toBe(true);
    expect(fireflyGoals(NO_FACTS)[2]!.ok).toBe(true);
  });
  it('đếm', () => {
    expect(fireflyCount(fireflyGoals(f({ downs: 2, chestsTotal: 1 })))).toBe(1);
    expect(fireflyCount(fireflyGoals(NO_FACTS))).toBe(3);
  });
});
