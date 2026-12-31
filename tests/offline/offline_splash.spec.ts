import { expect, test } from '@playwright/test';

// S98-09 · tờ ảnh màn chào KHÔNG lưu sẵn lúc cài (tránh tải cả hai cỡ); app nhờ SW tải đúng cỡ máy dùng → mất mạng vẫn mở được màn chào.
test('OFFLINE · màn chào: chỉ lưu cỡ máy dùng, mất mạng vẫn hiện ảnh và bấm được', async ({ page, context }) => {
  const errors: string[] = [];
  const warns: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.text().includes('Splash:')) warns.push(m.text()); });
  await page.goto('/?splash');
  await page.getByTestId('splash-start').click();
  await expect(page.getByText('chơi được cả khi không có mạng')).toBeVisible({ timeout: 150_000 });
  const sw = await page.evaluate(() => fetch('sw.js').then((r) => r.text()));
  const shell = JSON.parse(/const SHELL = (\[.*?\]);/s.exec(sw)![1]!) as string[];
  expect(shell.filter((f) => f.startsWith('assets/splash/'))).toEqual([]);
  const cached = () => page.evaluate(async () => (await Promise.all((await caches.keys()).map(async (k) => (await (await caches.open(k)).keys()).map((r) => new URL(r.url).pathname)))).flat().filter((p) => p.includes('/assets/splash/')).sort());
  expect(await cached()).toEqual(['/assets/splash/splash_cast-0.webp', '/assets/splash/splash_cast.json']); // dpr 1, 1280×720 → cỡ 1x

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByTestId('splash-start')).toBeVisible();
  await page.waitForTimeout(5000);
  await page.screenshot({ path: 'test-results/offline-splash.png' });
  expect(warns).toEqual([]);
  await page.getByTestId('splash-start').click();
  await expect(page.getByTestId('register-name')).toBeVisible();

  // Chưa kịp lưu ảnh mà đã mất mạng: không trắng màn, nút vẫn bấm được.
  await page.evaluate(async () => {
    for (const k of await caches.keys()) {
      const c = await caches.open(k);
      for (const r of await c.keys()) if (r.url.includes('/assets/splash/')) await c.delete(r);
    }
  });
  await context.setOffline(false);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Mê Cung Ánh Sáng' })).toBeVisible();
  await page.screenshot({ path: 'test-results/offline-splash-noart.png' });
  await page.getByTestId('splash-start').click();
  await expect(page.getByTestId('register-name')).toBeVisible();
  expect(errors).toEqual([]);
});
