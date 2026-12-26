import { expect, test } from '@playwright/test';
import { newGameByKeyboard, waitForMaze } from './helpers';

// Trạm nhiệm vụ vùng (NPC cạnh cổng vùng ở làng) + bộ sưu tập + pet thứ 4 (Tí Tách).
test('VIL · NPC trạm vùng giao hợp đồng; bộ sưu tập; chọn Tí Tách', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await newGameByKeyboard(page, 'Lang');
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    const charId = app.store.get().charId!;
    await app.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), exp: 400_000, flags: ['item:stamp_book', 'boss:moss_bear', 'item:cart_tag', 'deco:mailbox', 'deco:lamp_nest', 'pet_skin:leaf'] });
    await app.service.dispatch({ type: 'cheat.apply', charId, requestId: crypto.randomUUID(), ops: [{ op: 'regions' }] });
    await app.enterVillage(charId);
  });
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'village');
  const npcs = await page.evaluate(() => window.__mca!.maze()!.world.npcs.map((n) => n.npcId));
  expect(npcs).toEqual(expect.arrayContaining(['say', 'mien', 'ocvit', 'guardian', 'bear', 'da']));
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'test-results/village-npcs.png' });

  // Trạm của Bà Sậy: hợp đồng → mê cung Đầm Lầy có đúng hợp đồng đó.
  await page.evaluate(() => window.__mca!.app.npcTalk('say'));
  await expect(page.getByTestId('station')).toBeVisible();
  await page.screenshot({ path: 'test-results/station.png' });
  const contract = page.locator('[data-testid^="station-contract-"]').first();
  const tid = (await contract.getAttribute('data-testid'))!.replace('station-contract-', '');
  await contract.click();
  await waitForMaze(page);
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id.startsWith('gen:mist_swamp:'));
  expect(await page.evaluate(() => window.__mca!.maze()!.world.level.id)).toContain(tid);

  // Bộ sưu tập + Tí Tách ở căn cứ.
  await page.evaluate(() => window.__mca!.app.quitToTitle());
  await page.evaluate(async () => {
    const app = window.__mca!.app;
    await app.openBase(app.store.get().characters[0]!.id, 'collection');
  });
  await expect(page.getByTestId('collection')).toBeVisible();
  await expect(page.getByTestId('stamps').locator('.collect.owned')).toHaveCount(1);
  await page.screenshot({ path: 'test-results/collection.png' });
  await page.evaluate(() => window.__mca!.app.store.set({ baseTab: 'pet' }));
  await page.getByTestId('pet-titach').click();
  await expect(page.getByTestId('pet-titach')).toContainText('Đang đi cùng');
  await page.getByTestId('pet-skin-leaf').click();
  await expect.poll(() => page.evaluate(() => window.__mca!.app.service.view(window.__mca!.app.store.get().charId!)!.character.petSkin)).toBe('leaf');
  expect(errors).toEqual([]);
});
