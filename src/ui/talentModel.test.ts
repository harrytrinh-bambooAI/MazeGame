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
  it('AC-091-12-1/8 + AC-092-4: mỗi nghề 2 Lối (một đang chọn), câu mô tả 6–10 chữ', () => {
    live(() => {
      for (const classId of ['guardian', 'mage', 'ranger'] as const) {
        const v = talentModel(content, { classId, level: 1, flags: {} })!;
        expect(v.lanes.map((l) => l.chosen)).toEqual([true, false]);
        const words = v.desc.trim().split(/\s+/).length;
        expect(words).toBeGreaterThanOrEqual(6);
        expect(words).toBeLessThanOrEqual(10);
      }
    });
  });
  it('US-092-4: xem Lối kia — Lối đang xem đổi, Lối đang chọn không đổi; Lối lạ → Lối đang chọn', () => {
    const flags = { 'story:TL-guardian-10': true } as const;
    const a = talentModel(content, { classId: 'guardian', level: 10, flags });
    const b = talentModel(content, { classId: 'guardian', level: 10, flags }, 'giao_xuyen_nay')!;
    expect([a!.laneId, a!.chosen, b.laneId, b.chosen]).toEqual(['khien_day_len', true, 'giao_xuyen_nay', false]);
    expect(b.lanes.find((l) => l.chosen)?.laneId).toBe('khien_day_len');
    expect(talentModel(content, { classId: 'guardian', level: 10, flags }, 'khong_co')!.laneId).toBe('khien_day_len');
  });
  it('US-092-4: đổi Lối chọn (cờ T0) thì Lối đang chọn đổi chỗ, ở cả Pháp sư và Xạ thủ', () => {
    for (const [classId, lane, other] of [['guardian', 'khien_day_len', 'giao_xuyen_nay'], ['mage', 'set_nhay', 'phep_kich_phep'], ['ranger', 'dau_chong', 'ha_mot_no_nhieu']] as const) {
      const a = talentModel(content, { classId, level: 40, flags: {} })!;
      expect([a.laneId, a.chosen]).toEqual([lane, true]);
      const swapped = talentModel(content, { classId, level: 40, flags: { [`tal:${classId}:${other}.t0`]: true } })!;
      expect([swapped.laneId, swapped.chosen, swapped.tiers[0]!.state]).toEqual([other, true, 'owned']);
    }
  });
  it('FC-091-12-10: mã tab / Thử Luyện không có giá tiền, may rủi, streak, xếp hạng, ô nhập chữ', () => {
    const src = ['talentTab.tsx', 'talentModel.ts', 'tierUnlocked.tsx'].map((f) => readFileSync(new URL(`./${f}`, import.meta.url), 'utf8')).join('\n').toLowerCase();
    for (const bad of ['<input', '<textarea', 'streak', 'điểm danh', 'xếp hạng', 'hộp quà', 'nạp tiền', 'mua điểm', 'gacha']) expect(src, bad).not.toContain(bad);
  });
});
