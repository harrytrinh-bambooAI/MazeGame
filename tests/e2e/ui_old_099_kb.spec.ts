import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

// K-251231-939 (a): bàn phím ảo hiện (khung nhìn thấy còn ~nửa màn) — mọi màn có ô gõ chữ vẫn thấy ô và nút bấm chính.
test.setTimeout(600_000);
const SIZES = [
  { w: 667, h: 375, vv: 180 },
  { w: 844, h: 390, vv: 190 },
  { w: 932, h: 430, vv: 210 },
];
const run = (page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`);
const keyboard = (page: Page, vv: number | null) =>
  page.evaluate((h) => {
    const s = document.documentElement.style;
    if (h === null) { s.removeProperty('--vv-top'); s.removeProperty('--vv-h'); }
    else { s.setProperty('--vv-top', '0px'); s.setProperty('--vv-h', `${h}px`); }
  }, vv);
/** Nằm trọn trên bàn phím và bấm trúng được (không bị che). */
async function usable(page: Page, testid: string, vv: number) {
  await expect
    .poll(() => page.getByTestId(testid).evaluate((el, h) => {
      const r = el.getBoundingClientRect();
      const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return r.height > 0 && r.top >= 0 && r.bottom <= h + 1 && (hit === el || el.contains(hit)) ? 'ok' : `y ${Math.round(r.top)}–${Math.round(r.bottom)} / ${h}`;
    }, vv), { message: testid })
    .toBe('ok');
}

for (const { w, h, vv } of SIZES) {
  test(`K939-a · bàn phím ảo ${w}×${h}: đăng ký, xe hàng, gỡ người chơi`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await skipTutorials(page);
    await page.goto('/?res=1');
    const name = page.getByTestId('register-name');
    await expect(name).toBeVisible({ timeout: 30_000 });
    await name.tap();
    await keyboard(page, vv);
    await page.waitForTimeout(500);
    await page.screenshot({ path: `../wi939-tmp/a-register-${w}.png` });
    await usable(page, 'register-name', vv);
    await usable(page, 'next-step', vv); // US-100-1: nút chính của bước chọn bé
    await name.fill('Mia');
    await page.getByTestId('next-step').tap();
    await keyboard(page, null);
    await expect(page.getByTestId('start')).toBeInViewport({ ratio: 1 });
    await page.getByTestId('start').tap();
    await waitForMaze(page);

    await run(page, "const id = app.store.get().charId; await app.cmd('dev.grant', { flags: ['item:cart_tag'] }); await app.openBase(id, 'collection');");
    await page.getByTestId('coll-tab-keep').tap();
    const cart = page.locator('input.name');
    await expect(cart).toBeVisible();
    await cart.tap();
    await keyboard(page, vv);
    await cart.evaluate((e) => e.scrollIntoView({ block: 'center' }));
    await page.screenshot({ path: `../wi939-tmp/a-cart-${w}.png` });
    await usable(page, 'cart-name-save', vv);
    await keyboard(page, null);

    await run(page, 'await app.quitToTitle();');
    await page.getByTestId('account-delete').first().tap();
    const confirm = page.getByTestId('delete-confirm-name');
    await expect(confirm).toBeVisible();
    await confirm.tap();
    await keyboard(page, vv);
    await page.waitForTimeout(500);
    await confirm.fill('Mia');
    await page.screenshot({ path: `../wi939-tmp/a-delete-${w}.png` });
    await usable(page, 'delete-confirm-name', vv);
    await usable(page, 'delete-confirm', vv);
    await ctx.close();
  });
}
