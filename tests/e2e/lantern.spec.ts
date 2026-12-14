import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// US-VIS-05 · Đèn lồng: dùng từ balo trong mê cung → tầm nhìn +2 ô, HUD hiện 🏮. Ảnh: test-results-lantern/.
mkdirSync('test-results-lantern', { recursive: true });
test.setTimeout(120_000);
test.use({ actionTimeout: 15_000, hasTouch: true, isMobile: true, viewport: { width: 667, height: 375 } });

const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const sim = <T,>(page: Page, body: string) => page.evaluate(`(() => { const w = window.__mca.maze().world; ${body} })()`) as Promise<T>;

test('667×375: balo → Vật phẩm dùng → 🏮 Dùng → tầm nhìn +2 ô, HUD 🏮, trừ 1 món', async ({ page }) => {
  await newGameByKeyboard(page, 'Bo');
  await app(page, "await app.cmd('dev.grant', { stacks: { 'use:lantern': 2 } });");
  const before = await sim<number>(page, 'return w.visionRadius;');
  await app(page, 'app.openBag();');
  await page.getByTestId('bag-groups').getByRole('button', { name: 'Vật phẩm dùng' }).click();
  const use = page.getByTestId('use-lantern');
  await expect(use).toBeVisible();
  const box = (await use.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollHeight > innerHeight + 1)).toBe(false);
  await page.screenshot({ path: 'test-results-lantern/bag-667x375.png' });
  await use.click();
  // Dùng xong balo đóng, mô phỏng chạy lại → bán kính +2 ô, huy hiệu 🏮 trên HUD.
  await expect.poll(() => app<string>(page, "return app.store.get().screen;")).toBe('playing');
  await expect.poll(() => sim<number>(page, 'return w.visionRadius;')).toBe(before + 2);
  await expect.poll(() => page.evaluate(() => window.__mca!.hud()?.lanternBadge() ?? '')).toMatch(/^🏮 \d+s$/);
  expect(await app<number>(page, "return app.service.view(app.store.get().charId).stacks.get('use:lantern')?.qty ?? 0;")).toBe(1);
  const rect = await page.evaluate(() => window.__mca!.hud()?.panelRects().find((p) => p.id === 'lantern')?.r ?? null);
  expect(rect).not.toBeNull();
  expect(rect!.x + rect!.w).toBeLessThanOrEqual(667 + 1);
  expect(rect!.x).toBeGreaterThanOrEqual(0);
  await page.screenshot({ path: 'test-results-lantern/hud-667x375.png' });
  // Hết hạn (thời gian sim) → về như cũ, huy hiệu tắt.
  await sim(page, 'w.hero.visionBonusUntil = w.time + 50;');
  await expect.poll(() => sim<number>(page, 'return w.visionRadius;')).toBe(before);
  await expect.poll(() => page.evaluate(() => window.__mca!.hud()?.lanternBadge() ?? '')).toBe('');
});
