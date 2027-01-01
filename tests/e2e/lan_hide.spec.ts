import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';

// LAN-HIDE-01 (K-104): màn Chơi cùng chỉ còn thẻ Internet; không còn thẻ LAN, ghi chú máy chủ, bước hướng dẫn Wi-Fi. Không cuộn dọc ở 667×375 / 932×430.
const OUT = '/Users/harry/.claude/jobs/51cfd598/tmp/pw-will';
for (const v of [{ width: 667, height: 375 }, { width: 932, height: 430 }]) {
  test(`Chơi cùng chỉ Internet · ${v.width}x${v.height}`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: v, deviceScaleFactor: 1 });
    const page: Page = await ctx.newPage();
    await skipTutorials(page);
    await page.goto('/?res=1');
    await page.getByTestId('register-name').fill('Kem');
    await submitCreate(page);
    await waitForMaze(page);
    await page.goto('/?res=1&lobby&nolan');
    await expect(page.getByTestId('net-choose')).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId('net-pick-lan')).toHaveCount(0);
    await expect(page.getByTestId('net-pick-internet')).toBeVisible();
    await expect(page.getByTestId('net-parent-note')).toHaveCount(0);
    const sc = await page.evaluate(() => {
      const r = document.querySelector<HTMLElement>('[data-testid="lobby"]')!;
      return r.scrollHeight - r.clientHeight;
    });
    expect(sc, 'không cuộn dọc').toBeLessThanOrEqual(1);
    await page.screenshot({ path: `${OUT}/lanhide-${v.width}x${v.height}.png` });
    await page.getByTestId('lobby-guide').click();
    const texts: string[] = [];
    for (let k = 0; k < 6; k++) {
      texts.push((await page.getByTestId('party-guide-text').textContent()) ?? '');
      const next = page.getByTestId('party-guide-next');
      if ((await next.getAttribute('aria-label')) === 'Đã hiểu') break;
      await next.click();
    }
    expect(texts.length).toBe(4);
    expect(texts.join('|')).not.toContain('Wi-Fi');
    await ctx.close();
  });
}
