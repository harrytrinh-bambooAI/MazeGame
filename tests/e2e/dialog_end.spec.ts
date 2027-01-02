// UI-DLG-01: hộp thoại cuối màn (Về làng / Chơi tiếp) phải luôn phản hồi — một mình và chơi chung n=2 (đội trưởng + khách).
// Ảnh: test-results-dlg/. Chạy: PW_PORT=5251 npx playwright test --workers=1 tests/e2e/dialog_end.spec.ts
import { mkdirSync } from 'node:fs';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { newGameByKeyboard, skipTutorials, waitForMaze, submitCreate } from './helpers';

mkdirSync('test-results-dlg', { recursive: true });
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
] as const;
const cheat = (page: Page, op: string) => page.evaluate((o) => window.__mca!.app.bus.emit('cheat', { op: o }), op);
const screen = (page: Page) => page.evaluate(() => window.__mca!.app.store.get().screen as string);

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });

    test('một mình: Chơi tiếp bấm được, có [X] ≥ 44 px', async ({ page }) => {
      test.setTimeout(120_000);
      await newGameByKeyboard(page, 'Bo');
      await page.evaluate(`window.__mca.app.play(window.__mca.app.store.get().charId, 'gen:forest:dlg-1')`);
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:dlg-1');
      await cheat(page, 'win');
      await expect(page.getByTestId('victory-village')).toBeVisible({ timeout: 20_000 });
      await page.screenshot({ path: `test-results-dlg/victory-solo-${w}x${h}.png` });
      const x = page.getByTestId('dlg-close').first();
      await expect(x).toBeVisible();
      const bb = (await x.boundingBox())!;
      expect(bb.width).toBeGreaterThanOrEqual(44);
      expect(bb.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1)).toBe(true);
      await page.getByTestId('new-maze').tap();
      await expect.poll(() => screen(page), { timeout: 20_000 }).toBe('playing');
    });

    test('[X] ≥ 44 px, góc phải trên, không cuộn dọc: Tạm dừng, Balo, thẻ hướng dẫn', async ({ page }) => {
      test.setTimeout(120_000);
      await newGameByKeyboard(page, 'Bo');
      await page.evaluate(`window.__mca.app.play(window.__mca.app.store.get().charId, 'gen:forest:dlg-2')`);
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:dlg-2');
      const check = async (sel: string, name: string) => {
        const x = page.locator(sel).first();
        await expect(x).toBeVisible();
        const bb = (await x.boundingBox())!;
        expect(bb.width, name).toBeGreaterThanOrEqual(44);
        expect(bb.height, name).toBeGreaterThanOrEqual(44);
        expect(bb.x + bb.width, `${name} sát phải`).toBeGreaterThan(w * 0.6);
        expect(bb.y, `${name} phía trên`).toBeLessThan(h * 0.5);
        expect(await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.overlay')].every((e) => e.scrollHeight <= e.clientHeight + 1)), `${name} không cuộn`).toBe(true);
        await page.screenshot({ path: `test-results-dlg/${name}-${w}x${h}.png` });
      };
      await page.evaluate(() => window.__mca!.app.store.set({ screen: 'paused' }));
      await expect(page.getByTestId('resume')).toBeVisible(); // US-098 AC-098M-9A-1: màn Dừng không có ✕
      await page.keyboard.press('Escape');
      await expect.poll(() => screen(page)).toBe('playing');
      await page.evaluate(() => window.__mca!.app.store.set({ screen: 'bag' }));
      await check('[data-testid="base-close"]', 'bag');
      await page.getByTestId('base-close').tap();
      await expect.poll(() => screen(page)).toBe('playing');
      await page.evaluate(() => { window.__mca!.app.updateSettings({ tutorialSeen: [], coachDone: ['*'] }); window.__mca!.app.tutorial('move'); });
      await check('[data-testid="tutorial-close"]', 'tutorial');
      await page.getByTestId('tutorial-close').tap();
      await expect(page.getByTestId('tutorial-card')).toHaveCount(0);
    });

    test('chơi chung n=2: đội trưởng và khách đều thấy phản hồi, không kẹt', async ({ browser }) => {
      
      test.setTimeout(240_000);
      const relay: LanServer = await startLanServer({ port: 0, host: '127.0.0.1' });
      const mk = async (name: string, b: Browser, unlockAll = false) => {
        const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        await skipTutorials(page);
        await page.goto('/?res=1');
        await page.getByTestId('register-name').fill(name);
        await submitCreate(page);
        await waitForMaze(page);
        if (unlockAll) await page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('movung'); })()`);
        await page.goto(`/?res=1&lobby&lan=127.0.0.1:${relay.port}`);
        await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
        await expect(async () => {
          if (await page.getByTestId('net-pick-lan').isVisible()) await page.getByTestId('net-pick-lan').click();
          await expect(page.getByTestId('lobby-create')).toBeVisible({ timeout: 3_000 });
        }).toPass({ timeout: 60_000 });
        return { ctx, page };
      };
      const A = await mk('Bo', browser, true);
      const B = await mk('Sua', browser);
      await A.page.getByTestId('lobby-create').tap();
      await A.page.getByTestId('create-ok').tap(); // ROOM-LOCK-01
      await expect(A.page.getByTestId('lobby-code')).toBeVisible();
      const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
      await B.page.getByTestId(`room-card-${code}`).tap();
      await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 10_000 });
      await A.page.getByTestId('lobby-start').tap();
      for (const p of [A, B]) await expect(p.page.getByTestId('lobby-count')).toBeVisible({ timeout: 10_000 });
      for (const p of [A, B]) await p.page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 60_000 });
      for (const p of [A, B]) await p.page.waitForFunction(() => window.__mca!.party()?.net === 'ok', null, { timeout: 30_000 });
      // Đội trưởng (A, chủ phòng) báo thắng cho cả đội — như khi cả đội tới cổng ra.
      await A.page.evaluate(`(() => { const m = window.__mca.maze(); m.finished = true; m.partyEnded = true; m.hostLink?.end('win'); return window.__mca.app.completeLevel(); })()`);
      await expect(A.page.getByTestId('victory-village')).toBeVisible({ timeout: 30_000 });
      await expect(B.page.getByTestId('victory-wait-lead')).toBeVisible({ timeout: 30_000 });
      await expect(B.page.getByTestId('victory-village')).toHaveCount(0);
      await A.page.screenshot({ path: `test-results-dlg/victory-party-captain-${w}x${h}.png` });
      await B.page.screenshot({ path: `test-results-dlg/victory-party-guest-${w}x${h}.png` });
      // PARTY-NEXT-01: khách không có Chơi tiếp riêng — thấy 👑⏳ chờ đội trưởng (đội trưởng bấm Chơi tiếp cho cả đội).
      await expect(B.page.getByTestId('victory-wait-lead')).toBeVisible();
      await B.page.screenshot({ path: `test-results-dlg/victory-party-guest-after-${w}x${h}.png` });
      await A.page.getByTestId('victory-village').tap();
      // Máy tải cao đổi màn có thể quá 1,5 s: chờ theo điều kiện (đã rời màn thắng, hoặc có dòng chờ).
      await expect.poll(async () => (await screen(A.page)) !== 'victory' || (await A.page.getByTestId('dlg-wait').count()) > 0, { message: 'đội trưởng: còn đứng ở màn thắng, không có dòng chờ', timeout: 15_000 }).toBe(true);
      await A.ctx.close();
      await B.ctx.close();
      await relay.close();
    });
  });
}
