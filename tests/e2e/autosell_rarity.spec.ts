import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// IN-13/IN-33: cài đặt tự bán (bật + trắng/xanh/tím) nằm ở ⚙️ Cài đặt; Balo không còn tab Tự bán. IN-12: công tắc Tự mặc đồ chỉ ở Cài đặt.
test.setTimeout(120_000);
test.use({ actionTimeout: 15_000, hasTouch: true, isMobile: true, viewport: { width: 667, height: 375 } });
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;

test('Tự bán: cài đặt ở Cài đặt (3 độ hiếm), Balo không còn tab Tự bán', async ({ page }) => {
  await newGameByKeyboard(page, 'Bo');
  await app(page, "await app.openBase(app.store.get().charId, 'bag');");
  await expect(page.getByRole('button', { name: 'Tự bán' })).toHaveCount(0);
  await app(page, 'app.openSettings();');
  await page.getByTestId('settings-tab-touch').tap();
  await expect(page.getByTestId('autosell-settings').locator('input[type=checkbox]')).toHaveCount(3);
  await page.getByTestId('autosell-enabled').tap();
  await page.getByTestId('autosell-rare').check();
  await expect.poll(() => app<string[]>(page, 'return app.service.view(app.store.get().charId).character.autosell.rarities;')).toContain('rare');
  expect(await app<boolean>(page, 'return app.service.view(app.store.get().charId).character.autosell.enabled;')).toBe(true);
  await expect(page.getByTestId('bag-auto-equip-switch')).toHaveCount(0);
});
