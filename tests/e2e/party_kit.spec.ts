// HOTFIX 0.7.4 (IN-61): chơi chung dùng hệ chiêu mới — 2 người cấp ≥10 có ≥2 chiêu kit_* và tung được (cả khách qua mạng).
// Chạy: VITE_RELAY_URL=ws://127.0.0.1:5253/lan PW_PORT=5201 npx playwright test --workers=1 tests/e2e/party_kit.spec.ts
const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5253);
test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5253/lan');
import { expect, test, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';

test.use({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true });

test('chơi chung: 2 người cấp 20 có ≥2 chiêu hệ mới và tung được', async ({ browser }) => {
  test.setTimeout(240_000);
  const relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000 });
  try {
    const pages: Page[] = [];
    for (const name of ['Bo', 'Sua']) {
      const ctx = await browser.newContext({ viewport: { width: 667, height: 375 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      await skipTutorials(page);
      await page.goto('/?res=1');
      await page.getByTestId('register-name').fill(name);
      await submitCreate(page);
      await waitForMaze(page);
      await page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('movung'); await app.runCheat('level 20'); })()`);
      await page.goto('/?res=1&lobby');
      await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
      await expect(async () => {
        if (await page.getByTestId('net-pick-internet').isVisible()) await page.getByTestId('net-pick-internet').click();
        await expect(page.getByTestId('lobby-create')).toBeVisible({ timeout: 3_000 });
      }).toPass({ timeout: 60_000 });
      pages.push(page);
    }
    const [A, B] = pages as [Page, Page];
    await A.getByTestId('lobby-create').tap();
    await A.getByTestId('create-ok').tap();
    await expect(A.getByTestId('lobby-code')).toBeVisible();
    const code = (await A.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
    await B.getByTestId('lobby-enter-code').tap();
    for (const d of code) await B.getByTestId(`key-${d}`).tap();
    await B.getByTestId('key-ok').tap();
    await expect(B.getByTestId('lobby-code')).toBeVisible();
    await expect(A.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 10_000 });
    await A.getByTestId('lobby-start').tap();
    for (const p of pages) await p.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 60_000 });
    for (const p of pages) await p.waitForFunction(() => window.__mca!.party()?.net === 'ok', null, { timeout: 30_000 });

    // Host: chỗ 0 và 1 đều có ≥2 chiêu hệ mới (kit_*), kit chiến đấu đã áp.
    const host = await A.evaluate(() => {
      const w = window.__mca!.maze()!.world;
      return { kit: w.classKit, seats: w.heroes.map((h) => ({ ids: Object.values(h.skills).map((s) => s!.id), crit: h.critRate })) };
    });
    expect(host.kit).toBe(true);
    for (const s of host.seats) {
      expect(s.ids.length).toBeGreaterThanOrEqual(2);
      expect(s.ids.every((id) => id.startsWith('kit_'))).toBe(true);
      expect(s.crit).toBeGreaterThan(0);
    }
    // Khách: World phản chiếu cũng bật cờ, 3 ô của mình là chiêu hệ mới.
    const guest = await B.evaluate(() => {
      const w = window.__mca!.maze()!.world;
      return { kit: w.classKit, ids: Object.values(w.hero.skills).map((s) => s!.id) };
    });
    expect(guest.kit).toBe(true);
    expect(guest.ids.length).toBeGreaterThanOrEqual(2);
    // Tung được: host bấm K → hồi chiêu chỗ 0; khách bấm K → host thấy hồi chiêu chỗ 1 (qua mạng).
    for (const [p, seat] of [[A, 0], [B, 1]] as const) {
      await A.evaluate(() => { for (const h of window.__mca!.maze()!.world.heroes) { h.mana = h.maxMana; h.cooldownUntil = {}; } });
      await p.keyboard.down('KeyK');
      await p.waitForTimeout(250);
      await p.keyboard.up('KeyK');
      await expect.poll(() => A.evaluate((s) => Object.keys(window.__mca!.maze()!.world.heroes[s]!.cooldownUntil).length, seat), { timeout: 15_000, message: `chỗ ${seat} tung được chiêu K` }).toBeGreaterThan(0);
    }
  } finally {
    await relay.close();
  }
});
