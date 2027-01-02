// K-260101-295 · 1.0.3 «Gọn mắt»: #59 bản đồ (AC-103G-59-1, 59-5) và #30 vai đội ở sảnh (AC-103G-30-1..6). Ảnh để soát mắt: `SHOTS=<thư mục>`.
import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';
import { BIG, create, join, player, SMALL, startRelay, stopRelay } from './lobby102';

const SHOTS = process.env['SHOTS'] ?? 'test-results-tidy103';
test.setTimeout(240_000);
test.beforeAll(startRelay);
test.afterAll(() => stopRelay());

for (const size of [SMALL, BIG]) {
  test(`#59 bản đồ: 4 vùng khoá có bóng boss · ${size.width}`, async ({ page }) => {
    await page.setViewportSize(size);
    await newGameByKeyboard(page, 'Ms');
    await page.evaluate(async () => {
      await window.__mca!.app.endMaze();
      window.__mca!.app.openJourneys('forest');
    });
    const tops: number[] = [];
    for (const r of ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle']) {
      const node = page.getByTestId(`journey-region-${r}`);
      const b = (await node.boundingBox())!;
      expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(43.5);
      tops.push(Math.round(b.y));
      if (r !== 'forest') await expect(node.locator('.asprite.sil[data-clip]')).toBeVisible({ timeout: 30_000 });
    }
    expect(new Set(tops).size).toBe(1);
    expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1)).toBe(true);
    await page.screenshot({ path: `${SHOTS}/map-${size.width}.png` });
  });

  test(`#30 sảnh: icon vai + gợi ý · ${size.width}`, async ({ browser }) => {
    const a = await player(browser, 'Bo', { size });
    const b = await player(browser, 'Sua', { size });
    try {
      await join(b.page, await create(a.page));
      for (const p of [a.page, b.page]) {
        const icons = p.getByTestId('member-role');
        await expect(icons).toHaveCount(2);
        for (const i of await icons.all()) expect((await i.boundingBox())!.width).toBeGreaterThanOrEqual(23.5);
        await expect(p.getByTestId('role-hint')).toBeVisible();
        const slots = await p.getByTestId('role-hint').locator('.lb-role-slot').count();
        expect([3, 4, 5, 6]).toContain(slots);
        expect(await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      }
      await a.page.screenshot({ path: `${SHOTS}/lobby-captain-${size.width}.png` });
      await b.page.screenshot({ path: `${SHOTS}/lobby-guest-${size.width}.png` });
      expect([...a.errors, ...b.errors]).toEqual([]);
    } finally {
      await a.page.context().close();
      await b.page.context().close();
    }
  });
}
