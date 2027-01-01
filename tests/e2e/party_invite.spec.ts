// K-251228-SOC-7 (mời vào tổ, FE): A (đội trưởng) mời C (⏳) → C thấy khung mời → ✖ (A thấy 'declined') / 30 s (A thấy 'expired') / ✔ (C vào ván, 3 chỗ); máy không cờ `soc` (v5) không nhận lời mời.
// Đường Internet + relay cục bộ trong tiến trình (KHÔNG dùng relay Fly): VITE_RELAY_URL=ws://127.0.0.1:5338/lan RELAY_PORT=5338 PW_PORT=5337 npx playwright test --project=chromium --workers=1 tests/e2e/party_invite
// Ảnh: test-results-partyinvite/. Kiểm: nút ≥ 44 px, không cuộn dọc ở 932×430, 667×375, 1180×820.
const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5338);
test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5338/lan');
import { mkdirSync } from 'node:fs';
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';

mkdirSync('test-results-partyinvite', { recursive: true });
const SIZES = [
  { w: 932, h: 430 },
  { w: 667, h: 375 },
  { w: 1180, h: 820 },
] as const;
type P = { ctx: BrowserContext; page: Page };
const startRelay = () => startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 60_000 });
const levelId = (page: Page) => page.evaluate(() => window.__mca!.maze()?.world.level.id as string | undefined);
const heroCount = (page: Page) => page.evaluate(() => window.__mca!.maze()?.world.heroes.length ?? 0);

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });

    async function lobbyOf(browser: Browser, name: string, strong: boolean, v5 = false): Promise<P> {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      // Máy v5: hello không có cờ `soc` (relay không nhìn nội dung `d`, nên bỏ cờ ở đường gửi là đủ giả lập).
      if (v5)
        await page.addInitScript(() => {
          const send = WebSocket.prototype.send;
          WebSocket.prototype.send = function (data: never) {
            try {
              const j = JSON.parse(data as string);
              if (j?.d?.k === 'hello' && Array.isArray(j.d.f)) j.d.f = j.d.f.filter((x: string) => x !== 'soc');
              return send.call(this, JSON.stringify(j) as never);
            } catch {
              return send.call(this, data);
            }
          };
        });
      await skipTutorials(page);
      await page.goto('/?res=1');
      await page.getByTestId('register-name').fill(name);
      await submitCreate(page);
      await waitForMaze(page);
      if (strong) await page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('movung'); await app.runCheat('level 12'); })()`);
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
    const noScroll = async (p: Page) => expect(await p.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight)).toBe(true);

    const inv = (p: Page) => p.locator('[data-testid^="party-invite-"]');
    const box = async (loc: ReturnType<Page['locator']>) => (await loc.boundingBox())!;

    test('T1: A mời C → C ✖ (declined) → mời lại, 30 s hết (expired) → mời lại, C ✔ → vào ván, 3 chỗ', async ({ browser }) => {
      test.setTimeout(420_000);
      const relay = await startRelay();
      const A = await lobbyOf(browser, 'Bo', true);
      const B = await lobbyOf(browser, 'Sua', false);
      const C = await lobbyOf(browser, 'Kem', false);
      const code = await startTeam(A, [B]);
      await joinCode(C.page, code); // phòng đang khoá → ⏳
      await expect(inv(A.page)).toHaveCount(1, { timeout: 30_000 });
      const b0 = await box(inv(A.page));
      expect(Math.min(b0.width, b0.height)).toBeGreaterThanOrEqual(44);
      // 1) mời → C thấy khung, ✖ → A thấy declined, không addMember
      await inv(A.page).tap();
      await expect(inv(A.page)).toHaveAttribute('data-inv', 'wait');
      await expect(C.page.getByTestId('req-invite')).toBeVisible({ timeout: 5_000 });
      const ok = await box(C.page.getByTestId('req-accept'));
      const no = await box(C.page.getByTestId('req-decline'));
      expect(Math.min(ok.width, ok.height, no.width, no.height)).toBeGreaterThanOrEqual(44);
      await C.page.getByTestId('req-decline').tap();
      await expect(C.page.getByTestId('req-invite')).toHaveCount(0);
      await expect(inv(A.page)).toHaveAttribute('data-inv', 'declined', { timeout: 5_000 });
      expect(await heroCount(A.page)).toBe(2);
      // 2) mời lại, không ai trả lời → 30 s → expired ở A, khung đóng ở C
      await inv(A.page).tap();
      await expect(C.page.getByTestId('req-invite')).toBeVisible({ timeout: 5_000 });
      await C.page.screenshot({ path: `test-results-partyinvite/req-${w}x${h}.png` });
      await A.page.screenshot({ path: `test-results-partyinvite/wait-${w}x${h}.png` });
      await noScroll(A.page);
      await noScroll(C.page);
      await expect(inv(A.page)).toHaveAttribute('data-inv', 'expired', { timeout: 40_000 });
      await expect(C.page.getByTestId('req-invite')).toHaveCount(0, { timeout: 5_000 });
      expect(await heroCount(A.page)).toBe(2);
      // 3) mời lại, C ✔ → vào đúng ván
      const la = await levelId(A.page);
      await inv(A.page).tap();
      await C.page.getByTestId('req-accept').tap({ timeout: 10_000 });
      for (const p of [A, B, C]) await expect.poll(() => heroCount(p.page), { timeout: 40_000 }).toBe(3);
      await expect.poll(() => levelId(C.page), { timeout: 30_000 }).toBe(la);
      await expect(inv(A.page)).toHaveCount(0);
      await noScroll(C.page);
      for (const p of [A, B, C]) await p.ctx.close();
      await relay.close();
    });

    test('T2: máy v5 (không cờ soc) không nhận được lời mời, A thấy nút mời xám 🔄 (không ẩn)', async ({ browser }) => {
      test.setTimeout(240_000);
      const relay = await startRelay();
      const A = await lobbyOf(browser, 'Bo', true);
      const B = await lobbyOf(browser, 'Sua', false);
      const C = await lobbyOf(browser, 'Kem', false, true);
      const code = await startTeam(A, [B]);
      await joinCode(C.page, code);
      await A.page.waitForTimeout(5000); // đủ lâu để hello của C tới A và ➕ (nếu có) hiện
      await expect(inv(A.page)).toHaveCount(1);
      await expect(inv(A.page)).toHaveAttribute('aria-disabled', 'true');
      await expect(inv(A.page)).toContainText('🔄');
      await expect(C.page.getByTestId('req-invite')).toHaveCount(0);
      expect(await heroCount(A.page)).toBe(2);
      for (const p of [A, B, C]) await p.ctx.close();
      await relay.close();
    });
  });
}
