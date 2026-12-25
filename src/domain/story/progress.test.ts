import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { regionLevelHint, towerSegments } from './progress';

const content = getContent();
const BOSSES = ['moss_bear', 'crystal_crab', 'giant_mushroom', 'mech_knight', 'eclipse_dragon'];

describe('US-M4X-04 · Tháp Đèn Trụ', () => {
  it('TC-M4X-04-1: 5 đoạn; xong vùng N → thêm đúng 1 đoạn sáng, màu cổng vùng N; tổng sáng = số vùng xong', () => {
    const regions = content.regions.filter((r) => r.levelRange).sort((a, b) => a.index - b.index);
    for (let n = 0; n <= 5; n++) {
      const flags = Object.fromEntries(BOSSES.slice(0, n).map((b) => [`boss:${b}`, true as const]));
      const seg = towerSegments(content, flags);
      expect(seg).toHaveLength(5);
      expect(seg.filter((s) => s.lit)).toHaveLength(n);
      seg.forEach((s, i) => {
        expect(s.color).toBe(regions[i]!.gateColor);
        expect(s.lit).toBe(i < n);
      });
    }
  });

  it('cờ không phải boss vùng (ví dụ boss phụ) không thắp đoạn', () => {
    expect(towerSegments(content, { 'boss:khac': true, 'story:MQ01-01': true }).some((s) => s.lit)).toBe(false);
  });
});

describe('US-M4X-05 · cấp vùng là khuyến nghị', () => {
  it('TC-M4X-05-1: vùng 2–5 có cấp gợi ý 11–20 / 21–30 / 31–40 / 41–50; làng không có', () => {
    const want: Record<string, string> = { crystal_mine: '11–20', mist_swamp: '21–30', gear_citadel: '31–40', sun_moon_castle: '41–50' };
    for (const [id, range] of Object.entries(want)) expect(regionLevelHint(content.regionById.get(id)!, 50)?.range).toBe(range);
    expect(regionLevelHint(content.regionById.get('village')!, 1)).toBeNull();
  });

  it('TC-M4X-05-2: bé thấp hơn gợi ý chỉ được nhắc (below), không có trạng thái khóa', () => {
    const mine = content.regionById.get('crystal_mine')!;
    expect(regionLevelHint(mine, 3)).toEqual({ range: '11–20', below: true });
    expect(regionLevelHint(mine, 11)).toEqual({ range: '11–20', below: false });
    expect(Object.keys(regionLevelHint(mine, 1)!)).not.toContain('locked');
  });
});
