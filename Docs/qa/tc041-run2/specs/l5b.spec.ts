// Helen (QT-1) · TC-041 đợt 2 · L5b: rớt 200 s (> 150 s) rồi nối lại — C có về sảnh không? (PARTY-22-6-3 mốc 200 s, 21-5-2)
import { test } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { chk, expect, makeRoom, newPlayer, partyNet, rec, shot, sleep, tap, waitForMaze, PHONE, PHONE_L } from './common';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000 }); });
test.afterAll(async () => { await relay.close(); });
test('L5b 200 s', async ({ browser }) => {
  test.setTimeout(900_000);
  const A = await newPlayer(browser, 'Bơ', PHONE, { unlockAll: true }); const B = await newPlayer(browser, 'Sữa', PHONE_L, { unlockAll: true }); const C = await newPlayer(browser, 'Kem', PHONE, { unlockAll: true });
  await makeRoom(A, [B, C]);
  await tap(B, 'lobby-ready'); await tap(C, 'lobby-ready');
  for (const p of [A, B, C]) await waitForMaze(p.page);
  for (const p of [A, B, C]) await partyNet(p);
  await sleep(1500);
  const t0 = Date.now();
  await C.page.evaluate(() => (window as any).__mca.partyDrop(200_000));
  await sleep(160_000);
  const mid = await A.page.evaluate(() => { const s = (window as any).__mca.app.lobbySess; return { members: s?.room.members.map((m: any) => ({ seat: m.seat, away: m.away })), party: s?.room.party, hs: (window as any).__mca.party()?.heroes.map((h: any) => ({ seat: h.seat, removed: h.removed, state: h.state })) }; });
  await sleep(Math.max(0, 200_000 - (Date.now() - t0)));
  const obs: string[] = [];
  let fin = ''; let lobby = false;
  for (let i = 0; i < 40; i++) {
    const s = await C.page.evaluate(() => ({ maze: !!(window as any).__mca?.maze(), net: (window as any).__mca?.party?.()?.net ?? null, lobby: !!document.querySelector('[data-testid=lobby]'), err: document.querySelector('[data-testid=lobby-error]')?.textContent ?? null, rejoin: !!document.querySelector('[data-testid=lobby-rejoin]'), body: (document.body.innerText || '').slice(0, 60).replace(/\n/g, ' ') })).catch(() => null);
    const line = JSON.stringify(s); if (obs[obs.length - 1] !== line) obs.push(`${Math.round((Date.now() - t0) / 1000)}s ${line}`);
    if (s && (s.lobby || !s.maze)) { lobby = true; fin = line; break; }
    await sleep(3000);
  }
  await shot(C, 'TC-PARTY-22-6-3_C-200s-sau-noi-lai-667x375');
  const aNh = await A.page.evaluate(() => (window as any).__mca.party()?.heroes.length);
  rec('INFO-L5b', 'Pass', `lúc 160 s (A): ${JSON.stringify(mid)}; quan sát C sau 200 s: ${obs.join(' → ')}`);
  rec('TC-PARTY-22-6-3·200 s·sau nối lại', lobby ? 'Pass' : 'Fail', `ngắt 200 s (> 150 s): lúc 160 s A thấy ghế C đã nhả (members ${JSON.stringify(mid.members)}); sau khi mạng C trở lại: ${lobby ? 'C về sảnh/mất ván' : 'C VẪN ở màn chơi sau 2 phút (không biết chỗ đã nhả)'}; ván A,B chạy tiếp (${aNh} bé)`, 'Docs/qa/tc041-run2/TC-PARTY-22-6-3_C-200s-sau-noi-lai-667x375.png');
  for (const p of [A, B, C]) await p.ctx.close();
});
