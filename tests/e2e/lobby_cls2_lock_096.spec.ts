// K-251231-589 (AC-096-11-5/6, M7): sảnh hiện 🔒🔄 ở ghế Sát Thủ khi trong tổ có máy thiếu cờ `cls2` (host "0.9.5" giả lập = không `?cls2`); đủ cờ thì không khoá.
// Relay cục bộ (tools/lan-server.mjs, cổng ngẫu nhiên), không gọi server thật. Không cuộn dọc ở 667 / 932 / 812 sa21.
// Chạy: PW_PORT=5400 PLAYWRIGHT_BROWSERS_PATH=... npx playwright test --project=chromium --workers=1 tests/e2e/lobby_cls2_lock_096.spec.ts
import { expect, test, type Browser, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { ALL_TUTORIALS, waitForMaze, flagsBefore100 } from './helpers';

const SHOTS = process.env['SHOTS'] ?? '/Users/harry/.claude/jobs/51cfd598/tmp/c589shots';
const SIZES = [
  { name: '667', width: 667, height: 375, sa: [0, 0, 0, 0] },
  { name: '932', width: 932, height: 430, sa: [0, 0, 0, 0] },
  { name: '812sa21', width: 812, height: 375, sa: [0, 47, 21, 47] },
] as const;

let relay: LanServer;
test.beforeAll(async () => {
  relay = await startLanServer({ port: 0, host: '127.0.0.1' });
});
test.afterAll(async () => {
  await relay.close();
});

/** `cls2` bật = máy 0.9.6; tắt = máy 0.9.5 (không cờ). `assassin` chọn thẻ nghề thứ 4 (chỉ có khi `?cls2`). */
async function player(browser: Browser, name: string, size: (typeof SIZES)[number], cls2: boolean, assassin: boolean): Promise<Page> {
  const ctx = await browser.newContext({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.addInitScript((ids) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, ALL_TUTORIALS);
  await flagsBefore100(page); // màn tạo một bước, nghề mới chỉ có khi `?clsN` (giả máy bản cũ)
  await page.goto(assassin ? '/?res=1&cls2' : '/?res=1');
  if (assassin) await page.locator('.class-card').nth(3).click();
  await page.getByTestId('register-name').fill(name);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  await page.goto(`/?res=1&lobby&lan=127.0.0.1:${relay.port}${cls2 ? '&cls2' : ''}`);
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
  await page.getByTestId('net-pick-lan').click();
  await page.evaluate((sa) => (window as unknown as { __mcaSafeArea?: (...n: number[]) => void }).__mcaSafeArea?.(sa[0]!, sa[1]!, sa[2]!, sa[3]!), size.sa);
  return page;
}

for (const size of SIZES) {
  test.describe(`sảnh 🔒 cls2 · ${size.name}`, () => {
    for (const hostCls2 of [false, true]) {
      test(`host ${hostCls2 ? '0.9.6 (đủ cờ)' : '0.9.5 (thiếu cờ)'} + khách Sát Thủ mới: ${hostCls2 ? 'không khoá' : '🔒 ở ghế Sát Thủ'}, không cuộn dọc`, async ({ browser }) => {
        test.setTimeout(150_000);
        const host = await player(browser, 'Chu', size, hostCls2, false);
        await host.getByTestId('lobby-create').click();
        await host.getByTestId('create-ok').click();
        await expect(host.getByTestId('lobby-code')).toBeVisible();
        const code = (await host.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
        const guest = await player(browser, 'Bong', size, true, true);
        await guest.getByTestId(`room-card-${code}`).click();
        await expect(guest.getByTestId('lobby-code')).toBeVisible();
        await expect(guest.locator('[data-testid^="member-"][data-testid$="-hero"], [data-testid^="member-status-"]')).toHaveCount(2, { timeout: 20_000 });
        const lock = (p: Page) => p.locator('[data-testid^="member-cls2-lock-"]');
        if (hostCls2) {
          await guest.waitForTimeout(1500);
          await expect(lock(guest)).toHaveCount(0);
          await expect(lock(host)).toHaveCount(0);
          await expect(guest.locator('[data-testid^="char-cls2-lock-"]')).toHaveCount(0);
        } else {
          // K-591: thẻ nghề Sát Thủ của khách khoá 🔒 (disabled, nút ≥ 44 px); host không có thẻ khoá.
          const cardLock = guest.locator('[data-testid^="char-cls2-lock-"]');
          await expect(cardLock).toHaveCount(1, { timeout: 15_000 });
          await expect(cardLock).toBeDisabled();
          const bb = (await cardLock.boundingBox())!;
          expect(bb.width).toBeGreaterThanOrEqual(44);
          expect(bb.height).toBeGreaterThanOrEqual(44);
          await expect(host.locator('[data-testid^="char-cls2-lock-"]')).toHaveCount(0);
          for (const p of [guest, host]) {
            await expect(lock(p)).toHaveCount(1, { timeout: 15_000 });
            await expect(lock(p)).toHaveAttribute('aria-label', /Cập nhật/);
          }
          const sc = await guest.evaluate(() => ({ doc: document.documentElement.scrollHeight - innerHeight, lob: (() => { const e = document.querySelector('[data-testid="lobby"]') as HTMLElement; return e.scrollHeight - e.clientHeight; })() }));
          expect(sc.doc).toBeLessThanOrEqual(1);
          expect(sc.lob).toBeLessThanOrEqual(1);
          await guest.screenshot({ path: `${SHOTS}/lobby-lock-${size.name}.png` });
        }
        await host.context().close();
        await guest.context().close();
      });
    }
  });
}
