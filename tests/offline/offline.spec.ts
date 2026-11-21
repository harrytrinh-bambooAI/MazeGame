import { expect, test } from '@playwright/test';

// E17 · PWA: lần đầu có mạng → SW lưu phần lõi + atlas → tắt mạng, tải lại → vẫn tạo nhân vật và vào mê cung.
test('OFFLINE · tải một lần, tắt mạng vẫn chơi được', async ({ page, context }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const external: string[] = [];
  page.on('request', (r) => {
    if (/^https?:/.test(r.url()) && !r.url().startsWith('http://localhost:5198')) external.push(r.url());
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Bạn là ai trong Đội Thám Hiểm?' })).toBeVisible({ timeout: 30_000 });
  // Chờ thông báo "đã tải xong" (SW tải hết atlas).
  await expect(page.getByText('chơi được cả khi không có mạng')).toBeVisible({ timeout: 120_000 });
  expect(await page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  expect(external).toEqual([]); // không còn tải font từ Google
  const fontsOk = await page.evaluate(() => document.fonts.check("800 16px 'Baloo 2'", 'Mê') && document.fonts.check("400 16px 'Be Vietnam Pro'", 'Mê'));
  expect(fontsOk).toBe(true);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Bạn là ai trong Đội Thám Hiểm?' })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('register-name')).toBeFocused();
  await page.keyboard.type('Offline');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.querySelector('canvas') && !document.querySelector('[data-testid="register-name"]'), null, { timeout: 30_000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: 'test-results/offline-play.png' });
  expect(errors).toEqual([]);
});
