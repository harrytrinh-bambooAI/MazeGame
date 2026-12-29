// Helen · TC-092 R1 · 11-2 (UI): phòng 6 bé đã đủ 6 (6 máy v7 là client WebSocket thô qua relay local thật) → bé thứ 7 là trình duyệt thật (`?party6`) nhập mã → bị từ chối bằng thông báo ngắn kèm icon, không treo.
// Chạy: VITE_RELAY_URL=ws://127.0.0.1:5286/lan RELAY_PORT=5286 PW_PORT=5285 npx playwright test --project=chromium --workers=1 tests/e2e/r1_092_helen_11_2.spec.ts
import { expect, test } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze } from './helpers';

const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5286);
test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5286/lan');

test('11-2 UI: phòng 6 đủ 6 → bé thứ 7 (trình duyệt thật) bị 🚫 kèm thông báo, sảnh vẫn dùng được', async ({ browser }) => {
  test.setTimeout(300_000);
  const relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 60_000 });
  const socks: WebSocket[] = [];
  const open = (): Promise<{ ws: WebSocket; inbox: Record<string, any>[] }> =>
    new Promise((ok, fail) => {
      const ws = new WebSocket(RELAY_URL.replace('ws://127.0.0.1:5286', `ws://127.0.0.1:${RELAY_PORT}`));
      const inbox: Record<string, any>[] = [];
      ws.addEventListener('message', (e) => inbox.push(JSON.parse(String(e.data))));
      ws.addEventListener('open', () => ok({ ws, inbox }), { once: true });
      ws.addEventListener('error', () => fail(new Error('ws')), { once: true });
      socks.push(ws);
    });
  const wait = async (inbox: Record<string, any>[], t: string) => {
    for (let i = 0; i < 100; i++) {
      const m = inbox.find((x) => x.t === t);
      if (m) return m;
      await new Promise((r) => setTimeout(r, 50));
    }
    throw new Error(`không có ${t}`);
  };
  const host = await open();
  host.ws.send(JSON.stringify({ t: 'create', max: 6, v: 7 }));
  const created = await wait(host.inbox, 'created');
  for (let i = 1; i < 6; i++) {
    const c = await open();
    c.ws.send(JSON.stringify({ t: 'join', code: created.code, pin: '', v: 7 }));
    await wait(c.inbox, 'joined');
  }
  const ctx = await browser.newContext({ viewport: { width: 667, height: 375 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errs: string[] = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill('Bay');
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  await page.goto('/?res=1&lobby&party6');
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 150_000 });
  await expect(async () => {
    if (await page.getByTestId('net-pick-internet').isVisible()) await page.getByTestId('net-pick-internet').click();
    await expect(page.getByTestId('lobby-enter-code')).toBeVisible({ timeout: 3_000 });
  }).toPass({ timeout: 150_000 });
  await page.getByTestId('lobby-enter-code').tap();
  for (const d of created.code as string) await page.getByTestId(`key-${d}`).tap();
  await page.getByTestId('key-ok').tap();
  await expect(page.getByTestId('lobby-error')).toBeVisible({ timeout: 30_000 });
  const txt = ((await page.getByTestId('lobby-error').innerText()) + '|' + (await page.getByTestId('lobby-error').getAttribute('aria-label'))).trim();
  console.log('B112 thông báo bé thứ 7:', txt);
  await page.screenshot({ path: '/Users/harry/.claude/jobs/51cfd598/tmp/h369shots/11-2-seventh.png' });
  expect(txt).toMatch(/🚫|đầy/);
  await expect(page.getByTestId('lobby-code')).toHaveCount(0);
  expect(errs).toEqual([]);
  await ctx.close();
  for (const w of socks) w.close();
  await relay.close();
});
