import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251227-186: Balo có 💰 Bán nhanh dùng được ở mọi nơi (mê cung = Balo dừng đồng hồ, làng) và chỉ MỘT nút sắp xếp (🕒 ↓). Ảnh: Docs/qa/bag-quicksell-sort
test.setTimeout(150_000);
test.use({ actionTimeout: 15_000, hasTouch: true });
const SHOT = 'Docs/qa/bag-quicksell-sort';
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const SIZES = [{ width: 667, height: 375 }, { width: 932, height: 430 }, { width: 1920, height: 1080 }];

for (const where of ['maze', 'village'] as const) {
  for (const vp of SIZES) {
    test(`Bán nhanh + 1 nút sắp xếp · ${where} · ${vp.width}x${vp.height}`, async ({ page }) => {
      await page.setViewportSize(vp);
      await newGameByKeyboard(page, 'Bo');
      const rar = ['common', 'common', 'common', 'uncommon', 'uncommon', 'rare', 'legendary'];
      const tpl = await app<string[]>(page, "return [...app.content.itemTemplates.values()].filter((t) => !t.craftOnly && t.minLevel <= 3).slice(0, 7).map((t) => t.id);");
      await app(page, `await app.cmd('dev.grant', { gold: 100, exp: 20000, items: ${JSON.stringify(tpl.map((t, i) => ({ templateId: t, level: i + 2, rarity: rar[i] })))} }); app.bump(); await app.equipBest(); await app.cmd('dev.grant', { items: ${JSON.stringify(tpl.map((t, i) => ({ templateId: t, level: i + 2, rarity: rar[i] })))} }); app.bump();`);
      await app(page, where === 'maze' ? 'app.openBag();' : "await app.openBase(app.store.get().charId, 'bag');");
      await expect(page.getByTestId('bag-list')).toBeVisible();
      const noScroll = async () => expect(await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1)).toBe(true);
      const big = async (id: string) => { const b = (await page.getByTestId(id).boundingBox())!; expect(b.width).toBeGreaterThanOrEqual(43.5); expect(b.height).toBeGreaterThanOrEqual(43.5); };
      const lvs = async () => page.getByTestId('bag-list').locator('button:not(.btn), .item-line, [data-testid=bag-item]').evaluateAll((els) => els.map((e) => (e.getAttribute('aria-label') ?? '') + '|' + (e.textContent ?? '')));

      // chỉ 1 nút sắp xếp, ≥ 44 px, đổi kiểu/chiều thì thứ tự đổi
      await expect(page.getByTestId('bag-sort')).toHaveCount(1);
      await big('bag-sort');
      await noScroll();
      await page.screenshot({ path: `${SHOT}/${where}-${vp.width}-bag.png` });
      await page.getByTestId('bag-sort').tap();
      await page.getByTestId('sort-level').tap();
      await page.getByTestId('sort-dir-asc').tap();
      await page.getByTestId('sort-close').tap();
      const asc = await lvs();
      expect(asc.length).toBeGreaterThan(2);
      await page.getByTestId('bag-sort').tap();
      await page.getByTestId('sort-dir-desc').tap();
      await page.getByTestId('sort-close').tap();
      const desc = await lvs();
      expect(desc).not.toEqual(asc);
      expect(desc[0]).toBe(asc[asc.length - 1]);

      // 💡 Gợi ý: có, >= 44 px, bật/tắt được
      await big('bag-recommended');
      await expect(page.getByTestId('bag-recommended')).toHaveAttribute('aria-pressed', 'false');
      await page.getByTestId('bag-recommended').tap();
      await expect(page.getByTestId('bag-recommended')).toHaveAttribute('aria-pressed', 'true');
      await page.getByTestId('bag-recommended').tap();
      await expect(page.getByTestId('bag-recommended')).toHaveAttribute('aria-pressed', 'false');

      // Bán nhanh
      await big('bag-quicksell');
      const goldNow = () => app<number>(page, 'return app.service.view(app.store.get().charId).character.gold;');
      const ownedIds = () => app<string[]>(page, 'return [...app.service.view(app.store.get().charId).items.values()].filter((i) => i.state === "OWNED").map((i) => i.id);');
      const worn = await app<string[]>(page, 'return Object.values(app.service.view(app.store.get().charId).character.equipment);');
      expect(worn.length).toBeGreaterThan(0);
      const g0 = await goldNow();
      const o0 = await ownedIds();
      await page.getByTestId('bag-quicksell').tap();
      await expect(page.getByTestId('quicksell-panel')).toBeVisible();
      await page.getByTestId('quicksell-common').check();
      await page.getByTestId('quicksell-uncommon').check();
      const rows = page.getByTestId('autosell-pick');
      const n = await rows.count();
      expect(n).toBeGreaterThan(1);
      await noScroll();
      await big('autosell-confirm');
      await page.screenshot({ path: `${SHOT}/${where}-${vp.width}-quicksell.png` });
      const golds = (await rows.locator('small').allTextContents()).filter((t) => /^\+\d+$/.test(t.trim())).map((t) => Number(t.replace(/\D/g, '')));
      expect(golds.length).toBe(n);
      await page.getByTestId('autosell-confirm').tap();
      await expect(page.getByTestId('quicksell-panel')).toHaveCount(0);
      await expect.poll(goldNow).toBe(g0 + golds.reduce((a, b) => a + b, 0));
      const o1 = await ownedIds();
      expect(o1.length).toBe(o0.length - n);
      for (const w of worn) expect(o1).toContain(w); // đồ đang mặc còn
    });
  }
}
