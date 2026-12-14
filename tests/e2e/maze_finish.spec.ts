import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// US-MAZE-05 bản đồ nhỏ + bản đồ lớn (chỉ ô đã khám phá), US-MAZE-06 Maze Lab.
for (const vp of [{ width: 667, height: 375 }, { width: 932, height: 430 }]) {
  test(`MAZE-05 ${vp.width}x${vp.height}: nút bản đồ ≥ 44 px, bản đồ lớn chỉ ô đã khám phá, Esc/chạm đóng, không cuộn dọc`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize(vp);
    await newGameByKeyboard(page);
    await page.waitForTimeout(800);
    const info = () => page.evaluate(() => window.__mca!.hud()!.mapInfo!);
    const i0 = await info();
    expect(i0.button.w).toBeGreaterThanOrEqual(44);
    expect(i0.button.h).toBeGreaterThanOrEqual(44);
    expect(i0.drawn).toBe(i0.explored);
    expect(i0.drawn).toBeGreaterThan(0);
    expect(i0.drawn).toBeLessThan(i0.total);

    // Mở bằng chạm/nhấp vào bản đồ nhỏ.
    await page.mouse.click(i0.button.x + i0.button.w / 2, i0.button.y + i0.button.h / 2);
    expect(await page.evaluate(() => window.__mca!.hud()!.mapOpen)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1)).toBe(true);
    const t0 = await page.evaluate(() => window.__mca!.maze()!.world.time);
    await page.screenshot({ path: `test-results/maze05-map-${vp.width}x${vp.height}.png` });
    // Esc đóng bản đồ, không mở bảng dừng.
    await page.keyboard.press('Escape');
    expect(await page.evaluate(() => window.__mca!.hud()!.mapOpen)).toBe(false);
    expect(await page.evaluate(() => window.__mca!.app.store.get().screen)).toBe('playing');
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => window.__mca!.maze()!.world.time)).toBeGreaterThan(t0);
    // Mở bằng M, chạm bất kỳ đóng.
    await page.keyboard.press('m');
    expect(await page.evaluate(() => window.__mca!.hud()!.mapOpen)).toBe(true);
    await page.mouse.click(vp.width / 2, 12);
    expect(await page.evaluate(() => window.__mca!.hud()!.mapOpen)).toBe(false);
    // Esc khi bản đồ đóng vẫn là Dừng.
    await page.keyboard.press('Escape');
    await expect.poll(() => page.evaluate(() => window.__mca!.app.store.get().screen)).not.toBe('playing');
    expect(errors).toEqual([]);
  });
}

test('MAZE-06 Maze Lab: sinh theo seed, đường giải, xuất số liệu', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/maze-lab.html');
  const stats = page.getByTestId('lab-stats');
  await expect(stats).toContainText('"duongGiai"');
  const s1 = JSON.parse((await stats.textContent())!);
  expect(s1.seed).toBe('1');
  expect(s1.duongGiai).toBeGreaterThan(0);
  await page.locator('#next').click();
  const s2 = JSON.parse((await stats.textContent())!);
  expect(s2.seed).toBe('2');
  const [json] = await Promise.all([page.waitForEvent('download'), page.locator('#export').click()]);
  expect(json.suggestedFilename()).toMatch(/^maze-.+-2\.json$/);
  const [csv] = await Promise.all([page.waitForEvent('download'), page.locator('#export20').click()]);
  expect(csv.suggestedFilename()).toMatch(/x20\.csv$/);
  const lines = (await (await import('node:fs')).promises.readFile((await csv.path())!, 'utf8')).split('\n');
  expect(lines.length).toBe(21);
  expect(errors).toEqual([]);
});
