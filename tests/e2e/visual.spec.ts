import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// Ảnh chụp để duyệt bằng mắt (ngày / đêm / mê cung sinh). Không so pixel tự động ở bước này.
test('VIS · ngày và đêm trong mê cung sinh', async ({ page }) => {
  await newGameByKeyboard(page, 'Vis');
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    await app.play(app.store.get().charId!, 'gen:forest:vis-1');
  });
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:vis-1');
  await page.evaluate(() => window.__mca!.god(true));
  await page.keyboard.down('KeyD');
  await page.waitForTimeout(900);
  await page.keyboard.up('KeyD');
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'test-results/vis-day.png' });
  await page.evaluate(() => {
    const w = window.__mca!.maze()!.world;
    w.time = 5 * 60_000 + 120_000;
  });
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'test-results/vis-night.png' });
  expect(await page.evaluate(() => window.__mca!.maze()!.world.clock.phase)).toBe('night');
});
