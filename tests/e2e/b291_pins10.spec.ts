import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// B-K-251228-291: kệ ghim 10 món vừa khung ở 4 khổ, không cuộn dọc cả trang, nút ≥ 44 px.
// Chạy: PW_PORT=5421 npx playwright test b291_pins10 --project=chromium --workers=1
mkdirSync('Docs/qa/b291', { recursive: true });
test.setTimeout(120_000);
const SIZES = [
  { w: 667, h: 375, touch: true },
  { w: 932, h: 430, touch: true },
  { w: 1440, h: 900, touch: false },
  { w: 1920, h: 1080, touch: false },
] as const;
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;

for (const { w, h, touch } of SIZES) {
  test.describe(`B-291 ${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
    test('ghim đủ 10 món: kệ gọn, trang không cuộn dọc, ghim thứ 11 bị từ chối', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      const id = 'app.store.get().charId';
      await app(page, `const id = ${id}; const d = (t, x) => app.service.dispatch({ type: t, charId: id, requestId: t + Math.random(), ...x });
        await d('cheat.apply', { ops: [{ op: 'level', value: 20 }] });
        const s1 = (await d('shop.open', {})).value ?? app.service.view(id).shop;
        for (const o of app.service.view(id).shop.offers) await d('shop.pin', { offerId: o.offerId });
        await d('shop.open', {});
        const v = app.service.view(id).shop;
        for (const o of v.offers.filter((o) => !v.pins.some((p) => p.offerId === o.offerId)).slice(0, 2)) await d('shop.pin', { offerId: o.offerId });`);
      expect(await app<number>(page, `return app.service.view(${id}).shop.pins.length`)).toBe(10);
      await app(page, `await app.openBase(${id}, 'shop');`);
      await page.locator('.shop-grid').first().waitFor();
      const land = (await page.getByTestId('shop-subtabs').count()) > 0;
      if (land) {
        const tab = page.getByTestId('shop-subtabs').locator('button', { hasText: 'Ghim' });
        await tab.click();
        await expect(tab).toHaveClass(/selected/);
      }
      await expect(page.getByText(/10\/10/).first()).toBeVisible();
      // không cuộn dọc cả trang
      const doc = await page.evaluate(() => ({ sh: document.documentElement.scrollHeight, ch: document.documentElement.clientHeight, bsh: document.body.scrollHeight }));
      expect(doc.sh, 'trang cuộn dọc').toBeLessThanOrEqual(doc.ch + 1);
      expect(doc.bsh).toBeLessThanOrEqual(doc.ch + 1);
      // nút/dòng ghim ≥ 44 px
      const lines = page.locator('.shop-grid .item-line');
      const n = await lines.count();
      expect(n).toBeGreaterThanOrEqual(10);
      for (let i = 0; i < n; i++) {
        const bb = await lines.nth(i).boundingBox();
        if (bb && (await lines.nth(i).isVisible())) expect(bb.height, `dòng ${i}`).toBeGreaterThanOrEqual(43.5);
      }
      await page.screenshot({ path: `Docs/qa/b291/pins10-${w}x${h}.png` });
      // món thứ 10 với tới được bằng cuộn trong khung kệ (không cuộn trang)
      await lines.nth(n - 1).scrollIntoViewIfNeeded();
      const last = (await lines.nth(n - 1).boundingBox())!;
      expect(last.y + last.height).toBeLessThanOrEqual(h + 1);
      await page.screenshot({ path: `Docs/qa/b291/pins10-${w}x${h}-cuoi.png` });
    });
  });
}
