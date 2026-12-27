// IN-54 / IN-55 (hotfix 0.7.3): đội luôn giữ — khách không có Chơi tiếp, đội trưởng bấm cả đội sang màn kế; kick 👢 / rời 🚪; chọn map chỉ đội trưởng;
// chấm của mình trên bản đồ nhỏ có vòng đỏ. Ảnh: Docs/qa/party-hotfix/. Chạy: PW_PORT=5203 npx playwright test --workers=1 tests/e2e/party_hotfix.spec.ts
import { mkdirSync } from 'node:fs';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { skipTutorials, waitForMaze } from './helpers';

const OUT = 'Docs/qa/party-hotfix';
mkdirSync(OUT, { recursive: true });
const SIZES = [{ w: 667, h: 375 }, { w: 932, h: 430 }, { w: 1920, h: 1080 }] as const;
const screen = (page: Page) => page.evaluate(() => window.__mca!.app.store.get().screen as string);
const dotInfo = (page: Page) =>
  page.evaluate(() => {
    const h = window.__mca!.hud() as any;
    const m = h.mini;
    const me = h.maze.world.hero;
    return { red: m.dot.strokeColor, vis: m.dot.visible, ok: Math.abs(m.dot.x - (m.img.x + (me.pos.x / 64) * m.scale)) < 1, seat: h.maze.world.viewSeat };
  });
