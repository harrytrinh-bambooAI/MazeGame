// K-260101-303 · #62 chi tiết đồ bộ thu gọn (AC-103G-62-1..4, PD-1131). Không có DOM: giả hook của preact rồi gọi thẳng component.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { content, now } from '@/services/local/testkit';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';
import type { ItemRecord } from '@/domain/records';
import { BagTab } from '@/ui/base';
import { PowerChip, SetRow, powerPct, setNext } from '@/ui/itemDetail';
import { all, byId, byName, hooks, render, resetHooks, text, type Node } from './uiDrawerKit';

vi.mock('preact/hooks', async () => (await import('./uiDrawerKit')).preactHooks);
vi.mock('@/ui/hooks', async () => (await import('./uiDrawerKit')).uiHooks);
vi.mock('@/ui/icons', async (orig) => ({ ...(await orig<object>()), Icon: () => null })); // atlas cần window

const SET = [...content.sets.keys()][0]!;
let app: never;
let wornId = '';

beforeAll(async () => {
  const service = new LocalGameService(new MemoryStorage(), content, { allowDev: true, now });
  await service.init();
  const c = await service.createCharacter({ name: 'Bé', classId: 'guardian', gender: 'female' }, { starterKit: true });
  const view = service.view(c.id)!;
  const worn = view.items.get(view.character.equipment.weapon!)!;
  wornId = worn.id;
  const copy = (id: string, k: number, extra: Partial<ItemRecord> = {}): ItemRecord => ({
    ...worn, id, setId: null, stats: worn.stats.map((s) => ({ ...s, value: Math.round(s.value * k) })), affixes: [], isNew: false, ...extra,
  });
  const items = new Map([{ ...worn, setId: null, affixes: [] }, copy('up', 3, { setId: SET }), copy('down', 0.3), copy('high', 3, { level: 99 })].map((i) => [i.id, i]));
  app = { content, hintReturn: false, store: { get: () => ({ rev: 0, charId: c.id }) }, service: { view: () => ({ ...view, items }) }, cmd: vi.fn() } as never;
});

const chipOf = (power: { before: number; rawDelta: number }, canEquip = true) => PowerChip({ c: { power, canEquip } as never }) as Node;

describe('AC-103G-62-3 · chip Chiến lực', () => {
  it('phần trăm làm tròn số nguyên; chênh dưới 0,5 % vẫn là 1 %; bằng thật mới là 0', () => {
    expect(powerPct({ before: 366, rawDelta: 44 })).toBe(12);
    expect(powerPct({ before: 366, rawDelta: -29 })).toBe(-8);
    expect(powerPct({ before: 1000, rawDelta: 1 })).toBe(1);
    expect(powerPct({ before: 1000, rawDelta: -1 })).toBe(-1);
    expect(powerPct({ before: 1000, rawDelta: 1e-12 })).toBe(0);
  });
  it('chữ, lớp màu và nhãn đọc: mạnh / yếu / ngang / từ 100 % / không mặc được', () => {
    const up = chipOf({ before: 366, rawDelta: 44 });
    expect([text(up), up.props!['aria-label'], String(up.props!.class)]).toEqual(['+12 %', 'Mạnh hơn 12 phần trăm', 'dt-chip up']);
    const down = chipOf({ before: 366, rawDelta: -29 });
    expect([text(down), down.props!['aria-label'], String(down.props!.class)]).toEqual(['−8 %', 'Yếu hơn 8 phần trăm', 'dt-chip down']);
    expect(text(chipOf({ before: 366, rawDelta: 0 }))).toBe('=');
    expect(String(chipOf({ before: 309, rawDelta: 331 }, false).props!.class)).toBe('dt-chip up no big');
  });
});

