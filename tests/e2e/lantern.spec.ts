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
  await expect.poll(() => page.evaluate(() => window.__mca!.hud()?.lanternBadge() ?? '')).toMatch(/^\d+s$/);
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

// US-VIS-05 · nút dùng nhanh 🏮 trên màn cảm ứng: K-260101-363: ô 2 luôn hiện (hết đèn thì mờ, số 0); gắn Đèn vào ô 2, ≥ 44 px, không đè nút/khung HUD khác.
type R = { x: number; y: number; w: number; h: number };
const overlap = (a: R, b: R) => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;
for (const vp of [{ width: 667, height: 375 }, { width: 932, height: 430 }]) {
  test.describe(`${vp.width}×${vp.height}`, () => {
    test.use({ viewport: vp });
    test(`${vp.width}×${vp.height}: chạm 🏮 → tầm nhìn +2 ô, trừ 1 món; hết đèn thì ô 2 mờ, số 0`, async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      const btn = page.getByTestId('touch-lantern');
      await expect(page.getByTestId('touch-potion')).toBeVisible();
      // Ô 2 mặc định là bình năng lượng: gắn Đèn cho bé này rồi chờ HUD đổi món.
      await app(page, "localStorage.setItem('mz.itemSlot2.' + app.store.get().charId, 'lantern');");
      await expect(btn).toHaveAttribute('data-item', 'lantern');
      await expect(btn).toBeVisible();
      await expect(btn).toHaveClass(/dim/);
      await expect(btn.locator('.tb-badge')).toHaveText('0');
      await app(page, "await app.cmd('dev.grant', { stacks: { 'use:lantern': 1 } });");
      await expect(btn).toBeVisible();
      await expect(btn).toContainText('1');
      const box = (await btn.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height).toBeLessThanOrEqual(vp.height);
      expect(box.x + box.width).toBeLessThanOrEqual(vp.width);
      const others = await page.evaluate(() => {
        const hud = window.__mca!.hud() as unknown as { touchUi: { buttonRects(): { id: string; r: R }[] }; panelRects(): { id: string; r: R }[] };
        return [...hud.touchUi.buttonRects(), ...hud.panelRects()];
      });
      const me = others.find((o) => o.id === 'touch-lantern')!.r;
      for (const o of others) if (o.id !== 'touch-lantern') expect(overlap(me, o.r), `🏮 đè ${o.id}`).toBe(false);
      expect(await page.evaluate(() => document.documentElement.scrollHeight > innerHeight + 1)).toBe(false);
      await page.screenshot({ path: `test-results-lantern/touch-${vp.width}x${vp.height}.png` });
      const before = await sim<number>(page, 'return w.visionRadius;');
      await btn.tap();
      await expect.poll(() => sim<number>(page, 'return w.visionRadius;')).toBe(before + 2);
      await expect.poll(() => page.evaluate(() => window.__mca!.hud()?.lanternBadge() ?? '')).toMatch(/^\d+s$/);
      expect(await app<number>(page, "return app.service.view(app.store.get().charId).stacks.get('use:lantern')?.qty ?? 0;")).toBe(0);
      await expect(btn).toBeVisible();
      await expect(btn).toHaveClass(/dim/);
      await expect(btn.locator('.tb-badge')).toHaveText('0');
    });
  });
}
