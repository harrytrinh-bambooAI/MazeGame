// S97-17 (K-251231-696) · vòng cây Dược Sĩ: toạ độ 13 nút (trees.js), khung icon, không Lối (AC-097-9-2, 9-17).
import { describe, expect, it } from 'vitest';
import { buildContent, getContent, RAW_CONTENT } from '@/content';
import { ringModel, talentModel } from './talentModel';
import { RING_LAYOUT } from './talentRingLayout';

const live = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true } });
const c = { classId: 'alchemist', level: 1, flags: {} } as const;

describe('Dược Sĩ · cây vòng tròn', () => {
  it('layout đủ 13 nút trong [−1, 1], không có điểm rẽ', () => {
    const ids = getContent().talents.trees.find((t) => t.classId === 'alchemist')!.branches.flatMap((b) => b.nodes).map((n) => n.id);
    const L = RING_LAYOUT.alchemist!;
    expect(Object.keys(L.nodes).sort()).toEqual([...ids].sort());
    for (const [x, y] of Object.values(L.nodes)) expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThanOrEqual(1);
    expect(Object.keys(L.joints)).toEqual([]);
  });
  it('13 nút, không Lối, không nút Đổi Lối, khung icon riêng', () => {
    const v = talentModel(live, c)!;
    expect([v.laneId, v.lanes.length, v.tiers.length]).toEqual(['', 0, 0]);
    const rv = ringModel(live, c)!;
    expect(rv.nodes).toHaveLength(13);
    expect([rv.laneId, rv.otherLane]).toEqual(['', undefined]);
    expect(rv.nodes.find((n) => n.id === 'loi1.f1')!.frame).toBe('tp_alchemist_loi1_f1');
    expect(rv.nodes.find((n) => n.id === 'ht1.3')!.frame).toBe('tp_alchemist_ht1_3');
    const w = rv.nodes.filter((n) => n.type === 'V');
    expect(w.map((n) => n.frame)).toEqual(['atk_potion_flask', 'atk_potion_flask', 'atk_cauldron', 'atk_cauldron', 'atk_bubble_blaster']);
    expect([...new Set(w.map((n) => n.weaponName))]).toEqual(['Bình Ném', 'Vạc Thuốc', 'Ống Phun']);
  });
});
