// K-251230-545 (hướng B, ROOT-K544): đang chơi nhóm (tổ ≥ 2 bé) thì Balo/bảng nhân vật khoá 🔒 + toast, kể cả chủ phòng; một mình vẫn mở được.
// Chạy: VITE_RELAY_URL=ws://127.0.0.1:5309/lan RELAY_PORT=5309 PW_PORT=5308 npx playwright test --workers=1 tests/e2e/bag_lock_coop_096.spec.ts
const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5309);
test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5309/lan');
import { expect, test, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze } from './helpers';

const VPS = [
  { name: '667x375', width: 667, height: 375 },
  { name: '932x430', width: 932, height: 430 },
];

// Một relay cho cả file (mở/đóng lại cùng cổng giữa các ca làm ca thứ hai kẹt «Đang tải…»).
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => {
  relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000 });
});
test.afterAll(async () => {
  await relay.close();
});



const noScroll = (p: Page) => p.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1);

for (const vp of VPS) {
  test(`một mình · Balo mở được · ${vp.name}`, async ({ browser }) => {
    test.setTimeout(120_000);
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    try {
      const page = await ctx.newPage();
      await skipTutorials(page);
      await page.goto('/?res=1');
      await page.getByTestId('register-name').fill('Bo');
      await page.keyboard.press('Enter');
      await waitForMaze(page);
      await page.evaluate(() => window.__mca!.app.openBag());
      expect(await page.evaluate(() => window.__mca!.app.store.get().screen)).toBe('bag');
      expect(await noScroll(page)).toBe(true);
    } finally {
      await ctx.close();
    }
  });

  test(`tổ · Balo + bảng nhân vật khoá 🔒 + toast, cả chủ phòng · ${vp.name}`, async ({ browser }) => {
    test.setTimeout(240_000);
    const pages: Page[] = [];
    try {
      for (const name of ['Bo', 'Sua']) {
        const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        await skipTutorials(page);
        await page.goto('/?res=1');
        await page.getByTestId('register-name').fill(name);
        await page.keyboard.press('Enter');
        await waitForMaze(page);
        await page.goto('/?res=1&lobby');
        await expect(async () => {
          if (!(await page.getByTestId('lobby').isVisible())) await page.reload();
          await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 15_000 });
        }).toPass({ timeout: 90_000 });
        await expect(async () => {
          if (await page.getByTestId('net-pick-internet').isVisible()) await page.getByTestId('net-pick-internet').click();
          await expect(page.getByTestId('lobby-create')).toBeVisible({ timeout: 3_000 });
        }).toPass({ timeout: 60_000 });
        pages.push(page);
      }
      const [A, B] = pages as [Page, Page];
      await A.getByTestId('lobby-create').tap();
      await A.getByTestId('create-ok').tap();
      await expect(A.getByTestId('lobby-code')).toBeVisible();
      const code = (await A.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
      await B.getByTestId('lobby-enter-code').tap();
      for (const d of code) await B.getByTestId(`key-${d}`).tap();
      await B.getByTestId('key-ok').tap();
      await expect(B.getByTestId('lobby-code')).toBeVisible();
      await expect(A.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 10_000 });
      await A.getByTestId('lobby-start').tap();
      for (const p of pages) await p.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 60_000 });
      for (const p of pages) await p.waitForFunction(() => window.__mca!.party()?.net === 'ok', null, { timeout: 30_000 });

      // A = chủ phòng, B = khách: cả hai bị khoá như nhau.
      for (const p of pages) {
        await p.evaluate(() => window.__mca!.app.openBag());
        await p.waitForTimeout(300);
        expect(await p.evaluate(() => window.__mca!.app.store.get().screen), 'Balo không mở').toBe('playing');
        await expect(p.locator('.toast', { hasText: '🔒' })).toBeVisible();
        await p.evaluate(() => (window.__mca!.hud() as unknown as { openCharPanel(f?: boolean): void }).openCharPanel(true));
        await p.waitForTimeout(300);
        await expect(p.getByTestId('char-panel')).toHaveCount(0);
        expect(await p.evaluate(() => window.__mca!.app.autoEquipPaused()), 'tự mặc đồ tạm tắt').toBe(true);
        expect(await noScroll(p)).toBe(true);
        expect(await p.evaluate(() => !!window.__mca!.party()), 'vẫn ở tổ').toBe(true);
      }
    } finally {
      for (const p of pages) await p.context().close();
    }
  });
}
