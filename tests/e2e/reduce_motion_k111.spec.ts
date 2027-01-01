import { expect, test, type Page } from '@playwright/test';
import { ALL_TUTORIALS, newGameByKeyboard, waitForMaze } from './helpers';

// K-260101-111 (B-2): máy bật «giảm chuyển động» thì game theo ngay, không cần bật thêm công tắc; đã tự chọn thì giữ.
// Ảnh: test-results-k111/ (đặt SHOT_TAG để tách lượt trước / sau).
const TAG = process.env['SHOT_TAG'] ?? 'sau';
const SIZES = [[667, 375], [844, 390], [932, 430]] as const;

const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const shakes = (page: Page) => page.evaluate(() => {
  const m = window.__mca!.maze() as unknown as { shake(ms: number, i: number): void; cameras: { main: { shakeEffect: { isRunning: boolean; reset(): void } } } };
  m.cameras.main.shakeEffect.reset();
  m.shake(300, 0.01);
  return m.cameras.main.shakeEffect.isRunning;
});
async function openMotionRow(page: Page) {
  await app(page, 'app.openSettings();');
  await expect(page.getByTestId('settings-tab-adv')).toBeVisible();
  const row = page.getByRole('switch', { name: /Giảm chuyển động/ });
  for (const tab of await page.locator('[data-testid^=settings-tab-]').all()) {
    if (await row.isVisible()) break;
    await tab.click();
  }
  await row.scrollIntoViewIfNeeded();
  return row;
}

for (const [width, height] of SIZES) {
  test(`${width}x${height}: máy giảm chuyển động → công tắc tự bật, màn không rung`, async ({ browser }) => {
    test.setTimeout(150_000);
    const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await newGameByKeyboard(page, 'Bo');
    const shaking = await shakes(page);
    const row = await openMotionRow(page);
    await page.screenshot({ path: `test-results-k111/${TAG}-motion-${width}x${height}.png` });
    await expect(row).toHaveAttribute('aria-checked', 'true');
    expect(shaking).toBe(false);
    await ctx.close();
  });
}

test('tự tắt công tắc thì giữ tắt sau khi mở lại, dù máy vẫn giảm chuyển động', async ({ browser }) => {
  test.setTimeout(150_000);
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  // Không dùng skipTutorials: nó ghi đè cài đặt ở MỌI lần tải, mất luôn lựa chọn vừa bấm.
  await page.addInitScript((ids) => localStorage.getItem('mca.settings.v1') ?? localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })), ALL_TUTORIALS);
  await newGameByKeyboard(page, 'Sua', { tutorials: true });
  const row = await openMotionRow(page);
  await expect(row).toHaveAttribute('aria-checked', 'true');
  await row.click();
  await expect(row).toHaveAttribute('aria-checked', 'false');
  await page.reload();
  await page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title', null, { timeout: 30_000 });
  expect(await app<boolean>(page, 'return app.store.get().settings.reduceMotion;')).toBe(false);
  await app(page, "await app.play(app.store.get().characters[0].id, 'gen:forest:k111');");
  await waitForMaze(page);
  expect(await shakes(page)).toBe(true);
  await ctx.close();
});

test('máy không giảm chuyển động: công tắc tắt, màn vẫn rung như cũ; đổi cài đặt máy lúc đang mở thì theo', async ({ browser }) => {
  test.setTimeout(150_000);
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 } });
  const page = await ctx.newPage();
  await newGameByKeyboard(page, 'Kem');
  expect(await app<boolean>(page, 'return app.store.get().settings.reduceMotion;')).toBe(false);
  expect(await shakes(page)).toBe(true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForFunction(() => window.__mca!.app.store.get().settings.reduceMotion === true);
  expect(await shakes(page)).toBe(false);
  await ctx.close();
});
