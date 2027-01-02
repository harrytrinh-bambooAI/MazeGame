// GT-8 (K-251231-961): Người Gọi Thú (?cls4) ở màn chọn nghề và khung chơi; tắt cờ thì không thấy nghề. AC-099-1-2..1-5, 1-8.
// Chạy: PW_PORT=5376 npx playwright test --project=chromium --workers=1 tests/e2e/beastmaster_ui_099.spec.ts
import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { flagsBefore100, skipTutorials, waitForMaze } from './helpers';

const SHOTS = process.env['SHOTS'] ?? '/Users/harry/.claude/jobs/51cfd598/tmp/ch961-tmp';
mkdirSync(SHOTS, { recursive: true });
test.setTimeout(420_000);

const open = async (page: Page, q: string, sa?: number[]) => {
  await page.goto(`/?res=1${q}`);
  await page.waitForFunction('window.__mca?.app.store.get().screen === "title"', null, { timeout: 120_000 });
  if (sa) await page.evaluate(`window.__mcaSafeArea?.(${sa.join(',')})`);
  await expect(page.locator('.class-card').first()).toBeVisible();
};
const fits = async (page: Page) => {
  for (const c of await page.locator('.class-card').all()) {
    const b = (await c.boundingBox())!;
    expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(44);
  }
  expect(await page.evaluate(() => {
    const e = document.querySelector('.overlay.center') as HTMLElement;
    return Math.max(e.scrollHeight - e.clientHeight, document.documentElement.scrollHeight - document.documentElement.clientHeight);
  })).toBeLessThanOrEqual(0);
};
const loaded = (page: Page) => page.evaluate('window.__mca.maze().textures.getTextureKeys().filter((k) => /^(beast|fx_beast|icons_\\w+_beast)/.test(k)).sort()') as Promise<string[]>;

for (const vp of [{ width: 667, height: 375, sa: [0, 0, 21, 0] }, { width: 932, height: 430, sa: undefined }]) {
  test.describe(`GT-8 Người Gọi Thú · ${vp.width}x${vp.height}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height }, hasTouch: true, isMobile: true });
    const shot = (page: Page, n: string) => page.screenshot({ path: `${SHOTS}/${vp.width}-${n}.png` });

    test('không có ?cls4: không thẻ, không chữ Gọi Thú', async ({ page }) => {
      await skipTutorials(page);
      await flagsBefore100(page);
      for (const [q, n] of [['', 3], ['&cls2&cls3', 5]] as const) {
        await open(page, q, vp.sa);
        await expect(page.locator('.class-card')).toHaveCount(n);
        await expect(page.locator('body')).not.toContainText('Gọi Thú');
      }
      await page.waitForTimeout(1500);
      await shot(page, '1-chon-nghe-khong-cls4');
    });

    test('?cls4: thẻ, tạo nhân vật, khung chơi; tắt cờ vẫn chơi được', async ({ page }) => {
      const errs: string[] = [];
      page.on('pageerror', (e) => errs.push(e.message));
      await skipTutorials(page);
      await flagsBefore100(page);
      await open(page, '&cls4', vp.sa);
      await expect(page.locator('.class-card')).toHaveCount(4);
      await fits(page);
      await open(page, '&cls2&cls3&cls4', vp.sa);
      await expect(page.locator('.class-card')).toHaveCount(6);
      await fits(page);
      const card = page.locator('.class-card', { has: page.getByTestId('head-beastmaster') });
      await expect(card.locator('.class-name')).toHaveText('Người Gọi Thú');
      await expect(card.locator('.class-sub')).toHaveText('Bạn Của Thú');
      const order = await card.evaluate((e) => [...e.children].map((c) => c.className));
      expect(order.indexOf('class-ico')).toBeGreaterThanOrEqual(0);
      expect(order.indexOf('class-ico')).toBeLessThan(order.indexOf('class-name'));
      await card.click();
      await expect(card).toHaveClass(/selected/);
      await expect(card.locator('.class-ico .icon:not(.ph)')).toHaveCount(1);
      await expect(card.locator('.asprite:not(.ph)')).toBeVisible();
      await expect(page.getByTestId('lobby-hero-beastmaster').locator('span:not(.ph)').first()).toBeVisible();
      await page.waitForTimeout(1500);
      await shot(page, '2-chon-nghe-cls4');
      await page.getByTestId('register-name').fill('Bo');
      await page.keyboard.press('Enter');
      await waitForMaze(page);
      const made = await page.evaluate('(() => { const a = window.__mca.app; const c = a.character; const w = c.equipment.weapon; return { cls: c.classId, weapon: a.service.view(c.id).items.get(w)?.templateId }; })()');
      expect(made).toEqual({ cls: 'beastmaster', weapon: 'forest_whistle' }); // Còi khởi đầu (STARTER_KIT), như mọi nghề
      const play = async (seed: string) => {
        await page.evaluate(`window.__mca.app.play(window.__mca.app.store.get().charId, 'gen:forest:${seed}')`);
        await page.waitForFunction(`window.__mca.maze()?.world.level.id === 'gen:forest:${seed}' && !!window.__mca.hud()`, null, { timeout: 120_000 });
        await page.waitForTimeout(2000);
      };
      await play('ch961-1');
      const keys = await loaded(page);
      for (const k of ['beasts', 'icons_skills_beastmaster', 'fx_beastmaster']) expect(keys.some((x) => x.startsWith(k)), k).toBe(true);
      await shot(page, '3-khung-choi-cls4');

      // Tắt cờ: nhân vật đã tạo vẫn hiện và vào màn được (AC-099-1-8).
      await page.goto('/?res=1');
      await page.waitForFunction('window.__mca?.app.store.get().characters.length === 1', null, { timeout: 120_000 });
      await page.evaluate('window.__mca.app.enterVillage(window.__mca.app.store.get().characters[0].id)');
      await page.waitForFunction('!!window.__mca.maze()?.world && !!window.__mca.hud()', null, { timeout: 120_000 });
      await play('ch961-2');
      await shot(page, '4-khung-choi-khong-cls4');
      expect(errs).toEqual([]);
    });
  });
}
