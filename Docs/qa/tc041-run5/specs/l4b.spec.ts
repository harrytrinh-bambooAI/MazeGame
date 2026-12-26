// Helen (QT-1) · TC-041 đợt 2 · L4b: chẩn đoán kho đội 3 máy (21-1-1): ai thấy chìa, sau bao lâu
import { test } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { chk, expect, makeRoom, newPlayer, partyNet, rec, shot, sleep, tap, waitForMaze, PHONE, PHONE_L, type Player } from './common';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 }); });
test.afterAll(async () => { await relay.close(); });
const snap = (p: Player) => p.page.evaluate(() => { const m = (window as any).__mca; return { keys: m.party()?.heroes.map((h: any) => h.keys), hud: String(m.hud()?.keyText?.text ?? '?'), ground: m.maze().world.keysOnGround.length, role: m.party()?.role, net: m.party()?.net }; });
test('L4b kho đội', async ({ browser }) => {
  test.setTimeout(600_000);
  const A = await newPlayer(browser, 'Bơ', PHONE, { unlockAll: true, ws: true }); const B = await newPlayer(browser, 'Sữa', PHONE_L, { unlockAll: true, ws: true }); const C = await newPlayer(browser, 'Kem', PHONE, { unlockAll: true, ws: true });
  await makeRoom(A, [B, C]);
  await tap(B, 'lobby-ready'); await tap(C, 'lobby-ready');
  for (const p of [A, B, C]) await waitForMaze(p.page);
  for (const p of [A, B, C]) await partyNet(p);
  await sleep(2500);
  const ps = [A, B, C]; const names = ['A(host)', 'B', 'C'];
  const pre = await Promise.all(ps.map(snap)); rec('INFO-L4b-pre', 'Pass', JSON.stringify(pre));
  await A.page.evaluate(() => { const w = (window as any).__mca.maze().world; const h = w.heroes[1]; const tx = Math.floor(h.pos.x / 64), ty = Math.floor(h.pos.y / 64); h.pos = { x: tx * 64 + 32, y: ty * 64 + 32 }; h.prev = { ...h.pos }; w.keysOnGround.push({ id: 'hkx', kind: 'key', tx, ty }); });
  const t0 = Date.now(); const first: Record<string, number> = {}; let last: any[] = [];
  for (let i = 0; i < 60; i++) {
    last = await Promise.all(ps.map(snap));
    last.forEach((s, k) => { if (!(names[k]! in first) && (s.keys ?? []).reduce((a: number, b: number) => a + b, 0) >= 1) first[names[k]!] = Date.now() - t0; });
    if (Object.keys(first).length === 3) break;
    await sleep(200);
  }
  await shot(A, 'TC-PARTY-21-1-1_A-667x375'); await shot(B, 'TC-PARTY-21-1-1_B-932x430');
  rec('INFO-L4b', 'Pass', `thấy chìa lần đầu sau (ms): ${JSON.stringify(first)}; cuối: ${JSON.stringify(last)}`);
  await chk('TC-PARTY-21-1-1', async () => {
    const tot = last.map((s) => (s.keys ?? []).reduce((a: number, b: number) => a + b, 0));
    expect(tot, `tổng chìa mỗi máy ${tot}; thấy lần đầu ${JSON.stringify(first)}`).toEqual([1, 1, 1]);
    const mx = Math.max(...Object.values(first)); expect(mx, `trễ tối đa ${mx} ms`).toBeLessThanOrEqual(1000);
    return `B (seat 1) nhặt chìa: cả 3 máy thấy tổng chìa=1 sau ${JSON.stringify(first)} ms (≤ 1000); HUD ${last.map((s) => s.hud).join(' | ')} (không nhân theo 3); chìa nằm ở bé B: ${JSON.stringify(last[0].keys)}`;
  }, 'Docs/qa/tc041-run5/TC-PARTY-21-1-1_A-667x375.png');
  for (const p of ps) await p.ctx.close();
});
