import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// UPD-03: nút 🔄 Tải lại luôn có (Hành trình + Cài đặt); bấm tải lại vẫn giữ save; đang trong ván thì hỏi xác nhận.
// Ảnh: test-results-reload/. Chạy: PW_PORT=5232 npx playwright test tests/e2e/reload_button.spec.ts
const noScroll = (page: Page) => page.evaluate(() => document.scrollingElement!.scrollHeight <= innerHeight + 1 && document.scrollingElement!.scrollWidth <= innerWidth + 1);
const box44 = async (page: Page, tid: string) => {
  const b = (await page.getByTestId(tid).boundingBox())!;
  expect(b.width, `${tid} rộng`).toBeGreaterThanOrEqual(44);
  expect(b.height, `${tid} cao`).toBeGreaterThanOrEqual(44);
};

for (const vp of [{ w: 667, h: 375 }, { w: 932, h: 430 }]) {
  test(`UPD-03 · ${vp.w}x${vp.h}: 🔄 ở Hành trình + Cài đặt, tải lại giữ save, trong ván hỏi xác nhận`, async ({ page }) => {
    await page.setViewportSize({ width: vp.w, height: vp.h });
    await newGameByKeyboard(page, 'Bao');
    await page.waitForTimeout(1500);

    // Trong ván: Tạm dừng → Cài đặt → bấm 🔄 → hỏi xác nhận; ✖ ở lại.
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Cài đặt' }).first().click();
    await page.getByTestId('settings-tab-adv').click();
    await box44(page, 'reload-settings');
    await page.getByTestId('reload-settings').click();
    await expect(page.getByTestId('reload-ask')).toBeVisible();
    await expect(page.getByTestId('reload-ask')).toContainText('Tải lại? Con sẽ rời ván');
    await page.screenshot({ path: `test-results-reload/reload-${vp.w}-ask.png` });
    await page.getByTestId('reload-no').click({ force: true });
    await expect(page.getByTestId('reload-ask')).toHaveCount(0);
    await page.getByTestId('settings-close').click();

    // Hành trình: nút 🔄 có, không cuộn; bấm → tải lại thẳng (không hỏi), save còn.
    await page.evaluate(() => window.__mca!.app.openJourneys());
    await expect(page.getByTestId('reload-btn')).toBeVisible();
    await box44(page, 'reload-btn');
    expect(await noScroll(page), 'Hành trình không cuộn').toBe(true);
    await page.screenshot({ path: `test-results-reload/reload-${vp.w}-journeys.png` });
    await page.evaluate(() => ((window as unknown as { __rl: boolean }).__rl = true));
    await page.getByTestId('reload-btn').click();
    await expect.poll(() => page.evaluate(() => (window as unknown as { __rl?: boolean }).__rl ?? false), { timeout: 20_000 }).toBe(false); // trang đã tải lại
    await expect(page.getByText('Bao').first()).toBeVisible({ timeout: 20_000 });

    // Cài đặt từ màn chính: nút có, bố cục không cuộn.
    await page.getByRole('button', { name: 'Cài đặt' }).first().click();
    await page.getByTestId('settings-tab-adv').click();
    await expect(page.getByTestId('reload-settings')).toBeVisible();
    await box44(page, 'reload-settings');
    await page.screenshot({ path: `test-results-reload/reload-${vp.w}-settings.png` });
  });
}
