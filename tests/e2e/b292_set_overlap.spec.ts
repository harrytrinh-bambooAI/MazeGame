import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// B-K-251228-292: chip bộ đồ không đè ô trang bị; chi tiết bộ nằm trong khung chi tiết bên phải (không nổi đè búp bê).
test.setTimeout(150_000);
test.use({ actionTimeout: 15_000 });
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const SIZES = [{ w: 667, h: 375, touch: true }, { w: 812, h: 375, touch: true, sa: '0,50,21,50' }, { w: 844, h: 390, touch: true, sa: '0,47,21,47' }, { w: 844, h: 390, touch: true }, { w: 932, h: 430, touch: true }, { w: 1440, h: 900, touch: false }, { w: 1920, h: 1080, touch: false }];
const TAG = process.env['B292_TAG'] ?? 'after';
const SLOTS = ['helmet', 'armor', 'cloak', 'shield', 'pants', 'boots', 'necklace', 'gloves', 'weapon', 'ring', 'ring2', 'belt'];
type R = { x: number; y: number; width: number; height: number };
const hit = (a: R, b: R) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
const inside = (a: R, b: R) => a.x >= b.x - 1 && a.y >= b.y - 1 && a.x + a.width <= b.x + b.width + 1 && a.y + a.height <= b.y + b.height + 1;

for (const { w, h, touch, sa } of SIZES) {
  test.describe(`Chip bộ + chi tiết bộ ${w}x${h}${sa ? ` sa ${sa}` : ''}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
    test('3 bộ: chip không đè ô, chi tiết bộ trong khung phải', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo', { query: sa ? `&sa=${sa}` : '' });
      await app(page, 'app.updateSettings({ autoEquip: false });');
      const id = 'app.store.get().charId';
      await app(page, `const id = ${id}; for (const s of Object.keys(app.service.view(id).character.equipment)) await app.service.dispatch({ type: 'item.unequip', charId: id, requestId: 'u-' + s, slot: s });`);
      const sets = await app<string[]>(page, 'return [...app.content.sets.keys()].filter((k) => app.content.itemTemplates.has("set_" + k + "_helmet")).slice(0, 3);');
      const plan = [[sets[0], 'helmet'], [sets[0], 'armor'], [sets[1], 'belt'], [sets[1], 'pants'], [sets[2], 'gloves'], [sets[2], 'boots']];
      await app(page, `const id = ${id}; const plan = ${JSON.stringify(plan)};
        const ops = plan.map(([k, s]) => ({ op: 'item', templateId: 'set_' + k + '_' + s, level: 1, rarity: 'legendary', count: 1 }));
        await app.service.dispatch({ type: 'cheat.apply', charId: id, requestId: 'c-set', ops: [{ op: 'level', value: 40 }, ...ops] });
        const v = app.service.view(id);
        for (const [k, s] of plan) { const it = [...v.items.values()].find((x) => x.slot === s && x.setId === k && x.state === 'OWNED'); if (it) await app.service.dispatch({ type: 'item.equip', charId: id, requestId: 'e-' + s, itemId: it.id }); }`);
      await app(page, `await app.openBase(${id}, 'bag');`);
      await page.screenshot({ path: `Docs/qa/b292/${TAG}-chip-${w}x${h}${sa ? '-sa' : ''}.png` });
      if ((await page.getByTestId('bag-doll').count()) === 0) return; // khổ lớn: Balo cổ điển, không có búp bê
      const rects = async () => {
        const out: Record<string, R> = {};
        for (const s of SLOTS) out[s] = (await page.getByTestId(`doll-slot-${s}`).boundingBox())!;
        return out;
      };
      const chip = (await page.getByTestId('doll-set').boundingBox())!;
      const slots = await rects();
      for (const s of SLOTS) expect(hit(chip, slots[s]!), `chip đè ô ${s}`).toBe(false);
      // đúng 2 cột: ô trái < búp bê < ô phải, mỗi bên 6 ô thẳng cột, các ô không chồng nhau
      const hero = (await page.getByTestId('doll-hero').boundingBox())!;
      const L = ['helmet', 'armor', 'cloak', 'shield', 'pants', 'boots'];
      const Rr = ['necklace', 'gloves', 'weapon', 'ring', 'ring2', 'belt'];
      for (const s of L) expect(slots[s]!.x + slots[s]!.width, `ô trái ${s}`).toBeLessThanOrEqual(hero.x + hero.width / 2);
      for (const s of Rr) expect(slots[s]!.x, `ô phải ${s}`).toBeGreaterThanOrEqual(hero.x + hero.width / 2);
      for (const col of [L, Rr]) {
        expect(new Set(col.map((s) => Math.round(slots[s]!.x))).size, 'cột lệch x').toBe(1);
        for (let i = 1; i < col.length; i++) expect(slots[col[i]!]!.y, `ô ${col[i]} chồng ô trên`).toBeGreaterThanOrEqual(slots[col[i - 1]!]!.y + slots[col[i - 1]!]!.height - 0.5);
      }
      await page.getByTestId('doll-set').click();
      await page.waitForTimeout(300);
      await page.screenshot({ path: `Docs/qa/b292/${TAG}-set-${w}x${h}${sa ? '-sa' : ''}.png` });
      const det = page.getByTestId('set-detail');
      await expect(det).toBeVisible();
      const pane = (await page.getByTestId('detail-pane').boundingBox())!;
      const d = (await det.boundingBox())!;
      expect(inside(d, pane), 'chi tiết bộ ngoài khung phải').toBe(true);
      const slots2 = await rects();
      for (const s of SLOTS) {
        expect(hit(d, slots2[s]!), `chi tiết bộ đè ô ${s}`).toBe(false);
        const top = await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.closest('[data-testid^="doll-slot-"]')?.getAttribute('data-testid'), [slots2[s]!.x + slots2[s]!.width / 2, slots2[s]!.y + slots2[s]!.height / 2]);
        expect(top, `ô ${s} bị che`).toBe(`doll-slot-${s}`);
      }
      expect(await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1)).toBe(true);
      // chạm một món → khung phải về chi tiết món
      await page.getByTestId('doll-slot-helmet').click();
      await expect(page.getByTestId('set-detail')).toHaveCount(0);
      await expect(page.getByTestId('detail-pane')).toBeVisible();
    });
  });
}
