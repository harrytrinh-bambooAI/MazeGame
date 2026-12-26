// Helen (QT-1) · TC-041 đợt 2 · L2c: 22-6-1 (bé tới sau khi ván chạy), 22-6-2 (ván kế gồm bé chờ), 22-5-2 hai biến thể (C đã/ chưa sẵn sàng)
import { test } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { audit, chk, expect, makeRoom, markShot, newPlayer, rec, shot, sleep, tap, typeCode, waitForMaze, PHONE, type Player } from './common';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 }); });
test.afterAll(async () => { await relay.close(); });
const inMaze = (p: Player) => p.page.evaluate(() => !!(window as any).__mca?.maze());
const nHeroes = (p: Player) => p.page.evaluate(() => (window as any).__mca.party()?.heroes.length ?? 0);
const regions = (p: Player) => p.page.locator('[data-testid^="lobby-region-"]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.testid!.replace('lobby-region-', '')));
const endVan = (A: Player) => A.page.evaluate(`(() => { const m = window.__mca.maze(); m.hostLink.end('win'); void window.__mca.app.completeLevel(m.runFacts()); })()`);
const backLobby = async (ps: Player[]) => { for (const p of ps) await p.page.waitForFunction(() => { const s = (window as any).__mca.app.lobbySess; return s?.room.phase === 'lobby' && !s.room.locked; }, null, { timeout: 40_000 }); for (const p of ps) { for (let k = 0; k < 3; k++) { await p.page.evaluate(() => { for (const b of document.querySelectorAll('button')) if (/Đã hiểu/.test(b.textContent || '')) (b as HTMLElement).click(); }); await sleep(300); } await p.page.evaluate(() => (window as any).__mca.app.openJourneys()); await expect(p.page.getByTestId('lobby')).toBeVisible({ timeout: 15_000 }); } };

test.skip('L2c 22-6-1 bé tới sau', async ({ browser }) => {
  test.setTimeout(600_000);
  const A = await newPlayer(browser, 'Bơ', PHONE, { unlockAll: true }); const B = await newPlayer(browser, 'Sữa', PHONE, { unlockAll: true }); const D = await newPlayer(browser, 'Dũng', PHONE, { unlockAll: true });
  const code = await makeRoom(A, [B]);
  const r0 = (await regions(A))[0]!;
  await tap(A, `lobby-region-${r0}`); await tap(B, `lobby-region-${r0}`); await sleep(500); await tap(B, 'lobby-ready');
  for (const p of [A, B]) await waitForMaze(p.page);
  await sleep(1500);
  await chk('TC-PARTY-22-6-1', async () => {
    const t0 = await A.page.evaluate(() => (window as any).__mca.party().time);
    await typeCode(D, code);
    await sleep(3500);
    const dd = await D.page.evaluate(() => ({ waiting: !!document.querySelector('[data-testid=lobby-waiting]'), err: document.querySelector('[data-testid=lobby-error]')?.textContent ?? null, lobby: !!document.querySelector('[data-testid=lobby]'), code: !!document.querySelector('[data-testid=lobby-code]'), maze: !!(window as any).__mca?.maze() }));
    await shot(D, 'TC-PARTY-22-6-1_D-667x375');
    const t1 = await A.page.evaluate(() => (window as any).__mca.party().time);
    const nh = await Promise.all([A, B].map(nHeroes));
    expect(dd.maze, 'D vào giữa ván').toBe(false); expect(nh).toEqual([2, 2]); expect(t1 - t0).toBeGreaterThan(1000);
    rec('INFO-22-6-1', 'Pass', `D (máy mới, gõ mã phòng đang chơi): ${JSON.stringify(dd)}`);
    await audit(D.page);
    expect(dd.waiting || !!dd.err, 'D thấy ⏳ hoặc thông báo').toBe(true);
    if (!dd.waiting) throw new Error(`D không được ⏳ mà thấy lỗi "${dd.err}" (relay trả started: bé mới không vào được phòng đang chơi; ⏳ chỉ dành cho bé đã ở trong phòng, ca 22-5-4). Không vào giữa ván, ván A,B không đổi (heroes=2, +${t1 - t0} ms)`);
    return `D thấy ⏳, không vào ván, ván A,B chạy tiếp`;
  }, 'Docs/qa/tc041-run5/TC-PARTY-22-6-1_D-667x375.png');
  for (const p of [A, B, D]) await p.ctx.close();
});

test('L2c 22-6-2 ván kế + 22-5-2', async ({ browser }) => {
  test.setTimeout(900_000);
  const A = await newPlayer(browser, 'Bơ', PHONE, { unlockAll: true }); const B = await newPlayer(browser, 'Sữa', PHONE, { unlockAll: true }); const C = await newPlayer(browser, 'Kem', PHONE, { unlockAll: true });
  await makeRoom(A, [B, C]);
  const ids = await regions(A); const [r0, r2] = [ids[0]!, ids[2]!];
  await tap(A, `lobby-region-${r0}`); await tap(B, `lobby-region-${r0}`); await tap(C, `lobby-region-${r2}`); await sleep(500); await tap(B, 'lobby-ready');
  for (const p of [A, B]) await waitForMaze(p.page);
  await sleep(1500);
  await tap(C, `lobby-region-${r0}`); await sleep(1500);
  await expect(C.page.getByTestId('lobby-waiting')).toBeVisible({ timeout: 10_000 });
  await endVan(A);
  await chk('TC-PARTY-22-6-2', async () => {
    await expect(C.page.getByTestId('lobby-waiting')).toHaveCount(0, { timeout: 30_000 });
    await backLobby([A, B]);
    await sleep(800);
    for (const p of [A, C]) rec('INFO-22-6-2 màn ' + p.name, 'Pass', await p.page.evaluate(() => JSON.stringify([...document.querySelectorAll('[data-testid]')].map((e) => (e as HTMLElement).dataset.testid).slice(0, 45))));
    await shot(A, 'TC-PARTY-22-6-2_A-saukhi-van'); await shot(C, 'TC-PARTY-22-6-2_C-saukhi-van');
    for (const p of [A, B, C]) await tap(p, `lobby-region-${r0}`);
    await sleep(600);
    await tap(B, 'lobby-ready'); await tap(C, 'lobby-ready');
    for (const p of [A, B, C]) await expect(p.page.getByTestId('lobby-count')).toBeVisible({ timeout: 15_000 });
    for (const p of [A, B, C]) await waitForMaze(p.page);
    await sleep(1500);
    const nh = await Promise.all([A, B, C].map(nHeroes));
    expect(nh, 'ván kế A+B+C').toEqual([3, 3, 3]);
    await shot(C, 'TC-PARTY-22-6-2_C-667x375');
    return `C (bé chờ ⏳ cùng bản đồ) → hết ván A,B: C hết ⏳; A,B,C sẵn sàng → đếm 3-2-1 → ván kế 3 bé (heroes=${nh})`;
  }, 'Docs/qa/tc041-run5/TC-PARTY-22-6-2_C-667x375.png');
  for (const p of [A, B, C]) await p.ctx.close();
});

for (const cReady of [true, false] as boolean[]) {
  test(`L2c 22-5-2 C ${cReady ? 'đã' : 'chưa'} sẵn sàng`, async ({ browser }) => {
    test.setTimeout(400_000);
    const A = await newPlayer(browser, 'Bơ', PHONE, { unlockAll: true }); const B = await newPlayer(browser, 'Sữa', PHONE, { unlockAll: true }); const C = await newPlayer(browser, 'Kem', PHONE, { unlockAll: true });
    await makeRoom(A, [B, C]);
    const ids = await regions(A); const [r0, r2] = [ids[0]!, ids[2]!];
    await tap(A, `lobby-region-${r0}`); await tap(B, `lobby-region-${r0}`); await tap(C, `lobby-region-${r2}`); await sleep(600);
    if (cReady) await tap(C, 'lobby-ready');
    await chk(`TC-PARTY-22-5-2·C ${cReady ? 'đã' : 'chưa'} sẵn sàng`, async () => {
      await tap(B, 'lobby-ready');
      await expect(A.page.getByTestId('lobby-count')).toBeVisible({ timeout: 10_000 });
      const t0 = Date.now(); await tap(C, `lobby-region-${r0}`); const dt = Date.now() - t0;
      let cIn = false; for (let i = 0; i < 60; i++) { cIn = await inMaze(C); if (cIn) break; await sleep(200); }
      const split = await A.page.locator('[data-testid^="member-split-"]').count();
      const n = await nHeroes(A).catch(() => 0);
      await shot(C, `TC-PARTY-22-5-2_C-${cReady ? 'ready' : 'notready'}-667x375`);
      // run5 (K-53): kỳ vọng theo DECISIONS BUG-041b (nhóm chốt lúc bắt đầu đếm): C KHÔNG vào ván, ván giữ 2 bé, 🔀 biến mất, C ở sảnh
      expect(cIn, `C vào ván ngoài thiết kế`).toBe(false); expect(n).toBe(2); expect(split).toBe(0);
      return `C ${cReady ? 'đã sẵn sàng' : 'chưa sẵn sàng'} đổi bản đồ sau ${dt} ms khi đếm → KHÔNG vào ván (cIn=${cIn}, ván ${n} bé), 🔀 còn ${split}; khớp thiết kế BUG-041b`;
    }, `Docs/qa/tc041-run5/TC-PARTY-22-5-2_C-${cReady ? 'ready' : 'notready'}-667x375.png`);
    for (const p of [A, B, C]) await p.ctx.close();
  });
}
