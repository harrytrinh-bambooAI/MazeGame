import { expect, test } from '@playwright/test';
import { newGameByKeyboard, state, waitForMaze } from './helpers';

test('CORE-01 · tạo nhân vật, di chuyển, đánh, tạm dừng — chỉ bằng bàn phím', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await newGameByKeyboard(page);
  const before = await page.evaluate(() => window.__mca!.heroTile());
  await page.keyboard.down('KeyS');
  await page.waitForTimeout(600);
  await page.keyboard.up('KeyS');
  const after = await page.evaluate(() => window.__mca!.heroTile());
  expect(after!.ty).toBeGreaterThan(before!.ty);
  await page.keyboard.press('KeyJ');
  await page.waitForTimeout(100);
  expect((await state(page)).hero!.state).toBe('attack');

  await page.keyboard.press('Escape');
  await expect(page.getByText('Nghỉ một chút nhé!')).toBeVisible();
  await page.keyboard.press('Enter'); // nút Chơi tiếp đang focus
  await expect(page.getByText('Nghỉ một chút nhé!')).toBeHidden();
  await page.screenshot({ path: 'test-results/core-gameplay.png' });
  expect(errors).toEqual([]);
});

test('SAVE-01 · tải lại trang vẫn còn nhân vật và vàng', async ({ page }) => {
  await newGameByKeyboard(page, 'Lan');
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    const charId = app.store.get().charId!;
    await app.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), gold: 123 });
  });
  await page.reload();
  const card = page.getByTestId('continue').filter({ hasText: 'Lan' });
  await expect(card).toContainText('123 vàng');
  await card.focus();
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  expect((await state(page)).gold).toBe(123);
});

test('E3 · bot chơi hết forest_01 trong trình duyệt: thưởng được lưu, màn Hoàn thành hiện', async ({ page }) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await newGameByKeyboard(page, 'Bot');
  await page.evaluate(() => window.__mca!.autoplay(true));
  await expect(page.getByText('Hoàn thành')).toBeVisible({ timeout: 200_000 });
  await page.screenshot({ path: 'test-results/victory.png' });
  const s = await state(page);
  expect(s.gold).toBeGreaterThan(0);
  expect(s.level).toBeGreaterThanOrEqual(2);
  expect(errors).toEqual([]);
});
