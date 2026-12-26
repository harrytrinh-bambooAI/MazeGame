// Helen (QT-1) · TC-041 đợt 2 · LAT: đo lại độ trễ đồng bộ 3 máy khi máy ít tải + giữ nối 3 phút (PARTY-17-2-2), kèm chìa 21-1-1
import { test } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { chk, expect, makeRoom, newPlayer, partyNet, rec, shot, sleep, tap, waitForMaze, PHONE, PHONE_L } from './common';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 }); });
test.afterAll(async () => { await relay.close(); });
test('LAT', async ({ browser }) => {
  test.setTimeout(900_000);
  const A = await newPlayer(browser, 'Bơ', PHONE, { unlockAll: true, ws: true }); const B = await newPlayer(browser, 'Sữa', PHONE_L, { unlockAll: true, ws: true }); const C = await newPlayer(browser, 'Kem', PHONE, { unlockAll: true, ws: true });
  await makeRoom(A, [B, C]); await tap(B, 'lobby-ready'); await tap(C, 'lobby-ready');
  const ps = [A, B, C];
  for (const p of ps) await waitForMaze(p.page);
  for (const p of ps) await partyNet(p);
  await sleep(2000);
  const la = await A.page.evaluate(() => (window as any).__mca.party().heroes.length);
  const tile = await A.page.evaluate(() => (window as any).__mca.heroTile());
  const lats: number[] = [];
  for (let k = 0; k < 6; k++) {
    const s = k % 3; const tx = tile.tx + 2 + k, ty = tile.ty + 1;
    await A.page.evaluate(([s, tx, ty]) => (window as any).__mca.partyMove(s, tx, ty), [s, tx, ty]);
    const t0 = Date.now();
    for (const p of [B, C]) await p.page.waitForFunction(([s, tx, ty]) => { const h = (window as any).__mca.party().heroes[s]; return Math.hypot(h.x - ((tx as number) * 64 + 32), h.y - ((ty as number) * 64 + 32)) < 40; }, [s, tx, ty] as any, { timeout: 15_000, polling: 50 });
    lats.push(Date.now() - t0);
  }
  rec('INFO-LAT', 'Pass', `heroes=${la}; trễ đồng bộ 6 lần (ms): ${lats.join(', ')}`);
  const start = Date.now(); let drops = 0, samples = 0;
  while (Date.now() - start < 180_000) { await sleep(15_000); for (const p of ps) { const nt = await p.page.evaluate(() => (window as any).__mca.party()?.net); samples++; if (nt !== 'ok') drops++; } }
  await shot(A, 'TC-PARTY-17-2-2_A-3be');
  await chk('TC-PARTY-17-2-2', async () => {
    const mx = Math.max(...lats), med = [...lats].sort((a, b) => a - b)[Math.floor(lats.length / 2)]!;
    expect(la, 'số bé').toBe(3); expect(drops, `rớt ${drops}/${samples}`).toBe(0);
    expect(med, `trễ trung vị ${med} ms (tối đa ${mx}, mẫu ${lats.join('/')})`).toBeLessThanOrEqual(1000);
    return `3 bé thấy nhau; trễ đồng bộ (teleport A → máy B, C) trung vị ${med} ms, tối đa ${mx} ms (6 mẫu: ${lats.join('/')}); 3 phút: ${samples} mẫu net, ${drops} lần rớt`;
  }, 'Docs/qa/tc041-run5/TC-PARTY-17-2-2_A-3be.png');
  for (const p of ps) await p.ctx.close();
});
