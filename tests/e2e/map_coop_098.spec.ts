// US-098M-6 · màn bản đồ to khi chơi chung: hai máy qua relay LAN cục bộ. Ảnh: đặt MAP_SHOTS=<thư mục>.
import { expect, test, type Browser, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { ALL_TUTORIALS, waitForMaze, submitCreate } from './helpers';

test.setTimeout(600_000);
const SHOTS = process.env['MAP_SHOTS'];
const shot = async (page: Page, name: string) => {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` });
};
let relay: LanServer;
test.beforeAll(async () => {
  relay = await startLanServer({ port: 0, host: '127.0.0.1' });
});
test.afterAll(async () => {
  await relay.close();
});

async function newPlayer(browser: Browser, name: string, width: number, height: number) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.addInitScript((ids) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, ALL_TUTORIALS);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await submitCreate(page);
  await waitForMaze(page);
  await page.goto(`/?res=1&lobby&lan=127.0.0.1:${relay.port}`);
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 60_000 });
  await page.getByTestId('net-pick-lan').click();
  return page;
}

const screen = (p: Page) => p.evaluate(() => window.__mca!.app.store.get().screen as string);
const worldTime = (p: Page) => p.evaluate(() => window.__mca!.maze()!.world.time);
/** Vị trí + trạng thái bé ghế `seat` theo World của máy `p`. */
const hero = (p: Page, seat: number) => p.evaluate((s) => ((h) => ({ x: h.pos.x, y: h.pos.y, state: h.state as string }))(window.__mca!.maze()!.world.heroes[s]!), seat);
const input = (p: Page, i: { mx?: number; my?: number; attack?: boolean } | null) =>
  p.evaluate((x) => window.__mca!.setInput(x ? { mx: 0, my: 0, attack: false, interact: false, ...x } : null), i);
const mapOpen = (p: Page) => p.evaluate(() => window.__mca!.hud()!.mapOpen);
const openMap = async (p: Page) => {
  await p.keyboard.press('m');
  await expect(p.getByTestId('map-canvas')).toBeVisible({ timeout: 15_000 });
};
const mate = (p: Page) => p.getByTestId('map-mate');
const matePos = async (p: Page) => (await mate(p).boundingBox())!;

/** Đẩy bé ghế `seat` đi (thử 4 hướng, khỏi kẹt tường) tới khi vị trí đổi > 20 px. */
async function walk(driver: Page, host: Page, seat: number) {
  const from = await hero(host, seat);
  for (const dir of [{ mx: 1 }, { mx: -1 }, { my: 1 }, { my: -1 }]) {
    await input(driver, dir);
    const moved = await host
      .waitForFunction(([s, x, y]) => ((h) => Math.hypot(h.pos.x - x!, h.pos.y - y!) > 20)(window.__mca!.maze()!.world.heroes[s!]!), [seat, from.x, from.y], { timeout: 3_000 })
      .then(() => true, () => false);
    await input(driver, null);
    if (moved) return;
  }
  throw new Error(`bé ghế ${seat} không đi được`);
}

test('AC 6-1..6-4: hai máy, bản đồ không dừng ván của bạn', async ({ browser }) => {
  const A = await newPlayer(browser, 'Bo', 667, 375); // chủ phòng, ghế 0
  const B = await newPlayer(browser, 'Sua', 932, 430); // máy khách, ghế 1
  await A.getByTestId('lobby-create').tap();
  await A.getByTestId('create-ok').tap();
  await expect(A.getByTestId('lobby-code')).toBeVisible();
  const code = (await A.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  await B.getByTestId(`room-card-${code}`).click();
  await expect(B.getByTestId('lobby-code')).toBeVisible();
  await expect(A.getByTestId('lobby-start')).toBeEnabled({ timeout: 20_000 });
  await A.getByTestId('lobby-start').tap();
  for (const p of [A, B]) {
    await p.waitForFunction(() => !!window.__mca?.maze() && window.__mca.party()?.net === 'ok' && window.__mca.hud()?.mapInfo != null, null, { timeout: 90_000 });
  }

  await A.evaluate(() => window.__mca!.partyCalm()); // quái đẩy lùi làm sai phép đo đứng yên; bé ngã dùng partyDown

  for (const [me, mine, other, theirs, role] of [[A, 0, B, 1, 'chu'], [B, 1, A, 0, 'khach']] as const) {
    await test.step(`${role}: 6-1 đứng yên · 6-2 chấm bạn chạy theo · ván bạn chạy tiếp`, async () => {
      await openMap(me);
      expect(await mapOpen(other)).toBe(false);
      await expect(other.getByTestId('map-full')).toHaveCount(0);
      await expect(mate(me)).toHaveCount(1);
      await expect(me.getByTestId('hud-ping')).toBeHidden(); // AC 2-1
      await expect(me.getByTestId('map-hero')).toBeVisible();
      const still = await hero(A, mine);
      await input(me, { mx: 1, attack: true });
      const t = [await worldTime(A), await worldTime(B)];
      // Đo đứng yên TRƯỚC khi bạn đi (bạn đi sát có thể đẩy nhau).
      await A.waitForFunction((t0) => window.__mca!.maze()!.world.time > t0 + 1500, t[0]!, { timeout: 30_000 });
      const now = await hero(A, mine);
      expect(Math.hypot(now.x - still.x, now.y - still.y), 'đang mở bản đồ thì đứng yên').toBeLessThan(2);
      expect(now.state).not.toBe('attack');
      const dot = await matePos(me);
      await walk(other, A, theirs);
      await expect.poll(async () => ((d) => Math.hypot(d.x - dot.x, d.y - dot.y))(await matePos(me)), { timeout: 10_000 }).toBeGreaterThan(1);
      expect(await worldTime(A)).toBeGreaterThan(t[0]!);
      expect(await worldTime(B)).toBeGreaterThan(t[1]!);
      await shot(me, `coop-${role}-mo-ban-do`);
    });

    await test.step(`${role}: 6-1 bị đánh tới ngã, màn không tự đóng; đóng thì điều khiển lại`, async () => {
      await A.evaluate((s) => window.__mca!.partyDown(s), mine);
      await A.waitForFunction((s) => window.__mca!.maze()!.world.heroes[s]!.state === 'down', mine, { timeout: 30_000 });
      await me.waitForTimeout(1500);
      expect(await mapOpen(me)).toBe(true);
      await expect(me.getByTestId('map-full')).toBeVisible();
      await expect(me.getByTestId('map-full')).not.toContainText(/máu|ngã|ngủ/i);
      await shot(me, `coop-${role}-nga`);
      await input(me, null);
      await A.evaluate((s) => {
        const h = window.__mca!.maze()!.world.heroes[s]!;
        Object.assign(h, { state: 'idle', hp: h.maxHp, reviveMs: 0 });
      }, mine);
      await me.keyboard.press('m');
      await expect(me.getByTestId('map-full')).toHaveCount(0);
      await me.waitForFunction((s) => window.__mca!.maze()!.world.heroes[s]!.state !== 'down', mine, { timeout: 15_000 });
      await walk(me, A, mine);
    });
  }

  await test.step('6-3: chủ phòng mở cổng một nấc, cột phải máy khách đổi theo', async () => {
    await openMap(B);
    const row = B.locator('[data-step="gate:key"]');
    await B.waitForTimeout(600);
    while (!(await row.isVisible()) && (await B.getByTestId('map-quests-next').isEnabled())) await B.getByTestId('map-quests-next').tap();
    await expect(row).toBeVisible();
    const before = await row.innerText();
    await A.evaluate(() => {
      const w = window.__mca!.maze()!.world;
      w.hero.keys += 1;
    });
    // Số chìa của đội phải sang máy khách trước, rồi màn mới đổi theo.
    await B.waitForFunction(() => window.__mca!.maze()!.world.partyKeys === 1, null, { timeout: 15_000 });
    await expect(row).not.toHaveText(before, { timeout: 5_000, useInnerText: true });
    await shot(B, 'coop-khach-nhat-chia');
  });

  await test.step('6-4: đội xong màn và sang map mới, bản đồ tự đóng, không kẹt', async () => {
    await A.evaluate(`(() => { const m = window.__mca.maze(); m.finished = true; m.partyEnded = true; m.hostLink?.end('win'); return window.__mca.app.completeLevel(); })()`);
    for (const p of [A, B]) await expect(p.getByTestId('victory')).toBeVisible({ timeout: 60_000 });
    await expect(B.getByTestId('map-full')).toHaveCount(0);
    await A.getByTestId('new-maze').tap();
    for (const p of [A, B]) {
      await expect.poll(() => screen(p), { timeout: 60_000 }).toBe('playing');
      await p.waitForFunction(() => window.__mca!.party()?.net === 'ok' && window.__mca!.hud()?.mapInfo != null, null, { timeout: 60_000 });
      await expect(p.getByTestId('map-full')).toHaveCount(0);
      expect(await mapOpen(p)).toBe(false);
      const t = await worldTime(p);
      await expect.poll(() => worldTime(p), { timeout: 10_000 }).toBeGreaterThan(t);
    }
  });

  await test.step('6-4: bé rời phòng khi đang mở bản đồ; 6-2: bạn rời thì chấm ẩn', async () => {
    await openMap(A);
    await openMap(B);
    await B.evaluate(() => void window.__mca!.app.quitToTitle());
    await expect(B.getByTestId('map-full')).toHaveCount(0, { timeout: 15_000 });
    await expect(mate(A)).toHaveCount(0, { timeout: 40_000 });
    await expect(A.getByTestId('map-full')).toBeVisible();
  });
});
