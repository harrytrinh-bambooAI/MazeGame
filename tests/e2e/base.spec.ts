import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

const grant = (page: import('@playwright/test').Page, extra: Record<string, unknown>) =>
  page.evaluate(async (x) => {
    const app = window.__mca!.app;
    const charId = app.store.get().charId!;
    const r = await app.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), ...x });
    app.bump();
    return r;
  }, extra);

test('E7/E8/E9 · Căn cứ: mặc đồ, cửa hàng mua/ghim, xưởng chế tạo — chỉ bằng bàn phím + ảnh chụp', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await newGameByKeyboard(page, 'Base');
  const templates = await page.evaluate(() =>
    [...window.__mca!.app.content.itemTemplates.values()].filter((t) => !t.craftOnly && t.minLevel <= 3).slice(0, 6).map((t) => t.id),
  );
  await grant(page, {
    gold: 5000,
    exp: 2000,
    flags: ['workshop_unlocked', 'boss:moss_bear'],
    stacks: { 'mat:moss_shard': 10, 'mat:forest_badge': 5, 'use:hp_potion': 2 },
    items: templates.map((t, i) => ({ templateId: t, level: 2, rarity: ['common', 'uncommon', 'rare', 'legendary', 'mythic', 'uncommon'][i] })),
  });
  // Tab khi đang chơi → balo, đồng hồ dừng.
  await page.keyboard.press('Tab');
  await expect(page.getByTestId('bag-list')).toBeVisible();
  const t0 = await page.evaluate(() => window.__mca!.maze()!.world.time);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.__mca!.maze()!.world.time)).toBe(t0);
  await page.getByTestId('bag-list').locator('.item-line').first().click();
  await page.getByTestId('equip').click();
  await page.screenshot({ path: 'test-results/base-bag.png' });
  await page.keyboard.press('Tab');
  await expect(page.getByTestId('bag-list')).toBeHidden();

  // Căn cứ: cửa hàng.
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    const charId = app.store.get().charId!; // về màn đầu thì charId bị xóa (đổi người chơi)
    await app.quitToTitle();
    await app.openBase(charId, 'shop');
  });
  await expect(page.getByTestId('shop-offers').locator('.item-line')).toHaveCount(8);
  const gold0 = await page.evaluate(() => window.__mca!.app.character!.gold);
  await page.getByTestId('shop-offers').locator('.item-line').first().click();
  await page.getByTestId('buy').click();
  await expect.poll(() => page.evaluate(() => window.__mca!.app.character!.gold)).toBeLessThan(gold0);
  await page.screenshot({ path: 'test-results/base-shop.png' });

  // Xưởng.
  await page.getByRole('button', { name: 'Xưởng', exact: true }).click();
  await page.getByTestId('recipes').locator('.item-line').first().click();
  await page.screenshot({ path: 'test-results/base-craft.png' });
  expect(errors).toEqual([]);
});
