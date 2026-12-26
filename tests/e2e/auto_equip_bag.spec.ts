import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// EQ-AUTO-03: nút 🧥 Mặc đồ tốt nhất trong Balo; Chiến lực (IN-12); công tắc Tự mặc đồ chỉ ở Cài đặt. Chạy: PW_PORT=5231 npx playwright test auto_equip_bag --project=chromium
mkdirSync('test-results-autoequip2', { recursive: true });
test.setTimeout(120_000);
test.use({ actionTimeout: 15_000, hasTouch: true, isMobile: true });
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
] as const;
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const worn = (page: Page) => app<number>(page, 'const v = app.service.view(app.store.get().charId); return Object.keys(v.character.equipment).length;');

for (const { w, h } of SIZES) {
  test.describe(`Balo mặc đồ tốt nhất ${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });

    test('nút trong Balo ≥ 44 px, không cuộn dọc, bấm mặc đồ, Chiến lực tăng, không còn công tắc trong Balo', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      await app(page, 'app.updateSettings({ autoEquip: false });');
      const id = "app.store.get().charId";
      await app(page, `const id = ${id}; for (const s of Object.keys(app.service.view(id).character.equipment)) await app.service.dispatch({ type: 'item.unequip', charId: id, requestId: 'st-' + s, slot: s });`);
      await app(page, `await app.service.dispatch({ type: 'reward.claim', charId: ${id}, requestId: 'eb-1', source: { kind: 'boss', key: 'run:eb-1', bossId: 'moss_bear', regionId: 'forest', level: 1 } });`);
      const w0 = await worn(page);
      await app(page, `await app.openBase(${id}, 'bag');`);
      const btn = page.getByTestId('equip-best');
      await expect(page.getByTestId('bag-auto-equip-switch')).toHaveCount(0);
      const p0 = Number((await page.getByTestId('power').first().innerText()).replace(/\D/g, ''));
      await expect(btn).toBeVisible();
      expect((await btn.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect((await btn.boundingBox())!.width).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollHeight > innerHeight + 1)).toBe(false);
      await page.screenshot({ path: `test-results-autoequip2/bag-before-${w}x${h}.png` });
      await btn.tap();
      await expect(page.getByTestId('toast-autoequip').first()).toContainText('🧥');
      expect(await worn(page)).toBeGreaterThan(w0);
      await page.screenshot({ path: `test-results-autoequip2/bag-after-${w}x${h}.png` });
      // bấm lần nữa: không còn món tốt hơn → không đổi
      await page.waitForTimeout(1500); // quét còn đang mặc dở các món tiếp theo
      const w1 = await worn(page);
      await btn.tap();
      expect(await worn(page)).toBe(w1);
      const p1 = Number((await page.getByTestId('power').first().innerText()).replace(/\D/g, ''));
      expect(p1).toBeGreaterThan(p0);
    });
  });
}
