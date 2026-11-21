import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

type W = { time: number; visionRadius: number; hero: { hp: number; maxHp: number }; usedSafes: Set<string>; safes: { tx: number; ty: number }[]; clock: { nightness: number } };
declare global { interface Window { __w: () => W } }

test('Dấu an toàn hồi 1 lần rồi đỏ; thanh máu hero; ngày/đêm đổi tầm nhìn', async ({ page }) => {
  await newGameByKeyboard(page, 'Sao');
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    await app.play(app.store.get().charId!, 'gen:forest:safe-1');
  });
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:safe-1');

  await page.evaluate(() => { window.__w = () => window.__mca!.maze()!.world as unknown as W; });

  // Ngày: tầm nhìn rộng; đêm: co lại.
  await page.evaluate(() => { window.__w().time = 60_000; });
  await page.waitForTimeout(500);
  const day = await page.evaluate(() => window.__w().visionRadius);
  await page.evaluate(() => { window.__w().time = 5 * 60_000 + 200_000; });
  await page.waitForTimeout(500);
  const night = await page.evaluate(() => window.__w().visionRadius);
  expect(day).toBeGreaterThanOrEqual(8);
  expect(night).toBeLessThan(day);
  expect(night).toBeGreaterThanOrEqual(4);
  await page.evaluate(() => { window.__w().time = 60_000; });

  // Dấu an toàn: trừ máu, bước lên dấu thứ hai (khác dấu xuất phát) → hồi, dấu thành đã dùng.
  await page.evaluate(() => { window.__w().hero.hp = 5; });
  await page.screenshot({ path: 'test-results-safe/hero-hpbar.png' });
  const idx = await page.evaluate(() => (window.__w().safes.length > 1 ? 1 : 0));
  await page.evaluate((i) => { const s = window.__w().safes[i]!; window.__mca!.teleport(s.tx, s.ty); }, idx);
  await expect.poll(() => page.evaluate(() => window.__w().usedSafes.size)).toBe(1);
  expect(await page.evaluate(() => window.__w().hero.hp === window.__w().hero.maxHp)).toBe(true);
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'test-results-safe/safe-used.png' });

  // Rời rồi quay lại với máu thấp: không hồi nữa.
  await page.evaluate(() => window.__mca!.teleport(window.__w().safes[0]!.tx + 1, window.__w().safes[0]!.ty));
  await page.waitForTimeout(200);
  await page.evaluate(() => { window.__w().hero.hp = 5; });
  await page.evaluate((i) => { const s = window.__w().safes[i]!; window.__mca!.teleport(s.tx, s.ty); }, idx);
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => window.__w().hero.hp)).toBeLessThan(10);
});
