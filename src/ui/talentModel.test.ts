import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildContent, RAW_CONTENT } from '@/content';
import { talentModel } from './talentModel';

const content = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: true } });
const off = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: false } });
const live = <T>(f: () => T): T => f();

describe('talentModel (US-091-12)', () => {
  it('cờ tắt → không có tab (null)', () => {
    expect(talentModel(off, { classId: 'guardian', level: 50, flags: {} })).toBeNull();
  });
  it('AC-091-12-1/8: mỗi nghề đúng 1 Lối, 5 tầng, ô điểm 8 = đặc + rỗng + xám (PD-501), câu mô tả 6–10 chữ', () => {
    live(() => {
      for (const classId of ['guardian', 'mage', 'ranger'] as const) {
        const v = talentModel(content, { classId, level: 1, flags: {} })!;
        expect(v.tiers).toHaveLength(5);
        expect(v.spent + v.free + v.later).toBe(8);
        expect([v.spent, v.free, v.later]).toEqual([0, 6, 2]);
        const words = v.desc.trim().split(/\s+/).length;
        expect(words).toBeGreaterThanOrEqual(6);
        expect(words).toBeLessThanOrEqual(10);
      }
    });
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
