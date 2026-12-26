// Helen (QT-1) · TC-041 đợt 2 · N12: nút Đổi ở sảnh sau ván chung (PARTY-23-1-2), đóng thẻ hướng dẫn trước khi chạm
import { test } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { chk, expect, makeRoom, newPlayer, partyNet, rec, shot, sleep, tap, waitForMaze, PHONE } from './common';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 }); });
test.afterAll(async () => { await relay.close(); });
test('N12 nút Đổi sau ván', async ({ browser }) => {
  test.setTimeout(400_000);
  const A = await newPlayer(browser, 'Bơ', PHONE, { unlockAll: true }); const B = await newPlayer(browser, 'Sữa', PHONE, { unlockAll: true });
  await makeRoom(A, [B]); await tap(B, 'lobby-ready');
  for (const p of [A, B]) await waitForMaze(p.page);
  await sleep(1500);
  await A.page.evaluate(`(() => { const m = window.__mca.maze(); m.hostLink.end('win'); void window.__mca.app.completeLevel(m.runFacts()); })()`);
  for (const p of [A, B]) await p.page.waitForFunction(() => { const s = (window as any).__mca.app.lobbySess; return s?.room.phase === 'lobby' && !s.room.locked; }, null, { timeout: 40_000 });
  await sleep(4000);
  const log: string[] = [];
  for (const p of [A, B]) {
    for (let i = 0; i < 4; i++) { const b = p.page.getByRole('button', { name: /Đã hiểu/ }); if (await b.count()) { await b.first().click({ force: true }).catch(() => {}); log.push(`${p.name} đóng thẻ hướng dẫn`); await sleep(600); } }
  }
  for (const p of [A, B]) { await p.page.evaluate(() => (window as any).__mca.app.openJourneys()); await sleep(1500); for (let i = 0; i < 3; i++) { const b = p.page.getByRole('button', { name: /Đã hiểu/ }); if (await b.count()) { await b.first().click({ force: true }).catch(() => {}); log.push(`${p.name} đóng thẻ (lần ${i})`); await sleep(500); } } }
  await shot(A, 'TC-PARTY-23-1-2_A-667x375');
  await chk('TC-PARTY-23-1-2', async () => {
    const n = await A.page.locator('[data-testid^="trade-open-"]').count();
    expect(n, `nút Đổi ở màn sau ván (${log.join('; ')})`).toBeGreaterThan(0);
    await A.page.locator('[data-testid^="trade-open-"]').first().tap({ timeout: 8000 });
    await expect(A.page.getByTestId('trade')).toHaveAttribute('data-step', 'pick', { timeout: 8000 });
    await shot(A, 'TC-PARTY-23-1-2_A-pick-667x375');
    return `sau ván chung (A,B về sảnh): ${n} nút Đổi hiện, chạm mở bảng chọn món (bước pick); (${log.join('; ') || 'không có thẻ hướng dẫn che'})`;
  }, 'Docs/qa/tc041-run2/TC-PARTY-23-1-2_A-pick-667x375.png');
  for (const p of [A, B]) await p.ctx.close();
});
