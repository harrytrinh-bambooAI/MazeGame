import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251231-838: đang chơi mà không được lưu (dữ liệu trên máy của bản game mới hơn) → nút 🔄 vàng đứng suốt, ≥ 44 px.
// Chạy: PW_PORT=5298 npx playwright test tests/e2e/unsaved_chip.spec.ts
const markNewer = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((ok, fail) => {
        const open = indexedDB.open('me-cung-anh-sang');
        open.onsuccess = () => {
          const tx = open.result.transaction('meta', 'readwrite');
          tx.objectStore('meta').put(999, 'saveVersion');
          tx.oncomplete = () => (open.result.close(), ok());
          tx.onerror = () => fail(tx.error);
        };
      }),
  );
const box44 = async (page: Page) => {
  const b = (await page.getByTestId('update-chip').boundingBox())!;
  expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(44);
};

test.use({ hasTouch: true });

for (const vp of [{ width: 667, height: 375 }, { width: 932, height: 430 }]) test(`${vp.width}x${vp.height} · không lưu được: nút 🔄 ở màn chính và trong ván, bấm trong ván thì hỏi trước`, async ({ page }) => {
  await page.setViewportSize(vp);
  await newGameByKeyboard(page, 'Bao');
  await page.waitForTimeout(1500);
  await expect(page.getByTestId('update-chip')).toHaveCount(0); // bình thường: không có
  await markNewer(page);
  await page.reload();
  await expect(page.getByTestId('update-chip')).toBeVisible({ timeout: 40_000 });
  await box44(page);
  await page.screenshot({ path: `test-results-unsaved/title-${vp.width}.png` });
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    await app.play(app.store.get().characters[0]!.id);
  });
  await expect.poll(() => page.evaluate(() => window.__mca!.app.store.get().screen), { timeout: 40_000 }).toBe('playing');
  await page.waitForTimeout(3000);
  await expect(page.getByTestId('update-chip')).toBeVisible();
  await box44(page);
  await page.screenshot({ path: `test-results-unsaved/playing-${vp.width}.png` });
  await page.getByTestId('update-chip').click({ force: true });
  await expect(page.getByTestId('reload-ask')).toBeVisible();
});
