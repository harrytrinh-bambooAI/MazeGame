// HOTFIX 0.7.3 (IN-54/57): đội bền — ≥3 ván liền không tách đội; kick; đội trưởng rớt → chuyển quyền; khách không Chơi tiếp được.
// Đường Internet + relay cục bộ (LAN bị ẩn). Cần: VITE_RELAY_URL=ws://127.0.0.1:5253/lan PW_PORT=5201 npx playwright test --workers=1 tests/e2e/party_keep.spec.ts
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
        await expect(page.getByTestId('lobby-kind')).toHaveAttribute('data-kind', 'internet');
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

    test('n=3: 3 ván liền, mỗi ván chỉ đội trưởng Chơi tiếp, cả đội cùng vào, không ai tách', async ({ browser }) => {
      test.setTimeout(420_000);
      const relay = await startRelay();
      const ps = await room(browser, relay, ['Bo', 'Sua', 'Kem'], [true, true, true]);
      const pages = ps.map((p) => p.page);
      const [A, B, C] = pages as [Page, Page, Page];
      let prev = (await level(A))!;
      for (let round = 1; round <= 3; round++) {
        await winAll(A, pages);
        await expect(A.getByTestId('new-maze')).toHaveAttribute('data-next', 'ready', { timeout: 15_000 });
        for (const g of [B, C]) {
          await expect(g.getByTestId('victory-wait-lead')).toBeVisible();
          await expect(g.getByTestId('new-maze')).toHaveCount(0);
        }
        await A.getByTestId('new-maze').tap();
        for (const p of pages) await expect.poll(() => screen(p), { timeout: 40_000 }).toBe('playing');
        for (const p of pages) await p.waitForFunction((f) => { const l = window.__mca?.maze()?.world.level.id; return !!l && l !== f; }, prev, { timeout: 40_000 });
        const la = (await level(A))!;
        await expect.poll(() => level(B)).toBe(la);
        await expect.poll(() => level(C)).toBe(la);
        for (const p of pages) await p.waitForFunction(() => window.__mca!.party()?.net === 'ok', null, { timeout: 30_000 });
        prev = la;
      }
      for (const p of ps) await p.ctx.close();
      await relay.close();
    });

    test('đội trưởng kick một bạn ở màn thắng: bạn đó rời đội, đội còn lại vẫn Chơi tiếp được', async ({ browser }) => {
      test.setTimeout(300_000);
      const relay = await startRelay();
      const ps = await room(browser, relay, ['Bo', 'Sua', 'Kem'], [true, true, true]);
      const pages = ps.map((p) => p.page);
      const [A, B, C] = pages as [Page, Page, Page];
      const first = (await level(A))!;
      await winAll(A, pages);
      await expect(A.getByTestId('new-maze')).toHaveAttribute('data-next', 'ready', { timeout: 15_000 });
      expect(await A.evaluate(`window.__mca.app.keptLobby.kickMember(2)`)).toBe(true);
      await expect.poll(() => C.evaluate(`window.__mca.app.keptLobby?.room.phase ?? 'none'`), { timeout: 10_000 }).not.toBe('lobby');
      await expect.poll(() => B.evaluate(`window.__mca.app.keptLobby.room.members.length`), { timeout: 10_000 }).toBe(2);
      await A.getByTestId('new-maze').tap();
      for (const p of [A, B]) await p.waitForFunction((f) => { const l = window.__mca?.maze()?.world.level.id; return !!l && l !== f; }, first, { timeout: 40_000 });
      await expect.poll(() => level(B)).toBe(await level(A));
      for (const p of ps) await p.ctx.close();
      await relay.close();
    });

    test('đội trưởng rớt hẳn ở màn thắng: quyền chuyển cho chỗ kế tiếp, đội không giải tán', async ({ browser }) => {
      test.setTimeout(300_000);
      const relay = await startRelay({ graceMs: 4000, hostGraceMs: 1000 });
      const ps = await room(browser, relay, ['Bo', 'Sua', 'Kem'], [true, true, true]);
      const pages = ps.map((p) => p.page);
      const [A, B, C] = pages as [Page, Page, Page];
      const first = (await level(A))!;
      await winAll(A, pages);
      await expect(A.getByTestId('new-maze')).toHaveAttribute('data-next', 'ready', { timeout: 15_000 });
      await A.evaluate(`window.__mca.app.keptLobby.leave()`); // đội trưởng thoát hẳn
      await expect(B.getByTestId('new-maze')).toHaveAttribute('data-next', 'ready', { timeout: 20_000 });
      await expect(C.getByTestId('victory-wait-lead')).toBeVisible({ timeout: 10_000 });
      await B.getByTestId('new-maze').tap();
      for (const p of [B, C]) await p.waitForFunction((f) => { const l = window.__mca?.maze()?.world.level.id; return !!l && l !== f; }, first, { timeout: 40_000 });
      await expect.poll(() => level(C)).toBe(await level(B));
      for (const p of ps) await p.ctx.close();
      await relay.close();
    });
  });
}
