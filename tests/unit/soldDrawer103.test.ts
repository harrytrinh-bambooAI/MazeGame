// K-260101-384 lỗi 1 (G-57-2-2): bán xong thì ngăn chi tiết đóng, không còn hiện món đã bán. Không có DOM: giả hook rồi gọi thẳng component.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { content, now } from '@/services/local/testkit';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';
import { App } from '@/app/App';
import type { ItemRecord } from '@/domain/records';
import { BagTab } from '@/ui/base';
import { byId, byName, hooks, render, resetHooks, type Node } from './uiDrawerKit';

vi.mock('preact/hooks', async () => (await import('./uiDrawerKit')).preactHooks);
vi.mock('@/ui/hooks', async () => (await import('./uiDrawerKit')).uiHooks);
vi.mock('@/ui/icons', async (orig) => ({ ...(await orig<object>()), Icon: () => null }));

let service: LocalGameService;
let charId = '';
let items: Map<string, ItemRecord>;
let app: never;
beforeAll(async () => {
  service = new LocalGameService(new MemoryStorage(), content, { allowDev: true, now });
  await service.init();
  charId = (await service.createCharacter({ name: 'Bé', classId: 'guardian', gender: 'female' }, { starterKit: true })).id;
  const view = service.view(charId)!;
  const worn = view.items.get(view.character.equipment.weapon!)!;
  items = new Map([worn, { ...worn, id: 'a', isNew: false }].map((i) => [i.id, i]));
  app = { content, hintReturn: false, store: { get: () => ({ rev: 0, charId }) }, service: { view: () => ({ ...view, items }) }, cmd: vi.fn(async () => undefined) } as never;
});

const bag = () => render(hooks.wide ? 'BagTabClassic' : 'BagLand', BagTab({ app, inMaze: false }) as Node);
const col = (tree: Node) => render('DetailCol', byName(tree, 'DetailCol')[0]!) as Node | null;
/** Món đang hiện trong ngăn / cột chi tiết (không có = `undefined`). */
const detail = () => byName(bag(), 'DetailCol').flatMap((c) => byName(c, 'ItemDetail'))[0]?.props!.item as ItemRecord | undefined;
const setState = (state: ItemRecord['state']) => items.set('a', { ...items.get('a')!, state });
const pick = () => {
  const t = bag();
  const hit = hooks.wide ? byName(t, 'ItemLine').find((l) => (l.props!.item as ItemRecord).id === 'a')! : byId(t, 'bag-item').find((b) => b.props!['data-item'] === 'a')!;
  (hit.props![hooks.wide ? 'onPick' : 'onClick'] as () => void)();
};

describe.each([
  ['điện thoại ngang', false],
  ['màn rộng', true],
])('K-384 · bán từ ngăn (%s)', (_, wide) => {
  it('món đã bán không còn trong ngăn, ngăn đóng', () => {
    resetHooks();
    hooks.wide = wide;
    hooks.land = !wide;
    setState('OWNED');
    pick();
    expect(detail()).toMatchObject({ id: 'a' });
    setState('SOLD');
    expect(detail()).toBeUndefined();
    if (!wide) expect(col(bag())).toBeNull();
    setState('OWNED');
  });
});

describe('K-384 · món đã bán không dùng lại được (không phải S1)', () => {
  it('bán lần hai, mặc, khoá đều bị từ chối; vàng chỉ cộng một lần', async () => {
    const target = service.view(charId)!.character.equipment.weapon!;
    await service.dispatch({ type: 'item.unequip', charId, requestId: 's0', slot: 'weapon' } as never);
    const gold = () => service.view(charId)!.character.gold;
    const before = gold();
    const first = await service.dispatch({ type: 'item.sell', charId, requestId: 's1', itemIds: [target], confirm: true });
    expect(first.ok ? 'ok' : first.error.code).toBe('ok');
    const after = gold();
    expect(after).toBeGreaterThan(before);
    for (const [k, c] of [
      ['s2', { type: 'item.sell', itemIds: [target], confirm: true }],
      ['s3', { type: 'item.equip', itemId: target }],
      ['s4', { type: 'item.setFlags', itemIds: [target], locked: true }],
    ] as const) {
      const r = await service.dispatch({ ...c, charId, requestId: k } as never);
      expect(r.ok ? 'ok' : r.error.code).toBe('NOT_OWNED');
    }
    expect(gold()).toBe(after);
  });
});

describe('K-384 · "Bé học chơi" không tính món đã bán', () => {
  it('balo chỉ còn món đã bán thì không dạy bước mặc đồ', () => {
    const has = (state: ItemRecord['state']) => {
      const view = { character: { level: 1, equipment: {} }, items: new Map([['x', { id: 'x', level: 1, slot: 'weapon', state }]]) };
      const self = { store: { get: () => ({ charId }) }, service: { view: () => view } };
      return (App.prototype as unknown as { hasEquipToWear(this: unknown): boolean }).hasEquipToWear.call(self);
    };
    expect(has('OWNED')).toBe(true);
    expect(has('SOLD')).toBe(false);
  });
});
