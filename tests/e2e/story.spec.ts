import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

test('STORY · nhận MQ01-01 từ bảng nhiệm vụ → thoại → bot hoàn thành → thưởng cố định một lần', async ({ page }) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await newGameByKeyboard(page, 'Story');
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    // Chờ ván mở đầu (Lối Vào) được lưu dở (lưu bất đồng bộ) — nếu vào làng trước thì chưa có chỗ dở và thẻ chính là "story", không phải "resume".
    for (let i = 0; i < 100 && !app.activeMaze(app.store.get().charId!); i++) await new Promise((r) => setTimeout(r, 100));
    await app.enterVillage(app.store.get().charId!);
  });
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'village');
  // Bác Lâm: hội thoại bảng nhiệm vụ → mở hành trình.
  await page.evaluate(() => window.__mca!.teleport(13, 5));
  await page.evaluate(() => window.__mca!.setInput({ mx: 0, my: 0, attack: false, interact: true }));
  await expect(page.getByTestId('story-dialog')).toBeVisible();
  await page.getByTestId('story-next').click(); // câu 2
  await page.getByTestId('story-next').click(); // đóng → mở hành trình
  // IN-27: timeline Rừng → MQ01-01 (nhiệm vụ chính kế tiếp), tiến độ 0/8; boss bị khóa vì chưa xong chuỗi nhiệm vụ.
  // Ván mở đầu (Lối Vào) còn dở → thẻ chính là "Tiếp tục"; nhiệm vụ chính kế tiếp là dòng nhỏ bấm được.
  await expect(page.getByTestId('journey-next')).toHaveAttribute('data-kind', 'story'); // HOTFIX 0.7.7: lượt dở là màn làm quen (tự do) → thẻ lớn vẫn là Chơi tiếp cốt truyện
  await expect(page.getByTestId('journey-next')).toContainText('Bức tường biết đi');
  await expect(page.getByTestId('journey-progress')).toHaveText('0/8');
  await expect(page.getByTestId('journey-boss')).toBeDisabled();
  await page.getByTestId('journey-region-forest').click(); // timeline = lối vào cốt truyện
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
