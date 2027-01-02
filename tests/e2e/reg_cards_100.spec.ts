// K-251231-882 / 966: màn tạo nhân vật có 3..6 thẻ nghề (cờ cls2/3/4 bất kỳ): thẻ ≥ 44 px, không đè, không cuộn dọc.
import { expect, test } from '@playwright/test';
import { flagsBefore100 } from './helpers';

test.setTimeout(420_000);
const FLAGS: [number, string][] = [[3, ''], [4, '&cls2'], [4, '&cls3'], [4, '&cls4'], [5, '&cls2&cls3'], [5, '&cls2&cls4'], [5, '&cls3&cls4'], [6, '&cls2&cls3&cls4']];
const SIZES = [
  { width: 667, height: 375, sa: [0, 0, 0, 0] },
  { width: 812, height: 375, sa: [0, 44, 21, 44] },
  { width: 932, height: 430, sa: [0, 44, 21, 44] },
];

for (const vp of SIZES) {
  test.describe(`${vp.width}x${vp.height}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
    for (const [n, q] of FLAGS) {
      test(`${n} thẻ ${q || '(không cờ)'}`, async ({ page }) => {
        await flagsBefore100(page);
        await page.goto(`/?res=1${q}`);
        await page.waitForFunction('window.__mca?.app.store.get().screen === "title"', null, { timeout: 180_000 });
        await page.evaluate(`window.__mcaSafeArea?.(${vp.sa.join(',')})`);
        await expect(page.locator('.class-card')).toHaveCount(n, { timeout: 60_000 });
        const r = await page.evaluate(() => {
          const c = [...document.querySelectorAll('.class-card')].map((e) => e.getBoundingClientRect());
          const over = (sel: string) => {
            const e = document.querySelector(sel)!;
            return e.scrollHeight - e.clientHeight;
          };
          return {
            small: c.filter((b) => b.width < 44 || b.height < 44).length,
            overlap: c.filter((b, i) => i > 0 && b.left < c[i - 1]!.right - 0.5).length,
            scroll: Math.max(0, over('.lobby-reg'), over('.lobby-panel')),
          };
        });
        expect(r).toEqual({ small: 0, overlap: 0, scroll: 0 });
      });
    }
  });
}
