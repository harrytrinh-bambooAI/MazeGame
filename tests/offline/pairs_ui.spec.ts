import { expect, test, type Page } from '@playwright/test';
import { existsSync, mkdirSync } from 'node:fs';
import { newGameByKeyboard } from '../e2e/helpers';

// HP-5: bé đổi nghề hiện đúng bé ở balo (búp bê) và sảnh; chân dung chưa xuất thì lùi về chân dung nghề. Ảnh 667×375 và 932×430.
const SHOTS = process.env['SHOTS'] ?? 'test-results/pairs';
mkdirSync(SHOTS, { recursive: true });
test.skip(!existsSync('public/assets/atlases/hero_pairs.json'), 'chưa xuất hình cặp: npm run assets -- --only mage_f_sua');

const becomePair = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((ok, no) => {
        const open = indexedDB.open('me-cung-anh-sang');
        open.onerror = () => no(open.error);
        open.onsuccess = () => {
          const tx = open.result.transaction('characters', 'readwrite');
          const cur = tx.objectStore('characters').openCursor();
          cur.onsuccess = () => {
            const c = cur.result;
            if (!c) return;
            c.update({ ...c.value, classId: 'mage', gender: 'female', flags: { ...c.value.flags, 'look:sua': true } });
            c.continue();
          };
          tx.oncomplete = () => (open.result.close(), ok());
        };
      }),
  );

for (const size of [{ width: 667, height: 375 }, { width: 932, height: 430 }]) {
  test.describe(`${size.width}x${size.height}`, () => {
    test.use({ viewport: size, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' });

    test('balo và sảnh vẽ đúng bé', async ({ page }) => {
      const errs: string[] = [];
      page.on('pageerror', (e) => errs.push(e.message));
      await newGameByKeyboard(page, 'Bao', { query: '&dev&res=2' });
      await becomePair(page);
      await page.reload();
      await page.waitForFunction(() => !!window.__mca?.app.store.get().characters.length, null, { timeout: 120_000 });
      await page.evaluate(async () => {
        const app = window.__mca!.app;
        await app.enterVillage(app.store.get().characters[0]!.id);
      });
      await page.waitForFunction(() => window.__mca!.maze()?.world.level.id === 'village', null, { timeout: 120_000 });
      await page.evaluate(() => window.__mca!.app.openBag());
      const doll = page.getByTestId('doll-hero');
      await expect(doll.locator('span').first()).toHaveAttribute('style', /mage_f_sua/, { timeout: 60_000 });
      await page.screenshot({ path: `${SHOTS}/7-balo-${size.width}.png` });
      // Màn thắng (cheat) cũng vẽ đúng bé.
      await page.evaluate(async () => {
        const app = window.__mca!.app;
        app.resume();
        app.updateSettings({ cheats: true });
        await app.play(app.store.get().charId!, 'forest_01');
      });
      await page.waitForFunction(() => window.__mca!.maze()?.world.level.id === 'forest_01', null, { timeout: 120_000 });
      await page.evaluate(() => void window.__mca!.app.runCheat('win'));
      await expect(page.locator('.asprite span[style*="mage_f_sua"]').first()).toBeVisible({ timeout: 60_000 });
      await page.screenshot({ path: `${SHOTS}/9-thang-${size.width}.png` });
      await page.goto('/?res=2&dev&lobby');
      await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 60_000 });
      await page.waitForTimeout(2000);
      await page.screenshot({ path: `${SHOTS}/8-sanh-${size.width}.png` });
      expect(errs).toEqual([]);
    });
  });
}
