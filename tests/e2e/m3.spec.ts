import { expect, test } from '@playwright/test';
import { newGameByKeyboard, skipTutorials } from './helpers';

test('E12 · làng: NPC mở dịch vụ, cổng Rừng mở hành trình, ảnh chụp', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await newGameByKeyboard(page, 'Lang');
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    await app.enterVillage(app.store.get().charId!);
  });
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'village');
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'test-results/village.png' });
  // Đi tới Quân nhu Bảo → nhấn E → cửa hàng.
  await page.evaluate(() => window.__mca!.teleport(8, 5));
  await page.evaluate(() => window.__mca!.setInput({ mx: 0, my: 0, attack: false, interact: true }));
  await expect(page.getByTestId('shop-offers')).toBeVisible();
  await page.getByTestId('base-close').click();
  await expect(page.getByTestId('shop-offers')).toBeHidden();
  // Cổng Rừng → danh sách hành trình.
  await page.evaluate(() => window.__mca!.teleport(13, 2));
  await page.evaluate(() => window.__mca!.setInput({ mx: 0, my: 0, attack: false, interact: true }));
  await expect(page.getByTestId('journey-maze')).toBeVisible();
  expect(errors).toEqual([]);
});

for (const [classId, gender] of [['ranger', 'female'], ['mage', 'male']] as const) {
  test(`E11 · ${classId}: bắn đánh xa + kỹ năng K, bot hết mê cung, ảnh chụp`, async ({ page }) => {
    test.setTimeout(240_000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await skipTutorials(page);
    await page.goto('/?res=1');
    await page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title');
    await page.evaluate(
      async ([cls, g]) => {
        const app = window.__mca!.app;
        const c = await app.createCharacter({ name: cls, classId: cls as 'ranger', gender: g as 'female' });
        await app.service.dispatch({ type: 'dev.grant', charId: c.id, requestId: crypto.randomUUID(), exp: 1500 });
        await app.play(c.id, 'gen:forest:cls-e2e');
      },
      [classId, gender],
    );
    await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:cls-e2e');
    await page.keyboard.press('KeyD');
    await page.keyboard.press('KeyJ');
    await page.waitForTimeout(150);
    await page.keyboard.press('KeyK');
    await page.waitForTimeout(250);
    await page.screenshot({ path: `test-results/class-${classId}.png` });
    await page.evaluate(() => {
      window.__mca!.autoplay(true);
      window.__mca!.speed(4);
    });
    await expect(page.getByText('Hoàn thành', { exact: true })).toBeVisible({ timeout: 200_000 });
    expect(errors).toEqual([]);
  });
}
