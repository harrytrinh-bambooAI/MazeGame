// S96-07 (K-251231-556): chọn nghề có Sát Thủ khi bật ?cls2; tắt thì 3 nghề như 0.9.5. 4 thẻ không cuộn dọc, nút >= 44 px.
// Chạy: PW_PORT=5394 npx playwright test --project=chromium --workers=1 tests/e2e/cls2_pick.spec.ts
import { expect, test } from '@playwright/test';
import { skipTutorials } from './helpers';

type Mca = { __mca: { app: any } }; // eslint-disable-line @typescript-eslint/no-explicit-any
const SIZES = [{ w: 667, h: 375 }, { w: 932, h: 430 }];

for (const s of SIZES) {
  test.describe(`cls2 chọn nghề · ${s.w}x${s.h}`, () => {
    for (const on of [false, true]) {
      test(`?cls2 ${on ? 'bật: 4' : 'tắt: 3'} thẻ nghề, không cuộn, nút >= 44`, async ({ page }) => {
        await page.setViewportSize({ width: s.w, height: s.h });
        await skipTutorials(page);
        await page.goto(on ? '/?res=1&cls2' : '/?res=1');
        await page.waitForFunction(() => (window as unknown as Mca).__mca?.app.store.get().screen === 'title');
        const cards = page.locator('.class-card');
        await expect(cards).toHaveCount(on ? 4 : 3);
        for (const c of await cards.all()) {
          const b = (await c.boundingBox())!;
          expect(b.height).toBeGreaterThanOrEqual(44);
          expect(b.width).toBeGreaterThanOrEqual(44);
        }
        const sc = await page.evaluate(() => {
          const e = document.querySelector('.overlay.center') as HTMLElement;
          return { dy: e.scrollHeight - e.clientHeight, doc: document.documentElement.scrollHeight - document.documentElement.clientHeight };
        });
        expect(sc.dy).toBeLessThanOrEqual(0);
        expect(sc.doc).toBeLessThanOrEqual(0);
        if (on) {
          await expect(cards.nth(3)).toContainText('Sát Thủ');
          await cards.nth(3).click();
          await expect(cards.nth(3)).toHaveClass(/selected/);
          await expect(page.getByTestId('start')).toBeEnabled();
          await page.screenshot({ path: `${process.env['SHOTS'] ?? '/tmp'}/pick-${s.w}.png` });
        } else {
          await expect(page.locator('.lobby-reg, .overlay.center')).not.toContainText('Sát Thủ');
        }
      });
    }
  });
}
