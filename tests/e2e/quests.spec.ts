import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

test('E10 · nhiệm vụ phụ: khung mục tiêu, gợi ý 3 mức, bot hoàn thành → thưởng', async ({ page }) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await newGameByKeyboard(page, 'Quest');
  const levelId = 'gen:forest:vq1|q=light_maze.medium,rescue.hard';
  await page.evaluate(async (id) => {
    const app = window.__mca!.app;
    await app.play(app.store.get().charId!, id);
  }, levelId);
  await page.waitForFunction((id) => window.__mca?.maze()?.world.level.id === id, levelId);
  await page.keyboard.press('KeyG');
  await page.keyboard.press('KeyG');
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'test-results/quests-hint.png' });
  const gold0 = await page.evaluate(() => window.__mca!.app.character!.gold);
  await page.evaluate(() => {
    window.__mca!.god(true);
    window.__mca!.autoplay(true);
    window.__mca!.speed(4);
  });
  await expect(page.getByText('Hoàn thành', { exact: true })).toBeVisible({ timeout: 200_000 });
  const r = await page.evaluate(() => ({
    flags: Object.keys(window.__mca!.app.character!.flags),
    gold: window.__mca!.app.character!.gold,
  }));
  expect(r.flags.some((f) => f.startsWith('qlast:'))).toBe(true);
  expect(r.gold).toBeGreaterThan(gold0);
  expect(errors).toEqual([]);
});
