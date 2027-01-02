// NET-PING-01: sảnh LAN hiện cột sóng + ms của TỪNG bạn (xanh/vàng/đỏ), không cuộn dọc ở 667×375 và 932×430. Ảnh ở test-results-ping/.
import { expect, test, type Browser, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';


let relay: LanServer;
test.beforeAll(async () => {
  relay = await startLanServer({ port: 0, host: '127.0.0.1' });
});
test.afterAll(async () => {
  await relay.close();
});

const url = () => `/?res=1&lobby&lan=127.0.0.1:${relay.port}`;

async function player(browser: Browser, name: string, size: { width: number; height: number }): Promise<Page> {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await submitCreate(page);
  await waitForMaze(page);
  await page.goto(url());
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
  await page.getByTestId('net-pick-lan').click();
  return page;
}

test('sảnh hiện ping từng bạn: số ms thật, màu theo mức, không cuộn dọc', async ({ browser }) => {
  test.setTimeout(120_000);
  const a = await player(browser, 'Bơ', { width: 667, height: 375 });
  await a.getByTestId('lobby-create').tap();
  await a.getByTestId('create-ok').tap(); // ROOM-LOCK-01
  await expect(a.getByTestId('lobby-code')).toBeVisible();
  const code = (await a.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  const b = await player(browser, 'Sữa', { width: 932, height: 430 });
  await b.getByTestId(`room-card-${code}`).tap();
  await expect(b.getByTestId('lobby-code')).toBeVisible();
  for (const [p, w, h] of [[a, 667, 375], [b, 932, 430]] as const) {
    for (const seat of [0, 1]) {
      const el = p.getByTestId(`member-ping-${seat}`);
      await expect(el).toBeVisible({ timeout: 20_000 });
      await expect(el).toHaveAttribute('data-level', /^(good|fair|bad)$/, { timeout: 20_000 });
      expect(Number(await el.getAttribute('data-ms'))).toBeGreaterThanOrEqual(0);
    }
    const sh = await p.evaluate(() => {
      const l = document.querySelector<HTMLElement>('[data-testid="lobby"]')!;
      return { sh: l.scrollHeight, ch: l.clientHeight };
    });
    expect(sh.sh).toBeLessThanOrEqual(sh.ch + 1);
    await p.screenshot({ path: `test-results-ping/lobby-${w}x${h}.png` });
  }
});
