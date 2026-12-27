// HOTFIX 0.7.8 (K-251227-201): chơi cùng nhau có 2 chế độ. 📜 Cốt truyện = màn chính tuyến thấp nhất mà MỌI bé đang ở; 🌀 Tự do = đội trưởng chọn bản đồ.
// Chạy: VITE_RELAY_URL=ws://127.0.0.1:5268/lan RELAY_PORT=5268 PW_PORT=5267 npx playwright test --workers=1 tests/e2e/party_story_mode.spec.ts
const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5253);
test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5268/lan');
import { mkdirSync } from 'node:fs';
import { expect, test, type Browser, type Locator, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze } from './helpers';

mkdirSync('test-results-partystory', { recursive: true });
const SIZES = [
  { w: 667, h: 375, touch: true },
  { w: 932, h: 430, touch: true },
  { w: 1920, h: 1080, touch: false },
] as const;
const MAIN = ['MQ01-01', 'MQ01-02', 'MQ01-03', 'MQ01-04', 'MQ02-01', 'MQ02-02', 'MQ02-03'];
const level = (page: Page) => page.evaluate(() => window.__mca!.maze()?.world.level.id as string | undefined);
const flags = (page: Page) => page.evaluate(() => Object.keys(window.__mca!.app.character!.flags).filter((f) => f.startsWith('story:MQ')).sort());

