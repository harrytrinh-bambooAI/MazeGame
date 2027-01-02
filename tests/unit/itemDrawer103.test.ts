// K-260101-303 · #57 ngăn «Chạm một món» (AC-103G-57-1..7). Không có DOM: giả hook rồi gọi thẳng component; đo bề rộng / trượt thật là việc trình duyệt.
import { readFileSync } from 'node:fs';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { content, now } from '@/services/local/testkit';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';
import { BagTab, CraftTab, ShopTab } from '@/ui/base';
import { WORKSHOP_FLAG } from '@/domain/craft/craft';
import { all, byId, byName, hooks, render, resetHooks, text, type Node } from './uiDrawerKit';

vi.mock('preact/hooks', async () => (await import('./uiDrawerKit')).preactHooks);
vi.mock('@/ui/hooks', async () => (await import('./uiDrawerKit')).uiHooks);
vi.mock('@/ui/icons', async (orig) => ({ ...(await orig<object>()), Icon: () => null }));

let app: never;
beforeAll(async () => {
  const service = new LocalGameService(new MemoryStorage(), content, { allowDev: true, now });
  await service.init();
  const c = await service.createCharacter({ name: 'Bé', classId: 'guardian', gender: 'female' }, { starterKit: true });
  await service.dispatch({ type: 'shop.open', charId: c.id, requestId: 'ng-1' });
  const view = service.view(c.id)!;
  const worn = view.items.get(view.character.equipment.weapon!)!;
  const items = new Map([worn, { ...worn, id: 'a', isNew: false }, { ...worn, id: 'b', isNew: false }].map((i) => [i.id, i]));
  app = { content, hintReturn: false, store: { get: () => ({ rev: 0, charId: c.id }) }, service: { view: () => ({ ...view, items }) }, cmd: vi.fn(async () => undefined) } as never;
});
afterEach(() => vi.unstubAllGlobals());

const click = (n: Node) => (n.props!.onClick as () => void)();
const bag = () => render('BagLand', BagTab({ app, inMaze: false }) as Node);
const shop = () => {
  if (!hooks.state.has('ShopTab')) hooks.state.set('ShopTab', [true]); // đã mở lượt ghé
  return render('ShopTab', { type: ShopTab, props: { app } } as Node);
};
/** Những gì DetailCol vẽ ra (null = không có cột, không có ngăn). */
const col = (tree: Node) => render('DetailCol', byName(tree, 'DetailCol')[0]!) as Node | null;
const tile = (id: string) => byId(bag(), 'bag-item').find((b) => b.props!['data-item'] === id)!;

describe('AC-103G-57-1, 57-6 · chưa chọn món', () => {
  it('điện thoại: không có cột trống ở Balo và Cửa hàng; danh sách Cửa hàng dùng cả bề ngang', () => {
    resetHooks();
    expect(col(bag())).toBeNull();
    const t = shop();
    expect(col(t)).toBeNull();
    expect(String(t.props!.class)).toContain('drawer-body');
    expect(text(t)).not.toContain('Chạm một món');
  });
  it('màn máy tính giữ cột như cũ, không có nút đóng ngăn', () => {
    resetHooks();
    hooks.wide = true;
    const t = shop();
    const c = col(t)!;
    expect(String(t.props!.class)).not.toContain('drawer');
    expect(String(c.props!.class)).not.toContain('drawer');
    expect(text(c)).toContain('Chạm một món');
    expect(byId(c, 'detail-back')).toHaveLength(0);
  });
});

describe('AC-103G-57-2, 57-4 · mở và đổi món', () => {
  it('chạm món: ngăn có nút đóng + nội dung; lưới đứng yên và không bị khoá cả khối; chạm món khác chỉ đổi nội dung', () => {
    resetHooks();
    click(tile('a'));
    const t = bag();
    const c = col(t)!;
    expect([c.props!['data-testid'], c.props!.role, c.props!['aria-label']]).toEqual(['detail-pane', 'region', 'Chi tiết món']);
    expect(String(c.props!.class)).toContain('drawer');
    expect(byId(c, 'detail-back')[0]!.props!['aria-label']).toBe('Đóng chi tiết');
    expect(byName(c, 'ItemDetail')[0]!.props!.item).toMatchObject({ id: 'a' });
    expect(byId(t, 'bag-item')).toHaveLength(2);
    expect(byId(t, 'bag-groups')).toHaveLength(1);
    expect(all(t, (x) => x.props?.inert === true)).toHaveLength(0);
    click(tile('b'));
    const c2 = col(bag())!;
    expect(c2.props!.key ?? null).toBe(c.props!.key ?? null);
    expect(byName(c2, 'ItemDetail')[0]!.props!.item).toMatchObject({ id: 'b' });
  });
  it('Cửa hàng: ngăn có nút Mua và Ghim', () => {
    resetHooks();
    click(render('ItemLine', byName(shop(), 'ItemLine')[0]!));
    const c = col(shop())!;
    expect(byId(c, 'detail-back')).toHaveLength(1);
    expect(byId(c, 'buy')).toHaveLength(1);
    expect(text(c)).toContain('Ghim để tích góp');
  });
});

describe('AC-103G-57-1, 57-2 · Chế tạo cùng khung', () => {
  it('chưa chọn: không có cột; chạm công thức: ngăn giữ nút «Chế tạo» và có nút đóng', () => {
    const a = app as unknown as { service: { view: () => { character: { flags: Record<string, unknown> } } } };
    a.service.view().character.flags[WORKSHOP_FLAG] = true;
    resetHooks();
    const craft = () => render('CraftTab', { type: CraftTab, props: { app } } as Node);
    expect(col(craft())).toBeNull();
    expect(String(craft().props!.class)).toContain('drawer-body');
    click(all(byId(craft(), 'recipes')[0]!, (x) => x.type === 'button')[0]!);
    const c = col(craft())!;
    expect(byId(c, 'craft')).toHaveLength(1);
    expect(byId(c, 'detail-back')).toHaveLength(1);
  });
});

