// Helen (QT-1) · TC-041 đợt 2 · L3: mê cung đang dở + ván chung (PARTY-22-2-2, 22-4-4), chip 👥 (22-7-1/2)
import { test, type Page } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { chk, ev, expect, makeRoom, markShot, newPlayer, partyNet, rec, shot, sleep, state, tap, typeCode, waitForMaze, PHONE, SA, WS_SCRIPT, PICK_SCRIPT } from './common';
import { skipTutorials } from '../../../../tests/e2e/helpers';

const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000 }); });
test.afterAll(async () => { await relay.close(); });
const worldInfo = (p: Page) => p.evaluate(() => { const m = (window as any).__mca.maze(); const w = m.world; return { id: w.level.id, tile: (window as any).__mca.heroTile(), alive: w.enemies.filter((e: any) => e.alive).length, total: w.enemies.length, t: Math.round(w.time) }; });

test('L3 mê cung dở + ván chung', async ({ browser }) => {
  test.setTimeout(900_000);
  const B = await newPlayer(browser, 'Sữa', PHONE, { unlockAll: true, ws: true });
  const ctxA = await browser.newContext({ viewport: PHONE, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctxA.addInitScript(PICK_SCRIPT);
  await ctxA.addInitScript(WS_SCRIPT);
  const A = await ctxA.newPage(); await skipTutorials(A);
  await A.goto('/?res=1'); await A.getByTestId('register-name').fill('Bơ'); await A.keyboard.press('Enter'); await waitForMaze(A);
  await A.evaluate((s) => (window as any).__mcaSafeArea(s.t, s.r, s.b, s.l), SA);
  await ev(A, `app.updateSettings({ cheats: true }); await app.runCheat('movung');`);
  const LV = 'gen:crystal_mine:l3dở';
  await ev(A, `await app.play(app.store.get().charId, '${LV}');`);
  await A.waitForFunction((l) => (window as any).__mca?.maze()?.world.level.id === l, LV, { timeout: 40_000 });
  const t0 = await worldInfo(A);
  // hạ 1 quái, đi 2 ô, nhận vàng
  await A.evaluate(() => { const w = (window as any).__mca.maze().world; const e = w.enemies.filter((x: any) => x.alive)[0]; if (e) for (let i = 0; i < 6 && e.alive; i++) w.hitEnemy(e, Math.max(1, e.hp), { x: e.pos.x - 20, y: e.pos.y }, 0, 0, { seat: 0, ignoreShield: true }); });
  await ev(A, `await app.cmd('dev.grant', { gold: 321 });`);
  await sleep(800);
  const snap = await worldInfo(A);
  rec('INFO-L3', 'Pass', `trước: ${JSON.stringify(t0)}; sau hạ 1 quái: ${JSON.stringify(snap)}`);
  await ev(A, 'app.pause();');
  await tap(A, 'pause-party');
  await expect(A.getByTestId('lobby')).toBeVisible({ timeout: 20_000 });
  await expect(A.getByTestId('conn-ping')).toContainText('ms', { timeout: 20_000 });
  await tap(A, 'lobby-create'); await expect(A.getByTestId('lobby-code')).toBeVisible();
  const code = (await A.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  await typeCode(B, code); await expect(B.page.getByTestId('lobby-code')).toBeVisible({ timeout: 20_000 });
  // 22-7 chip trạng thái: chụp chip ở Hành trình khi đang trong phòng có bạn (A ✕ khỏi sảnh khi đang ở phòng?) — chỉ quan sát
  const dmp = (p: Page) => p.evaluate(() => ({ lobby: !!document.querySelector('[data-testid=lobby]'), regions: [...document.querySelectorAll('[data-testid^=lobby-region-]')].map((e) => (e as HTMLElement).dataset.testid), big: document.querySelector('.lb-msg')?.textContent ?? null, members: document.querySelectorAll('[data-testid^=member-][data-away]').length }));
  rec('INFO-L3 sau khi B vào', 'Pass', `A ${JSON.stringify(await dmp(A))} B ${JSON.stringify(await dmp(B.page))}`);
  const rid = (await dmp(A)).regions.map((x: any) => String(x).replace('lobby-region-', ''))[0] ?? 'crystal_mine';
  rec('INFO-L3 vùng mở khoá của A', 'Pass', await ev<string>(A, `return JSON.stringify(app.store.get().characters.map((c) => [c.name, c.unlockedRegions]));`));
  await tap(B, `lobby-region-${rid}`); if (await A.getByTestId(`lobby-region-${rid}`).count()) await tap(A, `lobby-region-${rid}`); await sleep(500);
  await tap(B, 'lobby-ready');
  await expect(A.getByTestId('lobby-count')).toBeVisible({ timeout: 15_000 });
  await waitForMaze(B.page); await sleep(1500);
  await A.waitForFunction(() => !!(window as any).__mca?.maze() && (window as any).__mca.party()?.net === 'ok', null, { timeout: 40_000 });
  const v = await worldInfo(A);
  await chk('TC-PARTY-22-4-4', async () => {
    expect(v.alive, `ván chung quái còn ${v.alive}/${v.total} (mê cung dở còn ${snap.alive}/${snap.total})`).toBe(v.total);
    expect(v.id).not.toBe(snap.id);
    await shot(A, 'TC-PARTY-22-4-4_van-A-667x375');
    return `ván chung bắt đầu mới: level ${v.id} (≠ ${snap.id}), quái ${v.alive}/${v.total} đủ (mê cung dở: ${snap.alive}/${snap.total}), vị trí đầu bản đồ ${JSON.stringify(v.tile)} (dở: ${JSON.stringify(snap.tile)})`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-22-4-4_van-A-667x375.png');
  // kết thúc ván → về Hành trình → Tiếp tục
  await A.evaluate(`(() => { const m = window.__mca.maze(); m.hostLink.end('win'); void window.__mca.app.completeLevel(m.runFacts()); })()`);
  await A.waitForFunction(() => { const s = (window as any).__mca.app.lobbySess; return s?.room.phase === 'lobby' && !s.room.locked; }, null, { timeout: 40_000 });
  await sleep(4000);
  await A.getByRole('button', { name: 'Đổi người chơi' }).click({ force: true, timeout: 10_000 }).catch(() => {});
  await sleep(2500);
  await A.getByRole('button', { name: /Đã hiểu/ }).click({ force: true, timeout: 3000 }).catch(() => {});
  await sleep(500);
  const trail: string[] = [];
  for (let i = 0; i < 7; i++) {
    if (await A.getByTestId('journey-resume').count()) { trail.push('Hành trình(có thẻ Tiếp tục)'); break; }
    const vl = A.getByRole('button', { name: /Về làng/ });
    if (await vl.count()) { trail.push('thẻ kết ván → Về làng'); await vl.first().click({ force: true, timeout: 5000 }).catch(() => {}); await sleep(3000); continue; }
    if (await A.getByTestId('lobby-leave').count()) { trail.push((await A.getByTestId('lobby-code').count()) ? 'sảnh(trong phòng) → ⬅' : 'sảnh/chọn → ⬅'); await A.getByTestId('lobby-leave').evaluate((e) => (e as HTMLElement).click()); await sleep(2000); continue; }
    trail.push('openJourneys'); await ev(A, 'app.openJourneys();'); await sleep(1500);
  }
  rec('INFO-22-2-2 đường đi', 'Pass', trail.join(' → '));
  await sleep(2000);
  rec('INFO-22-2-2 màn', 'Pass', await A.evaluate(() => JSON.stringify({ tid: [...document.querySelectorAll('[data-testid]')].map((e) => (e as HTMLElement).dataset.testid).slice(0, 40), txt: (document.body.innerText || '').slice(0, 100).replace(/\n/g, ' ') })));
  await shot(A, 'TC-PARTY-22-2-2_man-A-667x375');
  await chk('TC-PARTY-22-2-2', async () => {
    await expect(A.getByTestId('journey-resume')).toBeVisible({ timeout: 15_000 });
    await markShot(A, '[data-testid=journey-resume]', 'TC-PARTY-22-2-2_A-667x375');
    // 22-7 quan sát chip 👥 ở Hành trình
    const chip = await A.getByTestId('journey-party').evaluate((e) => ({ cls: e.className, html: e.innerHTML.slice(0, 200), op: getComputedStyle(e).opacity, filt: getComputedStyle(e).filter, w: Math.round(e.getBoundingClientRect().width), h: Math.round(e.getBoundingClientRect().height), dot: !!e.querySelector('[class*=dot],.on,.live') }));
    await shot(A, 'TC-PARTY-22-7-1_journeys-667x375');
    rec('INFO-22-7 chip', 'Pass', JSON.stringify(chip));
    const cs = () => A.evaluate(() => { const e = document.querySelector('[data-testid=journey-party]') as HTMLElement; const ic = e.querySelector('.coop-icon') as HTMLElement | null; return { cls: e.className, live: e.dataset.live, dot: !!e.querySelector('.party-dot'), filt: ic ? getComputedStyle(ic).filter : null }; });
    rec('INFO-22-7 chip chi tiết', 'Pass', JSON.stringify(await cs()));
    await markShot(A, '[data-testid=journey-party]', 'TC-PARTY-22-7-1_chip-667x375');
    await tap(A, 'journey-resume');
    await A.waitForFunction((l) => (window as any).__mca?.maze()?.world.level.id === l, LV, { timeout: 40_000 });
    await sleep(800);
    const r = await worldInfo(A); const st = await state({ page: A } as any);
    expect(r.id).toBe(snap.id); expect(r.alive, `quái ${r.alive} vs ${snap.alive}`).toBe(snap.alive);
    expect(Math.abs(r.tile.tx - snap.tile.tx) + Math.abs(r.tile.ty - snap.tile.ty)).toBeLessThanOrEqual(1);
    return `sau ván chung → Hành trình có thẻ Tiếp tục (${chip.w}×${chip.h}); chạm → đúng mê cung cũ ${r.id}, quái còn ${r.alive}/${r.total} (như lúc dở ${snap.alive}), vị trí ${JSON.stringify(r.tile)} (dở ${JSON.stringify(snap.tile)}), vàng ${st.gold}`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-22-2-2_A-667x375.png');
  await ctxA.close(); await B.ctx.close();
});
