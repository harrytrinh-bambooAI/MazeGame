import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251227-186 HOTFIX 0.7.8: 💰 Bán nhanh trong Balo (làng + mê cung) và chỉ MỘT nút sắp xếp. Ảnh: Docs/qa/bag-quicksell-hotfix
test.setTimeout(150_000);
test.use({ actionTimeout: 15_000, hasTouch: true });
const SHOT = 'Docs/qa/bag-quicksell-hotfix';
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const SIZES = [{ width: 667, height: 375 }, { width: 932, height: 430 }, { width: 1920, height: 1080 }];

for (const where of ['maze', 'village'] as const) {
  for (const vp of SIZES) {
    test(`Bán nhanh + 1 nút sắp xếp · ${where} · ${vp.width}x${vp.height}`, async ({ page }) => {
      await page.setViewportSize(vp);
      await newGameByKeyboard(page, 'Bo');
      const rar = ['common', 'common', 'common', 'uncommon', 'uncommon', 'rare', 'legendary'];
      const tpl = await app<string[]>(page, "return [...app.content.itemTemplates.values()].filter((t) => !t.craftOnly && t.minLevel <= 3).slice(0, 7).map((t) => t.id);");
      const batch = JSON.stringify(tpl.map((t, i) => ({ templateId: t, level: i + 2, rarity: rar[i] })));
      await app(page, `await app.cmd('dev.grant', { gold: 100, exp: 20000, items: ${batch} }); app.bump(); await app.equipBest(); await app.cmd('dev.grant', { items: ${batch} }); app.bump();`);
      await app(page, where === 'maze' ? 'app.openBag();' : "await app.openBase(app.store.get().charId, 'bag');");
      await expect(page.getByTestId('bag-list')).toBeVisible();
      const noScroll = async () => expect(await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1)).toBe(true);
      const big = async (id: string) => { const b = (await page.getByTestId(id).boundingBox())!; expect(b.width).toBeGreaterThanOrEqual(43.5); expect(b.height).toBeGreaterThanOrEqual(43.5); };
      const order = () => page.getByTestId('bag-list').locator('.bag-item, .item-line').evaluateAll((els) => els.map((e) => (e.getAttribute('aria-label') ?? '') + '|' + (e.textContent ?? '')));

      // chỉ 1 nút sắp xếp; đổi kiểu/chiều thì thứ tự đổi
      await expect(page.getByTestId('bag-sort')).toHaveCount(1);
      await big('bag-sort');
      await noScroll();
      await page.screenshot({ path: `${SHOT}/${where}-${vp.width}-bag.png` });
      await page.getByTestId('bag-sort').tap();
      await expect(page.getByTestId('sort-panel')).toBeVisible();
      await noScroll();
      await page.getByTestId('sort-level').tap();
      await page.getByTestId('sort-dir-asc').tap();
      await page.getByTestId('sort-close').tap();
      const asc = await order();
      expect(asc.length).toBeGreaterThan(2);
      await page.getByTestId('bag-sort').tap();
      await page.getByTestId('sort-dir-desc').tap();
      await page.getByTestId('sort-close').tap();
      const desc = await order();
      expect(desc).not.toEqual(asc);
      expect(desc[0]).toBe(asc[asc.length - 1]);

      // chip 💡 Gợi ý: bật/tắt lọc, ≥ 44 px
      await big('bag-recommended');
      const all = (await order()).length;
      await page.getByTestId('bag-recommended').tap();
      await expect(page.getByTestId('bag-recommended')).toHaveAttribute('aria-pressed', 'true');
      expect((await order()).length).toBeLessThan(all);
      await page.getByTestId('bag-recommended').tap();
      await expect(page.getByTestId('bag-recommended')).toHaveAttribute('aria-pressed', 'false');
      expect((await order()).length).toBe(all);
      await page.screenshot({ path: `${SHOT}/${where}-${vp.width}-bag2.png` });

      // Bán nhanh
      await big('bag-quicksell');
      const goldNow = () => app<number>(page, 'return app.service.view(app.store.get().charId).character.gold;');
      const ownedIds = () => app<string[]>(page, 'return [...app.service.view(app.store.get().charId).items.values()].filter((i) => i.state === "OWNED").map((i) => i.id);');
      const worn = await app<string[]>(page, 'return Object.values(app.service.view(app.store.get().charId).character.equipment);');
      expect(worn.length).toBeGreaterThan(0);
      // khoá 1 món màu thấp: phải còn sau khi bán
      const lockedId = await app<string>(page, `const v = app.service.view(app.store.get().charId); const w = new Set(Object.values(v.character.equipment)); const it = [...v.items.values()].find((i) => i.state === 'OWNED' && !w.has(i.id) && i.rarity === 'common'); await app.cmd('item.setFlags', { itemIds: [it.id], locked: true }); return it.id;`);
      const g0 = await goldNow();
      const o0 = await ownedIds();
      await page.getByTestId('bag-quicksell').tap();
      await expect(page.getByTestId('quicksell-panel')).toBeVisible();
      // IN-33 (0.8.x): mặc định chưa tick màu nào → tick Trắng + Xanh rồi đọc số món/vàng từ danh sách + nút xác nhận
      await page.getByTestId('quicksell-common').check();
      await page.getByTestId('quicksell-uncommon').check();
      const n = await page.getByTestId('autosell-pick').count();
      const gold = Number(((await page.getByTestId('autosell-confirm').textContent())!.split('+')[1] ?? '').replace(/\D/g, ''));
      expect(n).toBeGreaterThan(0);
      expect(gold).toBeGreaterThan(0);
      await noScroll();
      await big('autosell-confirm');
      await page.screenshot({ path: `${SHOT}/${where}-${vp.width}-quicksell.png` });
      await page.getByTestId('autosell-confirm').tap();
      await expect(page.getByTestId('quicksell-panel')).toHaveCount(0);
      await expect.poll(goldNow).toBe(g0 + gold);
      const o1 = await ownedIds();
      expect(o1.length).toBe(o0.length - n);
      for (const w of worn) expect(o1).toContain(w); // đồ đang mặc còn
      expect(o1).toContain(lockedId); // đồ khoá còn
      // chính sách Tự bán của bé không bị đổi
      expect(await app(page, 'return app.service.view(app.store.get().charId).character.autosell.enabled;')).toBe(false);
    });
  }
}
