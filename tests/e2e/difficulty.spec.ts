// REL-0.7.10 (K-251227-221): mức boss ⭐ Dễ / ⭐⭐ Vừa / ⭐⭐⭐ Khó — một mình chọn 3 mức, đội trưởng chọn + khách xem (relay), vòng ĐỎ dưới chân bé ở Vừa.
// Chạy: VITE_RELAY_URL=ws://127.0.0.1:5280/lan RELAY_PORT=5280 PW_PORT=5274 npx playwright test --workers=1 tests/e2e/difficulty.spec.ts
import { mkdirSync } from 'node:fs';
import { expect, test, type Browser, type Locator, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';

const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
const OUT = 'Docs/qa/boss-difficulty-ui';
mkdirSync(OUT, { recursive: true });
const SIZES = [
  { w: 667, h: 375, touch: true },
  { w: 932, h: 430, touch: true },
  { w: 1920, h: 1080, touch: false },
] as const;
const LEVELS = [
  { id: 'medium', tid: 'normal', stars: '⭐', name: 'Dễ', suffix: '' },
  { id: 'hard', tid: 'hard', stars: '⭐⭐', name: 'Vừa', suffix: '|d=hard' },
  { id: 'very_hard', tid: 'very_hard', stars: '⭐⭐⭐', name: 'Khó', suffix: '|d=very_hard' },
] as const;

const level = (page: Page) => page.evaluate(() => window.__mca!.maze()?.world.level.id as string | undefined);
/** Cờ 7 nhiệm vụ chính của rừng trước boss (cheat `xong`) + mở mọi vùng, cấp 12. */
const PREP = `(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('movung'); await app.runCheat('level 12');
  const pre = app.content.story.quests.filter((q) => q.region === 'forest' && q.kind === 'main').slice(0, 7);
  for (const q of pre) await app.runCheat('xong ' + q.id); })()`;
const inBoss = (page: Page) => page.waitForFunction(() => (window.__mca?.maze()?.world.level.id ?? '').startsWith('boss:'), null, { timeout: 60_000 });
const noScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1 && document.body.scrollHeight <= innerHeight + 1);

