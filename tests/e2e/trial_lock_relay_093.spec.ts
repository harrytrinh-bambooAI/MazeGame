// K-251230-509 · BUG-093-D2-L3-01 (PD-620): bé ở tổ ≥ 2 bé thấy Thử Luyện bị khoá 🔒; bấm không tách tổ (`party` vẫn true). Kèm trạm vùng (lối một mình khác).
// Chạy: VITE_RELAY_URL=ws://127.0.0.1:5309/lan RELAY_PORT=5309 PW_PORT=5308 npx playwright test --workers=1 tests/e2e/trial_lock_relay_093.spec.ts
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


for (const coop of [false, true]) {
  for (const vp of VPS) {
    test(`tổ ${coop ? 'Hai Đèn' : 'thường'} · trial-go khoá 🔒, bấm không tách tổ · ${vp.name}`, async ({ browser }) => {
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
          await page.goto(`/?res=1&lobby${coop ? '&coop' : ''}`);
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
        if (coop) {
          await A.getByTestId('lobby-pick').tap();
      await expect(A.getByTestId('mode-card-coop')).toBeVisible({ timeout: 10_000 });
      await A.getByTestId('mode-cancel').tap();
          await pickMode(A, 'coop');
        }
        await A.getByTestId('lobby-start').tap();
        for (const p of pages) await p.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 60_000 });
        for (const p of pages) await p.waitForFunction(() => window.__mca!.party()?.net === 'ok', null, { timeout: 30_000 });

        // Bé A: cấp 10 + cờ Thử Luyện bật (cheats), mở Nhật ký ván.
        await A.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); app.content.talents.live = true; app.content.talents.earnLive = true; await app.runCheat('level 10'); })()`);
        const levelOf = (p: Page) => p.evaluate(() => window.__mca!.app.store.get().levelId);
        const before = await levelOf(A);
        await A.evaluate(() => (window.__mca!.hud() as unknown as { openQuestBoard(): void }).openQuestBoard());
        await A.getByTestId(/^trial-[a-z]+-10$/).click();
        const go = A.getByTestId('trial-go');
        await expect(go).toBeVisible();
        await expect(go).toBeDisabled();
        await expect(go).toHaveAttribute('data-locked', '1');
        expect(await go.textContent()).toBe('🔒');
        await go.dispatchEvent('click');
        await A.waitForTimeout(1500);
        await expect(A.getByTestId('talent-trial-warn')).toHaveCount(0);
        expect(await levelOf(A)).toBe(before);
        for (const p of pages) expect(await p.evaluate(() => !!window.__mca!.party()), 'vẫn ở tổ').toBe(true);

        // Trạm vùng (lối một mình khác): ở tổ thì không mở.
        await A.evaluate(() => window.__mca!.app.closeStation?.());
        await A.evaluate(() => window.__mca!.app.openStation('bear'));
        expect(await A.evaluate(() => window.__mca!.app.store.get().screen)).not.toBe('station');
        expect(await A.evaluate(() => !!window.__mca!.party())).toBe(true);
      } finally {
        for (const p of pages) await p.context().close();
      }
    });
  }
}
