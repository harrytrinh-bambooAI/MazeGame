import { expect, devices, test, type Browser } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze, submitCreate } from './helpers';

// K-251230-418 · 0.9.3 đợt 1 DR-20 (AC-E1-3-14/15: Máu + đèn lên hàng trên cụm nút khổ hẹp, DQ-5).
// Ảnh: /Users/harry/.claude/jobs/51cfd598/tmp/h418shots/
const OUT = '/Users/harry/.claude/jobs/51cfd598/tmp/h418shots';
test.setTimeout(120_000);
const { defaultBrowserType: _d, ...IPAD } = devices['iPad (gen 7) landscape']!;
void _d;
const SIZES = [
  { w: 667, h: 375, sa: [0, 0, 0, 0], narrow: true },
  { w: 932, h: 430, sa: [0, 0, 0, 0], narrow: false },
  { w: 812, h: 375, sa: [0, 44, 21, 44], narrow: true }, // sa-t, sa-r, sa-b, sa-l
] as const;

async function startTouch(browser: Browser, w: number, h: number, sa: readonly number[]) {
  const ctx = await browser.newContext({ ...IPAD, baseURL: test.info().project.use.baseURL, viewport: { width: w, height: h }, screen: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await ctx.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })), ALL_TUTORIALS);
  const page = await ctx.newPage();
  await page.goto('/?res=1');
  await page.getByTestId('register-name').tap();
  await page.keyboard.type('Kem');
  await expect(page.getByTestId('register-msg')).toContainText('Tên dùng được');
  await submitCreate(page, 'tap');
  await waitForMaze(page);
  await page.evaluate((s) => {
    const st = document.documentElement.style;
    st.setProperty('--sa-t', `${s[0]}px`); st.setProperty('--sa-r', `${s[1]}px`); st.setProperty('--sa-b', `${s[2]}px`); st.setProperty('--sa-l', `${s[3]}px`);
    window.dispatchEvent(new Event('resize'));
  }, sa);
  await page.waitForTimeout(700);
  return { ctx, page };
}

const hit = (a: { x: number; y: number; w: number; h: number }, b: typeof a) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
type R = { x: number; y: number; w: number; h: number };

for (const { w, h, sa, narrow } of SIZES) {
  test(`DR-20 Máu ${w}×${h}`, async ({ browser }) => {
    const { ctx, page } = await startTouch(browser, w, h, sa);
    const q = await page.evaluate(() => {
      const r = (id: string) => { const b = (document.querySelector(`[data-testid="${id}"]`) as HTMLElement).getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
      return { potion: r('touch-potion'), sp: r('touch-space'), k: r('touch-k') };
    });
    expect(Math.min(q.potion.w, q.potion.h)).toBeGreaterThanOrEqual(44);
    const centre: R = { x: w * 0.25, y: h * 0.25, w: w * 0.5, h: h * 0.5 };
    if (narrow) {
      expect(q.potion.y + q.potion.h, 'Máu nằm trên ␣').toBeLessThanOrEqual(q.sp.y);
      expect(Math.abs(q.potion.x + q.potion.w - (q.sp.x + q.sp.w)), 'mép phải thẳng ␣').toBeLessThanOrEqual(2);
      expect(hit(q.potion, centre), 'Máu giao giữa vùng chơi').toBe(false);
    } else {
      expect(q.potion.x + q.potion.w, 'giữ chỗ cũ ở khổ rộng').toBeLessThanOrEqual(q.k.x);
    }
    await page.screenshot({ path: `${OUT}/dr20-${w}x${h}.png` });
    await ctx.close();
  });
}

test('DR-20 đèn lồng: cạnh Máu, cùng hàng, không giao (667×375)', async ({ browser }) => {
  const { ctx, page } = await startTouch(browser, 667, 375, [0, 0, 0, 0]);
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    await app.service.dispatch({ type: 'dev.grant', charId: app.store.get().charId!, requestId: crypto.randomUUID(), stacks: { 'use:lantern': 3 } });
  });
  await page.waitForTimeout(800);
  const q = await page.evaluate(() => {
    const r = (id: string) => { const b = (document.querySelector(`[data-testid="${id}"]`) as HTMLElement).getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
    return { potion: r('touch-potion'), lantern: r('touch-lantern'), sp: r('touch-space') };
  });
  expect(q.lantern.x + q.lantern.w).toBeLessThanOrEqual(q.potion.x);
  expect(Math.abs(q.lantern.y - q.potion.y)).toBeLessThanOrEqual(1);
  expect(q.lantern.y + q.lantern.h).toBeLessThanOrEqual(q.sp.y);
  await page.screenshot({ path: `${OUT}/dr20-lantern-667x375.png` });
  await ctx.close();
});
