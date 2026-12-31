import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// S98-33 (PD-793, BUG-K827-01) AC-BC-1: dòng biến thể ở Balo → Sách không vỡ mỗi dòng một từ, «Đổi 6 trang» nằm trọn khung, không cuộn dọc.
// Chạy: PW_PORT=5377 npx playwright test tests/e2e/variant_row_098.spec.ts
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const CASES = [
  { cls: 'guardian', weapon: 'hammer', skill: 'kit_guardian_kim_10_hammer' },
  { cls: 'mage', weapon: 'scepter', skill: 'kit_mage_lua_10_scepter' },
  { cls: 'ranger', weapon: 'gun', skill: 'kit_ranger_gio_10_gun' },
];

test.use({ hasTouch: true });

// books = 3: bé còn sách trong phiên (nhận qua đổi đồ, chưa mở lại nhân vật) → có thêm nút «Học bằng sách».
for (const vp of [{ width: 667, height: 375 }, { width: 932, height: 430 }])
  for (const [k, books] of [...CASES.map((c) => [c, 0] as const), [CASES[0]!, 3] as const])
    test(`${vp.width}x${vp.height} · ${k.weapon}${books ? ' + sách' : ''}: mô tả biến thể đọc được, nút trọn khung`, async ({ page }) => {
      await page.setViewportSize(vp);
      await newGameByKeyboard(page, 'Bo');
      await app(
        page,
        `app.updateSettings({ cheats: true, touchControls: 'on', autoEquip: false });
         const c = await app.createCharacter({ name: 'Sua', classId: '${k.cls}', gender: 'male' });
         await app.openBase(c.id, 'bag'); await app.runCheat('level 50'); await app.runCheat('trang 20');
         const t = [...app.content.itemTemplates.values()].find((x) => x.weaponType === '${k.weapon}' && !x.craftOnly);
         const g = await app.service.dispatch({ type: 'dev.grant', charId: c.id, requestId: crypto.randomUUID(), items: [{ templateId: t.id, level: Math.max(1, t.minLevel), rarity: 'rare' }], stacks: { 'book:variant_1': ${books} } });
         for (let i = 0; i < 6; i++) { if ((await app.cmd('item.equip', { itemId: g.value.itemIds[0] })) !== null) break; await new Promise((r) => setTimeout(r, 800)); }`,
      );
      await page.getByLabel('Sách kỹ năng').first().click();
      await expect(page.getByTestId(`kit-skill-${k.skill}`)).toBeVisible({ timeout: 30_000 });
      await page.getByTestId(`kit-skill-${k.skill}`).click();
      await page.mouse.move(1, 1);
      const btn = page.getByTestId('kit-learn-pages');
      await expect(btn).toBeVisible();
      await page.waitForTimeout(600);
      await page.screenshot({ path: `test-results-variant/${k.weapon}${books ? '-sach' : ''}-${vp.width}.png` });
      const m = await page.getByTestId('kit-form').evaluate((row) => {
        const box = (e: Element) => e.getBoundingClientRect();
        const desc = row.querySelector('small')!;
        const b = row.querySelector('[data-testid="kit-learn-pages"]') as HTMLElement;
        const frame = box(row.closest('.kit-book')!);
        const panel = box(row.closest('.bag-right') ?? row.closest('.base-body')!);
        const r = box(b);
        const scroller = (row.closest('.bag-right') ?? row.closest('.base-body')!) as HTMLElement;
        return {
          descWidth: box(desc).width,
          descLines: Math.round(box(desc).height / parseFloat(getComputedStyle(desc).lineHeight || '16')),
          btnOut: Math.max(frame.left - r.left, r.right - frame.right, panel.left - r.left, r.right - panel.right, r.bottom - panel.bottom, r.right - innerWidth, r.bottom - innerHeight, 0),
          btnClipped: b.scrollWidth - b.clientWidth,
          btnH: r.height,
          scroll: Math.max(scroller.scrollHeight - scroller.clientHeight, document.documentElement.scrollHeight - innerHeight),
        };
      });
      console.log(k.weapon, vp.width, JSON.stringify(m));
      expect(m.descWidth, 'mô tả đủ rộng').toBeGreaterThanOrEqual(150);
      expect(m.btnOut, 'nút trong khung').toBeLessThanOrEqual(0.5);
      expect(m.btnClipped).toBeLessThanOrEqual(0);
      expect(m.btnH).toBeGreaterThanOrEqual(44);
      // Ca còn sách (ngoài AC) có hai nút nên được phép xuống hàng.
      if (!books) expect(m.scroll, 'không cuộn dọc').toBeLessThanOrEqual(0);
    });
