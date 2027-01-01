// US-091-7 · AC-091-7-1, 7-2, FC-091-7-10 (phần dữ liệu); US-091-10 · AC-091-10-1, 10-2, 10-8, FC-091-10-9.
import { getContent } from '@/content';
const content = getContent();
// 3 nghề cũ (0.9.5); cây Sát Thủ (0.9.6) / Dược Sĩ (0.9.7) kiểm ở talentsAssassin / talentsAlchemist.test.ts.
const trees = content.talents.trees.filter((t) => t.classId !== 'assassin' && t.classId !== 'alchemist' && t.classId !== 'beastmaster');

describe('talents.json', () => {
  it('AC-091-7-1 / AC-092-3-1 · đúng 3 cây kind class, budget 8 (điểm theo mốc tới 12), mỗi cây có 2 Lối của nghề trong engines (Lối cũ trước)', () => {
    expect(trees.map((t) => t.classId).sort()).toEqual(['guardian', 'mage', 'ranger']);
    for (const t of trees) {
      expect(t.kind).toBe('class');
      const lanes = t.branches.filter((b) => b.laneId); // 0.9.3: thêm 2 hướng phụ không có Lối (E1-6)
      expect(lanes).toHaveLength(2);
      for (const b of lanes) expect(content.engines.lanes.some((l) => l.id === b.laneId && l.classId === t.classId)).toBe(true);
      expect(lanes.map((b) => b.laneId)).toEqual(content.engines.lanes.filter((l) => l.classId === t.classId).map((l) => l.id));
    }
    expect(content.talents.budget).toBe(8);
  });

  it('cờ live là boolean (giá trị do bản phát hành quyết, không ép ở test)', () => {
    expect(typeof content.talents.live).toBe('boolean');
  });

  it('AC-091-7-2 → TRAN-PHAI L2 · Lối: T0 + 4 tầng tự mở giá 0 (chỉ giữ cổng cấp + Thử Luyện); nút mua được giá 1 / 2 / 3, mở hết 22–24 (rẽ tính 1 nút)', () => {
    for (const t of trees) {
      const nodes = t.branches[0]!.nodes.filter((n) => n.auto || n.tier === 0);
      expect(nodes.map((n) => n.cost)).toEqual([0, 0, 0, 0, 0]);
      const buy = t.branches.flatMap((b) => (b.dir === 'F' ? [b.nodes[0]!] : b.nodes)).filter((n) => !n.auto && n.tier > 0);
      for (const n of buy) expect([1, 2, 3]).toContain(n.cost);
      expect(buy.reduce((a, n) => a + n.cost, 0)).toBeGreaterThanOrEqual(22);
      expect(buy.reduce((a, n) => a + n.cost, 0)).toBeLessThanOrEqual(24);
    }
  });

  it('FC-091-7-10 · không nút nào có giá tiền / xác suất', () => {
    const s = JSON.stringify(content.talents);
    for (const k of ['price', 'chance', 'prob', 'roll']) expect(s).not.toContain(`"${k}"`);
  });
});

describe('talentQuests.json (Thử Luyện)', () => {
  const qs = content.talentQuests.filter((q) => !q.id.startsWith('TL-assassin-') && !q.id.startsWith('TL-alchemist-') && !q.id.startsWith('TL-beastmaster-'));
  const gates = trees.flatMap((t) => t.branches.flatMap((b) => b.nodes.map((n) => ({ classId: t.classId, node: n }))));

  it('AC-091-10-1 · đúng 12: 3 nghề × 4 mốc, kind side, gắn gate.story đúng tầng', () => {
    expect(qs).toHaveLength(12);
    for (const c of ['guardian', 'mage', 'ranger']) for (const lv of [10, 20, 30, 40]) {
      const q = qs.find((x) => x.id === `TL-${c}-${lv}`)!;
      expect(q).toBeDefined();
      expect(q.kind).toBe('side');
      expect(q.minLevel).toBe(lv);
      const node = gates.find((g) => g.classId === c && g.node.gate.story === q.id)!;
      expect(node.node.gate.level).toBe(lv);
      expect(node.node.tier).toBe(lv / 10);
    }
    for (const q of qs) expect(content.storyById.get(q.id)).toBe(q);
    expect(content.story.quests.some((q) => q.id.startsWith('TL-'))).toBe(false);
  });

  it('AC-091-10-2 · chỉ dùng loại bước có sẵn; mốc nào cũng kết bằng tinh anh (US-093-4a): Gan = tinh anh, Trí = xoay + đánh + tinh anh, Đội = quái canh + tinh anh, Lòng = phòng + tinh anh', () => {
    const existing = new Set(content.story.quests.flatMap((q) => q.stages.map((s) => s.type)));
    for (const q of qs) for (const s of q.stages) expect(existing.has(s.type)).toBe(true);
    const types = (lv: number) => qs.filter((q) => q.minLevel === lv).map((q) => q.stages.map((s) => s.type));
    for (const t of types(10)) expect(t).toEqual(['elite']);
    for (const t of types(20)) expect(t).toEqual(['rotate', 'defeat', 'elite']);
    for (const t of types(30)) expect(t).toEqual(['defeat', 'elite']); // dạng một người: không escort / rescue cần đồng đội (G10)
    for (const t of types(40)) expect(t).toEqual(['defeat', 'elite']);
  });

  it('AC-091-10-8 · không có thoại tự viết (dialogues rỗng cho 12 nhiệm vụ)', () => {
    for (const q of qs) expect(content.story.dialogues[q.id]).toBeUndefined();
  });

  it('FC-091-10-9 · không giờ giới hạn, không phạt (thưởng EXP / vàng > 0 từ US-093-4a: xem talentQuests093.test.ts)', () => {
    for (const q of qs) {
      expect(JSON.stringify(q)).not.toMatch(/timer|timeLimit|penalty|streak|rank/i);
    }
  });
});
