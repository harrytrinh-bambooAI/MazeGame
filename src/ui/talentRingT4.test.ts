// S98-12: bảng toạ độ ô T4 (T4-LAYOUT-098 §1.2) phủ đúng 6 Lối có cỗ máy, chỉ nhích nút của chính Lối đó.
import { describe, expect, it } from 'vitest';
import { buildContent, RAW_CONTENT, type ClassId } from '@/content';
import { talentTreeOf } from '@/domain/character/talents';
import { RING_LAYOUT, RING_T4 } from './talentRingLayout';

const content = buildContent(RAW_CONTENT);
const lanes = (['guardian', 'mage', 'ranger'] as ClassId[]).flatMap((c) => talentTreeOf(content, c)!.branches.filter((b) => b.laneId).map((b) => ({ c, b })));

describe('RING_T4', () => {
  it('đủ 6 Lối, không thừa', () => expect(Object.keys(RING_T4).sort()).toEqual(lanes.map((l) => l.b.laneId!).sort()));

  it.each(lanes.map((l) => [l.b.laneId!, l] as const))('%s: ô ở nửa trái; nút nhích thuộc Lối này và có trong bố cục', (id, { c, b }) => {
    expect(RING_T4[id]!.at[0]).toBeLessThan(0);
    for (const n of Object.keys(RING_T4[id]!.nodes ?? {})) {
      expect(b.nodes.map((x) => x.id)).toContain(n);
      expect(RING_LAYOUT[c]!.nodes[n]).toBeDefined();
    }
  });
});
