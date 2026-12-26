// Helen (QT-1) · TC-041 đợt 2 · L5: rớt mạng giữa ván 100 s / 200 s (PARTY-22-6-3, 21-5-1, 21-5-2), relay grace mặc định 150 s
import { test } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { chk, expect, makeRoom, newPlayer, partyNet, rec, shot, sleep, tap, waitForMaze, PHONE, PHONE_L, type Player } from './common';

const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000 }); });
test.afterAll(async () => { await relay.close(); });
const teamKeys = (p: Player) => p.page.evaluate(() => (window as any).__mca.party().heroes.reduce((s: number, h: any) => s + h.keys, 0));
const hudKeys = (p: Player) => p.page.evaluate(() => String((window as any).__mca.hud()?.keyText?.text ?? '?'));
async function until(fn: () => Promise<boolean>, ms = 3000, step = 100) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn().catch(() => false)) return Date.now() - t0; await sleep(step); } return -1; }

test('L5 rớt mạng 100 s và 200 s', async ({ browser }) => {
  test.setTimeout(1_200_000);
  const A = await newPlayer(browser, 'Bơ', PHONE, { unlockAll: true });
  const B = await newPlayer(browser, 'Sữa', PHONE_L, { unlockAll: true });
  const C = await newPlayer(browser, 'Kem', PHONE, { unlockAll: true });
  await makeRoom(A, [B, C]);
  await tap(B, 'lobby-ready'); await tap(C, 'lobby-ready');
  for (const p of [A, B, C]) await waitForMaze(p.page);
  for (const p of [A, B, C]) await partyNet(p);
  await sleep(1500);
  // C nhặt 1 chìa (kho đội 🔑1) + tiến độ gom 2/3 (host chèn nhiệm vụ gom)
  await A.page.evaluate(() => { const w = (window as any).__mca.maze().world; const h = w.heroes[2]; w.keysOnGround.push({ id: 'hkc', kind: 'key', tx: Math.floor(h.pos.x / 64), ty: Math.floor(h.pos.y / 64) }); });
  await until(async () => (await teamKeys(A)) === 1, 3000);
  const snapKeys = [await teamKeys(A), await teamKeys(B), await teamKeys(C)];
  const heroesBefore = await A.page.evaluate(() => (window as any).__mca.party().heroes.map((h: any) => ({ seat: h.seat, hp: h.hp, keys: h.keys, removed: h.removed })));
  rec('INFO-L5', 'Pass', `trước khi rớt: chìa đội ${snapKeys.join('/')}, heroes ${JSON.stringify(heroesBefore)}`);

  // Lần 1: C rớt ~100 s
  let t0 = Date.now();
  await C.page.evaluate(() => (window as any).__mca.partyDrop(100_000));
  await sleep(10_000);
  await chk('TC-PARTY-21-5-1', async () => {
    const k = [await teamKeys(A), await teamKeys(B)];
    const hudA = await hudKeys(A);
    const hs = await A.page.evaluate(() => (window as any).__mca.party().heroes.map((h: any) => ({ seat: h.seat, state: h.state, removed: h.removed, keys: h.keys })));
    const ground = await A.page.evaluate(() => (window as any).__mca.maze().world.keysOnGround.filter((k: any) => k.id === 'hkc').length);
    expect(k, 'chìa đội trên máy A,B').toEqual([1, 1]);
    expect(ground, 'chìa không rơi ra sàn').toBe(0);
    await shot(A, 'TC-PARTY-21-5-1_A-667x375');
    return `C ngắt 10 s: HUD A,B vẫn chìa=${k.join('/')} (${hudA}); chìa không rơi ra sàn (keysOnGround hkc=${ground}); C trong ván: ${JSON.stringify(hs[2])} (bóng giữ chỗ, ghế chưa nhả)`;
  }, 'Docs/qa/tc041-run2/TC-PARTY-21-5-1_A-667x375.png');
  // chờ C nối lại ở giây ~100
  const left = 100_000 - (Date.now() - t0);
  await sleep(Math.max(0, left) + 3000);
  await chk('TC-PARTY-22-6-3·100 s', async () => {
    const ms = await until(async () => (await C.page.evaluate(() => (window as any).__mca.party()?.net)) === 'ok', 40_000, 500);
    const hc = await C.page.evaluate(() => (window as any).__mca.party()?.heroes.map((h: any) => ({ seat: h.seat, hp: h.hp, state: h.state, removed: h.removed, keys: h.keys })));
    const k = [await teamKeys(A), await teamKeys(B), await teamKeys(C)];
    expect(ms).toBeGreaterThanOrEqual(0);
    const hb = heroesBefore[2]!;
    expect(hc![2].removed).toBe(false);
    expect(Math.abs(hc![2].hp - hb.hp), 'máu C như lúc rớt').toBeLessThanOrEqual(5);
    expect(await A.page.evaluate(() => !!(window as any).__mca.maze()), 'ván của A,B không dừng').toBe(true);
    return `C nối lại sau ~100 s (net=ok sau +${ms} ms): thân cũ seat 2 (hp ${hc![2].hp}, trước ${hb.hp}, removed=${hc![2].removed}); chìa đội A/B/C=${k.join('/')} (vẫn 1)`;
  });
  await chk('TC-PARTY-21-5-2·100 s', async () => {
    const k = [await teamKeys(A), await teamKeys(B), await teamKeys(C)];
    expect(k).toEqual([1, 1, 1]);
    return `nối lại ở ~100 s: HUD đội còn nguyên chìa=${k.join('/')}`;
  });
  // Lần 2: C rớt 200 s
  t0 = Date.now();
  await C.page.evaluate(() => (window as any).__mca.partyDrop(200_000));
  await sleep(170_000);
  const midRoom = await A.page.evaluate(() => { const s = (window as any).__mca.app?.party?.session; return s ? JSON.stringify(s.room?.members?.map((m: any) => ({ seat: m.seat, away: m.away }))) : null; });
  await sleep(Math.max(0, 200_000 - (Date.now() - t0)) + 5000);
  await chk('TC-PARTY-22-6-3·200 s', async () => {
    const state = await C.page.evaluate(() => ({ maze: !!(window as any).__mca.maze(), lobby: !!document.querySelector('[data-testid=lobby]'), net: (window as any).__mca.party?.()?.net, screen: (window as any).__mca.app.store.get().screen, txt: document.body.innerText.replace(/\s+/g, ' ').slice(0, 80) }));
    const aOk = await A.page.evaluate(() => !!(window as any).__mca.maze());
    await shot(C, 'TC-PARTY-22-6-3_C-200s-667x375');
    expect(aOk, 'ván A,B không dừng').toBe(true);
    return `ở ~200 s (>150 s): C ${JSON.stringify(state)}; thành viên phòng lúc 170 s: ${midRoom}; ván A,B vẫn chạy`;
  }, 'Docs/qa/tc041-run2/TC-PARTY-22-6-3_C-200s-667x375.png');
  await chk('TC-PARTY-21-5-2·200 s', async () => {
    const k = [await teamKeys(A), await teamKeys(B)];
    expect(k).toEqual([1, 1]);
    return `C vắng 200 s: chìa đội trên A,B còn ${k.join('/')} (không mất)`;
  });
  for (const p of [A, B, C]) await p.ctx.close();
});