for (const { w, h, touch } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
    const hit = (l: Locator) => (touch ? l.tap() : l.click());

    /** 3 bé vào cùng phòng, dừng ở sảnh. `done` = số nhiệm vụ chính mỗi bé đã xong (1 → đang ở 2/8, 4 → 5/8, 6 → 7/8). */
    async function lobby(browser: Browser, names: string[], done: number[], lvls: number[] = []) {
      const players = [] as { ctx: Awaited<ReturnType<Browser['newContext']>>; page: Page }[];
      for (const [i, name] of names.entries()) {
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: touch, hasTouch: touch });
        const page = await ctx.newPage();
        await skipTutorials(page);
        await page.goto('/?res=1');
        await page.getByTestId('register-name').fill(name);
        await page.keyboard.press('Enter');
        await waitForMaze(page);
        const xong = MAIN.slice(0, done[i]!).map((id) => `await app.runCheat('xong ${id}');`).join(' ');
        await page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('movung'); await app.runCheat('level ${lvls[i] ?? 12}'); ${xong} })()`);
        await page.goto('/?res=1&lobby');
        await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
        await expect(async () => {
          if (await page.getByTestId('net-pick-internet').isVisible()) await page.getByTestId('net-pick-internet').click();
          await expect(page.getByTestId('lobby-create')).toBeVisible({ timeout: 3_000 });
        }).toPass({ timeout: 60_000 });
        players.push({ ctx, page });
      }
      const [A, ...rest] = players as [(typeof players)[0], ...typeof players];
      await hit(A.page.getByTestId('lobby-create'));
      await hit(A.page.getByTestId('create-ok'));
      await expect(A.page.getByTestId('lobby-code')).toBeVisible();
      const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
      for (const p of rest) {
        await hit(p.page.getByTestId('lobby-enter-code'));
        for (const d of code) await hit(p.page.getByTestId(`key-${d}`));
        await hit(p.page.getByTestId('key-ok'));
        await expect(p.page.getByTestId('lobby-code')).toBeVisible();
      }
      await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 10_000 });
      return players;
    }
    /** Hộp thoại kết thúc nhiệm vụ cốt truyện (nếu có) → bấm Xong cho tới khi hết. */
    const dismiss = async (page: Page) => {
      for (let i = 0; i < 8; i++) {
        const d = page.getByTestId('story-dialog');
        if (!(await d.isVisible().catch(() => false))) return;
        await hit(page.getByTestId('story-next'));
        await page.waitForTimeout(300);
      }
    };
    const closeAll = async (ps: { ctx: { close(): Promise<void> } }[]) => {
      for (const p of ps) await p.ctx.close();
    };

    test('📜 Cốt truyện: chỉ màn thấp nhất (2/8); thắng → bé 2/8 lên 3/8, bé khác giữ; màn kế tính lại', async ({ browser }) => {
      test.setTimeout(420_000);
      const relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000 });
      const ps = await lobby(browser, ['Bo', 'Sua', 'Kem'], [1, 4, 6]);
      const [A, B, C] = ps as [(typeof ps)[0], (typeof ps)[0], (typeof ps)[0]];
      // Nút chế độ ≥ 44 px, mặc định 🌀 Tự do.
      const storyBtn = A.page.getByTestId('lobby-mode-story');
      const box = (await storyBtn.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      await expect(A.page.getByTestId('lobby-mode-free')).toHaveAttribute('aria-checked', 'true');
      await hit(storyBtn);
      // Chỉ màn 2/8: đội trưởng không còn chọn được màn khác; mọi bé thấy chế độ + màn.
      const tgt = A.page.getByTestId('lobby-story-target');
      await expect(tgt).toHaveAttribute('data-quest', 'MQ01-02', { timeout: 15_000 });
      await expect(tgt).toHaveAttribute('data-no', '2');
      await expect(tgt).toHaveAttribute('data-total', '8');
      await expect(A.page.getByTestId('lobby-regions')).toHaveCount(0);
      for (const p of [B, C]) {
        await expect(p.page.getByTestId('lobby-follow')).toHaveAttribute('data-mode', 's', { timeout: 15_000 });
        await expect(p.page.getByTestId('lobby-follow')).toHaveAttribute('data-stage', '2/8');
      }
      await A.page.screenshot({ path: `test-results-partystory/lobby-story-captain-${w}x${h}.png` });
      await C.page.screenshot({ path: `test-results-partystory/lobby-story-guest-${w}x${h}.png` });
      await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0');
      await hit(A.page.getByTestId('lobby-start'));
      for (const p of ps) await p.page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 60_000 });
      for (const p of ps) await p.page.waitForFunction(() => window.__mca!.party()?.net === 'ok', null, { timeout: 30_000 });
      for (const p of ps) expect(await level(p.page)).toMatch(/\|s=MQ01-02$/);
      // Làm xong nhiệm vụ trong ván (bước cuối của nhiệm vụ cốt truyện) → mỗi máy nhận cho chính bé.
      await A.page.evaluate(`(() => { const w = window.__mca.maze().world; for (const q of w.quests.filter((x) => x.storyId === 'MQ01-02')) { q.progress = q.target; w.afterQuestChange(q, q.revealed, 0); } })()`);
      await expect.poll(() => flags(A.page), { timeout: 20_000 }).toEqual(MAIN.slice(0, 2).map((i) => `story:${i}`).sort());
      expect(await flags(B.page)).toEqual(MAIN.slice(0, 4).map((i) => `story:${i}`).sort()); // người ở trước giữ nguyên, không lùi
      expect(await flags(C.page)).toEqual(MAIN.slice(0, 6).map((i) => `story:${i}`).sort());
      // Thắng → Chơi tiếp: màn kế = tính lại theo bé thấp nhất (nay 3/8 = MQ01-03).
      await A.page.evaluate(`(() => { const m = window.__mca.maze(); m.finished = true; m.partyEnded = true; m.hostLink?.end('win'); return window.__mca.app.completeLevel(); })()`);
      for (const p of ps) await expect(p.page.getByTestId('victory')).toBeVisible({ timeout: 30_000 });
      for (const p of ps) await dismiss(p.page);
      await expect(A.page.getByTestId('new-maze')).toHaveAttribute('data-next', 'ready', { timeout: 20_000 });
      await expect(A.page.getByTestId('vic-maps')).toHaveCount(0); // Cốt truyện: không chọn màn
      await A.page.screenshot({ path: `test-results-partystory/victory-${w}x${h}.png` });
      await hit(A.page.getByTestId('new-maze'));
      for (const p of ps) await p.page.waitForFunction(() => /\|s=MQ01-03$/.test(window.__mca?.maze()?.world.level.id ?? ''), null, { timeout: 40_000 });
      await closeAll(ps);
      await relay.close();
    });

    test('🌀 Tự do: chuyển chế độ, chọn màn bất kỳ đã mở, không cộng tiến độ cốt truyện', async ({ browser }) => {
      test.setTimeout(300_000);
      const relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000 });
      const ps = await lobby(browser, ['Bo', 'Sua', 'Kem'], [1, 4, 6]);
      const [A, B, C] = ps as [(typeof ps)[0], (typeof ps)[0], (typeof ps)[0]];
      await hit(A.page.getByTestId('lobby-mode-story'));
      await expect(A.page.getByTestId('lobby-story-target')).toBeVisible({ timeout: 15_000 });
      await hit(A.page.getByTestId('lobby-mode-free'));
      await expect(A.page.getByTestId('lobby-story-target')).toHaveCount(0);
      await expect(A.page.getByTestId('lobby-regions')).toBeVisible();
      await hit(A.page.getByTestId('lobby-region-crystal_mine'));
      for (const p of [B, C]) {
        await expect(p.page.getByTestId('lobby-follow')).toHaveAttribute('data-mode', 'f', { timeout: 15_000 });
        await expect(p.page.getByTestId('lobby-follow')).toHaveAttribute('data-region', 'crystal_mine');
      }
      await A.page.screenshot({ path: `test-results-partystory/lobby-free-captain-${w}x${h}.png` });
      await hit(A.page.getByTestId('lobby-start'));
      for (const p of ps) await p.page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 60_000 });
      for (const p of ps) expect(await level(p.page)).toMatch(/^gen:crystal_mine:/);
      for (const p of ps) expect(await level(p.page)).not.toContain('|s=');
      expect(await flags(A.page)).toEqual(MAIN.slice(0, 1).map((i) => `story:${i}`)); // tự do không cộng tiến độ
      await closeAll(ps);
      await relay.close();
    });

    // K-251227-206 · TẠM (chốt Jarvis 27/12): bé dưới cấp nhận (minLevel) của màn cốt truyện đội KHÔNG bị chặn — cho phép, giúp nhau.
    test('bé dưới minLevel vẫn vào màn cốt truyện của đội (không chặn), nhưng nhiệm vụ chỉ ghi cho bé đủ cấp', async ({ browser }) => {
      test.setTimeout(300_000);
      const relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000 });
      const ps = await lobby(browser, ['Bo', 'Sua'], [1, 1], [12, 1]);
      const [A, B] = ps as [(typeof ps)[0], (typeof ps)[0]];
      const need = await A.page.evaluate(() => window.__mca!.app.content.storyById.get('MQ01-02')!.minLevel);
      expect(await B.page.evaluate(() => window.__mca!.app.store.get().characters[0]!.level)).toBeLessThan(need);
      await hit(A.page.getByTestId('lobby-mode-story'));
      await expect(A.page.getByTestId('lobby-story-target')).toHaveAttribute('data-quest', 'MQ01-02', { timeout: 15_000 });
      await hit(A.page.getByTestId('lobby-start'));
      for (const p of ps) await p.page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 60_000 });
      for (const p of ps) expect(await level(p.page)).toMatch(/\|s=MQ01-02$/);
      await A.page.evaluate(`(() => { const w = window.__mca.maze().world; for (const q of w.quests.filter((x) => x.storyId === 'MQ01-02')) { q.progress = q.target; w.afterQuestChange(q, q.revealed, 0); } })()`);
      // Ghi nhận thật: bé đủ cấp được ghi; bé dưới cấp nhận bị khoá bởi luật claim (rewardCommands: storyStatus need_level → LOCKED), tiến độ giữ ở màn này tới khi đủ cấp.
      await expect.poll(() => flags(A.page), { timeout: 20_000 }).toContain('story:MQ01-02');
      await B.page.waitForTimeout(3000);
      expect(await flags(B.page)).not.toContain('story:MQ01-02');
      await closeAll(ps);
      await relay.close();
    });
  });
}
