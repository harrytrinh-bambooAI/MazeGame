// Helen (QT-1) · TC-041 đợt 2 · L1c: khoá nhập sai mã ở UI (17-5-1/17-5-2/17-5-5), bỏ qua kiểm toast lặp (BUG riêng)
import { test } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { audit, chk, expect, markShot, newPlayer, rec, shot, sleep, tap, typeCode, PHONE } from './common';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 60_000, hostGraceMs: 3000 }); });
test.afterAll(async () => { await relay.close(); });

test('L1c khoá UI', async ({ browser }) => {
  test.setTimeout(600_000);
  const A = await newPlayer(browser, 'Bơ', PHONE);
  const H = await newPlayer(browser, 'Chủ', PHONE);
  await tap(H, 'lobby-create'); await expect(H.page.getByTestId('lobby-code')).toBeVisible();
  const real = (await H.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  await chk('TC-PARTY-17-5-1·UI', async () => {
    for (const c of ['100001', '100002', '100003', '100004', '100005']) { await typeCode(A, c); await sleep(700); }
    await expect(A.page.getByTestId('lobby-wait')).toHaveCount(0);
    await typeCode(A, real); // lần 6 + MÃ ĐÚNG
    await expect(A.page.getByTestId('lobby-wait')).toBeVisible({ timeout: 8000 });
    const secs = Number(await A.page.getByTestId('lobby-wait-secs').textContent());
    expect(secs).toBeGreaterThan(0); expect(secs).toBeLessThanOrEqual(60);
    await expect(A.page.getByTestId('lobby-enter-code')).toBeDisabled();
    await expect(A.page.getByTestId('lobby-code')).toHaveCount(0);
    await markShot(A, '[data-testid=lobby-wait]', 'TC-PARTY-17-5-1_A-wait-667x375');
    await audit(A.page);
    return `5 lần sai (UI) → lần 6 gõ MÃ ĐÚNG ${real}: ⏳ ${secs} s (lockMs 60 s như thật), nút Vào phòng mờ, không vào phòng`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-17-5-1_A-wait-667x375.png');
  await chk('TC-PARTY-17-5-5·UI', async () => {
    await A.page.reload(); await expect(A.page.getByTestId('conn-ping')).toContainText('ms', { timeout: 20_000 });
    await A.page.goto('/?res=1&lobby'); await expect(A.page.getByTestId('conn-ping')).toContainText('ms', { timeout: 20_000 });
    await typeCode(A, real);
    await expect(A.page.getByTestId('lobby-wait')).toBeVisible({ timeout: 8000 });
    const B = await newPlayer(browser, 'Sữa', PHONE);
    await typeCode(B, real);
    await expect(B.page.getByTestId('lobby-wait')).toBeVisible({ timeout: 8000 });
    await B.ctx.close();
    return 'tải lại trang / mở máy (trang) mới cùng địa chỉ → vẫn ⏳ (khoá theo địa chỉ mạng ở máy chủ)';
  });
  await chk('TC-PARTY-17-5-2·UI', async () => {
    await expect(A.page.getByTestId('lobby-wait')).toHaveCount(0, { timeout: 90_000 });
    await expect(A.page.getByTestId('lobby-enter-code')).toBeEnabled();
    await typeCode(A, real);
    await expect(A.page.getByTestId('lobby-code')).toBeVisible({ timeout: 15_000 });
    return 'hết khoá (60 s) → nút Vào phòng sáng lại, gõ mã đúng vào được phòng';
  });
  await A.ctx.close(); await H.ctx.close();
});
