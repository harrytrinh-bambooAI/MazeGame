import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// B-K-251229-332 · PD-516 (sửa PD-500): dữ liệu thật `talents.t4Live = false` → T4 khoá: không có nút T4 trên cây vòng, không vào Kho chiêu / không gắn được.
test.use({ viewport: { width: 667, height: 375 }, hasTouch: true });
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

test('t4Live=false: không có nút T4 để mua (cây vòng), chiêu lớn T4 không có trong Kho chiêu (Pháp sư cấp 40, ⭐4, đủ T1-T3)', async ({ page }) => {
  await newGameByKeyboard(page, 'Bo');
  const flags = [10, 20, 30, 40].map((l) => `story:TL-mage-${l}`).concat([1, 2, 3].map((t) => `tal:mage:set_nhay.t${t}`), ['mastery:mage:set_nhay:4']);
  const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: 'mage', gender: 'male' }); return c.id;`);
  await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 40'); for (const f of ${JSON.stringify(flags)}) await app.runCheat('flag ' + f);`);
  expect(await app(page, `return [app.content.talents.live, app.content.talents.t4Live];`)).toEqual([true, false]);
  await page.getByLabel('Sách kỹ năng').first().click();
  await page.getByTestId('book-sub-talent').click();
  await expect(page.getByTestId('talent-ring')).toBeVisible();
  // Cây vòng: tầng tự mở không hiện thành nút, không có nút T4 nào để mua; điểm chỉ tiêu cho nút của cây.
  await expect(page.locator('[data-testid^="talent-node-"][data-testid$=".t4"], [data-testid="talent-node-t4"]')).toHaveCount(0);
  await expect(page.locator('[data-testid^="talent-node-"]:not([data-testid="talent-node-name"])')).toHaveCount(16);
  await page.getByTestId('book-sub-kit').click();
  await expect(page.getByTestId('kit-vault')).toBeVisible();
  await expect(page.getByTestId('kit-skill-tal_set_nhay_t4')).toHaveCount(0);
});
