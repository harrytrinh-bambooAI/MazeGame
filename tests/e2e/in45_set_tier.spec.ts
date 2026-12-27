import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// IN-45: cấp đồ trên ô balo/ô búp bê + dấu ⭐ bộ mở bảng lợi ích từng mốc (đã bật / chưa bật). Chạy: PW_PORT=5204 npx playwright test in45 --workers=1
mkdirSync('test-results-in45', { recursive: true });
test.setTimeout(120_000);
test.use({ actionTimeout: 15_000, hasTouch: true, isMobile: true });
const SIZES = [{ w: 667, h: 375 }, { w: 932, h: 430 }] as const;
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;

for (const { w, h } of SIZES) {
  test.describe(`IN-45 ${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });
    test('⭐ bộ hiện màu Xanh + mốc kế 4, mốc 2 bật, mốc 4/6/8 khoá', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      await app(page, 'app.updateSettings({ autoEquip: false });');
      const id = 'app.store.get().charId';
      await app(page, `const id = ${id}; for (const s of Object.keys(app.service.view(id).character.equipment)) await app.service.dispatch({ type: 'item.unequip', charId: id, requestId: 'u-' + s, slot: s });`);
      await app(page, `const id = ${id}; const ts = [...app.content.itemTemplates.values()].filter((t) => t.setId === 'forest_moss' && !t.questOnly).slice(0, 3);
        await app.service.dispatch({ type: 'cheat.apply', charId: id, requestId: 'c-set', ops: [{ op: 'level', value: 10 }, ...ts.map((t) => ({ op: 'item', templateId: t.id, level: 1, rarity: 'common', count: 1 }))] });
        const v = app.service.view(id); for (const it of v.items.values()) if (it.setId === 'forest_moss') await app.service.dispatch({ type: 'item.equip', charId: id, requestId: 'e-' + it.id, itemId: it.id });`);
      await app(page, `await app.openBase(${id}, 'bag');`);
      const star = page.getByTestId('doll-set');
      await expect(star).toBeVisible();
      await star.tap();
      const pop = page.getByTestId('doll-set-pop');
      await expect(pop).toBeVisible();
      await expect(page.getByTestId('sb-forest_moss-2')).toHaveAttribute('data-on', '1');
      await expect(page.getByTestId('sb-forest_moss-4')).toHaveAttribute('data-on', '0');
      await expect(page.getByTestId('sb-forest_moss-6')).toHaveAttribute('data-on', '0');
      await expect(page.getByTestId('sb-forest_moss-8')).toHaveAttribute('data-on', '0');
      await expect(page.getByTestId('sb-color-forest_moss')).toHaveText('Bộ Xanh');
      await expect(page.getByTestId('sb-next-forest_moss')).toHaveText('mốc kế 4');
      expect(await page.getByTestId('sb-forest_moss-2').innerText()).toMatch(/\d/);
      expect(await page.evaluate(() => document.documentElement.scrollHeight > innerHeight + 1)).toBe(false);
      await page.screenshot({ path: `test-results-in45/set-${w}x${h}.png` });
      await star.tap();
      await page.getByRole('button', { name: /Trong balo|balo/i }).first().tap().catch(() => {});
    });
  });
}
