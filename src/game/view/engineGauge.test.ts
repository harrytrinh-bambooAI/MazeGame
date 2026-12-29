import { describe, expect, it } from 'vitest';
import { buildContent, RAW_CONTENT } from '@/content';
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
});
