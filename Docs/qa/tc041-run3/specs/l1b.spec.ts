// Helen (QT-1) · TC-041 đợt 2 · L1b: bàn phím số (PARTY-17-2-3) + nhập sai mã lặp (17-5-x UI) + khoá 20 s UI
import { test } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { audit, chk, expect, markShot, newPlayer, rec, shot, sleep, tap, typeCode, PHONE, PHONE_L } from './common';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 }); });
test.afterAll(async () => { await relay.close(); });
const digits = (p: any) => p.page.locator('.lb-digits.big').first().evaluate((e: HTMLElement) => ({ n: e.querySelectorAll('i').length, filled: [...e.querySelectorAll('i')].filter((i) => (i.textContent ?? '').trim() !== '·').length }));

test('L1b bàn phím + nhập sai', async ({ browser }) => {
  test.setTimeout(600_000);
  for (const [P, tag] of [[PHONE_L, '932x430'], [PHONE, '667x375']] as const) {
    const B = await newPlayer(browser, 'Sữa', P);
    await chk(`TC-PARTY-17-2-3·${tag}`, async () => {
      await tap(B, 'lobby-enter-code');
      for (const d of '12345') await tap(B, `key-${d}`);
      await expect(B.page.getByTestId('key-ok')).toBeDisabled();
      let t = await digits(B);
      expect(t.n).toBe(6); expect(t.filled).toBe(5);
      await markShot(B, '[data-testid=keypad]', `TC-PARTY-17-2-3_5so-${tag}`);
      await audit(B.page, '[data-testid="lobby"]');
      await tap(B, 'key-6'); await tap(B, 'key-7'); await tap(B, 'key-8');
      t = await digits(B); expect(t.filled, 'không nhập quá 6').toBe(6);
      await expect(B.page.getByTestId('key-ok')).toBeEnabled();
      await tap(B, 'key-back'); await tap(B, 'key-back');
      t = await digits(B); expect(t.filled, 'xoá lùi').toBe(4);
      await expect(B.page.getByTestId('key-ok')).toBeDisabled();
      expect(await B.page.locator('input,textarea').count(), 'ô gõ chữ').toBe(0);
      await tap(B, 'key-cancel');
      return `${tag}: 5 số → ✅ mờ, không gửi; thêm 3 số chỉ nhận đủ 6; ⌫×2 còn 4 (✅ mờ lại); 0 ô gõ chữ (chỉ bàn phím số); ô ≥ 44 px, không cuộn`;
    }, `Docs/qa/tc041-run3/TC-PARTY-17-2-3_5so-${tag}.png`);
    await B.ctx.close();
  }
  // nhập sai mã liên tiếp: toast mỗi lần + khoá (UI)
  const A = await newPlayer(browser, 'Bơ', PHONE);
  const seen: string[] = [];
  for (const c of ['100001', '100002', '100003']) {
    await typeCode(A, c);
    await sleep(1500);
    seen.push((await A.page.getByTestId('lobby-error').count()) ? ((await A.page.getByTestId('lobby-error').textContent()) ?? '').trim() : '(không hiện)');
    await sleep(1200);
  }
  await markShot(A, '[data-testid=lobby-create]', 'TC-PARTY-17-5-4_nhap-sai-lan3-667x375');
  rec('TC-PARTY-17-5-4·UI toast lần 1..3', seen.every((s) => s.includes('Không thấy phòng')) ? 'Pass' : 'Fail', `3 lần nhập mã sai liên tiếp (cách nhau ≥2,7 s): thông báo = ${seen.join(' | ')}`, 'Docs/qa/tc041-run3/TC-PARTY-17-5-4_nhap-sai-lan3-667x375.png');
  await A.ctx.close();
});
