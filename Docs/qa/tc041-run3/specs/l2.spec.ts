// Helen (QT-1) · TC-041 đợt 2 · L2: chọn bản đồ trong sảnh (PARTY-22-4-2/4-3/5-1/5-3/5-4/6-1/6-2, 22-5-2)
import { test } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { audit, chk, expect, makeRoom, markShot, newPlayer, partyNet, rec, shot, sleep, tap, typeCode, waitForMaze, PHONE, type Player } from './common';

const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 }); });
test.afterAll(async () => { await relay.close(); });

const inMaze = (p: Player) => p.page.evaluate(() => !!(window as any).__mca?.maze());
const regions = (p: Player) => p.page.locator('[data-testid^="lobby-region-"]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.testid!.replace('lobby-region-', '')));
const nHeroes = (p: Player) => p.page.evaluate(() => (window as any).__mca.party()?.heroes.length ?? 0);
const splitSeats = (p: Player) => p.page.locator('[data-testid^="member-split-"]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.testid!.replace('member-split-', '')));
const countText = (p: Player) => p.page.getByTestId('lobby-count').textContent().then((t) => (t ?? '').replace(/\D/g, ''));

test('L2 chọn bản đồ trong sảnh', async ({ browser }) => {
  test.setTimeout(900_000);
  const A = await newPlayer(browser, 'Bơ', PHONE, { unlockAll: true });
  const B = await newPlayer(browser, 'Sữa', PHONE, { unlockAll: true });
  const C = await newPlayer(browser, 'Kem', PHONE, { unlockAll: true });
  const D = await newPlayer(browser, 'Dũng', PHONE, { unlockAll: true });
  const code = await makeRoom(A, [B, C]);
  const ids = await regions(A);
  const [r0, r1, r2] = [ids[0]!, ids[1]!, ids[2]!];
  rec('INFO-L2', 'Pass', `bản đồ có trong sảnh: ${ids.join(',')}; dùng ${r0}/${r1}/${r2}`);

  // 22-5-3 ba bé ba bản đồ
  await chk('TC-PARTY-22-5-3', async () => {
    await tap(A, `lobby-region-${r0}`); await tap(B, `lobby-region-${r1}`); await tap(C, `lobby-region-${r2}`);
    await tap(B, 'lobby-ready'); await tap(C, 'lobby-ready');
    await sleep(4500);
    for (const p of [A, B, C]) await expect(p.page.getByTestId('lobby-count')).toHaveCount(0);
    for (const p of [A, B, C]) expect(await inMaze(p), `${p.name} vào ván`).toBe(false);
    const sp = await Promise.all([A, B, C].map(splitSeats));
    await markShot(A, '[data-testid=members]', 'TC-PARTY-22-5-3_A-667x375');
    const a = new Set(sp[0]);
    if (a.size !== 3) { rec('TC-PARTY-22-5-3·ghi chú', 'Pass*', `🔀 thấy ở seat ${[...a].join(',')} (host không tự 🔀 chính mình; 3 bản đồ khác nhau)`); }
    return `không đếm trong 4,5 s, không ai vào ván; 🔀 hiện ở seat ${[...a].join(',')} trên máy A`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-22-5-3_A-667x375.png');

  // 22-4-3 (B bỏ sẵn sàng ở "2"), 22-5-1 (C 🔀 không bị kéo), 22-4-2 (2 bé vào ván)
  await tap(B, `lobby-region-${r0}`); // B về bản đồ của A (ready bị bỏ)
  await sleep(500);
  await chk('TC-PARTY-22-4-3', async () => {
    await tap(B, 'lobby-ready');
    await expect(A.page.getByTestId('lobby-count')).toBeVisible({ timeout: 10_000 });
    for (let i = 0; i < 60; i++) { const t = await countText(A).catch(() => ''); if (t === '2' || t === '1') break; await sleep(60); }
    const at = await countText(A).catch(() => '?');
    await tap(B, 'lobby-ready'); // bỏ sẵn sàng
    await sleep(1800);
    await expect(A.page.getByTestId('lobby-count')).toHaveCount(0);
    await expect(B.page.getByTestId('lobby-count')).toHaveCount(0);
    for (const p of [A, B, C]) expect(await inMaze(p), `${p.name} bị đẩy vào ván`).toBe(false);
    await sleep(2500);
    for (const p of [A, B, C]) expect(await inMaze(p)).toBe(false);
    await tap(B, 'lobby-ready');
    await expect(A.page.getByTestId('lobby-count')).toBeVisible({ timeout: 10_000 });
    const again = await countText(A);
    expect(again, `đếm lại từ ${again}`).toBe('3');
    return `bỏ sẵn sàng khi đếm "${at}" → đếm dừng, không ai vào ván (4 s); sẵn sàng lại → đếm lại từ ${again}`;
  });
  await chk('TC-PARTY-22-5-1+22-4-2', async () => {
    for (const p of [A, B]) await waitForMaze(p.page);
    await sleep(1500);
    expect(await inMaze(C), 'C bị kéo vào ván').toBe(false);
    const nh = await Promise.all([A, B].map(nHeroes));
    expect(nh, 'ván 2 bé').toEqual([2, 2]);
    await expect(C.page.getByTestId('lobby')).toBeVisible();
    const cs = await splitSeats(C);
    await markShot(C, '[data-testid=members]', 'TC-PARTY-22-5-1_C-667x375');
    expect(cs.length, '🔀 trên máy C').toBeGreaterThan(0);
    return `A,B vào ván 2 bé (heroes=${nh}); C ở lại sảnh, thấy 🔀 ở seat ${cs.join(',')}`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-22-5-1_C-667x375.png');
  await chk('TC-PARTY-22-1-3·ván chung', async () => {
    await A.page.evaluate(() => (window as any).__mca.app.pause());
    await sleep(500);
    const n = await A.page.getByTestId('pause-party').count();
    await shot(A, 'TC-PARTY-22-1-3_vanchung-667x375');
    await A.page.getByTestId('resume').tap().catch(() => {});
    expect(n, 'nút Chơi cùng trong ván chung').toBe(0);
    return `ván chung 2 bé: bảng Tạm dừng không có nút Chơi cùng (${n}); đua: xem P22; cảnh truyện/kết: N/A (không có Tạm dừng)`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-22-1-3_vanchung-667x375.png');
  await chk('TC-PARTY-21-6-3', async () => {
    const keys = (p: Player) => p.page.evaluate(() => (window as any).__mca.party().heroes.reduce((s: number, h: any) => s + h.keys, 0));
    expect(await keys(A)).toBe(0);
    await A.page.evaluate(() => { const w = (window as any).__mca.maze().world; const h = w.heroes[0]; w.keysOnGround.push({ id: 'hk63', kind: 'key', tx: Math.floor(h.pos.x / 64), ty: Math.floor(h.pos.y / 64) }); });
    let k = [0, 0];
    for (let i = 0; i < 30; i++) { k = await Promise.all([A, B].map(keys)); if (k[0] === 1 && k[1] === 1) break; await sleep(100); }
    expect(k, 'đội 2 bé nhặt 1 chìa').toEqual([1, 1]);
    return `đội 2 bé (n=2): A nhặt 1 chìa → cả 2 máy chìa đội = ${k.join('/')} (không nhân theo 2)`;
  });
  rec('TC-PARTY-22-4-2', 'Pass', 'phòng 2 bé cùng bản đồ sẵn sàng → đếm 3-2-1 → vào ván chung 2 bé (heroes=2 trên cả A,B)');
  for (const p of [A, B]) await partyNet(p);

  // 22-5-4 C đổi bản đồ khi ván đang chạy
  await chk('TC-PARTY-22-5-4', async () => {
    const t0 = await A.page.evaluate(() => (window as any).__mca.party().time);
    await tap(C, `lobby-region-${r0}`);
    await sleep(3500);
    expect(await inMaze(C), 'C vào muộn').toBe(false);
    await expect(C.page.getByTestId('lobby-waiting')).toBeVisible({ timeout: 8000 });
    await markShot(C, '[data-testid=lobby-waiting]', 'TC-PARTY-22-5-4_C-667x375');
    const t1 = await A.page.evaluate(() => (window as any).__mca.party().time);
    const nh = await Promise.all([A, B].map(nHeroes));
    expect(nh).toEqual([2, 2]);
    expect(t1 - t0, 'ván A chạy tiếp').toBeGreaterThan(1000);
    return `C đổi sang ${r0} giữa ván: ở lại sảnh, ⏳ (lobby-waiting); ván A,B vẫn chạy (+${t1 - t0} ms), heroes=2`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-22-5-4_C-667x375.png');

  // 22-6-1 D vào phòng đang chơi
  await chk('TC-PARTY-22-6-1', async () => {
    const t0 = await A.page.evaluate(() => (window as any).__mca.party().time);
    await typeCode(D, code);
    await expect(D.page.getByTestId('lobby-waiting')).toBeVisible({ timeout: 20_000 });
    await expect(D.page.getByTestId('lobby-error')).toHaveCount(0);
    expect(await inMaze(D)).toBe(false);
    await sleep(2000);
    const t1 = await A.page.evaluate(() => (window as any).__mca.party().time);
    const nh = await Promise.all([A, B].map(nHeroes));
    expect(nh).toEqual([2, 2]);
    await markShot(D, '[data-testid=lobby-waiting]', 'TC-PARTY-22-6-1_D-667x375');
    const dis = await D.page.locator('[data-testid^="trade-open-"]').evaluateAll((els) => els.map((e) => (e as HTMLButtonElement).disabled));
    rec('TC-PARTY-23-1-3·bé chờ ⏳', dis.length === 0 || dis.every(Boolean) ? 'Pass' : 'Fail', `bé D đang chờ ⏳ (phòng có ván): nút Đổi ${dis.length ? 'disabled=' + dis.join(',') : 'ẩn (0 nút)'}`);
    await audit(D.page);
    return `D vào bằng mã: ⏳ + bản đồ ${await D.page.getByTestId('lobby-waiting').getAttribute('data-region')}, không lỗi, không vào ván; ván A,B chạy tiếp (+${t1 - t0} ms), heroes=2`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-22-6-1_D-667x375.png');

  // kết thúc ván → 22-6-2
  await A.page.evaluate(`(() => { const m = window.__mca.maze(); m.hostLink.end('win'); void window.__mca.app.completeLevel(m.runFacts()); })()`);
  await chk('TC-PARTY-22-6-2', async () => {
    for (const p of [C, D]) await expect(p.page.getByTestId('lobby-waiting')).toHaveCount(0, { timeout: 30_000 });
    for (const p of [A, B]) await p.page.waitForFunction(() => { const s = (window as any).__mca.app.lobbySess; return s?.room.phase === 'lobby' && !s.room.locked; }, null, { timeout: 40_000 });
    for (const p of [A, B]) { await p.page.evaluate(() => (window as any).__mca.app.openJourneys()); await expect(p.page.getByTestId('lobby')).toBeVisible({ timeout: 15_000 }); }
    await chk('TC-PARTY-23-1-2', async () => {
      const n = await A.page.locator('[data-testid^="trade-open-"]').count();
      expect(n, 'nút Đổi ở màn sau ván').toBeGreaterThan(0);
      await A.page.locator('[data-testid^="trade-open-"]').first().tap();
      await expect(A.page.getByTestId('trade')).toBeVisible({ timeout: 8000 });
      await expect(A.page.getByTestId('trade')).toHaveAttribute('data-step', 'pick');
      await shot(A, 'TC-PARTY-23-1-2_A-667x375');
      await A.page.getByTestId('trade-close').tap();
      return `sau ván chung (A,B về sảnh): ${n} nút Đổi hiện, chạm mở bảng chọn món (bước pick)`;
    }, 'Docs/qa/tc041-run3/TC-PARTY-23-1-2_A-667x375.png');
    await tap(C, `lobby-region-${r2}`);
    await tap(A, `lobby-region-${r0}`); await tap(B, `lobby-region-${r0}`); await tap(D, `lobby-region-${r0}`);
    await sleep(600);
    await tap(B, 'lobby-ready'); await tap(D, 'lobby-ready');
    for (const p of [A, B, D]) await expect(p.page.getByTestId('lobby-count')).toBeVisible({ timeout: 15_000 });
    await chk('TC-PARTY-23-1-3·đang đếm', async () => {
      const st = await Promise.all([A, B, D].map((p) => p.page.locator('[data-testid^="trade-open-"]').evaluateAll((els) => els.map((e) => (e as HTMLButtonElement).disabled))));
      for (const s of st) expect(s.every(Boolean), `nút Đổi trong lúc đếm: ${s}`).toBe(true);
      return `đang đếm 3-2-1: mọi nút Đổi disabled trên A,B,D (${JSON.stringify(st)})`;
    });
    for (const p of [A, B, D]) await waitForMaze(p.page);
    await sleep(1500);
    const nh = await Promise.all([A, B, D].map(nHeroes));
    expect(nh, 'ván kế A+B+D').toEqual([3, 3, 3]);
    expect(await inMaze(C), 'C vào ván').toBe(false);
    await shot(D, 'TC-PARTY-22-6-2_D-667x375');
    return `ván kế có 3 bé A,B,D (heroes=${nh}); C (bản đồ khác) ở lại sảnh; đếm 3-2-1 như 22-4`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-22-6-2_D-667x375.png');
  for (const p of [A, B, C, D]) await p.ctx.close();
});
