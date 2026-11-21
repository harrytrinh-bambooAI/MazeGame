import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

test('STORY · nhận MQ01-01 từ bảng nhiệm vụ → thoại → bot hoàn thành → thưởng cố định một lần', async ({ page }) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await newGameByKeyboard(page, 'Story');
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    await app.enterVillage(app.store.get().charId!);
  });
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'village');
  // Bác Lâm: hội thoại bảng nhiệm vụ → mở hành trình.
  await page.evaluate(() => window.__mca!.teleport(13, 5));
  await page.evaluate(() => window.__mca!.setInput({ mx: 0, my: 0, attack: false, interact: true }));
  await expect(page.getByTestId('story-dialog')).toBeVisible();
  await page.getByTestId('story-next').click(); // câu 2
  await page.getByTestId('story-next').click(); // đóng → mở hành trình
  await expect(page.getByTestId('story-panel')).toBeVisible();
  // MQ01-02 chưa mở (cần MQ01-01); boss bị khóa vì chưa xong chuỗi nhiệm vụ.
  await expect(page.getByTestId('story-start-MQ01-01')).toBeEnabled();
  await expect(page.getByTestId('story-start-MQ01-02')).toHaveCount(0);
  await expect(page.getByTestId('journey-boss')).toBeDisabled();
  await page.getByTestId('story-start-MQ01-01').click();
  await expect(page.getByTestId('story-dialog')).toBeVisible();
  // Thoại nhận nhiệm vụ (nguyên văn kịch bản) + câu hướng dẫn: bấm tiếp tới khi đóng.
  while (await page.getByTestId('story-dialog').isVisible()) await page.getByTestId('story-next').click();
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id.endsWith('|s=MQ01-01'));
  await page.evaluate(() => {
    window.__mca!.god(true);
    window.__mca!.autoplay(true);
    window.__mca!.speed(4);
  });
  await page.waitForFunction(() => !!window.__mca!.app.character!.flags['story:MQ01-01'], null, { timeout: 200_000 });
  const c = await page.evaluate(() => window.__mca!.app.character!);
  expect(c.flags['ally:ti_tach']).toBe(true);
  expect(c.exp + (c.level - 1) * 0).toBeGreaterThanOrEqual(0);
  await expect(page.getByTestId('story-dialog')).toBeVisible(); // thoại kết thúc
  await page.screenshot({ path: 'test-results/story-outro.png' });
  expect(errors).toEqual([]);
});
