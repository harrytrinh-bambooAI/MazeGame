import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

test('CHEAT · bật bằng mã, F2 mở bảng trong mê cung, gõ lệnh đổi vàng/chỉ số', async ({ page }) => {
  await newGameByKeyboard(page, 'Vis');
  await page.evaluate(() => window.__mca!.app.enableCheats('mecung'));
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    await app.play(app.store.get().charId!, 'gen:forest:vis-1');
  });
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:vis-1');
  await page.keyboard.press('F2');
  await page.waitForTimeout(300);
  await page.keyboard.type('vang 5000');
  await page.keyboard.press('Enter');
  await page.keyboard.type('tancong 50');
  await page.keyboard.press('Enter');
  await page.keyboard.type('SIEUNHAN');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  await expect.poll(() => page.evaluate(() => window.__mca!.app.character!.gold)).toBe(5000);
  await expect.poll(() => page.evaluate(() => window.__mca!.app.character!.cheatStats?.atk)).toBe(150);
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('cheat-console')).toHaveCount(0);
});
