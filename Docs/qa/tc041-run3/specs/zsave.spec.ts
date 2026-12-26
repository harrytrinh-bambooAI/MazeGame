// Helen (QT-1) · TC-041 đợt 2 · P22: nút Chơi cùng ở Tạm dừng (22-1-1, 22-1-3, 22-1-4, 22-1-5), Quay lại mê cung (22-3-1/3-2), 20-1-3, 22-7-1/2, 17-1-2, 20-3-1, 17-2-4 (LAN)
import { test, type Page } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { startLanServer } from '../../../../tools/lan-server.mjs';
import { audit, chk, ev, expect, markShot, newPlayer, rec, shot, sleep, state, tap, typeCode, waitForMaze, WS_SCRIPT, SA, PHONE, PHONE_L, type Player, PICK_SCRIPT } from './common';
import { skipTutorials } from '../../../../tests/e2e/helpers';

const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 }); });
test.afterAll(async () => { await relay.close(); });
async function solo(browser: any, size: { width: number; height: number }, level = 'gen:crystal_mine:p22', extra = '') {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript(PICK_SCRIPT);
  await ctx.addInitScript(WS_SCRIPT); if (extra) await ctx.addInitScript(extra);
  const page: Page = await ctx.newPage();
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill('Thử'); await page.keyboard.press('Enter');
  await waitForMaze(page);
  await page.evaluate((s) => (window as any).__mcaSafeArea(s.t, s.r, s.b, s.l), SA);
  await ev(page, `app.updateSettings({ cheats: true }); await app.runCheat('movung');`);
  await ev(page, `await app.play(app.store.get().charId, '${level}');`);
  await page.waitForFunction((l) => (window as any).__mca?.maze()?.world.level.id === l, level, { timeout: 40_000 });
  return { ctx, page };
}
test('Z22 💾✓ ở màn chọn', async ({ browser }) => {
  test.setTimeout(300_000);
  for (const S of [PHONE, PHONE_L]) {
    const tag = `${S.width}x${S.height}`;
    const { ctx, page } = await solo(browser, S);
    await ev(page, `await app.cmd('dev.grant', { gold: 555, items: [{ templateId: 'forest_helmet', level: 1, rarity: 'rare' }] });`);
    await ev(page, 'app.pause();');
    await expect(page.getByTestId('pause-party')).toBeVisible();
    await page.evaluate(() => { (window as any).__pick = 'none'; });
    const t0 = Date.now(); await tap(page, 'pause-party');
    await expect(page.getByTestId('net-choose')).toBeVisible({ timeout: 15_000 });
    let appear = -1, gone = -1;
    for (let i = 0; i < 60; i++) { const n = await page.getByTestId('lobby-saved').count(); if (n && appear < 0) appear = Date.now() - t0; if (!n && appear >= 0) { gone = Date.now() - t0; break; } await sleep(100); }
    const aria = await page.getByTestId('lobby-saved').getAttribute('aria-label').catch(() => null);
    if (appear >= 0) await markShot(page, '[data-testid=lobby-saved]', `TC-PARTY-22-1-5_man-chon-${tag}`); else await shot(page, `TC-PARTY-22-1-5_man-chon-${tag}`);
    rec(`INFO-22-1-5 ${tag}`, 'Pass', `net-choose: 💾 hiện sau ${appear} ms, tắt sau ${gone} ms (aria ${aria}); ở màn chọn còn: ${await page.evaluate(() => !!document.querySelector('[data-testid=net-choose]'))}`);
    await page.evaluate(() => { (window as any).__pick = 'internet'; });
    await expect(page.getByTestId('lobby-kind')).toBeVisible({ timeout: 20_000 });
    const afterPick = await page.getByTestId('lobby-saved').count();
    rec(`INFO-22-1-5 ${tag} sảnh`, 'Pass', `sau khi chọn Internet: lobby-saved=${afterPick}`);
    await page.reload(); await page.waitForFunction(() => !!(window as any).__mca?.app, null, { timeout: 30_000 });
    const st = await state(page);
    rec(`TC-PARTY-22-1-5·${tag}`, appear >= 0 && st.gold === 555 ? 'Pass' : 'Fail', `💾✓ hiện ở màn chọn (${appear}–${gone} ms, ~${Math.round((gone - appear) / 100) / 10} s); tải lại: vàng ${st.gold}, mũ Hiếm ${st.owned.some((o) => o.r === 'rare')}`, `Docs/qa/tc041-run3/TC-PARTY-22-1-5_man-chon-${tag}.png`);
    await ctx.close();
  }
});
