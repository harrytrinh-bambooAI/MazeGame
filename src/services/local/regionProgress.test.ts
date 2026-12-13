// Lô 1 tự động hoá (Docs/qa/AUTOMATION-PLAN.md): tiến trình vùng — cổng vùng mở theo boss, lưu trong nhân vật,
// mê cung phụ không mở vùng, cấp vùng chỉ là gợi ý, chơi lại sau game không vượt cấp 50. Tên ca bắt đầu bằng mã TC.
import { newRequestId } from '@/core/ids';
import { MemoryStorage } from '@/storage/memoryStorage';
import { dropGatesOnStart, gatesToConfirm, type RunKind } from '@/domain/regionGate';
import { content, factories, harness, type Harness } from './testkit';

const ORDER = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'] as const;
const regionOf = (id: string) => content.regionById.get(id)!;
const bossClaim = (h: Harness, regionId: string, key = `${regionId}:${newRequestId()}:boss`) =>
  h.ok<{ pendingRegion?: string; unlockedRegion?: string }>('reward.claim', {
    source: { kind: 'boss', key, bossId: regionOf(regionId).bossId, regionId, level: regionOf(regionId).levelRange![1] },
  });
/** US-M4X-02: tới lối thoát + xác nhận rời (App.completeLevel → region.leave confirm). */
const leaveExit = (h: Harness) => h.ok<{ unlocked: string[] }>('region.leave', { confirm: true });
/** Hạ boss rồi ra lối thoát: cổng vùng kế mở vĩnh viễn. */
const bossAndExit = async (h: Harness, regionId: string) => {
  const r = await bossClaim(h, regionId);
  return { ...r, unlocked: (await leaveExit(h)).unlocked };
};

