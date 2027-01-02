// K-251230-499 · BUG-093-D2-L2-01: máy KHÁCH cũng phải thấy dấu vai `role-mark` trong «Hai Đèn» qua relay LAN cục bộ (2 trình duyệt riêng).
// Spec cũ dựng trên 1 trang nên không bắt được: World khách không bật `coopQuests` → không có dấu vai.
// Chạy: VITE_RELAY_URL=ws://127.0.0.1:5309/lan RELAY_PORT=5309 PW_PORT=5308 npx playwright test --workers=1 tests/e2e/role_mark_relay_093.spec.ts
const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5309);
test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5309/lan');
import { expect, test, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze, submitCreate, pickMode } from './helpers';

const VPS = [
  { name: '667x375', width: 667, height: 375 },
  { name: '932x430', width: 932, height: 430 },
  { name: '812x375', width: 812, height: 375 },
];

// Một relay cho cả file (mở/đóng lại cùng cổng giữa các ca làm ca thứ hai kẹt «Đang tải…»).
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => {
  relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000 });
});
test.afterAll(async () => {
  await relay.close();
});

for (const vp of VPS) {
  test(`Hai Đèn · cả chủ phòng lẫn khách đều thấy role-mark · ${vp.name}`, async ({ browser }) => {
    test.setTimeout(240_000);
    const pages: Page[] = [];
    try {
      for (const name of ['Bo', 'Sua']) {
        const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        await skipTutorials(page);
        await page.goto('/?res=1');
        await page.getByTestId('register-name').fill(name);
        await submitCreate(page);
        await waitForMaze(page);
        await page.goto('/?res=1&lobby&coop');
        await expect(async () => {
          if (!(await page.getByTestId('lobby').isVisible())) await page.reload(); // tải app đôi khi kẹt «Đang tải…» khi máy bận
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
      await A.getByTestId('lobby-pick').tap();
      await expect(A.getByTestId('mode-card-coop')).toBeVisible({ timeout: 10_000 });
      await A.getByTestId('mode-cancel').tap();
      await pickMode(A, 'coop');
      await A.getByTestId('lobby-start').tap();
      for (const p of pages) await p.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 60_000 });
      for (const p of pages) await p.waitForFunction(() => window.__mca!.party()?.net === 'ok', null, { timeout: 30_000 });

      // Cờ coopQuests phải bật ở CẢ HAI World (khách là World phản chiếu).
      for (const p of pages) expect(await p.evaluate(() => window.__mca!.maze()!.world.coopQuests)).toBe(true);
      // Ghế 0 giữ cửa, ghế 1 thắp đèn (coop_forest: 2 bước, 1 vai mỗi bước).
      const roles = ['hold_door', 'light'];
      for (const [i, p] of pages.entries()) {
        const mark = p.getByTestId('role-mark');
        await expect(mark, `ghế ${i} phải thấy role-mark`).toHaveCount(1, { timeout: 15_000 });
        await expect(mark).toHaveAttribute('data-role', roles[i]!);
        await expect(mark.locator(`[data-frame="role_${roles[i]}"]`)).toHaveCount(1); // US-103H mục 4: hình huy hiệu thu nhỏ
      }
      // BUG-093-D2-L2-02 · PD-619: thẻ «Hai Đèn» ở Nhật ký có đúng 1 🎁, không số, không ⭐/🪙.
      await A.evaluate(() => (window.__mca!.hud() as unknown as { openQuestBoard(): void }).openQuestBoard());
      const card = A.getByTestId('quest-story').filter({ hasText: 'Hai Đèn' });
      await expect(card.getByTestId('quest-reward')).toHaveText('🎁');
    } finally {
      for (const p of pages) await p.context().close(); // đóng hẳn 2 trình duyệt: ván cũ còn chạy ngầm làm ca sau kẹt «Đang tải…»
    }
  });
}
