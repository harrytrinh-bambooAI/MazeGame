// K-251230-453 · E2-8 US-093-8 phần hiện: `rewardRowOf` đọc số từ loot.json / story.json (SPEC-093-D2 §5c, AC-E2-8-2..5).
import { getContent, type Content } from '@/content';
import { rewardRowOf, sideQuests, type RewardChip } from './journeyView';

const base = getContent();
const live = base.loot.live!;
const mk = (lootLive: boolean, livePatch?: object): Content => ({ ...base, loot: { ...base.loot, lootLive, ...(livePatch ? { live: { ...live, ...livePatch } } : {}) } });
const on = mk(true);
const off = mk(false);
const forest = base.regionById.get('forest')!;
const LV = Math.max(1, forest.levelRange![1] - 2);
const none = { level: 1, flags: {} as Record<string, true> };
const seen = { level: 1, flags: { [`boss:${forest.bossId}`]: true } as Record<string, true> };
const boss = (c: Content, who: typeof none, d: 'medium' | 'hard' | 'very_hard') => rewardRowOf(c, who, { kind: 'boss', regionId: 'forest', difficulty: d, level: LV });
const of = (r: RewardChip[], kind: RewardChip['kind'], sure?: boolean) => r.filter((c) => c.kind === kind && (sure === undefined || c.sure === sure));
const b = base.loot.boss;
const mul = (d: string) => base.quests.difficulties.find((x) => x.id === d)!;

describe('rewardRowOf · boss', () => {
  for (const d of ['medium', 'hard', 'very_hard'] as const) {
    it(`${d}: vàng / EXP / số món khớp loot.json (lần đầu, cờ bật)`, () => {
      const r = boss(on, none, d);
      const t = live.bossFirst[d]!;
      expect(of(r, 'exp')[0]!.n).toBe(Math.round(Math.round((b.exp.base + b.exp.perLevel * (LV - 1)) * mul(d).rewardMul) * live.bossExpMultiplier));
      expect(of(r, 'gold')[0]!.n).toBe(Math.round((b.gold.base + b.gold.perLevel * (LV - 1)) * mul(d).goldMul * live.goldMultiplier));
      expect(of(r, 'item', true)).toHaveLength(1);
      expect(of(r, 'item', true)[0]!.n).toBe(t.min);
      expect(of(r, 'item', false)).toHaveLength(t.bonusChance > 0 ? 1 : 0);
      expect(of(r, 'book', true)).toHaveLength(1);
      expect(r.filter((c) => c.sure).length).toBeGreaterThanOrEqual(2);
    });
  }
  it('boss lặp: số món theo bossRepeat, trang sách không chắc → không hiện (bossRepeat = 0)', () => {
    const r = boss(on, seen, 'hard');
    expect(of(r, 'item', true)[0]!.n).toBe(live.bossRepeat.hard!.min);
    expect(of(r, 'book')).toHaveLength(live.page.bossRepeat > 0 ? 1 : 0);
  });
  it('lootLive tắt: EXP / vàng không nhân hệ số mới, vẫn ≥ 2 chip, không lỗi', () => {
    const r = boss(off, none, 'medium');
    expect(of(r, 'exp')[0]!.n).toBe(Math.round((b.exp.base + b.exp.perLevel * (LV - 1)) * mul('medium').rewardMul));
    expect(of(r, 'gold')[0]!.n).toBe(Math.round((b.gold.base + b.gold.perLevel * (LV - 1)) * mul('medium').goldMul));
    expect(r.length).toBeGreaterThanOrEqual(2);
    expect(of(boss(on, none, 'medium'), 'exp')[0]!.n).toBeGreaterThan(of(r, 'exp')[0]!.n);
  });
  it('số đổi theo loot.json (không viết tay): đổi min → chip đổi', () => {
    const c = mk(true, { bossFirst: { ...live.bossFirst, medium: { ...live.bossFirst.medium!, min: 5 } } });
    expect(of(boss(c, none, 'medium'), 'item', true)[0]!.n).toBe(5);
  });
  it('độ hiếm thấp nhất được bảo đảm lấy từ bảng trọng số', () => {
    const r = boss(on, none, 'medium');
    expect(of(r, 'item', true)[0]!.rarity).toBe('uncommon'); // w.uncommon > 0 ở bossFirst.medium
  });
  it('không có chip nào lộ xác suất (n là số nguyên hoặc vàng / EXP)', () => {
    for (const c of boss(on, none, 'hard')) expect(Number.isInteger(c.n)).toBe(true);
  });
});

describe('rewardRowOf · nhiệm vụ phụ', () => {
  const all = base.regions.flatMap((r) => sideQuests(base, r.id));
  it('mọi nhiệm vụ phụ có dòng ≥ 2 chip (vàng + EXP chắc), số = story.json', () => {
    expect(all.length).toBeGreaterThan(0);
    for (const q of all) {
      const r = rewardRowOf(on, none, { kind: 'side', quest: q });
      expect(r.length, q.id).toBeGreaterThanOrEqual(2);
      expect(of(r, 'gold', true)[0]!.n, q.id).toBe(q.gold);
      expect(of(r, 'exp', true)[0]!.n, q.id).toBe(q.exp);
    }
  });
  it('có tinh anh: số món = min của bảng tinh anh trong loot.json (không 1,2 cứng); bình chắc từ quà', () => {
    const q = base.storyById.get('SQ-BUON-01')!;
    const r = rewardRowOf(on, none, { kind: 'side', quest: q });
    expect(of(r, 'item', true)[0]!.n).toBe(live.elite.medium!.min);
    expect(of(r, 'item', false)).toHaveLength(live.elite.medium!.bonusChance > 0 ? 1 : 0);
    expect(of(r, 'potion', true)[0]!.n).toBe(2);
  });
  it('lootLive tắt: dùng bảng tinh anh cũ cùng nguồn, không lỗi', () => {
    const q = base.storyById.get('SQ-BUON-01')!;
    const r = rewardRowOf(off, none, { kind: 'side', quest: q });
    expect(r.length).toBeGreaterThanOrEqual(2);
    expect(of(r, 'item', true)).toHaveLength(0);
    expect(of(r, 'item', false)).toHaveLength(base.loot.sources.elite!.equipChance > 0 ? 1 : 0);
  });
  it('quà trang sách chắc → chip sách chắc', () => {
    const r = rewardRowOf(on, none, { kind: 'side', quest: base.storyById.get('SQ-THU-01')! });
    expect(of(r, 'book', true)).toHaveLength(1);
  });
  it('rương chọn 1 → 1 món chắc kèm độ hiếm của rương', () => {
    const r = rewardRowOf(on, none, { kind: 'side', quest: base.storyById.get('SQ-BANDO-01')! });
    expect(of(r, 'item', true)[0]).toMatchObject({ n: 1, rarity: 'rare' });
  });
});