describe('AC-103G-57-3 · đóng ngăn', () => {
  const opened = () => {
    resetHooks();
    click(tile('a'));
    return col(bag())!;
  };
  const closedButSelected = () => {
    expect(col(bag())).toBeNull();
    expect(String(tile('a').props!.class)).toContain('selected');
    expect(all(bag(), (x) => x.props?.inert === true)).toHaveLength(0);
  };
  it('bấm ✖: đóng ngăn, món đang chọn vẫn còn viền', () => {
    click(byId(opened(), 'detail-back')[0]!);
    closedButSelected();
    click(tile('a'));
    expect(col(bag())).not.toBeNull();
  });
  it('đóng xong focus về đúng món đang chọn, kể cả khi đang lọc theo ô (ô trên hình nhân vật cũng sáng)', () => {
    vi.useFakeTimers();
    const focused: string[] = [];
    const has = ['.bag-item.selected', '.doll-slot.chosen'];
    // Như DOM: selector gộp bằng dấu phẩy trả phần tử đứng trước trong trang (ô trên hình đứng trước lưới).
    const querySelector = (sel: string) => {
      const hit = [...has].reverse().find((x) => sel.split(', ').includes(x));
      return hit ? { focus: () => focused.push(hit) } : null;
    };
    const ref = { closest: () => ({ querySelector }) };
    resetHooks();
    click(tile('a'));
    const node = byName(bag(), 'DetailCol')[0]!;
    hooks.ref = ref;
    const c = render('DetailCol', node) as Node;
    click(byId(c, 'detail-back')[0]!);
    vi.runAllTimers();
    vi.useRealTimers();
    expect(focused).toEqual(['.bag-item.selected']);
  });
  it('Esc (nút quay lại tay cầm phát cùng phím này): chỉ đóng ngăn, chặn lại để không đóng cả Balo', () => {
    const keys: ((e: unknown) => void)[] = [];
    vi.stubGlobal('window', { addEventListener: (_: string, f: (e: unknown) => void) => keys.push(f), removeEventListener: () => {} });
    vi.stubGlobal('document', { body: {}, activeElement: { closest: () => null } });
    resetHooks();
    click(tile('a'));
    const node = byName(bag(), 'DetailCol')[0]!;
    hooks.effects = [];
    render('DetailCol', node);
    for (const f of hooks.effects) f();
    expect(keys).toHaveLength(1);
    const e = { key: 'Escape', preventDefault: vi.fn(), stopImmediatePropagation: vi.fn() };
    keys[0]!(e);
    expect(e.stopImmediatePropagation).toHaveBeenCalled();
    closedButSelected();
  });
});

describe('AC-103G-57-5 · Sách, Trấn Phái không có ngăn chung', () => {
  const chip = (label: string) => all(bag(), (x) => x.type === 'button' && String(x.props?.['aria-label']).includes(label))[0]!;
  const noDrawer = () => {
    const t = bag();
    expect(col(t)).toBeNull();
    expect(byId(t, 'detail-pane')).toHaveLength(0);
    return t;
  };
  it('mở ngăn «Bộ» rồi đổi sang Sách: ngăn đóng, không còn treo trên màn Sách', () => {
    // Nút «⭐ Bộ» chỉ mở ngăn khi đang mặc ít nhất một món bộ.
    const view = (app as unknown as { service: { view: () => { items: Map<string, { setId?: string | null }>; character: { equipment: { weapon: string } } } } }).service.view();
    const worn = view.items.get(view.character.equipment.weapon)!;
    const before = worn.setId;
    worn.setId = [...content.sets.values()].find((x) => x.slots.includes('weapon'))!.id;
    try {
      resetHooks();
      (byName(bag(), 'PaperDoll')[0]!.props!.onSetToggle as () => void)();
      expect(byId(col(bag()), 'set-detail')).toHaveLength(1);
      click(chip('Sách'));
      noDrawer();
    } finally {
      worn.setId = before;
    }
  });
  it('tab Trấn Phái trong Sách: không cột, không ngăn, không khoá từ ngăn trước', () => {
    resetHooks();
    click(tile('a'));
    click(chip('Sách'));
    const books = render('SkillBooksPanel', byName(noDrawer(), 'SkillBooksPanel')[0]!);
    const subTabs = () => render('BookWithTalent', byName(books, 'BookWithTalent')[0]!);
    click(byId(subTabs(), 'book-sub-talent')[0]!);
    const t = subTabs();
    expect(byId(t, 'book-sub-talent')[0]?.props!['aria-selected'] ?? byName(t, 'RingBook')[0]?.props!.subTabs).toBeTruthy();
    expect(byName(t, 'DetailCol')).toHaveLength(0);
    expect(byId(t, 'detail-pane')).toHaveLength(0);
    expect(all(t, (x) => x.props?.inert === true)).toHaveLength(0);
    noDrawer();
  });
});

describe('AC-103G-57-7 · trượt và giảm chuyển động', () => {
  it('ngăn trượt 0,18 s; giảm chuyển động thì không trượt (khối @media mà công tắc trong game cũng ép được)', () => {
    const css = readFileSync('src/ui/itemDetail.css', 'utf8');
    expect(css).toMatch(/\.drawer\b[^{]*\{[^}]*animation: sheet-in 0\.18s/);
    expect(css).toMatch(/prefers-reduced-motion: reduce\)\s*\{[^}]*\.drawer[^{]*\{ animation: none/);
  });
});
