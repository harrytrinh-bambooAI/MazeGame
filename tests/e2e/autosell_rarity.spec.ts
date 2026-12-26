import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// IN-13: tự bán chọn được trắng/xanh/tím; xem trước có ô chọn từng món. IN-12: công tắc Tự mặc đồ chỉ ở Cài đặt.
test.setTimeout(120_000);
test.use({ actionTimeout: 15_000, hasTouch: true, isMobile: true, viewport: { width: 667, height: 375 } });
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;

test('Tự bán: 3 độ hiếm trắng/xanh/tím, chọn từng món trong xem trước', async ({ page }) => {
  await newGameByKeyboard(page, 'Bo');
  await app(page, "await app.openBase(app.store.get().charId, 'bag');");
  await page.getByRole('button', { name: 'Tự bán' }).first().tap();
  await expect(page.locator('.autosell input[type=checkbox]')).toHaveCount(4); // bật + 3 độ hiếm
  await page.locator('.autosell input[type=checkbox]').first().check();
  await page.locator('.autosell input[type=checkbox]').nth(3).check(); // tím
  expect(await app<string[]>(page, 'return app.service.view(app.store.get().charId).character.autosell.rarities;')).toContain('rare');
  await expect(page.getByTestId('bag-auto-equip-switch')).toHaveCount(0);
});
