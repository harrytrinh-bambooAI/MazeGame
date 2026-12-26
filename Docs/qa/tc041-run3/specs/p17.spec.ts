// Helen (QT-1) · TC-041 đợt 2 · P17: công tắc Internet (17-1-2), LAN còn chạy (20-3-1, 17-2-4), chip 👥 (22-7-1/2)
import { test, type Page } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { startLanServer } from '../../../../tools/lan-server.mjs';
import { chk, ev, expect, markShot, newPlayer, rec, shot, sleep, tap, typeCode, waitForMaze, PHONE, PHONE_L, SA, WS_SCRIPT, PICK_SCRIPT } from './common';
import { skipTutorials } from '../../../../tests/e2e/helpers';

const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
let lan: Awaited<ReturnType<typeof startLanServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 }); lan = await startLanServer({ port: 0, host: '127.0.0.1' }); });
test.afterAll(async () => { await relay.close(); await lan.close(); });

async function reg(browser: any, name: string, size = PHONE, extra = '') {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript(PICK_SCRIPT);
  await ctx.addInitScript(WS_SCRIPT); if (extra) await ctx.addInitScript(extra);
  const page: Page = await ctx.newPage(); await skipTutorials(page);
  await page.goto('/?res=1'); await page.getByTestId('register-name').fill(name); await page.keyboard.press('Enter'); await waitForMaze(page);
  await page.evaluate((s) => (window as any).__mcaSafeArea(s.t, s.r, s.b, s.l), SA);
  return { ctx, page };
}
const wsUrls = (p: Page) => p.evaluate(() => (window as any).__ws.map((w: WebSocket) => w.url));

test('P17 công tắc Internet + LAN', async ({ browser }) => {
  test.setTimeout(600_000);
  // 17-1-2: giả lập có cả LAN cùng nguồn (ping 204) và Internet (VITE_RELAY_URL)
  for (const on of [true, false]) {
    const { ctx, page } = await reg(browser, 'Bơ');
    await page.route('**/lan/ping', (r) => r.fulfill({ status: 204 }));
    await ev(page, `app.updateSettings({ internetPlay: ${on} });`);
    await page.goto('/?res=1&lobby');
    await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
    await sleep(2500);
    const radios = await page.locator('[data-testid^="lobby-path-"]').evaluateAll((e) => e.map((x) => (x as HTMLElement).dataset.testid));
    const urls = await wsUrls(page);
    await shot(page, `TC-PARTY-17-1-2_${on ? 'BAT' : 'TAT'}-667x375`);
    if (on) rec('TC-PARTY-17-1-2·BẬT (đối chứng)', radios.includes('lobby-path-internet') ? 'Pass' : 'Fail', `công tắc BẬT + LAN ping 204: nút đường nối = ${radios.join(',')}; ws: ${urls.join(' ')}`);
    else {
      const relayHits = urls.filter((u: string) => u.includes(`:${RELAY_PORT}`));
      const inet = radios.includes('lobby-path-internet');
      rec('TC-PARTY-17-1-2', !inet && relayHits.length === 0 ? 'Pass*' : 'Fail', `công tắc TẮT: nút Internet ${inet ? 'còn hiện' : 'KHÔNG hiện (ẩn hẳn, TC viết "mờ")'}; nút đường nối=${radios.join(',') || 'không'}; kết nối WebSocket tới relay Internet: ${relayHits.length}; ws đã mở: ${urls.join(' ') || 'không'}`, 'Docs/qa/tc041-run3/TC-PARTY-17-1-2_TAT-667x375.png');
    }
    await ctx.close();
  }
  // 20-3-1 + 17-2-4: LAN thật (lan-server) trong khi relay Internet có thể không dùng
  const A = await reg(browser, 'Bơ'); const B = await reg(browser, 'Sữa', PHONE_L);
  const ULAN = `/?res=1&lobby&lan=127.0.0.1:${lan.port}`;
  await A.page.goto(ULAN); await B.page.goto(ULAN);
  await chk('TC-PARTY-20-3-1', async () => {
    await expect(A.page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
    await expect(A.page.getByTestId('lobby-kind')).toHaveAttribute('data-kind', 'lan', { timeout: 15_000 });
    await expect(A.page.getByTestId('lobby-offline')).toHaveCount(0);
    await tap(A.page, 'lobby-create'); await expect(A.page.getByTestId('lobby-code')).toBeVisible({ timeout: 15_000 });
    const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
    await expect(B.page.getByTestId('lobby-kind')).toHaveAttribute('data-kind', 'lan', { timeout: 15_000 });
    await typeCode({ page: B.page } as any, code);
    await expect(B.page.getByTestId('lobby-code')).toBeVisible({ timeout: 15_000 });
    await expect(A.page.locator('[data-testid^="member-"][data-away]')).toHaveCount(2, { timeout: 15_000 });
    await shot(A.page, 'TC-PARTY-20-3-1_A-667x375');
    rec('INFO-LAN-code', 'Pass', `mã LAN ${code}`);
    expect(code).toMatch(/^\d{4}$/);
    return `?lan=127.0.0.1:${lan.port}: không kẹt 📶✖; A tạo phòng mã ${code} (4 số), B cùng mạng gõ mã vào được, A thấy 2 bé`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-20-3-1_A-667x375.png');
  await A.ctx.close(); await B.ctx.close();
  // 17-2-4: LAN 4 số / Internet 6 số, gõ 4 số ở ô Internet
  {
    const { ctx, page } = await reg(browser, 'Kem');
    await page.goto('/?res=1&lobby');
    await expect(page.getByTestId('lobby-kind')).toHaveAttribute('data-kind', 'internet', { timeout: 30_000 });
    await expect(page.getByTestId('conn-ping')).toContainText('ms', { timeout: 20_000 });
    await chk('TC-PARTY-17-2-4', async () => {
      await tap(page, 'lobby-enter-code');
      for (const d of '4827') await tap(page, `key-${d}`);
      const okDis = await page.getByTestId('key-ok').isDisabled();
      const sent = await page.evaluate(() => (window as any).__sent.filter((s: any) => /"join"/.test(s[1])).length);
      await shot(page, 'TC-PARTY-17-2-4_4so-667x375');
      await tap(page, 'key-cancel');
      await tap(page, 'lobby-create'); await expect(page.getByTestId('lobby-code')).toBeVisible();
      const inet = (await page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
      expect(okDis, 'gõ 4 số: ✅ mờ').toBe(true); expect(sent, 'không gửi join').toBe(0); expect(inet).toMatch(/^\d{6}$/);
      return `Internet: gõ mã LAN 4 số ở ô Internet → ✅ mờ, 0 khung join gửi đi; mã Internet tạo ra ${inet} (6 số); LAN giữ 4 số (ca 20-3-1); relay trả "bad" cho 4 số (relay-probe 17-2-4)`;
    }, 'Docs/qa/tc041-run3/TC-PARTY-17-2-4_4so-667x375.png');
    await ctx.close();
  }
});
