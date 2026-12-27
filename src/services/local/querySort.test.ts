import { content } from './testkit';
import { queryEquipment } from '@/domain/inventory/query';

// IN-30: sắp theo ô đồ + chọn chiều tăng/giảm.
const mk = (id: string, slot: string, level: number, acquiredAt: number) =>
  [id, { id, state: 'OWNED', slot, level, acquiredAt, rarity: 'common', templateId: 't' }] as const;
const items = new Map(
  [mk('a', 'boots', 5, 1), mk('b', 'weapon', 9, 3), mk('c', 'helmet', 7, 2)] as never,
);
const view = { character: { equipment: {} }, items } as never;
const ids = (f: Parameters<typeof queryEquipment>[2]) => queryEquipment(content, view, f).items.map((i) => i.id);
const slotRank = (id: string) => content.slots.findIndex((s) => s.id === (items.get(id) as { slot: string }).slot);

describe('queryEquipment · sort + chiều', () => {
  it('mặc định giữ thứ tự cũ: mới nhất trước, cấp cao trước', () => {
    expect(ids({ sort: 'newest' })).toEqual(['b', 'c', 'a']);
    expect(ids({ sort: 'level' })).toEqual(['b', 'c', 'a']);
  });
  it('chiều tăng/giảm đảo nhau', () => {
    expect(ids({ sort: 'newest', dir: 'asc' })).toEqual(['a', 'c', 'b']);
    expect(ids({ sort: 'level', dir: 'asc' })).toEqual(['a', 'c', 'b']);
    expect(ids({ sort: 'level', dir: 'desc' })).toEqual(['b', 'c', 'a']);
  });
  it('sort theo ô đồ (loại): theo thứ tự ô trong content, đảo khi giảm', () => {
    const asc = ids({ sort: 'slot', dir: 'asc' });
    expect(asc.map(slotRank)).toEqual([...asc.map(slotRank)].sort((x, y) => x - y));
    expect(ids({ sort: 'slot', dir: 'desc' })).toEqual([...asc].reverse());
    expect(ids({ sort: 'slot' })).toEqual(asc);
  });
});
