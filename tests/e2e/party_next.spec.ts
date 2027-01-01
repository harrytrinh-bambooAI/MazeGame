// PARTY-NEXT-01: xong màn chơi chung → đội trưởng bấm "Chơi tiếp" → CẢ ĐỘI cùng sang màn kế (giữ phòng/đội);
// có bé chưa đủ điều kiện → Chơi tiếp mờ + 🔒 trên ảnh bé đó; khách thấy 👑⏳. Ảnh: test-results-partynext/.
// Đường Internet + relay cục bộ (LAN bị ẩn): VITE_RELAY_URL=ws://127.0.0.1:5253/lan PW_PORT=5201 npx playwright test --workers=1 tests/e2e/party_next.spec.ts
const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5253);
test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5253/lan');
type Relay = Awaited<ReturnType<typeof startRelayServer>>;
const startRelay = (o: Record<string, unknown> = {}) => startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, ...o });
import { mkdirSync } from 'node:fs';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';


mkdirSync('test-results-partynext', { recursive: true });
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
] as const;
const screen = (page: Page) => page.evaluate(() => window.__mca!.app.store.get().screen as string);
const level = (page: Page) => page.evaluate(() => window.__mca!.maze()?.world.level.id as string | undefined);

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });

    async function room(browser: Browser, _relay: Relay, names: string[], strong: boolean[], region?: string) {
      const players = [] as { ctx: Awaited<ReturnType<Browser['newContext']>>; page: Page }[];
      for (const [i, name] of names.entries()) {
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        await skipTutorials(page);
        await page.goto('/?res=1');
        await page.getByTestId('register-name').fill(name);
        await submitCreate(page);
        await waitForMaze(page);
        if (strong[i]) await page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('movung'); await app.runCheat('level 12'); })()`);
        await page.goto('/?res=1&lobby');
        await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
        await expect(async () => {
          if (await page.getByTestId('net-pick-internet').isVisible()) await page.getByTestId('net-pick-internet').click();
          await expect(page.getByTestId('lobby-create')).toBeVisible({ timeout: 3_000 });
        }).toPass({ timeout: 60_000 });
        players.push({ ctx, page });
      }
      const [A, ...rest] = players as [(typeof players)[0], ...typeof players];
      await A.page.getByTestId('lobby-create').tap();
      await A.page.getByTestId('create-ok').tap(); // ROOM-LOCK-01
      await expect(A.page.getByTestId('lobby-code')).toBeVisible();
      const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
      for (const p of rest) {
        await p.page.getByTestId('lobby-enter-code').tap();
        for (const d of code) await p.page.getByTestId(`key-${d}`).tap();
        await p.page.getByTestId('key-ok').tap();
        await expect(p.page.getByTestId('lobby-code')).toBeVisible();
      }
      await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 10_000 });
      if (region) await A.page.getByTestId(`lobby-region-${region}`).tap();
      await A.page.getByTestId('lobby-start').tap();
      for (const p of players) await p.page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 60_000 });
      for (const p of players) await p.page.waitForFunction(() => window.__mca!.party()?.net === 'ok', null, { timeout: 30_000 });
      return players;
    }
    const winAll = async (A: Page, ps: Page[]) => {
      await A.evaluate(`(() => { const m = window.__mca.maze(); m.finished = true; m.partyEnded = true; m.hostLink?.end('win'); return window.__mca.app.completeLevel(); })()`);
      for (const p of ps) await expect(p.getByTestId('victory')).toBeVisible({ timeout: 30_000 });
    };

    test('n=2: đội trưởng Chơi tiếp → cả đội vào màn kế; khách thấy 👑⏳', async ({ browser }) => {
      test.setTimeout(240_000);
      const relay = await startRelay();
      const [A, B] = await room(browser, relay, ['Bo', 'Sua'], [true, false]);
      const first = (await level(A!.page))!;
      await winAll(A!.page, [A!.page, B!.page]);
      await expect(A!.page.getByTestId('new-maze')).toHaveAttribute('data-next', 'ready', { timeout: 15_000 });
      await expect(B!.page.getByTestId('victory-wait-lead')).toBeVisible();
      await expect(B!.page.getByTestId('new-maze')).toHaveCount(0);
      await expect(A!.page.getByTestId('vic-mates')).toBeVisible();
      await A!.page.screenshot({ path: `test-results-partynext/n2-captain-${w}x${h}.png` });
      await B!.page.screenshot({ path: `test-results-partynext/n2-guest-${w}x${h}.png` });
      await A!.page.getByTestId('new-maze').tap();
      for (const p of [A!, B!]) await expect.poll(() => screen(p.page), { timeout: 30_000 }).toBe('playing');
      for (const p of [A!, B!]) await p.page.waitForFunction((f) => { const l = window.__mca?.maze()?.world.level.id; return !!l && l !== f && l.startsWith('gen:forest:'); }, first, { timeout: 30_000 });
      const la = await level(A!.page);
      await expect.poll(() => level(B!.page)).toBe(la);
      for (const p of [A!, B!]) await p.page.waitForFunction(() => window.__mca!.party()?.net === 'ok', null, { timeout: 30_000 });
      await A!.page.screenshot({ path: `test-results-partynext/n2-next-${w}x${h}.png` });
      await A!.ctx.close();
      await B!.ctx.close();
      await relay.close();
    });

    test('n=3: một bé chưa mở vùng → Chơi tiếp mờ + 🔒 trên bé đó; Chơi lại cả đội vẫn được', async ({ browser }) => {
      test.setTimeout(300_000);
      const relay = await startRelay();
      const [A, B, C] = await room(browser, relay, ['Bo', 'Sua', 'Kem'], [true, true, false], 'crystal_mine');
      const first = (await level(A!.page))!;
      expect(first).toContain('crystal_mine');
      await winAll(A!.page, [A!.page, B!.page, C!.page]);
      const next = A!.page.getByTestId('new-maze');
      await expect(next).toHaveAttribute('data-next', 'blocked', { timeout: 15_000 });
      await expect(next).toHaveAttribute('aria-disabled', 'true');
      // 🔒 đúng trên ảnh bé Kem (chỗ 2), không trên Bơ/Sữa.
      await expect(A!.page.locator('[data-testid^="vic-lock-"]')).toHaveCount(1);
      await expect(A!.page.locator('[data-testid^="vic-mate-"][data-blocked="1"]')).toHaveCount(1);
      await expect(B!.page.locator('[data-testid^="vic-mate-"][data-blocked="1"]')).toHaveCount(1);
      await A!.page.screenshot({ path: `test-results-partynext/n3-blocked-captain-${w}x${h}.png` });
      await C!.page.screenshot({ path: `test-results-partynext/n3-blocked-guest-${w}x${h}.png` });
      for (const p of [B!, C!]) await expect(p.page.getByTestId('victory-wait-lead')).toBeVisible();
      await next.tap({ force: true });
      await A!.page.waitForTimeout(800);
      expect(await screen(A!.page)).toBe('victory');
      // Chơi lại đúng màn cho cả đội.
      await A!.page.getByTestId('replay').tap();
      for (const p of [A!, B!, C!]) await expect.poll(() => screen(p.page), { timeout: 40_000 }).toBe('playing');
      for (const p of [A!, B!, C!]) await expect.poll(() => level(p.page), { timeout: 30_000 }).toBe(first);
      await A!.ctx.close();
      await B!.ctx.close();
      await C!.ctx.close();
      await relay.close();
    });
    test('IN-08: đội trưởng chọn bản đồ chơi tiếp (Cấp a–b), khách theo; hiện "Màn N"', async ({ browser }) => {
      test.setTimeout(240_000);
      const relay = await startRelay();
      const [A, B] = await room(browser, relay, ['Bo', 'Sua'], [true, true]);
      await winAll(A!.page, [A!.page, B!.page]);
      await expect(A!.page.getByTestId('victory-map')).toContainText('Màn 1');
      await expect(A!.page.getByTestId('new-maze')).toHaveAttribute('data-next', 'ready', { timeout: 15_000 });
      await expect(B!.page.getByTestId('vic-maps')).toHaveCount(0); // khách không chọn
      await A!.page.getByTestId('vic-map-crystal_mine').tap();
      await expect(A!.page.getByTestId('new-maze')).toHaveAttribute('data-next', 'ready', { timeout: 15_000 });
      await A!.page.screenshot({ path: `test-results-partynext/in08-captain-${w}x${h}.png` });
      await A!.page.getByTestId('new-maze').tap();
      for (const p of [A!, B!]) await p.page.waitForFunction(() => !!window.__mca?.maze()?.world.level.id.startsWith('gen:crystal_mine:'), null, { timeout: 40_000 });
      await A!.ctx.close();
      await B!.ctx.close();
      await relay.close();
    });
  });
}
