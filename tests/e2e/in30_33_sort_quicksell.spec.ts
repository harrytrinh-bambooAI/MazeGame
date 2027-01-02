import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// IN-30: MỘT nút sắp xếp → bảng chọn kiểu + chiều. IN-33: 💰 Bán nhanh chọn theo màu, bỏ chọn món muốn giữ, xác nhận.
// IN-35: thanh công cụ đúng 3 nút + dấu so Chiến lực (DR-11: chỉ còn ▲, yếu hơn thì ô tối nhẹ).
test.setTimeout(120_000);
test.use({ actionTimeout: 15_000, hasTouch: true, isMobile: true });
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const SHOT = 'Docs/qa/in30-33';

for (const vp of [{ width: 667, height: 375 }, { width: 932, height: 430 }]) {
  test(`Sắp xếp một nút + Bán nhanh · ${vp.width}x${vp.height}`, async ({ page }) => {
    await page.setViewportSize(vp);
    await newGameByKeyboard(page, 'Bo');
    const rar = ['common', 'common', 'common', 'uncommon', 'uncommon', 'rare', 'legendary'];
    const tpl = await app<string[]>(page, "return [...app.content.itemTemplates.values()].filter((t) => !t.craftOnly && t.minLevel <= 3).slice(0, 7).map((t) => t.id);");
    await app(page, `await app.cmd('dev.grant', { gold: 100, exp: 20000, items: ${JSON.stringify(tpl.map((t, i) => ({ templateId: t, level: i + 2, rarity: rar[i] })))} }); app.bump(); await app.openBase(app.store.get().charId, 'bag');`);
    await expect(page.getByTestId('bag-list')).toBeVisible();
    await expect(page.getByTestId('bag-sort')).toHaveCount(1);
    const noScroll = async () => expect(await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1)).toBe(true);
    const big = async (id: string) => { const b = (await page.getByTestId(id).boundingBox())!; expect(b.width).toBeGreaterThanOrEqual(43.5); expect(b.height).toBeGreaterThanOrEqual(43.5); };
    const lvs = async () => (await page.getByTestId('bag-item-lv').allTextContents()).map(Number);

    // IN-35: Sắp xếp + 💡 Gợi ý + Bán nhanh + Mặc tốt nhất = 4 nút (chip 💡 KEEP-SUGGEST-FILTER thêm từ 0.8) + dấu so Chiến lực
    await expect(page.locator('.bag-tools button')).toHaveCount(4);
    await expect(page.getByTestId('equip-best')).toHaveCount(1);
    await expect(page.getByTestId('bag-item-power').first()).toBeVisible();
    const marks = () => page.getByTestId('bag-item-power').evaluateAll((els) => els.map((e) => e.getAttribute('data-delta')));
    const deltas = new Set(await marks());
    await app(page, `await app.equipBest(); await app.cmd('dev.grant', { items: [${[0, 1, 2].map((i) => `{ templateId: '${tpl[i]}', level: 1, rarity: 'common' }`).join(',')}] }); app.bump();`);
    for (const d of await marks()) deltas.add(d);
    expect([...deltas]).toEqual(['up']); // AC-103G-61-2: không còn ↓ và «=»
    const weak = page.locator('[data-testid=bag-item].weak');
    await expect(weak.first()).toBeVisible();
    expect(await weak.first().evaluate((e) => Number(getComputedStyle(e).opacity))).toBeGreaterThan(0.25);
    await page.screenshot({ path: `${SHOT}/power-${vp.width}.png` });

    // Sắp xếp
    await noScroll();
    await big('bag-sort');
    await page.getByTestId('bag-sort').tap();
    await expect(page.getByTestId('sort-panel')).toBeVisible();
    await noScroll();
    for (const id of ['sort-newest', 'sort-slot', 'sort-rarity', 'sort-level', 'sort-name', 'sort-dir-asc', 'sort-dir-desc']) await big(id);
    await page.screenshot({ path: `${SHOT}/sort-${vp.width}.png` });
    await page.getByTestId('sort-level').tap();
    await page.getByTestId('sort-dir-asc').tap();
    await page.getByTestId('sort-close').tap();
    const asc = await lvs();
    expect(asc.length).toBeGreaterThan(2);
    expect(asc).toEqual([...asc].sort((a, b) => a - b));
    await page.getByTestId('bag-sort').tap();
    await page.getByTestId('sort-dir-desc').tap();
    await page.getByTestId('sort-close').tap();
    expect(await lvs()).toEqual([...asc].reverse());
    await page.getByTestId('bag-sort').tap();
    await page.getByTestId('sort-slot').tap();
    await page.getByTestId('sort-close').tap();
    expect((await lvs()).length).toBe(asc.length);

    // Bán nhanh
    await big('bag-quicksell');
    const goldNow = () => app<number>(page, 'return app.service.view(app.store.get().charId).character.gold;');
    const owned = () => app<number>(page, 'return [...app.service.view(app.store.get().charId).items.values()].filter((i) => i.state === "OWNED").length;');
    const g0 = await goldNow();
    const o0 = await owned();
    await page.getByTestId('bag-quicksell').tap();
    await expect(page.getByTestId('quicksell-panel')).toBeVisible();
    // K-251228-247: bấm loại (nút) thay ô tích; món = ô qs-item, chạm để bỏ chọn
    await expect(page.getByTestId('qs-item')).toHaveCount(0);
    await page.getByTestId('qs-cat-common').tap();
    const rows = page.getByTestId('qs-item');
    const n = await rows.count();
    expect(n).toBeGreaterThan(1);
    if (await page.getByTestId('qs-cat-uncommon').isEnabled()) await page.getByTestId('qs-cat-uncommon').tap(); // nút tắt khi không còn món Tốt bán được
    const n2 = await rows.count();
    expect(n2).toBeGreaterThanOrEqual(n); // xanh có thể đã được mặc (luật bảo vệ)
    await noScroll();
    await big('autosell-confirm');
    await page.screenshot({ path: `${SHOT}/quicksell-${vp.width}.png` });
    await rows.first().tap(); // giữ lại món đầu
    await expect(page.getByTestId('quicksell-count')).toHaveText(String(n2 - 1));
    const gold = Number((await page.getByTestId('quicksell-gold').textContent())!.replace(/\D/g, ''));
    await page.getByTestId('autosell-confirm').tap();
    await expect(page.getByTestId('quicksell-panel')).toHaveCount(0);
    await expect.poll(goldNow).toBe(g0 + gold);
    expect(await owned()).toBe(o0 - (n2 - 1));
    await page.getByTestId('bag-quicksell').tap();
    await page.getByTestId('qs-cat-common').tap();
    if (await page.getByTestId('qs-cat-uncommon').isEnabled()) await page.getByTestId('qs-cat-uncommon').tap(); // nút tắt khi không còn món Tốt bán được
    await expect(page.getByTestId('qs-item')).toHaveCount(1);
    await noScroll();
  });
}
