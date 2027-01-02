// K-260101-295 · #61 Balo gọn (AC-103G-61-1..3, PD-1130). Không có DOM: thay hook của preact rồi gọi thẳng component của `base.tsx`.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { content, now } from '@/services/local/testkit';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';
import type { ItemRecord } from '@/domain/records';
import { BagTab, StackList } from '@/ui/base';

const ui = vi.hoisted(() => ({ land: true }));
vi.mock('preact/hooks', () => ({
  useState: (v: unknown) => [typeof v === 'function' ? (v as () => unknown)() : v, () => {}],
  useRef: (v: unknown) => ({ current: v }),
  useMemo: (f: () => unknown) => f(),
  useCallback: (f: unknown) => f,
  useEffect: () => {},
  useLayoutEffect: () => {},
}));
vi.mock('@/ui/hooks', () => ({
  useStore: (store: { get(): unknown }, select: (s: unknown) => unknown) => select(store.get()),
  usePhoneLand: () => ui.land,
  useCompact: () => ui.land,
  useMedia860: () => false,
  useKeyboardNav: () => ({ current: null }),
}));
vi.mock('@/ui/icons', async (orig) => ({ ...(await orig<object>()), Icon: () => null })); // atlas cần window

type Node = { type?: unknown; props?: Record<string, unknown> & { children?: unknown } };
const all = (n: unknown, ok: (x: Node) => boolean): Node[] => {
  if (Array.isArray(n)) return n.flatMap((c) => all(c, ok));
  if (!n || typeof n !== 'object') return [];
  const x = n as Node;
  return [...(ok(x) ? [x] : []), ...all(x.props?.children, ok)];
};
const byId = (n: unknown, id: string) => all(n, (x) => x.props?.['data-testid'] === id);
const text = (n: unknown): string => {
  if (Array.isArray(n)) return n.map(text).join('');
  if (typeof n === 'string' || typeof n === 'number') return String(n);
  return n && typeof n === 'object' ? text((n as Node).props?.children) : '';
};
const expand = (n: Node) => (n.type as (p: unknown) => unknown)(n.props);

let app: never;
let charId = '';
beforeAll(async () => {
  const service = new LocalGameService(new MemoryStorage(), content, { allowDev: true, now });
  await service.init();
  charId = (await service.createCharacter({ name: 'Bé', classId: 'guardian', gender: 'female' }, { starterKit: true })).id;
});

/** Balo dựng tay: món đang mặc + các bản sao mạnh hơn / ngang / yếu hơn, thường và thuộc bộ. */
async function setup() {
  const service = new LocalGameService(new MemoryStorage(), content, { allowDev: true, now });
  await service.init();
  const c = await service.createCharacter({ name: 'Bé', classId: 'guardian', gender: 'female' }, { starterKit: true });
  const view = service.view(c.id)!;
  const worn = view.items.get(view.character.equipment.weapon!)!;
  const setId = [...content.sets.keys()][0]!;
  const copy = (id: string, k: number, extra: Partial<ItemRecord> = {}): ItemRecord => ({
    ...worn, id, setId: null, locked: false, favorite: false,
    stats: worn.stats.map((s) => ({ ...s, value: Math.round(s.value * k) })), affixes: [], ...extra,
  });
  const base = { ...worn, setId: null, affixes: [] };
  const items = new Map(
    [base, copy('up', 3), copy('upset', 3, { setId, locked: true }), copy('same', 1), copy('down', 0.3), copy('downset', 0.3, { setId, favorite: true }), copy('star', 1, { favorite: true })].map((i) => [i.id, i]),
  );
  const fake = { content, hintReturn: false, store: { get: () => ({ rev: 0, charId }) }, service: { view: () => ({ ...view, items }) } };
  app = fake as never;
}

const tiles = () => {
  const land = expand(BagTab({ app, inMaze: false }) as Node);
  return Object.fromEntries(byId(land, 'bag-item').map((b) => [b.props!['data-item'] as string, b]));
};
const marks = (b: Node) => ({
  up: byId(b, 'bag-item-power').map((x) => x.props!['data-delta']),
  set: all(b, (x) => x.props?.testid === 'item-set-mark').length,
  weak: String(b.props!.class).includes('weak'),
});

describe('AC-103G-61-2, 61-3 · dấu trên ô đồ', () => {
  it('không còn ↓ và «=»; ô yếu hơn tối nhẹ; ▲ thắng dấu bộ', async () => {
    ui.land = true;
    await setup();
    const t = tiles();
    expect(marks(t.up!)).toEqual({ up: ['up'], set: 0, weak: false });
    expect(marks(t.upset!)).toEqual({ up: ['up'], set: 0, weak: false });
    expect(marks(t.same!)).toEqual({ up: [], set: 0, weak: false });
    expect(marks(t.down!)).toEqual({ up: [], set: 0, weak: true });
    expect(marks(t.downset!)).toEqual({ up: [], set: 1, weak: true });
  });
  it('dòng (màn rộng): ▲ > bộ > ★', async () => {
    ui.land = false;
    await setup();
    const classic = expand(BagTab({ app, inMaze: false }) as Node);
    const lines = all(classic, (x) => typeof x.type === 'function' && (x.type as { name: string }).name === 'ItemLine');
    const row = Object.fromEntries(
      lines.map((l) => {
        const tree = expand(l);
        const id = (l.props!.item as ItemRecord).id;
        return [id, [byId(l.props!.extra, 'bag-item-power').map((x) => x.props!['data-delta']).join(), all(tree, (x) => x.props?.testid === 'item-set-mark').length, text(l.props!.extra).includes('★')]];
      }),
    );
    expect(row.upset).toEqual(['up', 0, false]);
    expect(row.downset).toEqual(['', 1, false]);
    expect(row.star).toEqual(['', 0, true]);
    expect(row.down).toEqual(['', 0, false]);
  });
});

describe('AC-103G-61-1 · không hiện «× 1»', () => {
  it('thuốc, nguyên liệu, sách: 1 thì trống, từ 2 hiện «× n»', async () => {
    await setup();
    for (const [group, prefix] of [['consumable', 'use:'], ['material', 'mat:'], ['book', 'book:']] as const) {
      const key = group === 'consumable' ? `${prefix}${[...content.consumables.keys()][0]}` : group === 'material' ? `${prefix}${[...content.materials.keys()][0]}` : 'book:variant';
      const shown = (qty: number) => {
        const view = { ...(app as { service: { view(): object } }).service.view(), stacks: new Map([[key, { key, charId, qty }]]) };
        const a = { ...(app as object), service: { view: () => view } } as never;
        return text(StackList({ app: a, group, inMaze: false }));
      };
      expect(shown(1), group).not.toContain('×');
      expect(shown(2), group).toContain('× 2');
    }
  });
});
