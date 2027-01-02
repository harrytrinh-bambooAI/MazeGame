// Đ8 (K-260101-241): màn thắng / thua theo trò (trang xem thử, App giả). Ảnh ra SHOTS hoặc test-results/lamp.
import { expect, test } from '@playwright/test';

const OUT = process.env['SHOTS'] ?? 'test-results/lamp';

for (const size of [{ width: 667, height: 375 }, { width: 932, height: 430 }]) {
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, deviceScaleFactor: 2 });
    for (const [name, query, label] of [['thang', 'won', 'Thắng!'], ['thua', 'lost', 'Đèn tắt']] as const) {
      test(`Giữ Đèn ${name}: hình Đèn, không cuộn, nút ≥ 44`, async ({ page }) => {
        const errors: string[] = [];
        page.on('pageerror', (e) => errors.push(e.message));
        await page.goto(`/tests/e2e/fixtures/lamp_result.html?${query}`);
        const board = page.getByRole('dialog', { name: label });
        await expect(board).toBeVisible({ timeout: 60_000 });
        await expect(board.locator('.he-gate .hg-pic > div')).toBeVisible({ timeout: 30_000 }); // hình Đèn đã tải
        if (query === 'won') await expect(page.getByTestId('hold-title')).toHaveText('Người Giữ Đèn');
        expect(await board.evaluate((el) => el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1)).toBe(true);
        for (const id of ['hold-again', 'hold-home']) expect((await page.getByTestId(id).boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await page.screenshot({ path: `${OUT}/ket-qua-${name}-${size.width}x${size.height}.png` });
        expect(errors).toEqual([]);
      });
    }
  });
}
