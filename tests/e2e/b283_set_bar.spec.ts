import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// B-K-251228-283: thanh bộ đồ đầu khung nhân vật gọn (mỗi bộ một chip: dấu bậc + x/12), nằm trong khung, không đè ô đồ.
test.setTimeout(150_000);
test.use({ actionTimeout: 15_000 });
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const SIZES = [{ w: 667, h: 375, touch: true }, { w: 932, h: 430, touch: true }, { w: 1440, h: 900, touch: false }, { w: 1920, h: 1080, touch: false }];
const TAG = process.env['B283_TAG'] ?? 'after';

for (const { w, h, touch } of SIZES) {
  test.describe(`Thanh bộ đồ ${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
    test('2 bộ: thanh nằm trong khung, không đè ô', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      await app(page, 'app.updateSettings({ autoEquip: false });');
      const id = 'app.store.get().charId';
      await app(page, `const id = ${id}; for (const s of Object.keys(app.service.view(id).character.equipment)) await app.service.dispatch({ type: 'item.unequip', charId: id, requestId: 'u-' + s, slot: s });`);
      const sets = await app<string[]>(page, 'return [...app.content.sets.keys()].filter((k) => app.content.itemTemplates.has("set_" + k + "_helmet")).slice(0, 2);');
      const plan = [[sets[0], 'helmet'], [sets[0], 'armor'], [sets[0], 'belt'], [sets[1], 'pants'], [sets[1], 'gloves'], [sets[1], 'boots']];
      await app(page, `const id = ${id}; const plan = ${JSON.stringify(plan)};
        const ops = plan.map(([k, s]) => ({ op: 'item', templateId: 'set_' + k + '_' + s, level: 1, rarity: 'legendary', count: 1 }));
        await app.service.dispatch({ type: 'cheat.apply', charId: id, requestId: 'c-set', ops: [{ op: 'level', value: 40 }, ...ops] });
        const v = app.service.view(id);
        for (const [k, s] of plan) { const it = [...v.items.values()].find((x) => x.slot === s && x.setId === k && x.state === 'OWNED'); if (it) await app.service.dispatch({ type: 'item.equip', charId: id, requestId: 'e-' + s, itemId: it.id }); }`);
      await app(page, `await app.openBase(${id}, 'bag');`);
      await page.screenshot({ path: `Docs/qa/b283/${TAG}-bag-${w}x${h}.png` });
      if ((await page.getByTestId('bag-doll').count()) === 0) return; // khổ lớn không có búp bê/thanh này
      const bar = (await page.getByTestId('doll-set').boundingBox())!;
      const frame = (await page.getByTestId('bag-doll').boundingBox())!;
      expect(bar.x).toBeGreaterThanOrEqual(frame.x - 1);
      expect(bar.x + bar.width).toBeLessThanOrEqual(frame.x + frame.width + 1);
      for (const slot of ['helmet', 'armor', 'cloak', 'shield', 'pants', 'boots', 'necklace', 'gloves', 'weapon', 'ring', 'ring2', 'belt']) {
        const s = (await page.getByTestId(`doll-slot-${slot}`).boundingBox())!;
        const hit = bar.x < s.x + s.width && bar.x + bar.width > s.x && bar.y < s.y + s.height && bar.y + bar.height > s.y;
        expect(hit, `thanh đè ô ${slot}`).toBe(false);
      }
      expect(await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1)).toBe(true);
      await page.getByTestId('doll-set').click();
      await expect(page.getByTestId('doll-set-pop')).toBeVisible();
      await page.screenshot({ path: `Docs/qa/b283/${TAG}-pop-${w}x${h}.png` });
    });
  });
}
