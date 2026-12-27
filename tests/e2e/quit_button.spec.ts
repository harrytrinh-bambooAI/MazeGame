import { expect, test } from '@playwright/test';

// K-251227-210 HOTFIX 0.7.9: nút Thoát chỉ hiện khi app đã cài (standalone, không iOS) và bấm thì gọi window.close; tab web thường không có nút.
const SIZES = [{ width: 667, height: 375 }, { width: 1920, height: 1080 }];

for (const vp of SIZES) {
  test(`THOÁT · tab web thường không có nút · ${vp.width}x${vp.height}`, async ({ page }) => {
    await page.setViewportSize(vp);
    await page.goto('/?res=1&splash');
    await expect(page.getByTestId('splash-start')).toBeVisible();
    await expect(page.getByTestId('splash-exit')).toHaveCount(0);
    await page.screenshot({ path: `Docs/qa/quit-button/web-${vp.width}.png` });
  });

  test(`THOÁT · standalone có nút, bấm gọi window.close · ${vp.width}x${vp.height}`, async ({ page }) => {
    await page.setViewportSize(vp);
    await page.addInitScript(() => {
      (window as unknown as { __closed: number }).__closed = 0;
      window.close = () => { (window as unknown as { __closed: number }).__closed++; };
      const mm = window.matchMedia.bind(window);
      window.matchMedia = (q: string) => (q.includes('display-mode: standalone') ? ({ ...mm('all'), matches: true, media: q } as MediaQueryList) : mm(q));
    });
    await page.goto('/?res=1&splash');
    await expect(page.getByTestId('splash-exit')).toBeVisible();
    await page.screenshot({ path: `Docs/qa/quit-button/standalone-${vp.width}.png` });
    await page.getByTestId('splash-exit').click();
    expect(await page.evaluate(() => (window as unknown as { __closed: number }).__closed)).toBe(1);
  });
}
