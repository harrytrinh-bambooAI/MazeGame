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
