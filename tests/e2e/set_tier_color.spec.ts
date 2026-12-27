import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// SET-TIER-COLOR v1.00: dấu combo (◆ ⬢ ★ 👑) ở thẻ đồ, búp bê, tooltip, so sánh cửa hàng; bảng bộ luôn 6 mốc; đổi màu món → nấc tụt.
// Chạy: PW_PORT=5259 npx playwright test set_tier_color --workers=1
mkdirSync('Docs/qa/set-tier-color', { recursive: true });
test.setTimeout(180_000);
test.use({ actionTimeout: 15_000 });
const SIZES = [
  { w: 667, h: 375, touch: true },
  { w: 932, h: 430, touch: true },
  { w: 1920, h: 1080, touch: false },
] as const;
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const ICON = { uncommon: '◆', rare: '⬢', legendary: '★', mythic: '👑' } as const;
const SET = 'citadel_gear';

for (const { w, h, touch } of SIZES) {
  test.describe(`SET-TIER-COLOR ${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
    test('👑👑★★⬢⬢: dấu combo 4 chỗ, 6 mốc, đổi màu → nấc tụt', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      await app(page, 'app.updateSettings({ autoEquip: false });');
      const id = 'app.store.get().charId';
      await app(page, `const id = ${id}; for (const s of Object.keys(app.service.view(id).character.equipment)) await app.service.dispatch({ type: 'item.unequip', charId: id, requestId: 'u-' + s, slot: s });`);
      // 6 món đeo: 2 Huyền thoại (mũ, áo), 2 Hoàng kim (lưng, quần), 2 Tím (găng, giày) + 1 món Thường để ngoài balo (thẻ đồ / tooltip) + 1 găng Thường để đổi.
      const plan = [['helmet', 'mythic'], ['armor', 'mythic'], ['belt', 'legendary'], ['pants', 'legendary'], ['gloves', 'rare'], ['boots', 'rare']];
      await app(page, `const id = ${id}; const plan = ${JSON.stringify(plan)};
        const ops = plan.map(([s, r]) => ({ op: 'item', templateId: 'set_${SET}_' + s, level: 1, rarity: r, count: 1 }));
        ops.push({ op: 'item', templateId: 'set_${SET}_necklace', level: 1, rarity: 'common', count: 1 }, { op: 'item', templateId: 'set_${SET}_gloves', level: 1, rarity: 'common', count: 1 });
        await app.service.dispatch({ type: 'cheat.apply', charId: id, requestId: 'c-set', ops: [{ op: 'level', value: 40 }, ...ops] });
        const v = app.service.view(id);
        for (const [s, r] of plan) { const it = [...v.items.values()].find((x) => x.slot === s && x.rarity === r && x.setId === '${SET}'); await app.service.dispatch({ type: 'item.equip', charId: id, requestId: 'e-' + s, itemId: it.id }); }`);
      await app(page, `await app.openBase(${id}, 'bag');`);

      // Màn nhỏ: búp bê 12 ô (thêm Áo choàng, Nhẫn 2), mỗi ô ≥ 44 px và nằm trong khung. Màn lớn: bảng Trang bị liệt kê đủ 12 ô (không búp bê).
      const hasDoll = (await page.getByTestId('bag-doll').count()) > 0;
      if (hasDoll) {
        const frame = (await page.getByTestId('bag-doll').boundingBox())!;
        for (const slot of ['helmet', 'armor', 'cloak', 'shield', 'pants', 'boots', 'necklace', 'gloves', 'weapon', 'ring', 'ring2', 'belt']) {
          const bb = (await page.getByTestId(`doll-slot-${slot}`).boundingBox())!;
          expect(bb.width, slot).toBeGreaterThanOrEqual(43.5);
          expect(bb.height, slot).toBeGreaterThanOrEqual(43.5);
          expect(bb.y, slot).toBeGreaterThanOrEqual(frame.y - 1);
          expect(bb.y + bb.height, slot).toBeLessThanOrEqual(frame.y + frame.height + 1);
        }
        await page.screenshot({ path: `Docs/qa/set-tier-color/doll12-${w}x${h}.png` });
      } else {
        await expect(page.locator('.slots button[title="Áo choàng"]')).toBeVisible();
        await expect(page.locator('.slots button[title="Nhẫn 2"]')).toBeVisible();
        await page.screenshot({ path: `Docs/qa/set-tier-color/slots12-${w}x${h}.png` });
      }

      // (1) Thẻ đồ: món Thường bộ Bánh Răng trong balo có dấu ◆.
      const card = page.locator('[data-testid="item-set-mark"][data-tier="uncommon"]').first();
      await expect(card).toBeVisible();
      await expect(card).toHaveText(ICON.uncommon);
      await expect(card).toHaveAttribute('data-tier', 'uncommon');

      // (2) Búp bê: chip bộ = ⬢ 6/12 (mốc cao nhất đang bật là mốc 6 nấc Tím), 6 chấm.
      const star = hasDoll ? page.getByTestId('doll-set') : page.getByTestId('set-benefits').first();
      await expect(star).toBeVisible();
      const chip = star.getByTestId(`set-chip-${SET}`);
      await expect(chip).toHaveAttribute('data-tier', 'rare');
      await expect(chip).toContainText('6/12');
      await expect(star.getByTestId(`set-chip-mark-${SET}`)).toHaveText(ICON.rare);
      if (hasDoll) expect((await star.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
      if (hasDoll) await star.click();
      const pop = hasDoll ? page.getByTestId('doll-set-pop') : star;
      await expect(pop).toBeVisible();
      // Bảng bộ: luôn 6 mốc; nấc từng mốc theo ví dụ Mia; 8/10/12 khoá; 10/12 cần ô mới.
      for (const k of [2, 4, 6, 8, 10, 12]) await expect(pop.getByTestId(`sb-${SET}-${k}`)).toBeVisible();
      expect(await pop.locator('.sb-row').count()).toBe(6);
      await expect(pop.getByTestId(`sb-${SET}-2`)).toHaveAttribute('data-tier', 'mythic');
      await expect(pop.getByTestId(`sb-mark-${SET}-2`)).toHaveText(ICON.mythic);
      await expect(pop.getByTestId(`sb-${SET}-4`)).toHaveAttribute('data-tier', 'legendary');
      await expect(pop.getByTestId(`sb-mark-${SET}-4`)).toHaveText(ICON.legendary);
      await expect(pop.getByTestId(`sb-${SET}-6`)).toHaveAttribute('data-tier', 'rare');
      await expect(pop.getByTestId(`sb-mark-${SET}-6`)).toHaveText(ICON.rare);
      for (const k of [8, 10, 12]) await expect(pop.getByTestId(`sb-${SET}-${k}`)).toHaveAttribute('data-on', '0');
      for (const k of [8, 10, 12]) await expect(pop.getByTestId(`sb-${SET}-${k}`)).toContainText('🔒'); // mốc chưa đạt: khoá mờ
      await expect(pop.getByTestId(`sb-${SET}-2`)).toContainText('+16.2%'); // Huyền thoại mốc 2 = Tấn công 8% × 1,4 + thưởng nấc 5%
      expect(await page.evaluate(() => document.documentElement.scrollHeight > innerHeight + 1)).toBe(false);
      await page.screenshot({ path: `Docs/qa/set-tier-color/doll-${w}x${h}.png` });
      if (hasDoll) await star.click();

      // (3) Tooltip: chọn món Thường trong balo → khối bộ với đủ 6 mốc + biểu tượng nấc từng mốc.
      await page.locator('[data-testid="bag-item"], .item-line').filter({ has: page.locator('[data-testid="item-set-mark"][data-tier="uncommon"]') }).first().click();
      const tip = page.getByTestId('set-tip');
      await expect(tip).toBeVisible();
      expect(await tip.locator('.sb-row').count()).toBe(6);
      await expect(tip.getByTestId(`set-chip-mark-${SET}`)).toHaveText(ICON.rare);
      await expect(tip.getByTestId(`sb-mark-${SET}-2`)).toHaveText(ICON.mythic);
      await page.screenshot({ path: `Docs/qa/set-tier-color/tooltip-${w}x${h}.png` });

      // (4) Đổi 1 món Tím (găng) sang Thường → mốc 6 tụt ⬢ → ◆ và chip búp bê tụt.
      await app(page, `const id = ${id}; const v = app.service.view(id); const it = [...v.items.values()].find((x) => x.slot === 'gloves' && x.rarity === 'common' && x.setId === '${SET}');
        await app.cmd('item.equip', { itemId: it.id });`);
      await expect(star.getByTestId(`set-chip-${SET}`)).toHaveAttribute('data-tier', 'uncommon');
      await expect(star.getByTestId(`set-chip-mark-${SET}`)).toHaveText(ICON.uncommon);
      if (hasDoll) await star.click();
      await expect(pop.getByTestId(`sb-${SET}-4`)).toHaveAttribute('data-tier', 'legendary');
      await expect(pop.getByTestId(`sb-${SET}-6`)).toHaveAttribute('data-tier', 'uncommon');
      await expect(pop.getByTestId(`sb-mark-${SET}-6`)).toHaveText(ICON.uncommon);
      await page.screenshot({ path: `Docs/qa/set-tier-color/demoted-${w}x${h}.png` });
      if (hasDoll) await star.click();
      expect(await page.evaluate(() => document.documentElement.scrollHeight > innerHeight + 1)).toBe(false);

      // (5) So sánh cửa hàng: dòng "Bộ" trước → sau (cần cửa hàng có món thuộc bộ: mở lại đến khi có).
      let found = false;
      for (let i = 0; i < 80 && !found; i++) {
        found = await app<boolean>(page, `const id = ${id}; await app.service.dispatch({ type: 'shop.open', charId: id, requestId: 'so-${w}-${i}' }); return app.service.view(id).shop.offers.some((o) => !!o.setId);`);
      }
      test.skip(!found, 'cửa hàng không ra món thuộc bộ sau 80 lượt (ngẫu nhiên)');
      await app(page, `await app.openBase(${id}, 'shop');`);
      const line = page.locator('[data-testid="shop-offers"] .item-line', { has: page.getByTestId('item-set-mark') }).first();
      await expect(line.getByTestId('item-set-mark')).toBeVisible();
      await line.click();
      const cmp = page.getByTestId('shop-set-cmp');
      await expect(cmp).toBeVisible();
      expect(await cmp.locator('.stc').count()).toBe(2);
      await expect(cmp).toHaveAttribute('data-delta', /up|down|same/);
      await page.screenshot({ path: `Docs/qa/set-tier-color/shop-${w}x${h}.png` });
      expect(await page.evaluate(() => document.documentElement.scrollHeight > innerHeight + 1)).toBe(false);
    });
  });
}
