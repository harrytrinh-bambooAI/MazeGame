import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// E17: lỗi chưa bắt được ghi vào nhật ký cục bộ, hiện thông báo thân thiện, xem/xóa được trong Cài đặt.
test('ERR · lỗi chưa bắt vào nhật ký, hiện trong Cài đặt, xóa được', async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem('mca.errorlog.v1'));
  await newGameByKeyboard(page, 'Lỗi');
  await page.evaluate(() => {
    setTimeout(() => {
      throw new Error('thử nghiệm-lỗi-e2e');
    }, 0);
  });
  await expect(page.getByTestId('notice-error')).toContainText('Tải lại');
  await page.evaluate(() => window.__mca!.app.pause());
  await page.evaluate(() => window.__mca!.app.openSettings());
  await page.getByTestId('settings-tab-adv').click(); // nhật ký lỗi nằm ở thẻ Phụ huynh
  await page.getByTestId('errorlog-open').click();
  await expect(page.getByTestId('errorlog-list')).toContainText('thử nghiệm-lỗi-e2e');
  await expect(page.getByTestId('app-version')).toContainText('Phiên bản');
  const stored = await page.evaluate(() => localStorage.getItem('mca.errorlog.v1') ?? '');
  expect(stored).toContain('thử nghiệm-lỗi-e2e');
  expect(stored).not.toContain('"Lỗi"'); // không lưu tên người chơi
  await page.getByTestId('errorlog-clear').click();
  await expect(page.getByTestId('errorlog-empty')).toBeVisible();
});
