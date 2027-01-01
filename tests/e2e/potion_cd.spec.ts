import { mkdirSync } from 'node:fs';
import { expect, devices, test, type Browser, type Page } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze, submitCreate } from './helpers';

// K-251227-236 (REL-0.7.11): bình máu hồi chiêu cố định 25 s, giờ thật (đồng hồ tường) không quá 30 s kể cả khi máy giật.
const OUT = 'Docs/qa/potion-cd';
mkdirSync(OUT, { recursive: true });
const { defaultBrowserType: _d, ...IPAD } = devices['iPad (gen 7) landscape']!;
void _d;
const BASE = () => test.info().project.use.baseURL;

async function start(browser: Browser, viewport: { width: number; height: number }) {
  const ctx = await browser.newContext({ ...IPAD, baseURL: BASE(), viewport, screen: viewport, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await ctx.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids })), ALL_TUTORIALS);
  const page = await ctx.newPage();
  await page.goto('/?res=1');
  await page.getByTestId('register-name').tap();
  await page.keyboard.type('Kem');
  await expect(page.getByTestId('register-msg')).toContainText('Tên dùng được');
  await submitCreate(page, 'tap');
  await waitForMaze(page);
  await page.waitForTimeout(600);
  return { ctx, page };
}

/** Quái ngưng, máu thấp; đếm số lần dùng bình. */
async function rig(page: Page) {
  await page.evaluate(() => {
    const m = window.__mca!.maze() as any;
    m.world.enemies.length = 0;
    m.world.hero.hp = Math.max(1, Math.floor(m.world.hero.maxHp * 0.2));
    const w = window as any;
    w.__potion = 0;
    const app = window.__mca!.app as any;
    const orig = app.cmd.bind(app);
    app.cmd = (t: string, p: unknown) => (t === 'inventory.useConsumable' && w.__potion++, orig(t, p));
  });
}
const used = (page: Page) => page.evaluate(() => (window as any).__potion as number);
const cdLeft = (page: Page) => page.evaluate(() => (window.__mca!.maze() as any).potionCdFrac() as number);

for (const vp of [
  { width: 667, height: 375 },
  { width: 1920, height: 1080 },
]) {
  const tag = `${vp.width}x${vp.height}`;
  for (const slow of [false, true]) {
    test(`K-236 · ${tag}${slow ? ' · máy giật' : ''}: uống → ~25 s giờ thật uống lại được (≤ 30 s)`, async ({ browser }) => {
      test.setTimeout(120_000);
      const { ctx, page } = await start(browser, vp);
      await rig(page);
      const potion = page.getByTestId('touch-potion');
      await expect(potion).toBeVisible();
      await potion.tap();
      await expect(potion).toHaveClass(/cooling/, { timeout: 8000 });
      const t0 = Date.now();
      expect(await used(page)).toBe(1);
      const cd = await potion.evaluate((el) => parseInt((el as HTMLElement).style.getPropertyValue('--cd')));
      expect(cd).toBeGreaterThan(300);
      await page.screenshot({ path: `${OUT}/cooling-${tag}${slow ? '-slow' : ''}.png` });
      if (slow) {
        // Giật: mỗi khung hình chiếm ~150 ms (>100 ms trần delta của sim) → world.time trôi chậm hơn giờ thật.
        await page.evaluate(() => {
          const spin = () => {
            const e = performance.now() + 150;
            while (performance.now() < e);
            requestAnimationFrame(spin);
          };
          requestAnimationFrame(spin);
        });
      }
      // Giữa chừng (~12 s) vẫn đang hồi, uống lại bị chặn.
      await page.waitForTimeout(12_000);
      expect(await cdLeft(page)).toBeGreaterThan(0);
      await page.waitForFunction(() => (window.__mca!.maze() as any).potionCdFrac() === 0, null, { timeout: 40_000, polling: 250 });
      const realMs = Date.now() - t0;
      console.log(`K-236 ${tag}${slow ? ' slow' : ''}: hồi chiêu xong sau ${realMs} ms giờ thật`);
      expect(realMs).toBeGreaterThanOrEqual(23_000);
      expect(realMs).toBeLessThanOrEqual(30_000);
      if (slow) await page.reload().catch(() => undefined); // dừng vòng spin; kiểm uống lại ở ca không giật
      await ctx.close();
    });
  }

  test(`K-236 · ${tag}: hết hồi chiêu thì uống lại được (lần 2)`, async ({ browser }) => {
    test.setTimeout(120_000);
    const { ctx, page } = await start(browser, vp);
    await rig(page);
    const potion = page.getByTestId('touch-potion');
    await potion.tap();
    await expect(potion).toHaveClass(/cooling/, { timeout: 8000 });
    await page.waitForFunction(() => (window.__mca!.maze() as any).potionCdFrac() === 0, null, { timeout: 40_000, polling: 250 });
    await page.evaluate(() => {
      const m = window.__mca!.maze() as any;
      m.world.hero.hp = Math.max(1, Math.floor(m.world.hero.maxHp * 0.2));
    });
    await expect(potion).not.toHaveClass(/cooling/);
    await potion.tap();
    await expect.poll(() => used(page)).toBe(2);
    await page.screenshot({ path: `${OUT}/second-drink-${tag}.png` });
    await ctx.close();
  });
}
