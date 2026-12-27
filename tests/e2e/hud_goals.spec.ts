import { mkdirSync } from 'node:fs';
import { expect, devices, test, type Browser, type Page } from '@playwright/test';
import { ALL_TUTORIALS, waitForMaze } from './helpers';

// DES-UI-REVIEW-01 top 10 #4 (K-251226-32): mục tiêu HUD thành hàng icon + số (mê cung + làng); chữ dài chỉ khi bật "chữ đầy đủ" (DQ-UI-02).
// Ảnh: Docs/design-art/ui-review-01/after-03-hud-*.png, after-13-lang-*.png
const OUT = 'Docs/design-art/ui-review-01';
mkdirSync(OUT, { recursive: true });
const BASE = () => test.info().project.use.baseURL;
const { defaultBrowserType: _d, ...PHONE } = devices['iPhone 13']!;
void _d;
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
];
test.setTimeout(120_000);

type R = { x: number; y: number; w: number; h: number };
type HudLike = { objective: { text: string }; panelRects(): { id: string; r: R }[]; touchUi: { buttonRects(): { id: string; r: R }[]; geometry(): { rest: R } } };

async function phone(browser: Browser, v: { w: number; h: number }) {
  const ctx = await browser.newContext({ ...PHONE, baseURL: BASE(), viewport: { width: v.w, height: v.h }, screen: { width: v.w, height: v.h }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await ctx.addInitScript((s) => {
    if (!localStorage.getItem('mca.settings.v1')) localStorage.setItem('mca.settings.v1', JSON.stringify(s));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, { tutorialSeen: ALL_TUTORIALS, coachDone: ["*"], fullGoalText: false, goalTextV2: true }); // IN-39: đã qua bước bật lại một lần → giữ tắt
  return { ctx, page: await ctx.newPage() };
}

async function create(page: Page) {
  await page.goto('/?res=1');
  await expect(page.getByRole('heading', { name: 'Bạn là ai trong Đội Thám Hiểm?' })).toBeVisible();
  await page.getByTestId('register-name').tap();
  await page.keyboard.type('Kem');
  await page.getByTestId('start').tap();
  await waitForMaze(page);
  await page.waitForTimeout(600);
}

const objText = (page: Page) => page.evaluate(() => (window.__mca!.hud() as unknown as HudLike).objective.text);
const overlap = (a: R, b: R) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
const WORDS = /[A-Za-zÀ-ỹ]{3,}/;

async function noOverlap(page: Page) {
  const { obj, btns, rest } = await page.evaluate(() => {
    const h = window.__mca!.hud() as unknown as HudLike;
    return { obj: h.panelRects().find((p) => p.id === 'objective')!.r, btns: h.touchUi.buttonRects(), rest: h.touchUi.geometry().rest };
  });
  for (const b of btns.filter((x) => x.id !== 'touch-objective' && x.id !== 'touch-map')) expect(overlap(obj, b.r), `khung mục tiêu đè ${b.id}`).toBe(0);
  expect(overlap(obj, rest), 'khung mục tiêu đè cần ảo').toBe(0);
}

for (const v of SIZES) {
  test.describe(`HUD mục tiêu · ${v.w}x${v.h}`, () => {
    test('mê cung: hàng icon + số, không chữ dài, không đè cần ảo/nút; bật "chữ đầy đủ" thì có chữ', async ({ browser }) => {
      const { ctx, page } = await phone(browser, v);
      await create(page);
      const icons = await objText(page);
      expect(icons).toMatch(/🔑|🚪|🏁|⚔️/);
      expect(icons).toMatch(/\d/);
      expect(icons, 'mặc định chỉ hình + số').not.toMatch(WORDS);
      expect(icons).not.toContain('MỤC TIÊU');
      await noOverlap(page);
      // Câu đầy đủ vẫn có cho đọc to / trợ năng.
      expect(await page.evaluate(() => (window.__mca!.hud() as unknown as { objFullText: string }).objFullText)).toMatch(/Tìm .*chìa|lối thoát|Thanh tẩy|Thắng/);
      await expect(page.getByTestId('touch-objective')).toHaveAttribute('aria-label', /Mục tiêu: .{6,}/);
      await page.screenshot({ path: `${OUT}/after-03-hud-${v.w}x${v.h}.png` });

      await page.evaluate(() => window.__mca!.app.updateSettings({ fullGoalText: true }));
      await expect.poll(() => objText(page)).toMatch(WORDS);
      await noOverlap(page);
      await page.screenshot({ path: `${OUT}/after-03-hud-chu-${v.w}x${v.h}.png` });
      await page.evaluate(() => window.__mca!.app.updateSettings({ fullGoalText: false }));
      await expect.poll(() => objText(page)).not.toMatch(WORDS);
      await ctx.close();
    });

    test('làng: hàng icon 🌲⬆️; chữ đầy đủ khi bật công tắc', async ({ browser }) => {
      const { ctx, page } = await phone(browser, v);
      await create(page);
      await page.evaluate(async () => {
        const app = window.__mca!.app;
        const charId = app.store.get().charId!;
        await app.service.dispatch({ type: 'cheat.apply', charId, requestId: crypto.randomUUID(), ops: [{ op: 'regions' }] });
        await app.enterVillage(charId);
      });
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'village');
      await page.waitForTimeout(700);
      const icons = await objText(page);
      expect(icons).toContain('🌲');
      expect(icons).not.toMatch(WORDS);
      await noOverlap(page);
      await page.screenshot({ path: `${OUT}/after-13-lang-${v.w}x${v.h}.png` });
      await page.evaluate(() => window.__mca!.app.updateSettings({ fullGoalText: true }));
      await expect.poll(() => objText(page)).toContain('Làng Đom Đóm');
      await ctx.close();
    });

    test('công tắc "chữ đầy đủ" có trong Cài đặt, mặc định tắt', async ({ browser }) => {
      const { ctx, page } = await phone(browser, v);
      await create(page);
      expect(await page.evaluate(() => window.__mca!.app.store.get().settings.fullGoalText)).toBe(false);
      await page.evaluate(() => window.__mca!.app.pause());
      await page.getByRole('button', { name: 'Cài đặt' }).tap();
      await page.getByTestId('settings-tab-display').tap();
      const sw = page.getByRole('switch', { name: /Chữ đầy đủ/ });
      await expect(sw).toBeVisible();
      await sw.tap();
      expect(await page.evaluate(() => window.__mca!.app.store.get().settings.fullGoalText)).toBe(true);
      await ctx.close();
    });
  });
}
