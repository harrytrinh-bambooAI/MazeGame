import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// B-K-251228-279: Bán nhanh giữ viền độ hiếm của món được chọn (không đè viền xanh lam), có dấu ✔.
test.setTimeout(150_000);
test.use({ actionTimeout: 15_000, hasTouch: true });
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const SIZES = [{ width: 667, height: 375 }, { width: 932, height: 430 }, { width: 1440, height: 900 }, { width: 1920, height: 1080 }];
const TAG = process.env['B279_TAG'] ?? 'after';

for (const vp of SIZES) {
  test(`Bán nhanh giữ màu độ hiếm · ${vp.width}x${vp.height}`, async ({ page }) => {
    await page.setViewportSize(vp);
    await newGameByKeyboard(page, 'Bo');
    const rar = ['rare', 'rare', 'rare', 'legendary', 'legendary', 'mythic', 'rare', 'legendary'];
    const tpl = await app<string[]>(page, 'return [...app.content.itemTemplates.values()].filter((t) => !t.craftOnly && t.slot !== "pet" && t.minLevel <= 3).slice(0, 8).map((t) => t.id);');
    const batch = JSON.stringify(tpl.map((t, i) => ({ templateId: t, level: 2, rarity: rar[i] })));
    await app(page, `await app.cmd('dev.grant', { gold: 100, exp: 20000, items: ${batch} }); app.bump(); await app.equipBest(); await app.cmd('dev.grant', { items: ${batch} }); app.bump();`);
    await app(page, 'app.openBag();');
    await expect(page.getByTestId('bag-list')).toBeVisible();
    await page.screenshot({ path: `Docs/qa/b279/${TAG}-bag-${vp.width}.png` });
    await page.getByTestId('bag-quicksell').tap();
    for (const [cat, name] of [['rare', 'tim'], ['legendary', 'huyenthoai']] as const) {
      await page.getByTestId(`qs-cat-${cat}`).tap();
      await expect(page.getByTestId('qs-item').first()).toBeVisible();
      await page.screenshot({ path: `Docs/qa/b279/${TAG}-qs-${name}-${vp.width}.png` });
      await page.getByTestId(`qs-cat-${cat}`).tap();
    }
    // chọn cả hai loại: màu viền mỗi món = màu độ hiếm (khác nhau), không phải xanh lam chung
    await page.getByTestId('qs-cat-rare').tap();
    await page.getByTestId('qs-cat-legendary').tap();
    const cols = await page.getByTestId('qs-item').evaluateAll((els) => els.map((e) => ({ b: getComputedStyle(e).borderTopColor, rc: getComputedStyle(e).getPropertyValue('--rc').trim(), o: getComputedStyle(e).outlineStyle })));
    expect(cols.length).toBeGreaterThan(0);
    expect(new Set(cols.map((c) => c.b)).size).toBeGreaterThan(1);
    for (const c of cols) expect(c.o).toBe('none');
  });
}
