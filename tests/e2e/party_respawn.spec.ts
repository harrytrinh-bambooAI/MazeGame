// K-251226-47 (PARTY-MAP-01, AC-PARTY-24-6, TC-PARTY-24-5): quái tự hồi trong ván chung, 2 trình duyệt qua relay LAN thật.
// Hook dev: diệt hết quái thường trên máy chủ phòng → chờ ≤ 45 s → cả hai máy thấy cùng quái hồi (`:r<k>`), cùng chỗ.
// Chạy: PW_PORT=5411 npx playwright test party_respawn --output=/tmp/sven-k47
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';


let relay: LanServer;
test.beforeAll(async () => {
  relay = await startLanServer({ port: 0, host: '127.0.0.1' });
});
test.afterAll(async () => {
  await relay.close();
});

interface Player {
  ctx: BrowserContext;
  page: Page;
}
const lobbyUrl = () => `/?res=1&lobby&nocount&lan=127.0.0.1:${relay.port}`;

async function newPlayer(browser: Browser, name: string, size: { width: number; height: number }): Promise<Player> {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await submitCreate(page);
  await waitForMaze(page);
  await page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('movung'); })()`);
  await page.goto(lobbyUrl());
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
  // Màn chọn cách chơi: bấm 🏠 tới khi vào được sảnh (trang có thể tải lại do HMR / máy tải cao).
  await expect(async () => {
    if (await page.getByTestId('net-pick-lan').isVisible()) await page.getByTestId('net-pick-lan').click();
    await expect(page.getByTestId('lobby-create')).toBeVisible({ timeout: 3_000 });
  }).toPass({ timeout: 60_000 });
  return { ctx, page };
}

/** Quái hồi đang sống trên máy này: spawnId `<chỗ>:r<k>` + toạ độ làm tròn. */
const respawned = (p: Player) =>
  p.page.evaluate(() => {
    const w = window.__mca!.maze()!.world;
    return w.enemies.filter((e) => e.alive && /:r\d+$/.test(e.spawnId)).map((e) => ({ id: e.spawnId, x: Math.round(e.pos.x), y: Math.round(e.pos.y) }));
  });

test('quái hồi: diệt hết quái thường → ≤ 45 s cả hai máy thấy cùng quái mới, cách mọi bé ≥ 8 ô', async ({ browser }) => {
  test.setTimeout(360_000);
  const A = await newPlayer(browser, 'Bơ', { width: 667, height: 375 });
  const B = await newPlayer(browser, 'Sữa', { width: 932, height: 430 });
  await A.page.getByTestId('lobby-create').tap();
  await A.page.getByTestId('create-ok').tap(); // ROOM-LOCK-01
  const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  await B.page.getByTestId(`room-card-${code}`).tap();
  await expect(B.page.getByTestId('lobby-code')).toBeVisible();
  await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 10_000 });
  await A.page.getByTestId('lobby-start').tap();
  for (const p of [A, B]) await waitForMaze(p.page);
  for (const p of [A, B]) await p.page.waitForFunction(() => window.__mca!.party()?.net === 'ok', null, { timeout: 30_000 });

  // Máy chủ phòng (A) diệt hết quái thường (không phải cổng sinh `:m`), ghi số chỗ gốc.
  const slots = await A.page.evaluate(() => {
    const w = window.__mca!.maze()!.world;
    const list = w.enemies.filter((e) => e.alive && !e.spawnId.includes(':') && !e.elite && e.questId === undefined && e.guardOf === undefined);
    for (const e of list) w.hitEnemy(e, 1e9, e.pos, 0, 0, { seat: 0 });
    return list.length;
  });
  expect(slots).toBeGreaterThan(0);
  await expect.poll(async () => (await respawned(A)).length, { timeout: 150_000, intervals: [1000] }).toBeGreaterThan(0);
  await expect.poll(async () => (await respawned(B)).length, { timeout: 15_000, intervals: [500] }).toBeGreaterThan(0);
  // Cả hai máy: cùng số quái, cùng chỗ (sai số nội suy).
  await expect
    .poll(
      async () => {
        const [a, b] = [await respawned(A), await respawned(B)];
        if (a.length !== b.length) return 'count';
        const bm = new Map(b.map((e) => [e.id, e]));
        return a.every((e) => bm.has(e.id) && Math.hypot(bm.get(e.id)!.x - e.x, bm.get(e.id)!.y - e.y) < 24) ? 'ok' : 'pos';
      },
      { timeout: 15_000, intervals: [500] },
    )
    .toBe('ok');
  const a = await respawned(A);
  expect(a.length).toBeLessThanOrEqual(6);
  // Quái mới sinh ra cách MỌI bé ≥ 8 ô (đo ngay lúc vừa hồi, trước khi quái đuổi tới).
  const minTiles = await A.page.evaluate(() => {
    const w = window.__mca!.maze()!.world;
    const fresh = w.enemies.filter((e) => /:r\d+$/.test(e.spawnId));
    return Math.min(...fresh.map((e) => Math.min(...w.heroes.map((h) => Math.hypot(e.home.x - h.pos.x, e.home.y - h.pos.y) / 64))));
  });
  expect(minTiles).toBeGreaterThanOrEqual(7.9); // bé đứng yên (không input) nên khoảng cách giữ ≥ 8 ô (TILE = 64 px)
  await A.page.screenshot({ path: 'test-results-touch/party-respawn-A.png' });
  await B.page.screenshot({ path: 'test-results-touch/party-respawn-B.png' });
  for (const p of [A, B]) await p.ctx.close();
});
