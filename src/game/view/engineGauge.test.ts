import { describe, expect, it } from 'vitest';
import { buildContent, RAW_CONTENT } from '@/content';
import { talentFlag } from '@/domain/character/talents';
import { gaugeModel, jumpsText } from './engineGauge';
import { legacyTalents } from '@/content/legacyTalents';

const content = buildContent({ ...RAW_CONTENT, talents: { ...(legacyTalents() as object), live: true, t4Live: true } });
const off = buildContent({ ...RAW_CONTENT, talents: { ...(legacyTalents() as object), live: false } });
const base = { seat: 0, lastHitUid: 7, jumps: 3, engineOn: true };
describe('engineGauge (US-091-13)', () => {
  it('cờ TALENT_LIVE tắt → không có đồng hồ', () => {
    expect(off.talents.live).toBe(false);
    expect(gaugeModel(off, { ...base, classId: 'guardian', flags: {}, stacks: null })).toBeNull();
  });
  it('TÍCH: số lớp trên quái vừa đánh; LAN: số nhảy; ⭐ từ cờ; cỗ máy tắt → ẩn', () => {
    {
      const g = gaugeModel(content, { ...base, classId: 'guardian', flags: { 'mastery:guardian:khien_day_len:2': true }, stacks: new Map([[7, [2]], [8, [1]]]) })!;
      expect(g.kind).toBe('stack');
      expect(g.layers).toBe(Math.min(2, g.max));
      expect(g.stars).toBe(2);
      expect(g.label).toContain('2 sao');
      const s = gaugeModel(content, { ...base, classId: 'mage', flags: {}, stacks: null })!;
      expect(s.kind).toBe('chain');
      expect(s.jumps).toBe(3);
      expect(s.label).toContain('nhảy 3 lần');
      expect(gaugeModel(content, { ...base, classId: 'mage', flags: {}, stacks: null, engineOn: false })).toBeNull();
      expect(jumpsText(120)).toBe('↗×99+');
    }
  });
  // R1 (REVIEW-E2-2a): số max lấy cùng nguồn với sim, có nút nhỏ.
  const tFlags = (cls: string, lane: string, t: number, minor?: string) => {
    const f: Record<string, true> = {};
    for (let i = 0; i <= t; i++) f[talentFlag(cls as never, `${lane}.t${i}`)] = true;
    if (minor) f[talentFlag(cls as never, minor)] = true;
    return f;
  };
  it('R1: Khiên T2 + Nổ Sớm → max thấp hơn 1 so với không mua (khớp sim)', () => {
    const m0 = gaugeModel(content, { ...base, classId: 'guardian', flags: tFlags('guardian', 'khien_day_len', 2), stacks: null })!;
    const m1 = gaugeModel(content, { ...base, classId: 'guardian', flags: tFlags('guardian', 'khien_day_len', 2, 'khien_day_len.m2a'), stacks: null })!;
    expect(m0.max).toBe(3);
    expect(m1.max).toBe(2);
  });
  it('R1: Nhảy Thêm (jumps +1) → max LAN cao hơn 1 so với không mua (khớp sim)', () => {
    const m0 = gaugeModel(content, { ...base, classId: 'mage', flags: tFlags('mage', 'set_nhay', 2), stacks: null })!;
    const m1 = gaugeModel(content, { ...base, classId: 'mage', flags: tFlags('mage', 'set_nhay', 2, 'set_nhay.m2a'), stacks: null })!;
    expect(m1.max).toBe(m0.max + 1);
  });
});
