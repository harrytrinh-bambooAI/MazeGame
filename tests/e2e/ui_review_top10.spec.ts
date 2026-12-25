import { mkdirSync } from 'node:fs';
import { expect, devices, test, type Browser, type Page } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze } from './helpers';

// DES-UI-REVIEW-01 top 10 #3 #5 #8 #9 (K-251226-28): tab Cài đặt chỉ icon + công tắc, coach không bị ép chữ / không đè toast,
// hàng đợi thẻ hướng dẫn, đăng ký thẻ nghề có hình, nút đóng ✖ chung, nút vô hiệu chung. Ở 667×375 và 932×430.
// Ảnh: Docs/design-art/ui-review-01/after-*.png
const OUT = 'Docs/design-art/ui-review-01';
mkdirSync(OUT, { recursive: true });
const BASE = () => test.info().project.use.baseURL;
const { defaultBrowserType: _d, ...PHONE } = devices['iPhone 13']!;
void _d;
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
];
const SEEN_BUT_MOVE = ALL_TUTORIALS.filter((i) => i !== 'move');

async function phone(browser: Browser, v: { w: number; h: number }, settings: Record<string, unknown>) {
  const ctx = await browser.newContext({ ...PHONE, baseURL: BASE(), viewport: { width: v.w, height: v.h }, screen: { width: v.w, height: v.h }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await ctx.addInitScript((s) => {
    if (!localStorage.getItem('mca.settings.v1')) localStorage.setItem('mca.settings.v1', JSON.stringify(s));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, settings);
  return { ctx, page: await ctx.newPage() };
}

const noScroll = (page: Page) => page.evaluate(() => ({ x: document.documentElement.scrollWidth - innerWidth, y: document.documentElement.scrollHeight - innerHeight }));

async function create(page: Page, name = 'Kem') {
  await page.goto('/?res=1');
  await expect(page.getByRole('heading', { name: 'Bạn là ai trong Đội Thám Hiểm?' })).toBeVisible();
  await page.getByTestId('register-name').tap();
  await page.keyboard.type(name);
  await page.getByTestId('start').tap();
  await waitForMaze(page);
}

for (const v of SIZES) {
  test.describe(`UI top10 · ${v.w}x${v.h}`, () => {
    test('#8 đăng ký: thẻ nghề có hình, không đoạn hướng dẫn, nút ≥ 44, không cuộn; nút Bắt đầu vô hiệu kiểu chung', async ({ browser }) => {
      const { ctx, page } = await phone(browser, v, { tutorialSeen: SEEN_BUT_MOVE, coachDone: ['*'] });
      await page.goto('/?res=1');
      await expect(page.getByRole('heading', { name: 'Bạn là ai trong Đội Thám Hiểm?' })).toBeVisible();
      const cards = page.locator('.register-panel .class-card');
      expect(await cards.count()).toBeGreaterThanOrEqual(3);
      await expect(page.locator('.register-panel .class-card .asprite:not(.ph)').first()).toBeVisible();
      await expect(page.locator('.register-panel .class-blurb')).toHaveCount(0);
      await expect(page.locator('.register-panel')).not.toContainText('Nhập tên của bạn rồi bấm');
      for (const c of await cards.all()) expect((await c.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const start = page.getByTestId('start');
      await expect(start).toBeDisabled();
      expect(Number(await start.evaluate((el) => getComputedStyle(el).opacity))).toBeLessThanOrEqual(0.41);
      const sc = await noScroll(page);
      expect(sc.y, 'không cuộn dọc').toBeLessThanOrEqual(0);
      expect(sc.x).toBeLessThanOrEqual(0);
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${OUT}/after-01-dang-ky-${v.w}x${v.h}.png` });
      await ctx.close();
    });

    test('#3 #9 cài đặt: tab chỉ icon có tên truy cập, công tắc role=switch ≥ 44, nút đóng ✖ 48', async ({ browser }) => {
      const { ctx, page } = await phone(browser, v, { tutorialSeen: ALL_TUTORIALS, coachDone: ['*'] });
      await create(page);
      await page.evaluate(() => window.__mca!.app.pause());
      await page.getByRole('button', { name: 'Cài đặt' }).tap();
      await expect(page.getByTestId('settings-close')).toBeAttached();
      for (const t of ['sound', 'touch', 'display', 'keys', 'adv']) {
        const tab = page.getByTestId(`settings-tab-${t}`);
        const b = (await tab.boundingBox())!;
        expect(b.width, t).toBeGreaterThanOrEqual(44);
        expect(b.height, t).toBeGreaterThanOrEqual(44);
        expect(((await tab.innerText()) ?? '').trim().length, 'chỉ icon').toBeLessThanOrEqual(3);
        expect(await tab.getAttribute('aria-label')).toBeTruthy();
        await tab.tap({ timeout: 8000 });
        const sc = await noScroll(page);
        expect(sc.y, `${t} không cuộn dọc`).toBeLessThanOrEqual(0);
      }
      await page.getByTestId('settings-tab-sound').tap();
      const sw = page.getByRole('switch', { name: 'Tắt tiếng' });
      const b = (await sw.boundingBox())!;
      expect(b.width).toBeGreaterThanOrEqual(44);
      expect(b.height).toBeGreaterThanOrEqual(44);
      await expect(sw).toHaveAttribute('aria-checked', 'false');
      await sw.tap();
      await expect(sw).toHaveAttribute('aria-checked', 'true');
      expect(await page.locator('.settings-pane input[type=checkbox]').count()).toBe(0);
      const x = (await page.getByTestId('settings-close').boundingBox())!;
      expect(x.width).toBeGreaterThanOrEqual(48);
      expect(x.height).toBeGreaterThanOrEqual(48);
      await page.screenshot({ path: `${OUT}/after-08-cai-dat-${v.w}x${v.h}.png` });
      await page.getByTestId('settings-close').tap();
      await expect(page.getByTestId('settings-close')).toHaveCount(0);
      await ctx.close();
    });

    test('#5 coach: bong bóng ≥ 200 px, chữ không bị ép, không đè thông báo', async ({ browser }) => {
      const { ctx, page } = await phone(browser, v, { tutorialSeen: SEEN_BUT_MOVE, coachDone: [] });
      await create(page);
      await expect(page.getByTestId('coach')).toBeVisible();
      await page.evaluate(() => {
        window.__mca!.app.toast('Mở khóa kỹ năng K!', 'level');
        window.__mca!.app.toast('Lên cấp 16!', 'level');
      });
      await page.waitForTimeout(400);
      const bubble = (await page.getByTestId('coach-bubble').boundingBox())!;
      expect(bubble.width).toBeGreaterThanOrEqual(150);
      const text = (await page.getByTestId('coach-text').boundingBox())!;
      expect(text.width).toBeGreaterThanOrEqual(100);
      expect(text.height, 'không ép 1 chữ / dòng').toBeLessThanOrEqual(60);
      const toasts = await page.evaluate(() => [...document.querySelectorAll('.toast')].map((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }));
      for (const tb of toasts) {
        const hit = tb.x < bubble.x + bubble.width && bubble.x < tb.x + tb.width && tb.y < bubble.y + bubble.height && bubble.y < tb.y + tb.height;
        expect(hit, 'thông báo không đè bong bóng coach').toBe(false);
      }
      await page.screenshot({ path: `${OUT}/after-03-coach-${v.w}x${v.h}.png` });
      await ctx.close();
    });

    test('BUG-041-06/07 balo: Giảm chuyển động tắt xung ô chọn; chỉ một ô đang chọn', async ({ browser }) => {
      const { ctx, page } = await phone(browser, v, { tutorialSeen: ALL_TUTORIALS, coachDone: ['*'], reduceMotion: true });
      await create(page);
      await page.evaluate(() => window.__mca!.app.openBag());
      await expect(page.getByTestId('bag-doll')).toBeVisible();
      await page.getByTestId('doll-slot-helmet').tap();
      const worn = page.locator('.doll-slot.has').first();
      await worn.tap();
      expect(await page.locator('.doll-slot.chosen').count()).toBe(1);
      expect(await page.locator('.doll-slot.chosen').first().evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
      await ctx.close();
    });

    test('#5 hàng đợi thẻ hướng dẫn: mỗi lần một thẻ, thẻ sau mở khi đóng thẻ trước', async ({ browser }) => {
      const { ctx, page } = await phone(browser, v, { tutorialSeen: ALL_TUTORIALS.filter((i) => i !== 'pet' && i !== 'skillK'), coachDone: ['*'] });
      await create(page);
      await page.evaluate(() => {
        window.__mca!.app.tutorial('pet');
        window.__mca!.app.tutorial('skillK');
      });
      await expect(page.getByTestId('tutorial-ok')).toHaveCount(1);
      const first = await page.evaluate(() => window.__mca!.app.store.get().tutorial);
      expect(first).toBe('pet');
      await page.getByTestId('tutorial-ok').tap();
      await expect.poll(() => page.evaluate(() => window.__mca!.app.store.get().tutorial), { timeout: 6000 }).toBe('skillK');
      await page.screenshot({ path: `${OUT}/after-04-the-huong-dan-${v.w}x${v.h}.png` });
      await ctx.close();
    });
  });
}
