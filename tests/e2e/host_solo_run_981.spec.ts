// K-251231-981: ván chơi chung KHÔNG được ghi / xoá ô "mê cung đang dở" của chơi một mình (mỗi máy).
// Relay LAN cục bộ trong tiến trình, ID thử. Chạy: PW_PORT=5486 npx playwright test --project=chromium --workers=1 tests/e2e/host_solo_run_981.spec.ts
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';

let relay: LanServer;
test.beforeAll(async () => {
  relay = await startLanServer({ port: 0, host: '127.0.0.1', hostGraceMs: 3000 });
});
test.afterAll(async () => {
  await relay.close();
});

type P = { ctx: BrowserContext; page: Page; id: string; name: string };
type Run = { level: string; run: string; at: number } | null;
const lobbyUrl = () => `/?res=1&lobby&nocount&lan=127.0.0.1:${relay.port}`;
const ev = <T>(p: P, js: string) => p.page.evaluate(js) as Promise<T>;

/** Ô lượt dở trong bản lưu của bé (đọc lại từ kho của máy). */
const slot = (p: P) =>
  ev<Run>(p, `(async () => { const app = window.__mca.app; await new Promise(r => setTimeout(r, 800)); await app.service.openCharacter('${p.id}'); const m = app.activeMaze('${p.id}'); return m ? { level: m.levelId, run: m.runId, at: m.updatedAt } : null; })()`);

