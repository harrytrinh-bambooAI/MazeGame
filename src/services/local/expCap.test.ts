// EXP-CAP-01: cấp bé cao hơn quái / cận trên vùng → EXP chỉ +1; boss đầy đủ; mở vùng bắt buộc thắng boss.
import { MemoryStorage } from '@/storage/memoryStorage';
import { content, harness, type Harness } from './testkit';

type R = { exp: number; expCapped?: 'enemy' | 'region'; duplicate: boolean };
const setLevel = (h: Harness, n: number) => h.ok('cheat.apply', { ops: [{ op: 'level', value: n }] });
const enemy = (h: Harness, key: string, level: number) => h.ok<R>('reward.claim', { source: { kind: 'enemy', key, enemyId: 'moss_wolf', level } });

describe('EXP-CAP-01 · giới hạn EXP', () => {
  it('cao hơn quái 1 cấp → +1 EXP; bằng cấp → đầy đủ', async () => {
    const h = await harness(new MemoryStorage());
    await setLevel(h, 5);
    const lo = await enemy(h, 'a', 4);
    expect(lo).toMatchObject({ exp: 1, expCapped: 'enemy' });
    const eq = await enemy(h, 'b', 5);
    expect(eq.exp).toBeGreaterThan(1);
    expect(eq.expCapped).toBeUndefined();
    const hi = await enemy(h, 'c', 6);
    expect(hi.exp).toBeGreaterThan(1);
  });

  it('boss luôn EXP đầy đủ dù cấp vượt vùng', async () => {
    const h = await harness(new MemoryStorage());
    await setLevel(h, 30);
    const r = await h.ok<R>('reward.claim', { source: { kind: 'boss', key: 'b1', bossId: 'moss_bear', regionId: 'forest', level: 10 } });
    expect(r.exp).toBeGreaterThan(1);
    expect(r.expCapped).toBeUndefined();
  });

  it('vượt cận trên vùng → rương/nhiệm vụ của màn chỉ +1; chưa vượt → đầy đủ', async () => {
    const h = await harness(new MemoryStorage());
    await setLevel(h, 10); // = cận trên Rừng (10): chưa vượt
    expect((await h.ok<R>('reward.claim', { source: { kind: 'chest', key: 'c0', regionId: 'forest', level: 10 } })).expCapped).toBeUndefined();
    await setLevel(h, 11);
    expect(await h.ok<R>('reward.claim', { source: { kind: 'chest', key: 'c1', regionId: 'forest', level: 10 } })).toMatchObject({ exp: 1, expCapped: 'region' });
    const q = await h.ok<R>('reward.claim', { source: { kind: 'quest', key: 'q1', templateId: 'light_maze', difficulty: 'medium', regionId: 'forest', level: 3 } });
    expect(q).toMatchObject({ exp: 1, expCapped: 'region' });
  });

  it('chơi chung: mỗi bé xét theo cấp của mình', async () => {
    const a = await harness(new MemoryStorage());
    const b = await harness(new MemoryStorage());
    await setLevel(a, 8);
    await setLevel(b, 2);
    expect((await enemy(a, 'p', 3)).expCapped).toBe('enemy');
    expect((await enemy(b, 'p', 3)).expCapped).toBeUndefined();
  });

  it('không thắng boss → không mở vùng, dù có cờ cổng lẻ; thắng boss rồi ra lối thoát mới mở', async () => {
    const h = await harness(new MemoryStorage());
    await h.ok('cheat.apply', { ops: [{ op: 'flag', flag: 'region_gate:crystal_mine' }] });
    expect((await h.ok<{ unlocked: string[] }>('region.leave', { confirm: true })).unlocked).toEqual([]);
    expect(h.view().character.unlockedRegions).not.toContain('crystal_mine');
    await h.ok('reward.claim', { source: { kind: 'boss', key: 'bf', bossId: 'moss_bear', regionId: 'forest', level: 10 } });
    expect((await h.ok<{ unlocked: string[] }>('region.leave', { confirm: true })).unlocked).toEqual(['crystal_mine']);
  });

  it('save cũ đã mở vùng (không có cờ boss) giữ nguyên, không bị khoá lại', async () => {
    const h = await harness(new MemoryStorage());
    await h.ok('cheat.apply', { ops: [{ op: 'regions' }] });
    await h.ok('region.leave', { confirm: true });
    await h.ok('region.leave', { confirm: false });
    const h2 = await h.reopen();
    expect(h2.view().character.unlockedRegions).toEqual(['village', ...content.regions.map((r) => r.id)]);
  });
});
