import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-746 · Giày Gió: dùng từ balo trong mê cung → chạy nhanh hơn 15 %, trừ 1 món. Ảnh: test-results-windboots/.
mkdirSync('test-results-windboots', { recursive: true });
test.setTimeout(240_000);
test.use({ actionTimeout: 30_000, hasTouch: true, isMobile: true, viewport: { width: 667, height: 375 } });

const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const speedUp = (page: Page) => page.evaluate('(() => { const w = window.__mca.maze().world; return w.hero.runSpeed(1, w.time) / w.hero.speed; })()') as Promise<number>;

test('667×375: balo → Vật phẩm dùng → Giày gió → Dùng → +15 % tốc, trừ 1 món', async ({ page }) => {
  await newGameByKeyboard(page, 'Bo');
  await app(page, "await app.cmd('dev.grant', { stacks: { 'use:wind_boots': 2 } });");
  await app(page, 'app.openBag();');
  await page.getByTestId('bag-groups').getByRole('button', { name: 'Vật phẩm dùng' }).click();
  const use = page.getByTestId('use-wind_boots');
  await expect(use).toBeVisible();
  const box = (await use.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollHeight > innerHeight + 1)).toBe(false);
  await page.screenshot({ path: 'test-results-windboots/bag-667x375.png' });
  await use.click();
  await expect.poll(() => app<string>(page, 'return app.store.get().screen;')).toBe('playing');
  await expect.poll(() => speedUp(page)).toBeCloseTo(1.15, 5);
  expect(await app<number>(page, "return app.service.view(app.store.get().charId).stacks.get('use:wind_boots')?.qty ?? 0;")).toBe(1);
  await page.screenshot({ path: 'test-results-windboots/used-667x375.png' });
});

test('667×375: balo → Khiên bong bóng → Dùng → khiên 30 % máu, hết 15 giây thì số khiên biến mất', async ({ page }) => {
  await newGameByKeyboard(page, 'Bo');
  await app(page, "await app.cmd('dev.grant', { stacks: { 'use:bubble_shield': 1 } });");
  await app(page, 'app.openBag();');
  await page.getByTestId('bag-groups').getByRole('button', { name: 'Vật phẩm dùng' }).click();
  const use = page.getByTestId('use-bubble_shield');
  await expect(use).toBeVisible();
  await page.screenshot({ path: 'test-results-windboots/shield-bag-667x375.png' });
  await use.click();
  await expect.poll(() => app<string>(page, 'return app.store.get().screen;')).toBe('playing');
  const world = <T,>(body: string) => page.evaluate(`(() => { const s = window.__mca.maze(); const w = s.world; ${body} })()`) as Promise<T>;
  await expect.poll(() => world<number>('return w.hero.gearShield / w.hero.maxHp;')).toBeCloseTo(0.3, 2);
  await page.screenshot({ path: 'test-results-windboots/shield-on-667x375.png' });
  await world('w.hero.gearShieldUntil = w.time;');
  await expect.poll(() => page.evaluate(() => (window.__mca!.hud() as unknown as { hpText: { text: string } }).hpText.text)).not.toContain('(+');
  await page.screenshot({ path: 'test-results-windboots/shield-off-667x375.png' });
});

