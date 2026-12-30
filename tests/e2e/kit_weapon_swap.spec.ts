import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard, waitForMaze } from './helpers';

// K-251230-542 M-A · đổi vũ khí GIỮA MÀN: nút VŨ KHÍ (vk1.1 Cung: +4,5 % chí mạng) phải áp / bỏ ngay, không đợi lên cấp hay màn sau.
const app = <T = unknown>(page: Page, code: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`) as Promise<T>;
const critRate = (page: Page) => page.evaluate(() => (window.__mca!.maze()!.world.hero as unknown as { critRate: number }).critRate);
const wpn = (page: Page) => page.evaluate(() => String((window.__mca!.maze()!.world.hero as unknown as { weapon: string }).weapon));

test.use({ viewport: { width: 667, height: 375 } });

test('đổi Cung → Súng → Cung giữa màn: chí mạng đổi đúng ngay', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await newGameByKeyboard(page, 'Bo');
  const ids = await app<string[]>(
    page,
    `app.updateSettings({ cheats: true });
     const c = await app.createCharacter({ name: 'Bơ', classId: 'ranger', gender: 'male' });
     app.content.talents.live = true;
     await app.openBase(c.id, 'bag'); await app.runCheat('level 40');
     const pick = (t) => [...app.content.itemTemplates.values()].find((x) => x.weaponType === t && !x.craftOnly);
     const out = [];
     for (const t of ['bow', 'gun']) { const w = pick(t); const r = await app.service.dispatch({ type: 'dev.grant', charId: c.id, requestId: crypto.randomUUID(), items: [{ templateId: w.id, level: Math.max(1, w.minLevel), rarity: 'rare' }] }); out.push(r.value.itemIds[0]); }
     await app.cmd('item.equip', { itemId: out[0] });
     await app.runCheat('flag story:TL-ranger-10');
     await app.runCheat('flag tal:ranger:vk1.1');
     await app.play(c.id, 'gen:forest:swap542');
     return out;`,
  );
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:swap542', null, { timeout: 30_000 });
  await waitForMaze(page);
  const withBow = await critRate(page);
  await app(page, `await app.cmd('item.equip', { itemId: '${ids[1]}' });`);
  await page.waitForTimeout(300);
  const withGun = await critRate(page);
  expect(withBow - withGun, `cung ${withBow} → súng ${withGun} (vũ khí ${await wpn(page)})`).toBeCloseTo(0.045, 3);
  await app(page, `await app.cmd('item.equip', { itemId: '${ids[0]}' });`);
  await page.waitForTimeout(300);
  expect(await critRate(page)).toBeCloseTo(withBow, 5);
  expect(errors).toEqual([]);
});
