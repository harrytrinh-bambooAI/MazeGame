import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251228-247 (0.7.14): 💰 Bán nhanh chọn theo loại (Thường/Tốt/Tím/Huyền thoại), bỏ chọn từng món, bán đúng danh sách chọn.
test.setTimeout(150_000);
test.use({ actionTimeout: 15_000, hasTouch: true });
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const SIZES = [{ width: 667, height: 375 }, { width: 932, height: 430 }, { width: 1180, height: 820 }];
const CATS = { common: ['common'], uncommon: ['uncommon'], rare: ['rare'], legendary: ['legendary', 'mythic'] } as Record<string, string[]>;

for (const vp of SIZES) {
  test(`Bán nhanh chọn theo loại · ${vp.width}x${vp.height}`, async ({ page }) => {
    await page.setViewportSize(vp);
    await newGameByKeyboard(page, 'Bo');
    const rar = ['common', 'common', 'common', 'uncommon', 'uncommon', 'uncommon', 'rare', 'rare', 'legendary', 'legendary', 'mythic', 'common', 'rare'];
    const tpl = await app<string[]>(page, 'return [...app.content.itemTemplates.values()].filter((t) => !t.craftOnly && t.slot !== "pet" && t.minLevel <= 3).slice(0, 13).map((t) => t.id);');
    const batch = JSON.stringify(tpl.map((t, i) => ({ templateId: t, level: 2, rarity: rar[i] })));
    await app(page, `await app.cmd('dev.grant', { gold: 100, exp: 20000, items: ${batch} }); app.bump(); await app.equipBest(); await app.cmd('dev.grant', { items: ${batch} }); app.bump();`);
    // khoá 1 món Thường, ưa thích 1 món Tốt
    const flagged = await app<{ locked: string; fav: string }>(page, `const v = app.service.view(app.store.get().charId); const w = new Set(Object.values(v.character.equipment)); const own = [...v.items.values()].filter((i) => i.state === 'OWNED' && !w.has(i.id)); const l = own.find((i) => i.rarity === 'common'); const f = own.find((i) => i.rarity === 'uncommon'); await app.cmd('item.setFlags', { itemIds: [l.id], locked: true }); await app.cmd('item.setFlags', { itemIds: [f.id], favorite: true }); return { locked: l.id, fav: f.id };`);
    await app(page, 'app.openBag();');
    await expect(page.getByTestId('bag-list')).toBeVisible();

    const view = () => app<{ id: string; rarity: string; gold: number }[]>(page, `const c = app.content; const v = app.service.view(app.store.get().charId); const w = new Set(Object.values(v.character.equipment)); return [...v.items.values()].filter((i) => i.state === 'OWNED').map((i) => ({ id: i.id, rarity: i.rarity, worn: w.has(i.id), locked: i.locked, favorite: i.favorite, gold: 0 })).filter((i) => !i.worn && !i.locked && !i.favorite);`);
    const goldNow = () => app<number>(page, 'return app.service.view(app.store.get().charId).character.gold;');
    const ownedIds = () => app<string[]>(page, 'return [...app.service.view(app.store.get().charId).items.values()].filter((i) => i.state === "OWNED").map((i) => i.id);');
    const noScroll = async () => expect(await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1)).toBe(true);
    const big = async (id: string) => { const b = (await page.getByTestId(id).first().boundingBox())!; expect(b.width).toBeGreaterThanOrEqual(43.5); expect(b.height).toBeGreaterThanOrEqual(43.5); };
    const expectCount = (items: { rarity: string }[], cat: string) => items.filter((i) => CATS[cat].includes(i.rarity)).length;

    const sellable = await view();
    const g0 = await goldNow();
    const o0 = await ownedIds();
    await page.getByTestId('bag-quicksell').tap();
    await expect(page.getByTestId('quicksell-panel')).toBeVisible();
    // mở bảng: chưa chọn loại nào; số món mỗi loại khớp Balo (không tính đồ mặc/khoá/ưa thích)
    await expect(page.getByTestId('quicksell-count')).toHaveText('0');
    await expect(page.getByTestId('qs-item')).toHaveCount(0);
    await expect(page.getByTestId('autosell-confirm')).toBeDisabled();
    for (const cat of Object.keys(CATS)) {
      await expect(page.getByTestId(`qs-cat-n-${cat}`)).toHaveText(String(expectCount(sellable, cat)));
      await expect(page.getByTestId(`qs-cat-${cat}`)).toHaveAttribute('aria-pressed', 'false');
      await big(`qs-cat-${cat}`);
    }
    await noScroll();

    // chọn Tốt + Tím → đúng món
    await page.getByTestId('qs-cat-uncommon').tap();
    await page.getByTestId('qs-cat-rare').tap();
    const want = sellable.filter((i) => ['uncommon', 'rare'].includes(i.rarity));
    await expect(page.getByTestId('qs-item')).toHaveCount(want.length);
    await expect(page.getByTestId('quicksell-count')).toHaveText(String(want.length));
    expect(want.length).toBeGreaterThan(3);
    // đồ ưa thích / khoá / mặc không có trong danh sách
    expect(sellable.map((i) => i.id)).not.toContain(flagged.fav);
    expect(sellable.map((i) => i.id)).not.toContain(flagged.locked);
    await noScroll();
    await big('autosell-confirm');
    await big('qs-item');

    // bỏ chọn 2 món: đếm giảm 2; chạm lại thì chọn lại; bỏ chọn lần nữa
    const tiles = page.getByTestId('qs-item');
    await tiles.nth(0).tap();
    await tiles.nth(1).tap();
    await expect(page.getByTestId('quicksell-count')).toHaveText(String(want.length - 2));
    await tiles.nth(1).tap();
    await expect(page.getByTestId('quicksell-count')).toHaveText(String(want.length - 1));
    await tiles.nth(1).tap();
    await expect(page.getByTestId('quicksell-count')).toHaveText(String(want.length - 2));
    const kept = await tiles.evaluateAll((els) => els.filter((e) => e.getAttribute('aria-pressed') === 'false').map((e) => e.getAttribute('aria-label')));
    expect(kept).toHaveLength(2);
    const gold = Number((await page.getByTestId('quicksell-gold').textContent())!.replace(/\D/g, ''));
    expect(gold).toBeGreaterThan(0);
    await noScroll();
    await page.screenshot({ path: `Docs/qa/k247/${vp.width}-chon.png` });

    await page.getByTestId('autosell-confirm').tap();
    await expect(page.getByTestId('quicksell-panel')).toHaveCount(0);
    await expect.poll(goldNow).toBe(g0 + gold);
    const o1 = await ownedIds();
    expect(o1.length).toBe(o0.length - (want.length - 2));
    expect(o1).toContain(flagged.fav);
    expect(o1).toContain(flagged.locked);
    // 2 món bỏ chọn còn trong Balo; món Thường / Huyền thoại không bị đụng
    const left = await view();
    expect(left.filter((i) => ['uncommon', 'rare'].includes(i.rarity))).toHaveLength(2);
    expect(left.length).toBe(sellable.length - (want.length - 2));

    // bật/tắt nhiều loại: Huyền thoại (gồm Thần thoại) bật rồi tắt → về 0
    await page.getByTestId('bag-quicksell').tap();
    await page.getByTestId('qs-cat-legendary').tap();
    await expect(page.getByTestId('qs-item')).toHaveCount(expectCount(left, 'legendary'));
    await page.getByTestId('qs-cat-legendary').tap();
    await expect(page.getByTestId('qs-item')).toHaveCount(0);
    await page.getByTestId('quicksell-close').tap();
    await expect(page.getByTestId('quicksell-panel')).toHaveCount(0);
  });
}
