// Helen (QT-1) · TC-041 đợt 2 · L2b: C đổi sang bản đồ của nhóm trong lúc đếm 3-2-1 (PARTY-22-5-2)
import { test } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { chk, expect, makeRoom, markShot, newPlayer, rec, shot, sleep, tap, waitForMaze, PHONE } from './common';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 }); });
test.afterAll(async () => { await relay.close(); });
test('L2b đổi bản đồ trong lúc đếm', async ({ browser }) => {
  test.setTimeout(600_000);
  const A = await newPlayer(browser, 'Bơ', PHONE, { unlockAll: true }); const B = await newPlayer(browser, 'Sữa', PHONE, { unlockAll: true }); const C = await newPlayer(browser, 'Kem', PHONE, { unlockAll: true });
  await makeRoom(A, [B, C]);
  const ids = await A.page.locator('[data-testid^="lobby-region-"]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.testid!.replace('lobby-region-', '')));
  const [r0, r2] = [ids[0]!, ids[2]!];
  await tap(A, `lobby-region-${r0}`); await tap(B, `lobby-region-${r0}`); await tap(C, `lobby-region-${r2}`); await sleep(500);
  await chk('TC-PARTY-22-5-2', async () => {
    await C.page.evaluate(() => { (window as any).__lastClick = 0; });
    await tap(B, 'lobby-ready');
    await expect(A.page.getByTestId('lobby-count')).toBeVisible({ timeout: 10_000 });
    const t0 = Date.now();
    await tap(C, `lobby-region-${r0}`); const dt = Date.now() - t0;
    const splitC = await A.page.locator('[data-testid^="member-split-"]').count();
    const cReady = await C.page.getByTestId('lobby-ready').count();
    await sleep(500);
    // C cần sẵn sàng? quan sát: C có vào ván cùng không
    let cIn = false;
    for (let i = 0; i < 60; i++) { cIn = await C.page.evaluate(() => !!(window as any).__mca?.maze()); if (cIn) break; await sleep(200); }
    const aIn = await A.page.evaluate(() => !!(window as any).__mca?.maze()); const n = aIn ? await A.page.evaluate(() => (window as any).__mca.party()?.heroes.length) : 0;
    await shot(C, 'TC-PARTY-22-5-2_C-667x375');
    rec('INFO-22-5-2', 'Pass', `C đổi bản đồ ${dt} ms sau khi đếm hiện; 🔀 còn ${splitC}; C vào ván=${cIn}; ván có ${n} bé`);
    expect(cIn, `C vào cùng ván (đổi bản đồ sau ${dt} ms, 🔀 còn ${splitC}, ván ${n} bé)`).toBe(true);
    return `C đổi sang ${r0} khi đếm còn ≥ 1 s (${dt} ms sau khi đếm hiện): 🔀 biến mất=${splitC === 0}, C vào cùng ván (${n} bé)`;
  }, 'Docs/qa/tc041-run4/TC-PARTY-22-5-2_C-667x375.png');
  for (const p of [A, B, C]) await p.ctx.close();
});
