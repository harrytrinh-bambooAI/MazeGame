import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251230-489 · PD-618a: thẻ quest đội «Hai Đèn» ở bảng nhiệm vụ phụ (khuôn hàng thường) cho bé chơi một mình; cờ `?coop` tắt thì không thấy (AC-E2-10-6); xong vẫn làm lại được (PD-616).
// Chạy: PW_PORT=5314 npx playwright test --workers=1 tests/e2e/coop_card_solo.spec.ts
const SIZES = [
  { w: 667, h: 375, sa: '' },
  { w: 932, h: 430, sa: '' },
  { w: 812, h: 375, sa: '0,50,21,50' },
] as const;

for (const { w, h, sa } of SIZES) {
  test.describe(`thẻ quest đội một mình ${w}x${h}${sa ? ' sa ' + sa : ''}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });

    const open = async (page: import('@playwright/test').Page, coop: boolean, done = false) => {
      await newGameByKeyboard(page, 'Bo', { query: `${coop ? '&coop' : ''}${sa ? '&sa=' + sa : ''}` });
      await page.evaluate(async (d) => {
        const app = window.__mca!.app;
        const charId = app.store.get().charId!;
        if (d) await app.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), exp: 0, flags: ['story:coop_forest'] });
        await app.endMaze();
        app.openJourneys('forest');
      }, done);
      await expect(page.getByTestId('journey-next')).toBeVisible();
      await page.getByTestId('journey-side').click();
      await expect(page.getByTestId('journey-side-panel')).toBeVisible();
    };

    test('cờ coop bật: có thẻ Hai Đèn đủ khuôn (tên, ô thưởng, ▶), bấm được, không cuộn, nút ≥ 44px', async ({ page }) => {
      await open(page, true);
      const row = page.getByTestId('story-start-coop_forest');
      await expect(row).toBeVisible();
      await expect(row).toContainText('Hai Đèn');
      await expect(row).toBeEnabled();
      // N7 (AC-103M-1-1): hình trước tên, 🎁 không ghi số (PD-619).
      await expect.poll(() => row.locator('.mp-pic img').evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
      expect((await row.locator('.mp-pic').boundingBox())!.x).toBeLessThan((await row.locator('.jn-rt').boundingBox())!.x);
      await expect(row.getByTestId('coop-gift')).toHaveText('🎁');
      const m = await page.evaluate(() => {
        const b = document.querySelector<HTMLElement>('[data-testid=story-start-coop_forest]')!.getBoundingClientRect();
        const ov = [document.documentElement, ...document.querySelectorAll<HTMLElement>('.overlay')];
        return { h: b.height, w: b.width, scroll: ov.filter((e) => e.scrollHeight > e.clientHeight + 1).length };
      });
      expect(m.h).toBeGreaterThanOrEqual(44);
      expect(m.scroll).toBe(0);
      await row.click();
      await expect(page.getByTestId('story-dialog')).toBeVisible();
    });

    test('cờ coop tắt: không thấy thẻ (AC-E2-10-6)', async ({ page }) => {
      await open(page, false);
      await expect(page.getByTestId('story-start-coop_forest')).toHaveCount(0);
    });

    test('đã xong lần đầu: vẫn bấm được để làm lại (PD-616)', async ({ page }) => {
      await open(page, true, true);
      await expect(page.getByTestId('story-start-coop_forest')).toBeEnabled();
    });
  });
}
