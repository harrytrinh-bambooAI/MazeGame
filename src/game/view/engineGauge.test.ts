import { describe, expect, it } from 'vitest';
import { buildContent, RAW_CONTENT } from '@/content';
import { talentFlag } from '@/domain/character/talents';
import { laneOfLoadout } from '@/sim/engines/lanes';
import { gaugeModel, jumpsText } from './engineGauge';

const content = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: true } });
const off = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: false } });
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
  it('K-260101-431: Lối Phép đếm số lần tung chiêu trên cùng hàng chấm của đồng hồ', () => {
    const flags: Record<string, true> = {};
    for (let i = 0; i <= 3; i++) flags[talentFlag('mage' as never, `phep_kich_phep.t${i}`)] = true;
    const m = gaugeModel(content, { ...base, classId: 'mage', flags, stacks: null, casts: 1 })!;
    expect([m.kind, m.max, m.layers]).toEqual(['stack', 2, 1]);
    expect(m.label).toContain('1 trên 2 lần tung chiêu');
  });
  // R1 (REVIEW-E2-2a): số max lấy cùng nguồn với sim, có nút nhỏ.
  const tFlags = (cls: string, lane: string, t: number) => {
    const f: Record<string, true> = {};
    for (let i = 0; i <= t; i++) f[talentFlag(cls as never, `${lane}.t${i}`)] = true;
    return f;
  };
  // Cây vòng: cờ tầng cũ t1 đọc thành nút đầu chuỗi Lối (loi1.1), nên đồng hồ phải khớp sim kể cả nút đó: lấy chuẩn từ laneOfLoadout của chính sim.
  it('R1: Khiên T2 + Nổ Sớm (loi1.1) → max thấp hơn 1 so với Lối thuần (khớp sim)', () => {
    const m = gaugeModel(content, { ...base, classId: 'guardian', flags: tFlags('guardian', 'khien_day_len', 2), stacks: null })!;
    const pure = laneOfLoadout(content, { id: 'khien_day_len', t: 2, s: 0 })!.params.threshold!;
    expect(pure).toBe(3);
    expect(m.max).toBe(laneOfLoadout(content, { id: 'khien_day_len', t: 2, s: 0, m: 'loi1.1' })!.params.threshold);
    expect(m.max).toBe(pure - 1);
  });
  it('R1: Nảy Thêm (loi1.1, jumps +1) → max LAN cao hơn 1 so với Lối thuần (khớp sim)', () => {
    const m = gaugeModel(content, { ...base, classId: 'mage', flags: tFlags('mage', 'set_nhay', 2), stacks: null })!;
    const pure = laneOfLoadout(content, { id: 'set_nhay', t: 2, s: 0 })!.params.jumps!;
    expect(m.max).toBe(pure + 1);
  });
});
