import { expect, test } from '@playwright/test';
import { newGameByKeyboard, skipTutorials } from './helpers';

// Ảnh chụp để duyệt bằng mắt (ngày / đêm / mê cung sinh). Không so pixel tự động ở bước này.
test('VIS · ngày và đêm trong mê cung sinh', async ({ page }) => {
  await newGameByKeyboard(page, 'Vis');
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    await app.play(app.store.get().charId!, 'gen:forest:vis-1');
  });
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:vis-1');
  await page.evaluate(() => window.__mca!.god(true));
  await page.keyboard.down('KeyD');
  await page.waitForTimeout(900);
  await page.keyboard.up('KeyD');
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'test-results/vis-day.png' });
  await page.evaluate(() => {
    const w = window.__mca!.maze()!.world;
    w.time = 5 * 60_000 + 120_000;
  });
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'test-results/vis-night.png' });
  expect(await page.evaluate(() => window.__mca!.maze()!.world.clock.phase)).toBe('night');
});

test('VIS · Hộ vệ nữ cầm búa', async ({ page }) => {
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.waitForFunction(() => window.__mca?.app.store.get().screen === 'title');
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    const c = await app.createCharacter({ name: 'Lan', classId: 'guardian', gender: 'female' });
    await app.service.openCharacter(c.id);
    const hammer = [...app.content.itemTemplates.values()].find((t) => t.weaponType === 'hammer' && t.minLevel <= 1 && !t.craftOnly)!;
    const r = await app.service.dispatch<{ itemIds: string[] }>({ type: 'dev.grant', charId: c.id, requestId: crypto.randomUUID(), items: [{ templateId: hammer.id, level: 1, rarity: 'rare' }] });
    if (r.ok) await app.service.dispatch({ type: 'item.equip', charId: c.id, requestId: crypto.randomUUID(), itemId: r.value.itemIds[0] });
    await app.play(c.id, 'forest_01');
  });
  await page.waitForFunction(() => !!window.__mca?.maze());
  expect(await page.evaluate(() => window.__mca!.maze()!.world.hero.weapon)).toBe('hammer');
  await page.keyboard.down('KeyD');
  await page.waitForTimeout(400);
  await page.keyboard.up('KeyD');
  await page.keyboard.press('KeyJ');
  await page.waitForTimeout(330);
  await page.screenshot({ path: 'test-results/vis-hammer-female.png', clip: { x: 0, y: 0, width: 640, height: 400 } });
});