/** Không cuộn dọc + mọi nút trong `root` ≥ 44 px. */
async function fits(page: Page, root: string) {
  const r = await page.evaluate((sel) => {
    const el = document.querySelector(sel) as HTMLElement | null;
    const small = [...(el?.querySelectorAll('button') ?? [])].map((b) => b.getBoundingClientRect()).filter((b) => b.width > 0 && (b.width < 43.5 || b.height < 43.5)).length;
    return { scroll: document.documentElement.scrollHeight > innerHeight + 1 || (el ? el.scrollHeight > el.clientHeight + 1 : true), small };
  }, root);
  expect(r.scroll, `${root} cuộn dọc`).toBe(false);
  expect(r.small, `${root} nút < 44 px`).toBe(0);
}

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    const touch = w < 1000;
    test.use({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });

    async function join(browser: Browser, relay: LanServer, names: string[]) {
      const players = [] as { ctx: Awaited<ReturnType<Browser['newContext']>>; page: Page }[];
      for (const name of names) {
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: touch, hasTouch: touch });
        const page = await ctx.newPage();
        await skipTutorials(page);
        await page.goto('/?res=1');
        await page.getByTestId('register-name').fill(name);
        await page.keyboard.press('Enter');
        await waitForMaze(page);
        await page.goto(`/?res=1&lobby&lan=127.0.0.1:${relay.port}`);
        await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
        await expect(async () => {
          if (await page.getByTestId('net-pick-lan').isVisible()) await page.getByTestId('net-pick-lan').click();
          await expect(page.getByTestId('lobby-create')).toBeVisible({ timeout: 3_000 });
        }).toPass({ timeout: 60_000 });
        players.push({ ctx, page });
      }
      const [A, ...rest] = players as [(typeof players)[0], ...typeof players];
      await A.page.getByTestId('lobby-create').click();
      await A.page.getByTestId('create-ok').click();
      await expect(A.page.getByTestId('lobby-code')).toBeVisible();
      const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
      for (const p of rest) await p.page.getByTestId(`room-card-${code}`).click();
      await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 10_000 });
      return players;
    }

    test('IN-55: chơi một mình có chấm mình viền đỏ', async ({ page }) => {
      await skipTutorials(page);
      await page.goto('/?res=1');
      await page.getByTestId('register-name').fill('Bo');
      await page.keyboard.press('Enter');
      await waitForMaze(page);
      await page.waitForTimeout(1200);
      const d = await dotInfo(page);
      expect(d).toMatchObject({ red: 0xff2d2d, vis: true, ok: true });
      await page.screenshot({ path: `${OUT}/solo-minimap-${w}x${h}.png` });
    });

    test('n=2: khách không có Chơi tiếp, đội trưởng bấm cả đội đi; kick/chọn map; vòng đỏ đúng mình', async ({ browser }) => {
      test.setTimeout(240_000);
      const relay = await startLanServer({ port: 0, host: '127.0.0.1' });
      const [A, B] = await join(browser, relay, ['Bo', 'Sua']);
      // Sảnh: đội trưởng có 👢 cạnh bạn + chọn map; khách có 🚪, không có 👢.
      await expect(A!.page.getByTestId('kick-1')).toBeVisible();
      await expect(B!.page.getByTestId('lobby-leave')).toHaveText('🚪');
      await expect(B!.page.locator('[data-testid^="kick-"]')).toHaveCount(0);
      await expect(B!.page.locator('[data-testid^="lobby-region-"]')).toHaveCount(0);
      await fits(A!.page, '[data-testid="lobby"]');
      await fits(B!.page, '[data-testid="lobby"]');
      await A!.page.screenshot({ path: `${OUT}/lobby-captain-${w}x${h}.png` });
      await B!.page.screenshot({ path: `${OUT}/lobby-guest-${w}x${h}.png` });
      await A!.page.getByTestId('lobby-start').click();
      for (const p of [A!, B!]) await p.page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 60_000 });
      for (const p of [A!, B!]) await p.page.waitForFunction(() => window.__mca!.party()?.net === 'ok', null, { timeout: 30_000 });
      await A!.page.waitForTimeout(1200);
      const da = await dotInfo(A!.page);
      const db = await dotInfo(B!.page);
      expect(da).toMatchObject({ red: 0xff2d2d, vis: true, ok: true, seat: 0 });
      expect(db).toMatchObject({ red: 0xff2d2d, vis: true, ok: true, seat: 1 });
      await A!.page.screenshot({ path: `${OUT}/minimap-captain-${w}x${h}.png` });
      await B!.page.screenshot({ path: `${OUT}/minimap-guest-${w}x${h}.png` });
      // Thắng màn
      await A!.page.evaluate(`(() => { const m = window.__mca.maze(); m.finished = true; m.partyEnded = true; m.hostLink?.end('win'); return window.__mca.app.completeLevel(); })()`);
      for (const p of [A!, B!]) await expect(p.page.getByTestId('victory')).toBeVisible({ timeout: 30_000 });
      await expect(A!.page.getByTestId('new-maze')).toHaveAttribute('data-next', 'ready', { timeout: 15_000 });
      await expect(B!.page.getByTestId('victory-wait-lead')).toBeVisible();
      await expect(B!.page.getByTestId('new-maze')).toHaveCount(0);
      await expect(B!.page.getByTestId('replay')).toHaveCount(0);
      await expect(B!.page.getByTestId('victory-village')).toHaveCount(0);
      await expect(A!.page.getByTestId('victory-village')).toBeVisible();
      await expect(B!.page.getByTestId('victory-leave')).toBeVisible();
      await expect(B!.page.locator('[data-testid^="vic-map-"]:not([data-testid="vic-map-picked"])')).toHaveCount(0);
      await expect(B!.page.getByTestId('vic-map-picked')).toBeVisible();
      await expect(B!.page.locator('[data-testid^="vic-kick-"]')).toHaveCount(0);
      // Kick: xác nhận bằng ✔ rồi gọi lệnh (lệnh mạng của Justin; ở đây giả để kiểm nối dây UI).
      await A!.page.evaluate(`(() => { const s = window.__mca.app.keptLobby; s.kickMember = (seat) => { window.__kicked = seat; return true; }; })()`);
      await A!.page.getByTestId('vic-kick-1').click();
      await expect(A!.page.getByTestId('vic-kick-1-yes')).toBeVisible();
      await A!.page.getByTestId('vic-kick-1-no').click();
      expect(await A!.page.evaluate(() => (window as any).__kicked)).toBeUndefined();
      await A!.page.getByTestId('vic-kick-1').click();
      await A!.page.getByTestId('vic-kick-1-yes').click();
      expect(await A!.page.evaluate(() => (window as any).__kicked)).toBe(1);
      await fits(A!.page, '[data-testid="victory"]');
      await fits(B!.page, '[data-testid="victory"]');
      await A!.page.screenshot({ path: `${OUT}/victory-captain-${w}x${h}.png` });
      await B!.page.screenshot({ path: `${OUT}/victory-guest-${w}x${h}.png` });
      await A!.page.getByTestId('new-maze').click();
      for (const p of [A!, B!]) await expect.poll(() => screen(p.page), { timeout: 30_000 }).toBe('playing');
      await A!.ctx.close();
      await B!.ctx.close();
      await relay.close();
    });

    if (w === 667)
      test('IN-57: ≥3 ván liên tiếp giữ đội; đội trưởng thoát → người kế thấy 👑 + nút Đi tiếp', async ({ browser }) => {
        test.setTimeout(300_000);
        const relay = await startLanServer({ port: 0, host: '127.0.0.1', hostGraceMs: 2000, graceMs: 6000 });
        const [A, B] = await join(browser, relay, ['Bo', 'Sua']);
        await A!.page.getByTestId('lobby-start').click();
        const win = async () => {
          for (const p of [A!, B!]) await p.page.waitForFunction(() => !!window.__mca?.maze() && window.__mca!.party()?.net === 'ok', null, { timeout: 60_000 });
          await A!.page.evaluate(`(() => { const m = window.__mca.maze(); m.finished = true; m.partyEnded = true; m.hostLink?.end('win'); return window.__mca.app.completeLevel(); })()`);
          for (const p of [A!, B!]) await expect(p.page.getByTestId('victory')).toBeVisible({ timeout: 30_000 });
        };
        for (let round = 1; round <= 3; round++) {
          await win();
          await expect(B!.page.getByTestId('victory-wait-lead')).toBeVisible();
          await expect(B!.page.getByTestId('new-maze')).toHaveCount(0);
          await expect(A!.page.getByTestId('new-maze')).toHaveAttribute('data-next', 'ready', { timeout: 20_000 });
          await expect(A!.page.getByTestId('new-maze')).toContainText('Đi tiếp');
          await A!.page.getByTestId('new-maze').click();
          for (const p of [A!, B!]) await expect.poll(() => screen(p.page), { timeout: 30_000 }).toBe('playing');
        }
        await win();
        await A!.ctx.close(); // đội trưởng thoát
        await expect(B!.page.getByTestId('new-maze')).toBeVisible({ timeout: 30_000 });
        await expect(B!.page.getByTestId('victory-wait-lead')).toHaveCount(0);
        await B!.page.screenshot({ path: `${OUT}/captain-left-new-leader-${w}x${h}.png` });
        await B!.ctx.close();
        await relay.close();
      });

    if (w === 667)
      test('IN-61: ô chiêu trống ghi cấp mở chiêu kế tiếp theo hệ chiêu mới', async ({ page }) => {
        await skipTutorials(page);
        await page.goto('/?res=1');
        await page.getByTestId('register-name').fill('Sua');
        await page.keyboard.press('Enter');
        await waitForMaze(page);
        const labels = () => page.evaluate(() => { const h = window.__mca!.hud() as any; return [h.skillK, h.skillL, h.skillSp].map((s: any) => s.list[2].text as string); });
        await page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('level 5'); })()`);
        await page.waitForTimeout(1500);
        const l5 = await labels();
        console.log('lv5', JSON.stringify(l5));
        expect(l5[1]).toBe('Cấp 10');
        await page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('level 15'); })()`);
        await page.waitForTimeout(1500);
        const l15 = await labels();
        console.log('lv15', JSON.stringify(l15));
        expect(l15[2]).toBe('Cấp 20');
        await page.screenshot({ path: `${OUT}/skill-slot-labels-${w}x${h}.png` });
      });

    if (w === 667)
      test('thành viên 🚪 rời đội: hỏi ✔/✖ rồi về xem sảnh', async ({ browser }) => {
        test.setTimeout(180_000);
        const relay = await startLanServer({ port: 0, host: '127.0.0.1' });
        const [A, B] = await join(browser, relay, ['Bo', 'Sua']);
        await B!.page.getByTestId('lobby-leave').click();
        await B!.page.getByTestId('lobby-leave-no').click();
        await expect(B!.page.getByTestId('lobby')).toHaveAttribute('data-phase', 'lobby');
        await B!.page.getByTestId('lobby-leave').click();
        await B!.page.getByTestId('lobby-leave-yes').click();
        await expect(B!.page.getByTestId('lobby')).toHaveAttribute('data-phase', 'browsing', { timeout: 10_000 });
        await B!.page.screenshot({ path: `${OUT}/leave-after-${w}x${h}.png` });
        await A!.ctx.close();
        await B!.ctx.close();
        await relay.close();
      });
  });
}
