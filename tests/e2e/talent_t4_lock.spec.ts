import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// B-K-251229-332 · PD-516 (sửa PD-500): dữ liệu thật `talents.t4Live = false` → ô T4 khoá 🔒 (trạng thái khoá có sẵn), không mua được, không vào Kho chiêu / không gắn được.
test.use({ viewport: { width: 667, height: 375 }, hasTouch: true });
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;

test('t4Live=false: ô T4 khoá 🔒, không có nút mua, chiêu lớn T4 không có trong Kho chiêu (Hộ vệ cấp 40, ⭐4, đủ T1-T3)', async ({ page }) => {
  await newGameByKeyboard(page, 'Bo');
  const flags = [10, 20, 30, 40].map((l) => `story:TL-guardian-${l}`).concat([1, 2, 3].map((t) => `tal:guardian:khien_day_len.t${t}`), ['mastery:guardian:khien_day_len:4']);
  const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: 'guardian', gender: 'male' }); return c.id;`);
  await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 40'); for (const f of ${JSON.stringify(flags)}) await app.runCheat('flag ' + f);`);
  expect(await app(page, `return [app.content.talents.live, app.content.talents.t4Live];`)).toEqual([true, false]);
  await page.getByLabel('Sách kỹ năng').first().click();
  await page.getByTestId('book-sub-talent').click();
  await expect(page.getByTestId('talent-tree')).toBeVisible();
  await page.getByTestId('talent-node-t4').click();
  await expect(page.getByTestId('talent-node-t4')).toHaveClass(/lock/);
  await expect(page.getByTestId('talent-node-t4')).toHaveAttribute('aria-label', /chưa mở/);
  await expect(page.getByTestId('talent-node-t4')).not.toContainText('35'); // B-334: khoá T4 chỉ hiện 🔒, không ghi điều kiện cấp
  await expect(page.getByTestId('talent-detail')).not.toContainText('Cấp');
  await expect(page.getByTestId('talent-buy')).toHaveCount(0);
  await page.getByTestId('book-sub-kit').click();
  await expect(page.getByTestId('kit-vault')).toBeVisible();
  await expect(page.getByTestId('kit-skill-tal_khien_day_len_t4')).toHaveCount(0);
});
