import { expect, test } from '@playwright/test';

// B-282: splash phải hiện đủ 3 anh hùng (atlas tách trang nạp theo group). Chụp 2 cỡ vào Docs/qa/b282.
for (const [w, h] of [[1440, 900], [667, 375]]) {
  test(`SPLASH b282 · đủ 3 anh hùng ${w}x${h}`, async ({ page }) => {
    const warns: string[] = [];
    page.on('console', (m) => { if (m.text().includes('Splash:')) warns.push(m.text()); });
    await page.setViewportSize({ width: w, height: h });
    await page.goto('/?res=1&splash');
    await expect(page.getByTestId('splash')).toBeVisible();
    await page.waitForTimeout(2800);
    await page.screenshot({ path: `Docs/qa/b282/splash-${w}x${h}.png` });
    expect(warns).toEqual([]);
  });
}
