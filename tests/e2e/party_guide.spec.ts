// Hướng dẫn chơi cùng: nút "Chơi cùng" ở màn chọn bản đồ → sảnh → thẻ hướng dẫn 5 bước (tự hiện lần đầu, mở lại bằng ❓).
import { expect, test } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';

let relay: LanServer;
test.beforeAll(async () => {
  relay = await startLanServer({ port: 0, host: '127.0.0.1' });
});
test.afterAll(async () => {
  await relay.close();
});

test('hướng dẫn chơi cùng: tự hiện lần đầu, 5 bước, không cuộn, mở lại bằng ❓', async ({ browser }) => {
  
  const ctx = await browser.newContext({ viewport: { width: 667, height: 375 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill('Bao');
  await submitCreate(page);
  await waitForMaze(page);
  // Chỉ bỏ cờ "đã xem" của hướng dẫn chơi cùng để thấy nó tự hiện.
  await page.addInitScript(() => localStorage.removeItem('mca.partyGuide.seen')); // chạy sau init của skipTutorials
  await page.goto(`/?res=1&lan=127.0.0.1:${relay.port}`);
  await page.getByTestId('open-lobby').click();
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
  const guide = page.getByTestId('party-guide');
  await expect(guide).toBeVisible();
  const box = await page.getByTestId('party-guide').locator('.pg-card').boundingBox();
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.y + box!.height).toBeLessThanOrEqual(375);
  for (let i = 0; i < 4; i++) await page.getByTestId('party-guide-next').click();
  await expect(page.getByTestId('party-guide-text')).toContainText('Chủ phòng bấm');
  await page.screenshot({ path: 'test-results-lead/party-guide.png' });
  await page.getByTestId('party-guide-next').click();
  await expect(guide).toHaveCount(0);
  await page.getByTestId('lobby-guide').click();
  await expect(page.getByTestId('party-guide-text')).toContainText('Chọn bản đồ');
  await ctx.close();
});
