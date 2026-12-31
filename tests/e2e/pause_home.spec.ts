// IN-21: Tạm dừng có nút 🏠 về căn cứ (dùng luồng Về làng sẵn có); IN-08: màn Dừng (bản đồ to) hiện tên map.
import { mkdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

mkdirSync('test-results-pausehome', { recursive: true });
for (const { w, h } of [{ w: 667, h: 375 }, { w: 932, h: 430 }]) {
  test(`Pause → 🏠 về làng ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await newGameByKeyboard(page);
    await page.evaluate(`window.__mca.app.pause()`);
    await expect(page.getByTestId('pause-home')).toBeVisible();
    await expect(page.getByTestId('map-title')).toContainText('Rừng'); // US-098 9A: bỏ pause-map, tên map ở cột phải
    await page.screenshot({ path: `test-results-pausehome/pause-${w}x${h}.png` });
    expect(await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1)).toBe(true);
    await page.getByTestId('pause-home').click();
    await expect.poll(() => page.evaluate(`window.__mca.app.store.get().levelId`), { timeout: 20_000 }).toBe('village');
    await expect.poll(() => page.evaluate(`window.__mca.app.store.get().screen`)).toBe('playing');
  });
}
