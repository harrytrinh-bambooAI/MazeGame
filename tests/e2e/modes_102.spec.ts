// K-260101-60 · Chế độ phòng: đổi chủ và đội trưởng tải lại không về 🌀.
// Chạy: PW_PORT=5486 npx playwright test --project=chromium --workers=1 tests/e2e/modes_102.spec.ts
import { expect, test, type Browser, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { ALL_TUTORIALS, waitForMaze } from './helpers';

let relay: LanServer;
test.beforeAll(async () => {
  relay = await startLanServer({ port: 0, host: '127.0.0.1' });
});
test.afterAll(async () => {
  await relay.close();
});

async function player(browser: Browser, name: string, size: { width: number; height: number }, extra = '') {
  const ctx = await browser.newContext({ viewport: size, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.addInitScript((ids) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, [...ALL_TUTORIALS, 'partyHelp', 'partyRevive']);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  await openLobby(page, extra);
  return page;
}
async function openLobby(page: Page, extra: string) {
  await page.goto(`/?res=1&lobby&nocount&lan=127.0.0.1:${relay.port}${extra}`);
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 60_000 });
  await page.getByTestId('net-pick-lan').click();
}
async function room(browser: Browser, extra = '') {
  const A = await player(browser, 'Bơ', { width: 667, height: 375 }, extra);
  const B = await player(browser, 'Sữa', { width: 932, height: 430 }, extra);
  await A.getByTestId('lobby-create').tap();
  await A.getByTestId('create-ok').tap();
  const code = (await A.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  await B.getByTestId(`room-card-${code}`).click();
  await expect(B.getByTestId('lobby-code')).toBeVisible();
  await expect(A.getByTestId('lobby-start')).toBeEnabled({ timeout: 15_000 });
  await expect(B.getByTestId('lobby-follow')).toHaveAttribute('data-region', 'forest');
  return { A, B };
}
const checked = (p: Page, id: string) => expect(p.getByTestId(id)).toHaveAttribute('aria-checked', 'true');
test('đổi chủ: chủ chọn 📜 rồi rời → chủ mới vẫn 📜; 🔦 cũng giữ', async ({ browser }) => {
  test.setTimeout(400_000);
  const { A, B } = await room(browser);
  await A.getByTestId('lobby-mode-story').tap();
  await expect(B.getByTestId('lobby-follow')).toHaveAttribute('data-mode', 's');
  await A.getByTestId('lobby-leave').tap();
  await expect(B.getByTestId('lobby-modes')).toBeVisible({ timeout: 30_000 });
  await checked(B, 'lobby-mode-story');
  await B.waitForTimeout(1500);
  await checked(B, 'lobby-mode-story');
});

test('đổi chủ khi đang 🔦 Hai Đèn: chủ mới vẫn 🔦', async ({ browser }) => {
  test.setTimeout(400_000);
  const { A, B } = await room(browser, '&coop');
  const C = await player(browser, 'Kem', { width: 667, height: 375 }, '&coop');
  const code = (await A.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  await C.getByTestId(`room-card-${code}`).click();
  await expect(C.getByTestId('lobby-code')).toBeVisible();
  await A.getByTestId('lobby-coop-quest').tap();
  await checked(A, 'lobby-coop-quest');
  await B.waitForTimeout(1000);
  await A.getByTestId('lobby-leave').tap();
  await expect(B.getByTestId('lobby-modes')).toBeVisible({ timeout: 30_000 });
  await checked(B, 'lobby-coop-quest');
});

test('đội trưởng tải lại ở sảnh rồi Về đội: vẫn 📜', async ({ browser }) => {
  test.setTimeout(400_000);
  const { A, B } = await room(browser);
  await A.getByTestId('lobby-mode-story').tap();
  await expect(B.getByTestId('lobby-follow')).toHaveAttribute('data-mode', 's');
  await openLobby(A, '');
  await A.getByTestId('lobby-rejoin').tap();
  await expect(A.getByTestId('lobby-code')).toBeVisible();
  await checked(A, 'lobby-mode-story');
  await A.waitForTimeout(1500);
  await checked(A, 'lobby-mode-story');
  await expect(B.getByTestId('lobby-follow')).toHaveAttribute('data-mode', 's');
});

// AC-102A-5-5 · PD-893: rời phòng rồi tạo phòng mới thì chọn sẵn 🌀 (M-3).
test('khách theo 📜 rồi rời, tự tạo phòng: 🌀; đội trưởng rời rồi tạo lại cũng 🌀', async ({ browser }) => {
  test.setTimeout(900_000);
  const { A, B } = await room(browser);
  await A.getByTestId('lobby-mode-story').tap();
  await expect(B.getByTestId('lobby-follow')).toHaveAttribute('data-mode', 's');
  for (const p of [B, A]) {
    // Khách phải xác nhận; nút ✔ tự tắt sau 4 s nên bấm cả hai ngay trong trang (máy tải cao).
    if (p === B)
      await p.getByTestId('lobby-leave').evaluate(async (b: HTMLElement) => {
        b.click();
        await new Promise((r) => setTimeout(r, 200));
        document.querySelector<HTMLElement>('[data-testid="lobby-leave-yes"]')!.click();
      });
    else await p.getByTestId('lobby-leave').tap();
    await p.getByTestId('lobby-create').tap();
    await p.getByTestId('create-ok').tap();
    await expect(p.getByTestId('lobby-code')).toBeVisible();
    await checked(p, 'lobby-mode-free');
    await p.waitForTimeout(1000);
    await checked(p, 'lobby-mode-free');
  }
});