async function player(browser: Browser, name: string, solo: boolean): Promise<P> {
  const ctx = await browser.newContext({ viewport: { width: 932, height: 430 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await submitCreate(page);
  await waitForMaze(page);
  const p = { ctx, page, name, id: await page.evaluate(() => window.__mca!.app.store.get().charId as string) };
  // solo = có sẵn một lượt dở chơi một mình; không thì xoá sạch ô.
  if (solo) await ev(p, `window.__mca.app.bus.emit('saveNow')`);
  else await ev(p, `(async () => { window.__mca.maze().finished = true; await window.__mca.app.endMaze(); })()`);
  // Về màn chọn trước khi lấy mốc: cảnh một mình đã đóng, không còn tự ghi thêm.
  await ev(p, `(async () => { await new Promise(r => setTimeout(r, 800)); await window.__mca.app.quitToTitle(); })()`);
  return p;
}
async function toLobby(p: P) {
  await p.page.goto(lobbyUrl());
  await expect(p.page.getByTestId('lobby')).toBeVisible({ timeout: 60_000 });
  await p.page.getByTestId('net-pick-lan').click();
}
async function startTeam(host: P, guest: P) {
  await toLobby(host);
  await toLobby(guest);
  await host.page.getByTestId('lobby-create').tap();
  await host.page.getByTestId('create-ok').tap();
  await expect(host.page.getByTestId('lobby-code')).toBeVisible({ timeout: 30_000 });
  const code = (await host.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  await guest.page.getByTestId('lobby-enter-code').tap();
  for (const d of code) await guest.page.getByTestId(`key-${d}`).tap();
  await guest.page.getByTestId('key-ok').tap();
  await expect(host.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 30_000 });
  await host.page.getByTestId('lobby-start').tap();
  for (const p of [host, guest]) await p.page.waitForFunction(() => !!window.__mca?.maze() && !!window.__mca.party() && window.__mca.party()!.net !== 'closed', null, { timeout: 90_000 });
}
/** Ép đến hạn tự lưu 30 s ở khung kế tiếp. */
const forceAutosave = async (p: P) => {
  await ev(p, `window.__mca.maze().lastSaveAt = -1e9`);
  await p.page.waitForTimeout(1500);
};
/** Chờ thật quá 30 s giờ ván (máy tải cao giờ ván chạy chậm hơn đồng hồ). */
const realWait = (p: P) => p.page.waitForFunction(() => window.__mca!.maze()!.world.time > 31_000, null, { timeout: 480_000, polling: 1000 });
const win = (p: P) => ev(p, `(async () => { const m = window.__mca.maze(); m.finished = true; m.partyEnded = true; m.hostLink?.end('win'); await window.__mca.app.completeLevel(); })()`);
const report: string[] = [];
function same(label: string, before: Run, after: Run) {
  report.push(`${JSON.stringify(after) === JSON.stringify(before) ? 'GIỮ ' : 'ĐỔI '} ${label}: ${before?.level ?? 'trống'} -> ${after?.level ?? 'trống'}`);
  expect.soft(after, label).toEqual(before);
}
test.afterEach(() => {
  console.log(report.splice(0).join('\n'));
});

test('A. chờ thật >30 s, rớt mạng → khách lên làm chủ, thoát giữa chừng', async ({ browser }) => {
  test.setTimeout(900_000);
  const A = await player(browser, 'Bo', true);
  const B = await player(browser, 'Sua', true);
  const a0 = await slot(A);
  const b0 = await slot(B);
  expect(a0).not.toBeNull();
  expect(b0).not.toBeNull();
  await startTeam(A, B);
  await realWait(A);
  same('chủ phòng, tự lưu sau >30 s', a0, await slot(A));
  same('khách, sau >30 s', b0, await slot(B));
  await A.ctx.setOffline(true);
  await expect.poll(() => ev(B, `window.__mca.party()?.role`), { timeout: 60_000 }).toBe('host');
  await forceAutosave(B);
  same('khách lên làm chủ, tự lưu', b0, await slot(B));
  await ev(B, `window.__mca.app.quitToTitle()`);
  same('chủ mới thoát giữa chừng', b0, await slot(B));
  await A.ctx.setOffline(false);
  await A.page.goto('/?res=1'); // máy chủ cũ tải lại giữa ván
  await A.page.waitForFunction(() => !!window.__mca?.app, null, { timeout: 60_000 });
  same('chủ phòng rớt mạng rồi tải lại', a0, await slot(A));
  await A.ctx.close();
  await B.ctx.close();
});

test('B. chủ phòng xong ván, làng chung; khách thoát giữa chừng; đường đua một mình', async ({ browser }) => {
  test.setTimeout(600_000);
  const A = await player(browser, 'Bo', true);
  const B = await player(browser, 'Sua', true);
  const a0 = await slot(A);
  const b0 = await slot(B);
  await startTeam(A, B);
  await forceAutosave(A);
  await win(A);
  for (const p of [A, B]) await expect(p.page.getByTestId('victory')).toBeVisible({ timeout: 60_000 });
  same('chủ phòng xong ván', a0, await slot(A));
  same('khách xong ván', b0, await slot(B));
  await A.page.getByTestId('victory-village').tap();
  for (const p of [A, B]) await p.page.waitForFunction(() => window.__mca!.maze()?.world.level.id === 'village' && !!window.__mca!.party(), null, { timeout: 90_000 });
  await forceAutosave(A);
  await ev(A, `window.__mca.app.bus.emit('saveNow')`);
  same('làng chung (chủ phòng)', a0, await slot(A));
  await ev(A, `window.__mca.app.quitToTitle()`);
  await startTeam(A, B);
  await ev(B, `window.__mca.app.quitToTitle()`);
  same('khách thoát giữa chừng', b0, await slot(B));
  await ev(A, `window.__mca.app.quitToTitle()`);
  same('chủ phòng bỏ giữa chừng', a0, await slot(A));
  // Đường đua: màn ngắn, không được đụng lượt dở.
  await ev(A, `window.__mca.app.play('${A.id}', 'race:forest:1')`);
  await A.page.waitForFunction(() => window.__mca!.maze()?.world.level.id.startsWith('race:'), null, { timeout: 60_000 });
  await forceAutosave(A);
  await ev(A, `window.__mca.app.quitToTitle()`);
  same('đường đua một mình', a0, await slot(A));
  await A.ctx.close();
  await B.ctx.close();
});

test('C. không có lượt dở từ trước → không sinh lượt dở giả; chơi một mình vẫn tự lưu và chơi tiếp', async ({ browser }) => {
  test.setTimeout(600_000);
  const A = await player(browser, 'Bo', false);
  const B = await player(browser, 'Sua', false);
  expect(await slot(A)).toBeNull();
  expect(await slot(B)).toBeNull();
  await startTeam(A, B);
  await forceAutosave(A);
  await ev(B, `window.__mca.app.bus.emit('saveNow')`);
  same('chủ phòng giữa ván, ô vốn trống', null, await slot(A));
  same('khách bấm lưu (tạm dừng/balo), ô vốn trống', null, await slot(B));
  await ev(A, `window.__mca.app.quitToTitle()`);
  same('chủ phòng thoát, ô vốn trống', null, await slot(A));
  // Một mình: tự lưu 30 s vẫn ghi, thoát rồi chơi tiếp đúng lượt.
  await ev(A, `window.__mca.app.play('${A.id}', 'forest_01')`);
  await A.page.waitForFunction(() => window.__mca!.maze()?.world.level.id === 'forest_01' && !window.__mca!.party(), null, { timeout: 60_000 });
  await forceAutosave(A);
  const solo = await slot(A);
  expect(solo?.level).toBe('forest_01');
  await ev(A, `window.__mca.app.quitToTitle()`);
  await ev(A, `window.__mca.app.resumeMaze('${A.id}')`);
  await A.page.waitForFunction(() => window.__mca!.maze()?.world.level.id === 'forest_01', null, { timeout: 60_000 });
  expect((await slot(A))?.run).toBe(solo!.run);
  await A.ctx.close();
  await B.ctx.close();
});
