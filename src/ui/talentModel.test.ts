import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildContent, RAW_CONTENT } from '@/content';
import { talentModel } from './talentModel';
import { legacyTalents } from '@/content/legacyTalents';

const content = buildContent({ ...RAW_CONTENT, talents: { ...(legacyTalents() as object), live: true, t4Live: true } });
const off = buildContent({ ...RAW_CONTENT, talents: { ...(legacyTalents() as object), live: false } });
const live = <T>(f: () => T): T => f();

describe('talentModel (US-091-12)', () => {
  it('cờ tắt → không có tab (null)', () => {
    expect(talentModel(off, { classId: 'guardian', level: 50, flags: {} })).toBeNull();
  });
  it('AC-091-12-1/8 + AC-092-4: mỗi nghề 2 Lối (một đang chọn), 5 tầng, ô điểm 8 = đặc + rỗng (cả hai Lối còn chỗ tiêu), câu mô tả 6–10 chữ', () => {
    live(() => {
      for (const classId of ['guardian', 'mage', 'ranger'] as const) {
        const v = talentModel(content, { classId, level: 1, flags: {} })!;
        expect(v.tiers).toHaveLength(5);
        expect(v.spent + v.free + v.later).toBe(8);
        expect([v.spent, v.free, v.later]).toEqual([0, 8, 0]);
        expect(v.lanes.map((l) => l.chosen)).toEqual([true, false]);
        const words = v.desc.trim().split(/\s+/).length;
        expect(words).toBeGreaterThanOrEqual(6);
        expect(words).toBeLessThanOrEqual(10);
      }
    });
  });
  it('US-092-4: xem Lối kia — tầng của Lối đó, T0 chưa có (⇄ Đổi Lối), T1 mua được không cần đổi Lối trước; Lối đang chọn không đổi', () => {
    const flags = { 'story:TL-guardian-10': true } as const;
    const a = talentModel(content, { classId: 'guardian', level: 10, flags });
    const b = talentModel(content, { classId: 'guardian', level: 10, flags }, 'giao_xuyen_nay')!;
    expect([a!.laneId, a!.chosen, b.laneId, b.chosen]).toEqual(['khien_day_len', true, 'giao_xuyen_nay', false]);
    expect(b.tiers.map((t) => t.state)).toEqual(['prev', 'can', 'prev', 'prev', 'prev']);
    expect(b.lanes.find((l) => l.chosen)?.laneId).toBe('khien_day_len');
    expect(talentModel(content, { classId: 'guardian', level: 10, flags }, 'khong_co')!.laneId).toBe('khien_day_len'); // Lối lạ → Lối đang chọn
  });
  it('US-092-4: một Lối trọn (6) → còn 2 điểm mở được ở Lối kia; đổi Lối chọn thì T0 đổi chỗ', () => {
    const own = Object.fromEntries([1, 2, 3, 4].map((i) => [`tal:guardian:khien_day_len.t${i}`, true as const]));
    const flags = { ...own, 'story:TL-guardian-10': true, 'story:TL-guardian-20': true, 'story:TL-guardian-30': true, 'story:TL-guardian-40': true } as const;
    const a = talentModel(content, { classId: 'guardian', level: 40, flags })!;
    expect([a.spent, a.free, a.later]).toEqual([6, 2, 0]);
    const b = talentModel(content, { classId: 'guardian', level: 40, flags }, 'giao_xuyen_nay')!;
    expect(b.tiers.map((t) => t.state)).toEqual(['prev', 'can', 'prev', 'prev', 'prev']);
    const b2 = talentModel(content, { classId: 'guardian', level: 40, flags: { ...flags, 'tal:guardian:giao_xuyen_nay.t1': true, 'tal:guardian:giao_xuyen_nay.t2': true } }, 'giao_xuyen_nay')!;
    expect([b2.spent, b2.free]).toEqual([8, 0]);
    expect(b2.tiers.filter((t) => t.state === 'can').map((t) => [t.idx, t.noPoints])).toEqual([[3, true]]); // 9 > 8: hết điểm
    const swapped = talentModel(content, { classId: 'guardian', level: 40, flags: { ...flags, 'tal:guardian:giao_xuyen_nay.t0': true } })!;
    expect([swapped.laneId, swapped.chosen, swapped.tiers[0]!.state]).toEqual(['giao_xuyen_nay', true, 'owned']);
  });
  it('AC-091-12-4 / 10-5: cấp 9 → 🔒, cấp 10 chưa làm Thử → 📜; xong Thử → mua được', () => {
    live(() => {
      const st = (level: number, flags: Record<string, true>) => talentModel(content, { classId: 'guardian', level, flags })!.tiers[1]!;
      expect(st(9, {}).state).toBe('lock');
      expect(st(10, {}).state).toBe('quest');
      expect(st(10, { 'story:TL-guardian-10': true }).state).toBe('can');
    });
  });
  it('US-091-7: ⭐ đủ ngưỡng → T4 mở sớm (cấp 35)', () => {
    live(() => {
      const own = { 'tal:mage:set_nhay.t1': true, 'tal:mage:set_nhay.t2': true, 'tal:mage:set_nhay.t3': true, 'story:TL-mage-40': true } as const;
      const t4 = (flags: Record<string, true>) => talentModel(content, { classId: 'mage', level: 36, flags: { ...own, ...flags } })!.tiers[4]!;
      expect(t4({}).state).toBe('lock');
      expect(t4({ 'mastery:mage:set_nhay:4': true }).state).toBe('can');
      expect(t4({ 'mastery:mage:set_nhay:4': true }).lockLevel).toBe(35);
    });
  });
  it('FC-091-12-10: mã tab / Thử Luyện không có giá tiền, may rủi, streak, xếp hạng, ô nhập chữ', () => {
    const src = ['talentTab.tsx', 'talentModel.ts', 'tierUnlocked.tsx'].map((f) => readFileSync(new URL(`./${f}`, import.meta.url), 'utf8')).join('\n').toLowerCase();
    for (const bad of ['<input', '<textarea', 'streak', 'điểm danh', 'xếp hạng', 'hộp quà', 'nạp tiền', 'mua điểm', 'gacha']) expect(src, bad).not.toContain(bad);
  });
});
