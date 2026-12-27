import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251227-110 · Balo → Sách với nghề mới (CLASS-SKILL-PROPOSAL v1.02 mục 3): kho chiêu theo dòng, chạm chiêu rồi chạm ô 2 → ô đổi đúng.
// Ở 667×375 và 932×430: không cuộn dọc cả trang, mọi nút chiêu / ô ≥ 44 px.
const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
];
const OUT = 'Docs/qa/class-kit-ui';

const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

for (const { w, h } of SIZES) {
  test.describe(`Kho chiêu nghề mới ${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });

    test('Balo → Sách: kho theo dòng, chạm chiêu rồi ô 2 → ô 2 đổi, ô 1/3 giữ, không cuộn, nút ≥ 44', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      const id = await app<string>(page, "app.updateSettings({ cheats: true }); await app.runCheat('level 30'); return app.store.get().charId;");
      await app(page, `await app.openBase('${id}', 'bag');`);
      await page.getByLabel('Sách kỹ năng').first().click();
      await expect(page.getByTestId('kit-vault')).toBeVisible();
      await page.waitForTimeout(6000); // chờ toast lên cấp tan, khỏi che ảnh chụp
      for (const line of ['kim', 'tho']) await expect(page.getByTestId(`kit-line-${line}`)).toBeVisible();
      // Chiêu cấp 40 còn khoá ở cấp 30; chiêu cấp 10 đã mở.
      await expect(page.getByTestId('kit-skill-kit_guardian_tho_40')).toHaveAttribute('data-locked', '1');
      await expect(page.getByTestId('kit-skill-kit_guardian_tho_10')).toHaveAttribute('data-locked', '0');
      const slot = (n: number) => page.getByTestId(`kit-slot-${n}`).getAttribute('data-skill');
      const before = [await slot(1), await slot(2), await slot(3)];
      expect(before.every(Boolean)).toBe(true);
      expect(before).not.toContain('kit_guardian_tho_10');

      // Mọi nút chiêu / ô ≥ 44 px.
      const small = await page.evaluate(() =>
        [...document.querySelectorAll('[data-testid^="kit-skill-"], [data-testid^="kit-slot-"]')].map((e) => e.getBoundingClientRect()).filter((r) => r.width < 44 || r.height < 44).length,
      );
      expect(small).toBe(0);
      await page.screenshot({ path: `${OUT}/kho-${w}x${h}.png` });

      const set10 = page.getByTestId('kit-skill-kit_guardian_tho_10');
      await set10.scrollIntoViewIfNeeded();
      await set10.click();
      await expect(set10).toHaveAttribute('aria-pressed', 'true');
      await page.screenshot({ path: `${OUT}/chon-${w}x${h}.png` });
      await page.getByTestId('kit-slot-2').click();
      await expect(page.getByTestId('kit-slot-2')).toHaveAttribute('data-skill', 'kit_guardian_tho_10');
      expect(await slot(1)).toBe(before[0]);
      expect(await slot(3)).toBe(before[2]);
      expect(await app<boolean>(page, `return !!app.service.view('${id}').character.flags['kitslot:2:kit_guardian_tho_10'];`)).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1)).toBe(true);
      await page.screenshot({ path: `${OUT}/sau-${w}x${h}.png` });
    });

    test('Nâng bậc chiêu mốc: ⭐ tăng, trang trừ đúng; bậc 3 gắn Ấn → hiện đúng, tháo → trống', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      const id = await app<string>(page, "app.updateSettings({ cheats: true }); await app.runCheat('level 30'); await app.runCheat('trang 10'); await app.runCheat('an stun 1'); return app.store.get().charId;");
      const qty = (key: string) => app<number>(page, `return app.service.view('${id}').stacks.get('${key}')?.qty ?? 0;`);
      expect(await qty('page:skill')).toBe(10);
      await app(page, `await app.openBase('${id}', 'bag');`);
      await page.getByLabel('Sách kỹ năng').first().click();
      await page.waitForTimeout(6000);
      const sk = page.getByTestId('kit-skill-kit_guardian_tho_10');
      await sk.scrollIntoViewIfNeeded();
      await sk.click();
      const stars = page.getByTestId('kit-book-tier');
      await expect(page.getByTestId('kit-book')).toHaveAttribute('data-tier', '1');
      await expect(stars).toContainText('⭐');
      const starCount = async () => ((await stars.innerText()).match(/⭐/g) ?? []).length;
      expect(await starCount()).toBe(1);
      await expect(page.getByText('Ô Ấn mở ở bậc 3')).toBeVisible();
      await page.screenshot({ path: `${OUT}/bac1-${w}x${h}.png` });
      // Bậc 1→2 tốn 2 trang, 2→3 tốn 4 trang.
      await page.getByTestId('kit-upgrade').click();
      await expect(page.getByTestId('kit-book')).toHaveAttribute('data-tier', '2');
      expect(await starCount()).toBe(2);
      expect(await qty('page:skill')).toBe(8);
      await expect(sk.locator('.kit-star')).toHaveText('⭐2');
      await page.getByTestId('kit-upgrade').click();
      await expect(page.getByTestId('kit-book')).toHaveAttribute('data-tier', '3');
      expect(await starCount()).toBe(3);
      expect(await qty('page:skill')).toBe(4);
      await expect(page.getByTestId('kit-upgrade')).toHaveCount(0);
      await expect(page.getByTestId('kit-rune')).toHaveText('Ấn: trống');
      // Gắn Ấn Choáng → hiện đúng, túi trừ 1; tháo → trả lại.
      await page.getByTestId('kit-rune-stun').click();
      await expect(page.getByTestId('kit-rune')).toHaveText('Ấn: Ấn Choáng');
      expect(await qty('rune:stun')).toBe(0);
      expect(await app<boolean>(page, `return !!app.service.view('${id}').character.flags['rune:kit_guardian_tho_10:stun'] || Object.keys(app.service.view('${id}').character.flags).some((k) => k.includes('kit_guardian_tho_10') && k.includes('stun'));`)).toBe(true);
      const small = await page.evaluate(() =>
        [...document.querySelectorAll('[data-testid="kit-book"] button, [data-testid^="kit-skill-"], [data-testid^="kit-slot-"]')].map((e) => e.getBoundingClientRect()).filter((r) => r.width < 44 || r.height < 44).length,
      );
      expect(small).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1)).toBe(true);
      await page.screenshot({ path: `${OUT}/an-${w}x${h}.png` });
      await page.getByTestId('kit-rune-off').click();
      await expect(page.getByTestId('kit-rune')).toHaveText('Ấn: trống');
      expect(await qty('rune:stun')).toBe(1);
    });
  });
}