describe('AC-103G-62-1, 62-2 · dòng bộ thu gọn', () => {
  const st = (pieces: number, active: number[], next?: number) => ({ setId: SET, name: 'Bộ', pieces, active, next, multiplier: 1, tiers: {}, color: 'rare' }) as never;
  it('một dòng «Bộ n/12 · mốc kế m»; đủ mốc cao nhất thì bỏ phần mốc kế', () => {
    const row = SetRow({ app, s: st(9, [2, 4, 6, 8], 10), open: false, onToggle: () => {} }) as Node;
    expect(text(row)).toBe('🛡Bộ 9/12•mốc kế 10');
    expect([row.props!['aria-label'], row.props!['aria-expanded']]).toEqual(['Bộ 9 trên 12, mốc kế 10', false]);
    const full = st(12, [2, 4, 6, 8, 10, 12]);
    expect(setNext(app, full)).toBeUndefined();
    expect(text(SetRow({ app, s: full, open: false, onToggle: () => {} }))).toBe('🛡Bộ 12/12');
  });
  it('chạm dòng gọi mở / gọn; là nút đi được bằng phím và tay cầm', () => {
    const onToggle = vi.fn();
    const row = SetRow({ app, s: st(0, []), open: true, onToggle }) as Node;
    expect([row.type, 'data-nav' in row.props!, row.props!['aria-expanded']]).toEqual(['button', true, true]);
    (row.props!.onClick as () => void)();
    expect(onToggle).toHaveBeenCalled();
  });
});

/** Khung chi tiết của một món trong Balo (chạm ô trong lưới hoặc món đang mặc). */
const openItem = (id: string) => {
  resetHooks();
  hooks.land = true;
  const tree = () => render('BagLand', BagTab({ app, inMaze: false }) as Node);
  const tile = byId(tree(), 'bag-item').find((b) => b.props!['data-item'] === id);
  if (tile) (tile.props!.onClick as () => void)();
  else (all(tree(), (x) => x.type !== undefined && 'onWorn' in (x.props ?? {}))[0]!.props!.onWorn as (i: unknown) => void)({ id });
  const node = byName(tree(), 'ItemDetail')[0]!;
  // DetailTop là component con: mở ra cùng để bài thấy chip và bảng so.
  return () => {
    const d = render('ItemDetail', node);
    return [d, ...byName(d, 'DetailTop').map((n) => render('DetailTop', n))] as unknown as Node;
  };
};

describe('AC-103G-62-1..4 · khung chi tiết', () => {
  it('món chưa mặc: chip + bảng so + dòng bộ nằm ngoài vùng cuộn, hàng nút sau vùng cuộn', () => {
    const d = openItem('up')();
    const scroll = byName(d, 'DtScroll')[0]!;
    for (const name of ['PowerChip', 'SetRow']) {
      expect(byName(d, name)).toHaveLength(1);
      expect(byName(scroll, name)).toHaveLength(0);
    }
    expect(byName(d, 'EquipCompareBox')).toHaveLength(1);
    expect(byName(scroll, 'SetDeltaLines')).toHaveLength(1);
    expect(byName(scroll, 'StatsBlock')).toHaveLength(1);
  });
  it('bảng % đóng mặc định; chạm mở, chạm lại gọn', () => {
    const d = openItem('up');
    const row = () => byName(d(), 'SetRow')[0]!.props!;
    expect(byName(d(), 'SetBenefits')).toHaveLength(0);
    (row().onToggle as () => void)();
    expect(byName(byName(d(), 'DtScroll')[0]!, 'SetBenefits')).toHaveLength(1);
    (row().onToggle as () => void)();
    expect(byName(d(), 'SetBenefits')).toHaveLength(0);
  });
  it('món đang mặc: không chip, không bảng so; món không thuộc bộ: không dòng bộ; yếu hơn và chưa đủ cấp vẫn có chip', () => {
    const worn = openItem(wornId)();
    expect([...byName(worn, 'PowerChip'), ...byName(worn, 'EquipCompareBox'), ...byName(worn, 'SetRow')]).toHaveLength(0);
    expect(byName(openItem('down')(), 'PowerChip')).toHaveLength(1);
    expect(byName(openItem('down')(), 'SetRow')).toHaveLength(0);
    const high = byName(openItem('high')(), 'PowerChip')[0]!.props!.c as { canEquip: boolean };
    expect(high.canEquip).toBe(false);
  });
});
