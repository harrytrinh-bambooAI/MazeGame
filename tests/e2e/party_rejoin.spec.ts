// K-260101-119 (TECH-101 G2, PD-821): tổ đủ 3, một bé rời hẳn, bé mới vào bằng mã → đội trưởng ➕ → vào đúng chỗ. Trước khi sửa: bé mới chờ ⏳ tới hết ván.
// Relay cục bộ trong tiến trình (KHÔNG dùng relay Fly): VITE_RELAY_URL=ws://127.0.0.1:5485/lan RELAY_PORT=5485 PW_PORT=5486 npx playwright test --project=chromium --workers=1 tests/e2e/party_rejoin
// Ảnh: test-results-rejoin/.
const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5485);
test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5485/lan');
import { mkdirSync } from 'node:fs';
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze } from './helpers';

mkdirSync('test-results-rejoin', { recursive: true });
type P = { ctx: BrowserContext; page: Page };
const SLOW = { timeout: 180_000 };

for (const { w, h } of [{ w: 667, h: 375 }, { w: 932, h: 430 }]) {
  test(`${w}x${h}: bé rời hẳn → bé mới vào bằng mã, được mời vào đúng chỗ`, async ({ browser }) => {
    test.setTimeout(1_500_000);
    const relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 60_000 });
    const errors: string[] = [];
    async function lobbyOf(b: Browser, name: string, strong = false): Promise<P> {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
      await skipTutorials(page);
      await page.goto('/?res=1');
      await page.getByTestId('register-name').fill(name, SLOW);
      await page.keyboard.press('Enter');
      await waitForMaze(page);
      if (strong) await page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('movung'); await app.runCheat('level 12'); })()`);
      await page.goto('/?res=1&lobby');
      await expect(page.getByTestId('lobby')).toBeVisible(SLOW);
      await expect(async () => {
        if (await page.getByTestId('net-pick-internet').isVisible()) await page.getByTestId('net-pick-internet').click();
        await expect(page.getByTestId('lobby-create')).toBeVisible({ timeout: 5_000 });
      }).toPass(SLOW);
      return { ctx, page };
    }
    const joinCode = async (p: Page, code: string) => {
      await p.getByTestId('lobby-enter-code').tap(SLOW);
      for (const d of code) await p.getByTestId(`key-${d}`).tap();
      await p.getByTestId('key-ok').tap();
      await expect(p.getByTestId('lobby-code')).toBeVisible(SLOW);
    };
    const inMaze = (p: Page) => p.waitForFunction(() => !!window.__mca?.maze() && !!window.__mca.party(), null, SLOW);
    /** Theo chỗ: tên trên đầu · còn trong ván. */
    const team = (p: Page) =>
      p.evaluate(() => {
        const m = window.__mca!.maze()!;
        const app = window.__mca!.app as unknown as { party: { info: { profiles: ({ n?: string } | null)[] } } };
        return m.world.heroes.map((x, i) => (x.removed ? 'rời' : (app.party.info.profiles[i]?.n ?? '?')));
      });

    const A = await lobbyOf(browser, 'Bo', true);
    const B = await lobbyOf(browser, 'Sua');
    const C = await lobbyOf(browser, 'Kem');
    // Bé mới mở sảnh TRƯỚC khi vào ván (trang nạp khi hai máy đang vẽ mê cung quá chậm trên máy bận); chỉ nhập mã sau khi Kem rời.
    const D = await lobbyOf(browser, 'Na');
    await A.page.getByTestId('lobby-create').tap();
    await A.page.getByTestId('create-ok').tap();
    await expect(A.page.getByTestId('lobby-code')).toBeVisible(SLOW);
    const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
    await joinCode(B.page, code);
    await joinCode(C.page, code);
    await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', SLOW);
    await A.page.waitForTimeout(2000); // đủ hello của cả ba
    await A.page.getByTestId('lobby-start').tap();
    for (const p of [A, B, C]) await inMaze(p.page);
    await expect.poll(() => team(A.page), SLOW).toEqual(['Bo', 'Sua', 'Kem']);

    // Kem rời hẳn (về màn chọn người chơi), rồi một bé mới (Na) vào bằng mã.
    await C.page.evaluate(() => (window.__mca!.app as unknown as { quitToTitle(): Promise<void> }).quitToTitle());
    await C.ctx.close();
    await expect.poll(() => team(A.page), SLOW).toEqual(['Bo', 'Sua', 'rời']);
    await joinCode(D.page, code);
    await A.page.waitForTimeout(6000); // hello của Na tới đội trưởng
    await D.page.screenshot({ path: `test-results-rejoin/1-cho-${w}x${h}.png` });
    await A.page.screenshot({ path: `test-results-rejoin/2-doi-truong-${w}x${h}.png` });
    const invite = A.page.locator('[data-testid^="party-invite-"]');
    await expect(invite, 'đội trưởng phải có nút ➕ (trước khi sửa: không có, Na chờ ⏳ tới hết ván)').toHaveCount(1, { timeout: 15_000 });
    const box = (await invite.boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
    await invite.tap();
    await D.page.getByTestId('req-accept').tap(SLOW);
    await inMaze(D.page);
    for (const p of [A, B, D]) {
      await expect.poll(() => team(p.page), SLOW).toEqual(['Bo', 'Sua', 'Na']);
      expect(await p.page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight)).toBe(true);
    }
    await A.page.waitForTimeout(4000);
    for (const [p, n] of [[A, 'A'], [B, 'B'], [D, 'Na']] as const) await p.page.screenshot({ path: `test-results-rejoin/3-vao-${n}-${w}x${h}.png` });
    expect(errors).toEqual([]);
    for (const p of [A, B, D]) await p.ctx.close();
    await relay.close();
  });
}
