import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// US-RACE-07 · B2 🛤️ Xe mỏ tốc hành (Mỏ Pha Lê): chọn đường → xe tự chạy → đổi làn ▲/▼ → về đích → kết quả → lần 2 có bóng ma.
// Chạy: npx playwright test -c playwright.agentB.config.ts --workers=1 tests/e2e/raceCart.spec.ts (ảnh ở test-results-p3a/shots/).
const SHOTS = 'test-results-p3a/shots';
mkdirSync(SHOTS, { recursive: true });
test.setTimeout(150_000);
test.use({ actionTimeout: 15_000, hasTouch: true, isMobile: true });

const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
] as const;

const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const maze = <T,>(page: Page, body: string) => page.evaluate(`(() => { const m = window.__mca.maze(); ${body} })()`) as Promise<T>;

/** Không cuộn, nút ≥ 44px, nút nằm trong khung và ngoài vùng không an toàn. */
async function audit(page: Page, scope: string, sa = { r: 47, l: 47, t: 0, b: 21 }) {
  const r = await page.evaluate(
    ({ scope, sa }) => {
      const vw = innerWidth;
      const vh = innerHeight;
      const root = document.querySelector(scope) as HTMLElement;
      if (!root) return [`missing ${scope}`];
      const bad: string[] = [];
      const scrollers = [document.documentElement, ...document.querySelectorAll<HTMLElement>('.overlay')].filter((e) => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1);
      for (const s of scrollers) bad.push(`scroll ${s.className || s.tagName} ${s.scrollHeight}>${s.clientHeight}`);
      for (const b of root.querySelectorAll<HTMLElement>('button')) {
        const q = b.getBoundingClientRect();
        if (q.width === 0) continue;
        if (q.width < 44 || q.height < 44) bad.push(`small ${b.dataset.testid ?? b.textContent} ${Math.round(q.width)}x${Math.round(q.height)}`);
        if (q.left < sa.l || q.right > vw - sa.r || q.top < sa.t || q.bottom > vh - sa.b) bad.push(`outside ${b.dataset.testid ?? b.textContent} ${Math.round(q.left)},${Math.round(q.top)},${Math.round(q.right)},${Math.round(q.bottom)}`);
      }
      return bad;
    },
    { scope, sa },
  );
  expect(r, `audit ${scope}`).toEqual([]);
}

async function boot(page: Page, name: string) {
  await newGameByKeyboard(page, name);
  await page.evaluate(() => (window as unknown as { __mcaSafeArea: (...n: number[]) => void }).__mcaSafeArea(0, 47, 21, 47));
}

async function openHub(page: Page) {
  await app(page, "app.updateSettings({ cheats: true }); await app.runCheat('movung'); app.openJourneys('crystal_mine');");
  await page.getByTestId('journey-race').tap();
  await expect(page.getByTestId('race-hub')).toBeVisible();
}

/** Bot tự chạy (tua ×4) tới khi hiện bảng kết quả. */
async function autoFinish(page: Page) {
  await page.evaluate(() => {
    const m = window.__mca!;
    m.god(true);
    m.autoplay(true);
    m.speed(4);
  });
  await expect(page.getByTestId('race-result')).toBeVisible({ timeout: 90_000 });
  await page.evaluate(() => {
    const m = window.__mca!;
    m.autoplay(false);
    m.speed(1);
  });
}

const lane = (page: Page) => maze<number>(page, "return m.world.mechs.find((x) => x.id === 'cartrun').inst.lane;");

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });

    test('🛤️ chọn xe mỏ → chạy → đổi làn → về đích → kết quả; lần 2 có bóng ma', async ({ page }) => {
      await boot(page, 'Bo');
      await openHub(page);
      await expect(page.getByTestId('race-cart-1')).toBeVisible();
      await expect(page.getByTestId('race-cart-3')).toBeVisible();
      await audit(page, '[data-testid=race-hub]');
      await page.screenshot({ path: `${SHOTS}/cart-hub-${w}x${h}.png` });
      await page.getByTestId('race-cart-1').tap();
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'race:crystal_mine:1|t=cart');
      await expect(page.getByTestId('race-clock')).toContainText('🛤️');
      await expect(page.getByTestId('cart-lanes')).toBeVisible();
      expect(await maze<number>(page, 'return m.world.enemies.length;')).toBe(0);
      await audit(page, '[data-testid=cart-lanes]');
      // Đổi làn bằng 2 nút to: ▼ xuống làn dưới, ▲▲ lên làn trên cùng.
      expect(await lane(page)).toBe(1);
      await page.getByTestId('cart-down').tap();
      await expect.poll(() => lane(page)).toBe(2);
      await page.getByTestId('cart-up').tap();
      await expect.poll(() => lane(page)).toBe(1);
      await page.getByTestId('cart-up').tap();
      await expect.poll(() => lane(page)).toBe(0);
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${SHOTS}/cart-run-${w}x${h}.png` });
      const hp = await maze<number>(page, 'return m.world.hero.maxHp;');
      await autoFinish(page);
      await audit(page, '[data-testid=race-result]');
      await page.screenshot({ path: `${SHOTS}/cart-result-${w}x${h}.png` });
      await expect(page.getByTestId('race-result-time')).toContainText('🛤️');
      await expect(page.getByTestId('race-result-gems')).toContainText('💎');
      expect(await page.getByTestId('race-result-time').textContent()).toMatch(/\d:\d\d\.\d/);
      expect(await maze<number>(page, 'return m.world.hero.hp;')).toBe(hp);
      // Lần 2: bóng ma của mình chạy cùng; đồng hồ hiện kỷ lục 👻.
      await page.getByTestId('race-again').tap();
      await expect(page.getByTestId('race-result')).toBeHidden();
      await page.waitForFunction(() => (window.__mca?.maze() as unknown as { race?: { ghosts: unknown[] } })?.race?.ghosts.length === 1);
      await expect(page.getByTestId('race-clock')).toContainText('👻');
      await page.waitForTimeout(2500);
      await page.screenshot({ path: `${SHOTS}/cart-ghost-${w}x${h}.png` });
      await autoFinish(page);
      await expect(page.getByTestId('race-result')).toContainText(/👻|👑/); // lần 1 có đổi làn tay → lần 2 (bot) có thể là kỷ lục mới
      await page.getByTestId('race-tracks').tap();
      await expect(page.getByTestId('race-cart-1').locator('.race-stars .on').first()).toBeVisible();
    });
  });
}
