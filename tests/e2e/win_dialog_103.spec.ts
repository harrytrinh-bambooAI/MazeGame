// K-260101-433: hộp thoại «Xong» / thẻ hướng dẫn không được đè màn thắng (chơi chung không tạm dừng được ván).
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

const run = (page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`);
/** Nút «Về làng» / «Chơi tiếp» có bị thứ gì đè không. */
const covered = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[data-testid="victory"] button')].filter((b) => {
      const r = b.getBoundingClientRect();
      const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return r.width > 0 && !b.contains(top);
    }).length,
  );

for (const [name, open, close] of [
  ['thoại kết truyện', `app.openDialogue({ title: 'Thử', lines: [{ who: 'Cô Bông', text: 'Xong rồi!' }] })`, 'story-next'],
  ['thẻ hướng dẫn', `app.store.set({ tutorial: 'bridge' })`, 'tutorial-close'],
] as const)
  for (const late of [false, true])
    test(`${name} mở ${late ? 'sau' : 'trước'} khi thắng: không đè, đóng xong thì màn thắng hiện trọn`, async ({ page }) => {
      test.setTimeout(240_000);
      await page.setViewportSize({ width: 667, height: 375 });
      await newGameByKeyboard(page, 'Bao');
      if (!late) await run(page, open);
      await run(page, 'await app.completeLevel()');
      await expect.poll(() => run(page, 'return app.store.get().screen')).toBe('victory');
      if (late) {
        await expect(page.getByTestId('victory')).toBeVisible();
        await run(page, open);
      }
      await expect(page.getByTestId(close)).toBeVisible();
      await expect(page.getByTestId('victory')).toHaveCount(0); // một hộp một lúc: thoại trước, bảng thắng sau
      await page.getByTestId(close).click();
      await expect(page.getByTestId('victory')).toBeVisible();
      expect(await covered(page)).toBe(0);
    });

// K-260101-441: bảng bé tự mở lúc đồng đội thắng. Chơi chung không dừng ván; ở đây gọi thắng trong lúc bảng đang mở (cùng đường `completeLevel`).
const hud = (page: Page, call: string) => page.evaluate(`window.__mca.hud().${call}`);

for (const [name, open, panel] of [
  ['bảng nhiệm vụ', (p: Page) => hud(p, 'openQuestBoard()'), '.qb-panel'],
  ['bản đồ phóng to', (p: Page) => hud(p, 'toggleMap(true)'), '[data-testid="map-full"]'],
] as const)
  test(`${name} đang mở lúc thắng: tự đóng, nút màn thắng bấm được`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: 667, height: 375 });
    await newGameByKeyboard(page, 'Bao');
    await expect.poll(() => page.evaluate(() => !!window.__mca?.hud())).toBe(true);
    await open(page);
    await expect(page.locator(panel)).toBeVisible();
    await run(page, 'await app.completeLevel()');
    await expect(page.getByTestId('victory')).toBeVisible();
    await expect(page.locator(panel)).toHaveCount(0);
    expect(await covered(page)).toBe(0);
  });

test('góc phụ huynh đang mở lúc thắng: không đè, đóng xong thì màn thắng hiện trọn', async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 667, height: 375 });
  await newGameByKeyboard(page, 'Bao');
  await run(page, 'app.pause(); app.openParent()');
  await expect(page.getByTestId('parent-close')).toBeVisible();
  await run(page, 'await app.completeLevel()');
  await expect.poll(() => run(page, 'return app.store.get().screen')).toBe('victory');
  await expect(page.getByTestId('victory')).toHaveCount(0);
  await page.getByTestId('parent-close').click();
  await expect(page.getByTestId('victory')).toBeVisible();
  expect(await covered(page)).toBe(0);
});