describe('Lô 1 · tiến trình vùng (cổng vùng, lưu, cấp gợi ý)', () => {
  it('TC-M4X-01-2: thanh tẩy boss vùng N → unlockedRegions thêm đúng vùng N+1, theo thứ tự Rừng → Mỏ → Đầm → Thành Cổ → Lâu Đài', async () => {
    // Thứ tự vùng trong dữ liệu đúng như AC.
    expect(content.regions.filter((r) => r.levelRange).sort((a, b) => a.index - b.index).map((r) => r.id)).toEqual([...ORDER]);
    const h = await harness(new MemoryStorage());
    expect(h.view().character.unlockedRegions).toEqual(['village', 'forest']);
    for (let i = 0; i < ORDER.length - 1; i++) {
      const next = ORDER[i + 1]!;
      expect(h.view().character.unlockedRegions, `trước boss ${ORDER[i]}`).not.toContain(next);
      const r = await bossAndExit(h, ORDER[i]!);
      expect(r.pendingRegion).toBe(next);
      expect(r.unlocked).toEqual([next]);
      expect(h.view().character.unlockedRegions).toEqual(['village', ...ORDER.slice(0, i + 2)]);
    }
    // Boss vùng cuối không mở thêm gì; đánh lại boss cũ không thêm trùng.
    expect(await bossAndExit(h, 'sun_moon_castle')).toMatchObject({ pendingRegion: undefined, unlocked: [] });
    expect(await bossAndExit(h, 'forest')).toMatchObject({ pendingRegion: undefined, unlocked: [] });
    expect(h.view().character.unlockedRegions).toEqual(['village', ...ORDER]);
  });

  // AC-M4X-02-1 (S6-c): thanh tẩy boss chỉ đặt cổng "chờ mở"; về làng / tải lại chưa mở; lượt mới không qua lối thoát bỏ cờ chờ.
  it('TC-M4X-02-1: hạ boss nhưng chưa ra lối thoát → về làng, vùng kế vẫn khóa (BUG? mở ngay khi hạ boss)', async () => {
    const h = await harness(new MemoryStorage());
    expect((await bossClaim(h, 'forest')).pendingRegion).toBe('crystal_mine'); // chỉ hạ boss, chưa tới lối thoát
    expect(h.view().character.unlockedRegions).not.toContain('crystal_mine');
    const back = await h.reopen(); // về làng / tải lại
    expect(back.view().character.unlockedRegions).not.toContain('crystal_mine');
    // Bỏ lượt (chọn hành trình khác, không qua lối thoát) → cờ chờ mất; lần thoát sau (mê cung khác) không mở vùng.
    expect((await back.ok<{ unlocked: string[] }>('region.leave', { confirm: false })).unlocked).toEqual([]);
    expect((await leaveExit(back)).unlocked).toEqual([]);
    expect((await back.reopen()).view().character.unlockedRegions).not.toContain('crystal_mine');
  });

  it.each(factories)('TC-M4X-02-2: hạ boss → tới lối thoát, rời mê cung → vùng kế mở vĩnh viễn, còn sau khi tải lại ($name)', async ({ make }) => {
    const h = await harness(await make());
    await bossClaim(h, 'forest');
    expect(h.view().character.unlockedRegions).not.toContain('crystal_mine');
    // Tới lối thoát + xác nhận rời (App.completeLevel → region.leave confirm, rồi maze.end xoá lượt dở).
    expect((await leaveExit(h)).unlocked).toEqual(['crystal_mine']);
    await h.ok('maze.end', { mazeKey: 'active' });
    expect(h.view().character.unlockedRegions).toContain('crystal_mine');
    // Lưu trong nhân vật: mở lại dịch vụ trên cùng storage vẫn còn; đánh lại boss / nhận trùng không làm mất.
    const again = await h.reopen();
    expect(again.view().character.unlockedRegions).toContain('crystal_mine');
    await again.ok('reward.claim', { source: { kind: 'chest', key: 'after:c1', regionId: 'crystal_mine', level: 11 } });
    expect((await again.reopen()).view().character.unlockedRegions).toEqual(['village', 'forest', 'crystal_mine']);
  });

  // BUG Ben (0c9990c): hạ boss trong lượt một mình (đã tự lưu) → ván chung / màn ngắn xoá cờ chờ → tiếp lượt dở, ra cổng vùng kế không mở.
  // Mô phỏng đúng thứ tự App.play / playParty / completeLevel theo chính sách `@/domain/regionGate`.
  const SAVED = { mazeKey: 'active', levelId: 'forest_01', seed: 'forest_01', runId: 'solo-1', state: {} };
  const startRun = async (h: Harness, kind: RunKind, resume = false) => {
    const savedRun = !!h.view().mazes.get('active');
    if (kind === 'solo' && !resume && savedRun) await h.ok('maze.end', { mazeKey: 'active' });
    if (dropGatesOnStart(kind, { resume, savedRun })) await h.ok('region.leave', { confirm: false });
  };
  const exitRun = async (h: Harness, kind: RunKind, runGates: string[] = []) => {
    if (kind === 'solo') await h.ok('maze.end', { mazeKey: 'active' });
    const g = gatesToConfirm(kind, runGates);
    return (await h.ok<{ unlocked: string[] }>('region.leave', g === 'all' ? { confirm: true } : { confirm: true, only: g })).unlocked;
  };
  for (const kind of ['party', 'short'] as const) {
    it(`TC-M4X-02-3 (${kind}): hạ boss trong lượt dở đã lưu → ${kind === 'party' ? 'ván chung' : 'màn ngắn'} → tiếp lượt dở, ra lối thoát → vùng kế mở`, async () => {
      const h = await harness(new MemoryStorage());
      await startRun(h, 'solo');
      await h.ok('maze.save', SAVED);
      expect((await bossClaim(h, 'forest')).pendingRegion).toBe('crystal_mine');
      // Bé rời lượt dở (về làng) rồi vào ván chung / màn ngắn và chơi tới đích: lượt dở vẫn còn, cổng chưa được mở hộ.
      await startRun(h, kind);
      expect(await exitRun(h, kind)).toEqual([]);
      expect(h.view().mazes.get('active')?.runId).toBe('solo-1');
      expect(h.view().character.unlockedRegions).not.toContain('crystal_mine');
      // Tiếp lượt dở (boss đã chết), ra lối thoát → cổng mở, không phải đánh lại boss.
      await startRun(h, 'solo', true);
      expect(await exitRun(h, 'solo')).toEqual(['crystal_mine']);
      expect((await h.reopen()).view().character.unlockedRegions).toContain('crystal_mine');
    });
  }

  it('TC-M4X-02-4: không có lượt dở → ván chung tự hạ boss + ra lối thoát mở cổng; cờ chờ cũ bỏ khi lượt một mình mới thay lượt dở', async () => {
    const h = await harness(new MemoryStorage());
    // Ván chung (không lượt dở): boss của chính ván mở cổng khi tới đích.
    await startRun(h, 'party');
    const r = await bossClaim(h, 'forest');
    expect(await exitRun(h, 'party', [r.pendingRegion!])).toEqual(['crystal_mine']);
    // Lượt dở có boss Mỏ, rồi chọn màn một mình mới (bỏ lượt dở) → cờ chờ mất theo.
    await startRun(h, 'solo');
    await h.ok('maze.save', SAVED);
    await bossClaim(h, 'crystal_mine');
    await startRun(h, 'solo');
    expect(h.view().mazes.get('active')).toBeUndefined();
    expect(await exitRun(h, 'solo')).toEqual([]);
    expect(h.view().character.unlockedRegions).not.toContain('mist_swamp');
  });

  it('TC-M4X-03-2: thoát mê cung phụ (quái, tinh anh, rương, kho báu, nhiệm vụ rồi rời) không mở vùng kế', async () => {
    const h = await harness(new MemoryStorage());
    await bossAndExit(h, 'forest');
    const before = [...h.view().character.unlockedRegions];
    expect(before).toEqual(['village', 'forest', 'crystal_mine']);
    const R = 'crystal_mine';
    const srcs = [
      { kind: 'enemy', key: 'side:e1', enemyId: 'golem_dam', level: 12 },
      { kind: 'enemy', key: 'side:e2', enemyId: 'tinh_the', level: 12, elite: true },
      { kind: 'chest', key: 'side:c1', regionId: R, level: 12 },
      { kind: 'chest', key: 'side:t1', regionId: R, level: 12, tier: 'treasure' },
      { kind: 'quest', key: 'side:q1', templateId: 'rescue', difficulty: 'very_hard', regionId: R, level: 12 },
    ];
    for (const source of srcs) {
      const r = await h.ok<{ unlockedRegion?: string }>('reward.claim', { source });
      expect(r.unlockedRegion, source.key).toBeUndefined();
    }
    await leaveExit(h); // thoát mê cung phụ: không có cổng chờ → không mở gì
    await h.ok('maze.end', { mazeKey: 'active' });
    expect(h.view().character.unlockedRegions).toEqual(before);
    expect((await h.reopen()).view().character.unlockedRegions).not.toContain('mist_swamp');
  });

  it('TC-M4X-05-2: bé cấp thấp hơn gợi ý vẫn vào được vùng đã mở (không khóa cấp cứng)', async () => {
    const h = await harness(new MemoryStorage());
    // Hạ boss Rừng ở cấp thấp nhất để mở Mỏ mà bé vẫn dưới cấp gợi ý của Mỏ.
    await h.ok('reward.claim', { source: { kind: 'boss', key: 'low:boss', bossId: 'moss_bear', regionId: 'forest', level: 1 } });
    await leaveExit(h);
    const c = h.view().character;
    const mine = regionOf('crystal_mine');
    expect(c.unlockedRegions).toContain('crystal_mine');
    expect(c.level).toBeLessThan(mine.levelRange![0]);
    // Phần sim (màn vùng dựng được ở cấp bé, quái theo khoảng vùng): src/sim/maze/generate.test.ts › TC-M4X-05-2.
  });

  it('TC-M4X-34-1: sau game cấp bé không vượt 50 dù nhận thêm EXP', async () => {
    const max = content.progression.maxLevel;
    expect(max).toBe(50);
    // Phần sim (mê cung phụ mọi vùng ở cấp 50+): src/sim/maze/generate.test.ts › TC-M4X-34-1.
    const h = await harness(new MemoryStorage());
    await h.ok('dev.grant', { exp: 50_000_000 });
    expect(h.view().character.level).toBe(max);
    await h.ok('dev.grant', { exp: 50_000_000 });
    expect(h.view().character.level).toBe(max);
  });
});
