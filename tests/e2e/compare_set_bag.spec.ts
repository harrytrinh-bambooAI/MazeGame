import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251227-134: dòng so sánh Bộ trước → sau (SetCompareLine) dùng chung ở chi tiết món trong Balo.
// Chạy: PW_PORT=5272 npx playwright test compare_set_bag --workers=1
test.setTimeout(120_000);
test.use({ actionTimeout: 15_000 });
const SIZES = [
  { w: 667, h: 375, touch: true },
  { w: 932, h: 430, touch: true },
  { w: 1920, h: 1080, touch: false },
] as const;
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const SET = 'citadel_gear';

for (const { w, h, touch } of SIZES) {
  test.describe(`so sánh bộ ở Balo ${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
    test('món bộ chưa mặc: dòng Bộ trước → sau; món đã mặc: không có dòng', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      await app(page, 'app.updateSettings({ autoEquip: false });');
      const id = 'app.store.get().charId';
      await app(page, `const id = ${id}; for (const s of Object.keys(app.service.view(id).character.equipment)) await app.service.dispatch({ type: 'item.unequip', charId: id, requestId: 'u-' + s, slot: s });
        await app.service.dispatch({ type: 'cheat.apply', charId: id, requestId: 'c-set', ops: [{ op: 'level', value: 40 },
          { op: 'item', templateId: 'set_${SET}_helmet', level: 1, rarity: 'rare', count: 1 },
          { op: 'item', templateId: 'set_${SET}_armor', level: 1, rarity: 'rare', count: 1 },
          { op: 'item', templateId: 'set_${SET}_gloves', level: 1, rarity: 'rare', count: 1 },
          { op: 'item', templateId: 'set_${SET}_boots', level: 1, rarity: 'rare', count: 1 }] });
        const v = app.service.view(id);
        for (const s of ['helmet', 'armor', 'gloves']) { const it = [...v.items.values()].find((x) => x.slot === s && x.setId === '${SET}'); await app.service.dispatch({ type: 'item.equip', charId: id, requestId: 'e-' + s, itemId: it.id }); }`);
      await app(page, `await app.openBase(${id}, 'bag');`);
      const gloves = page.locator('[data-testid="bag-item"], .item-line').filter({ has: page.locator('[data-testid="item-set-mark"]') }).first();
      await gloves.click();
      const cmp = page.getByTestId('set-cmp');
      await expect(cmp).toBeVisible();
      expect(await cmp.locator('.stc').count()).toBe(2);
      await expect(cmp).toHaveAttribute('data-delta', 'up');
      const chips = cmp.locator('.stc');
      await expect(chips.nth(0)).toContainText('3/12');
      await expect(chips.nth(1)).toContainText('4/12');
      expect(await page.evaluate(() => document.documentElement.scrollHeight > innerHeight + 1)).toBe(false);
      // Mặc món đó rồi: món đã mặc không hiện dòng so sánh.
      await app(page, `const id = ${id}; const it = [...app.service.view(id).items.values()].find((x) => x.slot === 'boots' && x.setId === '${SET}'); await app.cmd('item.equip', { itemId: it.id });`);
      await expect(page.getByTestId('set-cmp')).toHaveCount(0);
    });
  });
}
