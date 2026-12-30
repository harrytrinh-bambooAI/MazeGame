// S96-10 (K-251231-571): bật ?cls2, Sát Thủ cấp 50, mở Balo → Sách kỹ năng: đủ 10 chiêu (2 dòng Ám / Gió × 5 mốc), 667×375 và 932×430, không cuộn dọc, nút ≥ 44 px.
// Chạy: PW_PORT=5398 npx playwright test --project=chromium --workers=1 tests/e2e/assassin_kit_vault.spec.ts
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

const SIZES = [{ w: 667, h: 375 }, { w: 932, h: 430 }];
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

for (const { w, h } of SIZES) {
  test.describe(`Sát Thủ · bảng chiêu ${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });
    test('đủ 10 chiêu, không cuộn dọc, nút ≥ 44 px', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo', { query: '&cls2' });
      const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Bong', classId: 'assassin', gender: 'male' }); return c.id;`);
      await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 50');`);
      await page.getByLabel('Sách kỹ năng').first().click();
      await expect(page.getByTestId('kit-vault')).toBeVisible();
      await page.waitForTimeout(6000); // chờ toast lên cấp tan
      for (const line of ['am', 'gio']) {
        await expect(page.getByTestId(`kit-line-${line}`)).toBeVisible();
        await expect(page.getByTestId(`kit-line-${line}`).locator('[data-testid^="kit-skill-"]')).toHaveCount(5);
      }
      await expect(page.locator('[data-testid^="kit-skill-"]')).toHaveCount(10);
      for (const id10 of ['kit_assassin_am_10', 'kit_assassin_gio_10', 'kit_assassin_am_50', 'kit_assassin_gio_50']) await expect(page.getByTestId(`kit-skill-${id10}`)).toHaveAttribute('data-locked', '0');
      const m = await page.evaluate(() => {
        const els = [...document.querySelectorAll('[data-testid^="kit-skill-"], [data-testid^="kit-slot-"]')];
        return {
          small: els.map((e) => e.getBoundingClientRect()).filter((r) => r.width < 43.5 || r.height < 43.5).length,
          n: els.length,
          page: document.documentElement.scrollHeight - innerHeight,
          right: (() => { const r = document.querySelector('.bag-right'); return r ? r.scrollHeight - r.clientHeight : 0; })(),
        };
      });
      expect(m.n).toBeGreaterThanOrEqual(13); // 10 chiêu + 3 ô
      expect(m.small).toBe(0);
      expect(m.page).toBeLessThanOrEqual(1);
      expect(m.right).toBeLessThanOrEqual(1);
      await page.screenshot({ path: `Docs/qa/s96-10-assassin-vault-${w}x${h}.png` });
    });
  });
}
