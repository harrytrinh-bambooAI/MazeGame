// Helen (QT-1) · TC-041 đợt 2 · P17b: công tắc Internet TẮT/BẬT (PARTY-17-1-2) — vào sảnh qua chip Chơi cùng ở Hành trình
import { test, type Page } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { ev, expect, rec, shot, sleep, waitForMaze, WS_SCRIPT, SA, PHONE, PICK_SCRIPT } from './common';
import { skipTutorials } from '../../../../tests/e2e/helpers';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000 }); });
test.afterAll(async () => { await relay.close(); });
test('P17b công tắc Internet', async ({ browser }) => {
  test.setTimeout(400_000);
  for (const on of [true, false]) {
    const ctx = await browser.newContext({ viewport: PHONE, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.addInitScript(PICK_SCRIPT);
    await ctx.addInitScript(WS_SCRIPT);
    const page: Page = await ctx.newPage(); await skipTutorials(page);
    await page.route('**/lan/ping', (r) => r.fulfill({ status: 204 }));
    await page.goto('/?res=1'); await page.getByTestId('register-name').fill('Bơ'); await page.keyboard.press('Enter'); await waitForMaze(page);
    await page.evaluate((s) => (window as any).__mcaSafeArea(s.t, s.r, s.b, s.l), SA);
    await ev(page, `app.updateSettings({ internetPlay: ${on} }); app.openJourneys();`);
    await expect(page.getByTestId('journey-party')).toBeVisible({ timeout: 20_000 });
    await page.getByTestId('journey-party').tap();
    await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 20_000 });
    await sleep(3500);
    const radios = await page.locator('[data-testid^="lobby-path-"]').evaluateAll((e) => e.map((x) => [(x as HTMLElement).dataset.testid, (x as HTMLButtonElement).disabled]));
    const urls: string[] = await page.evaluate(() => (window as any).__ws.map((w: WebSocket) => w.url));
    const dom = await page.evaluate(() => ({ kind: document.querySelector('[data-testid=lobby-kind]')?.getAttribute('data-kind') ?? null, create: !!document.querySelector('[data-testid=lobby-create]'), offline: !!document.querySelector('[data-testid=lobby-offline]'), ping: document.querySelector('[data-testid=conn-ping]')?.textContent ?? null }));
    await shot({ page } as any, `TC-PARTY-17-1-2_${on ? 'BAT' : 'TAT'}-667x375`);
    const relayHits = urls.filter((u) => u.includes(`:${RELAY_PORT}/`) && !u.includes('/lan?lan'));
    rec(on ? 'TC-PARTY-17-1-2·BẬT (đối chứng)' : 'TC-PARTY-17-1-2', on ? (urls.length > 0 ? 'Pass' : 'Fail') : relayHits.length === 0 ? 'Pass*' : 'Fail',
      `công tắc ${on ? 'BẬT' : 'TẮT'}: sảnh ${JSON.stringify(dom)}; nút đường nối ${JSON.stringify(radios)}; WebSocket đã mở tới relay Internet: ${relayHits.length} (${urls.join(' ') || 'không có'})${on ? '' : '; (TC viết nút Internet "mờ"; thực tế không có nút riêng — sảnh dùng LAN khi có, không kết nối relay)'}`,
      `Docs/qa/tc041-run3/TC-PARTY-17-1-2_${on ? 'BAT' : 'TAT'}-667x375.png`);
    await ctx.close();
  }
});
