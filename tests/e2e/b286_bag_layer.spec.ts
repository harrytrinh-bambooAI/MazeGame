import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// B-K-251228-286 (D01, D02): Bán nhanh / Sắp xếp nằm trên thanh bộ đồ; chip loại và lưới món nằm gọn trong bảng.
test.setTimeout(150_000);
test.use({ actionTimeout: 15_000 });
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const SIZES = [{ w: 667, h: 375, touch: true }, { w: 932, h: 430, touch: true }, { w: 1440, h: 900, touch: false }, { w: 1920, h: 1080, touch: false }];
const TAG = process.env['B286_TAG'] ?? 'after';

for (const { w, h, touch } of SIZES) {
  test.describe(`Lớp Balo ${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
    test('Bán nhanh + Sắp xếp che thanh bộ đồ, chip không tràn', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      const id = 'app.store.get().charId';
      const sets = await app<string[]>(page, 'return [...app.content.sets.keys()].filter((k) => app.content.itemTemplates.has("set_" + k + "_helmet")).slice(0, 2);');
      const plan = [[sets[0], 'helmet'], [sets[0], 'armor'], [sets[0], 'belt'], [sets[1], 'pants'], [sets[1], 'gloves'], [sets[1], 'boots']];
      const rar = ['uncommon', 'rare', 'rare', 'legendary', 'legendary', 'mythic', 'common', 'legendary'];
      const tpl = await app<string[]>(page, 'return [...app.content.itemTemplates.values()].filter((t) => !t.craftOnly && t.slot !== "pet" && t.minLevel <= 3).slice(0, 8).map((t) => t.id);');
      const batch = JSON.stringify(tpl.map((t, i) => ({ templateId: t, level: 2, rarity: rar[i] })));
      await app(page, `const id = ${id}; const plan = ${JSON.stringify(plan)};
        const ops = plan.map(([k, s]) => ({ op: 'item', templateId: 'set_' + k + '_' + s, level: 1, rarity: 'legendary', count: 1 }));
        await app.service.dispatch({ type: 'cheat.apply', charId: id, requestId: 'c-set', ops: [{ op: 'level', value: 40 }, ...ops] });
        const v = app.service.view(id);
        for (const [k, s] of plan) { const it = [...v.items.values()].find((x) => x.slot === s && x.setId === k && x.state === 'OWNED'); if (it) await app.service.dispatch({ type: 'item.equip', charId: id, requestId: 'e-' + s, itemId: it.id }); }
        await app.cmd('dev.grant', { items: ${batch} }); await app.cmd('dev.grant', { items: ${batch} }); app.bump();`);
      await app(page, 'app.openBag();');
      await expect(page.getByTestId('bag-list')).toBeVisible();
      const bar = page.getByTestId('doll-set');
      const hasBar = (await bar.count()) > 0;
      // nhấc bảng: điểm giữa thanh bộ đồ phải thuộc bảng (không còn nút bộ đồ vẽ đè)
      const covered = async (testid: string) => {
        if (!hasBar) return;
        const b = (await bar.boundingBox())!;
        const hit = await page.evaluate(([x, y, tid]) => !!document.elementFromPoint(x as number, y as number)?.closest(`[data-testid="${tid}"]`), [b.x + b.width / 2, b.y + b.height / 2, testid]);
        // chỉ xét khi thanh nằm dưới vùng bảng
        const p = (await page.getByTestId(testid).locator('> .panel').boundingBox())!;
        const inside = b.x + b.width / 2 > p.x && b.x + b.width / 2 < p.x + p.width && b.y + b.height / 2 > p.y && b.y + b.height / 2 < p.y + p.height;
        if (inside) expect(hit, `thanh bộ đồ đè lên ${testid}`).toBe(true);
      };
      await page.getByTestId('bag-quicksell').click();
      await page.getByTestId('qs-cat-legendary').click();
      await page.getByTestId('qs-cat-rare').click();
      await page.screenshot({ path: `Docs/qa/b286/${TAG}-qs-${w}.png` });
      await covered('quicksell-panel');
      const panel = (await page.getByTestId('quicksell-panel').locator('> .panel').boundingBox())!;
      for (const cat of ['common', 'uncommon', 'rare', 'legendary']) {
        const c = await page.getByTestId(`qs-cat-${cat}`).boundingBox();
        if (!c) continue;
        expect(c.x, `chip ${cat} tràn trái`).toBeGreaterThanOrEqual(panel.x - 1);
        expect(c.x + c.width, `chip ${cat} tràn phải`).toBeLessThanOrEqual(panel.x + panel.width + 1);
      }
      expect(await page.getByTestId('qs-cat-legendary').evaluate((e) => e.scrollWidth <= e.clientWidth + 1), 'chữ chip bị cắt').toBe(true);
      expect(await page.getByTestId('qs-grid').evaluate((e) => e.scrollWidth <= e.clientWidth + 1), 'lưới bị cắt cột').toBe(true);
      await page.getByTestId('quicksell-close').click();
      await page.getByTestId('bag-sort').click();
      await page.screenshot({ path: `Docs/qa/b286/${TAG}-sort-${w}.png` });
      await covered('sort-panel');
    });
  });
}
