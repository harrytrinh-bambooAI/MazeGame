import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// Nút DEBUG chỉ có ở bản dev (vite dev server của Playwright). Bản PROD kiểm bằng `npm run release:check`.
test('DEBUG · chip thu gọn; "Qua màn" thắng như thật; "Quest tiếp theo" xong MQ chính', async ({ page }) => {
  await newGameByKeyboard(page, 'Dbg');
  const chip = page.getByTestId('debug-chip');
  await expect(chip).toBeVisible();
  await expect(page.getByTestId('debug-win')).toHaveCount(0); // thu gọn mặc định
  await page.getByTestId('debug-toggle').click();

  const before = await page.evaluate(() => {
    const a = window.__mca!.app;
    return { flags: Object.keys(a.character!.flags).filter((f) => f.startsWith('story:')).length, exp: a.character!.exp };
  });
  await page.getByTestId('debug-next-quest').click();
  await expect
    .poll(() => page.evaluate(() => Object.keys(window.__mca!.app.character!.flags).filter((f) => f.startsWith('story:')).length))
    .toBeGreaterThan(before.flags);

  await page.getByTestId('debug-win').click();
  await expect.poll(() => page.evaluate(() => window.__mca!.app.store.get().screen)).toBe('victory');
  // Save không hỏng: nhân vật vẫn đọc được và về làng/tiếp tục được.
  expect(await page.evaluate(() => window.__mca!.app.character!.level)).toBeGreaterThanOrEqual(1);
  await expect(page.getByTestId('new-maze')).toBeVisible();
});
