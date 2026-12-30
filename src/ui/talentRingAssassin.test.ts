// S96-12 (K-251231-570) · toạ độ vòng tròn của Sát Thủ ("Dao chéo", TRAN-PHAI-RING §5b) khớp 16 nút dữ liệu.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { RING_LAYOUT } from './talentRingLayout';

describe('Sát Thủ · layout vòng tròn', () => {
  it('đủ 16 nút của cây, trong [−1, 1], điểm rẽ của nhánh HỆ', () => {
    const ids = getContent().talents.trees.find((t) => t.classId === 'assassin')!.branches.flatMap((b) => b.nodes).map((n) => n.id);
    const L = RING_LAYOUT.assassin!;
    expect(Object.keys(L.nodes).sort()).toEqual([...ids].sort());
    for (const [x, y] of Object.values(L.nodes)) expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThanOrEqual(1);
    expect(Object.keys(L.joints)).toEqual(['he1']);
  });
});

// PD-648 · nhánh không có laneId vẫn dựng được cây; 3 nghề có Lối giữ y hệt đường cũ.
import { buildContent, RAW_CONTENT } from '@/content';
import { ringModel, talentModel } from './talentModel';

const live = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: true } });
describe('PD-648 · talentModel / ringModel', () => {
  it('Sát Thủ: không null, 16 nút, không có Lối, không có nút Đổi Lối', () => {
    const c = { classId: 'assassin', level: 1, flags: {} } as const;
    const v = talentModel(live, c)!;
    expect([v.laneId, v.lanes.length, v.tiers.length]).toEqual(['', 0, 0]);
    const rv = ringModel(live, c)!;
    expect(rv.nodes).toHaveLength(16);
    expect([rv.laneId, rv.otherLane]).toEqual(['', undefined]);
  });
  it('16 nút Sát Thủ có khung icon riêng; nút vũ khí hiện dao / phi tiêu / vuốt; 3 nghề cũ không đổi', () => {
    const rv = ringModel(live, { classId: 'assassin', level: 1, flags: {} })!;
    expect(rv.nodes.every((n) => !!n.frame)).toBe(true);
    expect(rv.nodes.filter((n) => n.type === 'V').map((n) => n.frame)).toEqual(['atk_twin_dagger', 'atk_twin_dagger', 'atk_shadow_star', 'atk_shadow_star', 'atk_shadow_star', 'atk_shadow_claw']);
    expect(rv.nodes.find((n) => n.id === 'loi1.f0')!.frame).toBe('tp_assassin_loi1_f0');
    for (const classId of ['guardian', 'mage', 'ranger'] as const) expect(ringModel(live, { classId, level: 1, flags: {} })?.nodes.some((n) => n.frame)).toBeFalsy();
  });
  it('3 nghề có Lối: vẫn có Lối, 2 chip, nút Đổi Lối (đường cũ giữ nguyên)', () => {
    for (const classId of ['guardian', 'mage', 'ranger'] as const) {
      const c = { classId, level: 1, flags: {} };
      const v = talentModel(live, c)!;
      expect(v.laneId).not.toBe('');
      expect(v.lanes).toHaveLength(2);
      expect(v.tiers.length).toBeGreaterThan(0);
      const rv = ringModel(live, c);
      if (rv) expect([rv.laneId, !!rv.otherLane]).toEqual([v.laneId, true]);
    }
  });
});
