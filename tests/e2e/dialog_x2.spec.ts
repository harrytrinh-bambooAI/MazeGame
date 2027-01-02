// UI-DLG-01 (phần 2): [X] ≥ 44 px + Esc đóng được: hướng dẫn chơi cùng, Lò Rèn, cảnh kết, bước học chơi, nhắc nghỉ.
// Ảnh: test-results-dlg2/. Chạy: PW_PORT=5271 npx playwright test --workers=1 tests/e2e/dialog_x2.spec.ts
import { mkdirSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { newGameByKeyboard, skipTutorials, waitForMaze, submitCreate } from './helpers';

mkdirSync('test-results-dlg2', { recursive: true });
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
] as const;
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;

let relay: LanServer;
test.beforeAll(async () => {
  relay = await startLanServer({ port: 0, host: '127.0.0.1' });
});
test.afterAll(async () => {
  await relay.close();
});

async function big(x: Locator, name: string, w: number) {
  await expect(x, name).toBeVisible();
  const bb = (await x.boundingBox())!;
  expect(bb.width, name).toBeGreaterThanOrEqual(44);
  expect(bb.height, name).toBeGreaterThanOrEqual(44);
  expect(bb.x + bb.width, `${name} sát phải`).toBeGreaterThan(w * 0.5);
}
const noScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1);

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });

    test('Lò Rèn: [X] đóng, Esc đóng', async ({ page }) => {
      test.setTimeout(120_000);
      await newGameByKeyboard(page, 'Kem');
      await app(page, `const id = app.store.get().charId; await app.cmd('dev.grant', { exp: 20000, gold: 5000, flags: ['workshop_unlocked', 'recipe:moss_weapon'], stacks: { 'mat:moss_shard': 30 } }); await app.openBase(id, 'craft');`);
      const open = async () => {
        await page.locator('[data-testid=recipes] .item-line').first().click();
        await page.getByTestId('craft').click();
        await expect(page.getByTestId('forge-game')).toBeVisible();
      };
      await open();
      await big(page.getByTestId('forge-skip'), 'forge', w);
      expect(await noScroll(page)).toBe(true);
      await page.screenshot({ path: `test-results-dlg2/forge-${w}x${h}.png` });
      await page.getByTestId('forge-skip').tap();
      await expect(page.getByTestId('forge-game')).toHaveCount(0);
      await open();
      await page.keyboard.press('Escape');
      await expect(page.getByTestId('forge-game')).toHaveCount(0);
    });

    test('Cảnh kết: [X] đóng, Esc đóng', async ({ page }) => {
      await newGameByKeyboard(page, 'End');
      await app(page, `await app.openBase(app.store.get().charId, 'collection'); app.store.set({ ending: { id: 9301, mode: 'replay' } });`); // đường thật: Bộ sưu tập → Album → Xem lại
      await big(page.getByTestId('ending-close'), 'ending', w);
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `test-results-dlg2/ending-${w}x${h}.png` });
      await page.getByTestId('ending-close').tap();
      await expect(page.getByTestId('ending')).toHaveCount(0);
      await app(page, `app.store.set({ ending: { id: 9302, mode: 'replay' } });`);
      await expect(page.getByTestId('ending')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByTestId('ending')).toHaveCount(0);
    });

    test('Bước học chơi: [X] bỏ qua; nhắc nghỉ: [X] tắt', async ({ page }) => {
      test.setTimeout(120_000);
      await newGameByKeyboard(page, 'Bo');
      await app(page, `app.play(app.store.get().charId, 'gen:forest:dlg2-1');`);
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:dlg2-1');
      await app(page, `app.replayCoach();`);
      await expect(page.getByTestId('coach')).toBeVisible({ timeout: 10_000 });
      await big(page.getByTestId('coach-skip'), 'coach', w / 2);
      await page.screenshot({ path: `test-results-dlg2/coach-${w}x${h}.png` });
      await page.getByTestId('coach-skip').tap();
      await expect(page.getByTestId('coach')).toHaveCount(0);

      await app(page, `const st = app.store.get(); app.store.set({ settings: { ...st.settings, breakReminderMin: 30 }, restNudge: true, restSafe: false });`);
      await big(page.getByTestId('rest-close'), 'rest', w / 2);
      await page.screenshot({ path: `test-results-dlg2/rest-${w}x${h}.png` });
      await page.getByTestId('rest-close').tap();
      await expect(page.getByTestId('rest-nudge')).toHaveCount(0);
      expect(await app<boolean>(page, `return app.store.get().restNudge === false;`)).toBe(true);
    });

    test('Hướng dẫn chơi cùng: [X] bỏ qua, Esc bỏ qua', async ({ page }) => {
      test.setTimeout(120_000);
      await skipTutorials(page);
      await page.goto('/?res=1');
      await page.getByTestId('register-name').fill('Bao');
      await submitCreate(page);
      await waitForMaze(page);
      await page.addInitScript(() => localStorage.removeItem('mca.partyGuide.seen'));
      await page.goto(`/?res=1&lan=127.0.0.1:${relay.port}`);
      await page.getByTestId('open-lobby').click();
      await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
      // Thẻ đang phóng 0,97 → 1 thì ✕ đo ra ~42 px: chờ hết hiệu ứng rồi mới đo.
      await page.locator('[data-testid=party-guide] .pg-card').evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished)));
      await big(page.getByTestId('party-guide-skip'), 'party-guide', w * 0.6);
      expect(await noScroll(page)).toBe(true);
      await page.screenshot({ path: `test-results-dlg2/party-guide-${w}x${h}.png` });
      await page.getByTestId('party-guide-skip').tap();
      await expect(page.getByTestId('party-guide')).toHaveCount(0);
      await page.getByTestId('lobby-guide').click();
      await expect(page.getByTestId('party-guide')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByTestId('party-guide')).toHaveCount(0);
    });
  });
}
