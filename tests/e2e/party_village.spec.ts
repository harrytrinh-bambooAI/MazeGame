// K-251227-223 (làng chung + vào giữa ván, FE): T12 đội về LÀNG CHUNG thấy nhau, mở cửa hàng chỉ trên máy mình; T13 bạn thứ 3 vào phòng đang chơi (⏳) → đội trưởng bấm ➕ → vào đúng ván, cả đội thấy 3 chỗ.
// Đường Internet + relay cục bộ trong tiến trình (KHÔNG dùng relay Fly): VITE_RELAY_URL=ws://127.0.0.1:5332/lan RELAY_PORT=5332 PW_PORT=5331 npx playwright test --project=chromium --workers=1 tests/e2e/party_village
// Ảnh: test-results-partyvillage/. Kiểm: nút ≥ 44 px, không cuộn dọc ở 932×430, 667×375, 1180×820.
const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5332);
test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5332/lan');
import { mkdirSync } from 'node:fs';
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';

mkdirSync('test-results-partyvillage', { recursive: true });
const SIZES = [
  { w: 932, h: 430 },
  { w: 667, h: 375 },
  { w: 1180, h: 820 },
] as const;
type P = { ctx: BrowserContext; page: Page };
const startRelay = () => startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 60_000 });
const screen = (page: Page) => page.evaluate(() => window.__mca!.app.store.get().screen as string);
const levelId = (page: Page) => page.evaluate(() => window.__mca!.maze()?.world.level.id as string | undefined);
const heroCount = (page: Page) => page.evaluate(() => window.__mca!.maze()?.world.heroes.length ?? 0);

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });

    async function lobbyOf(browser: Browser, name: string, strong: boolean, grant = ''): Promise<P> {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      await skipTutorials(page);
      await page.goto('/?res=1');
      await page.getByTestId('register-name').fill(name);
      await submitCreate(page);
      await waitForMaze(page);
      if (strong) await page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('movung'); await app.runCheat('level 12'); })()`);
      if (grant) await page.evaluate(`window.__mca.app.cmd('dev.grant', ${grant})`);
      await page.goto('/?res=1&lobby');
      await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
      await expect(async () => {
        if (await page.getByTestId('net-pick-internet').isVisible()) await page.getByTestId('net-pick-internet').click();
        await expect(page.getByTestId('lobby-create')).toBeVisible({ timeout: 3_000 });
      }).toPass({ timeout: 60_000 });
      return { ctx, page };
    }
    const joinCode = async (p: Page, code: string) => {
      await p.getByTestId('lobby-enter-code').tap();
      for (const d of code) await p.getByTestId(`key-${d}`).tap();
      await p.getByTestId('key-ok').tap();
      await expect(p.getByTestId('lobby-code')).toBeVisible();
    };
    /** Host + bạn vào phòng rồi bắt đầu ván; trả về mã phòng. */
    async function startTeam(A: P, rest: P[]): Promise<string> {
      await A.page.getByTestId('lobby-create').tap();
      await A.page.getByTestId('create-ok').tap();
      await expect(A.page.getByTestId('lobby-code')).toBeVisible();
      const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
      for (const p of rest) await joinCode(p.page, code);
      await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 10_000 });
      await A.page.getByTestId('lobby-start').tap();
      for (const p of [A, ...rest]) await p.page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 60_000 });
      for (const p of [A, ...rest]) await p.page.waitForFunction(() => !!window.__mca!.party() && window.__mca!.party()!.net !== 'closed', null, { timeout: 30_000 });
      return code;
    }
    /** Nút của cửa sổ DOM (#ui) bị lớp nút ẩn trên HUD nằm đè ngay tâm (chạm không tới). */
    const hudCovered = (p: Page) =>
      p.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('#ui button')]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && !!document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('[data-testid="hud-dom"]');
          })
          .map((el) => el.dataset['testid'] ?? el.textContent),
      );
    const noScroll = async (p: Page) => expect(await p.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight)).toBe(true);

    test('T12: về làng chung → hai máy thấy nhau, cửa hàng chỉ mở trên máy mình', async ({ browser }) => {
      test.setTimeout(240_000);
      const relay = await startRelay();
      const A = await lobbyOf(browser, 'Bo', true);
      const B = await lobbyOf(browser, 'Sua', false);
      await startTeam(A, [B]);
      // Thắng ván → màn thắng cả đội → đội trưởng bấm Về làng.
      await A.page.evaluate(`(() => { const m = window.__mca.maze(); m.finished = true; m.partyEnded = true; m.hostLink?.end('win'); return window.__mca.app.completeLevel(); })()`);
      for (const p of [A, B]) await expect(p.page.getByTestId('victory')).toBeVisible({ timeout: 30_000 });
      await expect(A.page.getByTestId('victory-village')).toBeVisible();
      await A.page.getByTestId('victory-village').tap();
      for (const p of [A, B]) await expect.poll(() => levelId(p.page), { timeout: 40_000 }).toBe('village');
      for (const p of [A, B]) await expect.poll(() => screen(p.page)).toBe('playing');
      for (const p of [A, B]) await p.page.waitForFunction(() => !!window.__mca!.party() && window.__mca!.party()!.net !== 'closed', null, { timeout: 30_000 });
      expect(await heroCount(A.page)).toBe(2);
      expect(await heroCount(B.page)).toBe(2);
      // Thấy nhau: bé Bo (chỗ 0) đi sang phải → máy Sữa thấy vị trí mới của Bo.
      const posOn = (p: Page, seat: number) => p.evaluate((s) => { const hh = window.__mca!.maze()!.world.heroes[s]!; return { x: hh.pos.x, y: hh.pos.y }; }, seat);
      const before = await posOn(B.page, 0);
      await A.page.keyboard.down('d');
      await A.page.waitForTimeout(900);
      await A.page.keyboard.up('d');
      const aNow = await posOn(A.page, 0);
      expect(aNow.x).toBeGreaterThan(before.x + 20);
      await expect.poll(async () => Math.abs((await posOn(B.page, 0)).x - aNow.x), { timeout: 10_000 }).toBeLessThan(80);
      // Cửa hàng: sự kiện nói chuyện của Bo chỉ mở màn cửa hàng trên máy Bo.
      await A.page.evaluate(`window.__mca.maze().world.emit({ type: 'npcTalk', npcId: 'bao', seat: 0 })`);
      await expect.poll(() => screen(A.page), { timeout: 10_000 }).toBe('base');
      await B.page.waitForTimeout(1200);
      expect(await screen(B.page)).toBe('playing');
      await A.page.screenshot({ path: `test-results-partyvillage/t12-shop-A-${w}x${h}.png` });
      await A.page.evaluate(`window.__mca.app.closeBase()`);
      await expect.poll(() => screen(A.page)).toBe('playing');
      await B.page.screenshot({ path: `test-results-partyvillage/t12-village-B-${w}x${h}.png` });
      await noScroll(A.page);
      await noScroll(B.page);
      await A.ctx.close();
      await B.ctx.close();
      await relay.close();
    });

    test('T13: bạn thứ 3 vào phòng đang chơi (⏳) → ➕ → vào giữa ván, cả đội thấy 3 chỗ', async ({ browser }) => {
      test.setTimeout(300_000);
      const relay = await startRelay();
      const A = await lobbyOf(browser, 'Bo', true);
      const B = await lobbyOf(browser, 'Sua', false);
      const C = await lobbyOf(browser, 'Kem', false);
      const code = await startTeam(A, [B]);
      await joinCode(C.page, code); // phòng đang khoá → ⏳
      const la = await levelId(A.page);
      const invite = A.page.locator('[data-testid^="party-invite-"]');
      await expect(invite).toHaveCount(1, { timeout: 30_000 });
      const box = (await invite.boundingBox())!;
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
      await A.page.screenshot({ path: `test-results-partyvillage/t13-invite-${w}x${h}.png` });
      await noScroll(A.page);
      await invite.tap();
      await C.page.getByTestId('req-accept').tap({ timeout: 10_000 }); // SOC-7: bạn được mời phải ✔ rồi mới vào ván
      for (const p of [A, B, C]) await expect.poll(() => heroCount(p.page), { timeout: 40_000 }).toBe(3);
      await expect.poll(() => levelId(C.page), { timeout: 30_000 }).toBe(la);
      await A.page.waitForTimeout(4000);
      for (const p of [A, B, C]) await p.page.waitForFunction(() => !!window.__mca!.party() && window.__mca!.party()!.net !== 'closed', null, { timeout: 30_000 });
      await expect(A.page.locator('[data-testid^="party-invite-"]')).toHaveCount(0);
      await C.page.screenshot({ path: `test-results-partyvillage/t13-joined-C-${w}x${h}.png` });
      await noScroll(C.page);
      for (const p of [A, B, C]) await p.ctx.close();
      await relay.close();
    });

    test('T14 (SOC-9): làng chung → chạm bạn → 🔁 mở cửa sổ giao dịch trên cả hai máy', async ({ browser }) => {
      test.setTimeout(240_000);
      const relay = await startRelay();
      const A = await lobbyOf(browser, 'Bo', true, "{ items: [{ templateId: 'forest_helmet', level: 1, rarity: 'rare' }, { templateId: 'forest_helmet', level: 1, rarity: 'common' }] }");
      const B = await lobbyOf(browser, 'Sua', false);
      await startTeam(A, [B]);
      await A.page.evaluate(`(() => { const m = window.__mca.maze(); m.finished = true; m.partyEnded = true; m.hostLink?.end('win'); return window.__mca.app.completeLevel(); })()`);
      for (const p of [A, B]) await expect(p.page.getByTestId('victory')).toBeVisible({ timeout: 30_000 });
      await A.page.getByTestId('victory-village').tap();
      for (const p of [A, B]) await expect.poll(() => levelId(p.page), { timeout: 40_000 }).toBe('village');
      for (const p of [A, B]) await p.page.waitForFunction(() => !!window.__mca!.party() && window.__mca!.party()!.net !== 'closed', null, { timeout: 30_000 });
      await A.page.waitForTimeout(1500);
      const heroPoint = (page: Page, seat: number) =>
        page.evaluate((sd) => {
          const m = window.__mca!.maze() as any;
          const b = m.heroViews[sd].sprite.getBounds();
          const cam = m.cameras.main;
          const r = (m.game.canvas as HTMLCanvasElement).getBoundingClientRect();
          return { x: r.left + ((b.centerX - cam.worldView.x) * cam.zoom * r.width) / cam.width, y: r.top + ((b.centerY - cam.worldView.y) * cam.zoom * r.height) / cam.height };
        }, seat);
      await expect(async () => {
        if (!(await A.page.getByTestId('pcard').count())) {
          const p = await heroPoint(A.page, 1);
          await A.page.touchscreen.tap(p.x, p.y);
        }
        await expect(A.page.getByTestId('pcard')).toBeVisible({ timeout: 1500 });
      }).toPass({ timeout: 20_000 });
      await expect(A.page.getByTestId('pcard-power')).toBeVisible({ timeout: 6_000 });
      await expect(A.page.getByTestId('pcard-trade')).toBeEnabled(); // làng chung: không còn ⚔
      expect(await hudCovered(A.page)).toEqual([]);
      await expect(A.page.getByTestId('pcard-invite')).toBeDisabled(); // bạn đã chung tổ → 🚫 (cổng inviteBlock của SOC-7)
      await expect(A.page.getByTestId('pcard-invite')).toContainText('🚫');
      await A.page.getByTestId('pcard-trade').tap();
      await expect(A.page.getByTestId('pcard')).toHaveCount(0);
      await expect(B.page.getByTestId('req-accept')).toBeVisible({ timeout: 15_000 });
      await B.page.getByTestId('req-accept').tap();
      for (const p of [A, B]) await expect(p.page.getByTestId('trade')).toHaveAttribute('data-step', 'window', { timeout: 15_000 });
      expect(await hudCovered(A.page)).toEqual([]);
      // B-269: ở làng chung bộ chọn đồ phải liệt kê đồ trong túi (không rỗng) và chọn được món thật đặt vào cửa sổ.
      await A.page.getByTestId('trade-my-slot-0').tap();
      await expect(A.page.getByTestId('trade-picker')).toBeVisible();
      await expect(A.page.getByTestId('pick-item-0')).toBeVisible(); // đồ đang mặc (tự mặc món tốt nhất) vẫn hiện trong danh sách, xám, không chọn được
      await A.page.locator('[data-testid^="pick-item-"]:not([aria-disabled="true"])').first().tap({ timeout: 5000 }); // món không mặc trong túi (mũ thường) chọn được
      await expect(A.page.getByTestId('trade-picker')).toHaveCount(0);
      await expect(A.page.getByTestId('trade-my-slot-0')).toHaveAttribute('aria-label', /^Bỏ /);
      await expect(B.page.getByTestId('trade-your-slot-0')).toHaveAttribute('aria-label', /cấp/, { timeout: 15_000 });
      await A.page.screenshot({ path: `test-results-partyvillage/t14-trade-A-${w}x${h}.png` });
      await noScroll(A.page);
      for (const p of [A, B]) await p.ctx.close();
      await relay.close();
    });
  });
}