for (const { w, h, touch } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
    const hit = (l: Locator) => (touch ? l.tap() : l.click());

    async function newPlayer(browser: Browser, name: string) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: touch, hasTouch: touch });
      const page = await ctx.newPage();
      await skipTutorials(page);
      await page.goto('/?res=1');
      await page.getByTestId('register-name').fill(name);
      await submitCreate(page);
      await waitForMaze(page);
      await expect(async () => {
        await waitForMaze(page);
        await page.evaluate(PREP);
      }).toPass({ timeout: 30_000 }); // trang có thể còn tự tải lại lúc mới vào
      return { ctx, page };
    }

    for (const d of LEVELS) {
      test(`Một mình: chọn ${d.stars} ${d.name} → phòng boss ${d.suffix || '(Dễ)'}`, async ({ browser }) => {
        test.setTimeout(120_000);
        const { ctx, page } = await newPlayer(browser, 'Bo');
        await page.evaluate(() => window.__mca!.app.openJourneys('forest'));
        await hit(page.getByTestId('journey-boss'));
        await expect(page.getByTestId('journey-diff-panel')).toBeVisible();
        // Nhãn: icon sao trước, chữ ngắn; mặc định Dễ; nút ≥ 44 px; không cuộn dọc.
        for (const x of LEVELS) {
          const chip = page.getByTestId(`journey-diff-${x.tid}`);
          expect((await chip.locator('.sk').textContent())!.trim()).toBe(x.stars);
          await expect(chip.locator('.jn-dn')).toHaveText(x.name);
          const b = (await chip.boundingBox())!;
          expect(b.width).toBeGreaterThanOrEqual(44);
          expect(b.height).toBeGreaterThanOrEqual(44);
          expect(b.y + b.height).toBeLessThanOrEqual(h + 1);
        }
        await expect(page.getByTestId('journey-diff-normal')).toHaveAttribute('aria-pressed', 'true');
        expect(await noScroll(page)).toBe(true);
        if (d.id === 'medium') await page.screenshot({ path: `${OUT}/solo-diff-${w}x${h}.png` });
        await hit(page.getByTestId(`journey-diff-${d.tid}`));
        await inBoss(page);
        expect(await level(page)).toBe(`boss:forest${d.suffix}`);
        await ctx.close();
      });
    }

    test('Một mình · Vừa: vòng ĐỎ chí tử hiện dưới chân bé', async ({ browser }) => {
      test.setTimeout(180_000);
      const { ctx, page } = await newPlayer(browser, 'Sua');
      await page.evaluate(() => window.__mca!.app.openJourneys('forest'));
      await hit(page.getByTestId('journey-boss'));
      await hit(page.getByTestId('journey-diff-hard'));
      await inBoss(page);
      expect(await level(page)).toBe('boss:forest|d=hard');
      // Dựng như đội 2 người ở Vừa (2 đòn chí tử, 2 vòng cách nhau 500 ms): vòng thứ 2 nhắm bé, bé đứng yên.
      await page.evaluate(() => {
        const m = window.__mca!.maze() as any;
        const w = m.world;
        const c = ((window as any).__ring = { rings: [] as { x: number; y: number; r: number; hx: number; hy: number }[] });
        const tg = m.fx.telegraph.bind(m.fx);
        m.fx.telegraph = (s: any, n: number, d: number, lethal = false) => {
          if (lethal && s.type === 'circle') c.rings.push({ x: s.from.x, y: s.from.y, r: s.radius, hx: w.hero.pos.x, hy: w.hero.pos.y });
          return tg(s, n, d, lethal);
        };
        const b = w.boss;
        b.ults = { count: 2, conc: 2 };
        b.ultSched = [];
        b.phase++;
        b.set('phase_change', w.time, b.spec.phaseChangeMs + (b.live?.phaseMs ?? 0) + 500);
      });
      await expect.poll(() => page.evaluate(() => (window as any).__ring.rings.some((r: { x: number; y: number; hx: number; hy: number }) => Math.hypot(r.x - r.hx, r.y - r.hy) < 2)), { timeout: 90_000 }).toBe(true);
      const rings = await page.evaluate(() => (window as any).__ring.rings as { x: number; y: number; r: number; hx: number; hy: number }[]);
      const under = rings.find((r) => Math.hypot(r.x - r.hx, r.y - r.hy) < 2);
      expect(under, `vòng ĐỎ dưới chân bé: ${JSON.stringify(rings)}`).toBeTruthy();
      await page.screenshot({ path: `${OUT}/red-ring-${w}x${h}.png` });
      await ctx.close();
    });

    test('Đội: đội trưởng chọn mức, khách chỉ xem; khoá khi bắt đầu; vào phòng boss đúng mức', async ({ browser }) => {
      test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5280/lan');
      test.setTimeout(240_000);
      const relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000 });
      const ps = [await newPlayer(browser, 'Bo'), await newPlayer(browser, 'Sua')];
      for (const p of ps) {
        await p.page.goto('/?res=1&lobby');
        await expect(p.page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
        await expect(async () => {
          if (await p.page.getByTestId('net-pick-internet').isVisible()) await p.page.getByTestId('net-pick-internet').click();
          await expect(p.page.getByTestId('lobby-create')).toBeVisible({ timeout: 3_000 });
        }).toPass({ timeout: 60_000 });
      }
      const [A, B] = ps as [(typeof ps)[0], (typeof ps)[0]];
      await hit(A.page.getByTestId('lobby-create'));
      await hit(A.page.getByTestId('create-ok'));
      await expect(A.page.getByTestId('lobby-code')).toBeVisible();
      const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
      await hit(B.page.getByTestId('lobby-enter-code'));
      for (const d of code) await hit(B.page.getByTestId(`key-${d}`));
      await hit(B.page.getByTestId('key-ok'));
      await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 15_000 });
      // Chế độ Cốt truyện: cả hai bé đang ở màn boss (8/8) → hiện bộ chọn mức.
      await expect(A.page.getByTestId('lobby-diffs')).toHaveCount(0);
      await hit(A.page.getByTestId('lobby-mode-story'));
      await expect(A.page.getByTestId('lobby-story-target')).toHaveAttribute('data-no', '8', { timeout: 15_000 });
      const lead = A.page.getByTestId('lobby-diffs');
      const guest = B.page.getByTestId('lobby-diffs');
      await expect(lead).toBeVisible();
      await expect(guest).toBeVisible({ timeout: 15_000 });
      await expect(lead).toHaveAttribute('data-value', 'medium'); // mặc định Dễ
      for (const id of ['medium', 'hard', 'very_hard']) {
        const b = (await A.page.getByTestId(`lobby-diff-${id}`).boundingBox())!;
        expect(b.width).toBeGreaterThanOrEqual(44);
        expect(b.height).toBeGreaterThanOrEqual(44);
        await expect(B.page.getByTestId(`lobby-diff-${id}`)).toBeDisabled(); // khách không bấm được
      }
      await hit(A.page.getByTestId('lobby-diff-hard'));
      await expect(guest).toHaveAttribute('data-value', 'hard', { timeout: 15_000 }); // khách thấy mức đội trưởng chọn
      await hit(A.page.getByTestId('lobby-diff-very_hard'));
      await expect(guest).toHaveAttribute('data-value', 'very_hard', { timeout: 15_000 });
      await hit(A.page.getByTestId('lobby-diff-hard'));
      await expect(guest).toHaveAttribute('data-value', 'hard', { timeout: 15_000 });
      expect(await noScroll(A.page)).toBe(true);
      expect(await noScroll(B.page)).toBe(true);
      await A.page.screenshot({ path: `${OUT}/lobby-captain-${w}x${h}.png` });
      await B.page.screenshot({ path: `${OUT}/lobby-guest-${w}x${h}.png` });
      // Bắt đầu: đếm 3-2-1 → mức khoá; cả hai vào phòng boss mức Vừa.
      await hit(A.page.getByTestId('lobby-start'));
      await expect(A.page.getByTestId('lobby-diff-very_hard')).toBeDisabled({ timeout: 5_000 });
      for (const p of ps) await inBoss(p.page);
      for (const p of ps) expect(await level(p.page)).toMatch(/^boss:forest\|s=[A-Za-z0-9-]+\|d=hard$/);
      for (const p of ps) await p.ctx.close();
      await relay.close();
    });
  });
}
