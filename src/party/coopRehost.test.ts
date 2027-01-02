// TECH-103 thẻ N2: đổi đội trưởng không quên bạn đang vắng (giao thức thật qua máy chuyển tiếp giả, nhiệm vụ Hai Đèn).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flush, rig, tryAll } from './coopTestKit';

describe('N2: đổi đội trưởng khi bạn vừa vắng', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  for (const [name, firstMs] of [['vắng 1 s', 1000], ['vắng 3 s', 3000], ['vắng 7 s (đã hạ một người)', 7000]] as const)
    it(`bạn ${name} rồi đội trưởng rớt: bé còn lại vẫn làm xong được`, async () => {
      const r = await rig();
      await r.drop(1);
      await r.tick(Math.round(firstMs / 50));
      await r.drop(0);
      await vi.advanceTimersByTimeAsync(2100);
      await flush();
      await r.tick(5);
      expect(r.ctx[2]!.isHost).toBe(true);
      const w = r.world(2);
      expect(w.heroes.map((h) => h.removed)).toEqual([true, true, false]);
      await r.tick(110); // 3 bước sim/nhịp → ~5,5 s thời gian ván
      expect(tryAll(w, 2)).toEqual(['1/1', '3/3']);
    });

  it('bạn vắng còn về kịp sau khi đổi chủ: vẫn chờ, chưa hạ một người ngay', async () => {
    const r = await rig();
    await r.drop(1);
    await r.tick(10);
    await r.drop(0);
    await vi.advanceTimersByTimeAsync(2100);
    await flush();
    await r.tick(5);
    expect(r.world(2).quests.map((q) => q.vals?.['solo'] ?? 0)).toEqual([0, 0]);
  });

  it('chủ mới xoá dấu gạt dở p0..p5, giữ dấu «một người»', async () => {
    const r = await rig();
    r.world(0).quests[0]!.vals = { p0: 5, p1: 9 };
    r.world(0).quests[1]!.vals = { solo: 1 };
    await r.tick(5);
    await r.drop(0);
    await vi.advanceTimersByTimeAsync(2100);
    await flush();
    expect(r.ctx.findIndex((c, i) => c.isHost && i > 0)).toBeGreaterThan(0);
    const w = r.world(r.ctx.findIndex((c, i) => c.isHost && i > 0));
    expect(w.quests[0]!.vals ?? {}).toEqual({});
    expect(w.quests[1]!.vals).toEqual({ solo: 1 });
  });
});
