import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';
import { app, shot, log } from './qa889_lib';

// PD-811 (đo thêm): khung món đồ với nhãn dài nhất «Bỏ ưa thích», «Bán · 123.456» ở 667×375 và 932×430.
for (const v of [{ w: 667, h: 375, sa: '' }, { w: 932, h: 430, sa: '&sa=0,59,21,59' }, { w: 932, h: 430, sa: '' }]) {
  test(`KM nhãn dài nhất ${v.w}x${v.h}${v.sa}: 4 nút một hàng, ≥44, không cắt, không đè`, async ({ page }) => {
    test.setTimeout(600_000);
    await page.setViewportSize({ width: v.w, height: v.h });
    await newGameByKeyboard(page, 'Bo', { query: v.sa });
    await app(page, `const id = app.store.get().charId;
      const t = [...app.content.itemTemplates.values()].find((x) => x.weaponType === 'sword' && !x.craftOnly);
      const g = await app.service.dispatch({ type: 'dev.grant', charId: id, requestId: crypto.randomUUID(), items: [{ templateId: t.id, level: 1, rarity: 'mythic' }] });
      await app.cmd('item.favorite', { itemId: g.value.itemIds[0], favorite: true });
      app.openBag();`);
    await page.waitForTimeout(800);
    await page.getByTestId('bag-item').first().click();
    await page.waitForTimeout(600);
    await page.locator('.detail .actions .btn').filter({ hasText: 'Ưa thích' }).first().click();
    await page.waitForTimeout(600);
    const m = await page.evaluate(() => {
      const d = document.querySelector<HTMLElement>('[data-testid=detail-pane] .detail, [data-testid=detail-sheet] .detail')!;
      const btns = [...d.querySelectorAll<HTMLElement>('.actions .btn')];
      const sell = btns.find((b) => /Bán/.test(b.textContent + (b.getAttribute('aria-label') ?? '')));
      const names = btns.map((b) => b.textContent!.trim() || b.getAttribute('aria-label'));
      if (sell) { const n = [...sell.childNodes].filter((c) => c.textContent?.match(/\d/)).pop(); if (n) n.textContent = n.textContent!.replace(/[\d.]+/, '123.456'); }
      const r = btns.map((b) => b.getBoundingClientRect());
      return {
        names, texts: btns.map((b) => b.textContent!.trim()),
        size: r.map((x) => `${Math.round(x.width)}x${Math.round(x.height)}`), rows: new Set(r.map((x) => Math.round(x.top))).size,
        min: Math.min(...r.flatMap((x) => [x.width, x.height])),
        cut: btns.filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent),
        overlap: r.some((a, i) => r.some((b, j) => i < j && a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5)),
        scroll: document.documentElement.scrollHeight - innerHeight,
      };
    });
    await shot(page, `KM-${v.w}${v.sa ? '' : '-khong-sa'}`);
    log(`KM ${v.w} ${v.sa || 'khong sa'}`, m);
    expect.soft(m.rows).toBe(1);
    expect.soft(m.min).toBeGreaterThanOrEqual(43.5);
    expect.soft(m.cut).toEqual([]);
    expect.soft(m.overlap).toBe(false);
    expect(m.scroll).toBeLessThanOrEqual(1);
  });
}
