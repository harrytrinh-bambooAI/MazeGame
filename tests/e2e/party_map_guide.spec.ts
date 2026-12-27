// K-251227-206: Cẩm nang đi map khi chơi chung 2 máy qua relay — số quái hiện đúng số trong world của TỪNG máy, hai máy giống nhau, có "👥 2".
// Chạy: VITE_RELAY_URL=ws://127.0.0.1:5268/lan RELAY_PORT=5268 PW_PORT=5267 npx playwright test --workers=1 tests/e2e/party_map_guide.spec.ts
const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5253);
test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5268/lan');
import { mkdirSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze } from './helpers';

mkdirSync('Docs/qa/map-guide', { recursive: true });
const SIZES = [
  { w: 667, h: 375, touch: true },
  { w: 932, h: 430, touch: true },
  { w: 1920, h: 1080, touch: false },
] as const;

for (const { w, h, touch } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
    const hit = (l: Locator) => (touch ? l.tap() : l.click());

    test('2 máy: Cẩm nang hiện số quái đúng world từng máy, hai máy giống nhau, có 👥 2', async ({ browser }) => {
      test.setTimeout(300_000);
      const relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000 });
      const ps = [] as { ctx: Awaited<ReturnType<typeof browser.newContext>>; page: Page }[];
      for (const name of ['Bo', 'Sua']) {
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: touch, hasTouch: touch });
        const page = await ctx.newPage();
        await skipTutorials(page);
        await page.goto('/?res=1');
        await page.getByTestId('register-name').fill(name);
        await page.keyboard.press('Enter');
        await waitForMaze(page);
        await page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('movung'); await app.runCheat('level 12'); })()`);
        await page.goto('/?res=1&lobby');
        await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
        await expect(async () => {
          if (await page.getByTestId('net-pick-internet').isVisible()) await page.getByTestId('net-pick-internet').click();
          await expect(page.getByTestId('lobby-create')).toBeVisible({ timeout: 3_000 });
        }).toPass({ timeout: 60_000 });
        ps.push({ ctx, page });
      }
      const [A, B] = ps as [(typeof ps)[0], (typeof ps)[0]];
      await hit(A.page.getByTestId('lobby-create'));
      await hit(A.page.getByTestId('create-ok'));
      await expect(A.page.getByTestId('lobby-code')).toBeVisible();
      const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
      await hit(B.page.getByTestId('lobby-enter-code'));
      for (const d of code) await hit(B.page.getByTestId(`key-${d}`));
      await hit(B.page.getByTestId('key-ok'));
      await expect(B.page.getByTestId('lobby-code')).toBeVisible();
      await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 10_000 });
      await hit(A.page.getByTestId('lobby-start'));
      for (const p of ps) await p.page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 60_000 });
      for (const p of ps) await p.page.waitForFunction(() => window.__mca!.party()?.net === 'ok', null, { timeout: 30_000 });
      await A.page.waitForTimeout(500);

      const guide = async (page: Page) => {
        await page.evaluate(() => window.__mca!.app.pause());
        await expect(page.getByTestId('pause-guide')).toBeVisible();
        await hit(page.getByTestId('pause-guide'));
        await expect(page.getByTestId('map-guide')).toBeVisible();
        await expect(page.getByTestId('guide-map-party')).toContainText('2');
        await hit(page.getByTestId('guide-tab-foe'));
        const kinds = await page.evaluate(() => [...new Set(window.__mca!.maze()!.world.enemies.map((e) => `${e.def.id}${e.elite ? '*' : ''}`))]);
        const got: Record<string, { hp: number; atk: number }> = {};
        for (const k of kinds) {
          await hit(page.getByTestId(`guide-foe-${k}`));
          const real = await page.evaluate((key) => {
            const e = window.__mca!.maze()!.world.enemies.find((x) => `${x.def.id}${x.elite ? '*' : ''}` === key)!;
            return { hp: e.maxHp, atk: e.atk };
          }, k);
          const num = async (id: string) => Number((await page.getByTestId(id).innerText()).replace(/[^\d]/g, ''));
          expect(await num('guide-hp'), `máu ${k}`).toBe(real.hp);
          expect(await num('guide-atk'), `công ${k}`).toBe(real.atk);
          got[k] = real;
        }
        return { kinds, got };
      };
      const a = await guide(A.page);
      await A.page.screenshot({ path: `Docs/qa/map-guide/party-host-${w}x${h}.png` });
      const b = await guide(B.page);
      await B.page.screenshot({ path: `Docs/qa/map-guide/party-guest-${w}x${h}.png` });
      expect(b.kinds.sort()).toEqual(a.kinds.sort());
      expect(b.got).toEqual(a.got); // hai máy thấy cùng số máu/công
      for (const p of ps) await p.ctx.close();
      await relay.close();
    });
  });
}
