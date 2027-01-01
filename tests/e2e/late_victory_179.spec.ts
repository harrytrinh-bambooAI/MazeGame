// K-260101-179: tới lối ra rồi bé bấm Dừng → «Về làng» khi máy còn đang lưu thì ở Làng không được hiện bảng «Hoàn thành Làng Đom Đóm».
import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

test.use({ viewport: { width: 667, height: 375 } });

test('rời ván lúc còn đang lưu kết quả: Làng không hiện bảng Hoàn thành', async ({ page }) => {
  test.setTimeout(400_000);
  await newGameByKeyboard(page, 'Bo');
  await page.waitForFunction('window.__mca.maze()?.world.tick > 5', undefined, { timeout: 120_000 });
  // Giữ bước ghi cuối của completeLevel như một máy ghi chậm.
  await page.evaluate(`(() => {
    const app = window.__mca.app, real = app.service.backupNow.bind(app.service);
    window.__gate = new Promise((ok) => (window.__release = ok));
    app.service.backupNow = async () => { window.__saving = true; await window.__gate; return real(); };
    window.__mca.maze().cheat('win');
  })()`);
  await page.waitForFunction('window.__saving', undefined, { timeout: 60_000 });
  await page.keyboard.press('Escape');
  await page.getByTestId('pause-home').click();
  await page.waitForFunction('window.__mca.maze()?.world.level.id === "village"', undefined, { timeout: 60_000 });
  await page.evaluate('window.__release()');
  await page.waitForTimeout(2000);
  await expect(page.getByTestId('victory')).toHaveCount(0);
  expect(await page.evaluate('window.__mca.app.store.get().screen')).toBe('playing');
});
