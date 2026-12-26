// Helen (QT-1) · TC-041 đợt 2 · P22c: chạy lại 22-1-5 (💾✓ + lưu), 22-1-4 (5 vùng), 17-1-2 (công tắc Internet; áp cài đặt SAU khi tải trang)
import { test, type Page } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { chk, ev, expect, markShot, rec, shot, sleep, state, tap, waitForMaze, WS_SCRIPT, SA, PHONE, PHONE_L, PICK_SCRIPT } from './common';
import { skipTutorials } from '../../../../tests/e2e/helpers';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 }); });
test.afterAll(async () => { await relay.close(); });
async function solo(browser: any, size: { width: number; height: number }, level: string) {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript(PICK_SCRIPT);
  await ctx.addInitScript(WS_SCRIPT);
  const page: Page = await ctx.newPage(); await skipTutorials(page);
  await page.goto('/?res=1'); await page.getByTestId('register-name').fill('Thử'); await page.keyboard.press('Enter'); await waitForMaze(page);
  await page.evaluate((s) => (window as any).__mcaSafeArea(s.t, s.r, s.b, s.l), SA);
  await ev(page, `app.updateSettings({ cheats: true }); await app.runCheat('movung');`);
  await ev(page, `await app.play(app.store.get().charId, '${level}');`);
  await page.waitForFunction((l) => (window as any).__mca?.maze()?.world.level.id === l, level, { timeout: 40_000 });
  return { ctx, page };
}
test('P22c 22-1-5 + 22-1-4 + 17-1-2', async ({ browser }) => {
  test.setTimeout(900_000);
  for (const S of [PHONE, PHONE_L]) {
    const tag = `${S.width}x${S.height}`;
    const { ctx, page } = await solo(browser, S, 'gen:crystal_mine:p22c5');
    await ev(page, `await app.cmd('dev.grant', { gold: 555, exp: 40, items: [{ templateId: 'forest_helmet', level: 1, rarity: 'rare' }] });`);
    const g0 = (await state(page)).gold;
    await ev(page, 'app.pause();'); await tap(page, 'pause-party');
    await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 20_000 });
    await chk(`TC-PARTY-22-1-5·${tag}`, async () => {
      let seen = 0, gone = -1; const t0 = Date.now(); let ariaLbl = '';
      for (let i = 0; i < 60; i++) { const n = await page.getByTestId('lobby-saved').count(); if (n && !seen) { seen = Date.now() - t0; ariaLbl = (await page.getByTestId('lobby-saved').textContent()) ?? ''; await markShot(page, '[data-testid=lobby-saved]', `TC-PARTY-22-1-5_${tag}`); } if (!n && seen) { gone = Date.now() - t0; break; } await sleep(80); }
      await page.reload(); await page.waitForFunction(() => !!(window as any).__mca?.app, null, { timeout: 30_000 });
      const st = await state(page);
      expect(seen, '💾✓ hiện ở sảnh').toBeGreaterThan(0);
      expect(st.gold).toBe(g0); expect(st.owned.some((o) => o.r === 'rare')).toBe(true);
      return `💾✓ ("${ariaLbl.trim()}") hiện sau ${seen} ms, tắt sau ${gone} ms (~2 s); tải lại: vàng ${st.gold} (=${g0}), mũ Hiếm còn`;
    }, `Docs/qa/tc041-run3/TC-PARTY-22-1-5_${tag}.png`);
    await ctx.close();
  }
  const res: string[] = []; let ok = true;
  for (const r of ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle']) {
    const { ctx, page } = await solo(browser, PHONE, `gen:${r}:p22d`);
    try {
      await ev(page, 'app.pause();');
      if (!(await page.getByTestId('pause-party').count())) { res.push(`${r}: không có nút`); ok = false; continue; }
      await tap(page, 'pause-party');
      await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 20_000 });
      const jr = await ev<string>(page, 'return app.store.get().journeyRegion;');
      await expect(page.getByTestId('conn-ping')).toContainText('ms', { timeout: 20_000 });
      await tap(page, 'lobby-create'); await expect(page.getByTestId('lobby-code')).toBeVisible({ timeout: 15_000 });
      const on = await page.locator('[data-testid^="lobby-region-"][class*="on"]').first().getAttribute('data-testid').catch(() => '');
      res.push(`${r}→${jr}/${(on ?? '').replace('lobby-region-', '') || '?'}`);
      if (jr !== r || (on && on.replace('lobby-region-', '') !== r)) ok = false;
      if (r === 'sun_moon_castle') await shot(page, 'TC-PARTY-22-1-4_sun_moon_castle-667x375');
    } catch (e) { ok = false; res.push(`${r}: lỗi ${String((e as Error).message).slice(0, 80)}`); }
    await ctx.close();
  }
  rec('TC-PARTY-22-1-4', ok ? 'Pass' : 'Fail', `mỗi vùng: mê cung → ⏸ → Chơi cùng → bản đồ chọn sẵn trong sảnh (journeyRegion/nút bật): ${res.join(' | ')}`, 'Docs/qa/tc041-run3/TC-PARTY-22-1-4_sun_moon_castle-667x375.png');
  // 17-1-2: áp công tắc SAU khi tải (skipTutorials ghi đè cài đặt mỗi lần goto)
  for (const on of [true, false]) {
    const ctx = await browser.newContext({ viewport: PHONE, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await ctx.addInitScript(PICK_SCRIPT);
    await ctx.addInitScript(WS_SCRIPT);
    const page = await ctx.newPage(); await skipTutorials(page);
    await page.route('**/lan/ping', (r) => r.fulfill({ status: 204 }));
    await page.goto('/?res=1'); await page.getByTestId('register-name').fill('Bơ'); await page.keyboard.press('Enter'); await waitForMaze(page);
    await page.evaluate((s) => (window as any).__mcaSafeArea(s.t, s.r, s.b, s.l), SA);
    await ev(page, `app.updateSettings({ internetPlay: ${on} }); app.openJourneys();`);
    await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
    await sleep(3000);
    const radios = await page.locator('[data-testid^="lobby-path-"]').evaluateAll((e) => e.map((x) => [(x as HTMLElement).dataset.testid, (x as HTMLButtonElement).disabled, getComputedStyle(x).opacity]));
    const urls: string[] = await page.evaluate(() => (window as any).__ws.map((w: WebSocket) => w.url));
    const kind = await page.getByTestId('lobby-kind').getAttribute('data-kind').catch(() => null);
    await shot(page, `TC-PARTY-17-1-2_${on ? 'BAT' : 'TAT'}-667x375`);
    const relayHits = urls.filter((u) => u.includes(`:${RELAY_PORT}`));
    if (on) rec('TC-PARTY-17-1-2·BẬT (đối chứng)', radios.some((r) => String(r[0]).includes('internet')) ? 'Pass' : 'Fail', `công tắc BẬT + LAN ping 204: nút đường nối=${JSON.stringify(radios)}, kind=${kind}, ws=${urls.join(' ')}`);
    else {
      const inet = radios.some((r) => String(r[0]).includes('internet'));
      rec('TC-PARTY-17-1-2', !inet && relayHits.length === 0 ? 'Pass*' : 'Fail', `công tắc TẮT: nút Internet ${inet ? 'còn' : 'không hiện (ẩn hẳn; TC viết "mờ")'}; nút đường nối=${JSON.stringify(radios)}; kind=${kind}; kết nối WebSocket tới relay Internet (${RELAY_PORT}): ${relayHits.length}; ws đã mở: ${urls.join(' ') || 'không'}`, 'Docs/qa/tc041-run3/TC-PARTY-17-1-2_TAT-667x375.png');
    }
    await ctx.close();
  }
});
