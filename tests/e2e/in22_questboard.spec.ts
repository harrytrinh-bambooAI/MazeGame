import { mkdirSync } from 'node:fs';
import { expect, devices, test, type Browser } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze, submitCreate } from './helpers';

// IN-22 (K-251226-91): chạm dòng mục tiêu → bảng nhiệm vụ chính; IN-04 mặc định chữ đầy đủ; IN-02 không còn nút emote.
const OUT = 'Docs/design-art/in02-06';
mkdirSync(OUT, { recursive: true });
const { defaultBrowserType: _d, ...PHONE } = devices['iPhone 13']!;
void _d;
test.setTimeout(120_000);

for (const v of [{ w: 667, h: 375 }, { w: 932, h: 430 }]) {
  test(`bảng nhiệm vụ · ${v.w}x${v.h}`, async ({ browser }: { browser: Browser }) => {
    const ctx = await browser.newContext({ ...PHONE, baseURL: test.info().project.use.baseURL, viewport: { width: v.w, height: v.h }, screen: { width: v.w, height: v.h }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    await ctx.addInitScript((s) => {
      if (!localStorage.getItem('mca.settings.v1')) localStorage.setItem('mca.settings.v1', JSON.stringify(s));
      localStorage.setItem('mca.partyGuide.seen', '1');
    }, { tutorialSeen: ALL_TUTORIALS, coachDone: ['*'] });
    const page = await ctx.newPage();
    await page.goto('/?res=1');
    await page.getByTestId('register-name').tap();
    await page.keyboard.type('Kem');
    await submitCreate(page, 'tap');
    await waitForMaze(page);
    await page.waitForTimeout(600);
    // IN-04: mặc định chữ đầy đủ.
    expect(await page.evaluate(() => window.__mca!.app.store.get().settings.fullGoalText)).toBe(true);
    // IN-02: không còn nút emote.
    await expect(page.locator('.pe-btn')).toHaveCount(0);
    await page.screenshot({ path: `${OUT}/hud-${v.w}x${v.h}.png` });
    await page.getByTestId('touch-objective').tap();
    await expect(page.getByTestId('quest-board')).toBeVisible();
    const m = await page.evaluate(() => {
      const p = document.querySelector('.qb-panel') as HTMLElement;
      const x = document.querySelector('[data-testid=quest-board-close]') as HTMLElement;
      const r = x.getBoundingClientRect();
      return { sh: p.scrollHeight, ch: p.clientHeight, cw: r.width, chh: r.height };
    });
    expect(m.sh, 'không cuộn dọc').toBeLessThanOrEqual(m.ch + 1);
    expect(m.cw).toBeGreaterThanOrEqual(44);
    expect(m.chh).toBeGreaterThanOrEqual(44);
    await page.screenshot({ path: `${OUT}/questboard-${v.w}x${v.h}.png` });
    await page.getByTestId('quest-board-close').tap();
    await expect(page.getByTestId('quest-board')).toHaveCount(0);
    await ctx.close();
  });
}
