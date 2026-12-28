// Chụp bằng chứng 0.8.1 ở khổ 1440×900 (web máy tính): làng chung 2 máy, tổ đội, thẻ bạn, giao dịch. Chỉ thêm page.screenshot, dùng lại cách dựng của party_village/trade_window.
// Chạy: VITE_RELAY_URL=ws://127.0.0.1:5364/lan RELAY_PORT=5364 PW_PORT=5363 EVID_OUT=<thư mục> npx playwright test tests/e2e/evid081 --project=chromium --workers=1
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze } from './helpers';

const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5364);
const OUT = process.env['EVID_OUT'] ?? 'test-results-evid081';
test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5364/lan (cùng cổng relay)');

const W = 1440;
const H = 900;
type P = { ctx: BrowserContext; page: Page };
const ev = <T,>(p: Page, body: string) => p.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const shot = (p: Page, name: string, who: string) => p.screenshot({ path: `${OUT}/${name}-${W}x${H}-${who}.png` });
const levelId = (page: Page) => page.evaluate(() => window.__mca!.maze()?.world.level.id as string | undefined);
const GRANT_A = "{ gold: 100, items: [{ templateId: 'forest_helmet', level: 1, rarity: 'rare' }] }";
const GRANT_B = "{ gold: 2000, items: [{ templateId: 'forest_armor', level: 1, rarity: 'common' }] }";

