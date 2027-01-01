import { expect, test } from '@playwright/test';

// K-260101-167: đổi Nam/Nữ ở sảnh đăng ký khi tấm hình mới chưa tải thì hình bé phải hiện sau khi tải xong, không đứng ô trống.
test('sảnh đăng ký: đổi giới Sát Thủ, hình bé hiện lại (không trống)', async ({ page }) => {
  await page.goto('/?res=1&cls2');
  await page.getByRole('button', { name: /^Sát Thủ:/ }).click();
  const hero = page.getByTestId('lobby-hero-assassin');
  await expect(hero.locator(':scope > span')).toHaveCSS('background-image', /assassin_m/, { timeout: 60_000 });
  await page.getByRole('button', { name: '👧 Nữ' }).click();
  await expect(hero.locator(':scope > span')).toHaveCSS('background-image', /assassin_f/, { timeout: 30_000 });
});
