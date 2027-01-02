import { mkdirSync } from 'node:fs';
import { expect, devices, test, type Page } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze, submitCreate } from './helpers';

// ICON-01 (K-251226-57): ảnh sau + đo nút ≥ 44 px, không cuộn dọc. Ảnh: Docs/design-art/des-icon-01/apply/
const OUT = 'Docs/design-art/des-icon-01/apply';
mkdirSync(OUT, { recursive: true });
const { defaultBrowserType: _d, ...PHONE } = devices['iPhone 13']!;
void _d;
const SIZES = [{ w: 667, h: 375 }, { w: 932, h: 430 }];
test.setTimeout(120_000);

for (const v of SIZES) {
  test(`ICON-01 ${v.w}x${v.h}: HUD + Căn cứ + Hành trình dùng icons_ui`, async ({ browser }) => {
    const ctx = await browser.newContext({ ...PHONE, baseURL: test.info().project.use.baseURL, viewport: { width: v.w, height: v.h }, screen: { width: v.w, height: v.h }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    await ctx.addInitScript((s) => {
      if (!localStorage.getItem('mca.settings.v1')) localStorage.setItem('mca.settings.v1', JSON.stringify(s));
      localStorage.setItem('mca.partyGuide.seen', '1');
    }, { tutorialSeen: ALL_TUTORIALS, coachDone: ['*'] });
    const page: Page = await ctx.newPage();
    await page.goto('/?res=1');
    await page.getByTestId('register-name').tap();
    await page.keyboard.type('Kem');
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/after-chon-${v.w}x${v.h}.png` });
    await submitCreate(page, 'tap');
    await waitForMaze(page);
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${OUT}/after-hud-${v.w}x${v.h}.png` });
    await expect(page.getByTestId('touch-lantern')).toBeVisible();
    for (const id of ['touch-pause', 'touch-bag', 'touch-hint', 'touch-e', 'touch-potion', 'touch-lantern']) {
      // K-260101-363: ô vật phẩm có thêm dấu ⇄ nên chỉ đếm hình món trong `.tb-key`.
      const key = id === 'touch-potion' || id === 'touch-lantern' ? ' .tb-key' : '';
      const n = await page.locator(`[data-testid="${id}"]${key} .icon:not(.ph)`).count();
      expect.soft(n, `${id} có icon`).toBe(1);
    }
    await page.getByTestId('touch-bag').tap();
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${OUT}/after-balo-${v.w}x${v.h}.png` });
    const small = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.base-tab, .base-panel button')].map((e) => ({ t: e.dataset['testid'], w: e.getBoundingClientRect().width, h: e.getBoundingClientRect().height })).filter((r) => r.w > 0 && (r.w < 44 || r.h < 44)));
    console.log('NUT<44', JSON.stringify(small));
    const scroll = await page.evaluate(() => document.documentElement.scrollHeight > window.innerHeight + 1);
    expect(scroll, 'không cuộn dọc').toBe(false);
    await ctx.close();
  });
}
