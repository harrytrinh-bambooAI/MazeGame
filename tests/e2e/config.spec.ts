import { expect, test } from '@playwright/test';
import { skipTutorials } from './helpers';

// Ghi đè dữ liệu khi chạy (localStorage mca.contentOverrides.v1) → tải lại → nội dung game đổi; bảng cấu hình mở được.
test('CONFIG · ghi đè dữ liệu áp dụng sau khi tải lại; bảng cấu hình mở từ Cài đặt', async ({ page }) => {
  await skipTutorials(page);
  await page.addInitScript(() => {
    localStorage.setItem('mca.contentOverrides.v1', JSON.stringify({ skills: [{ id: 'fireball_1', name: 'Cầu Lửa Thử' }], progression: { expCurve: { a: 10 } } }));
  });
  await page.goto('/');
  await page.waitForFunction(() => window.__mca?.app?.store.get().screen === 'title');
  expect(await page.evaluate(() => window.__mca!.app.content.skills.get('fireball_1')!.name)).toBe('Cầu Lửa Thử');
  expect(await page.evaluate(() => window.__mca!.app.content.progression.expCurve.a)).toBe(10);
  await page.evaluate(() => window.__mca!.app.openSettings());
  await page.getByRole('button', { name: /Cấu hình dữ liệu/ }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'test-results/config-panel.png' });
});