async function lobbyOf(browser: Browser, name: string, strong: boolean, grant: string): Promise<P> {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true });
  const page = await ctx.newPage();
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  if (strong) await page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('movung'); await app.runCheat('level 12'); })()`);
  await ev(page, `await app.cmd('dev.grant', ${grant});`);
  await page.goto('/?res=1&lobby');
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
  await expect(async () => {
    if (await page.getByTestId('net-pick-internet').isVisible()) await page.getByTestId('net-pick-internet').click();
    await expect(page.getByTestId('lobby-create')).toBeVisible({ timeout: 3_000 });
  }).toPass({ timeout: 60_000 });
  return { ctx, page };
}

test('1440x900: làng chung 2 máy → tổ đội → thẻ bạn → giao dịch đủ bước', async ({ browser }) => {
  test.setTimeout(300_000);
  const relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 60_000 });
  const A = await lobbyOf(browser, 'Bo', true, GRANT_A);
  const B = await lobbyOf(browser, 'Sua', false, GRANT_B);
  // Tổ đội: A tạo phòng, B nhập mã vào đội.
  await A.page.getByTestId('lobby-create').tap();
  await A.page.getByTestId('create-ok').tap();
  await expect(A.page.getByTestId('lobby-code')).toBeVisible();
  const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  await shot(A.page, 'party-1-room-created', 'A');
  await B.page.getByTestId('lobby-enter-code').tap();
  for (const d of code) await B.page.getByTestId(`key-${d}`).tap();
  await B.page.getByTestId('key-ok').tap();
  await expect(B.page.getByTestId('lobby-code')).toBeVisible();
  await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 10_000 });
  await shot(A.page, 'party-2-joined', 'A');
  await shot(B.page, 'party-2-joined', 'B');
  await A.page.getByTestId('lobby-start').tap();
  for (const p of [A, B]) await p.page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 60_000 });
  for (const p of [A, B]) await p.page.waitForFunction(() => !!window.__mca!.party() && window.__mca!.party()!.net !== 'closed', null, { timeout: 30_000 });
  await shot(A.page, 'party-3-ingame', 'A');
  await shot(B.page, 'party-3-ingame', 'B');
  // Về làng chung.
  await A.page.evaluate(`(() => { const m = window.__mca.maze(); m.finished = true; m.partyEnded = true; m.hostLink?.end('win'); return window.__mca.app.completeLevel(); })()`);
  for (const p of [A, B]) await expect(p.page.getByTestId('victory')).toBeVisible({ timeout: 30_000 });
  await A.page.getByTestId('victory-village').tap();
  for (const p of [A, B]) await expect.poll(() => levelId(p.page), { timeout: 40_000 }).toBe('village');
  for (const p of [A, B]) await p.page.waitForFunction(() => !!window.__mca!.party() && window.__mca!.party()!.net !== 'closed', null, { timeout: 30_000 });
  await A.page.waitForTimeout(1500);
  await shot(A.page, 'village-1-shared', 'A');
  await shot(B.page, 'village-1-shared', 'B');
  // Thẻ bạn (chạm hero B trên máy A).
  const heroPoint = (page: Page, seat: number) =>
    page.evaluate((sd) => {
      const m = window.__mca!.maze() as any;
      const b = m.heroViews[sd].sprite.getBounds();
      const cam = m.cameras.main;
      const r = (m.game.canvas as HTMLCanvasElement).getBoundingClientRect();
      return { x: r.left + ((b.centerX - cam.worldView.x) * cam.zoom * r.width) / cam.width, y: r.top + ((b.centerY - cam.worldView.y) * cam.zoom * r.height) / cam.height };
    }, seat);
  await expect(async () => {
    if (!(await A.page.getByTestId('pcard').count())) {
      const p = await heroPoint(A.page, 1);
      await A.page.touchscreen.tap(p.x, p.y);
    }
    await expect(A.page.getByTestId('pcard')).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 20_000 });
  await expect(A.page.getByTestId('pcard-power')).toBeVisible({ timeout: 6_000 });
  await shot(A.page, 'infocard-1-card', 'A');
  await A.ctx.close();
  await B.ctx.close();
  await relay.close();
});

// Giao dịch đủ bước theo luồng sảnh (như trade_window): mỗi bên đặt đồ + vàng, khóa, đếm 10 s, xong.
test('1440x900: giao dịch đủ bước (mở, đặt đồ + vàng, khóa, đếm 10 s, xong)', async ({ browser }) => {
  test.setTimeout(300_000);
  const relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 });
  const mk = async (name: string, grant: string): Promise<P> => {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true });
    const page = await ctx.newPage();
    await skipTutorials(page);
    await page.goto('/?res=1');
    await page.getByTestId('register-name').fill(name);
    await page.keyboard.press('Enter');
    await waitForMaze(page);
    await ev(page, `await app.cmd('dev.grant', ${grant});`);
    await page.goto('/?res=1&lobby');
    await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
    await page.getByTestId('net-pick-internet').click();
    await expect(page.getByTestId('conn-ping')).toContainText('ms', { timeout: 15_000 });
    return { ctx, page };
  };
  const A = await mk('Bo', GRANT_A);
  const B = await mk('Sua', GRANT_B);
  await A.page.getByTestId('lobby-create').tap();
  await A.page.getByTestId('create-ok').tap();
  await expect(A.page.getByTestId('lobby-code')).toBeVisible();
  const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  await B.page.getByTestId('lobby-enter-code').tap();
  for (const d of code) await B.page.getByTestId(`key-${d}`).tap();
  await B.page.getByTestId('key-ok').tap();
  await expect(B.page.getByTestId('lobby-code')).toBeVisible({ timeout: 15_000 });
  await expect(A.page.locator('[data-testid^="trade-open-"]')).toHaveCount(1, { timeout: 15_000 });
  await A.page.locator('[data-testid^="trade-open-"]').first().tap();
  await expect(B.page.getByTestId('req-accept')).toBeVisible({ timeout: 15_000 });
  await shot(B.page, 'trade-1-request', 'B');
  await B.page.getByTestId('req-accept').tap();
  for (const p of [A, B]) await expect(p.page.getByTestId('trade-window')).toBeVisible({ timeout: 15_000 });
  await shot(A.page, 'trade-2-empty', 'A');
  await shot(B.page, 'trade-2-empty', 'B');
  const put = async (p: Page, filter: number) => {
    await p.locator('[data-testid^="trade-my-slot-"][aria-label="Thêm đồ"]').first().tap();
    await expect(p.getByTestId('trade-picker')).toBeVisible();
    await p.getByTestId(`pick-filter-${filter}`).tap();
    await p.locator('[data-testid^="pick-item-"]:not([aria-disabled="true"])').first().tap();
    await expect(p.getByTestId('trade-picker')).toHaveCount(0);
  };
  const gold = async (p: Page, digits: number[]) => {
    await p.getByTestId('trade-my-gold').tap();
    for (const d of digits) await p.getByTestId(`key-${d}`).tap();
    await p.getByTestId('key-ok').tap();
    await expect(p.getByTestId('trade-keypad')).toHaveCount(0);
  };
  await put(A.page, 1);
  await gold(A.page, [3, 0]);
  await put(B.page, 2);
  await gold(B.page, [5, 0]);
  await expect(A.page.getByTestId('trade-your-gold')).toHaveAttribute('aria-label', 'Vàng của bạn 50');
  await shot(A.page, 'trade-3-items-gold', 'A');
  await shot(B.page, 'trade-3-items-gold', 'B');
  await A.page.getByTestId('trade-confirm').tap();
  await expect(B.page.getByTestId('trade-your-state')).toHaveAttribute('aria-label', 'đã khóa');
  await shot(A.page, 'trade-4-locked', 'A');
  await shot(B.page, 'trade-4-locked', 'B');
  await B.page.getByTestId('trade-confirm').tap();
  await expect(A.page.getByTestId('trade-count')).toBeVisible({ timeout: 10_000 });
  await expect(B.page.getByTestId('trade-count')).toBeVisible({ timeout: 10_000 });
  await shot(A.page, 'trade-5-count10s', 'A');
  await shot(B.page, 'trade-5-count10s', 'B');
  await expect(A.page.getByTestId('trade-result')).toHaveAttribute('data-res', 'ok', { timeout: 25_000 });
  await expect(B.page.getByTestId('trade-result')).toHaveAttribute('data-res', 'ok', { timeout: 25_000 });
  await shot(A.page, 'trade-6-done', 'A');
  await shot(B.page, 'trade-6-done', 'B');
  await A.ctx.close();
  await B.ctx.close();
  await relay.close();
});
