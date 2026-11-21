import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// Vùng 2–5: mê cung có cơ chế riêng + phòng boss chạy được trong trình duyệt, không lỗi; ảnh chụp để xem bằng mắt.
for (const [region, mech] of [['crystal_mine', 'cdoor'], ['mist_swamp', 'mud'], ['gear_citadel', 'gwall'], ['sun_moon_castle', 'pdoor']] as const) {
  test(`REGION · ${region}: mê cung + cơ chế + boss`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await newGameByKeyboard(page, 'Vung');
    const id = `gen:${region}:vis1`;
    await page.evaluate(async (levelId) => {
      const app = window.__mca!.app;
      await app.play(app.store.get().charId!, levelId);
    }, id);
    await page.waitForFunction((l) => window.__mca?.maze()?.world.level.id === l, id);
    const found = await page.evaluate((m) => window.__mca!.maze()!.world.level.spawns.filter((s) => s.kind === m).length, mech);
    expect(found).toBeGreaterThan(0);
    // Dịch tới cạnh một vật cơ chế để chụp.
    await page.evaluate((m) => {
      const s = window.__mca!.maze()!.world.level.spawns.find((x) => x.kind === m)!;
      window.__mca!.teleport(s.tx, s.ty + 1);
    }, mech);
    await page.waitForTimeout(700);
    await page.screenshot({ path: `test-results/region-${region}.png` });
    // Phòng boss.
    await page.evaluate(async (r) => {
      const app = window.__mca!.app;
      await app.play(app.store.get().charId!, `boss:${r}`);
    }, region);
    await page.waitForFunction((r) => window.__mca?.maze()?.world.level.id === `boss:${r}`, region);
    await page.waitForTimeout(500);
    await page.screenshot({ path: `test-results/boss-${region}.png` });
    expect(errors).toEqual([]);
  });
}
